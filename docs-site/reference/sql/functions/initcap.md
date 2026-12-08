---
title: INITCAP — Opteryx Function
description: Capitalize first letter of each word.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# INITCAP

Capitalize first letter of each word.

**Category:** String Functions

## Syntax

```sql
INITCAP(string)
```

## Arguments

- **string** `varchar`
    String input value.

## Returns

**same as `string`** — Returns a value with the same type as `string`.

## Examples

```sql
SELECT INITCAP('the quick brown fox');
```

```
The Quick Brown Fox
```
