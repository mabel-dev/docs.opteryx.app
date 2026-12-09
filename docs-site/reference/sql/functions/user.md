---
title: USER — Opteryx Function
description: Current user name.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# USER

Current user name.

**Category:** Utility Functions

## Syntax

```sql
USER()
```

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT USER() IS NOT NULL;
```

```
true
```
