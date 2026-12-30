---
title: Downloading Large Results and Whole Tables
description: Download the complete result of a query of any size as Parquet files, export a table too big for one query, and take your data with you if you leave opteryx.app.
---

# Downloading Large Results and Whole Tables

This guide is for [opteryx.app](https://opteryx.app), the hosted service.

CSV and JSON downloads hold up to 25,000 rows. For anything larger, take the result as Parquet: every result is stored as one or more Parquet files, and you can download them all. Any Parquet reader can open them, including the open-source `opteryx-core`.

## From Studio

Run the query, open **Save results**, and choose **Download as Parquet**. A result of more than 25,000 rows downloads as one or more files. Your browser may ask you to allow several downloads.

## From the API

[Run the query](/docs/guides/running-a-query-via-the-api), then list the files in its result:

```bash
curl https://odata.opteryx.app/api/v4/job/20260707191803-cwt7cvre22nqymzd/files \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN'
```

```json
{
  "job_id": "20260707191803-cwt7cvre22nqymzd",
  "format": "parquet",
  "total_rows": 2400000,
  "total_bytes": 181403648,
  "expires_at": "2026-07-17T19:18:03+00:00",
  "files": [
    {
      "name": "part-0000.parquet",
      "rows": 2400000,
      "bytes": 181403648,
      "md5": "1B2M2Y8AsgTpgAmY7PhCfg==",
      "crc32c": "AAAAAA=="
    }
  ]
}
```

Then ask for a link to each file, and download it:

```bash
curl https://odata.opteryx.app/api/v4/job/20260707191803-cwt7cvre22nqymzd/files/part-0000.parquet \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN'
```

```json
{
  "name": "part-0000.parquet",
  "url": "https://storage.googleapis.com/...",
  "expires_at": "2026-07-07T19:35:00+00:00"
}
```

- A link works for 15 minutes, and for anyone who has it. Don't share it. Don't send your access token to it.
- You can ask for a link to each file 3 times. After that, run the query again.
- Results are kept for 10 days.
- Only the person who ran the query can list or link to its files, and only while they can still read the data it came from.

### A Script That Resumes

This downloads every file, checks each one, and skips files it already has, so you can run it again if it stops. It needs only Python.

```python
import base64
import getpass
import hashlib
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

AUTH = "https://authenticate.opteryx.app/token"
ODATA = "https://odata.opteryx.app/api/v4"


class Client:
    def __init__(self, client_id, client_secret):
        self.form = {
            "grant_type": "client_credentials",
            "client_id": client_id,
            "client_secret": client_secret,
        }
        self.renew_at = 0

    def get(self, path):
        if time.time() >= self.renew_at:
            body = urllib.parse.urlencode(self.form).encode()
            with urllib.request.urlopen(AUTH, data=body) as reply:
                token = json.load(reply)
            self.header = {"Authorization": "Bearer " + token["access_token"]}
            self.renew_at = time.time() + token["expires_in"] - 30
        request = urllib.request.Request(ODATA + path, headers=self.header)
        with urllib.request.urlopen(request) as reply:
            return json.load(reply)


def is_complete(path, file):
    if not path.exists() or path.stat().st_size != file["bytes"]:
        return False
    if file["md5"] is None:
        return True
    with path.open("rb") as handle:
        digest = hashlib.file_digest(handle, "md5").digest()
    return base64.b64encode(digest).decode() == file["md5"]


def download(client, job_id, folder):
    folder = pathlib.Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    files = client.get(f"/job/{job_id}/files")["files"]
    for file in files:
        path = folder / file["name"]
        if not is_complete(path, file):
            link = client.get(f"/job/{job_id}/files/{file['name']}")
            urllib.request.urlretrieve(link["url"], path)
            if not is_complete(path, file):
                sys.exit(f"{file['name']} did not download correctly. Run this again.")
        print(file["name"], file["rows"], "rows")


if __name__ == "__main__":
    client_id, job_id, folder = sys.argv[1:]
    download(Client(client_id, getpass.getpass("Client secret: ")), job_id, folder)
```

```bash
python download.py YOUR_CLIENT_ID 20260707191803-cwt7cvre22nqymzd orders
```

## Exporting a Whole Table

`SELECT * FROM my_workspace.sales.orders` exports a table. Deleted rows are left out, and columns you have added are filled in, so the files are the table as you would query it.

A query is reported as failed after 20 minutes, and one result can hold up to 1,073,741,824 rows. Split a larger table into several queries:

1. Tag the current version, so every query reads the same one: `ALTER TABLE my_workspace.sales.orders CREATE TAG export`
2. Run one query for each range of a column: `SELECT * FROM my_workspace.sales.orders VERSION AS OF 'export' WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'`
3. Download each result, and check that the row counts add up to the table's. Remember rows where the column is `NULL`.
4. Drop the tag: `ALTER TABLE my_workspace.sales.orders DROP TAG export`

Split on the column the table is clustered on, or one that follows the order the rows were loaded in, such as a date. You pay for every file a query reads, so splitting on any other column can charge for the whole table each time.

## If You Are Leaving

There's no lock-in. Your tables export as Parquet, which other tools can read, and the engine is [open source](/docs/getting-started/installation), so you can keep running your queries without us. We don't charge you to leave.

A billing admin can mark the account as leaving:

```bash
curl -X POST https://control.opteryx.app/v1/accounts/YOUR_ACCOUNT_ID/leaving \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN'
```

For the next 30 days:

- Exporting your own tables is free, with no download limit. An export is `SELECT * FROM` one table, with an optional `VERSION AS OF` and `WHERE`, and nothing else.
- An unpaid invoice, a spending cap or the free plan's daily allowance doesn't stop an export. An unpaid invoice is still owed.
- Storage and other queries are charged as normal.

Nothing is closed or deleted. To change your mind, send `DELETE` to the same address. You can do this once a year; if you need longer, contact support and we'll turn it on for you.

Take these too:

- **Table and view definitions:** `SHOW CREATE TABLE` and `SHOW CREATE VIEW`
- **Access grants:** `SHOW GRANTS ON WORKSPACE my_workspace`
- **Fieldnotes:** **Download JSON** in the designer

## Related

- [Running a query via the API](/docs/guides/running-a-query-via-the-api)
- [Querying via OData](/docs/guides/querying-via-odata)
