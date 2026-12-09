---
title: ROUND — Opteryx Function
description: Rounds input number to nearest integer or specified decimal places.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# ROUND

Rounds input number to nearest integer or specified decimal places.

**Category:** Numeric Functions

## Syntax

```sql
ROUND(num)
```

```sql
ROUND(num, precision)
```

## Arguments

- **num** `number`
    Numeric value to round.
- **precision** `integer`
    Number of decimal places to keep. Negative values round to tens, hundreds, and larger positions.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.

## Examples

```sql
SELECT ROUND(2.5), ROUND(3.5), ROUND(-2.5);
```

```
3.0 | 4.0 | -3.0
```

```sql
SELECT ROUND(3.14159, 2);
```

```
3.14
```

```sql
SELECT name, ROUND(LOG(diameter, 10), 2) FROM $planets WHERE id <= 3;
```

```
Mercury | 3.69
Venus   | 4.08
Earth   | 4.11
```

## Usage Notes

Uses PyArrow's default half-to-even rule to break ties when a value falls exactly between two candidates.
