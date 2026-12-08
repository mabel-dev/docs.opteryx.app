---
title: SIGN — Opteryx Function
description: Computes -1 for negative, 0 for zero, 1 for positive.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# SIGN

Computes -1 for negative, 0 for zero, 1 for positive.

**Category:** Numeric Functions

## Syntax

```sql
SIGN(num)
```

## Arguments

- **num** `number`
    Numeric input value.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT SIGN(-12), SIGN(0), SIGN(4.5);
```

```
-1 | 0 | 1
```
