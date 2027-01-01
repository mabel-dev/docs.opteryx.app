---
title: CREATE EMBEDDING INDEX Statement — Opteryx Reference
description: SQL CREATE EMBEDDING INDEX statement syntax and examples for searching a text column by meaning in Opteryx
---

# CREATE EMBEDDING INDEX

The `CREATE EMBEDDING INDEX` statement indexes the meaning of the text in a column, so that a
search can find rows that say something similar in different words. For each row it stores an
embedding: a list of numbers that represents what the text means.

To find exact words, names or codes instead, use [CREATE TEXT INDEX](create-text-index).
[Choosing an index](/docs/reference/sql/advanced/adv-choosing-an-index) compares the two.

## Syntax

~~~sql
CREATE EMBEDDING INDEX <index_name> ON <table_name> ( <column_name> );
~~~

## Parameters

- **`<index_name>`** — a name for the index. The index is stored as a column of the table, so
  the name can't be the same as an existing column's.
- **`<table_name>`** — fully qualified as `<workspace>.<collection>.<table_name>`. It can be a
  table or a materialized view, but not a view.
- **`<column_name>`** — the one column to index. It must be `VARCHAR` or `NVARCHAR`.

## Examples

### Index a Column and Rank by Similarity
~~~sql
CREATE EMBEDDING INDEX subject_meaning ON acme.support.tickets (subject);

SELECT id, subject, COSINE_SIMILARITY(subject, 'cannot sign in') AS score
  FROM acme.support.tickets
 ORDER BY score DESC
 LIMIT 10;
~~~

### Filter by Similarity
`MATCH` keeps the rows that score at least `match_threshold`, which is 0.5 unless you set it.
Useful matches can score lower, so look at the scores first:

~~~sql
SET match_threshold = 0.3;

SELECT id, subject
  FROM acme.support.tickets
 WHERE MATCH (subject) AGAINST ('cannot sign in');
~~~

### Include the Rows Already in the Table
Writing the text again creates its embeddings. On a large table, use a `WHERE` to do it in
batches:

~~~sql
UPDATE acme.support.tickets SET subject = subject;
~~~

## Notes

- Requires the `owner` role on the table, as `ALTER TABLE` does.
- Rows written with SQL after the index exists are embedded as they are written. Rows that were
  already there are not, and a search can miss them. The query returns a message when that might
  have happened.
- Uploaded files are not embedded.
- [OPTIMIZE TABLE](optimize-table) keeps existing embeddings but doesn't create missing ones.
- A materialized view fills its index each time it refreshes.
- A table can have one embedding index. It can also have text indexes, on other columns.
- The index keeps using the embedding model it was created with. In your own process, that model
  must be loaded to create, fill or search the index; without one the statement is refused.
- `SELECT *` leaves the index's column out, and you can't write to it.
- A column can't be dropped, renamed or given another type while it has an index. Use
  [DROP INDEX](drop-index) first.
- `IF NOT EXISTS` and `OR REPLACE` are **not supported**. Creating an index that already exists is
  refused.

## See Also

- [Choosing an index](/docs/reference/sql/advanced/adv-choosing-an-index)
- [CREATE TEXT INDEX](create-text-index)
- [DROP INDEX](drop-index)
- [COSINE_SIMILARITY](/docs/reference/sql/functions/cosine_similarity)
- [SHOW CREATE](show-create)
