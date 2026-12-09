---
title: CURRENT_TIMESTAMP — Opteryx Function
description: Current timestamp.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# CURRENT_TIMESTAMP

Current timestamp.

**Category:** Date & Time Functions

## Syntax

```sql
CURRENT_TIMESTAMP
```

## Returns

**TIMESTAMP[US]** — Returns the computed result as `TIMESTAMP[US]`.

## Examples

```sql
SELECT NOW() = CURRENT_TIMESTAMP;
```

```
true
```

```sql
SELECT CURRENT_TIMESTAMP > CAST('2020-01-01' AS TIMESTAMP);
```

```
true
```

## Usage Notes

Canonical SQL-92 form is `CURRENT_TIMESTAMP`. Opteryx also accepts `CURRENT_TIMESTAMP()`.
