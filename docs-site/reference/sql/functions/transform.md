---
title: TRANSFORM — Opteryx Function
description: Builds an array of the same length as `arr`, each element replaced by the lambda's result for it. A NULL array gives NULL; a NULL element is passed to the lambda like any other.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# TRANSFORM

Builds an array of the same length as `arr`, each element replaced by the lambda's result for it. A NULL array gives NULL; a NULL element is passed to the lambda like any other.

**Category:** Array Functions

## Syntax

```sql
TRANSFORM(arr, LAMBDA x : expression)
```

## Arguments

- **arr** `array`
    The array whose elements the lambda reads.
- **lambda** `lambda`
    `LAMBDA x : expression` - `x` is one element of `arr`; the body may also read the row's other columns.

## Returns

**array<type of the lambda body>** — Returns an array with one element per element of `arr`: the lambda's result for it.

## Examples

```sql
SELECT TRANSFORM(SPLIT('Venus,Earth,Mars', ','), LAMBDA x : UPPER(x));
```

```
['VENUS', 'EARTH', 'MARS']
```

```sql
SELECT name, TRANSFORM(SPLIT(name, 'a'), LAMBDA part : LENGTH(part))
FROM $planets
WHERE id <= 4;
```

```
Mercury | [7]
Venus   | [5]
Earth   | [1, 3]
Mars    | [1, 2]
```

```sql
SELECT name, TRANSFORM(SPLIT('a,b', ','), LAMBDA x : x || '-' || name)
FROM $planets
WHERE id <= 2;
```

```
Mercury | ['a-Mercury', 'b-Mercury']
Venus   | ['a-Venus', 'b-Venus']
```
