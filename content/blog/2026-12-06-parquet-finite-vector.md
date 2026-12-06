---
title: Parquet Has a Vector Type Now. We Write It.
description: Parquet gained FINITE_VECTOR in November - a fixed-length, non-null, finite list. Rugo and Opteryx now read and write it for embeddings. Here's what the type promises, what it saved us, and which readers can't open the files yet.
date: 2026-12-06
author: Justin Joyce
role: Opteryx Engineering
tags:
  - parquet
  - rugo
  - embeddings
  - storage
  - standards
---

# Parquet Has a Vector Type Now. We Write It.

## TL;DR

* On 10 November [Parquet](https://parquet.apache.org/) merged [`FINITE_VECTOR`](https://github.com/apache/parquet-format/pull/624): a logical type for fixed-length vectors whose elements are never null and never NaN or infinite. It's what an embedding is.
* [Rugo](https://rugo.dev) and [Opteryx](https://opteryx.app) now read and write it. An embedding is stored as `FINITE_VECTOR(384)` of `FLOAT16`: **773 bytes a row** for a 768-byte vector.
* Against what we wrote before, a plain list of doubles, 100,000 vectors are **28% smaller** compressed and read back **about 27× faster**.
* We always write the annotation. Today that means **PyArrow and Polars can't open the files**, and DuckDB reads them as a plain list. We chose the standard over reach, and say why below.

## What the type is

`FINITE_VECTOR` adds no new bytes to Parquet. It's an annotation on the ordinary three-level list, with one parameter:

```
optional group body_embedding (FINITE_VECTOR(384)) {
  repeated group list {
    required fixed_len_byte_array(2) element (FLOAT16);
  }
}
```

What it adds is a promise. Every non-null vector has exactly `num_elements` elements. Every element is present. Every numeric element is finite. The spec is blunt about who keeps that promise: writers must enforce it, and readers may rely on it without checking.

Elements can be booleans, integers, decimals, `FLOAT`, `DOUBLE` or `FLOAT16`. Pages, encodings and statistics are the list's own. A writer also sets the old `LIST` converted type, so a reader that has never heard of vectors can still fall back to a list.

The name was `VECTOR` until the end of October. It was renamed so the name carries the contract, and so `VECTOR` stays free for a future type with its own physical layout.

## Why we wanted it

Opteryx has had an embedding type in memory for a while: `VECTOR_FP16`, half-precision floats with a fixed dimension. Parquet had nowhere to put it. So our writer downgraded it to a list of doubles, on purpose, and the reader gave back an array. The dimension was gone, the type was gone, and [`COSINE_SIMILARITY`](/docs/reference/sql/functions/cosine_similarity) refused the column that came back.

That mattered little while we embedded text at query time. It matters now. [Last week's post](/blog/2026-12-04-agent-memory-in-opteryx) ended with a search that embeds every row on every request: about 0.29 seconds a pass over 987 rows, and growing with the table. The cure is to embed once, when the data is written, and keep the vectors in the data file beside the text. That needs a column type that survives the round trip.

## What we built

**The writer** stores `VECTOR_FP16` as `FINITE_VECTOR(dimension)` over a required `FLOAT16` element. It checks every element, because the spec says the writer must. A bad vector is an error, not a dropped row:

```
row 1 holds a NaN or infinite element
```

**The vector can be null; an element can't.** A row with no text has a NULL vector, never a vector of zeros. Zeros would score 0 against everything, which is an answer that looks real.

**The reader** maps `FINITE_VECTOR(n)` of `FLOAT16` straight back to `VECTOR_FP16` with dimension `n`. Any other element type reads as the array it is.

**The reader uses the promise.** A general list reader walks a repetition and a definition level for every element to find where each row starts and which values are missing. Here every row is the same width and no element is missing, so the levels are only needed to find null rows. Each row's values are one contiguous run of `n × 2` bytes, and we copy it whole.

**A file that breaks the promise is refused.** The spec lets us trust the writer. We still won't guess at a file whose shape is wrong:

```
FINITE_VECTOR(3): row 1 holds 2 elements
```

**Schema changes carry it.** `DROP COLUMN` and `RENAME COLUMN` copy a file's pages untouched under a new footer instead of decoding and re-encoding them, and appending row groups joins files the same way. Both now carry a vector column, and an append refuses to join files that disagree on the dimension.

## What it bought

100,000 unit vectors of 384 dimensions, held in memory, read with Rugo, median of five runs on an Apple M5 Pro:

<figure class="doc-figure"><svg viewBox="0 0 680 216" width="100%" role="img" aria-labelledby="fv-size-title fv-size-desc" style="font-family: var(--font-body);"><title id="fv-size-title">File size of 100,000 embeddings of 384 dimensions, by Parquet layout</title><desc id="fv-size-desc">Uncompressed: FINITE_VECTOR of FLOAT16 77.3 MB, list of FLOAT 154.1 MB, list of DOUBLE 307.7 MB. With zstd: FINITE_VECTOR of FLOAT16 70.6 MB, list of FLOAT 99.2 MB, list of DOUBLE 98.2 MB.</desc><style>.fvx-ours{fill:#008d82}.fvx-f32{fill:#fe7701;fill-opacity:.55}.fvx-f64{fill:#fe7701}:root[data-theme="dark"] .fvx-ours{fill:#2aa9a6}:root[data-theme="dark"] .fvx-f32{fill:#e0731a}:root[data-theme="dark"] .fvx-f64{fill:#e0731a}.fvx-label{fill:var(--text-deep);font-size:12.5px;font-family:var(--font-body)}.fvx-value{fill:var(--text-deep);font-size:12.5px;font-weight:600;font-family:var(--font-body)}.fvx-note{fill:var(--muted);font-size:11.5px;font-family:var(--font-body)}.fvx-axis{stroke:var(--border-2);stroke-width:1}</style><rect x="190" y="8" width="12" height="12" rx="2" class="fvx-ours"/><text x="208" y="18" class="fvx-label">FINITE_VECTOR of FLOAT16</text><rect x="386" y="8" width="12" height="12" rx="2" class="fvx-f32"/><text x="404" y="18" class="fvx-label">list of FLOAT</text><rect x="506" y="8" width="12" height="12" rx="2" class="fvx-f64"/><text x="524" y="18" class="fvx-label">list of DOUBLE</text><line x1="190" y1="34" x2="190" y2="210" class="fvx-axis"/><path d="M190.0,40.0 h98.0 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-98.0 z" class="fvx-ours"><title>Uncompressed, FINITE_VECTOR of FLOAT16: 77.3 MB</title></path><text x="300.0" y="54.5" class="fvx-value">77.3 MB</text><path d="M190.0,64.0 h199.3 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-199.3 z" class="fvx-f32"><title>Uncompressed, list of FLOAT: 154.1 MB</title></path><text x="401.3" y="78.5" class="fvx-value">154.1 MB</text><path d="M190.0,88.0 h402.0 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-402.0 z" class="fvx-f64"><title>Uncompressed, list of DOUBLE: 307.7 MB</title></path><text x="604.0" y="102.5" class="fvx-value">307.7 MB</text><text x="180" y="78.5" text-anchor="end" class="fvx-label">Uncompressed</text><path d="M190.0,134.0 h89.2 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-89.2 z" class="fvx-ours"><title>zstd, FINITE_VECTOR of FLOAT16: 70.6 MB</title></path><text x="291.2" y="148.5" class="fvx-value">70.6 MB</text><path d="M190.0,158.0 h126.9 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-126.9 z" class="fvx-f32"><title>zstd, list of FLOAT: 99.2 MB</title></path><text x="328.9" y="172.5" class="fvx-value">99.2 MB</text><path d="M190.0,182.0 h125.6 a4.0,4.0 0 0 1 4.0,4.0 v12.0 a4.0,4.0 0 0 1 -4.0,4.0 h-125.6 z" class="fvx-f64"><title>zstd, list of DOUBLE: 98.2 MB</title></path><text x="327.6" y="196.5" class="fvx-value">98.2 MB</text><text x="180" y="172.5" text-anchor="end" class="fvx-label">zstd</text></svg><figcaption>100,000 vectors of 384 dimensions, the same values in each layout. Smaller is better.</figcaption></figure>

| layout | zstd | uncompressed | read (zstd) | read (uncompressed) |
|---|---|---|---|---|
| `FINITE_VECTOR(384)` of `FLOAT16` | **70.6 MB** | 77.3 MB | **70 ms** | 40 ms |
| list of `FLOAT` | 99.2 MB | 154.1 MB | 1,549 ms | 1,427 ms |
| list of `DOUBLE` (what we wrote before) | 98.2 MB | 307.7 MB | 1,867 ms | 1,515 ms |

Three caveats, because the last column flatters us:

* **The vectors are random.** Random numbers barely compress, so real embeddings may do better than 70.6 MB. The uncompressed figures are the ones to trust.
* **The list files were written by PyArrow** from the same values. Our own list-of-doubles writer path no longer exists.
* **Most of the read gap is our list reader, not the format.** PyArrow reads the compressed list of doubles in 456 ms. Rugo's general nested path takes 1,867 ms. So the type is worth roughly 6× against a good list reader, and the rest is us no longer going through a slow path of our own.

The storage number is the clean one. 384 half-floats are 768 bytes. The file costs 773 bytes a row, so the levels the spec still requires add about 5 bytes a row.

## The cost: who can read it

We write the annotation always. There's no option to write a plain list instead. Here is what that costs today, checked against the file from the table above:

| reader | result |
|---|---|
| DuckDB 2.0.0 | reads it as `FLOAT[]`, through the `LIST` fallback |
| PyArrow 25.0.1 | refuses the file: `Logical type Undefined cannot be applied to group node` |
| Polars 1.44.2 | refuses the file: `LogicalType union has no variant set` |

The fallback the spec designed works when a reader ignores a logical type it doesn't know. It fails when a reader treats an unknown one as a broken file. Support is on its way: the Parquet change came with proof-of-concept implementations for [Arrow C++ and PyArrow](https://github.com/apache/arrow/pull/55348) and for [parquet-java](https://github.com/apache/parquet-java/pull/3876).

We could have written a plain list until everyone caught up. We didn't, for two reasons. A plain list throws away the dimension and the promise, which is what we came for. And a file that means one thing to us and another to the standard is a problem we'd be creating for later.

There is a real risk in this. [Iceberg's vector type](https://github.com/apache/iceberg/issues/18297) is still open. Its [draft for the v4 spec](https://github.com/apache/iceberg/pull/18416) builds on `FINITE_VECTOR`, but a draft can change. We've accepted that.

## What's next

The format is the first stage. The engine work that sits on it is landing now: an embedding index that fills a vector column as data is written, and [`MATCH`](/docs/reference/sql/functions/match) and cosine ranking that read stored vectors instead of embedding every row. That gets its own post, with its own measurements, once it has been measured in production.

## Engineering takeaways

* **A type can be a promise and nothing else.** `FINITE_VECTOR` changes no bytes on disk. What it changes is what a reader may assume, and that's where the speed comes from.
* **Enforce on write, trust on read, refuse what's malformed.** The writer rejects a NaN. The reader skips the per-element checks. Neither guesses.
* **NULL is not zero.** A missing embedding should be missing, not a vector that matches nothing convincingly.
* **Say where your speedup comes from.** Some of our 27× is the format. More of it is leaving a slow path of our own.
* **Following a standard early has a price.** Ours is two popular readers that can't open the files yet. We'd rather pay that than maintain a private dialect.

— Justin
