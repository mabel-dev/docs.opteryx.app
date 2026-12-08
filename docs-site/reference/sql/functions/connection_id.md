---
title: CONNECTION_ID — Opteryx Function
description: The id of the session running the statement, as a VARCHAR: the `query_id` the caller gave the session, otherwise one the session generated. Stable for every statement the session runs, and never NULL.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# CONNECTION_ID

The id of the session running the statement, as a VARCHAR: the `query_id` the caller gave the session, otherwise one the session generated. Stable for every statement the session runs, and never NULL.

**Category:** Utility Functions

## Syntax

```sql
CONNECTION_ID()
```

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT CONNECTION_ID() IS NOT NULL;
```

```
true
```
