# Iceberg on AWS: draft docs changes

Drafted 30 December 2026. Not published.

## Publish when

1. opteryx-core and opteryx-iceberg are both released with these changes. PyPI had 26.12.4108 and 0.2.9 when this was written; neither reads S3 Tables.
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
````

with:

````text
SQL and Hive catalogs, and REST catalogs that sign requests with SigV4, need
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
