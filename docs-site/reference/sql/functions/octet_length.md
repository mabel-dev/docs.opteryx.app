---
title: OCTET_LENGTH — Opteryx Function
description: Computes the number of bytes in a string, regardless of string type.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# OCTET_LENGTH

Computes the number of bytes in a string, regardless of string type.

**Category:** String Functions

## Syntax

```sql
OCTET_LENGTH(string)
```

## Arguments

- **string** `varchar`
    String input value.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT OCTET_LENGTH('Zürich');
```

```
7
```
