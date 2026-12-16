---
title: TIMEDIFF — Opteryx Function
description: Gives the whole hours from time1 to time2 (time2 minus time1) as an INTEGER: positive when time2 is later, negative when it is earlier. A part hour is dropped toward zero, so swapping the arguments only flips the sign - 8 hours 15 minutes is 8 one way and -8 the other. Takes two DATE or TIMESTAMP values, or two TIME values; a TIME has no day, so 23:00 to 01:00 is -22. For other units use DATEDIFF.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# TIMEDIFF

Gives the whole hours from time1 to time2 (time2 minus time1) as an INTEGER: positive when time2 is later, negative when it is earlier. A part hour is dropped toward zero, so swapping the arguments only flips the sign - 8 hours 15 minutes is 8 one way and -8 the other. Takes two DATE or TIMESTAMP values, or two TIME values; a TIME has no day, so 23:00 to 01:00 is -22. For other units use DATEDIFF.

**Category:** Date & Time Functions

## Syntax

```sql
TIMEDIFF(time1, time2)
```

## Arguments

- **time1** `temporal`
    The start: a DATE or TIMESTAMP.
- **time2** `temporal`
    The end: a DATE or TIMESTAMP.

## Returns

**INTEGER** — Returns the computed result as `INTEGER`.

## Examples

```sql
SELECT TIMEDIFF(
    CAST('2026-12-08 09:00:00' AS TIMESTAMP),
    CAST('2026-12-09 09:00:00' AS TIMESTAMP)
);
```

```
24
```

```sql
SELECT TIMEDIFF(
    CAST('2026-12-08 09:15:00' AS TIMESTAMP),
    CAST('2026-12-08 17:30:00' AS TIMESTAMP)
);
```

```
8
```

```sql
SELECT TIMEDIFF(
    CAST('2026-12-08 17:30:00' AS TIMESTAMP),
    CAST('2026-12-08 09:15:00' AS TIMESTAMP)
);
```

```
-8
```
