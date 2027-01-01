---
title: Running Opteryx Box - Self-Hosted Opteryx
description: Run Opteryx Studio and the Opteryx query engine on your own infrastructure. Start the two containers with Docker Compose, sign in, query the demo catalog, then set up a lasting deployment.
---

# Running Opteryx Box

[Opteryx Box](https://github.com/mabel-dev/opteryx-box) is Opteryx that you host yourself. It gives you Studio, our SQL workbench, in your browser, and the query engine behind it. It queries the [Apache Iceberg](https://iceberg.apache.org/) tables in a catalog you already have, such as AWS Glue or Amazon S3 Tables.

It runs as two containers:

| Container | What it does |
|---|---|
| `ui` | Serves Studio as static files |
| `api` | Handles sign-in, reads your catalog and runs queries |

Neither needs a database or a disk. Results aren't stored: each one goes back to the browser tab that asked for it.

## What It Isn't

- **It doesn't write.** The box only reads your tables. `INSERT`, `CREATE TABLE`, `DROP TABLE` and other writes are refused.
- **It isn't multi-user.** There's one sign-in, `admin`, and whoever has the password can query everything the box can read. There are no roles, no per-user permissions and no record of who ran what.
- **It isn't a place to load data.** There's no upload. Your tables have to be in an Iceberg catalog.

If different people must see different data, run a separate box for each group, and give each box an identity that can read only that group's tables.

## Quick Start

You need Docker with Compose 2.24.4 or later, on x86 or ARM. You build the images yourself from the repository, so the first start needs internet access and takes a few minutes.

```bash
git clone https://github.com/mabel-dev/opteryx-box
cd opteryx-box
OPTERYX_ADMIN_PASSWORD='choose-a-long-password' docker compose up --build
```

The password must be at least 8 characters. There's no default, and the box won't start without one.

Open `http://localhost:8080` and sign in as `admin` with that password. A demo catalog is built in, so you can run a query straight away:

```sql
SELECT country, COUNT(*) AS orders, ROUND(SUM(amount), 2) AS revenue
  FROM main.demo.orders
 GROUP BY country
 ORDER BY revenue DESC;
```

Table names have three parts: the workspace (`main`), the namespace (`demo`) and the table (`orders`). The workspace is the name the box gives to a catalog.

> Warning: This setup is for trying the box on your own machine. It uses plain HTTP, and it opens ports 8080 and 8081 on every network the machine is connected to.

## Set Up a Lasting Deployment

Press Ctrl+C to stop the quick start. This setup adds four things: settings kept in a file, a fixed signing key, one address for Studio and the API, and a port that only the machine itself can reach.

**1. Create a file named `.env` beside `compose.yaml`.** Keep the single quotes, so that characters such as `$` are left alone:

```ini
OPTERYX_ADMIN_PASSWORD='choose-a-long-password'
ALLOW_LOCAL_READS=0
```

`ALLOW_LOCAL_READS=0` stops queries from reading the container's own files and your private network. [Running Opteryx Box Safely](/docs/guides/opteryx-box-security#turn-off-local-reads) explains why you want that.

**2. Add a signing key to the same file:**

```bash
printf "OPTERYX_SIGNING_KEY='%s'\n" "$(openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 | awk '{printf "%s\\n", $0}')" >> .env
```

The box signs each sign-in with this key. Without it, a new API container makes its own key, and everyone is signed out.

**3. Protect the file.** It holds your password and key, and the repository doesn't ignore it, so don't commit it.

```bash
chmod 600 .env
```

**4. Create `compose.override.yaml`** beside `compose.yaml`. Compose reads it automatically:

```yaml
services:
  api:
    env_file: .env
    ports: !reset []
    restart: unless-stopped
  ui:
    environment:
      OPTERYX_API_URL: ""
      OPTERYX_API_UPSTREAM: api:8080
    ports: !override
      - "127.0.0.1:8080:8080"
    restart: unless-stopped
```

The `ui` container now passes API requests on to `api`, which is no longer open to the network.

**5. Start it:**

```bash
docker compose up --build --detach
```

Studio is at `http://localhost:8080` on that machine. Before other people use it, put [TLS in front of it](/docs/guides/opteryx-box-security#put-tls-in-front). Next, [connect your catalog](/docs/guides/opteryx-box-catalogs).

The repository also has templates for [Render and DigitalOcean](https://github.com/mabel-dev/opteryx-box/blob/main/docs/reference.md#deploy-it). Those put the box on a public address, so read [Running Opteryx Box Safely](/docs/guides/opteryx-box-security) first.

## Settings

Set these in `.env`. The box reads them only when it starts, so after a change run `docker compose up --detach` again.

| Setting | Default | What it does |
|---|---|---|
| `OPTERYX_ADMIN_PASSWORD` | None | Required. At least 8 characters. |
| `OPTERYX_ADMIN_USER` | `admin` | The name you sign in with. |
| `OPTERYX_SIGNING_KEY` | Generated | The key that signs each sign-in. Required for more than one API container. |
| `ALLOW_LOCAL_READS` | `1` | Set it to `0`, except when you're trying the box out. |
| `OPTERYX_MAX_CONCURRENT_QUERIES` | `1` | Queries that run at once in each API container. Others wait their turn. |
| `OPTERYX_MAX_RESULT_ROWS` | `100000` | The most rows a query returns. A longer result is cut, and Studio is told that it was. |

The catalog settings are in [Connecting a Catalog to Opteryx Box](/docs/guides/opteryx-box-catalogs). For every setting, see the [configuration reference](https://github.com/mabel-dev/opteryx-box/blob/main/docs/reference.md#configuration).

## Run More Than One API Container

Each API container runs one query at a time by default, because one query already uses several CPU cores. To run more at once, add containers, preferably on more machines.

Any container can answer any request, as long as all of them have the **same `OPTERYX_SIGNING_KEY`**. With different keys, one container rejects the sign-ins another issued, and people are signed out at random.

On one machine, with the setup above:

```bash
docker compose up --detach --scale api=3
```

We've tested this layout with one API container, but not with several.

Across machines, give every `api` container the same settings and put them behind your own load balancer. Use `/health` as the health check. It shows that the container is running, not that your catalog can be reached.

## Upgrade

```bash
git pull
docker compose up --build --detach
```

Your `.env` and `compose.override.yaml` aren't part of the repository, so they're left alone. If you added a signing key, people stay signed in.

## Related

- [Connecting a Catalog to Opteryx Box](/docs/guides/opteryx-box-catalogs)
- [Running Opteryx Box Safely](/docs/guides/opteryx-box-security), with its limits and troubleshooting
- [SQL supported](/docs/reference/sql/supported-sql)
