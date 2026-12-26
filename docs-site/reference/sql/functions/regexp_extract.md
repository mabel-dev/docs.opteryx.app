---
title: REGEXP_EXTRACT — Opteryx Function
description: Computes a capture group of the first match of a regular expression: the first group when the pattern has groups, otherwise the whole match. null when nothing matches or the group took no part in the match.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# REGEXP_EXTRACT

Computes a capture group of the first match of a regular expression: the first group when the pattern has groups, otherwise the whole match. null when nothing matches or the group took no part in the match.

**Category:** String Functions

## Syntax

```sql
REGEXP_EXTRACT(string, pattern)
```

```sql
REGEXP_EXTRACT(string, pattern, group)
```

## Arguments

- **string** `varchar`
    String input value.
- **pattern** `varchar` [constant]
    A regular expression in RE2 syntax, matched over bytes: `.` and a class member are one byte. Flags are written inline, as `(?i)` (ASCII only). Unicode classes (`\p{...}`) and non-ASCII characters inside `[...]` are refused. Must be a constant expression.
- **group** `integer` [constant]
    The capture group to return: 0 is the whole match, 1 the first group. Must be a constant expression.

## Returns

**same as `string`** — Returns a value with the same type as `string`.

## Examples

```sql
SELECT REGEXP_EXTRACT('order-4521-B', '[0-9]+');
```

```
4521
```

```sql
SELECT REGEXP_EXTRACT('user@example.com', '@(.+)$');
```

```
example.com
```

```sql
SELECT REGEXP_EXTRACT('no digits', '[0-9]+');
```

```
NULL
```
