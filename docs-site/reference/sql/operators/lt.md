---
title: Less than — Opteryx Operator
description: Returns true when the left operand is less than the right operand. Symbol: <
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Less than

Returns true when the left operand is less than the right operand.

**Category:** comparison

**SQL symbol:** `<`

**Precedence:** level 9 of 15 (1 binds tightest) — see [operator precedence](../operators#operator-precedence).

## Syntax

```sql
<left> < <right>
```

## Parameters

- **`<left>`** — The value to compare. Strings order byte-by-byte, so uppercase sorts before lowercase. Accepts [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`nvarchar`](../types/nvarchar), [`time`](../types/time), [`timestamp`](../types/timestamp), [`uuid`](../types/uuid), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).
- **`<right>`** — The value to compare it against. Accepts [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`nvarchar`](../types/nvarchar), [`time`](../types/time), [`timestamp`](../types/timestamp), [`uuid`](../types/uuid), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).

## Returns

[`boolean`](../types/boolean)

## Examples

```sql
SELECT name FROM $planets WHERE gravity < 5;
```

```
Mercury
Mars
Pluto
```

## Signatures

- `date < date` → boolean
- `date < timestamp` → boolean
- `decimal < decimal` → boolean
- `decimal < float` → boolean
- `decimal < integer` → boolean
- `float < decimal` → boolean
- `float < float` → boolean
- `float < integer` → boolean
- `integer < decimal` → boolean
- `integer < float` → boolean
- `integer < integer` → boolean
- `interval < interval` → boolean
- `nvarchar < nvarchar` → boolean
- `nvarchar < varbinary` → boolean
- `nvarchar < varchar` → boolean
- `time < time` → boolean
- `timestamp < date` → boolean
- `timestamp < timestamp` → boolean
- `uuid < uuid` → boolean
- `varbinary < nvarchar` → boolean
- `varbinary < varbinary` → boolean
- `varbinary < varchar` → boolean
- `varchar < nvarchar` → boolean
- `varchar < varbinary` → boolean
- `varchar < varchar` → boolean

## Notes

NULL on either side gives NULL, so ordering comparisons never match an absent value.

## See Also

- [Less than or equal `<=`](lteq)
- [Greater than `>`](gt)
- [Greater than or equal `>=`](gteq)
- [NULL semantics](../advanced/adv-null-semantics)
