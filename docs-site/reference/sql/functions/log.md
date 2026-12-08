---
title: LOG — Opteryx Function
description: Logarithm with arbitrary base.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# LOG

Logarithm with arbitrary base.

**Category:** Numeric Functions

## Syntax

```sql
LOG(num, base)
```

## Arguments

- **num** `number`
    Numeric input value.
- **base** `number`
    Numeric input value.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.

## Examples

```sql
SELECT LOG(100, 10), LOG(8, 2);
```

```
2.0 | 3.0
```
