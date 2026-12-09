---
title: CURRENT_TIME — Opteryx Function
description: Current time.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# CURRENT_TIME

Current time.

**Category:** Date & Time Functions

## Syntax

```sql
CURRENT_TIME
```

## Returns

**TIME[US]** — Returns the computed result as `TIME[US]`.

## Examples

```sql
SELECT CAST(CURRENT_TIME AS VARCHAR) LIKE '__:__:__%';
```

```
true
```

## Usage Notes

Canonical SQL-92 form is `CURRENT_TIME`. Opteryx also accepts `CURRENT_TIME()`.
