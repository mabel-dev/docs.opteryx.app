---
title: POWER — Opteryx Function
description: Raise base to exponent (SQL-92).
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# POWER

Raise base to exponent (SQL-92).

**Category:** Numeric Functions

## Syntax

```sql
POWER(num, exp)
```

## Arguments

- **num** `number`
    Numeric input value.
- **exp** `number`
    Exponent to raise the base value by.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.

## Examples

```sql
SELECT POWER(2, 10), POWER(9, 0.5);
```

```
1024.0 | 3.0
```

```sql
SELECT ROUND(PI() * POWER(diameter / 2, 2)) FROM $planets WHERE name = 'Earth';
```

```
127796483.0
```
