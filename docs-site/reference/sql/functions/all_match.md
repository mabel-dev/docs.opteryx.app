---
title: ALL_MATCH — Opteryx Function
description: FALSE if the lambda is FALSE for any element; otherwise NULL if it is NULL for any element; otherwise TRUE. An empty array gives TRUE, a NULL array NULL.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# ALL_MATCH

FALSE if the lambda is FALSE for any element; otherwise NULL if it is NULL for any element; otherwise TRUE. An empty array gives TRUE, a NULL array NULL.

**Category:** Array Functions

## Syntax

```sql
ALL_MATCH(arr, LAMBDA x : condition)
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
SELECT name, ALL_MATCH(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) > 1)
FROM $planets
WHERE id <= 4;
```

```
Mercury | false
Venus   | true
Earth   | true
Mars    | false
```
