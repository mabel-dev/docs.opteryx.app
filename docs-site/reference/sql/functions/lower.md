---
title: LOWER — Opteryx Function
description: Convert string to lowercase.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# LOWER

Convert string to lowercase.

**Category:** String Functions

## Syntax

```sql
LOWER(str)
```

## Arguments

- **str** `varchar`
    Input string value.

## Returns

**same as `str`** — Returns a value with the same type as `str`.

## Examples

```sql
SELECT LOWER(name) FROM $planets WHERE id <= 3;
```

```
mercury
venus
earth
```
