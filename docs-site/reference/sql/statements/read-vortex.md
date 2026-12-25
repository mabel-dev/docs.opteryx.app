---
title: READ_VORTEX — Opteryx Reference
description: Query a Vortex file directly by path, without registering it as a table
---

# READ_VORTEX

`READ_VORTEX` is a table function: it reads a [Vortex](https://github.com/vortex-data/vortex)
file (or a set of files matched by a glob) directly by path, without registering it as a
table in a catalog first. Use it in a `FROM` clause wherever a table name is expected.

It needs `opteryx-core` 0.10.20 or later.

## Syntax

~~~sql
FROM READ_VORTEX(<path> [, credentials => '<workspace>.<secret>'])
~~~

## Parameters

- **`<path>`** — single string literal giving the file path (or glob pattern matching
  multiple files) to read.

- **`credentials => '<workspace>.<secret>'`** — read a private `gs://` or `s3://`
  path with a stored [secret](create-secret). A string literal naming the secret, qualified
  with its workspace; never the credential itself. Every file read must fall under the
  secret's `SCOPE`, and you need `ALTER` on the secret's whole workspace to use it.

`READ_VORTEX` takes no other options — the schema is read from the end of the file itself.

## Examples

### Query a Single File
~~~sql
SELECT *
  FROM READ_VORTEX('data/events.vortex');
~~~

### Query a Remote File
~~~sql
SELECT *
  FROM READ_VORTEX('https://example.com/data/events.vortex');
~~~

### Query a Set of Files with a Glob
~~~sql
SELECT status, COUNT(*) AS events
  FROM READ_VORTEX('data/events-*.vortex')
 WHERE customer_id = 42
 GROUP BY status;
~~~

### Convert to a Stored Table
~~~sql
CREATE TABLE my_workspace.my_collection.events AS
SELECT *
  FROM READ_VORTEX('https://example.com/data/events.vortex');
~~~

### Read a Private Bucket with a Stored Secret
~~~sql
SELECT *
  FROM READ_VORTEX('gs://acme-exports/events/2026-12/*.vortex',
                   credentials => 'analytics.events_reader');
~~~

## Types

Integers, floats, booleans, strings, dates, timestamps and decimals keep their types.
Nested values arrive as they do from [READ_PARQUET](read-parquet):

| Vortex | Opteryx |
| --- | --- |
| List | `ARRAY` |
| Struct | `NVARCHAR` holding JSON text; use `->>` to take a field out |

Maps, unions, variants, half-precision floats, and lists of dates, timestamps or decimals
are not supported. A query that reads such a column, including through `SELECT *`, fails
with an error naming it. A query that doesn't read the column still runs.

## Notes

- Standard filter and column pushdown apply: `WHERE` predicates and the columns your
  query references are pushed into the scan, and blocks of rows whose statistics rule
  out a match are skipped.
- Vortex is currently slower to query than Parquet in Opteryx. For data you query
  repeatedly, prefer Parquet. See
  [Starting the Journey to Vortex](/blog/2026-12-12-vortex-first-steps) for measurements.
- To load a Vortex file from your machine into a table, use the
  [Upload API](/docs/reference/api/upload-api). It accepts files up to 64 MB and stores
  them as Parquet.
- Vortex is an input format in SQL: tables that Opteryx writes are not stored as Vortex.
- There is no `AS alias(col1, col2, ...)` form to rename columns — use `SELECT ... AS
  new_name` instead. A plain relation alias (`AS alias`, no column list) is supported.
- A glob path (containing `*`, `?`, or `[`) matches multiple files; their combined
  content is read as one relation. The schema comes from the first file by path order,
  and every file must hold the columns your query reads, with the same types. End the
  pattern in `.vortex` so it doesn't match other files.
- Without `credentials =>`, `gs://` and `s3://` paths are read anonymously, and a glob
  works only if the bucket allows anonymous listing. With it, the read is signed with
  the named [secret](create-secret). Globs are not supported for `http(s)://` paths.
  Use `gs://`, not `gcs://`.
- A folder of `.vortex` files can also be queried by name as a dataset. See
  [Compatibility](/docs/roadmap-guarantees/compatibility#file-formats).

## See Also

- [CREATE SECRET](create-secret)
- [Secret Management](/docs/reference/sql/advanced/adv-secret-management)
- [READ_CSV](read-csv)
- [READ_JSONL](read-jsonl)
- [READ_PARQUET](read-parquet)
- [CREATE TABLE](create-table)
