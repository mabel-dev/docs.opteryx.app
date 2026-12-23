---
title: The Rows UNNEST Forgets
description: Changing the elements of an array in SQL usually means exploding it with UNNEST and rebuilding it with ARRAY_AGG, and that quietly drops every row with nothing left to rebuild. Opteryx now has array lambdas, TRANSFORM, FILTER, ANY_MATCH and ALL_MATCH, which keep every row. Here's how they work, why we don't use the arrow syntax, and the slowdown that testing on real data turned up.
date: 2026-12-23
author: Justin Joyce
role: Opteryx Engineering
tags:
  - sql
  - arrays
  - correctness
  - performance
---

# The Rows UNNEST Forgets

## TL;DR

* Opteryx has four new array functions that take a **lambda**, an expression evaluated once per element: `TRANSFORM`, `FILTER`, `ANY_MATCH` and `ALL_MATCH`.
* They replace the usual workaround, `UNNEST` then `ARRAY_AGG`, which **silently drops rows**. In a million-row test it lost 999 of them.
* The syntax is `LAMBDA x : body`, not `x -> body`, because `->` already means JSON access in Opteryx.
* They're about as fast as the workaround or faster: up to about **2×** in our tests. Field testing turned up one case that was ten times *slower*, and we've fixed it.

## The workaround, and what it loses

Say you want to keep only some elements of an array. Without lambdas, you explode the array into rows, filter the rows, and put the array back together:

```sql
SELECT name, ARRAY_AGG(p) AS long_parts
FROM (SELECT name, SPLIT(name, 'r') AS parts FROM $planets WHERE id <= 4) AS s
CROSS JOIN UNNEST(parts) AS p
WHERE LENGTH(p) > 2
GROUP BY name;
```

| name | long_parts |
|---|---|
| Venus | ['Venus'] |

We asked about four planets and got one back. Mercury, Earth and Mars had no parts longer than two characters, so the `WHERE` removed all their rows, and `GROUP BY` can't make a group out of nothing. Nothing failed, and nothing in the result says that three rows are missing.

With `FILTER`, the array never leaves its row:

```sql
SELECT name, FILTER(SPLIT(name, 'r'), LAMBDA p : LENGTH(p) > 2) AS long_parts
FROM $planets
WHERE id <= 4
ORDER BY id;
```

| name | long_parts |
|---|---|
| Mercury | [] |
| Venus | ['Venus'] |
| Earth | [] |
| Mars | [] |

"Nothing matched" is now an empty array, which is an answer, rather than a missing row, which isn't.

With four rows, the gap is obvious. At scale it's easy to miss. We generated a million rows, each with a path like `Shop-7/Aisle-7/Shelf/Item-1007/Blue/XL`, split them on `/`, and kept only the parts longer than eight characters. `FILTER` returned all 1,000,000 rows. The `UNNEST` version returned 999,001. The missing 999 are the first 999 items, whose names are too short to pass the filter, and a gap of about 0.1% isn't one you'd spot by looking at the results.

You can repair the workaround by joining the result back to the original table. You have to know that you need to.

## The four functions

| Function | Returns |
|---|---|
| [`TRANSFORM`](/docs/reference/sql/functions/transform) | the body's result for each element |
| [`FILTER`](/docs/reference/sql/functions/filter) | the elements where the body is true |
| [`ANY_MATCH`](/docs/reference/sql/functions/any_match) | whether the body is true for any element |
| [`ALL_MATCH`](/docs/reference/sql/functions/all_match) | whether the body is true for every element |

The body can read the row's other columns as well as the element:

```sql
SELECT name, TRANSFORM(SPLIT(name, 'a'), LAMBDA x : x || ':' || CAST(id AS VARCHAR)) AS parts
FROM $planets
WHERE id < 5
ORDER BY id;
```

| name | parts |
|---|---|
| Mercury | ['Mercury:1'] |
| Venus | ['Venus:2'] |
| Earth | ['E:3', 'rth:3'] |
| Mars | ['M:4', 'rs:4'] |

`ANY_MATCH` and `ALL_MATCH` return a boolean, so they work directly in a `WHERE`:

```sql
SELECT name
FROM $planets
WHERE ANY_MATCH(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) = 1);
```

That returns Mercury, Mars, Saturn and Uranus. The lambdas also work on arrays you've just built with `ARRAY_AGG`:

```sql
SELECT LENGTH(name) AS n, FILTER(ARRAY_AGG(name), LAMBDA x : x LIKE 'M%') AS m
FROM $planets
GROUP BY LENGTH(name)
ORDER BY n;
```

| n | m |
|---|---|
| 4 | ['Mars'] |
| 5 | [] |
| 6 | [] |
| 7 | ['Mercury'] |

### NULLs

A `NULL` array gives `NULL` from all four functions. An empty array gives an empty array from `TRANSFORM` and `FILTER`, false from `ANY_MATCH` and true from `ALL_MATCH`.

If the body is `NULL` for an element, `FILTER` drops that element, as `WHERE` drops a row. `ANY_MATCH` and `ALL_MATCH` behave like `OR` and `AND` across the elements, so the answer is `NULL` only when the unknown element could have changed it.

## Why not an arrow?

Several engines write a lambda as `x -> x + 1`. We can't, because `->` is already our JSON operator, and `payload -> 'a'` appears in queries people run today. The SQL parser we build on does support arrow lambdas, but turning them on makes it read *any* name followed by `->` as the start of a lambda. JSON access would have stopped working everywhere.

Requiring brackets, `(x) -> x + 1`, doesn't help: `(payload) -> 'a'` is valid JSON access too.

So we use the keyword form, `LAMBDA x : x + 1`, which DuckDB also uses. A column that happens to be called `lambda` still works.

## Is it faster?

Mostly, yes. We put the same million rows in a Parquet file, where they split into 6 million elements, and ran each job both ways.

| Job | Lambda | UNNEST |
|---|--:|--:|
| Keep parts longer than 8 characters | **193 ms** | 387 ms |
| Keep the long parts, then lower-case them | **220 ms** | 402 ms |
| Lower-case every part | **254 ms** | 468 ms |
| Count rows where any part ends in `-7` | 211 ms | **192 ms** |

These are medians of 9 alternating runs on an Apple M5 Pro laptop that was doing other work, so read them as rough sizes, not a benchmark. The two jobs that keep only the long parts are the ones where `UNNEST` loses rows, so there it's both slower and incomplete.

The lambdas win because there's no aggregation to put the rows back together. The body runs over a batch of elements at once, using the same vectorised code as any other expression, not a loop that interprets the lambda for each element. They also use far less CPU: lower-casing every part took 264 ms of processor time, against 1,287 ms for `UNNEST`.

### The one that was ten times slower

Field testing turned up a problem. On these rows, lower-casing every part used to take **3,845 ms**. Taking the `LENGTH` of the same parts took 170 ms, so it wasn't lambdas in general.

A lambda runs over at most 65,536 elements at a time, to keep memory bounded. To avoid copying, each of those chunks was a *view*: a list of positions, pointing into the full set of elements. `LENGTH` follows the positions and does the right amount of work.

`LOWER` is cleverer than that. If a column holds a million rows but only ten distinct strings, it lower-cases the ten strings and reuses the positions. So it works on every string *stored*, not every row. Handed a view of 65,536 elements that still pointed at the full set, it lower-cased the full set, and then did it again for the next chunk.

Two good optimisations, each correct alone, multiplied into a quadratic one. The fix is to narrow each view to the strings it actually uses. That takes a new starting point, not a copy of the text. The same job now takes 254 ms, about **15× faster**, and any other function that works the way `LOWER` does gets the same benefit.

The fix is in our next engine release. Until then, the answers are the same, but rewriting every string in a lot of large arrays will be slow.

## What it doesn't do yet

* **A lambda takes one parameter.** You can't get the element's position or walk two arrays together.
* **There's no `REDUCE`.**
* **The body can't return an array**, so `TRANSFORM` can't build an array of arrays.
* **The body can't build an array and use it**, as in `LAMBDA x : LENGTH(SPLIT(x, ' '))`. This one feels the most natural to write, and it's designed but not built.

All of these fail with an error when the query is planned, before it reads any data.

## Try it

Every query on this page that reads `$planets` runs in the [playground](https://playground.opteryx.app) without signing in. The [array lambdas guide](/docs/reference/sql/advanced/array-lambdas) covers scoping, `NULL`s and the current limits in full.

If you have an `UNNEST` and `ARRAY_AGG` pair in a query today, count the rows going in and coming out. You may be missing some.

— Justin
