---
title: FILTER — Opteryx Function
description: Keeps the elements of `arr` for which the lambda is TRUE, in order. An element whose lambda result is NULL is dropped, as `WHERE` drops a row. A NULL array gives NULL.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# FILTER

Keeps the elements of `arr` for which the lambda is TRUE, in order. An element whose lambda result is NULL is dropped, as `WHERE` drops a row. A NULL array gives NULL.

**Category:** Array Functions

## Syntax

```sql
FILTER(arr, LAMBDA x : condition)
```

## Arguments

- **arr** `array`
    The array whose elements the lambda reads.
- **lambda** `lambda`
    `LAMBDA x : condition` - `x` is one element of `arr`; the body may also read the row's other columns.

## Returns

**same as `arr`** — Returns a value with the same type as `arr`.

## Examples

```sql
SELECT FILTER(SPLIT('Venus,,Earth,,Mars', ','), LAMBDA x : x <> '');
```

```
['Venus', 'Earth', 'Mars']
```

```sql
SELECT name, FILTER(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) > 1)
FROM $planets
WHERE id <= 4;
```

```
Mercury | ['Me', 'cu']
Venus   | ['Venus']
Earth   | ['Ea', 'th']
Mars    | ['Ma']
```
