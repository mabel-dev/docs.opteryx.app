---
title: Opteryx Playground
description: Run Opteryx SQL in your browser against sample astronomy data, with no sign-in and nothing to install. What data it has, what it limits, and some queries to start with.
---

# Opteryx Playground

The [Opteryx Playground](https://playground.opteryx.app/) runs SQL in your browser against sample data. There's no account to make and nothing to install: open the page and press **Run**.

It's the quickest way to see what Opteryx's SQL dialect can do. When you want to query your own files, move to [opteryx.app](https://opteryx.app), which has a free tier, or run [opteryx-core](installation) locally.

## The Data

The Playground reads the `public.astronomy` tables, which are open sample data:

| Table | Rows | What's in it |
|-------|-----:|--------------|
| `public.astronomy.planets` | 9 | The planets of the solar system, plus Pluto: mass, diameter, gravity, temperature, number of moons |
| `public.astronomy.moons` | 46 | Planetary moons, with their size and mass |
| `public.astronomy.moon_orbits` | 460 | Orbital elements for those moons |
| `public.astronomy.exoplanets` | 6,324 | Confirmed exoplanets, with how and when each was found |
| `public.astronomy.stars` | 118,218 | The Hipparcos star catalogue: position, magnitude, parallax |

The engine's own built-in sample, `$planets`, works too. See [Sample Data](/docs/reference/sql/advanced/adv-sample-data).

The **Datasets** panel lists every table and its columns. Click a column to insert its name into the editor. To list a table's columns in SQL, run `SHOW COLUMNS FROM public.astronomy.planets`.

## Running Queries

Write SQL in the editor and press **Run** (⌘↵ / Ctrl+Enter). With text selected, only the selection runs. **Esc** stops a running query.

Under the results, the status bar shows the row count, how long the query took in the engine and overall, and how many bytes it processed. **Copy as** copies the rows shown, and **Download** saves them as CSV.

The **Examples** panel has queries to load with one click, and the **Help** panel lists every function with a one-line description.

## Sharing a Query

Nothing is saved on the server. The query you're editing is kept in the page address, after `#q=`, so **Share** copies a link that opens the same SQL for whoever you send it to. They run it themselves. The link holds the query, not your results.

The query in the link is encoded, not hidden: anyone with the link can read it.

To link to a query from your own page, put the SQL after `#sql=`, percent-encoded, for example `https://playground.opteryx.app/#sql=SELECT%20*%20FROM%20%24planets`. The query opens in the editor, unrun.

## Limits

The Playground is shared and free, so it has limits:

- **Read-only.** Statements must start with `SELECT`, `WITH`, `EXPLAIN` or `SHOW`. You can't create tables or write data.
- **One statement at a time.** Several statements separated by `;` are refused.
- **30 seconds and 1 GiB per query.** A query that runs longer or processes more is stopped.
- **Result size.** Results over 100,000 rows are refused, and the first 1,000 rows are shown.
- **20 queries a minute, one at a time.** Past that, wait a moment and run again.
- **Sample data only.** The Playground can't read your files, buckets or catalogs. Use [opteryx.app](https://opteryx.app) for that.

## Example Queries

Each has a **Try in Playground** button that opens it in the editor, ready to run.

Planets by how many moons they have:

```sql
SELECT name, number_of_moons, mean_temperature, gravity
FROM public.astronomy.planets
ORDER BY number_of_moons DESC
```

How exoplanets are found:

```sql
SELECT discoverymethod, COUNT(*) AS planets
FROM public.astronomy.exoplanets
GROUP BY discoverymethod
ORDER BY planets DESC
```

```text
discoverymethod     planets
Transit                4667
Radial Velocity        1195
Microlensing            281
...
```

The years with the most exoplanet discoveries:

```sql
SELECT disc_year, COUNT(*) AS found
FROM public.astronomy.exoplanets
GROUP BY disc_year
ORDER BY found DESC
LIMIT 5
```

The biggest moons, joined to their planet:

```sql
SELECT m.satellite, p.name AS planet, m.mean_radius_km
FROM public.astronomy.moons AS m
INNER JOIN public.astronomy.planets AS p
    ON LOWER(m.planet) = LOWER(p.name)
ORDER BY m.mean_radius_km DESC
LIMIT 5
```

```text
satellite  planet   mean_radius_km
Ganymede   Jupiter          2631.2
Titan      Saturn          2574.76
Callisto   Jupiter          2410.3
Io         Jupiter         1821.49
Moon       Earth            1737.4
```

The engine's built-in sample data:

```sql
SELECT name, gravity
FROM $planets
ORDER BY gravity DESC
LIMIT 3
```

Most examples in the [SQL Reference](/docs/reference/sql/introduction) use `$planets`, so they run in the Playground as written: those that can carry a **Try in Playground** button.

## Next Steps

- [Your First Query](first-query): the other ways in, hosted on opteryx.app, over OData or in Python
- [Supported SQL](/docs/reference/sql/supported-sql): a summary of the dialect
- [Load and Query Data](reading-data): query your own files on opteryx.app
