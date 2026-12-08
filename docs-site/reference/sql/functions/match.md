---
title: MATCH — Opteryx Function
description: True when the cosine similarity of the column's stored embeddings and the query's >= the `match_threshold` session variable (default 0.5). The column must have an embedding index (CREATE EMBEDDING INDEX); its vectors are read, and only the query is embedded, by the installed embedder, which must be the one the index was built with. A row with no vector (NULL or empty text) never matches.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# MATCH

True when the cosine similarity of the column's stored embeddings and the query's >= the `match_threshold` session variable (default 0.5). The column must have an embedding index (CREATE EMBEDDING INDEX); its vectors are read, and only the query is embedded, by the installed embedder, which must be the one the index was built with. A row with no vector (NULL or empty text) never matches.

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

## Returns

**BOOLEAN** — Returns the computed result as `BOOLEAN`.

## Usage Notes

Canonical form is `MATCH(str) AGAINST(pattern)`. Opteryx normalizes this syntax to an internal helper.
