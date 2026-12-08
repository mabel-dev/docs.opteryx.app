---
title: LEVENSHTEIN — Opteryx Function
description: Compute Levenshtein distance.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# LEVENSHTEIN

Compute Levenshtein distance.

**Category:** String Functions

## Syntax

```sql
LEVENSHTEIN(string, str2)
```

## Arguments

- **string** `varchar`
    String input value.
- **str2** `varchar`
    String input value.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT LEVENSHTEIN('Mars', 'Mercury');
```

```
5
```

```sql
SELECT name FROM $planets WHERE LEVENSHTEIN(name, 'Satrun') <= 2;
```

```
Saturn
```
