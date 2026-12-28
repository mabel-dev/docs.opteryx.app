---
title: READ_JSONL — Opteryx Reference
description: Query a JSON Lines (JSONL) file directly by path, without registering it as a table
---

# READ_JSONL

`READ_JSONL` is a table function: it reads a JSON Lines file (one JSON object per line)
directly by path, without registering it as a table in a catalog first. Use it in a
`FROM` clause wherever a table name is expected.

## Syntax

~~~sql
FROM READ_JSONL(<path> [, ignore_errors => <boolean>]
                        [, infer_sample_size => <integer>]
                        [, as_variant => '<column>']
                        [, credentials => '<workspace>.<secret>'])
~~~

## Parameters

- **`<path>`** — single string literal giving the file path (or glob pattern matching
  multiple files) to read.
- **`ignore_errors => <boolean>`**, default `false` — If `false`, a malformed JSON
  record fails the query. If `true`, malformed records are skipped instead.
- **`infer_sample_size => <integer>`**, default `5` — Number of rows sampled to infer
  each column's type.
- **`as_variant => '<column>'`** — read each record whole, as one `VARIANT` column with
  the given name, instead of splitting its top-level keys into columns. Nothing is
  inferred, so `infer_sample_size` cannot be used with it. A line that is not exactly one
  JSON object is malformed (skipped with `ignore_errors => true`). A `VARIANT` holds values
  nested at most 1024 levels deep: a deeper record fails the query, naming its line, or
  with `ignore_errors => true` is skipped and counted in the query's messages.
- **`credentials => '<workspace>.<secret>'`** — read a private `gs://` or `s3://`
  path with a stored [secret](create-secret). A string literal naming the secret, qualified
  with its workspace; never the credential itself. Every file read must fall under the
  secret's `SCOPE`, and you need `ALTER` on the secret's whole workspace to use it.

## Examples

### Query a Single File
~~~sql
SELECT *
  FROM READ_JSONL('data/events.jsonl');
~~~

### Skip Malformed Records Instead of Failing
~~~sql
SELECT *
  FROM READ_JSONL('data/events.jsonl', ignore_errors => true);
~~~

### Query a Set of Files with a Glob
~~~sql
SELECT *
  FROM READ_JSONL('data/events-*.jsonl');
~~~

### Alias the Relation
~~~sql
SELECT e.id, e.status
  FROM READ_JSONL('data/events.jsonl') AS e
 WHERE e.status = 'ok';
~~~

### Read Each Record as One VARIANT Column
~~~sql
SELECT data->'user'->>'name' AS name
  FROM READ_JSONL('data/events.jsonl', as_variant => 'data');
~~~

### Read a File That Is One JSON Document
Some systems write a whole file as one JSON document with the records in a list, such as
AWS CloudTrail's `{"Records": [...]}`. If the document is on one line, read it whole and
expand the list with [`CROSS JOIN UNNEST`](joins#cross-join-unnest):

~~~sql
SELECT event->>'eventTime' AS at, event->>'eventName' AS action
  FROM READ_JSONL('data/cloudtrail/*.json.gz', as_variant => 'file')
 CROSS JOIN UNNEST(file->'Records') AS event;
~~~

### Read a Private Bucket with a Stored Secret
~~~sql
SELECT *
  FROM READ_JSONL('gs://acme-exports/billing/2026-10/*.jsonl',
                  credentials => 'analytics.billing_reader');
~~~

## Notes

- Column types are `INTEGER`, `FLOAT`, `BOOLEAN`, `VARCHAR`, `NULL`, `VARIANT` and
  `ARRAY`. A nested JSON object is read as `VARIANT`. An array whose elements are all
  scalars of one kind (all numbers, all strings or all booleans) is read as `ARRAY`; any
  other array (mixed kinds, or arrays of arrays) is read as its JSON text, a `VARCHAR`.
- Column names and types are inferred from the file's own content at query-plan time;
  there is no `AS alias(col1, col2, ...)` form to rename columns — use `SELECT ... AS
  new_name` instead. A plain relation alias (`AS alias`, no column list) is supported.
- Standard filter and column pushdown apply: simple `WHERE column op literal`
  predicates and the columns your query actually references are pushed into the read.
- A glob path (containing `*`, `?`, or `[`) matches multiple files; their combined
  content is read as one relation. Every matched file's columns and inferred types must
  agree with the first file's — a file whose schema disagrees fails the query rather
  than silently producing mismatched or missing columns.
- `gs://bucket/object` and `s3://bucket/object` paths are supported. **Without
  `credentials =>`** they are always fetched anonymously (a public object is read; a
  private one fails with an error) — Opteryx never signs a request or uses platform
  credentials on your behalf for a path given to `READ_JSONL`, and never picks a secret
  from the path. Glob patterns are not supported on the anonymous path, because
  listing a bucket's contents needs a permission a public, unauthenticated read does
  not have. **With `credentials =>`** the read is signed with the named
  [secret](create-secret), and globs work: every file the glob expands to is checked against
  the secret's `SCOPE` before anything is read. Use `gs://`, not `gcs://`.

## See Also

- [Query Archived Audit Logs](/docs/guides/query-archived-audit-logs)
- [CREATE SECRET](create-secret)
- [Secret Management](/docs/reference/sql/advanced/adv-secret-management)
- [READ_CSV](read-csv)
- [READ_PARQUET](read-parquet)
- [READ_VORTEX](read-vortex)
- [CREATE TABLE](create-table)
