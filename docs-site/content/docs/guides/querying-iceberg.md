---
title: Querying Iceberg with Opteryx Core - Apache Iceberg Tables over S3 and GCS
description: Query Apache Iceberg tables with Opteryx Core from a REST, SQL, Hive or Glue catalog, including AWS Glue and Amazon S3 Tables. Configure storage access, register the catalog, query with SQL and time travel, and see what the reader does to keep remote scans fast. Tested on MinIO AIStor and AWS.
---

# Querying Iceberg

Opteryx Core queries [Apache Iceberg](https://iceberg.apache.org/) tables where they are. There's no export or loading step, and no second copy to keep in sync. You register a catalog once under a workspace prefix, and its tables are then queryable by name. They can be joined to anything else Opteryx can read.

Opteryx reads tables from any catalog that follows the Iceberg REST specification, which includes AWS Glue and Amazon S3 Tables. SQL and Hive catalogs go through [PyIceberg](https://py.iceberg.apache.org/). The table's files can be in S3, in an S3-compatible store, in Google Cloud Storage or on local disk.

**Tested on.** Iceberg is an open specification, and it has many implementations. Catalogs, object stores and the engines that write tables each interpret the details a little differently. We test against a range of them so that Opteryx supports the format, not just one vendor's version of it.

| Catalog | What we test |
|---|---|
| [MinIO AIStor](https://www.min.io/product/aistor) | This guide, end to end. Its built-in Iceberg REST catalog is called **AIStor Tables**. |
| [AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/access_catalog.html) | Reading tables written by Athena and DuckDB, through Glue's Iceberg REST endpoint |
| [Amazon S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html) | Reading tables written by DuckDB, through its Iceberg REST endpoint |
| [Apache Polaris](https://polaris.apache.org/) and [Google BigLake](https://cloud.google.com/biglake) | Reading tables |
| [Lakekeeper](https://lakekeeper.io/) | Regression tests |

Don't assume a catalog is unsupported because it isn't on this list. The list is what we test, not everything that works. A REST catalog has to use one of the [sign-in methods](#register-the-catalog) Opteryx supports, and the limits in [What's Supported](#whats-supported) apply to every catalog. Each catalog has its own authentication and warehouse settings. The details for Polaris, BigLake and Lakekeeper aren't covered here, so check your catalog's documentation for them.

This guide is for [Opteryx Core](/docs/getting-started/installation), the engine running in your own Python process. To connect a catalog to the hosted service instead, see [Connecting an Iceberg Catalog](/docs/guides/connecting-an-iceberg-catalog).

## What You'll Be Able to Do

By the end of this page you'll be able to:

- explain which client reads the catalog and which reads the table's files
- give Opteryx access to the storage that holds your tables
- register an Iceberg catalog and query its tables with SQL, including time travel
- check that the catalog's statistics are pruning files
- explain what the reader does to keep scans over the network fast, and which settings change it
- recognise the errors that a misconfiguration produces

## Install

```bash
pip install opteryx-core opteryx-iceberg
```

This page describes `opteryx-iceberg` 0.2.14. Upgrade if yours is older: earlier versions read a partition column as `NULL` when the data files leave it out.

`opteryx-iceberg` is a separate package because Iceberg support is optional. Reading from a REST catalog needs nothing more, including AWS Glue, Amazon S3 Tables and AIStor Tables. These do:

| To use | Also install |
|---|---|
| Writes to tables whose files are in S3 | `pip install "opteryx-iceberg[s3]"` |
| SQL, stored in SQLite | `pip install "opteryx-iceberg[pyiceberg]" sqlalchemy` |
| SQL, stored in PostgreSQL | `pip install "opteryx-iceberg[pyiceberg]" sqlalchemy psycopg2-binary` |
| Hive | `pip install "opteryx-iceberg[pyiceberg]" thrift` |

## Two Clients

Two clients do the reading, and it helps to know which one does what:

| What's read | Who reads it | Configured by |
|---|---|---|
| The catalog: namespaces, tables, schemas, snapshots | `opteryx-iceberg`'s own client for a REST catalog, PyIceberg for SQL and Hive | The `register_workspace` settings |
| Metadata files, manifest lists and manifests | Opteryx's own storage client | The process environment |
| Data files | Opteryx's own storage client | The process environment |

The catalog client only talks to the catalog. Everything else goes through the same storage client Opteryx uses for every remote read. That's the client the rest of this page is about, and it's why reads are fast.

It also means the storage identity comes from the process, not from the catalog. If the catalog's settings name a different S3 endpoint or access key, the read is refused rather than made under another identity. S3 credentials vended by the catalog aren't supported, for the same reason.

The exception is a Google Cloud Storage token. If the catalog vends one for a table, that table's files are read with the token, and the table can't be written to.

## Give Opteryx Access to Storage

### S3 and S3-compatible stores

Opteryx's S3 client doesn't use boto3. It signs each request with SigV4 as it sends it, and doesn't use presigned URLs, which Amazon S3 Tables refuses. It reads its settings from the environment:

| Variable | What it is |
|---|---|
| `AWS_S3_ENDPOINT` | For an S3-compatible store, the endpoint including the scheme, such as `https://aistor.example.net:9000`. Leave it unset for AWS. |
| `AWS_ACCESS_KEY_ID` | The access key. |
| `AWS_SECRET_ACCESS_KEY` | The secret key. |
| `AWS_SESSION_TOKEN` | The session token, if the keys are temporary. |
| `AWS_REGION` | The region that holds the files. For AIStor that's `us-east-1` unless you changed it. |

When `AWS_S3_ENDPOINT` is set, requests use **path-style addressing** (`https://host:9000/bucket/key`), which is what AIStor recommends.

Without keys in the environment, Opteryx looks for credentials in this order:

1. Web identity: `AWS_WEB_IDENTITY_TOKEN_FILE` and `AWS_ROLE_ARN`.
2. Access keys in the shared credentials file, `~/.aws/credentials`, for the profile in `AWS_PROFILE` or `default`.
3. Container credentials.
4. The EC2 instance metadata service.

One endpoint, one region and one identity apply to every `s3://` read in the process.

This is shorter than the AWS SDKs' list. AWS SSO (IAM Identity Center), profiles that use `role_arn`, and `credential_process` aren't supported.

If a source is set up but can't be used, the read stops with an error that names the setting, and no later source is tried, because it could belong to a different identity. An `AWS_PROFILE` that isn't in the shared files, or that has no keys in `~/.aws/credentials`, is an error for the same reason.

```python
import os

os.environ["AWS_S3_ENDPOINT"] = "https://aistor.example.net:9000"
os.environ["AWS_ACCESS_KEY_ID"] = "YOUR-ACCESS-KEY"
os.environ["AWS_SECRET_ACCESS_KEY"] = "YOUR-SECRET-KEY"
os.environ["AWS_REGION"] = "us-east-1"
```

A `.env` file in the working directory works too. `import opteryx` loads it if `python-dotenv` is installed. Keep keys out of source code either way.

> Be Aware: There's no separate TLS setting. Put `http://` or `https://` in `AWS_S3_ENDPOINT`. If your store uses a certificate from your own CA, point `SSL_CERT_FILE` at a bundle that includes it.

### Google Cloud Storage

`gs://` files are read with [Application Default Credentials](https://cloud.google.com/docs/authentication/application-default-credentials). That means the service account attached to the machine, or `GOOGLE_APPLICATION_CREDENTIALS` pointing at a key file. If the catalog vends a token for a table, that token is used instead.

## Register the Catalog

`register_workspace` binds a prefix to the catalog. The settings have the names PyIceberg uses:

```python
from opteryx.connectors import register_workspace
from opteryx.connectors.opteryx_connector import OpteryxConnector
from opteryx_iceberg import UnrestrictedIcebergMetastore

register_workspace(
    "lake",
    OpteryxConnector,
    catalog=UnrestrictedIcebergMetastore,
    catalog_type="rest",              # or "sql", "hive"
    uri="https://catalog.example.com",
    warehouse="my_warehouse",
    # ...any other setting your catalog needs
)
```

For a REST catalog, Opteryx's own client reads the settings. It can sign in with:

- a bearer token, in `token`
- OAuth2 client credentials, in `credential`, with `oauth2-server-uri` and `scope` if your catalog needs them
- Google credentials, in `auth`
- AWS SigV4, with `rest.sigv4-enabled`

PyIceberg's other sign-in types aren't supported for REST catalogs. For SQL and Hive catalogs, the settings go to PyIceberg's `load_catalog`.

Don't pass `workspace=` yourself, because the registered prefix fills it in.

### Example: Amazon S3 Tables

S3 Tables has an Iceberg REST endpoint in each region. The warehouse is the ARN of your table bucket:

```python
region = "us-east-1"

register_workspace(
    "s3tables",
    OpteryxConnector,
    catalog=UnrestrictedIcebergMetastore,
    catalog_type="rest",
    uri=f"https://s3tables.{region}.amazonaws.com/iceberg",
    warehouse=f"arn:aws:s3tables:{region}:111122223333:bucket/my-table-bucket",
    **{
        "rest.sigv4-enabled": "true",
        "rest.signing-name": "s3tables",
        "rest.signing-region": region,
    },
)
```

Set `AWS_REGION` to the same region, and leave `AWS_S3_ENDPOINT` unset. The keys don't go in these settings: the catalog requests and the file reads both use the AWS credentials described [above](#s3-and-s3-compatible-stores).

The identity needs these permissions:

| Permissions | On |
|---|---|
| `s3tables:GetTableBucket`, `s3tables:GetNamespace`, `s3tables:ListNamespaces`, `s3tables:ListTables` | The table bucket's ARN |
| `s3tables:GetTable`, `s3tables:GetTableMetadataLocation`, `s3tables:GetTableData` | The table bucket's ARN followed by `/table/*` |

S3 Tables has two limits:

- **Reading only.** Opteryx doesn't support writing to S3 Tables.
- **One region per process.** Table buckets in two regions need two processes.

### Example: AWS Glue

Glue's REST endpoint works the same way. The warehouse is your AWS account number:

```python
region = "us-east-1"

register_workspace(
    "glue",
    OpteryxConnector,
    catalog=UnrestrictedIcebergMetastore,
    catalog_type="rest",
    uri=f"https://glue.{region}.amazonaws.com/iceberg",
    warehouse="111122223333",
    **{
        "rest.sigv4-enabled": "true",
        "rest.signing-name": "glue",
        "rest.signing-region": region,
    },
)
```

The region and credentials work as they do for S3 Tables. The identity needs `glue:GetCatalog`, `glue:GetDatabase`, `glue:GetDatabases`, `glue:GetTable` and `glue:GetTables` on the catalog, databases and tables you query, and `s3:GetObject` on the files.

We've tested reading from Glue, not writing to it.

### Example: MinIO AIStor

AIStor serves its catalog at the `/_iceberg` path of the S3 endpoint and expects requests signed with SigV4 as service `s3tables`:

```python
import os

endpoint = os.environ["AWS_S3_ENDPOINT"]
access_key = os.environ["AWS_ACCESS_KEY_ID"]
secret_key = os.environ["AWS_SECRET_ACCESS_KEY"]

register_workspace(
    "aistor",
    OpteryxConnector,
    catalog=UnrestrictedIcebergMetastore,
    catalog_type="rest",
    uri=f"{endpoint}/_iceberg",
    warehouse="analytics",
    **{
        "rest.sigv4-enabled": "true",
        "rest.signing-name": "s3tables",
        "rest.signing-region": "us-east-1",
        "s3.endpoint": endpoint,
        "s3.access-key-id": access_key,
        "s3.secret-access-key": secret_key,
        "s3.region": "us-east-1",
    },
)
```

`warehouse` is the bare warehouse name, without `s3://`. These are the settings from [MinIO's own PyIceberg example](https://docs.min.io/aistor/developers/aistor-tables/connect-query-engines/).

AIStor's catalog also sends its own `s3.endpoint` to the client, and that value replaces the one you pass. So `AWS_S3_ENDPOINT` has to match the endpoint AIStor advertises, written the same way, because Opteryx's client does the actual reading. If you reach AIStor through a different hostname or a proxy, the reads are refused (see [Troubleshooting](#troubleshooting)).

### Example: a SQL catalog

This reads a catalog that PyIceberg keeps in a SQLite file, with the tables on local disk:

```python
register_workspace(
    "lake",
    OpteryxConnector,
    catalog=UnrestrictedIcebergMetastore,
    catalog_type="sql",
    uri="sqlite:////data/iceberg/catalog.db",
    warehouse="file:///data/iceberg/warehouse",
)
```

`uri` is the database's SQLAlchemy URL. For PostgreSQL that's `postgresql+psycopg2://user:password@host/database`.

> Warning: With `catalog_type="sql"`, PyIceberg stores the catalog's name in its metadata rows, and the workspace prefix becomes that name. The prefix you register must match the catalog name the tables were written under. That's the first argument of the `SqlCatalog("lake", ...)` or `load_catalog("lake", ...)` call that wrote them. Otherwise every table is reported as not found. REST and Hive catalogs don't have this problem.

## Query It

The workspace prefix comes first, followed by the Iceberg namespace and the table:

```python
import opteryx
import pyarrow

session = opteryx.session()
morsels = session.execute_to_morsels("""
    SELECT country, COUNT(*) AS events
      FROM aistor.weblogs.events
     WHERE event_date >= CAST('2026-10-01' AS DATE)
  GROUP BY country
  ORDER BY events DESC
""")
df = pyarrow.concat_tables(morsel.to_arrow() for morsel in morsels).to_pandas()
```

Compare a `DATE` column with a `CAST`, not a bare string. A bare string is refused as a type mismatch.

An Iceberg table works like any other table. You can join it to a local Parquet folder, a PostgreSQL table or a pandas DataFrame in the same query, or to a table in a different Iceberg catalog.

To see what the catalog holds, query the workspace's `information_schema`:

```sql
SELECT table_schema, table_name, table_record_count, table_file_count
  FROM aistor.information_schema.tables;

SHOW COLUMNS FROM aistor.weblogs.events;
```

### Time travel and history

```sql
-- the table as it was at a snapshot, or at a point in time
SELECT * FROM aistor.weblogs.events VERSION AS OF 4527393058393450;
SELECT * FROM aistor.weblogs.events TIMESTAMP AS OF '2026-10-01 00:00:00';

-- the snapshot before the current one, or a tagged snapshot
SELECT * FROM aistor.weblogs.events VERSION AS OF PREVIOUS;
SELECT * FROM aistor.weblogs.events VERSION AS OF 'release_one';

-- the commit history, and the live data files with their bounds
SHOW SNAPSHOTS FOR aistor.weblogs.events;
SHOW MANIFEST FOR aistor.weblogs.events;
```

A time-travel read uses the schema the snapshot was written under. A snapshot taken before an `ADD COLUMN` doesn't show the new column. A timestamp before the table's first commit is an error, not an empty result. A tag is matched exactly as it's spelled. A branch name is refused, because answering with the branch head would answer a different question.

`SHOW SNAPSHOTS` leaves `author`, `commit_message` and `user_created` as `NULL`, because Iceberg doesn't record them. A row-level delete shows up as `overwrite`, because that's how PyIceberg commits it.

### Check the pruning

`EXPLAIN ANALYZE` shows what the catalog's statistics let Opteryx skip:

```sql
EXPLAIN ANALYZE
SELECT * FROM aistor.weblogs.events WHERE event_id = 400017;
```

Look for `files pruned` in the output. A file whose min/max bounds can't match the filter is never opened.

## What's Supported

This is what works when you run Opteryx yourself, with `opteryx-iceberg` 0.2.14. For opteryx.app, see [what the hosted service supports](/docs/guides/connecting-an-iceberg-catalog#what-you-get-and-what-you-dont).

A connected Iceberg catalog is read-only unless you allow writes ([below](#allowing-writes)).

| Works | Doesn't |
|---|---|
| `SELECT`, joins, aggregates, `EXPLAIN` | Writes to Amazon S3 Tables |
| `CREATE TABLE`, `INSERT`, `TRUNCATE`, `DROP TABLE`, and `UPDATE`, `DELETE`, `MERGE` through a REST catalog, when writes are allowed | Writes to partitioned tables or nested columns |
| `ALTER TABLE` and `OPTIMIZE TABLE`, when writes are allowed (below) | Materialized views, tasks and triggers, unless the workspace also has an Opteryx catalog |
| File pruning from manifest bounds, row-group pruning from Parquet footers | Tables with equality delete files |
| Iceberg v1, v2 and v3 tables, partitioned or not, with position delete files and v3 deletion vectors on Parquet data files | A few nested column shapes (below) |
| Parquet, Avro and ORC data files | Iceberg views, and vended S3 credentials |
| Time travel, `SHOW SNAPSHOTS`, `SHOW MANIFEST`, `information_schema` | Columns added with a default value for existing rows |
| Columns added, dropped or renamed, and widened from `int` to `long` or `float` to `double` | Decimal columns widened after data was written |
| Nested `struct`, `map` and `list` columns | |

**A partition column inside a `struct` can read as `NULL`.** Iceberg lets a data file leave out a column the table is partitioned by, and keeps the value in the table's metadata. Opteryx fills the value in for ordinary columns, but not yet for a field inside a `struct`.

A table with equality delete files is **refused rather than read**, because reading it without applying the deletes would return deleted rows. Flink upserts write them, on version 2 and version 3 tables. Spark, Trino and Athena record deletes by position instead, and Opteryx applies those when the data files are Parquet. It refuses them on Avro and ORC data files.

Two schema changes aren't read. A table with a column that was added with a default value for existing rows is refused. So is a data file written before a decimal column was widened, such as from `decimal(9,2)` to `decimal(18,2)`.

The first `UPDATE`, `DELETE` or `MERGE` that removes a row upgrades a format-version 2 table to version 3. **Iceberg can't undo that**, so check first that every other engine using the table can read version 3.

A `struct`, a `map`, and a list of structs or maps are read as JSON text. A list of booleans, numbers or strings is read as an array. Three shapes aren't read: a `map` whose keys aren't strings, a list of lists, and a list of any other type, such as dates. A table with one of those columns can't be read, even by a query that touches only its other columns.

### Allowing writes

Writes are off by default, and a statement that would change a table is refused before its query runs.

- **On the hosted service**, a workspace owner runs `ALTER WORKSPACE <workspace> SET writes TO ON`, or uses the **Allow writes** switch in Studio. See [Allowing Writes](/docs/guides/connecting-an-iceberg-catalog#allowing-writes).
- **When you run Opteryx yourself**, pass `access="read_write"` to `register_workspace`, beside the catalog's other settings. `ALTER WORKSPACE` doesn't apply there, because the catalog has nowhere to keep the setting.

With writes on, in Opteryx Core:

- **`ALTER TABLE`** can add, drop and rename columns, widen `int` to `long` and `float` to `double`, set a sort order with `CLUSTER BY`, and rename the table. `ADD COLUMN` doesn't accept a default value.
- **`OPTIMIZE TABLE`** merges small data files and removes deleted rows from them. The old files stay in storage, so earlier snapshots can still be read.
- **Snapshot expiry** is off unless you also pass `expire_snapshots=True` to `register_workspace`. Each `OPTIMIZE TABLE` then removes expired snapshots and deletes the files only they used. **This can't be undone.** The table's own `history.expire.*` properties decide what expires. Where a table sets none, snapshots over 5 days old go. The current snapshot, and any that a tag or branch names, always stay.

### Already have Parquet files?

You don't have to rewrite them to query them as a table. PyIceberg's [`add_files`](https://py.iceberg.apache.org/api/#add-files) registers existing Parquet files with an Iceberg table without copying them.

## What the Reader Does

You don't need to know any of this to use Iceberg tables. It explains what you'll see in `EXPLAIN ANALYZE` and what the [tuning](#tuning) settings change.

- **Planning reads the manifests natively.** Each metadata file is fetched whole in one GET, with no `HEAD` first. Manifests are decoded in parallel by Rugo's native Avro reader. Planning always happens in Opteryx, so a REST catalog that offers server-side scan planning isn't asked for a plan.
- **Files are pruned before they're opened.** Manifest bounds rule out data files, and Parquet footer statistics rule out row groups inside the files that are left.
- **Footers arrive in one round trip.** The last 64 KB of every surviving file is requested at once, as concurrent suffix-range GETs. Parsed footers are cached for the life of the process.
- **Only the column chunks a query needs are fetched.** Neighbouring ranges are merged into one GET. Fetching, decompressing and decoding are pipelined, so work starts on the first chunk while later ones are still arriving.
- **Bytes in flight are capped.** Requests share one link, so Opteryx admits a request only when its bytes fit under a process-wide cap, and starts its timer only then. The cap adapts to the measured throughput.

The story behind each of these, with the measurements and how we test them, is in [Iceberg Redux](/blog/2026-10-17-iceberg-redux).

## Tuning

The defaults are what we benchmark, and most workloads shouldn't need to change them. They're environment variables:

| Variable | Default | What it does |
|---|---|---|
| `OPTERYX_HTTP_MAX_BYTES_IN_FLIGHT` | `0` (adaptive) | A fixed cap on bytes in flight across the process. `0` follows the measured throughput. |
| `PARQUET_IO_COALESCE_GAP_BYTES` | 64 KiB | The largest gap between two ranges that are still merged into one GET. |
| `PARQUET_IO_COALESCE_MAX_BYTES` | 8 MB | The largest single merged GET. |
| `PARQUET_FOOTER_CACHE_BYTES` | 256 MB | Memory for parsed Parquet footers, shared by every query in the process. |

A fixed in-flight cap is a trade-off. A cap that helped on a 100 Mbps link made the same scan **4× slower** at 1,200 Mbps, which is why the default adapts.

## Troubleshooting

**`Writing Iceberg tables to S3 needs boto3`.** Install `opteryx-iceberg[s3]`.

**`ModuleNotFoundError: Iceberg catalog type ... needs pyiceberg`.** SQL and Hive catalogs need more than the base install. See [Install](#install).

**`DatasetMetadataReadError: ... Iceberg properties name S3 endpoint ... but opteryx-core's S3 filesystem is configured for ... (AWS_S3_ENDPOINT)`.** The catalog's `s3.endpoint` doesn't match `AWS_S3_ENDPOINT`. Opteryx's own client reads the files, so the two have to agree. With AIStor, the catalog's value is the one AIStor advertises, not the one you passed, so make `AWS_S3_ENDPOINT` match it exactly.

**`DatasetMetadataReadError: ... Iceberg properties carry an S3 access key that differs from opteryx-core's credentials`.** The same check, for `s3.access-key-id` and `AWS_ACCESS_KEY_ID`. If you didn't set that key, the catalog is vending S3 credentials, which Opteryx asks for by default but can't use. Turn vending off by passing `**{"header.X-Iceberg-Access-Delegation": ""}` to `register_workspace`, and give the process its own access to the bucket.

**`IncompatibleTypesError: ... (DATE) and literal ... (VARCHAR) cannot be compared`.** Wrap the literal in `CAST('...' AS DATE)`. `DATE '...'` isn't supported.

**`DatasetReadError: No data available for the specified date`** or **`No previous version`.** The time-travel target is before the table's first snapshot. Check `SHOW SNAPSHOTS`.

**A write is refused with a message naming `gcs.oauth2.token`.** The catalog vends the storage token for that table, and Opteryx only reads with it. To write, give the process its own access to the bucket and turn vending off. For Polaris, send an empty `X-Iceberg-Access-Delegation` header.

**The catalog works, but data files return `403`.** The catalog and the files use different credentials. Check that the storage variables above are set in the process that runs the query, not only in your shell. On S3 Tables, check that the identity has `s3tables:GetTableData`. If the error says `S3 Tables does not support presigned URLs`, upgrade `opteryx-core` and `opteryx-iceberg`.

**`DatasetNotFound` for a table you can see in the catalog.** With a SQL catalog, check that the workspace prefix matches the catalog name (see the warning above). Otherwise, check the namespace.

**A table is refused with `NotImplementedError`.** The message names the cause, such as equality delete files, a nested column that isn't supported, or a column added with a default value. Compacting the table applies its deletes.

**TLS errors.** Check the scheme in `AWS_S3_ENDPOINT`. For a private CA, set `SSL_CERT_FILE`.

## Related

- [Iceberg Redux](/blog/2026-10-17-iceberg-redux): how Iceberg support was built, and how we test it
- [Connectors](/docs/guides/connectors): every way Opteryx Core reaches data
- [Connecting an Iceberg Catalog](/docs/guides/connecting-an-iceberg-catalog): Iceberg on the hosted service, with Polaris and BigLake examples
- [Read a Parquet file with Python](/docs/guides/read-a-parquet-file-with-python)
- [Read an Avro file with Python](/docs/guides/read-an-avro-file-with-python)
