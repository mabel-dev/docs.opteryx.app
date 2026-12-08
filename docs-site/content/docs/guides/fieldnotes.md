---
title: Fieldnotes - Live, Shareable Pages Over Your Data
description: A fieldnote is a published, live page of inputs, queries, charts and prose over a workspace's data, run in each reader's browser with that reader's own access. What fieldnotes are, what they are not, who can open and edit them, and how to build one.
---

# Fieldnotes

A **fieldnote** is a published, live page over data: inputs, queries, charts and prose, written as a JSON list of cells and run in the reader's browser against the data that reader can see. It is addressed by a link with parameters, such as [`fieldnotes.opteryx.app/public/cve?id=CVE-2021-44228`](https://fieldnotes.opteryx.app/public/cve?id=CVE-2021-44228), so any view can be shared.

## What a fieldnote isn't

It is not a notebook in the Jupyter sense. There is no code to write or run cell by cell, nothing executes on a server, and no output is saved with it, so every reader sees the data as it is now. Think live report, not scratchpad. To explore with SQL, use Studio; to work in Python, see [Exploratory analysis in notebooks](/docs/guides/exploratory-analysis).

> **Formerly "notebooks".** Fieldnotes were called notebooks until December 2026, and lived at `notebooks.opteryx.app`. Every old address redirects permanently to the same page on `fieldnotes.opteryx.app`, query string included, and the old API path still works (see [The API](#the-api)).

## Where they live

A fieldnote belongs to a workspace, at `https://fieldnotes.opteryx.app/{workspace}/{name}`. In Studio, each workspace in the catalog lists its fieldnotes beside its datasets, views and tasks; selecting one opens the live page.

- **Star** a fieldnote with the star beside it, and it moves to the top of its workspace's list, as a starred workspace moves to the top of the catalog. Stars are yours alone and follow you between browsers.
- **Edit** one with the pencil beside it, which opens it in the designer. The pencil only appears if you can save fieldnotes in that workspace.
- **Search** for one with the catalog's search box, by its name or its title.
- **See who reads a dataset**: a dataset's page lists, under *Dataset fieldnotes*, the fieldnotes whose queries read it. This is the fieldnote's lineage, recorded each time it is saved, and covers its query cells. The few custom-drawn panels shipped with the site can run their own queries, and those aren't listed.

The `public` workspace's fieldnotes are open to anyone, with no account. Try:

- [CVE lookup](https://fieldnotes.opteryx.app/public/cve?id=CVE-2017-0144): one CVE's NVD record, EPSS score, CISA KEV status, public exploits and weakness chain, joined live.
- [CVE trends](https://fieldnotes.opteryx.app/public/cve-trends) and [Vendor weaknesses](https://fieldnotes.opteryx.app/public/vendors).
- [Global News Pulse](https://fieldnotes.opteryx.app/public/global-news), from GDELT's event feed.
- [Build a fieldnote](https://fieldnotes.opteryx.app/public/guide), a fieldnote that explains how fieldnotes work, each cell shown running beside its JSON.

## Who can open and edit one

| | Who |
| --- | --- |
| **Open** | Anyone who can read the workspace, however narrowly. `public` needs no sign-in. |
| **See the data** | Each query runs with the reader's own token, so a reader sees exactly the rows their account can read. A cell over a table they can't read shows that error, and the rest of the page still runs. |
| **Save or delete** | A caller whose grant covers the whole workspace with a role that can write. A writer scoped to one collection can't replace a page that every reader of the workspace opens. |

"No such fieldnote" and "you can't open it" are the same answer, so a fieldnote's address doesn't reveal whether a private workspace exists. See [Access and permissions](/docs/core-concepts/access-and-permissions).

## Building one

Open `/{workspace}/new/edit` (or `/{workspace}/{name}/edit` for an existing one) to use the designer: a form per cell beside the running page. Cells name each other and form a graph:

- **input**: a control the reader changes. Its value lives in the URL.
- **query**: one OData request on a dataset in the fieldnote's workspace, filtered by inputs.
- **transform**: reshapes another cell's rows in the browser.
- **chart**: draws another cell's rows: stat, line, bar, table, scatter, heatmap, map and more.
- **markdown**: prose, which can quote a result.

Changing an input re-runs only the cells downstream of it. Every chart links its query's SQL into Studio.

A fieldnote holds **no code**. A value a reader types reaches a query only as an escaped literal inside a clause the author wrote, and the few custom-drawn panels are modules shipped with the site, not stored with the page.

## The API

Fieldnote definitions are served by the Control API: [`/v1/workspaces/{workspace}/fieldnotes`](/docs/reference/api/control-api#list-fieldnotes) lists a workspace's fieldnotes, and `/v1/workspaces/{workspace}/fieldnotes/{name}` gets, saves (`PUT`) or deletes one. `PUT` and `DELETE` on `/v1/workspaces/{workspace}/fieldnotes/{name}/favourite` star and unstar one for the caller.

The old `/v1/workspaces/{workspace}/notebooks` paths are **deprecated**. They behave the same (the listing keeps its old `notebooks` key), and every response carries a `Deprecation: true` header and a `Link` header naming the new path. Move to `/fieldnotes`.
