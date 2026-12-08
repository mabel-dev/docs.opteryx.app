---
title: BASE64_ENCODE — Opteryx Function
description: Base64 encode.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# BASE64_ENCODE

Base64 encode.

**Category:** Hash & Encoding Functions

## Syntax

```sql
BASE64_ENCODE(blob)
```

## Arguments

- **blob** `varchar`
    Binary or text value to encode, decode, or transform.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT BASE64_ENCODE('Opteryx');
```

```
T3B0ZXJ5eA==
```
