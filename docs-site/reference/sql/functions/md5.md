---
title: MD5 — Opteryx Function
description: MD5 hash.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# MD5

MD5 hash.

**Category:** Hash & Encoding Functions

## Syntax

```sql
MD5(val)
```

## Arguments

- **val** `varchar`
    Input value.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT MD5('Opteryx');
```

```
b43353f0768d9acb0c6b9d5301485547
```

```sql
SELECT name, LEFT(MD5(name), 8) FROM $planets WHERE id <= 3;
```

```
Mercury | 34dae487
Venus   | 0bdc508a
Earth   | 5cdd21c9
```
