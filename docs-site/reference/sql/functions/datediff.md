---
title: DATEDIFF — Opteryx Function
description: The difference from start to end (end minus start) in the given part, as an INTEGER, over two DATE or TIMESTAMP values, or two TIME values in parts up to hour. A TIME has no day, so 23:00 to 01:30 is a negative difference, never the next day.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# DATEDIFF

The difference from start to end (end minus start) in the given part, as an INTEGER, over two DATE or TIMESTAMP values, or two TIME values in parts up to hour. A TIME has no day, so 23:00 to 01:30 is a negative difference, never the next day.

**Category:** Date & Time Functions

## Syntax

```sql
DATEDIFF(part, date, end)
```

```sql
DATEDIFF(part, start, end)
```

## Arguments

- **part** `varchar` [constant]
    Unit to measure the difference in, such as `day`, `month`, or `year`. Must be a constant expression.
- **date** `temporal`
    Date or timestamp value to evaluate.
- **end** `temporal`
    Ending date or timestamp value.
- **start** `time`
    Starting position for the operation.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT DATEDIFF(
    'days',
    CAST('2026-01-01' AS DATE),
    CAST('2026-12-08' AS DATE)
);
```

```
341
```

```sql
SELECT DATEDIFF(
    'years',
    CAST('2025-12-31' AS DATE),
    CAST('2026-01-01' AS DATE)
);
```

```
1
```

```sql
SELECT DATEDIFF(
    'days',
    CAST('2026-12-08' AS DATE),
    CAST('2026-12-01' AS DATE)
);
```

```
-7
```
