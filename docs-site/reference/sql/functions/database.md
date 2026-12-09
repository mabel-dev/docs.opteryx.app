---
title: DATABASE — Opteryx Function
description: Current database name.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# DATABASE

Current database name.

**Category:** Utility Functions

## Syntax

```sql
DATABASE()
```

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT DATABASE() IS NOT NULL;
```

```
true
```
