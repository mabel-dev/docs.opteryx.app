---
title: Running a Query via the Opteryx.app Jobs API
description: Authenticate and submit a SQL job to the hosted Opteryx.app Jobs API, poll for completion, and retrieve results. A full request/response walkthrough.
---

# Running a Query via the API

This guide is for [opteryx.app](https://opteryx.app), the hosted service — not the `opteryx-core` library. If you're embedding the engine in your own Python process instead, see [Querying Local Data](/docs/guides/querying-local-data).

Running a query against the hosted service is three calls: get an access token, submit the job, then poll for its result.

## What You'll Be Able to Do

By the end of this page you'll be able to:

- exchange a client ID and secret for a short-lived access token
- submit a SQL statement to the Jobs API as a job, and read the response
- poll that job to completion and recognise each status it can report
- retrieve the results once it's finished

## 1. Get an Access Token

Exchange a client ID and secret for a bearer token, using the `client_credentials` grant:

```bash
curl -X POST https://authenticate.opteryx.app/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'grant_type=client_credentials' \
  -d 'client_id=YOUR_CLIENT_ID' \
  -d 'client_secret=YOUR_CLIENT_SECRET'
```

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYwNzA3IiwidHlwIjoiSldUIn0...",
  "token_type": "bearer",
  "expires_in": 300,
  "refresh_token": null
}
```

`access_token` is a short-lived JWT — `expires_in` is in seconds and varies by account, so re-authenticate rather than assuming a fixed lifetime. Use it as a bearer token on every subsequent call. See [Authentication API](/docs/reference/api/authentication-api) for how to create and revoke client credentials.

## 2. Submit the Job

Send the SQL as `sql_text` in the body of a `POST` to the Jobs API:

```bash
curl -X POST https://jobs.opteryx.app/api/v1/jobs \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYwNzA3IiwidHlwIjoiSldUIn0...' \
  -H 'Content-Type: application/json' \
  -d '{
        "sql_text": "SELECT id, name, mass FROM opteryx.test.planets LIMIT 5"
      }'
```

```json
{
  "execution_id": "20260707191803-cwt7cvre22nqymzd",
  "status": "SUBMITTED",
  "created_at": null,
  "status_url": "https://jobs.opteryx.app/api/v1/jobs/20260707191803-cwt7cvre22nqymzd/status"
}
```

`created_at` is not populated at submission time — read it back from the status or results response once the job has run. `status` values are upper case (`SUBMITTED`, `COMPLETED`, `FAILED`).

To pass values into the query, write `:name` placeholders in `sql_text` and give each value in `parameters`, typed as `{"type": ..., "value": ...}`:

```json
{
  "sql_text": "SELECT name FROM opteryx.test.planets WHERE mass > :min_mass",
  "parameters": {
    "min_mass": {"type": "INT64", "value": 100}
  }
}
```

The server binds each value as `CAST(value AS type)`, so it never becomes part of the SQL text. `type` is a platform column type such as `INT64`, `FLOAT64`, `DECIMAL(10,2)`, `VARCHAR`, `BOOL`, `DATE`, `TIME` or `TIMESTAMP`, and `{"type": "NULL", "value": null}` binds a `NULL`. The job is rejected if a value has no type, or if a placeholder has no entry in `parameters`.

## 3. Poll for Completion

Jobs run asynchronously. Poll `status_url` (or construct it from `execution_id`) until `status` is no longer `SUBMITTED`:

```bash
curl https://jobs.opteryx.app/api/v1/jobs/20260707191803-cwt7cvre22nqymzd/status \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYwNzA3IiwidHlwIjoiSldUIn0...'
```

```json
{
  "execution_id": "20260707191803-cwt7cvre22nqymzd",
  "status": "COMPLETED",
  "finished_at": "2026-07-07T19:18:06.141000Z",
  "results_url": "https://jobs.opteryx.app/api/v1/jobs/20260707191803-cwt7cvre22nqymzd/results",
  "error_message": null
}
```

If `status` is `FAILED`, `error_message` describes what went wrong.

## 4. Get the Results

`num_rows` is required to be between 100 and 10000 inclusive — there's no way to ask for a smaller page:

```bash
curl 'https://jobs.opteryx.app/api/v1/jobs/20260707191803-cwt7cvre22nqymzd/results?num_rows=100' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYwNzA3IiwidHlwIjoiSldUIn0...'
```

The response carries execution metadata — how many rows and bytes were processed, planning and execution time — plus the data itself. `data` is **columnar**, not a list of row objects: it's one entry per column, each with a `name`, a `type`, and a `values` array holding every row's value for that column:

```json
{
  "execution_id": "20260707191803-cwt7cvre22nqymzd",
  "sql_text": "SELECT id, name, mass FROM opteryx.test.planets LIMIT 5",
  "submitted_by": "bastian",
  "total_rows": 5,
  "bytes_processed": 0,
  "time_taken_s": 0.0,
  "data": [
    {
      "name": "id",
      "type": "INT64",
      "values": [1, 2, 3, 4, 5]
    },
    {
      "name": "name",
      "type": "VARCHAR",
      "values": ["Mercury", "Venus", "Earth", "Mars", "Jupiter"]
    },
    {
      "name": "mass",
      "type": "FLOAT64",
      "values": [0.33, 4.87, 5.97, 0.642, 1898.0]
    }
  ],
  "next_page": null
}
```

To turn this into rows, zip the `values` arrays together by position — `data[i].values[n]` for every column `i` is the n-th row. Most client code reaches for a small helper to do this once rather than repeating it inline:

```python
def to_rows(data):
    columns = [c["name"] for c in data]
    return [dict(zip(columns, values)) for values in zip(*(c["values"] for c in data))]
```

Page through a larger result with `num_rows` and `offset` (watch the 100–10000 bound on `num_rows`), or download the result from the OData API: [`GET https://odata.opteryx.app/api/v4/job/{execution_id}`](/docs/reference/api/odata-api#read-a-jobs-results) returns it as CSV, JSON lines or Parquet with `$format=csv`, `jsonl` or `parquet`, and can filter and sort it first, up to 25,000 rows at a time. To take a larger result whole, see [Downloading Large Results and Whole Tables](/docs/guides/downloading-large-results).

## Related

- [Authentication API](/docs/reference/api/authentication-api)
- [Jobs API](/docs/reference/api/jobs-api)
- [Load and Query Data](/docs/getting-started/reading-data)
