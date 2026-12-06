---
title: Where Does random() Run? One Query Shows the Optimizer's Hand
description: SELECT COUNT(*) FROM one_thousand JOIN one_thousand ON random() < 0.5 has no single right answer. What an engine returns depends on where its optimizer puts random(). One SQL statement runs the experiment 1,000 times in 0.37 seconds and shows that Opteryx evaluates it once per joined row.
date: 2026-12-05
author: Justin Joyce
role: Opteryx Engineering
tags:
   - query-optimizer
   - correctness
   - sql
   - testing
---

# Where Does random() Run? One Query Shows the Optimizer's Hand

## TL;DR

Justin Jaffray's [The Case of a Curious SQL Query](https://buttondown.com/jaffray/archive/the-case-of-a-curious-sql-query) joins a 1,000-row table to itself `ON random() < 0.5`. The obvious answer is "about half of the million pairs", and DuckDB gives it. SQLite and CockroachDB don't, because their optimizers move `random()` to a different place in the plan. We first tried this on Opteryx in April 2024 by running the query over and over. This time a single SQL statement runs 1,000 trials and returns the histogram, in **0.37 seconds**. Opteryx evaluates `random()` once per joined row: the mean was **4,997.6** and the standard deviation **50.1**, against 5,000 and 50 for a fair coin flipped for each of 10,000 pairs. Opteryx also refuses the original query as written, because its join condition mentions no columns. Everything here uses `random()`, so if you run it your numbers will differ from ours, but the shape shouldn't.

## The Problem

Jaffray's favourite query, where `one_thousand` holds the numbers 0 to 999:

```sql
SELECT count(*) FROM one_thousand INNER JOIN one_thousand ON random() < 0.5
```

If the predicate is evaluated once for each pair of rows, about half of the 1,000,000 pairs survive. But `random() < 0.5` references no columns, and to an optimizer a predicate that references nothing from either input looks free to move. Predicate pushdown exists to move filters as close to the scan as they can go. For a deterministic filter, that changes the cost and never the answer. For `random()`, it changes the answer.

The SQL standard doesn't say how often a volatile function is evaluated, so none of these engines is wrong. What the query does is show where an optimizer puts predicates, without reading any of its code.

## What Other Engines Do

These are the results from Jaffray's post (October 2023). We haven't rerun them.

| Engine | Where `random()` ends up | What 10,000 runs look like |
|---|---|---|
| DuckDB | on every joined pair | a narrow bell around 500,000 |
| SQLite | pushed into one input | always a multiple of 1,000, with a much wider spread |
| CockroachDB | pushed into both inputs | centred on 250,000, because it flips two coins |

With `generate_series` as the inputs, CockroachDB pushes the filter all the way down to the single empty row each series is built from. Each run then returns either 0 or 1,000,000.

## What Opteryx Does

Opteryx refuses Jaffray's exact query:

```text
UnsupportedSyntaxError: INNER JOIN has no valid conditions, did you mean CROSS JOIN?
```

We think that's the right call. A join condition that compares nothing from either side isn't a join condition, and running it means choosing one of the behaviours above without telling you. So we write what the query means: every pair of rows, then a filter.

```sql
SELECT COUNT(*)
FROM GENERATE_SERIES(1, 1000) AS a
CROSS JOIN GENERATE_SERIES(1, 1000) AS b
WHERE random() < 0.5
```

Three runs returned 500,016, 499,929 and 499,814, in about 8 ms each. Yours will return different counts, all close to 500,000. `EXPLAIN` shows the filter stays above the join, so it sees every pair:

```text
Ungrouped Aggregate      AGGREGATE (COUNT(*))
└─ Filter                RANDOM() < 0.5
   └─ Cross Join         CROSS JOIN
      ├─ Dataset Constructor   GENERATE SERIES (1, 1000) AS a
      └─ Dataset Constructor   GENERATE SERIES (1, 1000) AS b
```

## Measuring the Whole Distribution

One run gives one number, and what tells the plans apart is the shape across many runs. In 2024 we ran the query again and again from a script. This time a third series numbers the trials and the query groups by it, so one statement runs the whole experiment:

```sql
SELECT CAST(FLOOR(matches / 25) * 25 AS INTEGER) AS bucket,
       COUNT(*) AS trials
FROM (
    SELECT trial, COUNT(*) AS matches
    FROM GENERATE_SERIES(1, 1000) AS trial
    CROSS JOIN GENERATE_SERIES(1, 100) AS a
    CROSS JOIN GENERATE_SERIES(1, 100) AS b
    WHERE random() < 0.5
    GROUP BY trial
) AS runs
GROUP BY bucket
ORDER BY bucket
```

That's 1,000 trials of a 100 × 100 join: 10 million filtered rows, grouped twice. It ran in 0.37 seconds.

## Results

<figure class="doc-figure">
<svg viewBox="0 0 680 280" width="100%" role="img" aria-labelledby="rj-hist-title rj-hist-desc" style="font-family: var(--font-body); font-size: 13px;">
<title id="rj-hist-title">Matching rows per trial, 1,000 trials</title>
<desc id="rj-hist-desc">Histogram of COUNT(*) for 1,000 trials of a 100 by 100 cross join filtered by random() &lt; 0.5, in buckets of 25. 4850: 8; 4875: 14; 4900: 38; 4925: 102; 4950: 152; 4975: 177; 5000: 210; 5025: 149; 5050: 90; 5075: 44; 5100: 10; 5125: 4; 5150: 1; 5175: 1. The bell is centred on 5,000 with a standard deviation of about 50.</desc>
<line x1="56" y1="224.0" x2="664" y2="224.0" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="228.0" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">0</text>
<line x1="56" y1="183.2" x2="664" y2="183.2" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="187.2" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">50</text>
<line x1="56" y1="142.4" x2="664" y2="142.4" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="146.4" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">100</text>
<line x1="56" y1="101.6" x2="664" y2="101.6" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="105.6" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">150</text>
<line x1="56" y1="60.8" x2="664" y2="60.8" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="64.8" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">200</text>
<line x1="56" y1="20.0" x2="664" y2="20.0" style="stroke: var(--border); stroke-width: 1;"/>
<text x="48" y="24.0" text-anchor="end" style="fill: var(--muted); font-size: 11.5px;">250</text>
<rect x="58.0" y="217.5" width="39.4" height="6.5" rx="2" style="fill: var(--opteryx-teal);"><title>4850-4874: 8 trials</title></rect>
<text x="77.7" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">4850</text>
<rect x="101.4" y="212.6" width="39.4" height="11.4" rx="2" style="fill: var(--opteryx-teal);"><title>4875-4899: 14 trials</title></rect>
<rect x="144.9" y="193.0" width="39.4" height="31.0" rx="2" style="fill: var(--opteryx-teal);"><title>4900-4924: 38 trials</title></rect>
<text x="164.6" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">4900</text>
<rect x="188.3" y="140.8" width="39.4" height="83.2" rx="2" style="fill: var(--opteryx-teal);"><title>4925-4949: 102 trials</title></rect>
<rect x="231.7" y="100.0" width="39.4" height="124.0" rx="2" style="fill: var(--opteryx-teal);"><title>4950-4974: 152 trials</title></rect>
<text x="251.4" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">4950</text>
<rect x="275.1" y="79.6" width="39.4" height="144.4" rx="2" style="fill: var(--opteryx-teal);"><title>4975-4999: 177 trials</title></rect>
<rect x="318.6" y="52.6" width="39.4" height="171.4" rx="2" style="fill: var(--opteryx-teal);"><title>5000-5024: 210 trials</title></rect>
<text x="338.3" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">5000</text>
<rect x="362.0" y="102.4" width="39.4" height="121.6" rx="2" style="fill: var(--opteryx-teal);"><title>5025-5049: 149 trials</title></rect>
<rect x="405.4" y="150.6" width="39.4" height="73.4" rx="2" style="fill: var(--opteryx-teal);"><title>5050-5074: 90 trials</title></rect>
<text x="425.1" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">5050</text>
<rect x="448.9" y="188.1" width="39.4" height="35.9" rx="2" style="fill: var(--opteryx-teal);"><title>5075-5099: 44 trials</title></rect>
<rect x="492.3" y="215.8" width="39.4" height="8.2" rx="2" style="fill: var(--opteryx-teal);"><title>5100-5124: 10 trials</title></rect>
<text x="512.0" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">5100</text>
<rect x="535.7" y="220.7" width="39.4" height="3.3" rx="2" style="fill: var(--opteryx-teal);"><title>5125-5149: 4 trials</title></rect>
<rect x="579.1" y="223.2" width="39.4" height="0.8" rx="2" style="fill: var(--opteryx-teal);"><title>5150-5174: 1 trials</title></rect>
<text x="598.9" y="242" text-anchor="middle" style="fill: var(--muted); font-size: 11.5px;">5150</text>
<rect x="622.6" y="223.2" width="39.4" height="0.8" rx="2" style="fill: var(--opteryx-teal);"><title>5175-5199: 1 trials</title></rect>
<text x="360.0" y="268" text-anchor="middle" style="fill: var(--text-deep); font-size: 12px; font-weight: 600;">Matching rows in the trial (buckets of 25)</text>
<text x="14" y="122.0" text-anchor="middle" transform="rotate(-90 14 122.0)" style="fill: var(--text-deep); font-size: 12px; font-weight: 600;">Trials</text>
</svg>
<figcaption>1,000 trials, each counting how many of 10,000 pairs passed <code>random() &lt; 0.5</code>, in buckets of 25.</figcaption>
</figure>

If you run it, you won't get these exact bars. Each run draws new random numbers, so the taller bars can move by a dozen or so trials either way. You should still get the same bell: centred on 5,000, falling away symmetrically, with nearly every trial between about 4,850 and 5,150.

A separate run, with the outer query replaced by `AVG`, `STDDEV`, `MIN` and `MAX` over `matches`, gave:

| Trials | Mean | Std dev | Min | Max |
|---|---|---|---|---|
| 1,000 | 4,997.6 | 50.1 | 4,835 | 5,159 |

With `random()` evaluated once per row, each trial's count is the number of heads in 10,000 fair coin flips. That count has a mean of 10,000 × 0.5 = 5,000 and a standard deviation of √(10,000 × 0.5 × 0.5) = 50. That is what we measured. Your mean should land within a few of 5,000, and your standard deviation close to 50.

The same query would expose each of the other plans:

- **Pushed into one input** (SQLite): every count is a multiple of 100, and the standard deviation is about 500.
- **Pushed into both inputs** (CockroachDB): the mean drops to about 2,500.
- **Evaluated once per query or once per batch**: every trial lands on the same few values, or the bell comes out too wide.

## What This Leaves Out

- The Opteryx numbers are from a development build reporting version 0.10.9, measured on 2026-12-05 on an Apple M5 Pro. The timings are single runs, given only to show the scale.
- The other engines' behaviour is from Jaffray's post, measured in October 2023. Their optimizers may have changed since, and we haven't rerun them.
- The histogram and the statistics table come from two separate runs, so they don't describe exactly the same 1,000 trials.

## Engineering Lessons

1. **A volatile function is a probe.** A deterministic predicate gives the same answer wherever the optimizer puts it. `random()` doesn't, which is what makes it useful for seeing where predicates go.
2. **Refuse what you'd otherwise have to guess.** An `ON` clause that references neither side could mean any of three plans. Asking for `CROSS JOIN ... WHERE` makes the user state the one they mean.
3. **Run the experiment in the engine.** A trial column turns a thousand round trips from a script into one statement and one `GROUP BY`, and the answer comes back as a distribution rather than a list of numbers.
4. **Compare against theory, not just against another engine.** A binomial has a known mean and spread. Matching both is stronger evidence than matching another engine's output.

## Final Thought

There's no right answer to this query, only a plan you can see through the shape of its results. In Opteryx, the filter sits where the SQL put it, and the bell says so.

— Justin
