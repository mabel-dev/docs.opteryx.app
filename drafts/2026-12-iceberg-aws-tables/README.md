# Iceberg on AWS: draft docs changes

Drafted 30 December 2026, hosted service added 31 December 2026. Not published. Pushing to `main` publishes `docs-site`, so nothing here goes there early.

There are two releases: **Opteryx Core**, then **the hosted service**.

**The live pages changed on 1 January 2027, after these drafts were written.** Merge the drafts into them; don't copy a draft over a live page, or those corrections are lost. Before using them:

- Take out of the drafts what is no longer true: that `ALTER TABLE` and materialized views don't work, and that the AWS credential order is the "usual" one.
- Keep the live pages' text on missing partition columns, and on the one Google identity used for all customers, unless the code has changed.
- These replacements no longer match, because the live text was corrected: in `connecting-an-iceberg-catalog.md`, the presigned URL sentence (already deleted); in `connectors.md`, the `catalog_type` and delete file paragraphs; in `opteryx-app-pages.md`, the delete file items for `query-iceberg-without-spark` and `clickhouse-cloud`.

# 1. Opteryx Core

## Publish when

1. opteryx-core and opteryx-iceberg are both released with these changes. PyPI had 26.12.4108 and 0.2.9 when this was written; neither reads S3 Tables. The draft also says that signing catalog requests needs no extra package, which is true only of the opteryx-iceberg release with its own signer (`opteryx_iceberg/sigv4.py`).
2. The released pair reads position delete files. The draft says it does. opteryx-iceberg imports `iceberg_position_deletes` from opteryx-core, so the opteryx-core release must include it.
3. `opteryx-iceberg/scripts/aws_interop.py` passes against the released versions. All 8 tables should read.

Then copy `querying-iceberg.md` over `docs-site/content/docs/guides/querying-iceberg.md` (check nobody has changed that page since), make the replacements below, and run `node scripts/validate-docs.mjs` in `docs-site`.

## `docs-site/content/docs/guides/connecting-an-iceberg-catalog.md`

The first change must also wait until the hosted service runs the new opteryx-core.

Delete:

````text
S3 Tables has a further obstacle: it refuses the presigned URLs Opteryx uses to read private `s3://` files.
````

Replace:

````text
What *does* work today is
````

with:

````text
If you can run Opteryx yourself, [Opteryx Core reads both](/docs/guides/querying-iceberg#example-amazon-s3-tables). On the hosted service, what *does* work today is
````

## `docs-site/content/docs/guides/connectors.md`

The class name and install steps were corrected in the live page on 30 December 2026.

Replace:

````text
Tables in an Apache Iceberg catalog — REST, SQL, Hive or Glue (needs
````

with:

````text
Tables in an Apache Iceberg catalog — REST (including AWS Glue and Amazon S3 Tables), SQL or Hive (needs
````

Replace:

````text
SQL, Hive and Glue catalogs, and REST catalogs that sign requests with SigV4, need
extra packages.
````

with:

````text
SQL and Hive catalogs, and writes to tables with files in S3, need extra packages.
````

Replace:

````text
`catalog_type` is any catalog that pyiceberg can load: `rest`, `sql`, `hive` or
`glue`. Every setting after `catalog=` goes to pyiceberg unchanged, including
its own `auth`, `token` and `credential` settings.
````

with:

````text
`catalog_type` is `rest`, `sql` or `hive`. AWS Glue and Amazon S3 Tables are `rest`;
[Querying Iceberg](/docs/guides/querying-iceberg#example-amazon-s3-tables) has an example
of each.
````

Replace:

````text
A table with
position or equality delete files is refused rather than read, because reading it would
return deleted rows. Spark, Flink and Trino can all write delete files. Most
nested columns (struct, map and list) can be read.
````

with:

````text
A table with
equality delete files, which Flink upserts write, is refused rather than read, because
reading it would return deleted rows. Most nested columns (struct, map and list) can be read.
````

# 2. The hosted service

## Publish when

1. The hosted live test passes for both AWS Glue and Amazon S3 Tables. `HOSTED_AWS_ICEBERG_READS_DESIGN.md` in opteryx-core says what it needs.
2. control and the website are deployed. The guide describes the AWS form, `writes_supported`, and when a saved secret has to be entered again.
3. The live test used the two IAM policies exactly as printed in the guide. They use wider resources than `aws_interop.py` does, and have not been run.
4. A Polaris catalog with files in S3 has been read. If it hasn't, take out "Other Catalogs With Files in S3", the two links to it and its troubleshooting row.

Then copy `connecting-an-iceberg-catalog.md` over `docs-site/content/docs/guides/connecting-an-iceberg-catalog.md` and run `node scripts/validate-docs.mjs` in `docs-site`. It was copied from the live page on 31 December 2026, so carry over anything changed there since, apart from the two changes in part 1, which it replaces.

## opteryx.app pages to change at the same time

[opteryx-app-pages.md](opteryx-app-pages.md) has the exact replacements for eight pages, and what to check before publishing them.
