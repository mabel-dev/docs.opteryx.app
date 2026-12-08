---
title: REVERSE — Opteryx Function
description: Reverse a string.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# REVERSE

Reverse a string.

**Category:** String Functions

## Syntax

```sql
REVERSE(string)
```

## Arguments

- **string** `varchar`
    String input value.

## Returns

**same as `string`** — Returns a value with the same type as `string`.

## Examples

```sql
SELECT REVERSE(name) FROM $planets WHERE id <= 3;
```

```
yrucreM
suneV
htraE
```
