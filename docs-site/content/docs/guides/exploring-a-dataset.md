---
title: Exploring a Dataset - Facets, Filters and a Time Histogram in Studio
description: Explore is a Studio page that opens one table or view as a faceted explorer, with filters, a time histogram and an expandable row grid, so you can look around a dataset without writing SQL. What it shows, how filtering works, what it costs, and how to take a view back to SQL.
---

# Exploring a Dataset

**Explore** opens one table or view as a page you can filter by clicking. Each column worth filtering on becomes a facet with its top values and counts. A histogram shows when the rows happened, and the rows themselves sit in a grid underneath. Every click narrows the view, and none of it needs SQL.

Try it on the CISA list of exploited vulnerabilities: [`public.security.cisa_kev` in Explore](https://opteryx.app/studio/explore.html?dataset=public.security.cisa_kev).

Explore is for the questions you ask before you know which query to write: what's in this table, which values are common, when did the rows arrive, what does a typical row look like. When you have the question, **Open as SQL** turns the view into a query in the Studio editor.

## Opening a dataset

Any table or view you can read can be explored:

- In Studio's catalog, open the menu on a table or view and choose **Explore**.
- On a dataset's **Manage** page, use the **Explore** button in the header. It opens the version the page's own version picker shows.
- The pages under [opteryx.app/datasets](https://opteryx.app/datasets/) have an **Explore in Studio** link for each public dataset.
- Or open `https://opteryx.app/studio/explore.html?dataset=<workspace>.<collection>.<name>` directly.

Explore works on one dataset. A question that spans tables, such as exploited CVEs with their EPSS score, becomes a view first and is explored as that view.

## What the page shows

Explore reads the dataset's columns and statistics when it opens, and lays the page out from them. Nothing is configured per dataset.

<img src="/images/studio/explore.png" alt="Explore open on public.security.cisa_kev. The header shows the dataset name, a version picker on current, the snapshot time, an Up to date status, and Copy link, Download and Open as SQL buttons. Below it are a search box and time-window buttons with 90d selected. The Fields panel on the left lists required_action, vendor_project (Cisco 8, Microsoft 7, Linux 5), known_ransomware_campaign_use (Unknown 114, Known 2) and cwes, marked list, with checkboxes and counts. On the right, a daily histogram shows 116 rows in the last 90 days of data, and under it a grid of rows, newest first, with columns Date, Cve id, Vendor project, Product, Due date and Known ransomware campaign use." width="900">

- **Fields** (left). Columns with a manageable number of distinct values get a list of their top values with counts, and **Show all** lists the rest. Number and date columns get a range. Columns that hold comma-separated lists, such as `CWE-79, CWE-89`, are marked *list* and split, so each element gets its own count. The fields judged most useful are shown, and **+ Add field** adds any other column. A field you haven't added runs no query. The fields you choose are kept for that dataset.
- **Time histogram** (top). If the dataset has a date or timestamp column, the rows are counted over time, in buckets from one minute to one month, chosen so there are at most about 120 bars. An integer column counts as time when its name says so (`created_ms`, `ingest_ts`) and its values are plausible epoch seconds, milliseconds, microseconds or nanoseconds. A dataset with more than one time column has a **by** picker. **Split by** colours the bars by a column with up to 12 values, the top five plus Other.
- **Rows** (below). A grid of the most useful columns, newest first when there is a time column. **Columns** chooses which are shown, and your choice is kept for that dataset. Sort by clicking a header, which re-reads the rows in that order. Scrolling loads 100 more at a time. Click a row to open it in a drawer with every column. Click a value to **Filter to this** or **Exclude this**.

Some columns get special treatment when Explore recognises them by name and shape: an HTTP status gets `2xx` to `5xx` class buttons and coloured dots, a duration is shown as `848 ms` or `1.2 s`, and a URL path has its common prefix muted so the part that differs stands out. A dataset without these columns gets plain facets and cells.

## Filtering

Filters are chips in the search box at the top. Click a facet value, drag across the histogram or a range facet, or type one:

| Type | Means |
| --- | --- |
| `vendor:Microsoft` | the column equals the value |
| `vendor:!Microsoft` | the column is not the value (rows where it's null are kept) |
| `cvss_score:>7.5` | a comparison: `>`, `>=`, `<` or `<=` |
| `product:Windows*` | the column starts with the text |
| `status:4xx` | an HTTP status class |
| `vendor:null` | the column is empty |
| `log4j` | free text, searched in every text column |

Filters on the same column combine sensibly. Values you pick (and prefixes) are ORed together, so `vendor:Microsoft` and `vendor:Cisco` show both. Exclusions, comparisons and ranges are ANDed. Filters on different columns are always ANDed.

A facet's counts ignore the filters on its own column, so you can see how many rows each other value would give you before you add it.

The **time window** buttons (`7d`, `30d`, `90d`, `1y`, `All`, `Custom…`) limit the rows by the time column. A dataset that spans more than 90 days opens on the last 90 days of its data, counted back from its newest row rather than from today, so a dataset that stopped updating doesn't open empty.

## Versions and new rows

Each visit is pinned to one snapshot of the dataset, shown beside its name. A commit that lands while you're looking doesn't change the answers under your filters. The version picker switches to the previous snapshot, a tag, or a snapshot id from a link, and keeps your filters.

On the current version, Explore checks for newer rows every five minutes while the tab is visible. When there are some, the header says **N new · Load**, and Load reopens the view on the new snapshot. **Check again** checks immediately.

## Sharing, downloading and SQL

- **Copy link**. The whole view is in the URL: filters, search, time window, split, sort, columns and the open row. The link opens the same view for anyone who can read the dataset.
- **Download** saves the rows that match, up to 10,000, as CSV or JSON. For more rows, or for Parquet, use Open as SQL.
- **Open as SQL** writes the view's query into the Studio editor, with its filters as a `WHERE` clause and pinned to the same snapshot with `VERSION AS OF`. From there it's an ordinary query.
- **SQL for this view** lists every statement the current view runs.

Explore's own reads never appear in Studio's **Recent queries**. Exploring reruns on every click, and history is for the queries you wrote.

## What it costs

Every read Explore makes is an ordinary billed read, at least 10 MB per read of the dataset. A click typically runs a handful of reads: the count, the histogram, the rows, and one per open facet. On a free account's daily allowance, that is on the order of a dozen fresh clicks a day on a small table. A view you've already seen in the same visit is cached and costs nothing.

Keeping the time window narrow saves reads on append-ordered data, such as logs, because files outside the window are skipped on their time range.

See the [Cost model](/docs/core-concepts/cost-model).

## Access

Explore reads with your own credentials, so it shows exactly the rows you can read. Explore reads through [OData](/docs/guides/querying-via-odata), and `public` datasets can usually be explored without signing in. A dataset whose statistics don't describe it fully needs one SQL profiling query the first time, and that query needs you to be signed in.

## See Also

- [Traversing a graph](/docs/guides/traversing-a-graph): the same idea for a property graph, walked one relationship at a time
- [Querying via OData](/docs/guides/querying-via-odata)
- [Site tour](/docs/getting-started/quick-start)
- [Fieldnotes](/docs/guides/fieldnotes): live, shareable pages built from queries and charts
