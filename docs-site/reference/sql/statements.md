---
title: SQL Statements — Opteryx Reference
description: Complete SQL statements reference for Opteryx, covering SELECT, WHERE, GROUP BY, ORDER BY, LIMIT, and more.
---

# Statements

This section covers SQL statements and clauses supported by Opteryx. Click on any topic below for detailed syntax, examples, and usage notes.

## Query Clauses

The following clauses are used to construct SQL queries for retrieving and transforming data:

| Clause | Purpose |
|--------|---------|
| [SELECT](statements/select) | Specify columns and expressions to retrieve |
| [WHERE](statements/where) | Filter rows based on conditions |
| [GROUP BY](statements/group-by) | Group rows by one or more columns for aggregation |
| [HAVING](statements/having) | Filter groups after aggregation |
| [ORDER BY](statements/order-by) | Sort results by one or more columns |
| [LIMIT / OFFSET](statements/limit) | Paginate results |
| [WITH (CTE)](statements/with) | Define named subqueries (Common Table Expressions) |
| [DISTINCT](statements/distinct) | Remove duplicate rows from results |

## Set Operations

Combine results from multiple queries:

| Operation | Purpose |
|-----------|---------|
| [UNION / INTERSECT / EXCEPT](statements/union) | Combine, intersect, or find differences between result sets |

## Data Modification

Statements for adding and changing data, and row-level statements Opteryx does not yet support:

| Statement | Purpose |
|-----------|---------|
| [INSERT](statements/insert) | Add new rows to a table |
| [MERGE](statements/merge) | Apply a set of changes — update, insert and delete — in one atomic statement |
| [UPDATE](statements/update) | *Not supported* — see the page for a working alternative |
| [DELETE](statements/delete) | *Not supported* — see the page for a working alternative |

## Query Analysis

Understand and optimize query execution:

| Statement | Purpose |
|-----------|---------|
| [EXPLAIN](statements/explain) | Display query plans and execution metrics |

## Introspection

Inspect schemas, definitions, session state, and dataset metadata:

| Statement | Purpose |
|-----------|---------|
| [SHOW COLUMNS](statements/show-columns) | List a dataset's columns, types, and nullability |
| [SHOW CREATE](statements/show-create) | Show the DDL that creates a table, view, materialized view, task or trigger |
| [SHOW FUNCTIONS](statements/show-functions) | List the scalar, aggregate and window functions a query can call |
| [SHOW LINEAGE FOR](statements/show-lineage) | List what each commit to a table was built from: the source tables and the snapshot of each |
| [SHOW MANIFEST FOR](statements/show-manifest) | Inspect a dataset's file-level manifest and per-file statistics |
| [SHOW SNAPSHOTS FOR](statements/show-snapshots) | List a table's commit history, newest first |
| [SHOW ALL SNAPSHOTS FOR](statements/show-snapshots#expired-snapshots) | The same history plus the snapshots that have expired but not yet been purged (owner) |
| [SHOW SOURCES FOR](statements/show-sources) | List the tables whose data is in a table's current contents |
| [SHOW TRIGGERS FOR](statements/show-triggers) | List the refresh triggers attached to a table |
| [SHOW VARIABLES](statements/show-variables) | List session and system variables |
| [SHOW USER](statements/show-user) | Show the current connection's identity |
| [SHOW GRANTS](statements/show-grants) | List the access policies the current connection holds |

## Access Control

Administer who holds what on a workspace, collection, or dataset:

| Statement | Purpose |
|-----------|---------|
| [GRANT](statements/grant) | Grant a reader, writer or owner role on an object to a user |
| [REVOKE](statements/revoke) | Revoke a granted role from a user |
| [SHOW GRANTS ON](statements/show-grants-on) | List the grants held on an object |

For the current session's own grants, see [SHOW GRANTS](statements/show-grants) above.

## Session State

| Statement | Purpose |
|-----------|---------|
| [SET](statements/set) | Assign a session or system variable |

## View Management

Create and manage views:

| Statement | Purpose |
|-----------|---------|
| [CREATE VIEW](statements/create-view) | Create a new named view |
| [ALTER VIEW](statements/alter-view) | Modify an existing view definition |
| [DROP VIEW](statements/drop-view) | Remove a view |

## Materialized Views & Triggers

Materialized views store a query's result as a physical table and refresh it automatically when a source table changes:

| Statement | Purpose |
|-----------|---------|
| [CREATE MATERIALIZED VIEW](statements/create-materialized-view) | Materialize a query as a self-refreshing table |
| [ALTER MATERIALIZED VIEW](statements/alter-materialized-view) | Change a view's refresh owner, or suspend and resume its refresh |
| [DROP MATERIALIZED VIEW](statements/drop-materialized-view) | Remove a materialized view and its refresh triggers |
| [REFRESH MATERIALIZED VIEW](statements/refresh-materialized-view) | Rebuild a materialized view from its defining SELECT |
| [SHOW TRIGGERS FOR](statements/show-triggers) | List the triggers attached to a table |

A materialized view's refresh triggers are created and maintained by `CREATE MATERIALIZED VIEW` itself — they are not authored by hand.

## Tasks & Triggers

A task is a statement the platform runs for you, on demand, on a table's commits, on a clock, or on an application signal. Where a materialized view rebuilds one `SELECT` in full, a task runs any statement — typically appending only what changed, which suits tables too large to rebuild:

| Statement | Purpose |
|-----------|---------|
| [CREATE TASK](statements/create-task) | Define a statement the platform can run, optionally fired by a table |
| [ALTER TASK](statements/alter-task) | Redefine what a task runs, without touching its trigger |
| [EXECUTE](statements/execute) | Run a task now, supplying its parameters |
| [DROP TASK](statements/drop-task) | Remove a task |
| [CREATE TRIGGER](statements/create-trigger) | Fire a task on a table's commits, a clock schedule, or a signal |
| [ALTER TRIGGER](statements/alter-trigger) | Suspend or resume a trigger, transfer its owner, or set its firing floor |
| [DROP TRIGGER](statements/drop-trigger) | Remove a trigger |
| [SHOW CREATE](statements/show-create) | Show a trigger's definition |

## Workspace Management

Manage workspaces - the top level of the naming hierarchy:

| Statement | Purpose |
|-----------|---------|
| [ALTER WORKSPACE](statements/alter-workspace) | Set a workspace property, such as `deletion_protection` |
| [DROP WORKSPACE](statements/drop-workspace) | Permanently delete a workspace and everything in it |

Workspaces are created through the platform, not through SQL.

## Service Accounts

Create identities for programs, and choose what may sign in as them:

| Statement | Purpose |
|-----------|---------|
| [CREATE SERVICE ACCOUNT](statements/create-service-account) | Create a service account on your billing account |
| [ALTER SERVICE ACCOUNT](statements/alter-service-account) | Add a federated credential, or revoke any credential |
| [COMMENT ON SERVICE ACCOUNT](statements/comment-on-service-account) | Change or clear a service account's description |
| [DROP SERVICE ACCOUNT](statements/drop-service-account) | Delete a service account and its credentials |
| [SHOW SERVICE ACCOUNTS](statements/show-service-accounts) | List your billing account's service accounts |
| [SHOW CREDENTIALS](statements/show-credentials) | List a service account's credentials, never their secrets |

Give a service account access to data with [GRANT](statements/grant), as you would a person.

## Secrets

Store credentials in a workspace, encrypted and write-only, to read private buckets with `READ_*`:

| Statement | Purpose |
|-----------|---------|
| [CREATE SECRET](statements/create-secret) | Store a credential, or replace one with `CREATE OR REPLACE` |
| [DROP SECRET](statements/drop-secret) | Remove a stored credential |
| [SHOW SECRETS](statements/show-secrets) | List a workspace's secrets, never their values |

How secrets are scoped, protected and used: [Secret Management](advanced/adv-secret-management).

## Collection Management

Manage collections - the layer between a workspace and its tables/views:

| Statement | Purpose |
|-----------|---------|
| [CREATE COLLECTION](statements/create-collection) | Create a collection |
| [DROP COLLECTION](statements/drop-collection) | Remove an empty collection |

Creating a collection is optional — one comes into existence anyway with the first table or view placed in it.

## Table Management

Manage tables, table properties, and statistics:

| Statement | Purpose |
|-----------|---------|
| [CREATE TABLE](statements/create-table) | Create a table, or materialize a query as a new or replaced table |
| [ALTER TABLE](statements/alter-table) | Add, drop, rename or widen a column; set a table's clustering columns; rename/move a table; create or drop a snapshot tag |
| [DROP TABLE](statements/drop-table) | Remove a table |
| [TRUNCATE TABLE](statements/truncate-table) | Remove all rows from a table |
| [ANALYZE TABLE](statements/analyze-table) | Collect statistics for query optimization |
| [DROP STATISTICS](statements/drop-statistics) | Discard statistics collected by `ANALYZE TABLE` |
| [COMMENT](statements/comment) | Add descriptive comments to tables and views |

## Search Indexes

Make a text column searchable with `MATCH ... AGAINST`:

| Statement | Purpose |
|-----------|---------|
| [CREATE TEXT INDEX](statements/create-text-index) | Index a column's words, to search for exact words and codes |
| [CREATE EMBEDDING INDEX](statements/create-embedding-index) | Index a column's meaning, to search for similar text |
| [DROP INDEX](statements/drop-index) | Remove a text or embedding index |

See [Choosing an index](advanced/adv-choosing-an-index) for which to use.

## Forks

Create a dataset from another one without copying its data:

| Statement | Purpose |
|-----------|---------|
| [CREATE TABLE ... CLONE](statements/clone) | Fork a dataset — the new one borrows the original's files |
| [ALTER TABLE ... RESYNC](statements/alter-table#resync) | Bring a fork back up to date with its source |
| [ALTER TABLE ... DETACH](statements/alter-table#detach) | Copy what a fork borrowed, and end the relationship |

A fork is an ordinary dataset: query it, write to it, time-travel it, drop it. Writes land in its own storage and never touch the files it borrowed, and the source will not expire the snapshot a fork rests on. See [Sample Data](advanced/adv-sample-data) for ready-made datasets worth forking.

## Advanced Features

Special clauses and time-based queries:

| Feature | Purpose |
|---------|---------|
| [AT (Time Travel)](statements/timestamp-as-of) | Query data as it existed at a specific point in time |

## JOIN Operations

For detailed information on joining tables, see the [Joins](statements/joins) reference page.



... (truncated)
