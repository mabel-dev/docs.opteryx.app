---
title: Do Not Use This Hash
description: Two different 12-letter strings were landing in the same GROUP BY group, because Opteryx's keyed operators trust a 64-bit hash as the key. Here's why we keep trusting the hash, why it now has 128 bits, and gryponyx, the function that makes them. It works in four length tiers, strings of 15 bytes or less get a permutation instead of a hash, and SMHasher found two flaws in it that our own tests missed. We cover what it borrows from gxhash, what it costs, and how long you'd wait for a collision at a billion keys a minute.
date: 2026-12-18
author: Justin Joyce
role: Opteryx Engineering
tags:
  - hashing
  - correctness
  - performance
  - draken
  - engine-internals
---

# Do Not Use This Hash

We firmly believe you should never write your own hash algorithm, ever, seriously.

This is a post about doing the stupid thing. It starts with a bug in Opteryx that gave wrong answers, and ends with a hash we wrote ourselves, [gryponyx](https://github.com/mabel-dev/gryponyx). It does one job, in one place: it turns a key into the identity Opteryx's keyed operators compare quickly. It's judged only on that job, and it should *never* be used for anything else. Here's how we got there, what we borrowed, and how we checked it.

## TL;DR

* [Opteryx's](https://github.com/mabel-dev/opteryx-core) keyed operators (`GROUP BY`, `DISTINCT`, `JOIN`, `IN`) decide whether two keys are equal by comparing a hash of each. They never compare the keys themselves. Some people think that's wrong. We think it's a reasonable trade, but only if the hash is wide enough and can't be made to collide.
* Ours could be made to collide. For strings of 12 bytes or less, anyone could construct two different strings with the same 64-bit hash. `nrttrpzcynnk` and `fhuarpzcajms` were one group, one distinct value, and a join match.
* No 64-bit hash can fix that, because a 12-byte string plus its length doesn't fit in 64 bits. So single string keys and multi-column keys now get **128-bit** key identities.
* **[Gryponyx](https://github.com/mabel-dev/gryponyx)** makes them, in four length tiers. Strings of **15 bytes or less aren't hashed at all**: four keyed AES rounds permute a 16-byte block that holds the string and its length, so two different strings can't collide. Longer strings get AES-round hashes, a specialist variant of the construction used by **[gxhash](https://github.com/ogxd/gxhash)**. We took its structure, not its code.
* **SMHasher found two real flaws** that our own collision battery had missed: one in the 13–16 byte tier, one in how the longer tiers combine their lanes. Both are fixed. The fixed hash passes all 252 tests in SMHasher3's extended suite, at 128 bits and on the 64 bits that route.
* On a `GROUP BY` of one string column over 14.5 billion rows, the aggregate went from 91.9 s to 38.5 s, **2.4× faster**. On ClickBench the picture is mixed, and there are no x86 numbers yet.
* 128 bits isn't immune to collisions. But if you grouped **a billion distinct keys every minute**, you'd wait about **900 trillion years** before a collision became more likely than not. At 64 bits, the same workload gets there in about **26 minutes**.

## How the engine decides two keys are equal

When Opteryx groups, deduplicates or joins, it hashes each key and puts the hash in a hash table. Most engines then compare the key's bytes whenever two hashes match, to rule out a collision. Opteryx doesn't. The engine's source says it plainly: "Equality is 64-bit hash identity, so no key bytes are stored or compared."

That's a deliberate choice. Hash tables stay small, because they hold a fixed-width number rather than a key of any length. Probes are cheap, because a match is one integer comparison. And the engine doesn't have to keep key columns alive and read them at random every time two hashes match.

The cost is that two different keys with the same hash are, as far as the engine is concerned, the same key.

### Yes, this is controversial

Some people think an engine should never do this, and we understand why. A database that's right with probability 1 − ε isn't right. Comparing the bytes after a hash match makes the answer exact for any hash, good or bad, and it's what most engines do.

Our view is that the trade is reasonable when two things hold:

1. The hash is wide enough that a chance collision is far less likely than the hardware failing under you.
2. Nobody can construct a collision on purpose.

We weren't as careful about the first as we should have been, and we got the second wrong.

## What we found

Draken, our vector library, stores a string of 12 bytes or less inline, in a 16-byte slot: a 32-bit length, then the bytes, zero-padded. The hash seed for those strings was `lo + hi*C`, where `lo` holds the length and bytes 0–3, `hi` holds bytes 4–11, and `C` is odd. For any change to bytes 0–3, exactly one change to bytes 8–11 gives the same seed. A short random search finds lowercase pairs:

| a | b | seed |
|---|---|---|
| `nrttrpzcynnk` | `fhuarpzcajms` | equal |
| `olvrjeakbawg` | `wexqjeakzrhx` | equal |
| `gckftqemtwbp` | `xivutqemgbap` | equal |

Here's what the engine did with the first pair:

| Query over `a` and `b` | Returned | Correct |
|---|---|---|
| `SELECT DISTINCT` | 1 row | 2 rows |
| `GROUP BY` with `COUNT(*)` | `(a, 2)` | `(a, 1), (b, 1)` |
| `COUNT(DISTINCT)` | 1 | 2 |
| `a` joined to `b` | 1 row | 0 rows |
| `a IN (SELECT b)` | 1 row | 0 rows |

These aren't unlucky collisions. They happen at any data size, and anyone who knows the scheme can produce as many as they like. We have no evidence that this has given anyone a wrong answer on real data, but we also have no way of proving it hasn't, and "it probably didn't happen" is a poor thing to say about a correctness bug.

## Why we didn't just fix the hash

The obvious fix is a better 64-bit mix, one that makes these pairs hard to find. That doesn't work. A string of 12 bytes plus its length is more than 64 bits of information, so any 64-bit hash of it has collisions somewhere. A better mix only hides them.

It also made us do some sums we should have done earlier. Even a perfect 64-bit hash isn't comfortable at the top end. Group a billion distinct keys and you'd expect about 0.027 collisions in that one query: roughly a **1 in 37 chance of a wrong answer**, with no attacker involved. That's not "far less likely than the hardware failing".

So the bug was the reason we looked, but it wasn't the only thing we found when we did. That left two options:

* **Compare key bytes after every hash match**, like most engines. That gives up what the design was for.
* **Make the identity wide enough** that short strings fit in it exactly, and long ones collide with odds that don't matter.

We chose the second: a **128-bit key identity**, for single string keys and multi-column keys.

The identity is two 64-bit words. `lo` is the routing word: hash buckets use its low bits, and `GROUP BY` partitions use its top 6 bits, as they did with the 64-bit hash. `hi` is the check word. Two keys are equal only when both words are.

Gryponyx's round keys are drawn at random once per process, and identities live only as long as a query. Nothing stores them, so a collision can't outlive the query it happened in.

## Four tiers, one shape of output

Gryponyx picks a path by length. Every path returns 16 bytes, and every path is built from one instruction: an AES encryption round. On x86 that's `aesenc`. On ARM it's `AESE` with a zero key, then `AESMC`, then an XOR with the round key.

| Tier | Lengths | What it does |
|---|---|---|
| gryp4 | 0–12 B | 4 keyed AES rounds over the 16-byte slot. A permutation, so exact. |
| grypM | 13–16 B | 13–15 B: gryp4 over a second slot layout, so also exact. 16 B: 4 rounds on a key schedule of its own. |
| grypS | 17–63 B | Four overlapping 16-byte lanes, one round each, absorbed one after another and finished. |
| grypL | 64 B and up | Four chains over 64-byte groups, an overlapping 64-byte tail, absorbed one after another and finished. |

### Up to 12 bytes: a permutation, not a hash

A string this short already fits, with its length, in the 16-byte slot. So we don't hash it. We permute the slot:

~~~cpp
id = aesenc(aesenc(aesenc(aesenc(slot ^ K0, K1), K2), K0), K1);
~~~

An AES round with a given key is a bijection on 128 bits, and so is a chain of them. Two different slots can't give the same identity. For strings of 12 bytes or less, the identity is **exact**. That covers a lot of the keys people group on: codes, country names, status values, short IDs.

The bijection makes it exact. The number of rounds is set by something else: how evenly `lo` spreads, because `lo` picks buckets and partitions. Two rounds failed 9 of our 11 short-string datasets. After two rounds, each output column depends on the input through only 4 intermediate bytes, so structured strings pile up in the low 32 bits. Three rounds failed 2. Four rounds passed all 11.

We also tried scalar Feistel networks on the slot's two 64-bit words, which are bijections too. The two that passed took 0.904 and 0.931 ns per row, against 0.304 ns for gryp4: about **2.6× slower**. A Feistel network is a chain of multiplies, each waiting on the last.

### 13 to 16 bytes: a second slot, and a permutation of its own

Two 8-byte loads, one at the start of the string and one ending at its last byte, cover any string of 9 to 16 bytes.

For 13–15 bytes, one byte shuffle turns those loads into a second slot layout: the length in byte 0, then the string, zero-padded. That fits, because 15 bytes of string plus a length byte is 16 bytes. It goes through the same four rounds as gryp4. A 12-byte-or-less slot always has a length of 12 or less in byte 0 and zeros in bytes 1–3, so the two layouts never produce the same block. **Every string of 15 bytes or less gets an exact identity.**

A 16-byte string fills the block on its own, so it goes through four rounds on a key schedule of its own:

~~~cpp
b = load8(p) ‖ load8(p + len - 8);            // the whole string at 16 B
if (len <= 15) id = gryp4(shuffle(b, SLOT[len]) ^ (len in byte 0));
else           id = aesenc(aesenc(aesenc(aesenc(b ^ K3, K2), K1), K0), K2);
~~~

The `if` is only for reading. The real code has no branch: the shuffle mask, the whitening and the round keys come from a four-entry table indexed by `len − 13`, because a branch on `len == 16` mispredicts on a column of mixed lengths.

This tier can't be exact for all four lengths, and no 128-bit identity can. The 16-byte strings alone fill all 2¹²⁸ outputs, so every shorter string shares its identity with *some* 16-byte string. The most any design can promise is that you can't predict which one. This is the second version of this tier. The first version, and how SMHasher broke it, are below.

### 17 to 63 bytes: four overlapping lanes

Four 16-byte loads, at `0`, `min(16, len − 16)`, `max(len − 32, 0)` and `len − 16`, cover the whole string between them, and none reads past its end. Each lane is XORed with its own key and given one round. Then the lanes are absorbed one after another, with two rounds before the next one joins, and finished with the length folded in:

~~~cpp
c_j = aesenc(lane_j ^ K_j, K1);                          // j = 0..3
h   = aesenc(aesenc(c0, K2), K3);
h   = aesenc(aesenc(h ^ c1, K2), K3);
h   = aesenc(aesenc(h ^ c2, K2), K3);
id  = aesenc(aesenc(aesenc((h ^ c3) + len, K0), K1), K2);  // the finish
~~~

### 64 bytes and up: four chains

Four chains each take one 16-byte block from every 64-byte group. The first group is XORed with a different key per chain before its round. The last 64 bytes go in as a tail, overlapping bytes already absorbed where the length needs it, so each chain gets one extra round before its tail block. The chains are then absorbed and finished as above.

Four chains keep the AES units busy. A 64-byte step also changes the loop's trip count only once every 64 bytes, which matters when string lengths vary from row to row. An earlier two-chain version with 16-byte steps mispredicted its loop exit on mixed-length columns, and lost to XXH3 below about 100 bytes.

### Four rules we learned by breaking it

Our collision battery broke our own first prototype twice, and SMHasher broke the result twice more. Each fix became a rule.

1. **A block goes into a round's input, never its key.** The prototype absorbed each block as the round key, `aesenc(state, block)`, which XORs it in *after* the round. It also combined its chains with `aesenclast`, which skips MixColumns. So the last block of each chain was never mixed, and one-byte differences in two such blocks collided on the whole 128-bit state: 41K–110K colliding pairs per million one-byte variants. Now every block is XORed in before a full round, and chains are combined with full rounds.
2. **Whiten the first round.** An AES round turns a block of one repeated byte into another block of one repeated byte. With an unwhitened first round, a fill byte `v` survived only as `S(v) ⊕ v`, which isn't one-to-one. Constant fills of 64–128 bytes with different byte values collided on all 64 bits we kept then: 7,605 pairs over 256 values × 4,096 lengths. Padding, separator lines and fixed-width filler look exactly like that. XORing a key into the first block before its round fixed it, at no cost we could measure.
3. **The length must not meet the data only as an XOR.** See the SMHasher section below.
4. **Two differences must not meet after only one round each.** Also below.

All four were faults in our own designs. None is a claim about any other hash.

## Speed

Before this change, draken ran XXH3_64 plus a 64-bit mix for every string over 12 bytes, so that's the baseline. Each point below is 65,536 rows (one morsel) laid out as draken lays them out, with the hashes interleaved and rotated between rounds, and the median of 31 rounds × 8 reps.

<figure class="doc-figure"><svg viewBox="0 0 680 348" width="100%" role="img" aria-labelledby="kh-vs64-title kh-vs64-desc" style="font-family: var(--font-body);"><title id="kh-vs64-title">Time per row of gryponyx, as a multiple of XXH3_64</title><desc id="kh-vs64-desc">13–16 B: 0.62; 17–32 B: 0.70; 33–63 B: 0.45; 64–128 B: 0.28; 129–256 B: 0.44; 257–1024 B: 0.66; Mixed 1–16 B: 0.31; Mixed 1–64 B: 0.38; Mixed 1–256 B: 0.50; Mixed 32–96 B: 0.67. XXH3_64 is 1.00.</desc><style>.khv-ours{fill:#008d82}.khv-them{stroke:#fe7701;stroke-width:2;stroke-dasharray:4 3}:root[data-theme="dark"] .khv-ours{fill:#2aa9a6}:root[data-theme="dark"] .khv-them{stroke:#e0731a}.khv-label{fill:var(--text-deep);font-size:12.5px;font-family:var(--font-body)}.khv-value{fill:var(--text-deep);font-size:12.5px;font-weight:600;font-family:var(--font-body)}.khv-axis{stroke:var(--border-2);stroke-width:1}</style><rect x="190" y="8" width="12" height="12" rx="2" class="khv-ours"/><text x="208" y="18" class="khv-label">gryponyx</text><line x1="300" y1="14" x2="320" y2="14" class="khv-them"/><text x="326" y="18" class="khv-label">XXH3_64 + engine mix = 1.00</text><line x1="190" y1="32" x2="190" y2="342" class="khv-axis"/><text x="180" y="53.5" text-anchor="end" class="khv-label">13–16 B</text><path d="M190,38 h244.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-244.0 z" class="khv-ours"><title>13–16 B: 0.62×</title></path><text x="446.0" y="53.5" class="khv-value">0.62×</text><text x="180" y="83.5" text-anchor="end" class="khv-label">17–32 B</text><path d="M190,68 h276.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-276.0 z" class="khv-ours"><title>17–32 B: 0.70×</title></path><text x="478.0" y="83.5" class="khv-value">0.70×</text><text x="180" y="113.5" text-anchor="end" class="khv-label">33–63 B</text><path d="M190,98 h176.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-176.0 z" class="khv-ours"><title>33–63 B: 0.45×</title></path><text x="378.0" y="113.5" class="khv-value">0.45×</text><text x="180" y="143.5" text-anchor="end" class="khv-label">64–128 B</text><path d="M190,128 h108.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-108.0 z" class="khv-ours"><title>64–128 B: 0.28×</title></path><text x="310.0" y="143.5" class="khv-value">0.28×</text><text x="180" y="173.5" text-anchor="end" class="khv-label">129–256 B</text><path d="M190,158 h172.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-172.0 z" class="khv-ours"><title>129–256 B: 0.44×</title></path><text x="374.0" y="173.5" class="khv-value">0.44×</text><text x="180" y="203.5" text-anchor="end" class="khv-label">257–1024 B</text><path d="M190,188 h260.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-260.0 z" class="khv-ours"><title>257–1024 B: 0.66×</title></path><text x="462.0" y="203.5" class="khv-value">0.66×</text><text x="180" y="233.5" text-anchor="end" class="khv-label">Mixed 1–16 B</text><path d="M190,218 h120.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-120.0 z" class="khv-ours"><title>Mixed 1–16 B: 0.31×</title></path><text x="322.0" y="233.5" class="khv-value">0.31×</text><text x="180" y="263.5" text-anchor="end" class="khv-label">Mixed 1–64 B</text><path d="M190,248 h148.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-148.0 z" class="khv-ours"><title>Mixed 1–64 B: 0.38×</title></path><text x="350.0" y="263.5" class="khv-value">0.38×</text><text x="180" y="293.5" text-anchor="end" class="khv-label">Mixed 1–256 B</text><path d="M190,278 h196.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-196.0 z" class="khv-ours"><title>Mixed 1–256 B: 0.50×</title></path><text x="398.0" y="293.5" class="khv-value">0.50×</text><text x="180" y="323.5" text-anchor="end" class="khv-label">Mixed 32–96 B</text><path d="M190,308 h264.0 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-264.0 z" class="khv-ours"><title>Mixed 32–96 B: 0.67×</title></path><text x="466.0" y="323.5" class="khv-value">0.67×</text><line x1="590" y1="32" x2="590" y2="342" class="khv-them"/></svg><figcaption>Median time per row as a multiple of XXH3_64 plus the engine's 64-bit mix, the path draken ran for strings over 12 bytes before this change. Shorter is faster. Apple M5 Pro, 65,536 rows per point, median of 31 rounds × 8 reps. 13–16 B and mixed 1–16 B were re-measured after the first SMHasher fix; the other bars are from before it. None includes the second fix, which adds 8–15% for 17 bytes and up.</figcaption></figure>

Against XXH3_128, which gives the same 128 bits of output, gryponyx ran at **0.14–0.59×** the time in the same benchmark.

The fix for rule 4 came after this chart, and it costs more rounds for strings over 16 bytes. In a separate, simpler benchmark, hashing strings alone, it added 8–15% for 17 bytes and up. In that benchmark the fixed gryponyx is still 1.3–2× faster than XXH3_128 at every length, but 10–20% slower than XXH3_64 at 16–32 bytes, and faster everywhere else.

The one place gryponyx isn't faster than the old path is 1–12 bytes, where the old engine didn't hash at all. On its own, gryp4 runs at 0.304 ns per row against 0.349 ns for the old seed and mix, 0.87× the time. In the full benchmark, which picks a tier for every row by its length, strings of 1–12 bytes came out at 0.46 ns against 0.43 ns, 1.09× the time. That gap is the per-row length dispatch, not the permutation, and what it's slower than is the seed that collides.

## The collision battery

When the hash is the key, one collision is one wrong answer. Random bytes are a poor test of that, because almost any hash passes them. So `./bench resist128` builds structured datasets whose strings are distinct by construction, the shapes real data has and weak hashes fail on, and checks two things:

* **Full 128-bit collisions.** Any colliding pair fails the dataset.
* **The spread of `lo`, used raw.** It counts colliding pairs in the low 32 bits, the high 32 bits and, where a dataset is large enough, the low 40 bits, and compares each with the birthday expectation. It runs chi-square tests on the low 16 bits (buckets) and the top 6 bits (partitions). A z-score over 5 fails. Where the expectation is under 20, it uses a Poisson tail instead. The test is one-sided: on small structured inputs a permutation often spreads *more* evenly than chance, and that's no defect for routing.

The short-string datasets include every string of 0–3 bytes (16.8M), every 5-letter lowercase string (11.9M), the old seed's own collision family (2²² strings), every one-byte variant at every length from 1 to 12, every byte pair with every pair of deltas at 12 bytes (4.3M), decimal counters plain and zero-padded (16.8M each), counters in zeros, constant fills, prefixes with every last byte, and low-entropy 12-byte text (18M). The datasets for 13 bytes and up run to 1 MiB: one- and two-byte variants around every boundary and inside the overlapping tails, 2-bit flips, tiny alphabets, constant fills, repeating strings, padded decimals, emails, UUIDs and URL-like strings.

**gryp4, grypM, grypS and grypL gave 0 full 128-bit collisions and no spread failures.** XXH3_128, run alongside as a control, passed too. The old seed, run against its own family as the other control, gave 8.8 × 10¹² colliding pairs: all 2²² strings shared one seed.

That result was true, and it wasn't enough.

## What SMHasher found

[SMHasher](https://github.com/rurban/smhasher) is the standard test suite for non-cryptographic hashes. We ran it twice, and each run found a flaw our battery had passed.

### First run: the 13–16 byte tier

We ran the full default suite (rurban's fork) on gryponyx, on its low 64 bits alone (the word that routes), and on XXH3_128 as the control.

Its TwoBytes keyset is every string of a given length that's all zeros except for one or two bytes. Among the 44 million such strings of up to 16 bytes, it found 9 colliding pairs in the low 64 bits. We re-ran them through all 128 bits: **all 9 were full 128-bit collisions**. Every pair was a 13-, 14- or 15-byte string against a 16-byte string. For example, a 15-byte string of zeros with `07` at byte 0 and `0f` at byte 4 had the same identity as a 16-byte string of zeros with `07` at byte 8 and `01` at byte 12.

The cause was the first grypM. It mixed in the length only as an XOR on the data block (`b ^ (K3 + len)`), and then ran one permutation shared by all four lengths. So two strings of different lengths collided whenever their data differed by exactly the difference in that length term. Those differences are small, low-weight byte patterns, and sparse data matches them. It wasn't a rare case: for **every** 13–15 byte string there was a 16-byte string with the same 128 bits. We built that twin for 3 million random strings, and all 3 million matched.

Our battery missed it because every dataset held one length at a time. SMHasher's 128-bit run missed it too: by default it stops TwoBytes at 15 bytes for 128-bit hashes. Only the run on the low 64 bits reached the 16-byte strings. The fix is the 13–16 byte tier described above, at a cost of 16% on 13–16 byte strings (0.68 to 0.79 ns per row). The collision battery gained a dataset that mixes lengths, and it fails the old grypM with the same 9 collisions.

### Second run: the lane combine

Then we ran [SMHasher3](https://gitlab.com/fwojcik/smhasher3)'s extended suite on the engine's own code, unchanged. SMHasher3's seed sets gryponyx's round keys, the same way the engine's test seed does, so its seed tests test the hash across key sets instead of failing by construction.

Gryponyx passed 250 of 252. It failed Sparse at 96 bytes, with 6 full 128-bit collisions, and TwoBytes at 48 bytes, with 1,347.

The cause was how the lanes were combined: `aesenc(aesenc(c0, c1), aesenc(c2, c3))`. Lanes `c1` and `c2` each passed through only one S-box layer before they met. A pair of strings whose differences sat in matching byte columns of those two lanes' last blocks cancelled with a chance of about 2⁻³². That's far too likely when the hash is the key. At 48 bytes it's worse, because lanes 1 and 2 load the same block. A sweep of two-byte differences at every length from 17 to 130 bytes found collisions at dozens of lengths. To check a realistic shape, we built 135 million 128-byte strings that differ only in two single-letter fields in those matching columns: 12 collisions, against 10.6 expected at 2⁻³².

A first fix absorbed the lanes one after another with one round each, and still collided. The fix that worked gives the running state two rounds before each lane joins, and that turned up one more, smaller flaw: in strings of 74–79 bytes, grypL's tail block overlaps the block before it with only one round between them, and those cancelled at about 2⁻⁴². One extra round on each chain before the tail fixed it.

Results on the fixed hash, SMHasher3 with `--extra`:

| | Tests passed | Full 128-bit collisions |
|---|---|---|
| gryponyx, 128 bits | **252 / 252** | 0 |
| gryponyx, low 64 bits | **252 / 252** | 0 |
| gryponyx before the fix, 128 bits | 250 / 252 | Sparse 96 B: 6; TwoBytes 48 B: 1,347 |
| XXH3_128, the control | 216 / 252 | 16, all across different seeds; 0 within one seed |

The fixed hash also gave 0 collisions in the two-byte sweep from 17 to 200 bytes (4,370 cases), and 0 in the 135 million two-field strings.

SMHasher ran on x86. The x86 build gave the same output, bit for bit, as the ARM hash, and SMHasher's own verification codes matched on both machines. So these results are for the same function the speed numbers measure.

## Credit where it's due: gxhash

The paths for 13 bytes and up are a specialist variant of the construction used by [gxhash](https://github.com/ogxd/gxhash), by Olivier Giniaux. gxhash absorbs 16-byte blocks with AES rounds over parallel lanes, reads an overlapping final block, and finishes with AES rounds with the length folded in. Our study began from a prototype with gxhash's structure, and it was the best starting point we had.

We took the structure, not the code. Ours is C++ written from scratch, and it's at [mabel-dev/gryponyx](https://github.com/mabel-dev/gryponyx) under Apache-2.0, with gxhash credited in its NOTICE. In the engine its round keys are secret and random per process. The speed benchmark and the first SMHasher run used fixed keys built from well-known published constants: the 64-bit golden-ratio constant, xxHash's primes and MurmurHash3's finaliser constants. Where ours is different:

* **It never reads past the end of a string.** gxhash reads 16 bytes from the start of a short input when they sit inside one 4 KiB page, and masks off the excess. That's fast. We use overlapping loads that stay inside the string, so the hash needs no padding and no page check.
* **One shape per tier.** gxhash's lane count grows with length (one lane up to 64 bytes, then 2, 4, 8 and 16). We use four lanes or chains from 17 bytes up, so the loop keeps the same shape across a column of mixed lengths.
* **The four rules above.** Testing forced them on our own designs. We haven't tested gxhash itself and make no claim about it.
* **The length-keyed single block for 13–16 bytes**, grypM.
* **An exact permutation for 12 bytes or less**, gryp4, which isn't a hash at all.

Hashing with AES rounds is a well-trodden path. [AquaHash](https://github.com/jandrewrogers/AquaHash) (2019) is a 128-bit hash built on AES intrinsics, with separate designs for small and large keys. [Meow hash](https://github.com/cmuratori/meow_hash) is a 128-bit AES-NI hash. [aHash](https://github.com/tkaitchuck/aHash), widely used in Rust, uses hardware AES rounds where the build target enables them. For short inputs, [Haraka v2](https://github.com/kste/haraka) (Kölbl, Lauridsen, Mendel and Rechberger, [ePrint 2016/098](https://eprint.iacr.org/2016/098)) is a short-input hash for 256- and 512-bit inputs, built for AES-NI. It's the nearest relative of gryp4's keyed rounds over a small block.

## 14.5 billion rows

The query that matters most for this hash is a `GROUP BY` on one string column, because that's where every row's key goes through it. Here's one on our PyPI downloads table, 14.5 billion rows, grouped by project:

~~~sql
SELECT COUNT(*), project
FROM opteryx.test.pypi_large
GROUP BY ALL
~~~

We ran it about 24 hours apart, on the same machine spec and the same static data. In between, the hash and the 128-bit keys in the hash tables went in. The only other changes were to our embedding model and to how we persist query results, and neither touches the aggregate:

| Operator | Before | After | Speed-up |
|---|---:|---:|---:|
| Table scan | 25,836 ms | 20,839 ms | 1.24× |
| Aggregate | 91,884 ms | 38,458 ms | **2.39×** |
| Total | 117,720 ms | 59,297 ms | 1.99× |

Both runs read the same 14.5 billion rows (107.87 GB into the aggregate) and returned the same 857,293 groups. The aggregate is where the change lands: 53 seconds faster, out of the 58 the whole query saved.

It doesn't win everywhere. Every stored key is 8 bytes bigger, and hash tables stride over 16 bytes instead of 8. In our `GROUP BY` review in October, hashing was at most about 5% of `GROUP BY` CPU, so a faster hash can't always pay for wider keys. On a first ClickBench run on a Mac, the heaviest key queries were **7–14% slower** than before the change, and all 43 queries took 3,896 ms against 3,689 ms, about 6% more. That run wasn't interleaved with the old build, so treat it as indicative. Most of the remaining cost is in the AES rounds themselves and the 16-byte strides in the hash tables.

We think a few percent on some queries is the right price for not returning the wrong answer. We'll keep working on getting it back.

## How long until a collision?

128 bits doesn't make collisions impossible for keys over 15 bytes. It makes them unlikely. Here's how unlikely, on a workload far bigger than most people run.

Say you run a `GROUP BY` over **a billion distinct keys**, all longer than 15 bytes, **once a minute, every minute**, forever. Each query has about 5 × 10¹⁷ pairs of keys that could collide. If the identity behaves like a random 128-bit number:

| | 64-bit identity | 128-bit identity |
|---|---|---|
| Chance of a collision in one query | about 1 in 37 | about 1 in 680 quintillion (6.8 × 10²⁰) |
| Time until a collision is more likely than not | **about 26 minutes** | **about 900 trillion years** |

900 trillion years is about 65,000 times the current age of the universe.

A few caveats, to be fair to the numbers:

* The table assumes a hash that behaves like random, and that's the thing we test for rather than prove. SMHasher found two places where ours didn't, and we can't promise it was the last. For strings of 15 bytes or less there's nothing to assume: they can't collide.
* A billion **distinct** keys is the worst case. A `GROUP BY` over a billion rows with a million distinct values has a million times fewer pairs that could collide.
* The 64-bit column is the best a 64-bit hash could do. Ours did worse, because some collisions could be built on demand.

## The honest part

* **It's single-purpose.** We judged it only by what the engine needs: no collisions where the hash is the key, and an even spread in the bits that route. Its round keys are secret, drawn at random once per process. With public keys the rounds can be inverted, and anyone could solve for a collision on a key of 16 bytes or more. With secret keys that needs keys that never leave the process. That's the extent of our claim: it isn't a vetted keyed hash, and we make no HashDoS claim for it. Strings of 15 bytes or less are exact whatever the keys. Don't use it for anything else.
* **Our own tests weren't enough.** SMHasher found two flaws our battery had passed. The battery and the engine's tests now cover both, but a hash is only as good as the tests it has failed.
* **One machine, one architecture, for speed.** Every speed number here comes from Macs. SMHasher ran on x86, but SMHasher speed figures aren't comparable with ours and we don't use them. Opteryx runs in production on ARM (Google Axion) and on x86, and the AES costs, and so the tier boundaries, need measuring on both.

## Where that leaves us

We still think trusting the identity, rather than comparing keys, is a reasonable design. We now think it's only reasonable with an identity wide enough that chance doesn't matter and short keys that can't collide at all, and that's the version we're shipping.

If you've ever had a `GROUP BY`, `DISTINCT` or join result from Opteryx that looked wrong, and the keys were short strings, we'd like to hear about it.

— Justin
