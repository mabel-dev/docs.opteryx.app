---
title: Tyran a Regex
description: Opteryx had three regex paths. Each one took only the shapes it was fast at and refused everything else. Tyran replaces them with one engine. It parses with RE2, runs patterns itself, and picks a tier for each pattern at plan time. Here's what it runs, where it's fast, and where we kept the old code because tyran lost.
date: 2026-12-08
author: Justin Joyce
role: Opteryx Engineering
tags:
  - regex
  - performance
  - sql
  - draken
  - engine-internals
---

# Tyran a Regex

## TL;DR

* [Opteryx](https://github.com/mabel-dev/opteryx-core) used to answer regular expressions three different ways. Each one took only the pattern shapes it was fast at. `REGEXP_REPLACE` accepted only whole-string `^…(group)…$` extraction, and `RLIKE` refused patterns whose state table got too big.
* **[Tyran](https://github.com/mabel-dev/tyran)** is now the one regex engine for Opteryx, Rugo and Draken. RE2 parses the pattern. Tyran runs it. RE2's matchers never execute.
* For each pattern, the compiler picks one execution tier at plan time: literal, class-run, step program, state table, or a general matcher. A valid pattern is never refused for being slow. It runs on the general tier, and EXPLAIN says so.
* On 100 million ClickBench rows, patterns that used to fall to the slow path got **5 to 14× faster**. `REGEXP_REPLACE` now takes any pattern, and `REGEXP_EXTRACT` and `REGEXP_COUNT` are new.
* We pointed `LIKE` at tyran too, and kept it only where it won. General globs are about **1.6 to 2× faster**. A plain `'%x%'` stays on the substring search, which tyran loses to by 2.4×.
* Fuzzing tyran against RE2 found 8 tyran bugs, now fixed, and [one bug in RE2](https://github.com/google/re2/issues/715) itself.

## Three regex engines, each with gaps

Before Tyran, a regular expression in Opteryx went down one of three paths:

* **`RLIKE`** compiled to an eager byte DFA and walked it with a fast table loop. That's very fast ([here's how we made it so](/blog/2026-10-27-dfa-rlike)) until the state table gets too big. Above a budget the pattern was refused.
* **`REGEXP_REPLACE`** was really one function: whole-string capture extraction (`REGEXP_REPLACE(s, '^…(grp)…$', '\1')`). It powers ClickBench Q28 and is very fast ([the story of that one](/blog/2026-04-24-regex-replace)). Anything else was refused.
* **`LIKE`** had its own compilers, plus an op-program for literals joined by `%`.

Each path was fast at what it took. Between them they covered a few shapes and refused the rest. A user who wrote an ordinary regular expression often got an error instead of an answer.

We looked at running RE2 itself and decided against it. On the shapes SQL workloads actually use, our own walkers were several times faster. RE2's parser is a different matter. It's thorough, well tested, and it defines what a pattern means, so we kept it for that.

## What tyran is

Tyran is a small C++ regex engine in the [Opteryx repo](https://github.com/mabel-dev/opteryx-core), next to Draken and Rugo. It depends on nothing in Opteryx, and it's also packaged as a standalone Python library: [mabel-dev/tyran](https://github.com/mabel-dev/tyran). It has two halves:

| half | does | depends on | ships in |
|---|---|---|---|
| compile | pattern (and template) → program blob | RE2's parser | `opteryx_core` only, at plan time |
| runtime | program + byte strings → matches | nothing | everywhere Draken kernels are |

The program is a versioned byte blob. The planner passes it to the kernel as a constant `VARBINARY` operand, so the parser never reaches the Rugo wheel.

These rules were decided before any code was written:

* **RE2 may parse, never execute.**
* **RE2's answers.** The leftmost match wins, then the first alternative, and repeats are greedy unless written lazy. Every tier must give the answer RE2 would give.
* **Bytes.** `.` is one byte, and so is each member of a class. A `VARCHAR` is matched as its UTF-8 bytes. So `.` can match half of a multi-byte character, and `(?i)` folds ASCII letters only. We document that rather than hide it.
* **No refusals for speed.** A valid pattern that fits no fast tier runs on the general tier. It is never refused.
* **No run-time switching.** The tier is chosen once, at plan time, and written into the program.

Some things are still refused, because they have no meaning over bytes or because RE2 rejects them: `\p{...}` classes, a non-ASCII character inside `[...]`, lookaround, backreferences in the pattern, and possessive quantifiers. The refusal message names the construct.

## The tiers

| tier | runs | came from |
|---|---|---|
| literal | a pattern with no metacharacters | the existing SIMD substring search |
| class-run | global replace of one byte class, or one class repeated | new |
| step program | anchored whole-string extraction and templates | the old `REGEXP_REPLACE` extractor, widened |
| literal program / state table | boolean match | the old `RLIKE` and `LIKE` walkers, moved in |
| general | everything else: captures, lazy quantifiers, `\b`, big patterns | new |

### The general tier

Being the fallback doesn't mean the general tier gets to be slow. It works in three steps, cheapest first, and each step runs only when the one before can't answer:

1. **Prefilter.** The compiler records the longest literal every match must contain. For `google\.(com|ru)` that's `google.`. A row without it is rejected with one substring search.
2. **Lazy DFA.** States are built only as the data reaches them, up to 2,048 of them. Checking for a match costs one table load and one test per byte, and the DFA skips stretches where no match can start. For `RLIKE` this is the whole job. For replace and extract, it throws out rows that have no match.
3. **Boundaries and captures.** A depth-first search in priority order that never tries the same instruction at the same position twice (RE2's BitState). Past a size limit it switches to a thread-list simulation.

Here's what that bought, on 100 million ClickBench rows on a Mac, with identical answers before and after:

| query | before | after |
|---|---|---|
| `URL RLIKE '(?i)google\.(com\|ru)'` | 1,984 ms | 168 ms |
| `URL RLIKE '\bauto\b'` | 2,100 ms | 228 ms |
| `URL RLIKE 'a.{9}$'` (too many states for the eager DFA) | 2,977 ms | 430 ms |
| `REGEXP_REPLACE(URL, 'yandex\.([a-z]+)', 'Y.\1')` | 4,345 ms | 316 ms |
| `REGEXP_REPLACE(URL, '([a-z]+)\.(ru\|com)/', '\2:\1/')` (64% of rows match) | 10,740 ms | 2,395 ms |

For scale, the old eager DFA runs `URL RLIKE 'google\.(com|ru)'` in 118 ms, and a no-regex control (`URL <> ''`) takes 62 ms. The general tier is a fallback that holds up, not a match for the fast tiers.

### The fast replace tiers

A literal pattern or a single byte class doesn't need a matcher. It needs a faster `find`. We measured on 200,000 URL-like strings, on one thread, in MB/s of input:

| pattern → template | general | fast tier |
|---|---|---|
| `www\.` → `` | 123 | 2,046 |
| `http://` → `https://` | 110 | 1,654 |
| `[aeiou]` → `_` | 68 | 538 |
| `[0-9]+` → `#` | 90 | 980 |
| `\s+` → ` ` | 108 | 1,427 |

Every program still carries its general instructions. The tests run each fast tier against the general tier and check that the bytes agree.

### Moving the old walkers without losing speed

The rule for moving existing code into tyran was: **no slower**. ClickBench Q28's extraction had to land within 2.5% of the old extractor. It runs on the step tier now: 324.6 ms before and 331.7 ms after, a median of 1.022 over 11 interleaved rounds, with identical answers. On the general tier it had been 4.4× slower.

`RLIKE` moved onto tyran's literal-program and state-table tiers. Ten patterns, A/B, came out between 0.986 and 1.008 of the old times. That's neutral, which was the goal. After the move, the old Cython compilers, the old extractor and its SIMD dispatch header were deleted.

## What SQL users get

* **`REGEXP_REPLACE(s, pattern, template)`** takes any pattern. It replaces every non-overlapping match, left to right. `\0` is the whole match and `\1`–`\9` are groups.
* **`REGEXP_EXTRACT(s, pattern[, group])`** (new) returns the first match's group. It's NULL when nothing matches, so "no match" and "empty match" are different answers. The kernel returns slices of the input and copies nothing.
* **`REGEXP_COUNT(s, pattern)`** (new) counts non-overlapping matches. It follows RE2, so `REGEXP_COUNT('x', 'x*')` is 1. Python's `re` says 2.
* **`RLIKE`** no longer refuses patterns for size, case folding, inner anchors or non-ASCII content.
* Regex calls inside other functions, such as `LENGTH(REGEXP_EXTRACT(...))`, used to be refused. They are now rewritten like any other call.

## LIKE: tyran had to win to replace the old paths

`LIKE` is the most-used pattern match in SQL, and its common shapes already run on very fast code. We [spent a good part of this year](/blog/2026-04-10-like-performance) on `'%needle%'`: we treat it as a substring search, not a pattern, and use Volnitsky with a sieve prefilter. The rule was that LIKE moves to tyran only where tyran measures faster. So we ran every LIKE both ways: on its own path, and translated to a tyran regex (`%` → `.*`, `_` → `.`). The test was `COUNT(*) WHERE <filter>` on a ClickBench sample, interleaved, median of 7, with counts agreeing every time:

| filter | LIKE path | LIKE | tyran | tyran / LIKE |
|---|---|---|---|---|
| `URL LIKE '%google%'` | substring search | 53.3 ms | 129.8 ms | 2.43 |
| `URL ILIKE '%google%'` | case-folded substring search | 48.4 ms | 176.5 ms | 3.65 |
| `URL LIKE 'http://%'` | prefix | 123.7 ms | 121.2 ms | 0.98 |
| `URL LIKE '%.html'` | suffix | 115.7 ms | 116.3 ms | 1.01 |
| `URL LIKE 'http://%yandex%'` | glob | 209.0 ms | 130.7 ms | 0.63 |
| `URL LIKE '%google%search%'` | glob | 243.0 ms | 117.5 ms | 0.48 |
| 3 ORed `LIKE '%x%'` | LIKE ANY | 406.6 ms | 193.1 ms | 0.47 |

The substring search wins easily. It searches the raw Parquet pages before they're decoded, so most rows are never materialised. Tyran doesn't get close, and ILIKE is worse again. Prefix and suffix come out level. General globs and groups of ORed LIKEs run about twice as fast on tyran.

So we split it by shape. The optimizer still rewrites exact, prefix, suffix and contains patterns to their own operators. What's left is the general glob, `LIKE ANY` and `NOT LIKE ALL`, and that now compiles to one tyran program. A group of ORed LIKEs becomes one alternation instead of a loop over patterns. One case surprised us. A group made only of prefixes and suffixes was **1.7× slower** as an alternation, because the old kernel tests those directly, so those groups stay where they were. ILIKE stays on its own kernel too. After the move, LIKE's own DFA and op-program compilers were deleted.

## Fuzzing against RE2, and a bug in RE2

"RE2's answers" is a promise, so we check it. Before releasing tyran as a standalone library, we built a differential fuzzer. It generates patterns and subjects, runs them through tyran and RE2, and reports any disagreement.

It found **8 bugs in tyran**, and all are fixed. One example: a match-only state table accepted `b(?:x+a)?c` against `"bxc"`. That's wrong, because the optional group has to end in `a`.

It also found one in RE2. A workaround for an older bug, already fixed, in a vendored copy of RE2 put an always-true `(?:\b|\B)` in front of patterns. With that prefix, RE2 started disagreeing with tyran. We checked the disputed cases against Perl and PCRE2, and they sided with tyran.

Reduced, it looks like this. Against the subject `"-"`:

| pattern | RE2 | Perl 5 | PCRE2 10.49 |
|---|---|---|---|
| `(?:\|-\B*)*` | [0,0) | [0,0) | [0,0) |
| `\B(?:\|-\B*)*` | **[0,1)** | [0,0) | [0,0) |

The only difference is a leading `\B`, and `\B` holds at the start of `"-"`. An assertion that holds and consumes nothing shouldn't change which match wins, but in RE2 it does, so RE2 disagrees with itself. The trigger is narrow:

* an empty-width assertion at the start;
* then a star over an alternation whose first branch is empty;
* with a later branch that ends in a starred assertion (`\B*`).

Replace `\B*` with `\B`, `\B?` or `a?` and RE2 is right again. It's still there in current upstream (google-re2 1.1.20261208), and we've reported it as [google/re2#715](https://github.com/google/re2/issues/715). Tyran isn't affected: it uses RE2's parser and simplifier, never its matcher.

## What we haven't finished

* **x86 is unmeasured.** Every number here is from an Apple Silicon Mac.
* **The general tier costs several times more per byte** than the state table. Today only EXPLAIN and telemetry show it. Whether a query should warn about it is still open.

## Engineering takeaways

* **Borrow the parser, not the engine.** The parser decides what a pattern means, so it's the part worth sharing. The engine decides how fast you get the answer, so it's worth owning.
* **A fallback should be slower, not refused.** Users can live with a pattern that's 3× slower. A pattern that errors because a state table got too big is a bug as far as they're concerned.
* **Choose the tier once, and say which one.** The tier is fixed at plan time, so EXPLAIN can name it. Nothing degrades silently at run time.
* **Make it earn the move.** LIKE moved to tyran only where tyran won, and the plain-contains case stayed on code tyran can't beat.
* **Fuzz against the reference before anyone else does.** "RE2's answers" is only a promise if something checks it. And when you fuzz against a reference, bring a second and a third reference: sometimes the reference is the one that's wrong.

— Justin
