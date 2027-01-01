---
title: Connecting a Catalog to Opteryx Box - AWS Glue and Amazon S3 Tables
description: Connect self-hosted Opteryx Box to your Apache Iceberg catalog, with recipes and read-only IAM policies for AWS Glue and Amazon S3 Tables.
---

# Connecting a Catalog to Opteryx Box

[Opteryx Box](/docs/guides/opteryx-box) queries the tables in your [Apache Iceberg](https://iceberg.apache.org/) catalog. You connect one by adding settings to the `.env` file from [Set Up a Lasting Deployment](/docs/guides/opteryx-box#set-up-a-lasting-deployment). Those settings reach the `api` container only if you also created the `compose.override.yaml` file described there.

Your catalog takes the place of the demo one.

## Who Reads What

The box reads two things, and each needs its own access:

| What's read | Signs in with |
|---|---|
| The catalog: the list of tables, and where their files are | The catalog's settings. For Glue and S3 Tables, the AWS credentials of the `api` container |
| The tables' files | The credentials of the `api` container, always |

So there's **one AWS identity, one region and one S3 endpoint for each box**, whoever is signed in and however many catalogs you connect. For tables in two regions, or behind two identities, run two boxes.

Credentials that a catalog hands out for S3 files aren't supported. The container needs its own access.

## Give the Box an AWS Identity

Create an IAM user for the box and nothing else, attach the policy from the recipe you're using, and create an access key. Add the key to `.env`:

```ini
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID='YOUR-ACCESS-KEY-ID'
AWS_SECRET_ACCESS_KEY='YOUR-SECRET-ACCESS-KEY'
```

To use an IAM role, leave both key settings out. The box then looks for web identity (EKS), the shared credentials file, container credentials (ECS) and the EC2 instance role, in that order. On EC2, set the instance's metadata hop limit to at least 2, or the container can't reach the role. **We haven't tested signing in with a role**, only with an access key.

AWS SSO, profiles that use `role_arn`, and `credential_process` aren't supported.

Run the box in the same region as the data. It's faster, and AWS charges for data that leaves the region.

## AWS Glue

Attach this policy, with your own region, account number and bucket:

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

Then add these to `.env`. The warehouse is your AWS account number, and the region appears three times, counting `AWS_REGION`:

```ini
OPTERYX_WORKSPACE=glue
OPTERYX_CATALOG_TYPE=rest
OPTERYX_CATALOG_URI=https://glue.us-east-1.amazonaws.com/iceberg
OPTERYX_CATALOG_WAREHOUSE=111122223333
OPTERYX_CATALOG_PROPERTIES='{"rest.sigv4-enabled":"true","rest.signing-name":"glue","rest.signing-region":"us-east-1"}'
```

[Restart and check it](#restart-and-check). A Glue database is the namespace, so a query looks like this:

```sql
SELECT * FROM glue.my_database.my_table LIMIT 10;
```

Only Iceberg tables can be queried. Glue can hold other kinds of table, and those won't open.

> Be Aware: There's also a catalog type called `glue`, which uses Glue's own API. Use `rest` unless you have a reason not to. Type `glue` ignores `AWS_REGION` when it reads the catalog, so it needs the region a second time, as `OPTERYX_CATALOG_PROPERTIES='{"glue.region":"us-east-1"}'`.

## Amazon S3 Tables

Attach this policy, with your own region, account number and table bucket:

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

Then add these to `.env`. The warehouse is the table bucket's ARN:

```ini
OPTERYX_WORKSPACE=s3tables
OPTERYX_CATALOG_TYPE=rest
OPTERYX_CATALOG_URI=https://s3tables.us-east-1.amazonaws.com/iceberg
OPTERYX_CATALOG_WAREHOUSE=arn:aws:s3tables:us-east-1:111122223333:bucket/my-table-bucket
OPTERYX_CATALOG_PROPERTIES='{"rest.sigv4-enabled":"true","rest.signing-name":"s3tables","rest.signing-region":"us-east-1"}'
```

[Restart and check it](#restart-and-check), then query it:

```sql
SELECT * FROM s3tables.my_namespace.my_table LIMIT 10;
```

## Restart and Check

```bash
docker compose up --detach
```

Sign in, and look for your tables in Studio's catalog panel. **The box starts even when it can't reach the catalog**, so an empty panel usually means a wrong setting or a missing permission. The reason is in the log:

```bash
docker compose logs api
```

Look for a line that starts `could not list catalog`. If tables are listed but a query fails with a 403, the box can read the catalog but not the tables' files.

## Connect More Than One Catalog

Number the extra catalogs from 2. Each needs its own workspace name:

```ini
OPTERYX_CATALOG_2_WORKSPACE=s3tables
OPTERYX_CATALOG_2_TYPE=rest
OPTERYX_CATALOG_2_URI=https://s3tables.us-east-1.amazonaws.com/iceberg
OPTERYX_CATALOG_2_WAREHOUSE=arn:aws:s3tables:us-east-1:111122223333:bucket/my-table-bucket
OPTERYX_CATALOG_2_PROPERTIES='{"rest.sigv4-enabled":"true","rest.signing-name":"s3tables","rest.signing-region":"us-east-1"}'
```

Don't skip a number. The box stops looking at the first gap, and ignores any catalog after it without an error.

One query can join tables from different catalogs.

## Other Catalogs

| Catalog | What we've tested |
|---|---|
| AWS Glue, Amazon S3 Tables | Live on 1 January 2027, in `us-east-1` only, with an access key. Tables written by Athena and DuckDB, including row-level deletes, updates, compaction, deletion vectors and a renamed column |
| Apache Polaris, Google BigLake | Live with an earlier version of the box, not this one |
| Hive metastore | A local stand-in, not a real server |
| PostgreSQL (an Iceberg SQL catalog) | Only that the driver is installed |
| SQLite (an Iceberg SQL catalog) | A real catalog. The demo is one |

The settings for these are in the [box's reference](https://github.com/mabel-dev/opteryx-box/blob/main/docs/reference.md#which-catalogs-work). Other Iceberg REST catalogs may work. We haven't tested them.

Some Iceberg features aren't read, such as equality deletes and views. [What's Supported](/docs/guides/querying-iceberg#whats-supported) has the list. Writing doesn't apply to the box.

We haven't tested files encrypted with your own KMS key, or tables governed by AWS Lake Formation. Both need more permissions than the policies above give.

## Parquet Files That Aren't in a Catalog

`READ_PARQUET('s3://...')` and the other `READ_*` functions read **public** files only. A private file fails with a 403, whatever access the box's AWS identity has. That's deliberate: a path typed into a query never uses the box's credentials.

To query private Parquet files, register them in an Iceberg table. PyIceberg's [`add_files`](https://py.iceberg.apache.org/api/#add-files) does that without copying them.
