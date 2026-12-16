---
title: Addition — Opteryx Operator
description: Returns the sum of two numeric or interval-compatible operands. Symbol: +
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Addition

Returns the sum of two numeric or interval-compatible operands.

**Category:** binary

**SQL symbol:** `+`

**Precedence:** level 5 of 15 (1 binds tightest) — see [operator precedence](../operators#operator-precedence).

## Syntax

```sql
<left> + <right>
```

## Parameters

- **`<left>`** — The value to add to. A DATE or TIMESTAMP is accepted only with an INTERVAL on the other side - two dates cannot be added. Accepts [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`time`](../types/time), [`timestamp`](../types/timestamp).
- **`<right>`** — The value to add. Mixing numeric types widens the result: INTEGER with FLOAT gives FLOAT, INTEGER with DECIMAL gives DECIMAL. Accepts [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`time`](../types/time), [`timestamp`](../types/timestamp).

## Returns

[`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`time`](../types/time), [`timestamp`](../types/timestamp)

## Examples

```sql
SELECT name, number_of_moons + 1 FROM $planets LIMIT 3;
```

```
Mercury | 1
Venus   | 1
Earth   | 2
```

```sql
SELECT CAST('2026-01-01' AS DATE) + INTERVAL '1' MONTH;
```

```
2026-02-01 00:00:00+00:00
```

## Signatures

- `date + interval` → timestamp
- `date + time` → timestamp
- `decimal + decimal` → decimal
- `decimal + float` → float
- `decimal + integer` → decimal
- `float + decimal` → float
- `float + float` → float
- `float + integer` → float
- `integer + decimal` → decimal
- `integer + float` → float
- `integer + integer` → integer
- `interval + date` → timestamp
- `interval + interval` → interval
- `interval + time` → time
- `interval + timestamp` → timestamp
- `time + date` → timestamp
- `time + interval` → time
- `timestamp + interval` → timestamp

## Notes

Adding NULL gives NULL. Date arithmetic is only ever date-plus-interval, and the result is a TIMESTAMP even when the operand was a DATE - see Signatures.

## See Also

- [Subtraction `-`](minus)
- [Multiplication `*`](multiply)
- [Division `/`](divide)
