---
title: COSINE_DISTANCE — Opteryx Function
description: Embeds both texts with the active embedding provider and returns 1 - cosine similarity.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# COSINE_DISTANCE

Embeds both texts with the active embedding provider and returns 1 - cosine similarity.

**Category:** Text Similarity Functions

## Syntax

```sql
COSINE_DISTANCE(arr, vec)
```

```sql
COSINE_DISTANCE(index, query)
```

## Arguments

- **arr** `varchar`
    First text input.
- **vec** `varchar`
    Second text input.
- **index** `vector`
    Input value of type `vector`.
- **query** `varchar`
    String input value.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.
