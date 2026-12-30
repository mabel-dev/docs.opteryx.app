---
title: We Keep Running Out of Data
description: 8 million rows used to be enough to stress test our query engine. Now it takes 14.5 billion. What each jump in size broke, and what the latest one taught us.
date: 2026-12-30
author: Justin Joyce
role: Opteryx Engineering
tags:
  - performance
  - testing
  - compaction
  - clustering
  - pruning
  - parquet
---

# We Keep Running Out of Data

## TL;DR

* We remember when 8 million rows was enough to stress test [Opteryx](https://opteryx.app). Then it was 100 million, then 2 billion. Now it's **14,478,589,193**.
* That's a 10% sample of 30 days of PyPI downloads: 54 GB compressed, about 5 TB when it isn't. That's too much to keep on a dev laptop next to the code and all the other datasets.
* Every jump broke something the last size couldn't. At 14 billion rows it was mostly the metadata: one query on a sister table took 69 seconds and spent 0.64 of them running.
* Finding one second of downloads in all 14 billion rows takes **half a second**. Finding one project takes **5 to 11**. The first is a best case, and the difference is how the table is sorted.

## Every size stops being enough

A stress test is only useful while it hurts. You make the engine faster, the test gets comfortable, and one day it passes without telling you anything. Then you need more rows.

**8 million rows** was a pile of downloaded tweets, and we built the engine on it from day one. The largest table in our original use case had about 5 million rows, so 8 million covered that with a little room to grow.

**100 million rows** is [ClickBench](https://benchmark.clickhouse.com/), and it made us look at IO. Cold queries at that size once took [five minutes](/blog/2026-03-12-rewriting-io-stack), because the engine kept stopping to wait for data. We still run ClickBench all the time. But on 22 November 2026 all 43 of its queries [took 21.6 seconds between them](/blog/2026-11-22-iceberg-clickbench), and a lot of problems can hide in half a second.

**2 billion rows** was a smaller PyPI table, and it made us look at memory. On 1 November 2026, compacting it ran a 16 GB worker out of memory. A pass over 24 million rows needed 14 GB, because the sort held everything at once. Sorts now spill to disk, and the same pass peaks at a little over 4 GB.

**14 billion rows** is where this post starts.

## Getting 14 billion rows

PyPI publishes a record of every package download as a public BigQuery dataset. We took 30 days, 3 October to 1 November 2026, sampled at 10%. Each row is one download: when it happened, the project and file, the country, and what the client said about itself.

| | |
| --- | --- |
| Rows | 14,478,589,193 |
| Columns | 19 |
| Projects | 857,293 |
| Files exported from BigQuery | 21,531 |
| Cost to export 29 of the 30 days | about $15 (2.71 TB billed) |

We first guessed the sample would hold 21.7 billion rows. Then we exported a Saturday, scaled it up, and guessed 10 billion. Both were wrong. Weekends are quiet on PyPI.

Download logs compress absurdly well. The whole table is 54 GB of Parquet, under 4 bytes a row for 19 columns. Unpacked it's about 5 TB, which is where dev laptops drop out: they have code and plenty of other datasets on them too.

## Loading it

The data went in as 122 separate commits, through the same upload API anyone can use. It took from the morning of 3 November to the early hours of 5 November.

**The bytes weren't the slow part.** About 1 MB on the wire opens up to about 120 MB in memory. The server decodes and checks every part, at about 1.6 seconds each. Sent one at a time, that's 0.68 MB a second. Copying the same files straight to object storage ran at 40.6 MB a second. Sending parts in parallel helped: on another dataset, eight at once took a write from 130 seconds to 49.

**Compaction and loading got in each other's way.** A compaction replaced 110 files with one while a load was committing, and the commit was refused. Refusing was safe, but it wasn't necessary: compaction changes how rows are stored, never which rows there are. An append can now go ahead if everything that landed in between was another append or left the data unchanged.

When it finished, `COUNT(*)` matched the loader's own tally exactly.

## Too many files

A table loaded in small commits is a table made of small files, and every file costs a query something before it reads a single row. This is the query we kept coming back to:

~~~sql
SELECT COUNT(*), project
  FROM opteryx.test.pypi_large
 GROUP BY ALL
~~~

| 2026 | The table | First run | Best repeat |
| --- | --- | ---: | ---: |
| 3 November | about a fifth loaded, small files | 445 s | |
| 5 November | complete, compacted | 232 s | 27 s |
| 28 December | complete, compacted | 32 s | 22 s |

On 3 November it spent 445 seconds to read 87 MB. That isn't a slow scan, it's a lot of waiting. By the next day the table was in 17,998 files, and grouping by project made 56,000 requests to object storage and spent about 300 seconds reading file footers.

Two days after that first run there was five times the data, and it took half the time.

The drop from 232 seconds to 32 is a different story, because the table was already compacted by then. Both runs used 4 cores, made about 55,690 requests and read 1.9 GB. With the data already on the worker, the November query took 27 seconds, so about 200 of its 232 went on getting data from storage. In December the gap between the first run and the best repeat was about 10. Storage isn't that steady, either: another first run, on 26 December, took 74 seconds.

We logged how much we asked storage for, but not how long each request waited, so we can't say why it was so slow that night. What we can say is that 55,690 requests is a lot of chances to wait.

## Compacting it

Compaction merges small files into big ones. For this table we ran much heavier passes than the routine ones, on a worker with 4 vCPUs and 16 GB of memory. The first of those took 842 files down to 7 in 123 seconds. After that, each pass sorted as much as its disk budget allowed:

| Disk budget per pass | Time | Files replaced | Files written |
| --- | ---: | ---: | ---: |
| 25 GB | about 115 s | about 169 | 7 |
| 75 GB | 354 s | 499 | 19 |

Three times the disk replaced three times the files in three times the time. A bigger budget helps, but mostly by spending less time in the gaps between passes.

It adds up. By 29 December the table had been through 523 compaction passes, heavy and routine, which wrote 116 GB between them. That's more than twice the size of the table.

### When compaction runs and nothing improves

We loaded a second table at the same time: one [Common Crawl](https://commoncrawl.org/) index, 2,169,426,757 rows. Its compaction reported success 20 times in a row. Each time it read 6 files, sorted them, and wrote 6 files back.

Every batch we'd loaded covered almost the whole range of the sort key. So all 433 files overlapped, in a chain far bigger than one pass could sort. Each pass took the six smallest files, which were already full size, and produced six more full-size files that overlapped just as much. The next pass picked the same six.

It wasn't broken, exactly. It was very busy. Now, if a pass would write back as many files as it read, it says there's nothing to do and explains why.

A small table can't show you this. It fits in one pass.

The PyPI table got off more lightly. It's sorted by timestamp and each batch we loaded came from a single day, so batches from different days didn't overlap. Even so, once it had settled we ran 20 more passes, and every one of them replaced two files and called it work.

## Sorting decides what you can skip

A cluster key tells compaction what order to sort by. Ours is the timestamp:

~~~sql
ALTER TABLE opteryx.test.pypi_large
CLUSTER BY (timestamp);
~~~

This doesn't move any data. It tells later compactions how to arrange it.

Opteryx records the smallest and largest value of each column, for each file and for each row group inside it. If you ask for one second and a row group's range doesn't include it, those rows are never read. That works when the table is sorted by the column you're filtering on. When it isn't, most row groups contain a bit of everything.

Here are both, run within two minutes of each other on 30 December, on the same production worker with 4 vCPUs. One filters on the column the table is sorted by:

~~~sql
SELECT *
  FROM opteryx.test.pypi_large
 WHERE timestamp = '2026-10-27 01:06:00+00:00'::timestamp[ms]
~~~

The other filters on a column it isn't:

~~~sql
SELECT *
  FROM opteryx.test.pypi_large
 WHERE project = 'mabel'
~~~

| Filter | Rows found | First run | Read from storage | Best repeat | Read from storage |
| --- | ---: | ---: | ---: | ---: | ---: |
| One second | 4,997 | **0.64 s** | 23 MB | **0.50 s** | none |
| One project | 947 | 11.25 s | 1.1 GB | 5.5 s | 591 MB |

These are times on the worker, including writing the results out. Of the 0.50 seconds, planning and running the query took 0.32.

**The first query is contrived.** We picked it to show what's possible, and everything is in its favour: an exact match on the column the table is sorted by, a tiny slice of the data, and on the repeat, everything it needed already cached. Even its first run had a head start: the project searches had just run on the same worker, and nearly half of its cache lookups were hits. It did search 14 billion rows, in the sense that it proved it could ignore nearly all of them.

The second is closer to real life. It finds fewer rows and takes 11 to 17 times as long, because the table isn't sorted by project, so almost any row group might hold some. Searching for a project that doesn't exist takes about as long, 5.4 seconds to return nothing.

### Sorted the other way

If we mostly searched by project, we'd sort by project. We have a table like that: the 2 billion row one from earlier is also PyPI downloads, clustered by `project`. It has about a seventh of the rows, so this isn't a race, but the shape is clear.

We ran the count by project on both on 26 December 2026, a few minutes apart:

| | Sorted by timestamp | Sorted by project |
| --- | ---: | ---: |
| Rows | 14.5 billion | 2.2 billion |
| First run | 74 s | 15 s |
| Best repeat | 19 s | 1.4 s |
| Read from storage, first run | 1.9 GB | 9 MB |

There are 6.7 times the rows, and 210 times the bytes. When a column is sorted, the same project name sits next to itself millions of times and packs down to almost nothing. So sorting doesn't only help you skip data, it makes the sorted column cheaper to read when you can't.

Searching for one project gains as well. On 5 November 2026, finding every download of `opteryx` in the project-sorted table took 1.2 seconds, and 0.52 when repeated.

A table can only be sorted one way first, so the right key is the one your most common filter uses.

## The footers

This is the part we didn't expect. We ran this on the Common Crawl table:

~~~sql
SELECT COUNT(*)
  FROM opteryx.test.common_crawl_one_crawl
 WHERE url_host_2nd_last_part = 'opteryx'
~~~

It took 69.1 seconds. Running the query took 0.64 of them.

Every Parquet file ends with a footer that says where everything is. We read all 429 to decide what to skip, which is right. But they didn't all fit in the cache we'd given them, so by the time we came back to the first one it had been thrown out. We fetched them again, one at a time. Then we did that a second time.

We now hand the footers from one step to the next instead of trusting the cache to still have them. From a laptop at home, the same query went from 722 seconds to 21.5.

The PyPI table showed the same cost in a different form. On 3 December we asked it for one project:

~~~sql
SELECT *
  FROM opteryx.test.pypi_large
 WHERE project = 'rugo'
~~~

That took about 5 seconds with warm caches, and 3.7 of those were preparation. With room to keep every parsed footer in memory, it took 2.1.

## What's next to break

We don't know, which is the point of having the table. The next size up is easy to find: this is a 10% sample.

## Engineering takeaways

* **When a test stops hurting, make it bigger.** Every size we've used was enough until it wasn't.
* **Sort by what you filter on.** It was the difference between half a second and 5.5.
* **Metadata is data too.** With enough files, reading about the data takes longer than reading the data.
* **Check that compaction is getting somewhere.** "6 files written, 6 retired" is a success message and a warning.
* **Load in the order you'll sort by, if you can.** Batches that each span the whole key range overlap each other, and undoing that costs more than avoiding it.
* **Count the rows at the end.** It's one query, and it's the only one that proves the load worked.

— Justin
