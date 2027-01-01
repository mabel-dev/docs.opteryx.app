---
title: Duck Typing Is Not a Test Strategy
description: We asked Qwen4 35B on a Mac mini to write SQL, ran it on Opteryx, DuckDB and DataFusion, and read the disagreements. Here is what worked, what was noise, and what we fixed.
date: 2027-01-01
author: Justin Joyce
role: Opteryx Engineering
tags:
  - engineering
  - testing
  - sql
---

# Duck Typing Is Not a Test Strategy

## TL;DR

* A local model (Qwen4 35B, on a Mac mini) writes the queries. [Opteryx](https://opteryx.app), DuckDB and DataFusion answer them. We read where they differ.
* It found wrong answers, crashes and internal errors that our tests had been happy with.
* The references aren't infallible: we confirmed two faults in DataFusion.
* A lot of disagreements were noise: ties, formatting, decimal places and documented dialect differences.
* Asking for rarely combined features mattered. Our last 100 queries gave four confirmed bugs; the 2,500 before them gave five.

## Borrow an oracle

The hard part of testing a query engine isn't writing queries. It's knowing what the right answer is.

Other engines are a cheap way to get one. Run the same SQL over the same Parquet files, compare the rows, and look at whatever doesn't match.

We already had a random query generator doing this. Its grammar is deliberately small, because every query has to be written in both dialects and mean the same thing. That keeps it trustworthy, and it also limits where it can look.

So we tried letting a model write the queries. In our first trial, 194 of the 200 replies contained SQL, and every one of those 194 used something our grammar never writes: subqueries, CTEs, window functions, set operations, `MEDIAN` and more.

## The setup

There are three small tables, 40, 25 and 8 rows, full of the things that cause trouble: NULLs, repeated keys, `-0.0`, empty strings, `é`, `a%`, dates before 1970 and integers beyond 2^53. They're built from a fixed seed, so they're the same on every run.

The model gets the schema and a request for one query. Each request names a shape (a window, a CTE, a correlated `EXISTS`, a set operation and so on).

The work is split into two scripts:

* `llm_fuzz_generate.py` asks the model and appends each reply to a file. It uses only the standard library.
* `llm_fuzz_replay.py` runs that file on all three engines. It never talks to the model.

Generation is the slow half: in a batch of 2,500 the median request took 5.7 seconds, about 4.3 hours in total. Because the queries are saved, we can check them again whenever we like, on any machine. We reran that batch later: six queries that had disagreed or been refused now matched both references, and one that had been refused now gave an answer that matched neither.

Each query runs in a worker process with a 30 second limit, so a crash or a hang costs one case rather than the batch.

## Why three engines

With two engines, every difference is an argument between us and DuckDB, and the easy way to end it is to do whatever DuckDB does. If you do that often enough, you end up walking like a DuckDB, sounding like a DuckDB, and you're testing how good you are as a DuckDB imitator.

DataFusion is a second opinion, though not an entirely independent one: we share a SQL parser with it, [sqlparser-rs](https://github.com/apache/datafusion-sqlparser-rs). A misreading in the parser could fool both of us. Each result is sorted into a bucket:

| Result | Meaning |
|---|---|
| `agree` | All three answered alike |
| `split` | Opteryx matches one reference, and the references disagree |
| `opteryx_alone` | The references agree with each other, not with us |
| `all_differ` | Three answers; check the query first |
| `opteryx_refused` | We raised an error and a reference answered |
| `crash` | We failed in a way that isn't a clean refusal |

`opteryx_alone` and `crash` are where to look first. A `split` tells us the question may not have one answer.

Here is the 2,500 query batch, as first run:

| Result | Queries |
|---|---|
| `agree` | 1,435 |
| `opteryx_refused` | 402 |
| `all_refused` | 315 |
| `all_differ` | 167 |
| `split` | 96 |
| `opteryx_alone` | 73 |
| No SQL returned | 12 |

Only 1,741 of the 2,500 ran on all three. That's the price of comparing dialects.

## Most disagreements aren't bugs

A different answer is a lead, not a finding. Before any of these counted, we cut it down to a small query and decided who was right. Plenty didn't survive.

**Ties.** `SUM(amt) OVER (PARTITION BY k ORDER BY id ...)` looks deterministic. It isn't if two rows share `k` and `id`, and in our tables some do. Each engine is free to order them differently, so running totals differ. The prompt tells the model to break ties; it doesn't always.

**Formatting.** `CAST(0.00001 AS VARCHAR)` gave us `1e-05` and DuckDB `0.00001`. `-0.0` cast to text came out as `0.0` from us and `-0.0` from DuckDB. As numbers they're equal; as strings they aren't.

**Decimal places.** The comparison rounds non-integer numbers to 10 significant digits, and that isn't always enough. DuckDB and DataFusion gave `1.833333333` and `1.8333333` for the same decimal average, so one of them had to disagree with us.

**Dialect.** Opteryx `VARCHAR` is [byte oriented](https://docs.opteryx.app/docs/reference/sql/data-types), so `LENGTH('é')` is 2 where DuckDB says 1. That's a documented choice, and the model kept rediscovering it. The prompt now lists things like this and asks the model to leave them alone.

The formatting one is a reminder not to file everything under noise. Looking at casts to text, we found we were keeping only 6 decimals for floats, so very small values printed as `0.0`. That was a real bug.

## The ones that were real

The first trial turned up a wrong answer:

```sql
SELECT COUNT(*) FROM t0
 WHERE EXISTS (
       SELECT 1 FROM t2
        WHERE t2.k = t0.k
          AND (t2.name = t0.s OR (t2.name IS NULL AND t0.s IS NULL)))
```

Opteryx said 3. DuckDB said 5, and so did Opteryx when the same logic was written as a join. We were treating a NULL-safe comparison as plain equality. No error, no warning, just two rows missing.

The 2,500 query batch turned up this one:

```sql
SELECT k, COUNT(DISTINCT k), COUNT(k), SUM(k), MIN(k)
  FROM (VALUES (1), (2), (2)) AS v(k)
 GROUP BY ROLLUP (k)
```

The total row gave NULL or 0 for aggregates over the grouping key.

The same batch found a `UNION ALL` over a shared CTE returning 6 rows where 40 were expected, and a NULL group after an outer join summing to NULL instead of 7.

Others were louder: `SELECT 1 FROM t0 INTERSECT SELECT 1 FROM t1` raised an internal error, and invalid SQL such as `COALESCE(SUM(v), 0) OVER (...)` raised a Python `AttributeError` when it should have been refused politely.

## The references aren't always right

We went looking for faults in the other two as well, and confirmed two in DataFusion 56.0.0.

```sql
SELECT x FROM (VALUES (1), (1), (2), (NULL), (NULL)) AS a(x)
EXCEPT ALL
SELECT * FROM (VALUES (1), (NULL)) AS b(x)
```

`EXCEPT ALL` removes one copy for each match, so one `1`, the `2` and one `NULL` should be left. DuckDB returns those three rows. DataFusion returns only the `2`.

This one is already reported, as [apache/datafusion#12956](https://github.com/apache/datafusion/issues/12956). We can't gloat: Opteryx raised an internal error on it. It now refuses the query and asks you to name the columns in place of `SELECT *`; written that way, it returns the three rows.

```sql
SELECT COUNT(DISTINCT v), MEDIAN(v)
  FROM (VALUES (CAST('0.0' AS DOUBLE)), (CAST('-0.0' AS DOUBLE))) AS t(v)
```

`0.0` and `-0.0` are equal, so there is one distinct value. DuckDB says 1. DataFusion says 2, although asked for the count without the `MEDIAN` it can say 1. (On Opteryx, `DOUBLE` is spelled `FLOAT64`.) The DataFusion team already knows: it's part of their work on signed zeros, [apache/datafusion#26138](https://github.com/apache/datafusion/issues/26138).

We didn't confirm a fault in DuckDB 2.0.0. That isn't a clean bill of health: we didn't chase every disagreement to the bottom.

Much of what separates the two is choice rather than error. `k / 2` on an integer gives `0.5` in DuckDB and `0` in DataFusion.

## Ask for the awkward combination

Given only a shape, a model settles into a favourite query for it. So each request now also demands two features from a list of 14, such as:

* `GROUP BY ROLLUP`
* `DISTINCT` inside a CTE that is read more than once
* a NULL literal in one `UNION` leg where another has a `DECIMAL`
* an empty result feeding an aggregate

The first 100 queries written this way gave four confirmed bugs, including `ROLLUP` over no rows losing its total row, and a crash on a scalar subquery inside an aggregate inside a CTE. The previous 2,500 gave five.

Don't read that as a precise rate. It's one batch of 100, run against code that had just changed. But it's enough that we'd change the request before we'd ask for more of the same.

The Opteryx bugs in this post are fixed. Fixes from this work get regression tests, many of them in `llm_fuzz.slt`, so they're checked without a model in sight.

## Try it

Any OpenAI-compatible server will do:

```bash
LLM_URL=http://host:port LLM_KEY=... python tests/fuzzing/llm_fuzz_generate.py cases.jsonl 100
```

```bash
python tests/fuzzing/llm_fuzz_replay.py cases.jsonl results.jsonl
```

## Engineering takeaways

* **Save the queries.** Keep generation and checking apart, and a batch can be rechecked as the engine changes.
* **Get a second reference.** It stops one engine's habits becoming your specification.
* **Reduce before you believe.** A difference isn't a bug until a small query says so.
* **Steer the model.** Ask for the combinations you wouldn't think to write.

— Justin
