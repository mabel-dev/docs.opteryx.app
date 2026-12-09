---
title: NULLIF — Opteryx Function
description: Compares the two arguments and yields null when they are equal; otherwise preserves the first argument.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# NULLIF

Compares the two arguments and yields null when they are equal; otherwise preserves the first argument.

**Category:** Utility Functions

## Syntax

```sql
NULLIF(value, compare)
```

## Arguments

- **value** `any`
    A branch value. All branches must share one blendable family — all BOOLEAN, all string, or a numeric/temporal scalar mix. DECIMAL is not blendable; CAST it to FLOAT64 first.
- **compare** `any`
    A branch value. All branches must share one blendable family — all BOOLEAN, all string, or a numeric/temporal scalar mix. DECIMAL is not blendable; CAST it to FLOAT64 first.

## Returns

**same as `value`** — Returns a value with the same type as `value`.

## Examples

```sql
SELECT NULLIF(5, 5), NULLIF(5, 6);
```

```
NULL | 5
```

```sql
SELECT name, NULLIF(number_of_moons, 0) FROM $planets WHERE id <= 4;
```

```
Mercury | NULL
Venus   | NULL
Earth   | 1
Mars    | 2
```
