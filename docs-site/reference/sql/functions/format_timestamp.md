---
title: FORMAT_TIMESTAMP — Opteryx Function
description: Formats a DATE, TIMESTAMP or TIME with a strftime pattern, pattern first. `%f` is the microseconds, six digits. A TIME takes only time-of-day specifiers (%H %k %I %l %M %S %f %p %P %T %R %r %X); a date specifier is refused.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# FORMAT_TIMESTAMP

Formats a DATE, TIMESTAMP or TIME with a strftime pattern, pattern first. `%f` is the microseconds, six digits. A TIME takes only time-of-day specifiers (%H %k %I %l %M %S %f %p %P %T %R %r %X); a date specifier is refused.

**Category:** Date & Time Functions

## Syntax

```sql
FORMAT_TIMESTAMP(pattern, date)
```

```sql
FORMAT_TIMESTAMP(pattern, time)
```

## Arguments

- **pattern** `varchar` [constant]
    Format string used to render the temporal value as text. Must be a constant expression.
- **date** `temporal`
    Date or timestamp value to evaluate.
- **time** `time`
    Input value of type `time`.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT FORMAT_TIMESTAMP(
    '%Y-%m-%d',
    CAST('2026-12-08 14:35:12' AS TIMESTAMP)
);
```

```
2026-12-08
```

```sql
SELECT FORMAT_TIMESTAMP(
    '%A %d %B %Y, %H:%M',
    CAST('2026-12-08 14:35:12' AS TIMESTAMP)
);
```

```
Tuesday 08 December 2026, 14:35
```
