---
title: VARIANT — Opteryx Type
description: VARIANT
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# VARIANT

A semi-structured type holding a JSON value: made from JSON text with CAST, or by the `->` operator when extracting a JSON field. Use `->` to extract a field as VARIANT (a JSON value), or `->>` to extract the same field as NVARCHAR (JSON strings unquoted to plain text).

## Example

```sql
SELECT '{"a": 1}'::VARIANT;
```

## Casting

| From | Example | Notes |
|------|---------|-------|
| from VARCHAR/NVARCHAR/VARBINARY | `CAST(payload AS VARIANT)` | The text must be JSON, by the same rule as `IS JSON`, and is kept exactly as written. Text that is not JSON is an error; TRY_CAST gives NULL. |
| to VARCHAR/NVARCHAR/VARBINARY | `CAST(doc AS VARCHAR)` | The JSON text. A JSON string keeps its quotes — use `->>` to get a field without them. |

## Comparisons

This type does not support direct comparisons with `=`, `<`, or `>`. Extract or cast values first.

## Notes

VARIANT is NOT produced by reading JSON files/columns directly — file connectors map JSON object/struct columns to NVARCHAR. There is no PARSE_JSON()/TO_VARIANT() function: use `CAST(text AS VARIANT)`. To check JSON text before extracting from it, use `IS [NOT] JSON [VALUE | SCALAR | ARRAY | OBJECT]` — `WHERE payload IS NOT JSON` finds the malformed rows. It also accepts a VARIANT, so `(doc -> 'a') IS JSON ARRAY` tests what `->` returned.

## Limitations

- Only text can be CAST to VARIANT — a number, boolean, date or array cannot.
- VARIANT values cannot be compared with = or <. Extract a field first.
- VARIANT columns cannot be used in GROUP BY, ORDER BY, or JOIN conditions directly — extract and cast first.

## See Also

- [Working with structs](../advanced/adv-working-with-structs) — worked examples.
