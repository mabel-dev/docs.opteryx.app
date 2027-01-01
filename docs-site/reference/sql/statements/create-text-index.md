---
title: CREATE TEXT INDEX Statement — Opteryx Reference
description: SQL CREATE TEXT INDEX statement syntax and examples for searching the words in a text column in Opteryx
---

# CREATE TEXT INDEX

The `CREATE TEXT INDEX` statement indexes the words in a text column, so that
[`MATCH ... AGAINST`](/docs/reference/sql/functions/match) can find rows by the words they
contain and [`BM25`](/docs/reference/sql/functions/bm25) can put the best matches first.

To search by meaning instead, use [CREATE EMBEDDING INDEX](create-embedding-index).
[Choosing an index](/docs/reference/sql/advanced/adv-choosing-an-index) compares the two.

## Syntax

~~~sql
CREATE TEXT INDEX <index_name> ON <table_name> ( <column_name> );
~~~

## Parameters

- **`<index_name>`** — a name for the index. The index is stored as a column of the table, so
  the name can't be the same as an existing column's.
- **`<table_name>`** — fully qualified as `<workspace>.<collection>.<table_name>`. It can be a
  table or a materialized view, but not a view.
- **`<column_name>`** — the one column to index. It must be `VARCHAR` or `NVARCHAR`.

## Examples

### Index and Search a Column
~~~sql
CREATE TEXT INDEX body_words ON acme.support.tickets (body);

SELECT id, BM25(body, 'password reset') AS score
  FROM acme.support.tickets
 WHERE MATCH (body) AGAINST ('password reset')
 ORDER BY score DESC;
~~~

### Include the Rows Already in the Table
~~~sql
CREATE TEXT INDEX body_words ON acme.support.tickets (body);

OPTIMIZE TABLE acme.support.tickets;
~~~

### Index More Than One Column
Each column needs its own index:

~~~sql
CREATE TEXT INDEX subject_words ON acme.support.tickets (subject);

CREATE TEXT INDEX body_words ON acme.support.tickets (body);
~~~

## Notes

- Requires the `owner` role on the table, as `ALTER TABLE` does.
- Rows written with SQL or uploaded after the index exists are indexed as they are written. Rows
  that were already there are not found until [OPTIMIZE TABLE](optimize-table) has indexed them.
  One run may not reach every file of a large table.
- A materialized view fills its index each time it refreshes.
- Only the first 16 characters of each word are stored and searched. A query that searches for
  a longer word returns a message saying what was searched for instead.
- Words match whole: `fail` doesn't find `fails`. Search for `fail*` to find every word that
  starts with `fail`.
- A column can have one search index, either text or embedding. A table can have text indexes on
  several columns.
- `SELECT *` leaves the index's column out, and you can't write to it.
- A column can't be dropped, renamed or given another type while it has an index. Use
  [DROP INDEX](drop-index) first.
- `IF NOT EXISTS` and `OR REPLACE` are **not supported**. Creating an index that already exists is
  refused.

## See Also

- [Choosing an index](/docs/reference/sql/advanced/adv-choosing-an-index)
- [CREATE EMBEDDING INDEX](create-embedding-index)
- [DROP INDEX](drop-index)
- [OPTIMIZE TABLE](optimize-table)
- [SHOW CREATE](show-create)
