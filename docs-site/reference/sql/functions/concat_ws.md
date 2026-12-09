---
title: CONCAT_WS — Opteryx Function
description: Concatenates strings, putting the separator between each pair. NULL values are skipped, along with the separator they would have brought; if every value is NULL the result is an empty string. A NULL separator makes the result NULL.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# CONCAT_WS

Concatenates strings, putting the separator between each pair. NULL values are skipped, along with the separator they would have brought; if every value is NULL the result is an empty string. A NULL separator makes the result NULL.

**Category:** String Functions

## Syntax

```sql
CONCAT_WS(separator, str1, [strs...])
```

## Arguments

- **separator** `varchar`
    String input value.
- **str1** `varchar`
    First string value to concatenate.
- **strs** `varchar` [optional | variadic]
    String input value. Optional. Can be repeated.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.
**NVARCHAR** — Returns the computed result as `NVARCHAR`.
**VARBINARY** — Returns the computed result as `VARBINARY`.

## Examples

```sql
SELECT CONCAT_WS('-', '2026', '12', '08');
```

```
2026-12-08
```

```sql
SELECT CONCAT_WS(', ', name, CAST(number_of_moons AS VARCHAR))
FROM $planets
WHERE id <= 3;
```

```
Mercury, 0
Venus, 0
Earth, 1
```

```sql
SELECT CONCAT_WS('-', 'a', NULL, 'c');
```

```
a-c
```

```sql
SELECT
    name,
    CONCAT_WS(
        ' / ',
        name,
        CASE WHEN number_of_moons > 0 THEN 'has moons' END
    )
FROM $planets
WHERE id IN (2, 3);
```

```
Venus | Venus
Earth | Earth / has moons
```
