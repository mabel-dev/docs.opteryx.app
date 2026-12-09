---
title: FLOOR — Opteryx Function
description: Calculates the largest integer less than or equal to the input.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# FLOOR

Calculates the largest integer less than or equal to the input.

**Category:** Numeric Functions

## Syntax

```sql
FLOOR(num, [scale...])
```

## Arguments

- **num** `number`
    Numeric value to round downward.
- **scale** `integer` [optional | variadic]
    Decimal scale to apply before taking the floor. Negative values round to tens, hundreds, and larger positions. Optional. Can be repeated.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.

## Examples

```sql
SELECT FLOOR(2.9), FLOOR(-2.1);
```

```
2.0 | -3.0
```

```sql
SELECT name, gravity, FLOOR(gravity) FROM $planets WHERE id <= 3;
```

```
Mercury | 3.7 | 3.0
Venus   | 8.9 | 8.0
Earth   | 9.8 | 9.0
```

## Usage Notes

When `scale` is provided, positive values affect digits to the right of the decimal point and negative values affect tens, hundreds, and larger positions.
