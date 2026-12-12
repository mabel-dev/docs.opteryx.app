---
title: Starting the Journey to Vortex
description: Vortex is a columnar file format built around lightweight encodings and fine-grained statistics. Rugo and Opteryx now read it and write it, with our own C++ implementation of the format. Here's why we built it ourselves, how far three days got us, and how far there still is to go.
date: 2026-12-12
author: Justin Joyce
role: Opteryx Engineering
tags:
  - vortex
  - rugo
  - storage
  - performance
  - clickbench
---

# Starting the Journey to Vortex

## TL;DR

* [Vortex](https://github.com/vortex-data/vortex) is a columnar file format built around lightweight encodings (bit-packing, frame-of-reference, ALP for floats, FSST for strings) and statistics for every 8,192 rows. It's now an [LF AI & Data](https://lfaidata.foundation/) project, and its file format is frozen in versioned editions.
* [Rugo](https://rugo.dev) and [Opteryx](https://opteryx.app) now **read and write Vortex**, from local disk, `gs://`, `s3://` and `http(s)://`: `SELECT ... FROM READ_VORTEX('events/*.vortex')`.
* We wrote **our own C++ implementation** of the format rather than linking the Rust one. That keeps Opteryx and Rugo dependency-free, and lets the data reach our engine still in its encoded form.
* After three days of benchmarking, the same queries over Vortex went from **30.4 s** to **9.0 s**. Over Parquet they take 4.0 s, so Vortex is still about **2.4× slower** than Parquet in Opteryx. This is the start, not the finish.

## Why Vortex, and why now

We'd looked at Vortex before and parked it. We had a rule for when to pick it back up: when a Vortex reader beat ours at something that mattered.

That happened this week. ClickHouse's Vortex reader turned out to be faster than our Parquet reader on ClickBench. A format that lets another engine beat our best format at the queries we measure ourselves against is a format we should be able to read.

What makes Vortex interesting is where it puts its effort. Parquet leans on general-purpose compression: encode the values simply, then zstd the pages. Vortex skips the general-purpose compressor and chooses an encoding for each chunk of each column that's cheap to *decode*:
- **Integers** are stored as small offsets from a base value and bit-packed in a layout designed to be unpacked with vector instructions.
- **Floats** that are really decimals (prices, measurements) are stored as integers with ALP.
- **Strings** are compressed with FSST, which can be decoded a row at a time and, in principle, compared without decompressing.

On top of that, every column carries a small table of minimum, maximum and null count for every 8,192 rows, so a query can skip the parts of a file that can't match.

## The choice: link it, or build it

There are two ways to read Vortex from C++.

**Link the Rust library**, through its C interface. That's the route ClickHouse took, and it has the big advantage of being complete on day one. It also brings the whole Rust workspace with it: ClickHouse's change vendored **127 crates**. Data comes back as Arrow arrays, fully decompressed, so every encoding that makes Vortex worth having is undone before the engine sees it. And Vortex runs its own threads inside the host engine. ClickHouse's notes are honest about the result: their Vortex reads started at a **26.8× slower geomean than their Parquet** on ClickBench and got to about 1.2× after tuning.

**Write our own implementation.** It's more work, and every encoding Vortex adds is more work again. But it's how Rugo already reads Parquet, Avro and ORC, and it means:
- **No new dependencies.** Opteryx and Rugo install with none, and still do.
- **Data arrives encoded.** Bit-packed values unpack straight into our vectors, and dictionaries can stay dictionaries.
- **Our scheduler stays in charge.** The scan is just another native source in the engine, claimed by the same worker threads as everything else.

We built it ourselves. Anything we haven't implemented yet is refused by name, never guessed at.

## Decoding: faster on numbers, catching up on strings

Vortex has no written byte-level specification for its encodings; the Rust source is the specification. So the first job was reading it closely, then checking every decoder against files written by the reference library, `vortex-data`. Floats are checked bit for bit, including NaN, the infinities and `-0.0`.

Here's how our decoders compare with the reference reading a million rows on one thread:

| Column | Encoding | Rugo | vortex-data |
|---|---|---|---|
| Small integers | bit-packed | 0.2 ms | 0.8 ms |
| Integers with an offset | frame-of-reference + bit-packed | 0.3 ms | 0.7 ms |
| Prices | ALP | 0.3 ms | 0.8 ms |
| Random floats | ALP-RD | 0.8 ms | 1.0 ms |
| Dates | frame-of-reference | 0.2 ms | 0.4 ms |
| Short words | dictionary | 1.0 ms | 0.6 ms |
| URLs | OnPair | 6.5 ms | 5.7 ms |

Numbers decode 1.25× to 4× faster than the reference. Strings are still 1.1× to 1.6× slower, and they started out 4.6× and 6.5× slower before profiling found where the time went.

The bit-unpacking kernel, the piece every integer goes through, runs within 1.0–1.4× of simply copying the output bytes. It's limited by memory, not by arithmetic, so it isn't where the remaining time is.

## Three days of benchmarking

The first full benchmark run over Vortex answered every query, which was the point of it: the scan was complete. It was also slow, at 30.4 s against 4.0 s for the same data as Parquet, and one query alone took 19 seconds.

Each of the slowest queries pointed at something our Parquet reader does that the new Vortex scan didn't yet:

- **Skipping zones.** Using those per-8,192-row statistics to avoid decoding what can't match. Selective filters got 10–35× faster; the best went from 348 ms to 10 ms.
- **Reading in two passes.** For a query like `SELECT * ... WHERE haystack LIKE '%needle%' ORDER BY event_time LIMIT 10`, decode the filter and sort columns first, then fetch the rest of the row for just the 10 winners. That query went from 16.7 s to 534 ms.
- **Stopping early on top-N queries.** As soon as the engine has enough candidate rows, any zone whose sort-key range can't beat the last of them is skipped. `ORDER BY ... LIMIT` queries went from about 215 ms to 28 ms, and the two-pass query above dropped again to 82 ms.

<figure class="doc-figure"><svg viewBox="0 0 680 210" width="100%" role="img" aria-labelledby="vx-journey-title vx-journey-desc" style="font-family: var(--font-body);"><title id="vx-journey-title">Total benchmark time over Vortex, step by step</title><desc id="vx-journey-desc">Sum of the benchmark's queries: first run 30.4 seconds; with zone skipping 25.7; with two-pass reads 10.2; with top-N early stopping 9.0. The same data as Parquet: 4.0 seconds.</desc><style>.vxj-ours{fill:#008d82}.vxj-them{fill:#fe7701}:root[data-theme="dark"] .vxj-ours{fill:#2aa9a6}:root[data-theme="dark"] .vxj-them{fill:#e0731a}.vxj-label{fill:var(--text-deep);font-size:12.5px;font-family:var(--font-body)}.vxj-value{fill:var(--text-deep);font-size:12.5px;font-weight:600;font-family:var(--font-body)}.vxj-axis{stroke:var(--border-2);stroke-width:1}</style><rect x="190" y="8" width="12" height="12" rx="2" class="vxj-ours"/><text x="208" y="18" class="vxj-label">Vortex</text><rect x="270" y="8" width="12" height="12" rx="2" class="vxj-them"/><text x="288" y="18" class="vxj-label">Parquet, for reference</text><line x1="190" y1="32" x2="190" y2="200" class="vxj-axis"/><text x="180" y="53.5" text-anchor="end" class="vxj-label">First run</text><path d="M190.0,38.0 h402.0 a4.0,4.0 0 0 1 4.0,4.0 v14.0 a4.0,4.0 0 0 1 -4.0,4.0 h-402.0 z" class="vxj-ours"><title>First run: 30.4 s</title></path><text x="604.0" y="53.5" class="vxj-value">30.4 s</text><text x="180" y="87.5" text-anchor="end" class="vxj-label">+ zone skipping</text><path d="M190.0,72.0 h339.8 a4.0,4.0 0 0 1 4.0,4.0 v14.0 a4.0,4.0 0 0 1 -4.0,4.0 h-339.8 z" class="vxj-ours"><title>With zone skipping: 25.7 s</title></path><text x="541.8" y="87.5" class="vxj-value">25.7 s</text><text x="180" y="121.5" text-anchor="end" class="vxj-label">+ two-pass reads</text><path d="M190.0,106.0 h134.9 a4.0,4.0 0 0 1 4.0,4.0 v14.0 a4.0,4.0 0 0 1 -4.0,4.0 h-134.9 z" class="vxj-ours"><title>With two-pass reads: 10.2 s</title></path><text x="336.9" y="121.5" class="vxj-value">10.2 s</text><text x="180" y="155.5" text-anchor="end" class="vxj-label">+ top-N early stop</text><path d="M190.0,140.0 h119.0 a4.0,4.0 0 0 1 4.0,4.0 v14.0 a4.0,4.0 0 0 1 -4.0,4.0 h-119.0 z" class="vxj-ours"><title>With top-N early stopping: 9.0 s</title></path><text x="321.0" y="155.5" class="vxj-value">9.0 s</text><text x="180" y="189.5" text-anchor="end" class="vxj-label">Parquet</text><path d="M190.0,174.0 h52.9 a4.0,4.0 0 0 1 4.0,4.0 v14.0 a4.0,4.0 0 0 1 -4.0,4.0 h-52.9 z" class="vxj-them"><title>Parquet: 4.0 s</title></path><text x="254.9" y="189.5" class="vxj-value">4.0 s</text></svg><figcaption>Sum of the benchmark's query times, local disk, Apple Silicon, best of five. The Vortex files were written by vortex-data 0.97.0's default writer.</figcaption></figure>

Measured as a geometric mean against our Parquet, Vortex went from 5.7× slower to 2.4× slower. That's the same distance ClickHouse travelled from their starting point, in the same direction, but we're further from the end than they are.

## Remote files: read what you need, in as few requests as possible

A columnar format earns its keep on object storage, where every request costs tens of milliseconds and every byte costs bandwidth. So the reader works out what it needs before it asks for anything:

1. **The tail first.** It reads the end of each file, where Vortex keeps its schema, layout and statistics, in one batch for every file in the scan. A second read is needed only when a file's tail is larger than 64 KiB.
2. **Then the units.** For each block of rows it gathers every segment it needs, across every column the query reads, and merges neighbouring ranges into as few HTTP requests as the waste allows. In our tests that's one request per block of rows.
3. **Skipped zones are never fetched.** A query that keeps half the data reads under half the bytes.

It works over `gs://` with Google credentials, over `s3://` with signed requests, and over plain `http(s)://`. The `s3://` path is tested against [hadro](https://github.com/mabel-dev/hadro), our S3-compatible test server, which checks the signature on every request, so a request that's wrongly signed or wrongly ranged fails there just as it would on AWS.

## Writing Vortex

Rugo writes Vortex too, from C++ with no Python on the encoding path:

~~~python
from rugo import vortex

data = vortex.write_vortex(morsel, posture="remote")
~~~

The writer bit-packs integers, dates and timestamps against a base value, writes floats with ALP when that's smaller than storing them as they are, and records everything we'd like to have at read time. That's more than the reference writer records. It includes an integer **sum** for each column, so `SUM(x)` over a file can come from its metadata, and whether a column is **sorted**, checked against the rows rather than assumed.

It has two postures, because local disk and object storage want different trade-offs:
- **Local** keeps strings uncompressed, because decoding is the cost that matters when reading from fast disk.
- **Remote** compresses strings with FSST, because bytes over the network are the cost that matters there.

Our FSST encoder isn't an approximation of the reference one. Given the same symbol table, it reproduces the codes in all 54 test arrays written by `vortex-data` **byte for byte**. That's what makes it safe, later, to compare strings without decompressing them: the literal in a query has to be encoded exactly as the stored rows were.

Here's the remote posture on ClickBench's string-heavy queries, with 50 ms of latency added to every request and each response held to 100 Mbps:

| Query | Rugo, local posture | Rugo, remote posture | vortex-data |
|---|---|---|---|
| Q36 | 2,055 ms, 107 MiB | 1,439 ms, 56 MiB | 1,243 ms, 39 MiB |
| Q38 | 2,169 ms, 108 MiB | 1,555 ms, 57 MiB | 1,364 ms, 43 MiB |
| Q39 | 2,507 ms, 197 MiB | 1,755 ms, 107 MiB | 1,482 ms, 80 MiB |

Every query gave the same answers on all three sets of files. The remote posture halves the bytes read and cuts 25–30% off the time, but files written by `vortex-data` are still smaller and quicker. They're smaller overall too: 13.6 GiB for ClickBench, against our 15 GiB remote and 22.4 GiB local. Most of the gap is in how we choose string encodings, which is next.

One deliberate limit: Vortex is something Opteryx reads, and something you can write with Rugo. Tables Opteryx writes with SQL are still Parquet.

## What you can do with it today

Query a file or a folder with SQL:

~~~sql
SELECT status, COUNT(*) AS events
FROM READ_VORTEX('gs://my-bucket/events/*.vortex')
WHERE customer_id = 42
GROUP BY status
ORDER BY events DESC;
~~~

The `WHERE` clause is pushed into the scan, so zones that can't match are skipped. Lists come back as arrays, and structs come back as JSON text, matching what `READ_PARQUET` gives you for the same nested data. Or read a file in Python, without the SQL engine, with `rugo.vortex.read_vortex`.

## The honest part

This is the first step of a long road.

- **Vortex is 2.4× slower than Parquet in Opteryx today.** The worst are queries that sum a column over every row, up to 27× slower. The reference writer stores no sums at all, so there's nothing to answer them from but a full scan. Files our writer produces do carry sums; the reader doesn't use them yet.
- **Strings are where the time goes.** Queries that filter on string patterns are about 8× slower than Parquet. Dictionary-encoded strings reach the engine as plain strings, and nothing yet compares against FSST data without decompressing it first.
- **Some columns are refused.** Maps, unions, variants, half-precision floats and lists of dates, timestamps or decimals are refused by name. A query that doesn't read one of those columns still runs.
- **There's no caching for remote reads yet**, and nothing is fetched ahead of the scan.

None of these is a surprise; each one is a known piece of work. A query engine that reads a format quickly is built one encoding and one shortcut at a time, and we've only just started laying them down.

If you have Vortex files, especially ones from writers other than `vortex-data`, point `READ_VORTEX` at them. Some will hit corners we haven't. [Open an issue](https://github.com/mabel-dev/opteryx-core/issues) and tell us what you were reading and what happened, good or bad.

— Justin
