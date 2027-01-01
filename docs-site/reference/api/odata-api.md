<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# OData API

Base URL: https://odata.opteryx.app

## Overview

OData service discovery, metadata, and dataset query endpoints for compatible clients and BI tools.

## Endpoints

<table class="endpoint-index">
  <thead>
    <tr><th>Service</th><th>Docs</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><span class="ep-name">OData v4 Service Document</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr></code></td>
      <td class="ep-doc"><a href="#odata-v4-service-document">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">OData v4 Service-wide EDMX Metadata</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>$metadata</code></td>
      <td class="ep-doc"><a href="#odata-v4-service-wide-edmx-metadata">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Translate SQL into an OData query</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>api/<wbr>v4/<wbr>$translate</code></td>
      <td class="ep-doc"><a href="#translate-sql-into-an-odata-query">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Read a job&#x27;s results</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}</code></td>
      <td class="ep-doc"><a href="#read-a-jobs-results">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Describe a job&#x27;s results</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>$metadata</code></td>
      <td class="ep-doc"><a href="#describe-a-jobs-results">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List a job&#x27;s result files</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>files</code></td>
      <td class="ep-doc"><a href="#list-a-jobs-result-files">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get a link to one result file</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>files/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#get-a-link-to-one-result-file">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Query dataset rows</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}</code></td>
      <td class="ep-doc"><a href="#query-dataset-rows">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Count dataset rows</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}/<wbr>$count</code></td>
      <td class="ep-doc"><a href="#count-dataset-rows">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Per-dataset OData EDMX metadata</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}/<wbr>$metadata</code></td>
      <td class="ep-doc"><a href="#per-dataset-odata-edmx-metadata">View</a></td>
    </tr>
  </tbody>
</table>

## OData v4 Service Document

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr></code>

**Tags:** OData v4

Returns the OData v4 service document listing all accessible EntitySets grouped by workspace and collection.

### Responses

- **200** — Service document with EntitySet list and access metadata (`application/json` `object`)
- **401** — Missing or invalid authentication
- **406** — Accept header does not admit application/json, the only format this route returns
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## OData v4 Service-wide EDMX Metadata

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>$metadata</code>

**Tags:** OData v4

Returns the complete OData v4 EDMX metadata document describing all EntityTypes and EntitySets accessible to the authenticated user.

### Responses

- **200** — EDMX metadata document (XML) (`application/json` `object`)
- **401** — Missing or invalid authentication
- **406** — Accept header does not admit application/xml, the only format this route returns
- **504** — Firestore unavailable; cannot enumerate datasets
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/$metadata" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/$metadata</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Translate SQL into an OData query

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>api/<wbr>v4/<wbr>$translate</code>

**Tags:** OData v4

Given one SELECT, returns the dataset and OData query options (`$filter`, `$select`, `$orderby`, `$top`, `$skip`, `$apply`, `$compute`) that return exactly the same rows -- or, when there are none, a `code` and a one-sentence `reason`. The SQL is parsed and bound as the caller, never run; the translation is then rebuilt as the row route would and both plans are compared, so `ok: true` means the same query, not a similar one. A query that does not translate can still be read over OData by saving it as a view (`fallback: "view"`).

### Request Body

- **Content-Type:** `application/json`
  Schema: `TranslateRequest`
  - **sql** `string` [required]
    One SELECT statement.

### Responses

- **200** — `{ok: true, entity, params, path}` or `{ok: false, code, reason, fallback}` (`application/json` `object`)
- **401** — Missing or invalid authentication; this route has no anonymous use
- **422** — The body is not `{"sql": "..."}`

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://odata.opteryx.app" data-path="/api/v4/$translate" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/$translate</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · TranslateRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "sql": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Read a job's results

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}</code>

**Tags:** OData v4

Read the results of a job you submitted, with the same query options and formats as a dataset's row route. Only the job's submitter can read its results. A job that is still running or that failed returns 409, and results past their retention return 410.

### Path Parameters

- **job_id** `string` [path; required]

### Query Parameters

- **$filter** `string | null` [query; optional]
  Row filter, as on the dataset row route.
- **$select** `string | null` [query; optional]
  Columns to return, comma-separated.
- **$orderby** `string | null` [query; optional]
  Sort order, as on the dataset row route.
- **$top** `integer | null` [query; optional]
  Maximum rows to return.
- **$skip** `integer | null` [query; optional]
  Rows to skip, as on the dataset row route.
- **$count** `string | null` [query; optional]
  'true' to include the total row count.
- **$compute** `string | null` [query; optional]
  Computed columns, as on the dataset row route.
- **$apply** `string | null` [query; optional]
  Aggregation, as on the dataset row route.

### Responses

- **200** — Result rows (`application/json` `object`)
- **400** — Malformed query option
- **401** — Missing or invalid authentication
- **404** — No such job, or not one you submitted
- **406** — Accept header admits none of the formats this route returns
- **409** — The job has not finished, or it finished without results
- **410** — The job's results are past their retention and have been deleted
- **503** — The job's record could not be read
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/job/{job_id}" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/job/{job_id}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">job_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="job_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">$filter<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$filter" placeholder="string | null">
        <div class="t-pname">$select<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$select" placeholder="string | null">
        <div class="t-pname">$orderby<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$orderby" placeholder="string | null">
        <div class="t-pname">$top<span>integer | null · optional</span></div>
        <input type="text" class="t-query" data-name="$top" placeholder="integer | null">
        <div class="t-pname">$skip<span>integer | null · optional</span></div>
        <input type="text" class="t-query" data-name="$skip" placeholder="integer | null">
        <div class="t-pname">$count<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$count" placeholder="string | null">
        <div class="t-pname">$compute<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$compute" placeholder="string | null">
        <div class="t-pname">$apply<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$apply" placeholder="string | null">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Describe a job's results

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>$metadata</code>

**Tags:** OData v4

The OData `$metadata` (EDMX) document for the results of a job you submitted: each column's type, and the number of rows. Free: it reads the result's description, not its rows. Same access and status codes as the rows route.

### Path Parameters

- **job_id** `string` [path; required]

### Responses

- **200** — EDMX metadata document returned as XML (`application/json` `object`)
- **401** — Missing or invalid authentication
- **404** — No such job, or not one you submitted
- **409** — The job has not finished, or it finished without results
- **410** — The job's results are past their retention and have been deleted
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/job/{job_id}/$metadata" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/job/{job_id}/$metadata</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">job_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="job_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List a job's result files

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>files</code>

**Tags:** OData v4

The Parquet files that hold the complete result of a job you submitted, in order, with each file's rows, size and checksums. Use this to download a result of any size: ask for a link to each file with `/job/{job_id}/files/{name}`. Free.

### Path Parameters

- **job_id** `string` [path; required]

### Responses

- **200** — The files (`application/json` `object`)
- **401** — Missing or invalid authentication
- **403** — You can no longer read the data these results came from
- **404** — No such job or file, or not a job you submitted
- **409** — The job has not finished, or it finished without results
- **410** — The job's results are past their retention and have been deleted
- **503** — The job's record or its files could not be read
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/job/{job_id}/files" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/job/{job_id}/files</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">job_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="job_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get a link to one result file

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>job/<wbr>{job_id}/<wbr>files/<wbr>{name}</code>

**Tags:** OData v4

A link that downloads one of the files `/job/{job_id}/files` lists. It works for 15 minutes, supports range requests, and works for anyone who has it, so do not share it. Ask again for a new one. Each file can be linked to 3 times.

### Path Parameters

- **job_id** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **200** — The link (`application/json` `object`)
- **429** — This file has already been linked to 3 times
- **401** — Missing or invalid authentication
- **403** — You can no longer read the data these results came from
- **404** — No such job or file, or not a job you submitted
- **409** — The job has not finished, or it finished without results
- **410** — The job's results are past their retention and have been deleted
- **503** — The job's record or its files could not be read
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/job/{job_id}/files/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/job/{job_id}/files/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">job_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="job_id" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Query dataset rows

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}</code>

**Tags:** OData v4

Retrieve data from a dataset with OData v4 query parameters ($filter, $select, $orderby, $top, $skip, $apply, $compute, $count). Returns paginated results with total count and nextLink for server-driven paging. The dataset segment may carry a `@{label}` version selector: `dataset@current` (the default, also what a bare `dataset` means), `dataset@previous` (the most recent version of the data before this one — maintenance snapshots such as compaction that changed no rows are skipped), `dataset@{tag}` (a named snapshot), or `dataset@{snapshot_id}` (a specific snapshot id). `@current` and `@previous` are resolved fresh on every page, so paging through them is not snapshot-isolated against concurrent writes; `@{tag}` and `@{snapshot_id}` are immutable and page consistently.

### Path Parameters

- **workstream** `string` [path; required]
- **collection** `string` [path; required]
- **dataset** `string` [path; required]

### Query Parameters

- **$filter** `string | null` [query; optional]
  Row filter, e.g. `vendor eq 'Oracle' and price gt 100`. Comparison (`eq`, `ne`, `lt`, `le`, `gt`, `ge`), logical (`and`, `or`, `not`) and string (`contains`, `startswith`, `endswith`) operators, plus `cast()`, date functions, `now()` with durations for rolling windows, and the Opteryx extensions `in_subnet(src_addr, '192.168.4.0/24')` for IPv4 columns and `json_value(details, '$.request.status')` for JSON held in a column. Case-sensitive; date literals are unquoted (`shipped_date gt 2024-01-01`). See [Querying via OData](/docs/guides/querying-via-odata#querying-a-dataset) for the full syntax.
- **$top** `integer | null` [query; optional]
  Limit result rows (0-25000, default 100). Value 0 with $count=true returns count only. Returns @odata.nextLink if result is truncated.
- **$skip** `integer | null` [query; optional]
  Skip N rows for pagination (server-driven). Rows $orderby leaves tied, or all of them without it, are returned in a fixed order the service chooses, so pages fit together. Example: &$orderby=id asc&$skip=100 to fetch rows 101+. Combine with $top for paging, or follow @odata.nextLink, which also keeps every page on the same version of the data.
- **$orderby** `string | null` [query; optional]
  Sort by column(s): 'col1 asc, col2 desc'. Default ascending. Example: &$orderby=created_date desc
- **$count** `string | null` [query; optional]
  Include total row count in response: 'true' or 'false' (default false). Use with $top=0 to get count only.
- **$select** `string | null` [query; optional]
  Select specific columns: 'col1,col2,col3' or '*' for all (default all). Reduces payload size.
- **$search** `string | null` [query; optional]
  Search the dataset's indexed text. With a text index, finds rows holding any of the words (`fail*` finds words that start with `fail`), and without $orderby ranks them by BM25, best first. With only an embedding index, matches by similarity to the whole text, most similar first. "Quoted phrases" are read as their words. AND/OR/NOT and parentheses are refused (400), as is a dataset with neither index.
- **match_threshold** `string | null` [query; optional]
  With $search over an embedding index only: how similar (0 to 1) a row must be to match. Defaults to the engine's `match_threshold`; lower it for more, looser matches.
- **$compute** `string | null` [query; optional]
  Computed columns, as comma-separated `<expression> as <name>` clauses, e.g. `price mul quantity as TotalValue`. Expressions use the same operators and functions as `$filter`, and the new name can be used in `$select`, `$orderby` and `$filter` on the same request. Can't be combined with `$apply`.
- **$apply** `string | null` [query; optional]
  Server-side aggregation, e.g. `groupby((vendor), aggregate(amount with sum as Total, $count as Count))`. Aggregates are `$count as Alias` or `col with <method> as Alias`, where `<method>` is `sum`, `average`, `min` or `max`. Chain steps with `/`, e.g. `filter(price gt 1)/groupby((vendor), aggregate($count as N))`. To group by a derived value, `compute` it first: `compute(year(created_at) as Year)/groupby((Year), aggregate($count as Count))`. See [Aggregating with `$apply`](/docs/guides/querying-via-odata#aggregating-with-apply).

### Responses

- **200** — Query succeeded; returns rows and pagination metadata (`application/json` `object`)
- **400** — Invalid query: malformed $filter, unsupported $top value (not 0-25000), negative $skip, $skip over rows that cannot be put in a fixed order, invalid $count value, invalid $apply expression, invalid $compute expression, $compute combined with $apply, OData-MaxVersion below 4.0, or a malformed @{label} version selector
- **401** — Missing or invalid authentication (no bearer token or basic auth)
- **403** — Forbidden: authenticated but no permission for dataset
- **404** — Dataset not found, or the @{label} version selector names a tag/snapshot/previous version that does not exist
- **406** — Accept header admits none of the formats this route returns (JSON, CSV, JSON Lines, Parquet)
- **501** — Unsupported query feature: $expand not implemented
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/{workstream}/{collection}/{dataset}" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/{workstream}/{collection}/{dataset}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workstream<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workstream" placeholder="string">
        <div class="t-pname">collection<span>string · required</span></div>
        <input type="text" class="t-path" data-name="collection" placeholder="string">
        <div class="t-pname">dataset<span>string · required</span></div>
        <input type="text" class="t-path" data-name="dataset" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">$filter<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$filter" placeholder="string | null">
        <div class="t-pname">$top<span>integer | null · optional</span></div>
        <input type="text" class="t-query" data-name="$top" placeholder="integer | null">
        <div class="t-pname">$skip<span>integer | null · optional</span></div>
        <input type="text" class="t-query" data-name="$skip" placeholder="integer | null">
        <div class="t-pname">$orderby<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$orderby" placeholder="string | null">
        <div class="t-pname">$count<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$count" placeholder="string | null">
        <div class="t-pname">$select<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$select" placeholder="string | null">
        <div class="t-pname">$search<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$search" placeholder="string | null">
        <div class="t-pname">match_threshold<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="match_threshold" placeholder="string | null">
        <div class="t-pname">$compute<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$compute" placeholder="string | null">
        <div class="t-pname">$apply<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$apply" placeholder="string | null">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Count dataset rows

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}/<wbr>$count</code>

**Tags:** OData v4

The number of rows in a dataset, as a bare integer in `text/plain` (OData v4 §11.2.10). Honours `$filter` and `$search`, and the dataset segment may carry a `@{label}` version selector as on the row route. No other query option applies to a count; sending one is a 400.

### Path Parameters

- **workstream** `string` [path; required]
- **collection** `string` [path; required]
- **dataset** `string` [path; required]

### Query Parameters

- **$filter** `string | null` [query; optional]
  Row filter, as on the row route.
- **$search** `string | null` [query; optional]
  Search the dataset's indexed text, as on the row route.
- **match_threshold** `string | null` [query; optional]
  With $search over an embedding index only: minimum similarity (0 to 1).

### Responses

- **200** — The count, as plain text (`application/json` `object`)
- **400** — Malformed `$filter`/`$search`, a query option that does not apply to a count, or a malformed @{label} selector
- **401** — Missing or invalid authentication
- **403** — Forbidden: authenticated but no permission for dataset
- **404** — Dataset not found
- **406** — Accept header does not admit text/plain
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/{workstream}/{collection}/{dataset}/$count" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/{workstream}/{collection}/{dataset}/$count</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workstream<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workstream" placeholder="string">
        <div class="t-pname">collection<span>string · required</span></div>
        <input type="text" class="t-path" data-name="collection" placeholder="string">
        <div class="t-pname">dataset<span>string · required</span></div>
        <input type="text" class="t-path" data-name="dataset" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">$filter<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$filter" placeholder="string | null">
        <div class="t-pname">$search<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="$search" placeholder="string | null">
        <div class="t-pname">match_threshold<span>string | null · optional</span></div>
        <input type="text" class="t-query" data-name="match_threshold" placeholder="string | null">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Per-dataset OData EDMX metadata

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>api/<wbr>v4/<wbr>{workstream}/<wbr>{collection}/<wbr>{dataset}/<wbr>$metadata</code>

**Tags:** OData v4

Returns the OData `$metadata` (EDMX) document for one dataset: column types and nullability, plus the `Custom.*` annotations below. An annotation is left out where it doesn't apply to the dataset's kind or isn't available.

| Annotation | What it carries |
| --- | --- |
| `Custom.Statistics.*` | Per-column `Min`/`Max` (`MinPrefix`/`MaxPrefix` for text), `MinLength`/`MaxLength` (text and binary, in bytes), `ContentType`, `ListDelimiter` and their shares (text), `DistinctValueCount`, `NullCount`, `Distribution`, and `CIDR` for IPv4 columns |
| `Custom.OriginalType`, `Custom.SourceType` | The column's type in its source |
| `Custom.Role`, `Custom.Policy` | Your access to the dataset |
| `Custom.Description`, `Custom.LLMDescribed` | Dataset and column descriptions |
| `Custom.Snapshot.*` | `Id`, `TotalRecords`, `TotalDataSize`, `CommitMessage`, `Author`, and `ProducedBy` - what made the commit, as `kind:name` |
| `Custom.SortOrder.*` | Physical sort `Column` and `Direction` |
| `Custom.Tags`, `Custom.Tags.Count` | Snapshot tags: `Name`, `SnapshotId`, `CreatedBy` |
| `Custom.Fork` | The dataset this one was forked from: `Upstream`, `RevisionsBehind`, `RevisionsAhead`, `BaseSnapshot`, `LastSyncMs`, `ForkedBy`. The revision counts are upper bounds (zero is exact). Absent if it isn't a fork |
| `Custom.Sources`, `Custom.Sources.Complete` | The datasets the current content was built from: `Dataset`, `Visible` |
| `Custom.ReadSources.*` | What this snapshot's commit read: `Dataset`, `SnapshotId`, `ResolvedBy`, `Visible`, plus `Reported` and `Truncated` flags |
| `Custom.Consumers.*` | Who read this version: `Dataset`, `SnapshotId`, `Commits`, `ProducedBy`, `Visible`, plus a `Truncated` flag. Absent if the lookup couldn't run; an empty list means nothing read it |
| `Custom.MaterializedView.*` | Materialized-view state |

Source and consumer lists name every dataset, including ones you can't read; `Visible` says which you can.

Add a `@{label}` version selector (`dataset@previous`, `dataset@{tag}`, `dataset@{snapshot_id}`) to describe another version. `Custom.Snapshot.*` and `Custom.ReadSources.*` follow the label; `Custom.Tags` and `Custom.Sources` always describe the dataset as it is now.

### Path Parameters

- **workstream** `string` [path; required]
- **collection** `string` [path; required]
- **dataset** `string` [path; required]

### Responses

- **200** — EDMX metadata document returned as XML (`application/json` `object`)
- **400** — Malformed @{label} version selector, or the dataset kind does not support snapshot versioning
- **401** — Missing or invalid authentication
- **403** — Forbidden: no permission to view dataset metadata
- **404** — Dataset not found in catalog, or the @{label} version selector names a tag/snapshot/previous version that does not exist
- **406** — Accept header does not admit application/xml, the only format this route returns
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://odata.opteryx.app" data-path="/api/v4/{workstream}/{collection}/{dataset}/$metadata" data-auth-docs="/docs/reference/api/authentication-api" data-token-optional="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://odata.opteryx.app</span>/api/v4/{workstream}/{collection}/{dataset}/$metadata</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">optional</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Leave blank to read the public workspace, which needs no token. Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workstream<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workstream" placeholder="string">
        <div class="t-pname">collection<span>string · required</span></div>
        <input type="text" class="t-path" data-name="collection" placeholder="string">
        <div class="t-pname">dataset<span>string · required</span></div>
        <input type="text" class="t-path" data-name="dataset" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>
