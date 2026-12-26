---
title: Stop Recounting Yesterday
description: A security summary on our platform was rebuilt from scratch about 300 times a day, to update numbers that had mostly stopped changing. We replaced the rebuild with a merge over the last few days. Compute for that job fell by 90%, and it went from writing a new version on every run to writing one on about one run in six.
date: 2026-12-26
author: Justin Joyce
role: Opteryx Engineering
tags:
  - platform
  - performance
  - materialized-views
  - operations
---

# Stop Recounting Yesterday

## TL;DR

* Opteryx runs its own operations on Opteryx. Our logs land in tables every five minutes, and summary tables refresh when they do.
* Five of those summaries were [materialized views](/docs/reference/sql/statements/create-materialized-view), rebuilt in full about 300 times a day each. Between them they used **28% of all the worker time on our platform**, mostly recounting days that were already over.
* We converted the most expensive one to a `MERGE` over today and the two days before it. Over the same nine hours, its compute fell from **751 seconds to 76**, and the data it scanned from **713 GB to 92 GB**.
* It also stopped writing when nothing had changed. 108 runs made **18 commits**.
* Fewer commits matter because every version has to be cleaned up later. Our daily clean-up job had been running past its 30-minute limit, and we were wrong about why.
* We then converted the other four. Their early runs use a bit under half the compute they did.

## Where the time was going

Our services write logs, and a set of tasks loads them into tables every five minutes. Each load is a commit, and each commit fires whatever depends on that table. That's how [tasks and triggers](/docs/guides/tasks-and-triggers) are meant to work, and it keeps our dashboards a few minutes behind real life.

We looked at 24 hours of our own query history to see what that costs. The platform ran 5,840 statements, using 14,386 seconds of worker time. Five of the summaries fed by those logs stood out:

| Summary | Refreshes a day | Worker time |
|---|---|---|
| Security detections by day | 305 | 1,962s |
| Usage by workspace | 287 | 708s |
| Metered charges | 287 | 676s |
| Storage charges | 287 | 379s |
| Usage by actor | 287 | 278s |
| **Total** | **1,453** | **4,003s** |

That's 28% of the platform's worker time, spent on five small tables.

No single refresh was slow. The worst took about six seconds. The trouble was what each one did with them. A materialized view is defined by a query, and refreshing it runs the whole query again. The detections summary, which feeds the [security fieldnote](/blog/2026-12-10-security-fieldnote), holds one row per day for each kind of event. Every five minutes it went back to the logs and recounted every day it covered, then replaced the table with one that was the same apart from today.

Last Tuesday isn't going to have any more failed sign-ins. We were checking 300 times a day.

## Count only what can change

The replacement is an ordinary table, and a task that [merges](/docs/reference/sql/statements/merge) recent days into it. This is a shortened version, with one kind of event instead of seven:

```sql
MERGE INTO opteryx.security.detections_daily AS t
USING (
    SELECT CAST(event_timestamp AS DATE) AS event_date,
           'failed_sign_in' AS detection,
           COUNT(*) AS events,
           COUNT_DISTINCT(subject) AS actors
      FROM opteryx.ops.auth_events
     WHERE event = 'auth.sign_in_failed'
       AND event_timestamp >= TRUNC(NOW(), 'DAY') - INTERVAL '2' DAY
     GROUP BY CAST(event_timestamp AS DATE)
) AS s
   ON t.event_date = s.event_date AND t.detection = s.detection
 WHEN MATCHED AND (t.events IS DISTINCT FROM s.events
                OR t.actors IS DISTINCT FROM s.actors)
      THEN UPDATE SET events = s.events, actors = s.actors
 WHEN NOT MATCHED
      THEN INSERT (event_date, detection, events, actors)
           VALUES (s.event_date, s.detection, s.events, s.actors);
```

Three details do most of the work.

**The window starts at midnight.** `NOW() - INTERVAL '2' DAY` looks equivalent, but at 3pm it starts at 3pm. The merge would then replace a full day's count with the count since 3pm, and the number would be wrong without anything failing. A day has to be recounted whole or not at all.

**It goes back two days, not zero.** Log rows arrive late. We've seen them land more than a day after the event. Recounting today alone would be cheaper, and would quietly miss them.

**It only updates rows that differ.** Without the `IS DISTINCT FROM` condition, every run would rewrite the same numbers and commit a new version of the table. With it, a run that finds nothing new writes nothing.

We didn't try to add new events to a running total. That would be cheaper still, but the summary counts distinct actors, and you can't add two distinct counts together. Recounting a short window gives the same answer as a rebuild, and running it twice does no harm.

## What changed

We compared the nine hours from 01:00 to 10:00 UTC on the day before and the day after:

| | Before (25 Dec) | After (26 Dec) | Change |
|---|---|---|---|
| Runs | 116 | 108 | |
| Compute, total | 751s | 76s | -90% |
| Compute, median run | 6.4s | 0.6s | -90% |
| Data scanned | 713 GB | 92 GB | -87% |

"Data scanned" is the uncompressed size of what the query read.

It could have been a quiet day, so we checked five jobs we hadn't touched, over the same hours. Four came within 12% of the day before, and the fifth used 17% less. None did anything like this.

The commits changed as much as the compute. The old view wrote a new version each time it refreshed, about 300 a day. The new table took 18 merge commits from 108 runs, because the other 90 found nothing new.

We converted the four billing summaries next. They'd only been live for a quarter of an hour when we wrote this, so these come from two to four runs each, against about 30 runs of the old views that morning:

| Average per run, all four together | Before | After | Change |
|---|---|---|---|
| Compute | 7.2s | 3.2s | -55% |
| Data scanned | 19.8 GB | 2.4 GB | -88% |

They save less because they were cheaper to begin with, and a query has a fixed cost however little it reads. They also needed a second task. A rate card can be back-dated, or a workspace can move to another account, and either one changes days outside the window. So a daily task recounts everything, and a correction to an older day can take up to a day to show.

The first swap wasn't clean. The view had to be dropped before the new table could take its name, and dropping it meant deleting a couple of thousand old version records one at a time. The request timed out after five minutes. By then the refresh triggers were gone but the view wasn't, so the summary sat frozen for about eleven minutes until a second attempt finished. We've since changed the drop to delete those records in batches, and the four billing views, with about as many versions each, took around 20 seconds apiece.

## Every version has to be cleaned up

That timeout was a hint. Why did a table with a few hundred rows have thousands of old versions?

It turned out to be by design. Every commit makes a version, and we keep a record of each one for seven days after it expires, so it can be restored. At around 290 commits a day, that settles at a bit over 2,000 records per table. Nothing was broken, but it showed that a commit costs more than the query that makes it. Someone has to tidy up after it.

That someone is a job that runs once a day. It expires about 8,000 versions, and deletes the files nothing refers to any more. On four of the seven days from 19 to 25 December it ran past its 30-minute limit, so the scheduler started a second copy while the first was still going.

Our first guess was the version records, because the job updates 8,000 of them one at a time. The timestamps said otherwise:

| Step | Quiet day | Overrun day |
|---|---|---|
| Expiring versions | about 2 min | about 3 min |
| Deleting files | none | about 17 min |

The overrun figures include the second copy of the job, which did a small share of the work.

The deletes were the problem. There were 24,000 of them, sent one after another at about 40ms each.

The quiet days needed explaining too. A file is only deleted once it's been seen as unused twice, at least 24 hours apart. That rule protects us from deleting a file because of one bad reading. But a slow run reaches each file later in the morning, so the next day's faster run gets there after 23 hours and some minutes, decides it's too soon, and moves on. The work then piles up for the day after, which runs slowly again. One overrun was setting up the next.

We've changed the job to delete up to 100 files per request, and kept the two-sightings rule. That's released, but it hasn't had a heavy day yet, so we don't have a number for it.

## What's left

* **Some tables will still have thousands of versions.** Skipping empty commits helped here because detection counts often go an hour without changing. Usage changes every five minutes, so the billing tables save compute but still commit on every run so far. The only fix for those is to refresh less often.
* **A backlog of unused files.** Our busiest table creates files faster than the clean-up job is allowed to delete them. We'll raise that limit once we know the batched deletes behave.

## Engineering Lessons

1. **Look at the total, not the slowest query.** Nothing here would have shown up in a list of slow queries. Six seconds is fine. Six seconds 300 times a day, for the same answer, isn't.
2. **A full refresh is a good default until it isn't.** Materialized views are one statement and always right. We'd still start there. The time to move on is when most of what you recompute can't have changed.
3. **Recount a window rather than keeping a running total.** It handles late data and distinct counts, and running it twice gives the same answer.
4. **Don't commit when nothing changed.** One condition on the merge removed five out of six versions, and the clean-up behind them.
5. **Measure before fixing the obvious thing.** We were ready to batch the database writes. That would have saved a couple of minutes and left the job overrunning.
6. **Check something you didn't change.** A before-and-after comparison across two days is only worth something if the rest of the platform stood still.
7. **Dogfood your own services, to find the edges before a customer does.** Dropping a view with thousands of old versions timed out, and the clean-up job overran its limit. We hit both on our own tables, because we run our own operations on the same platform our customers use.

## Final Thought

None of this made a query faster. The engine was already quick enough that recounting everything looked free, and that's how it went unnoticed. The cheapest work is still the work you don't do.

— Justin
