---
title: Our Security Posture Is a Query Now
description: We already recorded what we deploy, how our cloud is configured and who touched what. We turned those tables into one live fieldnote that answers a single question first, is there anything an attacker could use against us today, and then shows its working, from attack paths to runtimes that have run out of support. None of it needed anything special: it's views, public data and a fieldnote, and you can build the same over your own estate.
date: 2026-12-10
author: Justin Joyce
role: Opteryx Engineering
tags:
  - security
  - fieldnotes
  - odata
  - open-data
  - engineering
---

# Our Security Posture Is a Query Now

## TL;DR

* [Opteryx](https://opteryx.app) already records what it runs: each deploy's bill of materials, a daily census of our cloud resources, an audit trail, and scanner findings from every repository. Each of those answered its own question. None of them answered **"is there anything an attacker could use against us today?"**
* So we built a **security fieldnote**: a live page over those tables that leads with one sentence answering that question, lists what needs attention, and then shows its working.
* It covers six things: **ways in from the internet**, **exploited flaws in what's running**, **runtimes past their support date**, **unsafe cloud settings**, **suspicious activity**, and **our own code**.
* The logic is ten SQL views. The exploit data comes from tables we already publish for anyone: CISA's KEV catalog and FIRST's EPSS scores, in [`public.security`](https://opteryx.app/datasets/security/).
* Our own note is private. The screenshots below come from the same note pointed at **an invented estate**, so we can show what it does without publishing where we're weak. Every service, bucket and account name in them is made up. The CVEs are real, and so is what the note says about each one.
* **You can build this too.** Everything here is what any Opteryx account gets: SQL views, materialized views, OData and fieldnotes, plus public KEV, EPSS and NVD tables. Bring your own SBOMs, cloud inventory and logs. [Start free](https://opteryx.app/login.html) and build your own security dashboard.

## Many records, no answer

Last week we [put a gate in front of every deploy](/blog/2026-12-09-firebreak-cve-gate) that blocks images carrying a known-exploited CVE. That stops new problems from shipping. It says nothing about what's already running, what our cloud settings allow, or whether anyone has been trying the door.

We had the data for all of that:

* `opteryx.sbom`: every image we deploy, the packages inside it, and Grype's findings on them.
* `opteryx.ops.gcp_inventory` and its edges: a census of every cloud resource and what it uses, rebuilt daily at 03:40 UTC.
* `opteryx.ops.auth_events`, `policy_changes`, `catalog_changes`, `audit_log` and `request_log`: who signed in, what was granted, what changed, what was asked for.
* `opteryx.ops.pipeline_scan_findings`: Bandit, Semgrep, Grype and ZAP results from every repository.

Each table answers a question. "Which services contain this package?" is one query. "Which buckets allow public access?" is another. But nobody asks those questions on a quiet Tuesday. The question you actually want answered every morning crosses all of them, and that's the one we didn't have.

## One sentence first

Our [fieldnotes](https://fieldnotes.opteryx.app) follow one design rule: the page answers its question before it shows any data. The headline is a sentence written from the data, and the page's state (steady, watch or investigate) sits beside it. Under it is a list of what needs attention, worst first, each line linking to the section that explains it.

![The top of the security fieldnote over an invented estate. The state badge reads Investigate, and the headline says 2 ways in from the internet reach our data through flaws attackers already exploit. Below it, a Needs attention list of 10 items: 5 marked Investigate, covering exploited ways in, 2 exploited vulnerabilities starting with CVE-2021-44228 on auth-gateway, a firewall open to SSH, 30 attempts with dead credentials and a loosened security control; and 5 marked Watch, covering privileged grants, a spike in probes, a critical vulnerability with a fix, 2 workloads on Python 3.10 and an exploited dependency.](/blog/2026-12-10-security-fieldnote-headline.png)

*Illustrative data: an invented estate, not ours.*

The headline picks the worst thing that is true, in a fixed order: an open way in, then an exploited vulnerability that's running, then a critical misconfiguration, then an unsupported runtime, then a vulnerability likely to be exploited. If none of those hold, it says so: *"Nothing exploited is running, nothing fails a critical check, and every runtime is supported."* That sentence is worth as much as an alarm. It's how you know you can stop looking.

Every sentence on the page has a variant for each case it can meet, including one thing versus many. *"A dead credential was tried 3 h ago"* reads differently from *"30 attempts with dead credentials since the window opened"*, and both read better than *"1 attempts"*. We check every sentence against a bad-day scenario and an all-clear scenario before the note goes live, so none of them comes out empty or reads wrong.

## Can someone get in from the internet?

This is the section we most wanted, and the one no single table could answer.

A **way in** is a service that accepts traffic from anyone, or a VM with an external IP. From each one, the note follows three hops:

1. **The flaw.** What exploitable vulnerability is in the image it's running?
2. **The identity.** What service account does it run as?
3. **The reach.** What is that identity trusted with: secrets, buckets, and other workloads that run as the same account?

![An attack-path diagram in five columns: From, Way in, Exploitable flaw, Runs as, and Reaches. Internet connects to five ways in. auth-gateway and order-router are outlined in orange and rated Open, each with 1 KEV flaw: CVE-2021-44228 in log4j-core and CVE-2023-44487 in golang.org/x/net. Their identities connect, by orange lines, to four auth secrets, two order secrets and three order buckets. catalog-api, admin-console and upload-api are rated Likely, with grey lines through critical or high-EPSS flaws to their own secrets and buckets.](/blog/2026-12-10-security-fieldnote-attack-paths.png)

*Illustrative data: an invented estate, not ours.*

Each way in gets a rating:

| Rating | Means |
| --- | --- |
| **Open** | It runs a flaw on CISA's KEV list, and its identity reaches something. |
| **Exposed** | It runs a KEV flaw, but its identity reaches nothing else we can see. |
| **Likely** | It runs a critical flaw, or one with an EPSS score of 10% or more, and its identity reaches something. |
| **Guarded** | None of the above. |

By default the diagram shows only the ways in worth a look, and one click shows them all. Hover over a box and the paths through it light up. A CVE box links to that CVE's own [public fieldnote](https://fieldnotes.opteryx.app/public/cve?id=CVE-2021-44228).

In the example, `auth-gateway` still bundles log4j 2.14.1, which is vulnerable to Log4Shell. That's bad on its own. But the gateway runs as an account that can read four secrets, and that's what makes it the first thing to fix. Compare `docs-site`, which faces the internet too but runs nothing exploitable as an identity that holds nothing. A flat list of CVEs would rank those two by severity score and never mention the secrets.

**The caveat is in the note, not hidden.** "Reaches" means what the identity is *configured* with elsewhere: a secret mounted into the service, a bucket it's pointed at. It isn't yet what IAM *allows* it to do, because the census doesn't record IAM bindings. A real path can be wider than the one drawn. We say that on the page.

## Are we running anything attackers already exploit?

Last week's gate looks at an image before it ships. This section looks at what's actually running now. It takes the latest image of each workload still in the census, its packages, and Grype's findings on it, and joins each CVE to `public.security.cisa_kev` and `public.security.epss`.

![Four tiles. Exploited (KEV), running: 2, in 2 workloads. EPSS 10% or more: 5, likely exploited within 30 days. Critical, fix available: 1, a rebuild away. Workloads affected: 8, exploited, likely or critical.](/blog/2026-12-10-security-fieldnote-exploited-tiles.png)

![A table titled Fix these first, ten rows with Show all 20 below. First CVE-2021-44228 in log4j-core 2.14.1 on auth-gateway, critical, in KEV, EPSS 99.9%, KEV due Dec 30, fixed in 2.15.0. Then CVE-2023-44487 in golang.org/x/net 0.7.0 on order-router, high, in KEV, EPSS 99.9%, fixed in 0.17.0. Then CVE-2024-6387 in openssh-client on batch-jobs, high, not in KEV, EPSS 99.5%. Then CVE-2025-1094 in libpq5 on catalog-api, EPSS 85.4%. Below them, critical zlib and Go findings with low EPSS.](/blog/2026-12-10-security-fieldnote-fix-first.png)

*Illustrative data: an invented estate, not ours. The CVE facts are real.*

The order is the point. Severity alone puts a critical zlib bug with a 19% EPSS ahead of HTTP/2 Rapid Reset, which is rated high and which attackers have been using since 2023. We sort exploited first, then by how likely exploitation is, and only then by severity. The *KEV due* column is the date CISA gives US federal agencies to fix each one. It's a reasonable deadline for us too.

Look at row three. regreSSHion, CVE-2024-6387, has an EPSS score of 99.5%, but it isn't on CISA's KEV list. An EPSS score is a prediction, and the KEV list is evidence of attacks. The note keeps them apart: regreSSHion counts as *likely*, not *exploited*. We nearly got that wrong in this post's own fake data. More on that below.

## What has outlived its support?

A runtime that's out of support stops getting security fixes, so every new vulnerability in it stays open. The note reads the Python and Node.js interpreters and the Debian or Alpine release from each image's SBOM. It compares each one to the end-of-support dates published by [endoflife.date](https://endoflife.date). The dates are kept in a view, so anyone can see where they come from and when they were checked.

![A table titled 2 workloads run a runtime that no longer gets fixes; the longest unsupported is Python 3.10, since Oct 1. batch-jobs and order-router run Python 3.10.14, no longer fixed since Oct 1. Eight workloads below run Debian 12.8, marked Community LTS only, with fixes ending Jun 30, 2028.](/blog/2026-12-10-security-fieldnote-runtimes.png)

*Illustrative data: an invented estate, not ours. The support dates are real.*

There are four states: no longer fixed, **community LTS only**, ending within 120 days, and supported. The table leaves out supported runtimes, so what's left is the work to do. Debian 12 is the useful middle case. Debian's own security support ended in July 2026, and only the volunteer LTS team is fixing it until 2028. That isn't an emergency, but it's worth planning an upgrade for.

The same section tracks how long each running image has gone without a rebuild. An image that isn't rebuilt doesn't get its base image's patches either.

## Is anything set up unsafely?

The census holds each resource's configuration as the cloud reports it. The note runs ten checks against it, each in one branch of a single view. The checks cover public bucket access, object ACLs, SSH or RDP open to `0.0.0.0/0`, VMs running as the default compute account with full scope, external IPs, Secure Boot, user-managed service account keys, Cloud Run services on the default identity, open Cloud SQL networks and KMS key rotation.

![A bar per check, sorted by most failing, each split into pass and fail. Buckets use uniform access: 5 fail, 87.8% pass. Buckets block public access: 3 fail. Service accounts have no user-managed keys: 2 fail. VMs have no external IP: 2 fail. Firewall keeps SSH, RDP and all-ports off the internet: 1 fail, marked critical. KMS keys rotate on a schedule: 1 fail.](/blog/2026-12-10-security-fieldnote-config.png)

*Illustrative data: an invented estate, not ours.*

Every failing resource keeps its evidence: the setting as the census read it, such as `publicAccessPrevention: inherited` or `source ["0.0.0.0/0"] allows tcp:22`. When you follow up you're checking a fact, not re-running a scanner. The section ends with what ZAP's passive scan finds on our live sites, which is mostly missing headers and loose cookies. Those are configuration too.

## Has anything suspicious happened?

The audit trail is mostly noise, and the note splits it in two.

**Noisy events are counted by day.** These are probes for files we don't serve (`.env`, `.git`, `wp-admin`, path traversal), failed sign-ins and sign-ins the identity provider denied. A day is called out when it has at least ten events and more than three times the daily average before it.

**Rare events are listed one by one.** These are privileged or wildcard grants, loosened security controls, exported service account keys, and credentials that should be dead being tried again. Any one of them is worth a person's attention.

![A grid with one row per kind of event and one cell per day from Nov 11 to Dec 10, darker for more. Probes for files we don't have: 3,489 events, 1,011 on the busiest day. Failed sign-ins: 55, scattered. Dead credentials tried: 30, all in the last six days. Privileged or wildcard grants: 3. Security controls loosened: 1. The title reads Probes for files we don't have jumped on Dec 10: 1,011, 11.8 times the daily mean before it.](/blog/2026-12-10-security-fieldnote-detections.png)

*Illustrative data: an invented estate, not ours.*

The daily counts come from a [materialized view](/docs/reference/sql/statements/create-materialized-view) that refreshes when any of its five source tables changes. The page reads 120 days of daily totals rather than scanning the request log every time someone opens it.

## Is our own code getting safer?

The last section reads the fleet scan: what Bandit, Semgrep and Grype find on each repository's main branch. It shows the trend in critical and high findings, which repositories hold the most, and any dependency that carries a KEV CVE. That last table should always be empty.

There's one trap here. A scan that finds nothing uploads nothing, so a repository with no findings looks exactly like one that was never scanned. The note counts a repository as current only if it has a scan from the last seven days. A repository whose findings were all fixed drops off a week later. That's better than a stale count that never goes away.

## Build your own

None of this is an Opteryx-internal tool. It's ten SQL views and a fieldnote, built from what every Opteryx account has. If you keep security data anywhere, you can build the same page over it.

**What you bring.** Our versions of these happen to be Opteryx tables already, but anything Opteryx can read will do: Parquet, JSONL or CSV in a bucket, Iceberg, PostgreSQL.

| To answer | You need | Ours comes from |
| --- | --- | --- |
| What's running, and what's in it | An SBOM and vulnerability scan per deployed image | Grype, at deploy time |
| What's exposed, and what it can reach | An inventory of cloud resources and what each one uses | A daily Cloud Asset Inventory export |
| Has anyone tried anything | Sign-in, grant and request logs | Our own services' audit logs |
| Is our code getting safer | Scanner findings per repository | Bandit, Semgrep and Grype in CI |

**What the platform gives you.**

* **The exploit data.** CISA KEV, FIRST EPSS, NVD and Exploit-DB are in [`public.security`](https://opteryx.app/datasets/security/), kept current, and free to join against. You don't run a feed or keep a copy.
* **SQL for the rules.** Each rating, threshold and support date is a view you can read and change. A [materialized view](/docs/reference/sql/statements/create-materialized-view) keeps the heavy rollups fast and refreshes itself when its sources change.
* **Grants that follow the data.** Views run with the reader's own grants. Someone who can't read the audit trail sees that section fail to load. They never see the activity.
* **A fieldnote over the views.** The headline sentence, the needs-attention list, the tiles, tables and charts are all built-in cell types, read over [OData](/docs/guides/querying-via-odata). Each chart links to its SQL in Studio, so anyone can check how a conclusion was reached.

The attack-path diagram is the one piece of custom code in ours, about 350 lines of JavaScript. The same paths read well as a table with the built-in cells.

**Where to start.** Start with one question, not six. "Are we running anything attackers already exploit?" needs only your scan results and one join to `public.security.cisa_kev`:

```sql
SELECT f.image, f.package, f.version, k.cve_id, k.due_date
  FROM my_workspace.security.image_findings AS f
  JOIN public.security.cisa_kev AS k ON k.cve_id = f.cve_id;
```

Make that a view, put a fieldnote over it that says how many rows it returns, and you have the first section of this page. Add a section each time someone asks a question the page can't answer.

## What went wrong

**The fake data told a lie about a real CVE.** The first scenario for this post said regreSSHion was on CISA's KEV list and that HTTP/2 Rapid Reset was used in ransomware campaigns. Both claims were false. regreSSHion isn't on the list, and CISA records Rapid Reset's ransomware use as "Unknown". We caught it by checking every CVE in the scenario against `public.security` before taking a screenshot. If your example data names real CVEs, check them like real data.

**"Likely" said more than it meant.** The *likely* rating covers a critical flaw *or* a high EPSS score. On its first run against our real data, every *likely* path was there because of a critical flaw, none because of an EPSS score. The sentence said "likely to be exploited" anyway. Another section said, correctly, that nothing running was likely to be exploited. Now the sentence says "a critical or likely-to-be-exploited flaw", and the two sections agree.

**One section is waiting on data.** The note was meant to have a seventh section: access nobody uses, meaning grants bots don't exercise and service accounts unused for 90 days. The tables behind it are written by jobs that were never put on a schedule, so the tables don't exist. The views are written and commented out, and the section is off. It's better to leave it out than to show an empty section that looks like good news.

**Our SQL dialect corrected us three times.** We wrote the views before we had run any of them. Opteryx rejected `SELECT *` alongside other columns, a two-argument `GREATEST`, and a result that selected the same column twice under two names. Each error said exactly what was wrong and what to do instead. It would have been faster to run each view as we wrote it.

## What's left

* **IAM edges in the census**, so a path shows what an identity is *allowed* to do, not just what it's configured with.
* **A heartbeat row per scan run**, so a clean repository can be told apart from an unscanned one.
* **The access section**, once its two jobs run on a schedule.
* **Exceptions with an expiry.** A way to say "known, accepted until 31 January, because…" that drops the item from the attention list and puts it back when the date passes.

## Engineering takeaways

* **Ask one question, then show the working.** A security dashboard full of charts leaves the reader to assemble the answer. A sentence that says "nothing exploited is running" is worth more than twelve green tiles.
* **Rank by what attackers do, not by what scanners score.** KEV first, EPSS second, severity third. A critical bug nobody exploits can wait behind a high one everybody does.
* **A vulnerability matters because of what it reaches.** The same CVE is a footnote on a service that holds nothing and an incident on one that reads your secrets.
* **Say what the data can't see.** Our attack paths don't include IAM yet, and the page says so beside the diagram.
* **Out-of-support has stages.** "Community LTS only" needs planning, not a fire drill, so give it its own state.
* **Check fake data like real data.** Real CVE ids carry real facts.

We built Opteryx to query data where it lives. Our own security data turned out to live in about six places, and answering the one question that mattered took ten views and one page.

Your security data lives in about six places too. **[Start free](https://opteryx.app/login.html)**, point Opteryx at it, and build the dashboard that answers your question.

— Justin
