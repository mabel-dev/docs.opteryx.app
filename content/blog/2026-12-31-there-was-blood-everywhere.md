---
title: There Was Blood Everywhere
description: Three weeks after the Blood language appeared, there are database engines written in it. We've been reading them, and running one helped us find a memory bug of our own.
date: 2026-12-31
author: Justin Joyce
role: Opteryx Engineering
tags:
  - performance
  - engineering
  - memory
---

# There Was Blood Everywhere

## TL;DR

* Three weeks ago most of us had never heard of [Blood](https://blood-lang.org). Now there are database engines written in it everywhere we look.
* We've been following them as we noticed them, for what we can learn from their implementations.
* Running [iceblood](https://iceblood.org/) locally helped us identify a memory error in [Opteryx](https://opteryx.app) that we hadn't found before.
* The published speeds are impressive. Speed is also not the whole job.

## Blood, everywhere

[Blood](https://blood-lang.org) is a new programming language from Anomaly. It reached GitHub on 12 December 2026, according to Al Brown's post for ClickHouse, [A database written in blood](https://clickhouse.com/blog/a-database-written-in-blood).

Brown's engine, BloodHouse, is a port of ClickHouse. AI agents wrote all of it: about 557,000 lines, none of which Brown says they have read. [iceblood](https://iceblood.org/) is an Iceberg query engine in pure Blood, labelled pre-alpha, and it posts very quick numbers.

## We've been taking notes

We've been following the Blood-written engines as we noticed them, for what we can learn from their implementations.

A new engine has no legacy to protect, so it can try an idea that would be awkward to fit into an older one. A good idea doesn't care what language it arrived in, or who typed it.

We're not the only ones. Brown's post says four optimisations from BloodHouse have already been ported upstream into ClickHouse's C++ and merged.

## What running one taught us

We ran iceblood locally, and it helped us identify a memory error we hadn't found before.

Once a single query had used more than our memory pool's budget, every query after it paid for it: the pool kept handing memory back to the operating system and then asking for it again. Nothing failed and no answer was wrong. It was just slower, for as long as the process ran. We've fixed it.

It's easy to get used to your own numbers. Another engine doing the same work on the same machine is a good way to stop.

## Fast is the new easy part

The speed is impressive, and we're not going to sneer at it. But the published numbers are the authors' own, and Brown says theirs are tuned to one virtual machine.

A benchmark asks a fixed set of questions about a fixed set of data. Your data has NULLs where you didn't expect them, one key that holds half the rows, and a query that needs more memory than you have. It also needs someone who can say why the answer is what it is.

Brown is upfront: BloodHouse is "not a production database, and it never will be."

Our hands aren't clean either: we build [Opteryx](https://opteryx.app) with AI help. What we hold to is that a person decides the design, and a failure is left where we can see it.

## Engineering takeaways

* **Read other engines.** A good idea is a good idea in any language.
* **Run them, too.** A comparison can show you a fault your own tests are happy with.
* **A right answer isn't the whole test.** Ours were right all along, and slower than they should have been.

So keep them coming. We'll be reading.

— Justin
