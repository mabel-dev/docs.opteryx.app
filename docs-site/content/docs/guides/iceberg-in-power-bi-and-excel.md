---
title: How to Connect Power BI to Apache Iceberg (and Excel) - No Driver, No Copy - Opteryx
description: Power BI can't read Apache Iceberg tables on its own. Connect Power BI and Excel to your Iceberg catalog in four steps through the built-in OData feed connector - no driver, no gateway, no data copied. Free to start.
---

# Connect Power BI and Excel to Apache Iceberg

**Power BI can't read Apache Iceberg, but [Opteryx](https://opteryx.app) can serve it to Power BI.** Opteryx reads your Iceberg tables where they already live and serves them as an **OData feed**, which Power BI and Excel already support under **Get data**.

- **No driver** to install on any desktop, and **no gateway** for scheduled refresh.
- **No copy.** Your Iceberg catalog keeps owning the tables, and every refresh queries the current snapshot.
- **Four steps**, all below: refresh the table list, create a credential, connect Power BI, connect Excel.
- **Free to start.** An opteryx.app account includes 1 GB of data queried a day at no charge, with no billing set up (see the [Cost Model](/docs/core-concepts/cost-model)).

**[Create a free opteryx.app account](https://opteryx.app)**, then [bind your Iceberg catalog](/docs/guides/connecting-an-iceberg-catalog) and come back here.

## Ways to Get Iceberg Into Power BI

There are four common routes. Pick the one that fits what you already run.

| Route | What you need | Best when |
| --- | --- | --- |
| **OData feed from Opteryx** (this guide) | An Iceberg REST catalog and an opteryx.app workspace | You want Iceberg tables in Power BI or Excel without running an engine, installing a driver or copying data |
| A SQL engine over ODBC or its own connector | A running engine that reads Iceberg (Trino, Dremio, Spark, Snowflake and others) plus its driver on each machine | You already operate one of these engines and want DirectQuery |
| Copy into a warehouse or semantic model | A pipeline that exports Iceberg into something Power BI reads | You need the data reshaped anyway and can accept a second copy that lags the source |
| Microsoft Fabric OneLake shortcuts | A Fabric capacity | Your organisation is already standardised on Fabric |

## How It Works

Three pieces, and nothing is copied between them:

1. **Your Iceberg REST catalog** stays where it is and keeps owning the tables.
2. **An Opteryx workspace bound to that catalog** queries the tables in place.
3. **The Opteryx OData feed** exposes that workspace's tables to Power BI and Excel, which both speak OData v4 natively.

Every refresh in Power BI or Excel is a live query against the snapshot your catalog reports at that moment. Filters and column selections you make in Power Query are pushed down into the Iceberg scan, so a refresh reads only the data files it needs.

By the end of this page you'll be able to:

- make your Iceberg tables visible over OData
- create a credential that Power BI and Excel can store and resend
- load an Iceberg table into Power BI Desktop and into Excel
- schedule a refresh in the Power BI service
- keep refreshes cheap by pushing filters and aggregation into the query
- recognise the limits of this setup before you build a report around them

## Before You Start

- **An [opteryx.app](https://opteryx.app) account.** It's free to create.
- **A workspace bound to your Iceberg catalog.** If you haven't done this, follow [Connecting an Iceberg Catalog](/docs/guides/connecting-an-iceberg-catalog) first. It covers the catalog requirements, credentials and grants. Run one `SELECT` in Studio against a table before going further. If that fails, Power BI will fail in the same way, with a less helpful message.
- **Power BI Desktop, or Excel with Power Query.** The steps below are for Power BI Desktop and Excel for Microsoft 365 on Windows. Other OData v4 clients work too, as described in [Querying via OData](/docs/guides/querying-via-odata).

## Step 1: Make the Tables Visible

Queries go straight to your catalog, but the **list** of tables that Power BI and Excel browse does not. That list is a stored projection of your catalog, and it's refreshed only when someone presses **Refresh dataset list** in the workspace's Catalog settings panel.

Press it once now, and again whenever tables are created, renamed or dropped in your catalog. A table that exists in your catalog but isn't in the list won't appear in the Power BI or Excel Navigator. [Refreshing the Dataset List](/docs/guides/connecting-an-iceberg-catalog#refreshing-the-dataset-list) explains why this step is manual.

Each table appears over OData at:

```
https://odata.opteryx.app/api/v4/<workspace>/<namespace>/<table>
```

So the table `analytics.sales.orders` (workspace `analytics`, Iceberg namespace `sales`, table `orders`) is at `https://odata.opteryx.app/api/v4/analytics/sales/orders`.

## Step 2: Create a Credential for Power BI and Excel

Power BI and Excel can't fetch short-lived tokens themselves. Instead, they store a user name and password and send them as HTTP Basic authentication on every request. The Opteryx OData service accepts Basic authentication in this form:

| Field | Value |
| --- | --- |
| User name | The Opteryx user (`client_id`) the token belongs to |
| Password | A personal access token for that user |

The service exchanges these for a short-lived access token on each request. Your access policies decide what the user can see, in the same way as for any other query.

To create the token, open **Settings → Access Tokens** in Studio and generate one. It's shown once, and it lasts 90 days by default. When it expires, refreshes fail until you replace it (see [Keeping Refresh Working](#keeping-refresh-working)).

**Use a service account for anything shared.** A report published to the Power BI service refreshes as whoever's credentials it holds. If those are your own, the report can read everything you can read, and it stops working when your access changes. A service account with `reader` on just the Iceberg-bound workspace is a smaller and longer-lived identity. See [Access and Permissions](/docs/core-concepts/access-and-permissions) and [GRANT](/docs/reference/sql/statements/grant).

## Step 3: Connect from Power BI Desktop

1. **Home → Get data → OData feed.**
2. Enter a URL:
   - the service root, `https://odata.opteryx.app/api/v4/`, to browse every dataset this credential can read
   - or a single table's URL, to go straight to it
3. When asked for credentials, choose **Basic**, and enter the user name and personal access token from Step 2.
4. Under **Select which level to apply these settings to**, choose `https://odata.opteryx.app/`. That way the same credential covers every table, and you won't be asked again for each one.
5. In the Navigator, tick the tables you want, then choose **Transform Data** (recommended, see [Keeping Refreshes Cheap](#keeping-refreshes-cheap)) or **Load**.

Column names and types come from the table's Iceberg schema, which Power BI reads from the service's `$metadata` document. You don't have to set types by hand.

Power BI follows the feed's `@odata.nextLink` paging automatically, so a table larger than one page loads in full.

## Step 4: Connect from Excel

1. **Data → Get Data → From Other Sources → From OData Feed.**
2. Enter the service root or a table URL, as above.
3. Choose **Basic**, enter the user name and personal access token, and apply the settings at the `https://odata.opteryx.app/` level.
4. In the Navigator, pick a table and choose **Transform Data** or **Load**.

To pick up the latest data, choose **Data → Refresh All**, or right-click the table and choose **Refresh**. Excel then runs the query again against your catalog's current snapshot.

## Keeping Refreshes Cheap

Every refresh is a real query against your Iceberg tables. It's billed like any other query (see the [Cost Model](/docs/core-concepts/cost-model)), and it reads from your object storage. A report that pulls a whole fact table on every refresh and filters it inside Power BI does the most work possible.

Do the filtering in Power Query instead. Filtering rows, removing columns, sorting and keeping the top N rows in the Power Query editor are translated into `$filter`, `$select`, `$orderby` and `$top` on the request. Opteryx then pushes those filters into the Iceberg scan, and uses the table's statistics to skip data files that can't match. Removing unused columns matters even more: Iceberg data files are columnar, so a column you don't select is never read.

**Aggregation doesn't fold.** A **Group By** step in Power Query runs after every matching row has been downloaded. If a visual only needs totals, aggregate on the server by putting `$apply` in the feed URL itself:

```
https://odata.opteryx.app/api/v4/analytics/sales/orders?$apply=groupby((region),aggregate(amount with sum as total_amount))
```

This returns one row per region, with no rows of detail. `$count`, `sum`, `average`, `min` and `max` are available. [Aggregating with `$apply`](/docs/guides/querying-via-odata#aggregating-with-apply) has the full syntax.

## Scheduled Refresh in the Power BI Service

Once a report is published, its semantic model needs its own copy of the credential:

1. In the Power BI service, open the semantic model's **Settings**.
2. Under **Data source credentials**, edit the OData source, choose **Basic**, and enter the same user name and personal access token. Use the service account's here if you followed the advice in Step 2.
3. Under **Refresh**, turn on scheduled refresh and pick a frequency.

`odata.opteryx.app` is a public HTTPS endpoint, so you don't need an on-premises data gateway.

Choose a frequency that matches how often the Iceberg tables change. A refresh against a snapshot that hasn't changed costs a query and gets back the same data.

## Keeping Refresh Working

Refreshes fail with an authentication error when the personal access token expires or is revoked. To fix that:

1. Generate a new token for the same user or service account.
2. Update the credential everywhere it's stored. In Power BI Desktop and Excel, that's **Data source settings** (choose **Edit Permissions**, then **Edit**). In the Power BI service, it's the semantic model's **Data source credentials**.

Rotating the credential your Iceberg catalog uses has nothing to do with this. That's the workspace binding, covered in [Rotating a Credential](/docs/guides/connecting-an-iceberg-catalog#rotating-a-credential), and Power BI and Excel never see it.

## Limits

- **Import mode only.** Power BI's OData connector doesn't support DirectQuery, so the data is loaded into the model and kept as current as your refresh schedule.
- **Read-only.** OData is read-only, whether or not [writes are allowed](/docs/guides/connecting-an-iceberg-catalog#allowing-writes) on the workspace.
- **Nested columns arrive as JSON text or lists.** A `struct` or `map` column arrives as JSON text, which Power Query's **Parse → JSON** turns back into fields. A list of plain values arrives as a list column for you to expand. A few nested shapes can't be read at all: see [What's Supported](/docs/guides/querying-iceberg#whats-supported).
- **New tables need a listing refresh.** See [Step 1](#step-1-make-the-tables-visible).
- **Schema changes need a model refresh.** If a column is added in Iceberg, refresh the dataset list in Opteryx, then refresh the query's preview in Power Query, so that the model picks up the new column.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| A table is missing from the Navigator | The dataset list hasn't been refreshed since the table was created, or the credential can't read it. Press **Refresh dataset list**, then check the user's grants. |
| Power BI or Excel keeps asking for credentials | The credential was rejected (`401`). Check that the user name is the user the token belongs to, and that the token hasn't expired. Basic is the only choice that works here. **Organizational account**, **Windows** and **Web API** don't. |
| A `403` error | The credential is valid, but doesn't have `reader` on that workspace. |
| A refresh fails with a storage or permission error | The workspace can't read your catalog or its data files. Run the same table in Studio, then follow [Connecting an Iceberg Catalog - Troubleshooting](/docs/guides/connecting-an-iceberg-catalog#troubleshooting). |
| Refreshes are slow | The query reads more than it needs. Remove unused columns, filter in Power Query, and use `$apply` for summary visuals. |

The full list of status codes is in [Querying via OData - Errors](/docs/guides/querying-via-odata#errors).

## FAQ

### Can Power BI read Apache Iceberg tables directly?

No. Power BI has no Iceberg connector, and an Iceberg table isn't a file Power BI can open: it's a catalog entry plus metadata, manifest and data files. You need something that reads Iceberg and serves rows in a form Power BI understands. This guide uses an OData feed.

### Do I need to install a driver or an on-premises data gateway?

No. The OData feed connector is built into Power BI Desktop, the Power BI service and Excel, and `odata.opteryx.app` is a public HTTPS endpoint, so scheduled refresh works without a gateway.

### Is my data copied or moved?

No. Opteryx reads the tables through your Iceberg catalog, at the snapshot the catalog reports, on every refresh. The only copy is the one Power BI keeps in its own model after an Import refresh.

### Does it support DirectQuery?

No. Power BI's OData connector supports Import mode only. Keep the data current with scheduled refresh.

### Which Iceberg catalogs work?

AWS Glue and Amazon S3 Tables, with an AWS access key. Google BigLake, and Iceberg REST catalogs that sign in with a bearer token or OAuth2 client credentials, such as Apache Polaris, work too if the tables' files are in Google Cloud Storage. See [Connecting an Iceberg Catalog](/docs/guides/connecting-an-iceberg-catalog).

### Does it work in Excel?

Yes, in Excel for Microsoft 365 through Power Query's **From OData Feed**. See [Step 4](#step-4-connect-from-excel).

### What does it cost?

Each refresh is billed by the data it reads. Without billing set up you get 1 GB of data queried a day free and can't be charged; with billing set up the free allowance is 5 GB a day. Filtering and removing columns in Power Query keeps refreshes small. See the [Cost Model](/docs/core-concepts/cost-model).

## Next Steps

1. **[Create a free opteryx.app account](https://opteryx.app).**
2. **[Connect your Iceberg catalog](/docs/guides/connecting-an-iceberg-catalog)** to a workspace.
3. Come back to [Step 1](#step-1-make-the-tables-visible) and load your first table into Power BI.

## Related

- [Connecting an Iceberg Catalog](/docs/guides/connecting-an-iceberg-catalog)
- [Querying via OData](/docs/guides/querying-via-odata)
- [Access and Permissions](/docs/core-concepts/access-and-permissions)
- [Cost Model](/docs/core-concepts/cost-model)
- Microsoft's own steps for [Power BI](https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-connect-odata) and [Excel](https://support.microsoft.com/en-us/office/connect-to-an-odata-feed-power-query-4441a94d-9392-488a-a6a9-739b6d2ad500)
