---
title: ABS — Opteryx Function
description: Calculates the absolute value of the input number.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# ABS

Calculates the absolute value of the input number.

**Category:** Numeric Functions

## Syntax

```sql
ABS(num)
```

## Arguments

- **num** `number`
    Numeric input value.

## Returns

**same as `num`** — Returns a value with the same type as `num`.

## Examples

```sql
SELECT ABS(-7), ABS(3.5);
```

```
7 | 3.5
```
