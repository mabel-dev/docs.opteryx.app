---
title: HASH — Opteryx Function
description: Generic hash.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# HASH

Generic hash.

**Category:** Hash & Encoding Functions

## Syntax

```sql
HASH(val)
```

## Arguments

- **val** `varchar`
    Input value.

## Returns

**VARBINARY** — Returns the computed result as `VARBINARY`.

## Examples

```sql
SELECT HASH('Opteryx');
```

```
8a7233d2e4d88932
```
