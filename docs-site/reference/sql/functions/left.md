---
title: LEFT — Opteryx Function
description: Extract leftmost characters.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# LEFT

Extract leftmost characters.

**Category:** String Functions

## Syntax

```sql
LEFT(string, length)
```

## Arguments

- **string** `varchar`
    String input value.
- **length** `integer`
    Integer input value.

## Returns

**same as `string`** — Returns a value with the same type as `string`.

## Examples

```sql
SELECT LEFT(name, 3) FROM $planets WHERE id <= 3;
```

```
Mer
Ven
Ear
```
