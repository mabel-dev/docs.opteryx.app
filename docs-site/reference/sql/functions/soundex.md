---
title: SOUNDEX — Opteryx Function
description: Computes soundex code of string.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# SOUNDEX

Computes soundex code of string.

**Category:** String Functions

## Syntax

```sql
SOUNDEX(string)
```

## Arguments

- **string** `varchar`
    String input value.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT name, SOUNDEX(name) FROM $planets WHERE id <= 3;
```

```
Mercury | M626
Venus   | V520
Earth   | E630
```
