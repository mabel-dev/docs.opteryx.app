---
title: Our Coding Agent's Memory Now Lives in Opteryx
description: The coding agent that assists with Opteryx development had built up a thousand memory files on one laptop. We made them searchable through OData $search, the agent now gets the right memory at the right moment, on any machine.
date: 2026-12-04
author: Justin Joyce
role: Opteryx Engineering
tags:
  - engineering
  - odata
  - search
  - ai-agents
---

# Our Coding Agent's Memory Now Lives in Opteryx

## TL;DR

* [Opteryx](https://opteryx.app) makes use of a coding agent to assist with development. Over six months the agent wrote down about a thousand memories: rulings, traps, benchmark results, mistakes it must not repeat. They lived as Markdown files on one laptop.
* They now live in Opteryx as **tarchia**, a set of tables with one row for every version of every memory. Nothing is ever updated in place.
* The agent finds memories through **[OData `$search`](/docs/guides/querying-via-odata)**. That's new this week: a table owner declares one text column with [`ALTER TABLE ... SET TBLPROPERTIES ('search_column' = ...)`](/docs/reference/sql/statements/alter-table), and `$search` matches against it by embedding similarity, best match first.
* **What it gives us:** each prompt gets the five most relevant memories automatically. Memory follows the work to any machine. Every belief has a history. And we can now *see* memory going stale: 2,106 references in 505 of 966 memories point at code that no longer exists.
* Two things broke on day one. A hook limit silently cut the context, and a materialized view skipped a refresh. Both are below.

## A thousand files on one laptop

The agent keeps memory the simple way: one Markdown file per fact, plus an index file that's loaded into every session. It works well for a few dozen facts. By December we had 1,002.

The index was the bottleneck. Everything the agent should *always* know had to fit in it, and it's truncated past about 24 KB. We pruned it by hand over and over, moving sections into second-tier index files. In September a scripted edit went wrong and replaced the whole index with a single line. About ninety hand-written lines were lost for good. That was when the agent learned its most important rule about memory: back up, assert, and diff before touching the index.

Size wasn't the worst of it, though. Relevance was. A memory only helps if the agent reads it at the moment it matters, and with a thousand files that comes down to luck, or to the agent remembering that it should look.

And the setup was in the wrong place. The memories are about the code. The code is on GitHub. The query engine is a hosted service. So why were the memories on a laptop?

## Memory as tables

tarchia puts each memory in a set of Opteryx tables, `tarchia.<scope>.<table>`:

| table | what it holds |
|---|---|
| `facts` | one row per *version* of a memory: name, description, kind, body, and flags for trap, important, open, fixed. A removed memory gets a tombstone row. |
| `anchors` | every path, filename and symbol a memory names, pulled out of its backticked spans |
| `links` | memory-to-memory references |
| `files`, `symbols`, `tokens` | an index of the source code on `main`, rebuilt by a GitHub Actions workflow on every push |

`facts` is append-only, so history comes for free. Every edit is a new row with a timestamp. Nothing is lost, and "what did the agent believe on the 3rd of November?" is one `WHERE` clause away. It's the same idea as Opteryx's [time travel](/blog/2026-10-21-time-travel), applied to an agent's beliefs.

The current version of each memory is a [materialized view](/docs/reference/sql/statements/create-materialized-view):

```sql
CREATE MATERIALIZED VIEW tarchia.opteryx_core.current_facts AS
SELECT v.* FROM tarchia.opteryx_core.facts AS v
INNER JOIN (
    SELECT id AS lid, MAX(version_at) AS lv
    FROM tarchia.opteryx_core.facts GROUP BY id
) AS latest ON v.id = latest.lid AND v.version_at = latest.lv
WHERE v.deleted IS FALSE;
```

## `$search`, a feature we needed ourselves

Opteryx already had [`MATCH (column) AGAINST ('text')`](/docs/reference/sql/functions/match), which embeds both sides and keeps rows whose [cosine similarity](/docs/reference/sql/functions/cosine_similarity) reaches the session's `match_threshold`. What it lacked was a way to reach that over HTTP without writing SQL.

OData has a query option for exactly this: [`$search`](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionsearch). We added it to our [OData service](/docs/guides/querying-via-odata), with one rule: **the table's owner decides which column is searched.** A search box that guessed would pick the wrong column sooner or later, and say nothing about it. So searchability is declared:

```sql
ALTER TABLE tarchia.opteryx_core.current_facts
SET TBLPROPERTIES ('search_column' = 'body');
```

The binder checks that the column exists and is text, and stores its canonical spelling. `search_column` is the only property `SET TBLPROPERTIES` accepts, and it's also the only change a materialized view allows after it's created. It changes how the view is served, not which rows are in it, so a refresh has nothing to throw away.

After that, any OData client can ask:

```
GET /api/v4/tarchia/opteryx_core/current_facts
    ?$search=read parquet files with pyarrow
    &$filter=archived eq false
    &$top=5
```

Unless you ask for a different order, results come back most similar first. `$metadata` shows each entity set's `Capabilities.SearchRestrictions`, so a client can tell searchable sets from the rest. `$search` on a table with no search column is a 400 error that names the `ALTER` statement to fix it. `/$count` honours `$search` as well.

`AND`, `OR` and `NOT` are refused, because similarity to a whole piece of text has no Boolean algebra to offer. A client that sends them gets a 400 error, not a result that quietly ignores them.

## Wiring it into the agent

The agent's harness has hooks: commands that run at points in a session and can hand text to the model. tarchia uses two of them.

* **Session start** loads the index, which is now just another memory, `MEMORY`. It holds the standing rules on how to engineer and how to work, about 9 KB. That takes 0.4 seconds.
* **Every prompt** over 25 characters goes to `$search`. The five closest memories come back with their text inline, ranked. That takes about 1.2 seconds. Asking "how should I read parquet files in a test, pyarrow?" brings back the ruling to read Parquet with [rugo](https://rugo.dev), never PyArrow, as the first hit. Before, the agent had to remember to go and look for it.

Writes go the other way, through three commands: `remember`, `forget` and `show`. `remember` takes a memory's text, adds a version only if something changed, and rebuilds anchors and links. The index is itself a memory, so its <svg viewBox="0 0 256 256" width="1em" height="1em" fill="currentColor" role="img" aria-label="no entry" style="display: inline-block; vertical-align: -0.125em;"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.56,87.56,0,0,1-20.41,56.28L71.72,60.4A88,88,0,0,1,216,128ZM40,128A87.56,87.56,0,0,1,60.41,71.72L184.28,195.6A88,88,0,0,1,40,128Z"/></svg> and <svg viewBox="0 0 256 256" width="1em" height="1em" fill="currentColor" role="img" aria-label="star" style="display: inline-block; vertical-align: -0.125em;"><path d="M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z"/></svg> markers still set the trap and important flags on the memories it links.

The source-code index doesn't come from the laptop at all. A GitHub Actions workflow rebuilds it from `main` on every push and signs in to Opteryx with GitHub's OIDC token, so there's no stored secret to leak.

Not everything moved. Some memories are about one machine: this Mac slows down by 1.5x on battery, a stuck Finder process can eat four cores, and which lab boxes are reachable on the LAN. Those stay local, with a small local index. Everything about the architecture and the system went to tarchia. The old files are zipped and labelled superseded, so no other agent session picks them up by accident.

## What this gives us

**The right memory at the right moment.** Before, a memory helped only if the agent thought to look for it. Now every prompt is a search, and the closest rulings and traps arrive with the question. The mistakes we wrote down so they wouldn't happen again are now in front of the agent when they're about to.

**A smaller standing context.** The always-loaded index went from 16.7 KB to 9 KB. Everything else is a search away instead of competing for space in every session. Adding a memory no longer means deciding what to push out of the index.

**Memory that isn't tied to a laptop.** Any session on any machine sees the same memory, and so does CI. A new machine starts with everything the agent has learned. Losing the laptop no longer means losing the memory.

**A history of every belief.** Rulings change. With append-only versions we can see what a memory said before it was corrected, and when it changed. Nothing is overwritten and nothing is lost to a bad edit. The September accident can't happen again.

**Memory rot you can see.** Because memories and code are both tables, a join shows which memories refer to code that's gone. Against today's `main`, 2,106 references in 505 of 966 memories don't resolve: renamed functions, moved files, deleted modules. A file of notes can't tell you that. A table can, so stale memories get fixed instead of followed.

**It's SQL and OData all the way down.** "Every open trap, newest first" is one query. A spreadsheet or BI tool can browse the agent's memory over OData without any custom code. Nothing here needed a vector database, a search service or a new storage system. It's tables, a materialized view, one `ALTER`, and `$search`.

**Your text can work the same way.** Knowledge bases, incident notes and support tickets are text tables too. Declare a `search_column` and any OData client can search them by meaning, with the table owner in control of what's searchable.

**And it made Opteryx better.** Being our own first user found the gaps: `$search` itself, `SET TBLPROPERTIES` on materialized views, the `/$count` endpoint, a refresh floor that hid writes, and a search path that embeds every row twice. Each one is fixed or now has a measurement.

## What broke on day one

**A hook output limit.** The first version of recall returned five memories at up to 4,000 characters each. On one prompt that came to 10.6 KB. The harness saved the output to a file and gave the model a 2 KB preview, so the agent saw one memory, half of it. The original index was 16 KB and would have had the same problem at session start. We cut each recalled memory to 1,400 characters, leaving the rest one `show` away, and split the index until it fit. The lesson: measure what reaches the model, not what you sent.

**A materialized view that skipped a refresh.** The second memory written straight into tarchia never showed up in search. The row was in `facts`, but `current_facts` didn't have it. The view's refresh trigger fired at most once every 120 seconds, and our write landed 18 seconds after the one before. The view was stale, not wrong. The source table had the row, and a manual refresh put it right. We've removed the floor, because tarchia's writes come in bursts.

There was also a calibration surprise. Our built-in embedder is lexical and fast. Related text scores 0.2 to 0.45 on it, under the engine's default `match_threshold` of 0.5, so `$search` with the defaults found nothing. We kept the default and made the threshold a per-request option instead: `match_threshold=0.2` on the URL.

## What's left

* **Embed once, not twice.** `$search` adds about 0.58 seconds, and we measured where it goes: two embedding passes of about 0.29 seconds each, one in the filter and one in the ranking sort. Sorting first and filtering the top rows would halve it with the same results.
* **A better embedder for memory.** Lexical similarity finds "pyarrow" when you say "pyarrow". It's weaker at finding a ruling phrased differently from the question.
* **Fix the rot the join found.** 505 memories name code that has moved. Now we know which ones.
* **Watch it in real sessions.** Day one proves the plumbing works. The proof that matters is the agent repeating fewer mistakes it has already written down.

## Engineering takeaways

* **Put memory where the work is.** The code is on GitHub and the engine is hosted, so the memory belongs there too, not on one laptop.
* **Append-only beats edit-in-place for anything you'll want to audit.** History cost us one column.
* **Make searchability a declaration, not a guess.** One `ALTER` statement, and an error that names it when it's missing.
* **Measure at the consumer.** We sent 10.6 KB, and the model got 2.
* **A view can be stale without being wrong.** Check the source table before you call data lost.
* **Be your own first user.** A week of using `$search` for real found more than any test plan would have.

We built a query engine and then gave it a memory to look after. It was a good way to find out what the engine was missing.

— Justin
