---
title: REGEXP_REPLACE — Opteryx Function
description: Replaces all matches of a regular expression pattern with a replacement string.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# REGEXP_REPLACE

Replaces all matches of a regular expression pattern with a replacement string.

**Category:** String Functions

## Syntax

```sql
REGEXP_REPLACE(string, pattern, replacement)
```

## Arguments

- **string** `varchar`
    String input value.
- **pattern** `varchar` [constant]
    Regular expression pattern to match in the input string. Must be a constant expression.
- **replacement** `varchar` [constant]
    The text each match is replaced with. `\0` is the whole match and `\1` to `\9` are capture groups, `\\` is a backslash; any other backslash sequence is refused. Must be a constant expression.

## Returns

**same as `string`** — Returns a value with the same type as `string`.

## Examples

```sql
SELECT REGEXP_REPLACE(name, '[aeiou]', '_') FROM $planets WHERE id <= 3;
```

```
M_rc_ry
V_n_s
E_rth
```

```sql
SELECT REGEXP_REPLACE(name, '^(.)(.*)$', '\2\1')
FROM $planets
WHERE id <= 3;
```

```
ercuryM
enusV
arthE
```

```sql
SELECT REGEXP_REPLACE(name, '(?i)^m', '<\0>')
FROM $planets
WHERE id IN (1, 2);
```

```
<M>ercury
Venus
```
