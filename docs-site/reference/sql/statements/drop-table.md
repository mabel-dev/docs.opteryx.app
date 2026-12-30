---
title: DROP TABLE - SQL Syntax, IF EXISTS and Examples — Opteryx
description: SQL DROP TABLE syntax and examples - drop one or several tables, DROP TABLE IF EXISTS, what is not supported (CASCADE, PURGE), and when to use TRUNCATE or DELETE instead.
---

# DROP TABLE

The `DROP TABLE` statement removes a table.

## Syntax

~~~sql
DROP TABLE [ IF EXISTS ] <table_name> [, ...];
~~~

## Parameters

- **`<table_name>`** — fully qualified as `<workspace>.<collection>.<table_name>`. Multiple
  names may be given, comma-separated, to drop several tables in one statement.
- `IF EXISTS` — skip the operation without error if the table does not exist, instead of
  refusing the statement.

## Examples

### Drop a Table
~~~sql
DROP TABLE workspace.collection.staging_data;
~~~

### Drop Multiple Tables
~~~sql
DROP TABLE workspace.collection.table1, workspace.collection.table2;
~~~

### Drop Only If It Exists
~~~sql
DROP TABLE IF EXISTS workspace.collection.staging_data;
~~~

## DROP TABLE, TRUNCATE or DELETE?

| You want to | Use |
| --- | --- |
| Remove the table, its schema and its data | `DROP TABLE` |
| Empty the table but keep it, and its schema, for new rows | [TRUNCATE TABLE](truncate-table) |
| Remove only the rows that match a condition | [DELETE](delete) |

## Notes

- Requires the `owner` role on the table, and a connector that supports dropping — not every backend does.
- `CASCADE`, `RESTRICT` and `PURGE` are **not supported** and are rejected when the query is planned rather than accepted and ignored.
- `DROP TABLE` against a materialized view is rejected and points you to [DROP MATERIALIZED VIEW](drop-materialized-view) — its backing table cannot be dropped out from under it.
- Dropping a table removes the data it holds; you can't undo this.
- If you drop a table by accident, [contact us straight away](/docs/support/getting-help#if-you-dropped-something-by-accident). We may be able to recover it, but we can't guarantee it: automated jobs reclaim the storage, which may limit the options.

## See Also

- [CREATE TABLE](create-table)
- [ALTER TABLE](alter-table)
- [TRUNCATE TABLE](truncate-table)
- [DROP MATERIALIZED VIEW](drop-materialized-view)
