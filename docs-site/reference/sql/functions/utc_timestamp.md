---
title: UTC_TIMESTAMP — Opteryx Function
description: Current UTC timestamp.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# UTC_TIMESTAMP

Current UTC timestamp.

**Category:** Misc

## Syntax

```sql
UTC_TIMESTAMP()
```

## Returns

**TIMESTAMP[US]** — Returns the computed result as `TIMESTAMP[US]`.

## Examples

```sql
SELECT DATEDIFF('hours', UTC_TIMESTAMP(), NOW()) BETWEEN -14 AND 14;
```

```
true
```
