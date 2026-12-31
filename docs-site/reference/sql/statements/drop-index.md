---
title: DROP INDEX Statement — Opteryx Reference
description: SQL DROP INDEX statement syntax and examples for removing a text or embedding index in Opteryx
---

# DROP INDEX

The `DROP INDEX` statement removes a text index or an embedding index from a table. The text it
was made from is kept.

## Syntax

~~~sql
DROP [ TEXT | EMBEDDING ] INDEX <index_name> ON <table_name>;
~~~

## Parameters

- `TEXT` or `EMBEDDING` — optional. If you name the type, the statement is refused when the index
  is of the other type.
- **`<index_name>`** — the index to drop. [SHOW CREATE](show-create) lists a table's indexes.
- **`<table_name>`** — fully qualified as `<workspace>.<collection>.<table_name>`.

## Examples

### Drop an Index
~~~sql
DROP INDEX body_words ON acme.support.tickets;
~~~

### Drop an Index of a Given Type
~~~sql
DROP TEXT INDEX body_words ON acme.support.tickets;

DROP EMBEDDING INDEX subject_meaning ON acme.support.tickets;
~~~

### Change a Column's Index Type
A column can have one index, so drop the old one first:

~~~sql
DROP TEXT INDEX body_words ON acme.support.tickets;

CREATE EMBEDDING INDEX body_meaning ON acme.support.tickets (body);
~~~

## Notes

- Requires the `owner` role on the table, as `ALTER TABLE` does.
- Once the index is gone, `MATCH` on the column is refused, and so is `BM25`. `LIKE` and `ILIKE`
  still work.
- Creating the index again starts from empty. Existing rows have to be indexed again, and for an
  embedding index that means embedding all of the text again.
- `IF EXISTS` is **not supported**, and one statement drops one index.

## See Also

- [CREATE TEXT INDEX](create-text-index)
- [CREATE EMBEDDING INDEX](create-embedding-index)
- [Choosing an index](/docs/reference/sql/advanced/adv-choosing-an-index)
- [ALTER TABLE](alter-table)
