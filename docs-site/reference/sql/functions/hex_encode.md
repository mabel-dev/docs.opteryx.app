---
title: HEX_ENCODE — Opteryx Function
description: Hex encode.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# HEX_ENCODE

Hex encode.

**Category:** Hash & Encoding Functions

## Syntax

```sql
HEX_ENCODE(blob)
```

## Arguments

- **blob** `varchar`
    Binary or text value to encode, decode, or transform.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT HEX_ENCODE('Opteryx');
```

```
4F707465727978
```
