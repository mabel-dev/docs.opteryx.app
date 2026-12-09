---
title: REGEXP_COUNT — Opteryx Function
description: Computes the number of non-overlapping matches of a regular expression: the replacements regexp_replace would make.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# REGEXP_COUNT

Computes the number of non-overlapping matches of a regular expression: the replacements regexp_replace would make.

**Category:** String Functions

## Syntax

```sql
REGEXP_COUNT(string, pattern)
```

## Arguments

- **string** `varchar`
    String input value.
- **pattern** `varchar` [constant]
    A regular expression in RE2 syntax, matched over bytes: `.` and a class member are one byte. Flags are written inline, as `(?i)` (ASCII only). Unicode classes (`\p{...}`) and non-ASCII characters inside `[...]` are refused. Must be a constant expression.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT REGEXP_COUNT('banana', 'an');
```

```
2
```

```sql
SELECT REGEXP_COUNT('aaaa', 'aa');
```

```
2
```

```sql
SELECT name, REGEXP_COUNT(name, '[aeiou]')
FROM $planets
WHERE id <= 4
ORDER BY id;
```

```
Mercury | 2
Venus   | 2
Earth   | 1
Mars    | 1
```
