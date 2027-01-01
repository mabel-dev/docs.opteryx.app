---
title: Choosing an Index in Opteryx - Text and Embedding Indexes
description: When to use a text index, an embedding index or no index at all in Opteryx. Find exact words and codes with MATCH and BM25, find similar meaning with embeddings, and avoid the common surprises.
---

# Choosing an Index

An index makes a text column searchable. Opteryx has two kinds, and they find different
things:

| You want to find | Use |
|------------------|-----|
| Rows that contain particular words, names or codes, best matches first | [Text index](#text-index) |
| Rows that mean something similar, whatever words they use | [Embedding index](#embedding-index) |
| The middle or end of a word, or an exact phrase | [No index](#when-you-dont-need-an-index): `LIKE` or `ILIKE` |
| Rows by id, date or number | [No index](#when-you-dont-need-an-index): an ordinary `WHERE`, and perhaps `CLUSTER BY` |

If you aren't sure, ask what someone will type. For `ERR-4012` or `invoice`, use a text
index. For "customer can't sign in", where the rows might say "locked out of my account",
use an embedding index.

## Compare the Two

| | Text index | Embedding index |
|---|------------|-----------------|
| Finds | The words you typed | Text with a similar meaning |
| Good for | Error codes, product names, CVE numbers, log messages | Questions, descriptions, support tickets |
| Misses | Synonyms: `invoice` doesn't find `bill` | Exact codes, which it may rank below similar text |
| Filter with | `MATCH ... AGAINST` | `MATCH ... AGAINST` |
| Rank with | [`BM25`](/docs/reference/sql/functions/bm25) | [`COSINE_SIMILARITY`](/docs/reference/sql/functions/cosine_similarity) |
| Long text | Every word is indexed, by its first 16 characters | Only the first 512 tokens are read, a few hundred words |
| How many | One per column, on as many columns as you like | One per table |
| Rows already in the table | Filled by `OPTIMIZE TABLE` | Filled when their text is next written |

A column can have one index, so it can't have both kinds. To search the same text both
ways, keep a copy of it in a second column and index each one.

## Text Index

Create the index, giving it a name and the column to search. The examples use a small table
of support tickets:

~~~sql
CREATE TABLE acme.support.tickets (id BIGINT, subject VARCHAR, body VARCHAR);

CREATE TEXT INDEX body_words ON acme.support.tickets (body);

INSERT INTO acme.support.tickets VALUES
  (1, 'Login', 'Login fails with ERR-4012 after a password reset'),
  (2, 'Sign-in', 'I cannot get into my account since this morning'),
  (3, 'Export', 'Export fails, then the retry fails with ERR-4012-B'),
  (4, 'Billing', 'Please cancel the duplicate invoice'),
  (5, 'Reset', 'Password reset email never arrives');
~~~

`MATCH` keeps the rows that hold any of the words, and `BM25` scores them. Rarer words count
for more, and so does a word in a short text:

~~~sql
SELECT id, BM25(body, 'password reset') AS score
  FROM acme.support.tickets
 WHERE MATCH (body) AGAINST ('password reset')
 ORDER BY score DESC;
~~~

| id | score |
|----|-------|
| 5 | 0.94 |
| 1 | 0.72 |

To insist on a word or rule one out, use `IN BOOLEAN MODE` with `+` and `-`:

~~~sql
SELECT id
  FROM acme.support.tickets
 WHERE MATCH (body) AGAINST ('+fails -export' IN BOOLEAN MODE);
-- 1
~~~

### How Words Are Matched

- **Case doesn't matter.** `Login` finds `login`.
- **Words match whole.** `fail` doesn't find `fails`.
- **`*` finds words by how they start.** `fail*` finds `fail`, `fails`, `failed` and `failure`,
  and also `failsafe`. It works at the end of a word only, in every mode and in `BM25`.
- **Only the first 16 characters of a word are stored and searched.** Longer words that start
  with the same 16 characters look the same to the index.
- **Words joined by `-`, `.` or `_` are stored whole and in parts.** `4012` finds both
  `ERR-4012` and `ERR-4012-B`. Searching for `ERR-4012` finds only tickets with exactly that
  code, not `ERR-4012-B`.
- **Word order is ignored.** For an exact phrase, use `ILIKE '%password reset%'`.

## Embedding Index

An embedding index stores a list of numbers that represents what each text means. A search
compares the meaning of your words with the meaning of each row.

~~~sql
CREATE EMBEDDING INDEX subject_meaning ON acme.support.tickets (subject);
~~~

Rank with `COSINE_SIMILARITY`. A higher score is closer in meaning:

~~~sql
SELECT id, subject, COSINE_SIMILARITY(subject, 'cannot sign in') AS score
  FROM acme.support.tickets
 ORDER BY score DESC
 LIMIT 10;
~~~

`MATCH` also works, and keeps the rows that score at least `match_threshold`, which is 0.5
unless you set it. Useful matches can score lower than that, so look at the scores first and
set it to suit your text:

~~~sql
SET match_threshold = 0.3;

SELECT id, subject
  FROM acme.support.tickets
 WHERE MATCH (subject) AGAINST ('cannot sign in');
~~~

Ranking always returns the *nearest* rows, even when none of them are relevant, so check the
scores as well as the order. `IN BOOLEAN MODE` and `BM25` need a text index.

## Search From OData

[OData](/docs/guides/querying-via-odata#searching-text) `$search` uses the table's text indexes
if it has any, and its embedding index if it doesn't. With text indexes on several columns, it
searches all of them. Adding a text index to a table that has an embedding index therefore
changes what `$search` finds: words rather than meaning.

## Create the Index Early

Rows written with SQL after the index exists are indexed as they are written, and uploaded files
fill text indexes too. Rows that were already there are not indexed, and a search can miss them:

- **Text index:** run [`OPTIMIZE TABLE`](/docs/reference/sql/statements/optimize-table).
- **Embedding index:** `OPTIMIZE TABLE` and uploads don't create embeddings. Write the text again
  instead, for example `UPDATE acme.support.tickets SET subject = subject`. On a large table,
  use a `WHERE` to do it in batches.

A materialized view fills its index each time it refreshes.

An index makes the table larger and writes slower. An embedding index costs more than a text
index on both counts, so index only the columns people search.

## When You Don't Need an Index

- **The middle or end of a word, or a phrase.** `LIKE` and `ILIKE` work on any text column, and
  `ILIKE '%ware%'` finds `software` and `warehouse`.
- **Exact values, dates and ranges.** Use `=`, `IN`, `BETWEEN` and so on. If you often filter
  a large table by the same column, sorting the table by it with
  [`ALTER TABLE ... CLUSTER BY`](/docs/reference/sql/statements/alter-table) lets queries skip
  data that can't match.
- **An occasional search of a small table.** `ILIKE` may be all you need.

## See or Drop an Index

`SHOW CREATE TABLE` lists a table's indexes. An index is stored as a column that `SELECT *`
leaves out, so its name can't be the same as another column's.

~~~sql
DROP TEXT INDEX body_words ON acme.support.tickets;
~~~

Dropping an index keeps the text. You can't drop or rename a column while it has an index, so
drop the index first.

## See Also

- [CREATE TEXT INDEX](/docs/reference/sql/statements/create-text-index)
- [CREATE EMBEDDING INDEX](/docs/reference/sql/statements/create-embedding-index)
- [DROP INDEX](/docs/reference/sql/statements/drop-index)
- [BM25](/docs/reference/sql/functions/bm25)
- [MATCH](/docs/reference/sql/functions/match)
- [COSINE_SIMILARITY](/docs/reference/sql/functions/cosine_similarity)
- [OPTIMIZE TABLE](/docs/reference/sql/statements/optimize-table)
