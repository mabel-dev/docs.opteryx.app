---
title: BASE85_ENCODE — Opteryx Function
description: Base85 encode.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# BASE85_ENCODE

Base85 encode.

**Category:** Hash & Encoding Functions

## Syntax

```sql
BASE85_ENCODE(blob)
```

## Arguments

- **blob** `varchar`
    Binary or text value to encode, decode, or transform.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT BASE85_ENCODE('Opteryx');
```

```
PjGZ)a(Q?
```
