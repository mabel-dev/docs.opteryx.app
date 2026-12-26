---
title: Like — Opteryx Operator
description: Returns true when the left string matches the SQL LIKE pattern on the right. Symbol: LIKE
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Like

Returns true when the left string matches the SQL LIKE pattern on the right.

**Category:** comparison

**SQL symbol:** `LIKE`

**Precedence:** level 10 of 15 (1 binds tightest) — see [operator precedence](../operators#operator-precedence).

## Syntax

```sql
<haystack> LIKE <pattern>
<haystack> LIKE <pattern> ESCAPE '<character>'
```

## Parameters

- **`<haystack>`** — The value tested against the pattern. VARBINARY is accepted as well as text, and is matched as bytes. Accepts [`nvarchar`](../types/nvarchar), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).
- **`<pattern>`** — A SQL LIKE pattern: `%` matches any run of characters including none, `_` matches exactly one, and every other character matches itself. The whole value must match, not part of it - `'abcd' LIKE 'a_c'` is false. A column is accepted here, not only a literal; a literal is what lets the planner fuse the match into the scan. Accepts [`nvarchar`](../types/nvarchar), [`varbinary`](../types/varbinary), [`varchar`](../types/varchar).

## Returns

[`boolean`](../types/boolean)

## Examples

```sql
SELECT name FROM $planets WHERE name LIKE 'Ma%';
```

```
Mars
```

```sql
SELECT 'abc' LIKE 'a_c', 'abcd' LIKE 'a_c';
```

```
true | false
```

```sql
SELECT 'a_b' LIKE 'a!_b' ESCAPE '!', 'axb' LIKE 'a!_b' ESCAPE '!';
```

```
true | false
```

## Signatures

- `nvarchar LIKE nvarchar` → boolean
- `nvarchar LIKE varbinary` → boolean
- `nvarchar LIKE varchar` → boolean
- `varbinary LIKE nvarchar` → boolean
- `varbinary LIKE varbinary` → boolean
- `varbinary LIKE varchar` → boolean
- `varchar LIKE nvarchar` → boolean
- `varchar LIKE varbinary` → boolean
- `varchar LIKE varchar` → boolean

## Notes

Matching is case-sensitive; ILIKE is the case-insensitive form. A NULL on either side is not matched. There is no default escape character: a backslash is an ordinary character. `ESCAPE` names one, which makes the `%` or `_` after it ordinary text and, doubled, means itself. With `ESCAPE` the pattern must be a literal. A pattern that escapes a `%` or `_` cannot also use `_` as a wildcard; use RLIKE for that.

## See Also

- [Not like `NOT LIKE`](notlike)
- [Case-insensitive like `ILIKE`](ilike)
- [Regex like `RLIKE`](rlike)
- [NULL semantics](../advanced/adv-null-semantics)
