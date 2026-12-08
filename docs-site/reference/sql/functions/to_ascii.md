---
title: TO_ASCII — Opteryx Function
description: Converts the first character of a string to its integer codepoint.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# TO_ASCII

Converts the first character of a string to its integer codepoint.

**Category:** String Functions

## Syntax

```sql
TO_ASCII(string)
```

## Arguments

- **string** `varchar`
    String input value.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT TO_ASCII('A');
```

```
65
```
