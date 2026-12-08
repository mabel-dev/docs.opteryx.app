---
title: SQRT — Opteryx Function
description: Computes the square root of the input as a FLOAT64. The result follows IEEE 754 like the rest of the engine's float arithmetic (`POWER`, `LOG`, `/`): a negative input, integer or DECIMAL included, gives `NaN` rather than an error.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# SQRT

Computes the square root of the input as a FLOAT64. The result follows IEEE 754 like the rest of the engine's float arithmetic (`POWER`, `LOG`, `/`): a negative input, integer or DECIMAL included, gives `NaN` rather than an error.

**Category:** Numeric Functions

## Syntax

```sql
SQRT(num)
```

## Arguments

- **num** `number`
    Numeric input value.

## Returns

**FLOAT** — Returns the computed result as `FLOAT`.

## Examples

```sql
SELECT SQRT(16), SQRT(2);
```

```
4.0 | 1.4142135623730951
```
