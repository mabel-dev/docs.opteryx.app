---
title: Why Opteryx Is Fast - How the Engine Avoids Work
description: How Opteryx reads less data, keeps columns compact, compiles expressions once and stays native while it runs, with published ClickBench, JSONBench and release-over-release benchmark results.
---

# Why Opteryx Is Fast

Opteryx doesn't get its speed from one big trick. It comes from a single habit applied at every layer of the engine: **don't do work the query doesn't need**. Don't read columns nobody asked for. Don't decode row groups that can't match. Don't compare a string 100 million times when it has 200 distinct values. Don't make the same decision once per row when it can be made once per query.

This page walks through where that habit shows up, then gives the published numbers, with the machine, version and date for each. It ends with where Opteryx *isn't* the fastest option, because that's worth knowing too.

## Read Less

The cheapest byte is the one you never read. Before anything is decoded, Opteryx narrows a scan down in stages. Each stage is described in [Rugo](/docs/reference/internals/rugo), the engine's native file reader:

<figure class="doc-figure">
<svg viewBox="0 0 680 270" width="100%" role="img" aria-labelledby="read-less-title read-less-desc" style="font-family: var(--font-body); font-size: 13px;">
<title id="read-less-title">How a scan narrows before decoding</title>
<desc id="read-less-desc">Five stages, each narrower than the last: the dataset on storage; only the columns the query names; only row groups whose statistics could match; only pages whose dictionary holds a match; and finally only the surviving rows, decoded into typed values.</desc>
<rect x="0" y="6" width="680" height="40" rx="5" style="fill: var(--panel-2); stroke: var(--border-2);"/>
<text x="14" y="31" style="fill: var(--text-deep); font-weight: 600;">Dataset on storage</text>
<text x="666" y="31" text-anchor="end" style="fill: var(--muted);">every column, every row group</text>
<rect x="0" y="58" width="500" height="40" rx="5" style="fill: var(--accent-soft); stroke: var(--accent-soft-3);"/>
<text x="14" y="83" style="fill: var(--text-deep); font-weight: 600;">Projection</text>
<text x="486" y="83" text-anchor="end" style="fill: var(--muted);">only the columns the query names</text>
<rect x="0" y="110" width="360" height="40" rx="5" style="fill: var(--accent-soft-2); stroke: var(--accent-soft-3);"/>
<text x="14" y="135" style="fill: var(--text-deep); font-weight: 600;">Row-group pruning</text>
<text x="346" y="135" text-anchor="end" style="fill: var(--muted);">min/max, bloom filters</text>
<rect x="0" y="162" width="250" height="40" rx="5" style="fill: var(--accent-soft-3); stroke: var(--accent-soft-3);"/>
<text x="14" y="187" style="fill: var(--text-deep); font-weight: 600;">Dictionary skipping</text>
<rect x="0" y="214" width="150" height="40" rx="5" style="fill: var(--opteryx-teal);"/>
<text x="14" y="239" style="fill: var(--on-accent); font-weight: 600;">Decode survivors</text>
<text x="166" y="239" style="fill: var(--muted);">typed values built last, for what's left</text>
</svg>
<figcaption>Each stage only reads what the previous one couldn't rule out. The widths are illustrative; how much each stage removes depends on the query and the data.</figcaption>
</figure>

- **Projection.** Only the columns a query references are decoded. The others are never read from disk.
- **Row-group pruning.** Parquet keeps min/max statistics for every row group. If a row group's range proves it holds no matching row, it's skipped without decoding a single value. For `=` and `IN`, which min/max handles poorly, Rugo also checks bloom filters where the file has them. Pruning fails open: if a statistic is missing, the row group is read rather than wrongly skipped.
- **Dictionary skipping.** A dictionary-encoded column carries a small table of its distinct values. Rugo tests the predicate against that table first. If no entry matches, the column's data pages are never decoded.
- **Materialise last.** Projection and filtering happen *before* bytes are turned into typed values. The expensive step runs on the smallest amount of data the query allows.

The optimizer feeds all of this. Predicate and projection pushdown move filters and column lists as close to the scan as they'll go, so the reader knows exactly what it may skip. See [How Opteryx Plans and Runs a Query](/docs/reference/internals/engine-overview#optimizer).

## Keep Data Compact

Once data is in memory, Opteryx keeps the structure the file already had instead of flattening it. Columns live in [Draken](/docs/reference/internals/draken) vectors, which come in three shapes: dense, dictionary and constant.

A dictionary column stores each distinct value once, plus a small integer code per row. That saves memory, but it saves even more *work*:

<figure class="doc-figure">
<svg viewBox="0 0 680 200" width="100%" role="img" aria-labelledby="dict-title dict-desc" style="font-family: var(--font-body); font-size: 13px;">
<title id="dict-title">Evaluating country = 'AU' on a dictionary column</title>
<desc id="dict-desc">The predicate is tested once against each of four dictionary entries, numbered 0 to 3: AU, GB, NZ and US, producing a four-entry match table: yes, no, no, no. Each row stores only a code, and that code is looked up in the table, and rows with code 0 match. The per-row work is a table lookup, not a string comparison.</desc>
<text x="0" y="16" style="fill: var(--muted); font-size: 12px;">1. Test each distinct value once</text>
<g style="font-family: var(--font-mono);">
<rect x="0" y="28" width="56" height="30" rx="4" style="fill: var(--accent-soft-2); stroke: var(--opteryx-teal);"/><text x="28" y="48" text-anchor="middle" style="fill: var(--text-deep);"><tspan style="fill: var(--muted); font-size: 11px;">0 </tspan>AU</text>
<rect x="62" y="28" width="56" height="30" rx="4" style="fill: var(--panel-2); stroke: var(--border-2);"/><text x="90" y="48" text-anchor="middle" style="fill: var(--text);"><tspan style="fill: var(--muted); font-size: 11px;">1 </tspan>GB</text>
<rect x="124" y="28" width="56" height="30" rx="4" style="fill: var(--panel-2); stroke: var(--border-2);"/><text x="152" y="48" text-anchor="middle" style="fill: var(--text);"><tspan style="fill: var(--muted); font-size: 11px;">2 </tspan>NZ</text>
<rect x="186" y="28" width="56" height="30" rx="4" style="fill: var(--panel-2); stroke: var(--border-2);"/><text x="214" y="48" text-anchor="middle" style="fill: var(--text);"><tspan style="fill: var(--muted); font-size: 11px;">3 </tspan>US</text>
<text x="28" y="78" text-anchor="middle" style="fill: var(--opteryx-teal); font-weight: 700;">✓</text>
<text x="90" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="152" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="214" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
</g>
<text x="270" y="16" style="fill: var(--muted); font-size: 12px;">2. Each row is a lookup into that table, not a string compare</text>
<g style="font-family: var(--font-mono);">
<text x="270" y="48" style="fill: var(--muted);">code</text>
<text x="270" y="78" style="fill: var(--muted);">match</text>
<text x="330" y="48" text-anchor="middle" style="fill: var(--text);">2</text>
<text x="330" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="360" y="48" text-anchor="middle" style="fill: var(--text);">0</text>
<text x="360" y="78" text-anchor="middle" style="fill: var(--opteryx-teal); font-weight: 700;">✓</text>
<text x="390" y="48" text-anchor="middle" style="fill: var(--text);">3</text>
<text x="390" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="420" y="48" text-anchor="middle" style="fill: var(--text);">0</text>
<text x="420" y="78" text-anchor="middle" style="fill: var(--opteryx-teal); font-weight: 700;">✓</text>
<text x="450" y="48" text-anchor="middle" style="fill: var(--text);">1</text>
<text x="450" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="480" y="48" text-anchor="middle" style="fill: var(--text);">0</text>
<text x="480" y="78" text-anchor="middle" style="fill: var(--opteryx-teal); font-weight: 700;">✓</text>
<text x="510" y="48" text-anchor="middle" style="fill: var(--text);">0</text>
<text x="510" y="78" text-anchor="middle" style="fill: var(--opteryx-teal); font-weight: 700;">✓</text>
<text x="540" y="48" text-anchor="middle" style="fill: var(--text);">2</text>
<text x="540" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="570" y="48" text-anchor="middle" style="fill: var(--text);">3</text>
<text x="570" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="600" y="48" text-anchor="middle" style="fill: var(--text);">1</text>
<text x="600" y="78" text-anchor="middle" style="fill: var(--muted-2);">✗</text>
<text x="630" y="48" text-anchor="middle" style="fill: var(--muted);">…</text>
</g>
<line x1="0" y1="110" x2="680" y2="110" style="stroke: var(--border);"/>
<text x="0" y="140" style="fill: var(--text-deep); font-weight: 600;">Work scales with distinct values, not rows.</text>
<text x="0" y="164" style="fill: var(--muted);">100 million rows with 200 countries: 200 string comparisons, then 100 million table lookups.</text>
<text x="0" y="186" style="fill: var(--muted);">Parquet's dictionary pages map straight onto this shape, so nothing is expanded on read.</text>
</svg>
<figcaption>A predicate on a dictionary column, after <a href="/docs/reference/internals/draken-vector-encoding">How Draken Stores Column Data</a>.</figcaption>
</figure>

A **constant** shape goes further: a literal in `WHERE region = 'APAC'`, or a page where every value is the same, is stored once with a row count. Reading it costs the same for any number of rows.

Strings get their own layout. Every value takes a fixed 16-byte slot. Strings of 12 bytes or fewer, which covers most identifiers, codes and categories, sit entirely inside the slot. Longer strings keep their length and first four bytes there. Equality is usually settled by a single 64-bit compare, and ordering by a 4-byte prefix compare, without touching the string bytes at all. See [How Draken Stores Strings](/docs/reference/internals/draken-german-strings).

## Decide Once, Then Run

Expressions such as `price * quantity`, `a > 10 AND b LIKE 'x%'` or a `CASE` are compiled by the [bytecode engine](/docs/reference/internals/bytecode-engine) **once, while the query is planned**, not per row and not per batch:

- Each literal becomes a constant vector once, rather than a value created per row.
- Each operation is bound to a native function pointer up front, so running it is a direct call rather than a name lookup.
- Temporary results come from a per-batch memory arena that's freed in one go, so there are no per-row objects to clean up.

By the time data flows, every decision has already been made. The data path just runs.

## Stay Native While It Runs

Planning is Python; execution is native. The handover happens once, when the physical plan is built, and the executor never calls back into Python to decide anything. Data moves through the operators in **morsels**, batches of columnar vectors, so each operator handles a batch in one pass instead of once per row.

The native scheduler runs operators across worker threads **with Python's interpreter lock released**, so execution isn't held up by Python. Reading is part of the same pipeline: Rugo fetches byte ranges on worker threads while other threads decode, so waiting for one row group overlaps with work on another. See [Execution Model](/docs/core-concepts/execution-model).

## Start Instantly

Speed also means not having to wait before the first query.

- **No load step.** Opteryx queries Parquet, JSONL and CSV where they already are. Its ClickBench entry records a load time of zero, and one of its two JSONBench entries reads the JSON files directly with no schema and no index.
- **No cluster.** It's one process. Embedded, that process is yours. Hosted at [opteryx.app](https://opteryx.app), there's nothing to provision or size.
- **A small footprint.** Rugo, the file reader underneath, installs at 11.6 MB with no dependencies and imports in 30 ms. PyArrow is 153.7 MB and 88 ms, Polars 213.8 MB and 186 ms ([rugo.dev](https://rugo.dev), Debian 12 x86_64, CPython 3.12, measured 14 August 2026).

## Reading Less Costs Less

On the hosted service, the **data queried** part of the bill is the data a query actually reads ([Cost Model](/docs/core-concepts/cost-model)). Each technique under *Read Less* that skips a column, row group or page therefore lowers the data processed you're billed for, as well as how long the query takes. Studio shows the bytes scanned under each result, so you can see the effect query by query.

## The Numbers

Benchmarks deserve scepticism, including ours. [Benchmarking](/docs/reference/internals/benchmarking) explains what we run, how it's measured, and what the numbers don't tell you. Every figure below links to its source, so you can check it and rerun it.

### ClickBench

[ClickBench](https://benchmark.clickhouse.com/) runs 43 analytical queries over a 100-million-row web-analytics table. The Opteryx entry is in the [ClickBench repository](https://github.com/ClickHouse/ClickBench/tree/main/opteryx) and reads the partitioned Parquet files directly, so there's nothing to load.

Opteryx 0.10.15 completes all 43 queries on ClickBench's reference machine, a c6a.4xlarge. In the results published on 12 December 2026, the best repeat run of each query adds up to 24.5 seconds, and the first (cold) runs to 146.6 seconds.

"Cold" here is strict. Before the first run of every query, the harness restarts the process and drops the operating system's page cache.

**Opteryx isn't the fastest entry.** As of 30 December 2026, reading the same Parquet files on the same machine, Opteryx is faster than DuckDB and DataFusion on repeat runs, and ClickHouse is faster than all three. On cold runs, ClickHouse and DuckDB are both faster than Opteryx. ClickBench also tests [Iceberg tables](https://opteryx.app/benchmarks/), where you can compare Opteryx with ten other engines query by query.

### Release Over Release

[Wrenchy Bench](https://fieldnotes.opteryx.app/opteryx/benchmarks) reruns our benchmarks every day to catch regressions and track progress. It uses the engine build that opteryx.app runs, on a 16-CPU Arm machine (GCP n4a-standard-16). These are the times for engine 26.12.4102 on 29 December 2026, beside the slowest run since 21 October, when these suites moved to their current file format:

| Suite | Slowest recorded run | Latest run |
| --- | --- | --- |
| JOB, 113 join-heavy queries | 7.38 s | 6.35 s |
| H2O, 15 grouping and join queries | 17.06 s | 12.77 s |
| TPC-H SF10 | 3.29 s | 2.88 s |
| TPC-H SF100 | 37.08 s | 29.14 s |

Our own runs of the ClickBench queries over Parquet go back to August, and have gone from 27.70 seconds at their slowest to 6.65. Against [Skene](/docs/reference/internals/skene), the engine's own file format, they take 5.38 seconds. Skene is still a draft format, so treat that figure as a preview.

Until 4 December 2026 these runs were on AWS Graviton4 with 16 CPUs. The two machines measured within a few percent of each other on the same engine version. The TPC-H queries are derived from TPC-H; these aren't official TPC results and can't be compared with published ones.

### JSONBench

[JSONBench](https://benchmark.clickhouse.com/json/) runs five queries over Bluesky event data stored as JSON. Opteryx has two entries, both on an m6i.8xlarge with opteryx-core 0.10.3, published in November 2026. The times below add up the best repeat run of each query.

- **[Reading the JSON files directly](https://github.com/ClickHouse/ClickBench/tree/main/json/opteryx)**, with no table, schema or index: 0.46 seconds for 1 million documents and 1.67 seconds for 10 million. The first runs take 4.7 and 21.3 seconds.
- **[Loading the JSON into a `VARIANT` column first](https://github.com/ClickHouse/ClickBench/tree/main/json/opteryx-variant)**: 0.18 seconds for 10 million documents, 1.29 seconds for 100 million and 17.5 seconds for 1 billion. Loading takes 15 seconds, 110 seconds and 18.5 minutes.

Reading the files directly doesn't suit data much larger than memory. At 1 billion documents, about 480 GB of JSON, every query takes over 7 minutes, even on repeat runs.

## Where It Isn't Fast

Knowing the limits matters as much as the numbers:

- **One machine.** Opteryx scales up, not out. There's no distributed execution, so a working set bigger than one machine can handle needs a different engine. See [Known Limits](/docs/roadmap-guarantees/known-limits).
- **Cold reads are bound by storage.** Because there's no load step, the first query over files on slow storage runs at the speed of that storage. Pruning helps exactly as much as the files' statistics allow.
- **Files without statistics or dictionaries prune less.** Row-group and dictionary skipping depend on what the writer put in the file. A Parquet file with no min/max statistics, or a CSV, has to be read in full.

[When to Use Opteryx](when-to-use) covers where it fits, and where something else will serve you better.

## Related

- [How Opteryx Plans and Runs a Query](/docs/reference/internals/engine-overview)
- [Rugo: the file engine](/docs/reference/internals/rugo)
- [Draken: the vector library](/docs/reference/internals/draken)
- [The bytecode expression engine](/docs/reference/internals/bytecode-engine)
- [Benchmarking](/docs/reference/internals/benchmarking)
