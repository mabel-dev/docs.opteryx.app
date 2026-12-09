---
title: HUMANIZE — Opteryx Function
description: Format number in human-readable form. The default 'words' mode spells out whole units: a number below 1,000 prints as itself, larger ones as thousand, million, billion or trillion to one decimal place, and a value that rounds to 1,000.0 of a unit moves to the next (999,999 is '1.0 million').
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# HUMANIZE

Format number in human-readable form. The default 'words' mode spells out whole units: a number below 1,000 prints as itself, larger ones as thousand, million, billion or trillion to one decimal place, and a value that rounds to 1,000.0 of a unit moves to the next (999,999 is '1.0 million').

**Category:** Conversion Functions

## Syntax

```sql
HUMANIZE(val, [mode])
```

## Arguments

- **val** `number`
    Input value.
- **mode** `varchar` [optional | constant]
    Scale system to render into: 'words' (default), 'compact', 'bytes', 'si', 'time', 'clock', 'percent' or 'odds'. Must be a constant expression. Optional.

## Returns

**VARCHAR** — Returns the computed result as `VARCHAR`.

## Examples

```sql
SELECT HUMANIZE(1234567);
```

```
1.2 million
```

```sql
SELECT HUMANIZE(999);
```

```
999
```

```sql
SELECT
    HUMANIZE(1536, 'bytes'),
    HUMANIZE(1234567, 'compact'),
    HUMANIZE(3725, 'clock'),
    HUMANIZE(0.256, 'percent'),
    HUMANIZE(0.25, 'odds');
```

```
1.5 KiB | 1.2M | 01:02:05 | 25.6% | 1 in 4
```
