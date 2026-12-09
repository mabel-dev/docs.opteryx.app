---
title: Aggregates — Opteryx Reference
description: Quick reference for SQL aggregate functions supported by Opteryx.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Aggregates

Aggregates combine multiple rows into single summary values and are typically used with `GROUP BY`. Aggregates generally ignore `NULL` inputs.

## Supported aggregates

### Approximate

- **APPROX_COUNT_DISTINCT** — Estimates the number of distinct input values.
  - SQL forms: `APPROX_COUNT_DISTINCT(expr)`, `APPROX_COUNT_DISTINCT(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Uses a sketch-based estimator instead of exact deduplication.

  ```sql
  SELECT APPROX_COUNT_DISTINCT(name) FROM $planets;
  ```

  ```
  9
  ```

- **APPROX_PERCENTILE** — Estimates a percentile using sketch-based aggregation.
  - SQL forms: `APPROX_PERCENTILE(expr, percentile)`
  - Support: global, grouped, strict_grouped
  - Notes: Accepts an input expression and a percentile literal between 0.0 and 1.0.

  ```sql
  SELECT APPROX_PERCENTILE(number_of_moons, 0.5) FROM $planets;
  ```

  ```
  5.0
  ```


### Collection

- **ARRAY_AGG** — Collects input values into an array.
  - SQL forms: `ARRAY_AGG(expr)`, `ARRAY_AGG(DISTINCT expr)`, `ARRAY_AGG(expr LIMIT n)`, `ARRAY_AGG(expr ORDER BY expr [ASC|DESC] LIMIT n)`
  - Support: grouped, strict_grouped
  - Notes: Supports DISTINCT, ORDER BY, and LIMIT forms in the aggregate surface.

  ```sql
  SELECT number_of_moons > 10 AS many_moons, ARRAY_AGG(name ORDER BY name)
  FROM $planets
  GROUP BY number_of_moons > 10
  ORDER BY many_moons;
  ```

  ```
  false | ['Earth', 'Mars', 'Mercury', 'Pluto', 'Venus']
  true  | ['Jupiter', 'Neptune', 'Saturn', 'Uranus']
  ```

  ```sql
  SELECT id > 4 AS outer_planet, ARRAY_AGG(name ORDER BY name LIMIT 3)
  FROM $planets
  GROUP BY id > 4
  ORDER BY outer_planet;
  ```

  ```
  false | ['Earth', 'Mars', 'Mercury']
  true  | ['Jupiter', 'Neptune', 'Pluto']
  ```

- **CIDR_AGG** — Collects IPv4 addresses into the smallest list of CIDR blocks that covers exactly those addresses.
  - SQL forms: `CIDR_AGG(ipv4_expr)`, `CIDR_AGG(DISTINCT ipv4_expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Returns ARRAY<VARCHAR> of CIDR blocks, ascending and non-overlapping. The cover is MINIMAL and unique: adjacent addresses fold into the largest aligned block, so 10.0.0.0-10.0.0.7 becomes a single 10.0.0.0/29. The operand must be IPV4 (a plain integer column is rejected). Duplicate addresses are free - the set deduplicates on insert - and NULLs are not members, so a group with no addresses returns an empty array rather than NULL. Works with and without GROUP BY. Bounded by two independent budgets, one on the collected address set and one on the emitted text: see @@cidr_agg_state_budget_bytes and @@cidr_agg_emit_budget_bytes.

  ```sql
  SELECT CIDR_AGG(CAST(ip AS IPV4))
  FROM (SELECT '10.0.0.' || CAST(id AS VARCHAR) AS ip FROM $planets) AS s;
  ```

  ```
  ['10.0.0.1/32', '10.0.0.2/31', '10.0.0.4/30', '10.0.0.8/31']
  ```

  ```sql
  SELECT CIDR_AGG(CAST(ip AS IPV4))
  FROM (
      SELECT '10.0.0.' || CAST(id - 1 AS VARCHAR) AS ip
      FROM $planets
      WHERE id <= 8
  ) AS s;
  ```

  ```
  ['10.0.0.0/29']
  ```


### Counting

- **COUNT** — Counts rows or non-null input values.
  - SQL forms: `COUNT(*)`, `COUNT(expr)`, `COUNT(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: COUNT(*) counts rows, while COUNT(expr) counts non-null values.

  ```sql
  SELECT
      COUNT(*) AS planets,
      COUNT(NULLIF(number_of_moons, 0)) AS with_moons
  FROM $planets;
  ```

  ```
  9 | 7
  ```

  ```sql
  SELECT COUNT(*) FROM $planets WHERE id > 100;
  ```

  ```
  0
  ```

- **COUNT_DISTINCT** — Counts distinct non-null input values.
  - SQL forms: `COUNT_DISTINCT(expr)`, `COUNT(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Exact distinct count over the non-null input values.

  ```sql
  SELECT COUNT_DISTINCT(number_of_moons) FROM $planets;
  ```

  ```
  8
  ```


### Extrema

- **MAX** — Returns the largest non-null input value.
  - SQL forms: `MAX(expr)`, `MAX(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Returns the greatest comparable non-null value encountered.

  ```sql
  SELECT MAX(gravity), MAX(name) FROM $planets;
  ```

  ```
  23.1 | Venus
  ```

  ```sql
  SELECT MAX(number_of_moons) FROM $planets WHERE id > 100;
  ```

  ```
  NULL
  ```

- **MIN** — Returns the smallest non-null input value.
  - SQL forms: `MIN(expr)`, `MIN(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Returns the smallest comparable non-null value encountered.

  ```sql
  SELECT MIN(gravity), MIN(name) FROM $planets;
  ```

  ```
  0.7 | Earth
  ```


### Numeric

- **AVG** — Computes the arithmetic mean of the input values.
  - SQL forms: `AVG(expr)`, `AVG(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Ignores nulls and divides the running sum by the number of non-null values.

  ```sql
  SELECT AVG(number_of_moons), AVG(NULLIF(number_of_moons, 0))
  FROM $planets;
  ```

  ```
  23.333333333333332 | 30.0
  ```

- **CORR** — Computes the Pearson correlation coefficient between two numeric columns.
  - SQL forms: `CORR(x, y)`
  - Support: global, grouped, strict_grouped
  - Notes: Pearson correlation over (x, y) pairs where both values are non-null. Returns DOUBLE in [-1, 1]; NULL when undefined (no pairs, or zero variance in either input). DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(CORR(diameter, density), 3) FROM $planets;
  ```

  ```
  -0.716
  ```

- **MEDIAN** — Computes the exact median (middle value) of the input values.
  - SQL forms: `MEDIAN(expr)`, `MEDIAN(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Buffers all non-null values per group and selects the middle; identical to PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY expr). Even-count inputs interpolate; result type is FLOAT. NULL for a group with no non-null values. Buffering is bounded by a global memory budget shared with PERCENTILE_CONT (see @@median_memory_budget_bytes) — exceeding it raises an error. Decimal inputs must be CAST to FLOAT.

  ```sql
  SELECT MEDIAN(number_of_moons) FROM $planets;
  ```

  ```
  5.0
  ```

  ```sql
  SELECT MEDIAN(number_of_moons) FROM $planets WHERE id <= 4;
  ```

  ```
  0.5
  ```

- **PERCENTILE_CONT** — Computes the exact percentile of the input values, interpolating between neighbours.
  - SQL forms: `PERCENTILE_CONT(fraction) WITHIN GROUP (ORDER BY expr [ASC|DESC])`
  - Support: global, grouped, strict_grouped
  - Notes: The SQL-standard ordered-set aggregate. The argument is the fraction, a numeric literal between 0 and 1; the values come from WITHIN GROUP (ORDER BY expr), ascending or DESC. Linear interpolation between the two nearest ranks (position fraction * (n - 1)), matching PostgreSQL and DuckDB. Result type is FLOAT; NULLs are ignored and a group with no non-null values is NULL. Exact: buffers every non-null value, bounded by the global memory budget shared with MEDIAN (see @@median_memory_budget_bytes). Several percentiles of the same column in one query share a single buffer. Decimal inputs must be CAST to FLOAT; PERCENTILE_DISC is not supported.

  ```sql
  SELECT PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY number_of_moons)
  FROM $planets;
  ```

  ```
  1.0
  ```

- **STDDEV** — Computes the population standard deviation of the input values.
  - SQL forms: `STDDEV(expr)`, `STDDEV(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Population standard deviation (N denominator, not N-1/sample). Ignores nulls. DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(STDDEV(CAST(gravity AS FLOAT)), 3) FROM $planets;
  ```

  ```
  6.037
  ```

- **STDDEV_POP** — Computes the population standard deviation of the input values.
  - SQL forms: `STDDEV_POP(expr)`, `STDDEV_POP(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Population standard deviation (N denominator). Identical to STDDEV — an alternate SQL spelling of the same function. Ignores nulls. DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(STDDEV_POP(CAST(gravity AS FLOAT)), 3) FROM $planets;
  ```

  ```
  6.037
  ```

- **STDDEV_SAMP** — Computes the sample standard deviation of the input values.
  - SQL forms: `STDDEV_SAMP(expr)`, `STDDEV_SAMP(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Sample standard deviation (N-1 denominator, Bessel's correction). Ignores nulls. NULL for a group with fewer than 2 non-null values (N-1 == 0 is undefined). DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(STDDEV_SAMP(CAST(gravity AS FLOAT)), 3) FROM $planets;
  ```

  ```
  6.403
  ```

  ```sql
  SELECT STDDEV_SAMP(number_of_moons) FROM $planets WHERE id = 3;
  ```

  ```
  NULL
  ```

- **SUM** — Sums the input values.
  - SQL forms: `SUM(expr)`, `SUM(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Nulls are ignored; non-null values are accumulated.

  ```sql
  SELECT
      number_of_moons > 10 AS many_moons,
      COUNT(*),
      SUM(number_of_moons)
  FROM $planets
  GROUP BY number_of_moons > 10
  ORDER BY many_moons;
  ```

  ```
  false | 5 | 8
  true  | 4 | 202
  ```

  ```sql
  SELECT SUM(number_of_moons) FROM $planets WHERE id > 100;
  ```

  ```
  NULL
  ```

- **VAR_POP** — Computes the population variance of the input values.
  - SQL forms: `VAR_POP(expr)`, `VAR_POP(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Population variance (N denominator) — STDDEV_POP without the final square root. Ignores nulls. DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(VAR_POP(number_of_moons), 2) FROM $planets;
  ```

  ```
  1002.22
  ```

- **VAR_SAMP** — Computes the sample variance of the input values.
  - SQL forms: `VAR_SAMP(expr)`, `VAR_SAMP(DISTINCT expr)`
  - Support: global, grouped, strict_grouped
  - Notes: Sample variance (N-1 denominator, Bessel's correction) — STDDEV_SAMP without the final square root. Ignores nulls. NULL for a group with fewer than 2 non-null values. DECIMAL inputs must be CAST to FLOAT64 first.

  ```sql
  SELECT ROUND(VAR_SAMP(number_of_moons), 2) FROM $planets;
  ```

  ```
  1127.5
  ```


### Selection

- **ANY_VALUE** — Returns one non-null value from the input set.
  - SQL forms: `ANY_VALUE(expr)`, `ANY_VALUE(DISTINCT expr)`
  - Support: grouped, strict_grouped
  - Notes: Useful when a grouped query only needs one representative value from each group.

  ```sql
  SELECT number_of_moons, ANY_VALUE(name)
  FROM $planets
  WHERE number_of_moons > 0
  GROUP BY number_of_moons
  ORDER BY number_of_moons
  LIMIT 3;
  ```

  ```
  1 | Earth
  2 | Mars
  5 | Pluto
  ```

