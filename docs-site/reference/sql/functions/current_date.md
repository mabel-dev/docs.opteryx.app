---
title: CURRENT_DATE — Opteryx Function
description: Current date.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# CURRENT_DATE

Current date.

**Category:** Date & Time Functions

## Syntax

```sql
CURRENT_DATE
```

## Returns

**DATE** — Returns the computed result as `DATE`.

## Examples

```sql
SELECT CURRENT_DATE = CAST(CURRENT_TIMESTAMP AS DATE);
```

```
true
```

## Usage Notes

Canonical SQL-92 form is `CURRENT_DATE`. Opteryx also accepts `CURRENT_DATE()`.
