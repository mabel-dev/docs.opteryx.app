---
title: TIME_BUCKET — Opteryx Function
description: Floors a DATE or TIMESTAMP to the start of its fixed-width bucket, giving a TIMESTAMP. A TIME is bucketed by second, minute or hour from midnight and stays a TIME.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# TIME_BUCKET

Floors a DATE or TIMESTAMP to the start of its fixed-width bucket, giving a TIMESTAMP. A TIME is bucketed by second, minute or hour from midnight and stays a TIME.

**Category:** Date & Time Functions

## Syntax

```sql
TIME_BUCKET(magnitude, units, date)
```

```sql
TIME_BUCKET(magnitude, units, time)
```

## Arguments

- **magnitude** `number`
    Bucket width for each interval.
- **units** `varchar` [constant]
    Unit for the bucket width, such as `minute`, `hour`, or `day`. Must be a constant expression.
- **date** `temporal`
    Date or timestamp value to evaluate.
- **time** `time`
    Input value of type `time`.

## Returns

**TIMESTAMP[US]** — Returns the computed result as `TIMESTAMP[US]`.
**TIME[US]** — Returns the computed result as `TIME[US]`.

## Examples

```sql
SELECT TIME_BUCKET(
    15,
    'minute',
    CAST('2026-12-08 14:35:12' AS TIMESTAMP)
);
```

```
2026-12-08 14:30:00+00:00
```

```sql
SELECT TIME_BUCKET(1, 'week', CAST('2026-12-08' AS DATE));
```

```
2026-12-07 00:00:00+00:00
```
