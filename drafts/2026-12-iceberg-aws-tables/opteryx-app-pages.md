# opteryx.app: draft page changes for Iceberg on AWS

Drafted 1 January 2027. Not published. The claim is "AWS Glue and Amazon S3 Tables, read-only, with an access key".

## Publish when

1. Every condition in part 2 of [README.md](README.md) is met, and the guide it describes is live: these pages link to it.
2. The hosted service runs the opteryx-core and opteryx-iceberg releases that read position delete files. Until then, tables with them are still refused.
3. The live test also read a Glue or S3 Tables table through the AI assistant connection. The Claude page says that works.
4. A Polaris catalog with files in S3 has been read. If it hasn't, use this sentence in place of "Other catalogs' files can be in Google Cloud Storage, or in S3 if the catalog supplies temporary credentials.", which appears on two pages, twice on each: "Other catalogs' files must be in Google Cloud Storage."

Each old text below appears exactly once in its page. FAQ answers appear twice, on the page and in the FAQ data for search engines, and `tests/landing-seo.test.mjs` fails if they differ. On every page that has a `dateModified`, set it to the day you publish, and its `lastmod` in `static/sitemap.xml` too. Then run `make test-js`.

## `static/index.html`

Replace:

````text
Point a workspace at your REST catalog. Tables stay in your storage, which must be Google Cloud Storage for now.
````

with:

````text
Point a workspace at AWS Glue, Amazon S3 Tables or another REST catalog. Tables stay in your storage.
````

Replace:

````text
Apache Polaris and Google BigLake catalogs work. AWS Glue and S3 Tables catalogs don&rsquo;t work in the hosted service today. Whichever catalog you use, the tables&rsquo; files must be in Google Cloud Storage for now, not S3.
````

with:

````text
AWS Glue, Amazon S3 Tables, Apache Polaris and Google BigLake catalogs work. Glue and S3 Tables connect with an AWS access key and are read-only. Other catalogs&rsquo; files can be in Google Cloud Storage, or in S3 if the catalog supplies temporary credentials.
````

Replace, in the FAQ data:

````text
Apache Polaris and Google BigLake catalogs work. AWS Glue and S3 Tables catalogs don’t work in the hosted service today. Whichever catalog you use, the tables’ files must be in Google Cloud Storage for now, not S3.
````

with:

````text
AWS Glue, Amazon S3 Tables, Apache Polaris and Google BigLake catalogs work. Glue and S3 Tables connect with an AWS access key and are read-only. Other catalogs’ files can be in Google Cloud Storage, or in S3 if the catalog supplies temporary credentials.
````

Replace, in both places:

````text
It applies v3 deletion vectors, but refuses tables with position or equality delete files. If you allow writes, it can create unpartitioned tables, and insert, update, delete and merge their rows.
````

with:

````text
It applies position delete files and v3 deletion vectors, but refuses tables with equality delete files. In catalogs other than Glue and S3 Tables, if you allow writes, it can create unpartitioned tables, and insert, update, delete and merge their rows.
````

## `static/use/query-iceberg-without-spark/index.html`

Replace:

````text
Create a workspace that points at your REST catalog, then query it in the browser or over an API.
````

with:

````text
Create a workspace that points at AWS Glue, Amazon S3 Tables or another REST catalog, then query it in the browser or over an API.
````

Replace:

````text
including v3 deletion vectors on Parquet files.
````

with:

````text
including position delete files and v3 deletion vectors on Parquet files.
````

Replace:

````text
if you allow writes. Catalogs are read-only until you do.
````

with:

````text
if you allow writes. Catalogs are read-only until you do, and the hosted service only ever reads AWS Glue and S3 Tables.
````

Replace:

````text
<li><strong>Iceberg tables with files in S3</strong> in the hosted service, whichever catalog you use. That includes AWS Glue and S3 Tables. The Python package reads all of these.</li>
````

with:

````text
<li><strong>Writes to AWS Glue and S3 Tables</strong> from the hosted service.</li>
````

Replace:

````text
<strong>Tables with position or equality delete files.</strong> Spark, Flink and Trino can write these when they delete or update rows.
````

with:

````text
<strong>Tables with equality delete files.</strong> Flink upserts write these.
````

Replace:

````text
The hosted service connects to Iceberg REST catalogs that use a bearer token, OAuth2 client credentials or Google authentication. The guides cover Apache Polaris and Google BigLake. It also needs permission to read the storage that holds the table&rsquo;s files. Those files must be in Google Cloud Storage for now, not S3.
````

with:

````text
The hosted service reads AWS Glue and Amazon S3 Tables with an AWS access key. It also connects to Iceberg REST catalogs that use a bearer token, OAuth2 client credentials or Google authentication, such as Apache Polaris and Google BigLake. Other catalogs&rsquo; files can be in Google Cloud Storage, or in S3 if the catalog supplies temporary credentials. If the files are in S3, AWS charges you for the data that queries transfer out.
````

Replace, in the FAQ data:

````text
The hosted service connects to Iceberg REST catalogs that use a bearer token, OAuth2 client credentials or Google authentication. The guides cover Apache Polaris and Google BigLake. It also needs permission to read the storage that holds the table’s files. Those files must be in Google Cloud Storage for now, not S3.
````

with:

````text
The hosted service reads AWS Glue and Amazon S3 Tables with an AWS access key. It also connects to Iceberg REST catalogs that use a bearer token, OAuth2 client credentials or Google authentication, such as Apache Polaris and Google BigLake. Other catalogs’ files can be in Google Cloud Storage, or in S3 if the catalog supplies temporary credentials. If the files are in S3, AWS charges you for the data that queries transfer out.
````

## `static/use/query-s3-without-athena/index.html`

Replace:

````text
<strong>Your tables are already in AWS Glue.</strong> Opteryx can&rsquo;t connect to Glue today, so stay with Athena.
````

with:

````text
<strong>Your AWS Glue tables aren&rsquo;t Iceberg, or you need to write to them.</strong> Opteryx can <a href="/use/query-iceberg-without-spark/">read Iceberg tables in Glue</a>, but not other formats, so stay with Athena.
````

## `static/use/claude-data-lake/index.html`

Replace, in both places:

````text
If your files are in Google Cloud Storage and managed by an Iceberg REST catalog, connect the catalog instead and nothing is copied.
````

with:

````text
If your files are Iceberg tables in AWS Glue, Amazon S3 Tables or another REST catalog, connect the catalog instead and nothing is copied.
````

## `static/compare/athena/index.html`

Replace:

````text
Built in; a workspace can instead point at your Iceberg REST catalog, read-only unless its owner allows writes. AWS Glue, S3 Tables and Iceberg tables with files in S3 don&rsquo;t work today
````

with:

````text
Built in; a workspace can instead point at AWS Glue or Amazon S3 Tables, read-only and with an access key, or at another Iceberg REST catalog, read-only unless its owner allows writes
````

Replace:

````text
plus tables in an Iceberg REST catalog whose files are in Google Cloud Storage, which it can also write to if you allow it
````

with:

````text
plus Iceberg tables in AWS Glue, Amazon S3 Tables or another REST catalog. It can write to Iceberg tables if you allow it, but not in Glue or S3 Tables
````

Replace:

````text
<strong>Your tables are in Glue or S3 Tables, or you write to partitioned Iceberg tables.</strong> Opteryx can&rsquo;t connect to Glue or S3 Tables today. In the Iceberg catalogs it does connect to, it can insert, update, delete and merge rows if you allow writes, but not in partitioned tables.
````

with:

````text
<strong>Your Glue tables aren&rsquo;t Iceberg, or you write to Glue, S3 Tables or partitioned Iceberg tables.</strong> In Glue and S3 Tables, Opteryx only reads, and only Iceberg tables. In other Iceberg catalogs it can insert, update, delete and merge rows if you allow writes, but not in partitioned tables.
````

Replace:

````text
If your tables are already in Glue, Athena is the better fit, because Opteryx can&rsquo;t connect to Glue today.
````

with:

````text
If your tables are already in Glue, Opteryx can read the Iceberg ones. For other formats, or to write to them, Athena is the better fit.
````

Replace, in the FAQ data:

````text
If your tables are already in Glue, Athena is the better fit, because Opteryx can’t connect to Glue today.
````

with:

````text
If your tables are already in Glue, Opteryx can read the Iceberg ones. For other formats, or to write to them, Athena is the better fit.
````

## `static/compare/motherduck/index.html`

Replace:

````text
you already use DuckDB, need AWS Glue or S3 Tables, or need
````

with:

````text
you already use DuckDB, need to write to AWS Glue or S3 Tables, or need
````

Replace:

````text
Iceberg REST catalogs, including Polaris and BigLake, read-only unless you allow writes. AWS Glue, S3 Tables, tables with files in S3, and tables with position or equality delete files don&rsquo;t work today
````

with:

````text
AWS Glue and S3 Tables, read-only, with an access key. Other Iceberg REST catalogs, including Polaris and BigLake, read-only unless you allow writes. Tables with equality delete files don&rsquo;t work today
````

Replace:

````text
<strong>Your Iceberg tables are in AWS Glue or S3 Tables.</strong> MotherDuck reads and writes both. Hosted Opteryx can&rsquo;t connect to either today.
````

with:

````text
<strong>You write to Iceberg tables in AWS Glue or S3 Tables.</strong> MotherDuck reads and writes both. Hosted Opteryx only reads them.
````

Replace:

````text
MotherDuck reads and writes both. The hosted Opteryx service can&rsquo;t connect to either today.
````

with:

````text
Both do. MotherDuck reads and writes them. The hosted Opteryx service only reads them, with an AWS access key.
````

Replace, in the FAQ data:

````text
MotherDuck reads and writes both. The hosted Opteryx service can’t connect to either today.
````

with:

````text
Both do. MotherDuck reads and writes them. The hosted Opteryx service only reads them, with an AWS access key.
````

## `static/compare/clickhouse-cloud/index.html`

Replace:

````text
Iceberg REST catalogs, including Polaris and BigLake, read-only unless you allow writes. AWS Glue, S3 Tables, tables with files in S3, and tables with position or equality delete files don&rsquo;t work today
````

with:

````text
AWS Glue and S3 Tables, read-only, with an access key. Other Iceberg REST catalogs, including Polaris and BigLake, read-only unless you allow writes. Tables with equality delete files don&rsquo;t work today
````

Replace:

````text
<strong>Your Iceberg tables are in AWS Glue, or have delete files.</strong> ClickHouse can read both. Hosted Opteryx can&rsquo;t today.
````

with:

````text
<strong>Your Iceberg tables have equality delete files.</strong> ClickHouse can read them. Hosted Opteryx can&rsquo;t today.
````

## `static/compare/snowflake/index.html`

Replace:

````text
Iceberg tables through a REST catalog, if their files are in Google Cloud Storage
````

with:

````text
Iceberg tables in AWS Glue, Amazon S3 Tables or another REST catalog
````
