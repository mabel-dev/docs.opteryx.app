---
title: MATCH — Opteryx Function
description: The column must have a search index. Over a text index (CREATE TEXT INDEX), true when the row holds any of the words, and `word*` is any word that starts that way; IN BOOLEAN MODE takes `+word` (must be there) and `-word` (must not be). Only the first 16 characters of a word are indexed and searched. Over an embedding index (CREATE EMBEDDING INDEX), true when the cosine similarity of the stored embedding and the query's >= the `match_threshold` session variable (default 0.5); only the query is embedded, by the installed embedder, which must be the one the index was built with. A row with no text never matches.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# MATCH

The column must have a search index. Over a text index (CREATE TEXT INDEX), true when the row holds any of the words, and `word*` is any word that starts that way; IN BOOLEAN MODE takes `+word` (must be there) and `-word` (must not be). Only the first 16 characters of a word are indexed and searched. Over an embedding index (CREATE EMBEDDING INDEX), true when the cosine similarity of the stored embedding and the query's >= the `match_threshold` session variable (default 0.5); only the query is embedded, by the installed embedder, which must be the one the index was built with. A row with no text never matches.

**Category:** String Functions

## Syntax

```sql
MATCH(str) AGAINST(pattern)
```

## Arguments

- **index** `vector`
    Input value of type `vector`.
- **query** `varchar`
    String input value.
- **found** `boolean`
    Boolean input value.

## Returns

**BOOLEAN** — Returns the computed result as `BOOLEAN`.

## Usage Notes

Canonical form is `MATCH(str) AGAINST(pattern)`. Opteryx normalizes this syntax to an internal helper.
