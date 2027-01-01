---
title: Running Opteryx Box Safely - Security, Limits and Troubleshooting
description: Secure a self-hosted Opteryx Box with a private network, TLS, a strong password and read-only access. Includes its known limits and fixes for common problems.
---

# Running Opteryx Box Safely

[Opteryx Box](/docs/guides/opteryx-box) has one password, and whoever has it can query everything the box can read. This page covers how to protect it, what it doesn't do, and what to check when something goes wrong.

## Checklist

1. Keep the box on a private network.
2. Put TLS in front of it.
3. Use a long, random password.
4. Turn off local reads.
5. Give the box read-only access to only the data it needs.

### Keep It on a Private Network

Make the box reachable only from your network or VPN. **Nothing in the box limits password guesses**, so don't put it on the public internet without something in front that does.

### Put TLS in Front

The box serves plain HTTP. Without TLS, the password and your results cross the network unencrypted. Use the reverse proxy or load balancer you already run, and point it at the `ui` container from [Set Up a Lasting Deployment](/docs/guides/opteryx-box#set-up-a-lasting-deployment). There, the box listens on `127.0.0.1:8080`, so a proxy on another machine needs that address changed in `compose.override.yaml`.

In the proxy:

- Send every path to the box.
- Set the read timeout longer than your longest query. A query sends nothing back until it finishes.
- Limit the rate of requests to `/token`, the sign-in address.

### Use a Strong Password

Generate one:

```bash
openssl rand -hex 24
```

The box logs each failed sign-in as `sign-in refused for`, so you can alert on it.

**Changing the password doesn't sign anyone out.** A browser that's signed in can stay signed in, because its sign-in lasts 30 days and is renewed while it's in use. To sign everyone out, change `OPTERYX_SIGNING_KEY` as well, then run `docker compose up --detach`.

### Turn Off Local Reads

Set `ALLOW_LOCAL_READS=0` on the `api` container. It's on by default, and while it's on, anyone signed in can use functions such as `READ_CSV` to:

- read files inside the `api` container, which can include secrets such as a generated signing key
- fetch addresses on your private network that the container can reach

With it off, those reads are refused. Your catalog's tables still work, and so do public files. If you mount secrets into the container, treat this setting as essential.

On EC2, also require IMDSv2 on the instance.

### Limit What the Box Can Read

The box refuses every statement that would change a table, and no setting turns writes on. Give it read-only access anyway, so that you aren't relying on the box alone. The [policies for Glue and S3 Tables](/docs/guides/opteryx-box-catalogs#aws-glue) allow reading and nothing else. To hide a table from the box's users, leave its files out of the policy.

## What Leaves Your Network

The box sends no telemetry, and your queries and results don't go to us.

Studio makes one outside request. Each time it opens, your browser loads the **Format** button's code from `cdn.jsdelivr.net`. The request doesn't contain your SQL or your data. If you block that address, **Format** stops working and everything else carries on. We test signing in, browsing the catalog and running queries with every other address blocked.

Some links in Studio open our public website, and only when you click them.

Building the images needs the internet. For a closed network, build them on a connected machine and copy them across.

## Limits

| Limit | What to know |
|---|---|
| One user | There are no roles, groups, single sign-on or audit log. |
| One query at a time in each API container | Others wait. You can raise [`OPTERYX_MAX_CONCURRENT_QUERIES`](/docs/guides/opteryx-box#settings), but adding containers is usually better. |
| No query timeout | A query runs until it finishes. **Cancelling it in Studio doesn't stop it on the server**, so it can hold up the queries behind it. To stop one, run `docker compose restart api`, which ends every query running there. |
| 10 minutes through the `ui` container | When `ui` passes requests on to `api`, a query that takes longer than 10 minutes fails in the browser. It carries on running on the server. |
| 100,000 rows in a result | Longer results are cut. Raise `OPTERYX_MAX_RESULT_ROWS` if you need more, but the whole result has to fit in the container's memory and in the browser tab. |
| Results last as long as the tab | Reload the page and you have to run the query again. |
| CSV and JSON downloads only | There's no Parquet download. |
| No BI connections | Excel, Power BI and other BI tools can't read from the box. |
| One AWS identity, region and endpoint | See [Who Reads What](/docs/guides/opteryx-box-catalogs#who-reads-what). |
| Public files only for `READ_*` | See [Parquet Files That Aren't in a Catalog](/docs/guides/opteryx-box-catalogs#parquet-files-that-arent-in-a-catalog). |

## Troubleshooting

Start with the log:

```bash
docker compose logs api
```

**The `api` container stops as soon as it starts.** The last line of the log says why. Usually the password is missing or shorter than 8 characters, two catalogs have the same workspace name, or `OPTERYX_SIGNING_KEY` isn't a readable private key.

**Sign-in works on the box's own machine but not from another one.** With the quick start, Studio tells the browser to find the API at `localhost`. Use the [lasting deployment](/docs/guides/opteryx-box#set-up-a-lasting-deployment), which puts both at one address.

**People are signed out unexpectedly, or sent back to sign in with the right password.** The API's signing key changed, or your API containers have different ones. Set the same `OPTERYX_SIGNING_KEY` on all of them.

**The catalog panel is empty.** The box couldn't reach the catalog, or wasn't allowed to list it. Look for `could not list catalog` in the log. A new table can take 30 seconds to appear.

**The demo tables are still there after you set up a catalog.** The settings didn't reach the container. Check that `compose.override.yaml` exists and has `env_file: .env`, then run `docker compose up --detach`.

**Tables are listed, but queries fail with a 403.** The identity can read the catalog but not the files. Allow `s3:GetObject` on the tables' bucket, or `s3tables:GetTableData` for S3 Tables.

**`READ_PARQUET('s3://...')` fails with a 403.** The file is private. See [Parquet Files That Aren't in a Catalog](/docs/guides/opteryx-box-catalogs#parquet-files-that-arent-in-a-catalog).

**`No AWS credentials found`.** There's no key in `.env`, and the container can't reach a role. On EC2, check that the metadata hop limit is at least 2.

**"Dataset cannot be found".** Use all three parts of the name: workspace, namespace and table. The workspace is the value of `OPTERYX_WORKSPACE`.

**"A workspace owner can allow writes with `ALTER WORKSPACE`".** That advice doesn't apply to the box, which is always read-only.

**A query never starts.** Another query is running, perhaps one that was cancelled in Studio. Wait for it, or restart the `api` container.

**The Format button does nothing.** The browser can't reach `cdn.jsdelivr.net`.

For anything else, see the [box's reference](https://github.com/mabel-dev/opteryx-box/blob/main/docs/reference.md) or [open an issue](https://github.com/mabel-dev/opteryx-box/issues).
