---
title: SHA1 — Opteryx Function
description: SHA-1 hash.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# SHA1

SHA-1 hash.

**Category:** Hash & Encoding Functions

## Syntax

```sql
SHA1(val)
```

## Arguments

- **val** `varchar`
    Input value.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT SHA1('Opteryx');
```

```
f574eb6fb2355eb457c76bfd186b8bc525e5dbb1
```
