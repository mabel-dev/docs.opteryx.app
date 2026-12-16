---
title: Equals — Opteryx Operator
description: Returns true when both operands compare equal. Symbol: =
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Equals

Returns true when both operands compare equal.

**Category:** comparison

**SQL symbol:** `=`

**Precedence:** level 9 of 15 (1 binds tightest) — see [operator precedence](../operators#operator-precedence).

## Syntax

```sql
<left> = <right>
```

## Parameters

- **`<left>`** — The value to compare. Numeric types compare across the family, so `1 = 1.0` is true. Accepts [`boolean`](../types/boolean), [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`nvarchar`](../types/nvarchar), [`time`](../types/time), [`timestamp`](../types/timestamp), [`uuid`](../types/uuid), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).
- **`<right>`** — The value to compare it against. It must be type-compatible with the left - a number and a string are rejected rather than coerced. Accepts [`boolean`](../types/boolean), [`date`](../types/date), [`decimal`](../types/decimal), [`float`](../types/float), [`integer`](../types/integer), [`interval`](../types/interval), [`nvarchar`](../types/nvarchar), [`time`](../types/time), [`timestamp`](../types/timestamp), [`uuid`](../types/uuid), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).

## Returns

[`boolean`](../types/boolean)

## Examples

```sql
SELECT name FROM $planets WHERE name = 'Earth';
```

```
Earth
```

```sql
SELECT 'Mars' = 'mars', 1 = 1.0, 1 = NULL;
```

```
false | true | NULL
```

## Signatures

- `boolean = boolean` → boolean
- `date = date` → boolean
- `date = timestamp` → boolean
- `decimal = decimal` → boolean
- `decimal = float` → boolean
- `decimal = integer` → boolean
- `float = decimal` → boolean
- `float = float` → boolean
- `float = integer` → boolean
- `integer = decimal` → boolean
- `integer = float` → boolean
- `integer = integer` → boolean
- `interval = interval` → boolean
- `nvarchar = nvarchar` → boolean
- `nvarchar = varbinary` → boolean
- `nvarchar = varchar` → boolean
- `time = time` → boolean
- `timestamp = date` → boolean
- `timestamp = timestamp` → boolean
- `uuid = uuid` → boolean
- `varbinary = nvarchar` → boolean
- `varbinary = varbinary` → boolean
- `varbinary = varchar` → boolean
- `varchar = nvarchar` → boolean
- `varchar = varbinary` → boolean
- `varchar = varchar` → boolean

## Notes

Comparison is three-valued: NULL on either side gives NULL, never true or false, and `NULL = NULL` is NULL too - `IS NULL` is the test for absence. String comparison is case-sensitive (`'Mars' = 'mars'` is false), unlike column NAMES, which are not.

## See Also

- [Not equals `!=`](noteq)
- [In list `IN`](inlist)
- [NULL semantics](../advanced/adv-null-semantics)
