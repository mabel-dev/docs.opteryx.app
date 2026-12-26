---
title: Embed on Write, Search by Reading
description: Opteryx's vector search now stores embeddings in the data file when rows are written, and only embeds the question at search time. We moved our agent's memory to a model 27 times larger to get better answers. It works well for a few facts at a time. For a whole table at once, we don't recommend it yet, and here's why.
date: 2026-12-19
author: Justin Joyce
role: Opteryx Engineering
tags:
  - embeddings
  - search
  - ai-agents
  - odata
  - engineering
---

# Embed on Write, Search by Reading

## TL;DR

* Two weeks ago our agent's memory, **tarchia**, [moved into Opteryx](/blog/2026-12-04-agent-memory-in-opteryx), and Parquet gained a [vector type we now write](/blog/2026-12-06-parquet-finite-vector). This post covers the piece that joins them: an **embedding index** that stores a vector beside each row of text when the row is written, so a search only has to embed the question.
* We swapped the model behind it. **all-MiniLM-L6-v2** (22M parameters, 384 dimensions) is out. **Qwen3-Embedding-0.6B** (600M parameters, 1,024 dimensions) is in. On tarchia's 124 test questions, top-5 recall went from **0.84 to 0.92**.
* The price is speed. On a CPU, Qwen3 is roughly **45× slower** than MiniLM. A 16-vCPU Arm machine embeds about **5 chunks of text a second**.
* So, honestly: **don't bulk-embed a large table with Opteryx today.** Rebuilding the biggest tarchia store took 35 minutes for 10,844 chunks. The GPU we planned for bulk rebuilds wasn't available anywhere we tried, so our [NVD dataset](https://opteryx.app/datasets/security/nvd_vulnerabilities.html) is still on the old model.
* What it *is* good for is what tarchia does all day: **a few new facts at a time.** Each write embeds only the text that's new. Unchanged rows keep their vectors.

## Where we left off

The [agent memory post](/blog/2026-12-04-agent-memory-in-opteryx) ended with a cost we didn't like. Every OData `$search` embedded every row's text on every request: about 0.29 seconds a pass over 987 rows, growing with the table. At 10,000 rows that's around 3 seconds. At 100,000 it's around 30.

That's the same failure that ended our first attempt at a vector index in October. Building and reading that index were too slow, and anything non-trivial timed out. We deleted it.

The [`FINITE_VECTOR` post](/blog/2026-12-06-parquet-finite-vector) gave us the storage half: a Parquet column that holds a fixed-width, half-precision vector and keeps its dimension through a write and a read. This post is the other half.

## Embed on write

The fix is to stop embedding at search time. An embedding index is declared on a text column:

```sql
CREATE EMBEDDING INDEX chunk_embedding
ON tarchia.opteryx_core.current_chunks (chunk);
```

After that, every write fills the vector column:

* **The vectors live in the data file**, as a `FINITE_VECTOR(1024)` column of `FLOAT16` beside the text they came from. There's no index file, no second object, and no separate build job. Reading them is one more column chunk in a scan Opteryx already does.
* **The column is invisible.** `SELECT *` leaves it out, but you can select it by name. That's the same pattern as MySQL's invisible columns.
* **A write embeds only text it hasn't seen.** Rows whose text didn't change carry their vectors forward from the previous file. For tarchia, where a refresh rewrites a view but only a handful of facts changed, this is the difference between seconds and half an hour.
* **A row with no text gets a NULL vector, never a vector of zeros.** A zero vector would score 0 against everything, which looks like a real answer.
* **Search reads, and embeds only the question.** [`MATCH (column) AGAINST ('text')`](/docs/reference/sql/functions/match) reads the stored vectors and compares them with the question's vector. It's still exact: every stored vector is scored. There's no approximation and no ANN index.
* **The index records which model built it.** Its identity includes a SHA-256 of the model's weights. Searching with a different model is an error, not a quietly wrong answer. There's no fallback to a weaker embedder.

## A bigger model

tarchia's stores are around a thousand facts each now, and we expect thousands more. A small gain in recall compounds over that many lookups.

MiniLM was a reasonable start, but it has limits. It reads at most 256 tokens of a text and ignores the rest, which is why tarchia splits each fact into chunks. It's also small: 22 million parameters.

We compared it with Qwen3-Embedding-0.6B on tarchia's own test questions. Each question has a known correct fact, and we count how often that fact is in the top five:

| top-5 recall | MiniLM | Qwen3-0.6B |
|---|---|---|
| answer near the start of a fact | 0.89 | 0.94 |
| answer deep in a long fact | 0.79 | 0.88 |
| question names a file or function | 0.82 | 0.93 |
| **all 124 questions** | **0.84** | **0.92** |

Two findings changed the design:

* **Qwen3 needs to know which side is the question.** It was trained with an instruction in front of each query: *"Given a web search query, retrieve relevant passages that answer the query"*. Without it, Qwen3 scored 0.85, about the same as MiniLM. So the engine now has two embedding entry points: one for documents (as written) and one for questions (instruction first). `MATCH` uses the question side.
* **Chunking still matters.** Qwen3 reads up to 512 tokens, so we tried one vector per whole fact. It scored worst of all, 0.79. The chunks stay.

### What it cost to make exactly the same numbers

The model is exported to ONNX at full precision (fp32) and run with ONNX Runtime, which the engine loads at runtime rather than linking. We checked the export against the reference Python library over 10,861 texts. The vectors matched exactly, to five decimal places of cosine similarity.

We tried two cheaper versions first, and rejected both:

* **8-bit integers** gave up 5 of the 8 points of recall we'd gained, scoring 0.87. It wasn't faster on our CPU either.
* **16-bit floats** aren't supported well enough by CPUs to rely on. On top of that, Arm and x86 would produce different vectors.

The tokenizer was a surprise. A tokenizer splits text into the numbered pieces the model reads. We wrote ours in C++ so it runs without Python, and we required it to produce exactly the same numbers as the reference library. It matched on all of tarchia's text first time, but differed on 604 of 20,000 random strings.

The cause was in the reference library, not in our code. It uses two versions of Unicode at once:

* When it decides what counts as a letter or a digit, it follows **Unicode 16**.
* When it normalises accents, it follows **Unicode 9.0**, from 2016. It leaves alone any combining mark added after that.

We now generate our tables the same way, and the result matches the reference on 220,000 random strings as well as all of tarchia's text. Real text rarely contains those newer marks. But "rarely" isn't "never", and a search that silently changes its tokens is wrong in a way nobody can see.

## Why we don't recommend bulk embedding yet

Here's the honest part. A 600-million-parameter model is slow on a CPU, and that's where Opteryx runs today.

Measured over 1,000 of tarchia's chunks (184 tokens on average) on three machines:

| machine | threads | chunks a second |
|---|---|---|
| Apple M5 Pro (dev laptop) | 4 | 10.4 |
| Intel i5-8500 (x86, AVX2) | 6 | 1.9 |
| GCP n4a-standard-16 (16 vCPU Arm, in production) | 16 | about 5 |

The Mac is fast because its matrix units most likely do the work, so it tells you little about servers. The x86 box is closer to the truth for most deployments. For comparison, MiniLM embedded 1,000 texts of 1 KB in 6 seconds on the Mac. Qwen3 took 270 seconds for the same texts, about 45× longer.

Our plan for bulk rebuilds was a spot NVIDIA L4 GPU for an hour or so at a time. That didn't work out:

* Our GCP project had a global GPU quota of zero, so the first attempts were refused outright.
* Over the next day we tried L4s in four US regions, spot and on-demand between them. Every zone that offers them was out of stock.

So we rebuilt tarchia on a 16-vCPU Arm machine instead. All 19 statements passed. The largest store, 10,844 chunks, took **35 minutes**, and all 16 views took about 40.

That's acceptable for a one-off migration of our own memory. It isn't a good answer for a customer table:

* At about 5 chunks a second, **100,000 rows is around five and a half hours**, assuming they're short.
* Our NVD dataset has an embedding index too, and it's still on MiniLM. It's waiting for a GPU.

**Our advice for now:** if you have a large table to embed in one go, don't do it through Opteryx yet. Embed small tables, or tables that grow a few rows at a time. We'll change this advice once bulk rebuilds have run on a GPU and we've measured them.

## Why it works for tarchia

tarchia's normal workload is nothing like a rebuild. The agent writes a fact, or corrects one, a few times an hour.

* An average fact in the main store is about 11 chunks. At the rate we measured on the 16-vCPU node, that's a couple of seconds of embedding. Our regular worker nodes have 4 vCPUs, and we haven't measured them yet.
* Unchanged facts keep their vectors, so writing one fact never re-embeds the other thousand.
* Search embeds only the question. That's about 0.02 seconds on the Mac and 0.1 seconds on the x86 box. The service that answers OData searches runs on Cloud Run, which we haven't measured yet.

That's the shape this feature suits today: a table that changes a little at a time, searched often. An agent's memory is exactly that.

## What broke, and what's still open

**Scores moved, so the cutoffs are wrong.** Qwen3 scores text on a different scale from MiniLM. A *document* "dog" scores 0.87 against "puppy"; a *question* "dog" scores 0.50 against the same document, and 0.15 against "spreadsheet". The cutoffs we tuned for MiniLM (0.35 in tarchia, 0.3 in OData) now drop some good matches. We're recalibrating them against the same 124 questions, and we'll re-measure recall on the live service before we call this done.

**A cancelled refresh empties an index.** One rebuild attempt was cancelled after it had already replaced the index on tarchia's biggest store. For a while, chunk search on that store returned nothing at all. Before, it had returned an error, which was at least honest. It's fixed by re-running the refresh. The lesson for us is that a migration needs to keep the old index until the new one is full.

**Arm and x86 don't produce identical bytes.** Our worker fleet is Arm and our OData service is x86. Their vectors for the same text differ by about one step of fp16 precision, with a cosine similarity of 0.9999999967 between them. That's well inside tolerance, but it means "byte-identical" holds on one machine, not across architectures.

**Every cold start hashes 2.4 GB.** The model identity includes a hash of the weights. That takes about 2 seconds on the Mac and 15 seconds on the x86 box, on every cold start of the OData service. We haven't measured it on Cloud Run yet.

Still to do:

* Run the bulk rebuild on a GPU, measure it, and move NVD across.
* Measure CPU speed on the Arm worker fleet and on Cloud Run.
* Finish recalibrating the cutoffs, and publish live recall and search latency.
* Remove MiniLM once nothing uses it.

## Engineering takeaways

* **Pay for embeddings once, on write.** Search should read vectors, not make them. The question is the only text that needs embedding at search time.
* **Carry forward what didn't change.** Incremental writes are what make a large model affordable.
* **A bigger model is a recall win and a throughput loss.** Measure both, on the machines you'll actually run, before choosing.
* **Match the reference exactly, including its quirks.** Our tokenizer was "right" by the Unicode standard and wrong against the library the model was trained with.
* **Scores aren't portable between models.** A new model means new cutoffs, measured, not carried over.
* **Say what doesn't work yet.** Bulk embedding is slow, and our GPU plan hasn't run. We'd rather tell you that than have you find out on a large table.

— Justin
