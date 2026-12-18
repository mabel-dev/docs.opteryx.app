# Gryponyx — the key hash

[Gryponyx](https://github.com/mabel-dev/gryponyx) is the hash Opteryx uses to tell keys apart in `DISTINCT`, `GROUP BY` and joins. It turns a string key, or a key made of several columns, into a 128-bit identity, and the engine treats two keys with the same identity as the same key. It never goes back to compare the bytes.

That only works if two different keys essentially never share an identity, so most of this page is about why they don't, and how that was tested.

---

## Why a 128-bit identity

A hash table keyed on a 64-bit hash has two problems at scale.

- **Chance collisions.** With billions of distinct keys, two of them will eventually share a 64-bit hash. If the engine doesn't compare bytes, it merges two groups or joins the wrong rows.
- **Constructed collisions.** A fast 64-bit string hash with fixed constants can be solved: given one string, someone can write another with the same hash. That gives a wrong answer on demand.

Comparing bytes on every match fixes both, but it costs a second pass over the key data on every probe, and with strings that's a pointer chase. Gryponyx removes the need instead. Its identity is 128 bits, its keys are secret, and strings of 15 bytes or less are mapped exactly, so they can't collide at all.

Keys that are already exact in 64 bits, such as a single integer, date or timestamp column, keep their 64-bit path. The planner picks the width for each key set when it builds the plan.

---

## Secret keys, never shared

Gryponyx is built from AES rounds with four 128-bit round keys. Opteryx draws them at random from the operating system when the process starts.

- **The keys must stay secret.** An AES round is easy to run backwards if you know its key, so with known keys a collision can be solved for. With secret keys, building one needs keys that never leave the process.
- **An identity never leaves the process.** Two processes have different keys, so their identities don't match. Spilled data, statistics and partial results sent between workers carry the key values, never their identities.
- `OPTERYX_KEY_SEED` pins the keys, for tests and debugging only.

---

## How a string is hashed

| length | function | how | collisions |
|---|---|---|---|
| ≤ 12 B | `gryp4` | The 16-byte [string slot](draken-german-strings) (length, then the bytes zero-padded) through a 4-round keyed AES permutation. | None. A permutation of a unique encoding can't collide. |
| 13–15 B | `grypM` | The same rounds on a second 16-byte encoding: the length in byte 0, then the string. No ≤ 12 B slot has that shape. | None. |
| 16 B | `grypM` | The 16 bytes through 4 rounds on a key schedule of their own. | None among 16 B strings; 2⁻¹²⁸ against a shorter one. |
| 17–63 B | `grypS` | Four overlapping 16-byte loads that cover the string, each through one keyed round, then `grypMix`. | 2⁻¹²⁸ class. |
| ≥ 64 B | `grypL` | Four chains over 64-byte groups. Each chain gets one more round, then absorbs its block of the last 64 bytes, which overlap the group before. Then `grypMix`. | 2⁻¹²⁸ class. |

`grypMix` brings the four lanes together one after another, with two rounds before the next lane joins, and `grypFin` adds the length and finishes with three more rounds.

Most `GROUP BY` and join keys are short: codes, ids, names, country and status values. Those take the exact tiers and cost one 4-round permutation.

### NULL and multi-column keys

A NULL key has one identity of its own, `NULL_ID`, drawn at random with the keys. A value matches it only if its identity happens to equal `NULL_ID`, a 2⁻¹²⁸ chance. A key of several columns folds each column's identity into a running total, with a 4-round permutation and a different key for each column position, so `(a, b)` and `(b, a)` differ.

---

## How it was tested

Gryponyx was run through [SMHasher3](https://gitlab.com/fwojcik/smhasher3), the strictest public test suite for hash functions, with its `--extra` tests:

| hash | tests passed |
|---|---|
| **Gryponyx (128 bits)** | **252 / 252** |
| Gryponyx (low 64 bits, used for bucket placement) | 252 / 252 |
| XXH3-128 | 214 / 250 |
| gxhash | 225 / 250 |

SMHasher3 is written for general-purpose hashes, and a pass there is the bar Gryponyx was held to. It didn't pass at first. The first versions failed in two places, and both were fixed:

- **13–16 B strings.** Every 13–15 B string shared its identity with some 16 B string. The fix gave 13–15 B strings their own encoding and 16 B strings their own key schedule.
- **17 B and longer.** The four lanes were combined after only one round each. Two strings that differed by a single character in each of two lanes, at positions lining up in one AES column, collided at about 1 in 4 billion. Templated strings, such as fixed-format URLs or log lines with one-character fields, can have that shape. Strings over 64 B had a smaller version of the same flaw where the last block overlaps the one before it.

  The fix is `grypMix` and the extra round before the tail. On 135 million templated 128 B strings the old combine produced 12 collisions, as the theory predicted; the new one produced none. A sweep of every length from 17 to 200 B, with keys that differ in one or two bytes inside each 16-byte window, also found none. The fix costs about 10% on strings over 16 B.

---

## How fast

Nanoseconds per string on an Apple Silicon Mac, hashing a column of independent strings. This times the hash on its own, not a query.

| length | Gryponyx | XXH3-64 | XXH3-128 |
|---|---|---|---|
| 8 | 0.50 | 1.71 | 1.96 |
| 16 | 1.76 | 1.62 | 2.40 |
| 24–32 | 2.4 | 2.0 | 2.8 |
| 48–63 | 2.45 | 2.9 | 3.65 |
| 100–128 | 2.7 | 3.4 | 4.1 |
| 200–256 | 3.5 | 5.5 | 7.1 |

Gryponyx is faster than XXH3-128 at every length, and faster than XXH3-64 everywhere except 16–32 B. A 64-bit hash would also need the bytes compared on every match, which Gryponyx avoids.

---

## The standalone library

Gryponyx is published on its own as a header-only C++ library, [mabel-dev/gryponyx](https://github.com/mabel-dev/gryponyx), with its tests and the SMHasher3 adapter. For the same keys it gives exactly the identities the engine does. It runs on AArch64 with the AES extension, x86-64 with AES-NI, or a portable scalar round, and all three give the same bits.

It is made for one job. It is not a general-purpose hash, a MAC or a fingerprint, and its output should never be stored or sent.

The long-string tiers follow the design of [GxHash](https://github.com/ogxd/gxhash) by Olivier Giniaux. Gryponyx combines the lanes differently and adds the round before the tail. Those two changes remove the collisions SMHasher3 finds in GxHash, which fails 25 of its tests.

---

## In short

Gryponyx gives every string and multi-column key a 128-bit identity under secret, per-process keys, so `DISTINCT`, `GROUP BY` and joins can compare keys without touching their bytes. Strings of 15 bytes or less are mapped exactly, longer ones pass SMHasher3 in full, and it is faster than XXH3-128 while doing it.
