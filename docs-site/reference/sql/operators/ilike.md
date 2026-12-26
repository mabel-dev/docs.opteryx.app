---
title: Case-insensitive like — Opteryx Operator
description: Returns true when the left string matches the SQL ILIKE pattern on the right without case sensitivity. Symbol: ILIKE
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Case-insensitive like

Returns true when the left string matches the SQL ILIKE pattern on the right without case sensitivity.

**Category:** comparison

**SQL symbol:** `ILIKE`

**Precedence:** level 10 of 15 (1 binds tightest) — see [operator precedence](../operators#operator-precedence).

## Syntax

```sql
<haystack> ILIKE <pattern>
<haystack> ILIKE <pattern> ESCAPE '<character>'
```

## Parameters

- **`<haystack>`** — The value tested against the pattern. Accepts [`nvarchar`](../types/nvarchar), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).
- **`<pattern>`** — A SQL LIKE pattern, matched without regard to case: `%` matches any run of characters, `_` matches exactly one. Accepts [`nvarchar`](../types/nvarchar), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).

## Returns

[`boolean`](../types/boolean)

## Examples

```sql
SELECT name FROM $planets WHERE name ILIKE 'ma%';
```

```
Mars
```

```sql
SELECT 'ABC' ILIKE 'abc', 'ÉCOLE' ILIKE 'école';
```

```
true | false
```

## Signatures

- `nvarchar ILIKE nvarchar` → boolean
- `nvarchar ILIKE varbinary` → boolean
- `nvarchar ILIKE varchar` → boolean
- `varbinary ILIKE nvarchar` → boolean
- `varbinary ILIKE varbinary` → boolean
- `varbinary ILIKE varchar` → boolean
- `varchar ILIKE nvarchar` → boolean
- `varchar ILIKE varbinary` → boolean
- `varchar ILIKE varchar` → boolean

## Notes

Case folding is ASCII-only: `'ABC' ILIKE 'abc'` is true, but `'ÉCOLE' ILIKE 'école'` is FALSE - accented and other non-ASCII letters are compared as written. Where that matters, fold explicitly with a function instead. `ESCAPE` works as it does for LIKE, except that a pattern with non-ASCII letters cannot escape a `%` or `_`.

## See Also

- [Like `LIKE`](like)
- [Not case-insensitive like `NOT ILIKE`](notilike)
- [NULL semantics](../advanced/adv-null-semantics)
