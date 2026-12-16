---
title: ANY_MATCH — Opteryx Function
description: TRUE if the lambda is TRUE for any element; otherwise NULL if it is NULL for any element; otherwise FALSE. An empty array gives FALSE, a NULL array NULL.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# ANY_MATCH

TRUE if the lambda is TRUE for any element; otherwise NULL if it is NULL for any element; otherwise FALSE. An empty array gives FALSE, a NULL array NULL.

**Category:** Array Functions

## Syntax

```sql
ANY_MATCH(arr, LAMBDA x : condition)
```

## Arguments

- **arr** `array`
    The array whose elements the lambda reads.
- **lambda** `lambda`
    `LAMBDA x : condition` - `x` is one element of `arr`; the body may also read the row's other columns.

## Returns

**BOOLEAN** — Returns the computed result as `BOOLEAN`.

## Examples

```sql
SELECT name
FROM $planets
WHERE ANY_MATCH(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) = 1);
```

```
Mercury
Mars
Saturn
Uranus
```
