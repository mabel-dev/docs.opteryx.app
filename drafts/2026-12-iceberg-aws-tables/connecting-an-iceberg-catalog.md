---
title: Connecting an Iceberg Catalog - Opteryx
description: Point an Opteryx.app workspace at your own Apache Iceberg REST catalog - AWS Glue, Amazon S3 Tables, Apache Polaris, Google BigLake, or any REST-spec catalog - with ambient or stored credentials, connection testing, and a dataset list you refresh on demand.
---

# Connecting an Iceberg Catalog

This guide is for [opteryx.app](https://opteryx.app), the hosted service. By default a workspace's tables live in Opteryx's own storage — you upload data, Opteryx keeps it. A workspace can instead be pointed at **your** [Apache Iceberg](https://iceberg.apache.org/) REST catalog: your catalog stays in charge of the tables, and Opteryx queries them where they are.

Nothing is copied and nothing is migrated. `SELECT` runs against the tables your catalog reports, at the snapshot it reports them, every time.

## What You'll Be Able to Do

By the end of this page you'll be able to:

- say what connecting an Iceberg REST catalog gives you, and what it doesn't
- create a workspace of the right kind — the choice is made at creation and can't be changed afterwards
- configure the connection with either ambient or stored credentials, and test it
- query the catalog's tables and refresh the dataset list on demand
- follow a worked setup for AWS Glue, Amazon S3 Tables, Apache Polaris or Google BigLake

## What You Get, and What You Don't

Connected catalogs are **read-only by default**. An owner can [allow writes](#allowing-writes), except on AWS Glue and Amazon S3 Tables, which Opteryx only reads.

| Works | Doesn't |
|---|---|
| `SELECT`, joins, aggregates, `EXPLAIN` | Writes to partitioned tables or nested columns |
| `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `TRUNCATE`, `ALTER TABLE`, `OPTIMIZE TABLE`, `DROP TABLE`, once an owner [allows writes](#allowing-writes) | Webhooks on these tables |
| Materialized views and commit triggers, once an owner allows writes — see [below](#materialized-views-tasks-and-triggers) | Scheduled or signalled tasks that take a window over one of these tables |
| Predicate pushdown and file pruning from Iceberg statistics | `ALTER TABLE` for foreign keys, tags, rollback and table properties |
| Datasets listed in Studio and over [OData](/docs/guides/querying-via-odata) | Iceberg views |
| Cross-workspace joins against your Opteryx-hosted data | Tables with equality delete files, and a few nested column shapes — see [What's Supported](/docs/guides/querying-iceberg#whats-supported) |

**A partition column that's missing from the data files reads as `NULL`.** Iceberg lets a data file leave out a column the table is partitioned by, and keeps the value in the table's metadata. Tables migrated from Hive are often like this. Opteryx doesn't currently fill the value in, and there's no error: the column is `NULL` in every row from those files, so a filter on it leaves them out. Partitioned tables whose data files hold every column aren't affected.

Until writes are allowed, a query that writes to a connected workspace is refused when it is planned, so nothing runs half-way; it does not fall back to Opteryx storage.

## Before You Start

- **An Iceberg REST catalog reachable over the public internet, on `https`.** Opteryx will not send a credential over an unencrypted connection, and it refuses addresses that resolve to private, loopback, or link-local ranges. A catalog inside your VPC with no public endpoint cannot be reached.
- **Read access for whichever identity you choose below**, on both the catalog and the object storage holding its data files. Give it write access only if you plan to [allow writes](#allowing-writes).
- **Workspace ownership.** Binding a catalog can carry a credential and redefines where a workspace's data comes from, so only a workspace *owner* can do it. Owners and admins can read the settings, test the connection, and refresh the dataset list.

## The Choice Is Made When the Workspace Is Created

Where a workspace's tables live is fixed at creation. There is no convert and no revert — moving a workspace to different storage means deleting it and creating it again. The connection *settings* stay editable forever, because endpoints move and secrets rotate; the choice of storage does not.

In Studio, the New workspace form asks the question directly: Opteryx storage, your own Iceberg catalog, or your own PostgreSQL server. Choosing your own catalog asks which one it is (AWS Glue, Amazon S3 Tables or another REST catalog) and shows the fields that one needs.

## Connection Settings

These are the settings for any REST catalog. For AWS Glue and Amazon S3 Tables the form asks for less, because it works out the address: see [AWS Glue](#example-aws-glue) and [Amazon S3 Tables](#example-amazon-s3-tables).

| Field | What it is |
|---|---|
| Catalog type | `rest` — the Iceberg REST catalog spec. It is the only type supported today. |
| Catalog address | The REST endpoint, e.g. `https://polaris.example.com/api/catalog`. `https` only. |
| Warehouse | The warehouse or catalog name your server expects, e.g. `opteryx_fixture` or `bl://projects/…/catalogs/…`. |
| `oauth2-server-uri` | The address that exchanges an OAuth2 client credential for a token. `https` only. |
| `scope` | The OAuth2 scope to ask for. |
| `auth` | Google sign-in with Opteryx's own identity. It works only with [BigLake](#example-google-biglake). |
| `header.X-Iceberg-Access-Delegation` | How the catalog gives access to its files. |
| `header.x-goog-user-project` | The Google Cloud project to bill for catalog requests. |
| `aws` | The region and access key ID for [AWS Glue](#example-aws-glue) or [Amazon S3 Tables](#example-amazon-s3-tables). |

These are the only settings Opteryx accepts. Any other setting is refused when you save, including other [PyIceberg](https://py.iceberg.apache.org/configuration/) properties and other HTTP headers. The form shows the common settings; enter the rest in the raw JSON editor beside it.

## Authentication

Two modes, and the difference is whether Opteryx stores a secret.

**Ambient** — Opteryx authenticates as its own service identity. Nothing is stored. The connection form shows you the identity to allowlist in your catalog. This is the right mode for a catalog that already understands Google identities, such as BigLake.

**Stored** — you hand over a secret. It is encrypted with envelope encryption under a KMS key before it touches storage; only the ciphertext is persisted, and it is never returned by the API or rendered back into the form — not to you either. A stored credential is write-only, so rotating a secret means typing the new one in full rather than editing the old one.

A stored secret is used as the setting you choose — `token` for a bearer token, `credential` for the OAuth2 client-credentials flow (`<client-id>:<client-secret>`), or `aws.secret-access-key` for an AWS secret access key. Exactly one secret is stored per binding.

You can edit and test the other settings without entering the secret again. If you change where it's sent or whose it is, such as the catalog address or the AWS access key ID, you have to enter it again.

## Test the Connection

Both the New workspace form and the Catalog settings panel have a **Test connection** button, and it is worth using before you commit — the storage choice is permanent, so the answer should arrive while the decision is still reversible.

The test reports one of a fixed set of outcomes — reachable, DNS failure, TLS failure, authorization rejected, not found, timeout, blocked address, files refused, files in another region, no credential for the files. It never shows text from your catalog — a REST catalog can echo a bearer token back inside an error body, which is not something to put on a screen or in a log — so a failure gives you the category and not your catalog's own message. The detail behind an authorization rejected is in your catalog's logs.

With a stored credential, the test also reads the start of one table's file, because a credential that can list tables can't always read them. If it finds no file it can check, such as in an empty catalog, it connects and says that file access wasn't tested.

One honest caveat: an **ambient** test is reported as inconclusive. The service that runs the test and the engine that runs your queries authenticate as different identities, so a green tick proves the address is reachable and well-formed, not that the query engine may read your catalog. A stored-credential test exercises the real credential and does not carry that caveat. For an ambient binding, the thing that settles it is running a query.

## Refreshing the Dataset List

Queries always go straight to your catalog, so a table is queryable the moment your catalog has it. **Listing** is separate: the Studio dataset tree and the [OData](/docs/guides/querying-via-odata) service document read a stored list of names, schemas, and statistics that Opteryx projects from your catalog.

That list is refreshed only when someone presses **Refresh dataset list**. Nothing refreshes it automatically — not on page load, not after a settings change, not on a lookup miss. A refresh lists every namespace in your catalog and then loads every table it finds, which is a real cost against your catalog and possibly on your bill, so the decision stays with you. The panel states how old the list is, and a "dataset not found" error on a connected workspace says the same thing and recommends a refresh.

Refresh after you create, rename, or drop tables — or whenever you want the tree to match reality.

If your catalog cannot be reached, the refresh fails and the stored list is left exactly as it was.

## Grants Take Time to Reach Opteryx

A grant you make is not visible to Opteryx immediately, and the delay is longer than IAM's own. Opteryx authenticates with a token that carries its group memberships **as they were when the token was issued**, so a newly granted identity is not seen until that token expires and a new one is issued — up to an hour.

Underneath that, IAM takes its own few minutes, and permissions do not all become active together. In testing, one query failed on four different permissions in turn, minutes apart, as each landed: the auth scope, then `serviceusage.services.use`, then `biglake.tables.get`, then `storage.objects.get` on the data files.

So after granting, expect the first queries to fail, and read the errors rather than changing settings:

- **The error changes between attempts** — grants are still landing. Wait.
- **The error is identical for an hour** — something is genuinely missing. Match the message in [Troubleshooting](#troubleshooting).

If you have granted everything and only the data-file read still fails (`Parquet pipeline error: HTTP 403`), the grants are correct and Opteryx is holding a token issued before them. That clears on its own.

## Querying

Nothing special. The workspace name is the first identifier, your Iceberg namespace and table follow:

```sql
SELECT event_id, event_ts, country
  FROM polaris_test.interop_ns.events
 WHERE event_id >= 400000 AND event_id < 400010;
```

`EXPLAIN ANALYZE` reports what was skipped, so you can confirm Iceberg statistics are doing their job:

```
Parquet Read   polaris_test.interop_ns.events   est_rows 50000   rows 10   94 ms
OPTIMIZATIONS
├─ files pruned                          applied 4×
├─ predicate pushdown into scan          applied
```

[Access policies](/docs/core-concepts/access-and-permissions) apply exactly as they do to Opteryx-hosted workspaces — the connected catalog is a source of tables, not a bypass of permissions.

## Allowing Writes

Opteryx can't write to AWS Glue or Amazon S3 Tables. Any statement that would change one of those catalogs is refused, whatever this setting says, and in Studio the switch reads **Not supported**.

Opteryx only reads any other connected catalog until a workspace owner turns writes on:

```sql
ALTER WORKSPACE polaris_test SET writes TO ON;
```

In Studio, it's the **Allow writes** switch on the workspace's Metastore card in Manage workspaces. Owners can change it, and everyone else who can see the workspace can see whether it's on. Turn it off again with `SET writes TO OFF`.

With writes on, these statements work on your Iceberg tables:

- `CREATE SCHEMA` and `DROP SCHEMA`
- `CREATE TABLE`, `CREATE TABLE … AS SELECT` and `CREATE OR REPLACE TABLE … AS SELECT`
- `INSERT INTO`, `UPDATE`, `DELETE` and `MERGE`
- `TRUNCATE TABLE` and `DROP TABLE`
- `ALTER TABLE`, to add, drop, rename or widen columns, set a sort order with `CLUSTER BY`, or rename the table. `ADD COLUMN` doesn't accept a default value, and a table with triggers can't be renamed.
- `OPTIMIZE TABLE`, which merges small data files and removes deleted rows from them
- `CREATE MATERIALIZED VIEW`, `CREATE TASK` and `CREATE TRIGGER`

The first `UPDATE`, `DELETE` or `MERGE` that removes a row upgrades a format-version 2 table to version 3. **Iceberg can't undo that**, so check first that every other engine using the table can read version 3.

Writes to partitioned tables, nested columns or version 1 tables don't work.

Turning writes on isn't the only thing a write needs:

- **The person running it needs a role that allows it**, exactly as in an Opteryx-hosted workspace. The setting grants nobody anything.
- **The credential Opteryx uses needs write access** in your catalog. If your catalog refuses, the error says so and includes its message.
- **Opteryx's own identity needs write access to the storage**, because it writes the data files itself.

With writes off, a write fails before its query runs, and the error gives an owner the statement to run.

### Materialized Views, Tasks and Triggers

An Iceberg catalog has nowhere to keep these definitions, so Opteryx keeps them with your workspace. A materialized view's rows are an ordinary Iceberg table in your catalog.

**Only commits made through Opteryx fire a trigger or refresh a materialized view.** Opteryx doesn't watch your catalog, so a commit from Spark or another engine fires nothing. Its rows are picked up by the next run that something else starts. If other engines write to a table, use a scheduled task that doesn't take a window.

### Expiring Old Snapshots

Each change leaves the files it replaced in your storage, so that earlier snapshots can still be read. To have Opteryx remove old snapshots, an owner can turn on a second setting:

```sql
ALTER WORKSPACE polaris_test SET expire_snapshots TO ON;
```

Each `OPTIMIZE TABLE` then also removes the table's expired snapshots and deletes the files only they used, and Opteryx runs one on each table about once a day. **This can't be undone.** [`expire_snapshots`](/docs/reference/sql/statements/alter-workspace#expire-snapshots) covers what expires.

## Example: Apache Polaris

[Apache Polaris](https://polaris.apache.org/) implements the REST spec's OAuth2 client-credentials flow, so all you store is a principal's client secret — the token exchange is handled for you.

```json
{
  "catalog_type": "rest",
  "uri": "https://polaris.example.com/api/catalog",
  "oauth2-server-uri": "https://polaris.example.com/api/catalog/v1/oauth/tokens",
  "warehouse": "opteryx_fixture",
  "scope": "PRINCIPAL_ROLE:ALL",
  "header.X-Iceberg-Access-Delegation": ""
}
```

This is for a catalog whose files are in Google Cloud Storage. If they're in S3, leave out the last setting: see [Other Catalogs With Files in S3](#other-catalogs-with-files-in-s3).

Auth mode **stored**, with the secret delivered as `credential` and the value in `<client-id>:<client-secret>` form.

Three settings worth explaining:

- **`oauth2-server-uri` is explicit.** Left out, the client guesses the token endpoint from `uri` and warns about it. That fallback is being removed, so setting it now is what keeps the binding working later.
- **`scope`** is Polaris's own principal-role scope; without it the token carries no role.
- **`header.X-Iceberg-Access-Delegation` is deliberately empty.** It opts out of Polaris credential vending, so Polaris serves metadata only and Opteryx reads the data files with its own identity. Leave it out and the client asks for vended credentials by default.

Grant the principal read-only access unless you plan to [allow writes](#allowing-writes). Opteryx doesn't write to your catalog until an owner turns that on.

## Example: Google BigLake

BigLake's Iceberg REST catalog authenticates with Google credentials, so this is the ambient case — no secret is stored at all.

```json
{
  "catalog_type": "rest",
  "uri": "https://biglake.googleapis.com/iceberg/v1/restcatalog",
  "warehouse": "gs://YOUR-WAREHOUSE-BUCKET",
  "auth": { "type": "google", "google": { "scopes": ["https://www.googleapis.com/auth/cloud-platform"] } },
  "header.x-goog-user-project": "PROJECT"
}
```

The `warehouse` takes one of two forms, depending on how your catalog was created. A single-bucket catalog (`CATALOG_TYPE_GCS_BUCKET`, whose name *is* the bucket name) uses `gs://BUCKET`. A multi-bucket catalog (`CATALOG_TYPE_BIGLAKE`) uses `bl://projects/PROJECT/catalogs/CATALOG`.

`auth.google.scopes` is not optional in practice. The field is labelled optional and shows the value below as grey placeholder text — that grey is an example, not a value. Leave it empty and the connection fails at authentication with `invalid_scope`.

`header.x-goog-user-project` sets the project billed for the catalog requests.

### Grants

Three roles, and all three are needed. Replace `OPTERYX_IDENTITY` with the identity shown in the connection form:

```bash
gcloud projects add-iam-policy-binding PROJECT \
  --member="OPTERYX_IDENTITY" --role="roles/biglake.viewer"

gcloud projects add-iam-policy-binding PROJECT \
  --member="OPTERYX_IDENTITY" --role="roles/serviceusage.serviceUsageConsumer"

gcloud storage buckets add-iam-policy-binding gs://YOUR-WAREHOUSE-BUCKET \
  --member="OPTERYX_IDENTITY" --role="roles/storage.objectViewer"
```

`serviceusage.serviceUsageConsumer` is the one people miss, and it is invisible until you try. The BigLake API attributes each call to a project, and a caller from outside that project must be permitted to use it. Anyone testing from inside their own project never sees this, because a project's own members can always use it — it appears only once the caller is genuinely external, which Opteryx always is.

Grant access only to the bucket that holds your warehouse, not to the whole project. Opteryx reads Google Cloud Storage with one identity, which it uses for all customers.

If your organization enforces `iam.allowedPolicyMemberDomains`, these grants are refused before IAM evaluates them, because the identity is outside your organization. Add Opteryx's customer ID to the allowed values first.

## Example: AWS Glue

Opteryx reads Glue with an access key that you make for it.

1. In AWS, create an IAM user for Opteryx and attach the policy below. Replace the region, the account ID and the bucket name.
2. Create an access key for that user.
3. In Studio's New workspace form, choose your own Iceberg catalog, then **AWS Glue**.
4. Enter the AWS region, your 12-digit AWS account ID, the access key ID and the secret access key.
5. Press **Test connection**, then create the workspace.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "glue:GetCatalog",
        "glue:GetDatabase",
        "glue:GetDatabases",
        "glue:GetTable",
        "glue:GetTables"
      ],
      "Resource": [
        "arn:aws:glue:us-east-1:111122223333:catalog",
        "arn:aws:glue:us-east-1:111122223333:database/*",
        "arn:aws:glue:us-east-1:111122223333:table/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-TABLE-BUCKET/*"
    }
  ]
}
```

A Glue database is the namespace in a query: `SELECT … FROM my_workspace.my_database.my_table`. Only Iceberg tables can be queried. Glue can hold other formats, and those won't open.

## Example: Amazon S3 Tables

The steps are the same as for [AWS Glue](#example-aws-glue), but choose **Amazon S3 Tables** and enter the table bucket's ARN in place of the region and account ID. The ARN contains both. One workspace reads one table bucket.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3tables:GetTableBucket",
        "s3tables:GetNamespace",
        "s3tables:ListNamespaces",
        "s3tables:ListTables"
      ],
      "Resource": "arn:aws:s3tables:us-east-1:111122223333:bucket/my-table-bucket"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3tables:GetTable",
        "s3tables:GetTableMetadataLocation",
        "s3tables:GetTableData"
      ],
      "Resource": "arn:aws:s3tables:us-east-1:111122223333:bucket/my-table-bucket/table/*"
    }
  ]
}
```

## What to Know About AWS

- **AWS charges you for data that leaves AWS.** Opteryx runs on Google Cloud, so everything a query reads from your S3 bucket is billed to you as transfer out to the internet. A query fetches only the columns and row groups it needs, still compressed. AWS gives each account [100 GB a month free](https://aws.amazon.com/ec2/pricing/on-demand/). If you often scan whole large tables, it can be cheaper to run [Opteryx Core](/docs/guides/querying-iceberg) inside AWS.
- **Opteryx only reads.** Leave write permissions out of the policy: Opteryx never uses them.
- **The access key works until you delete it.** Use one IAM user for Opteryx and nothing else, so you can remove its access without affecting anything. Signing in with an IAM role isn't supported.
- **One region for each workspace.** The tables' files must be in the same region as the catalog. For tables in two regions, create two workspaces, which one query can join.
- **Commercial regions only.** AWS GovCloud and the China regions aren't supported.
- **Files encrypted with your own KMS key** need more permissions on that key: `kms:Decrypt`, and for S3 Tables also [`kms:GenerateDataKey`](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables-kms-permissions.html). We haven't tested this.
- **AWS Lake Formation:** if it governs your tables, the IAM user needs its grants too. We haven't tested this.

## Other Catalogs With Files in S3

A REST catalog outside AWS, such as Apache Polaris, can keep its files in S3. Opteryx reads them with temporary credentials that the catalog supplies for each table, which Iceberg calls **credential vending**. Opteryx asks for them automatically, so:

- turn on credential vending in your catalog
- don't set `header.X-Iceberg-Access-Delegation` to an empty value, because that turns it off

The files must be in AWS's own S3. An S3-compatible store isn't supported here. If the catalog supplies no credentials, the connection test says so and the tables can't be read.

## Rotating a Credential

For AWS, create a second access key for the same IAM user, save its ID and secret in the Catalog settings panel, run a query, then delete the old key in AWS.

Publish the new secret through the Catalog settings panel, or `PUT` the binding again. Every write bumps the binding's version, and every worker rebuilds its connection on the next query that touches the workspace — no restart, no redeploy, no window where queries fail.

That applies to the binding's own settings and to a **stored** secret. It does not apply to **ambient** mode, where there is no secret to rotate: changing what the ambient identity is allowed to do is a change in *your* IAM, not a binding write, so nothing here notices it and the timing in [Grants Take Time to Reach Opteryx](#grants-take-time-to-reach-opteryx) applies instead.

Rotate at your catalog first if the old secret must stop working immediately: a revoked client secret stops new tokens being issued, but an already-issued bearer token stays valid until it expires. That is how OAuth2 is specified, not a gap in Opteryx.

## Doing It Through the API

Everything in Studio is the [Control API](/docs/reference/api/control-api). Get a token first, exactly as in [Running a Query via the API](/docs/guides/running-a-query-via-the-api).

| Call | Purpose | Who |
|---|---|---|
| `GET /v1/catalog-kinds` | Catalog types this deployment offers, the fields each wants, and the ambient identity to allowlist | Any token |
| `POST /v1/catalog-connections/test` | Test a draft connection before the workspace exists | Account member |
| `GET /v1/workspaces/{name}/catalog` | Read the binding — never the credential | Owner or admin |
| `PUT /v1/workspaces/{name}/catalog` | Create or replace the binding | Owner |
| `POST /v1/workspaces/{name}/catalog/test` | Test the saved binding | Owner or admin |
| `POST /v1/workspaces/{name}/catalog/sync` | Refresh the dataset list | Owner or admin |
| `DELETE /v1/workspaces/{name}/catalog` | Remove the binding | Owner |

Binding a workspace to Polaris:

```bash
curl -X PUT https://control.opteryx.app/v1/workspaces/analytics/catalog \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYwNzA3IiwidHlwIjoiSldUIn0...' \
  -H 'Content-Type: application/json' \
  -d '{
        "kind": "iceberg",
        "config": {
          "catalog_type": "rest",
          "uri": "https://polaris.example.com/api/catalog",
          "oauth2-server-uri": "https://polaris.example.com/api/catalog/v1/oauth/tokens",
          "warehouse": "opteryx_fixture",
          "scope": "PRINCIPAL_ROLE:ALL",
          "header.X-Iceberg-Access-Delegation": ""
        },
        "auth": {
          "mode": "stored",
          "secret": "CLIENT_ID:CLIENT_SECRET",
          "inject_as": "credential"
        }
      }'
```

```json
{ "workspace": "analytics", "bound": true, "kind": "iceberg", "version": 1755648000000 }
```

For AWS Glue, the same call takes this body. For S3 Tables, use `https://s3tables.us-east-1.amazonaws.com/iceberg` and the table bucket's ARN as the `warehouse`. The address has to match `aws.region` exactly, and the secret goes in `auth`, never in `config`:

```json
{
  "kind": "iceberg",
  "config": {
    "catalog_type": "rest",
    "uri": "https://glue.us-east-1.amazonaws.com/iceberg",
    "warehouse": "111122223333",
    "aws": { "region": "us-east-1", "access-key-id": "AKIAIOSFODNN7EXAMPLE" }
  },
  "auth": {
    "mode": "stored",
    "secret": "SECRET_ACCESS_KEY",
    "inject_as": "aws.secret-access-key"
  }
}
```

The workspace must already exist and have an owner, and the caller must be one of them.

Reading it back returns the config and the auth *mode*, never the ciphertext, plus when the dataset list was last refreshed:

```bash
curl https://control.opteryx.app/v1/workspaces/analytics/catalog \
  -H 'Authorization: Bearer eyJ...'
```

```json
{
  "workspace": "analytics",
  "bound": true,
  "kind": "iceberg",
  "config": { "catalog_type": "rest", "uri": "https://polaris.example.com/api/catalog", "warehouse": "opteryx_fixture" },
  "auth": { "mode": "stored", "kms_key": "projects/…/cryptoKeys/…", "inject_as": "credential" },
  "version": 1755648000000,
  "updated_by": "you@example.com",
  "listing_synced_at_ms": 1755648120000,
  "listing_count": 42,
  "writes": false,
  "writes_supported": true
}
```

`writes_supported` is `false` for AWS Glue and Amazon S3 Tables, which Opteryx never writes to. `writes` is whether Opteryx may write to the catalog. It's reported here but not set here: a config containing `access` is refused, and [`ALTER WORKSPACE … SET writes`](/docs/reference/sql/statements/alter-workspace#writes) changes it.

Refreshing the dataset list reports what changed:

```bash
curl -X POST https://control.opteryx.app/v1/workspaces/analytics/catalog/sync \
  -H 'Authorization: Bearer eyJ...'
```

```json
{ "workspace": "analytics", "added": 3, "removed": 0, "updated": 1, "total": 42, "unreadable": 0, "duration_ms": 4120 }
```

`unreadable` counts tables your catalog listed but would not open — usually a permissions gap on those specific tables, or a type Opteryx doesn't read. They keep whatever detail an earlier refresh stored.

There is no SQL for the connection itself. There is no `ALTER WORKSPACE … SET CATALOG`, deliberately: a binding write can carry a secret, and secrets in query text end up wherever query text goes. Allowing writes carries no secret, so it is SQL.

## Billing

Query and processing charges are the same as for any workspace — see the [Cost Model](/docs/core-concepts/cost-model). Storage never appears on your bill for a connected workspace, because Opteryx stores nothing. Your catalog provider bills you for what Opteryx asks of them, which is one reason the dataset-list refresh is yours to trigger. For files in S3, that includes [data leaving AWS](#what-to-know-about-aws).

## Troubleshooting

**A permission error, and you have granted everything.** Match the message — each one names a different missing piece, and they surface in this order:

| Message contains | What it means |
|---|---|
| `invalid_scope` | Google auth scopes is empty. Set it to `https://www.googleapis.com/auth/cloud-platform`. |
| `Caller does not have required permission to use project` | `roles/serviceusage.serviceUsageConsumer` on the project. |
| `biglake.catalogs.get denied` | `roles/biglake.viewer` on the project. |
| `biglake.tables.get denied` | `roles/biglake.viewer` again — the grant is right, it has not reached Opteryx yet. |
| `storage.objects.get denied` | `roles/storage.objectViewer` on the warehouse bucket. |
| `Parquet pipeline error: HTTP 403` | The data files, read after the catalog. The last to clear, and usually a token that predates your grant. |

**"… is connected to its Iceberg catalog read-only, so nothing was changed."** Writes are off, which is the default. A workspace owner can [allow them](#allowing-writes).

**"… Opteryx reads this catalog but does not write to it, so nothing was changed."** The workspace is connected to AWS Glue or Amazon S3 Tables, which Opteryx only reads.

**The connection test fails for a catalog on AWS.**

| Message | What to do |
|---|---|
| AWS refused the access key | Check the key ID and secret, that the key is active, and that its policy allows the `glue:` or `s3tables:` actions above. |
| The credential can't read the tables' files | Allow `s3:GetObject` on the tables' bucket, or `s3tables:GetTableData` for S3 Tables. For encrypted files, allow the KMS actions too. |
| The tables' files are not in the region | Connect a workspace in the region that holds the files. |
| The catalog didn't supply a credential for its S3 files | Turn on [credential vending](#other-catalogs-with-files-in-s3) in the catalog. |

**"Dataset not found" on a table you know exists.** The dataset list is stale, or the table is outside the namespaces your credential can list. Refresh the dataset list; the error tells you how old it is.

**The connection test says the address is blocked.** The address is `http`, or it resolves to a private or loopback range. Opteryx only connects to public `https` endpoints.

**Queries fail with an authorization error after a rotation at your catalog.** The stored secret is no longer valid. Publish the new one through the Catalog settings panel — the fix is a binding write, not a redeploy.

**A column is missing or a table won't open.** Most nested columns are read: `struct` and `map` columns as JSON text, and lists of plain values as arrays. A `map` with non-string keys, a list of lists, and a list of dates, timestamps or other non-basic types aren't. A table whose schema is entirely unreadable shows in the list with no columns and fails at query time.

**Everything worked and then a whole namespace vanished from the tree.** Refresh the dataset list — the tree shows the last projection, not live state.

## See Also

- [Connecting a PostgreSQL database](/docs/guides/connecting-a-postgres-database) — the other bring-your-own-storage option
