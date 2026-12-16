# Tyran — the regex engine

[Tyran](https://github.com/mabel-dev/tyran) is the regular-expression engine inside Opteryx. It runs [`RLIKE`](/docs/reference/sql/operators/rlike) and [`NOT RLIKE`](/docs/reference/sql/operators/notrlike), [`REGEXP_REPLACE`](/docs/reference/sql/functions/regexp_replace), [`REGEXP_EXTRACT`](/docs/reference/sql/functions/regexp_extract) and [`REGEXP_COUNT`](/docs/reference/sql/functions/regexp_count), and most `LIKE` patterns too. It is pure C++, it matches in time linear in the subject, and it gives the same answer as RE2 — but none of RE2's matchers run. RE2 is used only to *parse* the pattern; tyran compiles the parse tree and runs it itself.

Like [Rugo](rugo), tyran is also published on its own, as the dependency-free `tyran` package on PyPI.

---

## Why its own engine

Regex in a SQL engine is a narrower problem than regex in general. The pattern is almost always a constant, known at plan time; the subjects are millions of short byte strings arriving in columns; and the answer that matters is usually a yes/no, a count, or one captured group. A general engine spends effort on things that problem doesn't need, and leaves on the table the things it does — a different execution strategy per pattern shape, chosen once, with no allocation per row.

Tyran is built for that shape. Before it, `REGEXP_REPLACE` only worked for whole-string extraction, and `RLIKE` ran on a separate state-table engine with its own limits. Now every accepted pattern runs, every function shares one compiler, and the fast paths that existed are tiers inside it.

---

## RE2's syntax, RE2's answers, bytes

Three decisions fix tyran's behaviour:

**RE2 parses, tyran runs.** Pattern syntax is RE2's, with flags written inline — `(?i)`, `(?s)`, `(?m)`, `(?U)`. The match is the one RE2 would give: leftmost first, then the first alternative that matches (`a|ab` against `ab` matches `a`), greedy unless written lazy. The one deliberate difference is a loop whose body can match empty, where RE2 is not self-consistent; there tyran gives Perl's answer.

**Bytes, not characters.** Patterns and subjects are bytes; `.` is one byte and a class member is one byte. Text is matched as its UTF-8, so a non-ASCII literal like `é` matches as expected, but `.` takes two steps to cross it. `\d`, `\w`, `\s`, `\b` and `(?i)` have their ASCII meaning.

**Linear time, always.** There is no backtracking. `(a*)*b` against twenty thousand `a`s returns at once. The price is that lookaround, backreferences inside the pattern, and possessive quantifiers are refused — a refused pattern is an error at plan time naming the reason, never a slow query.

---

## Compiled once, at plan time

Tyran has two halves. The **compiler** turns a pattern (and, for `REGEXP_REPLACE`, a replacement template) into a **program** — a versioned byte blob. The **runtime** takes a program and a byte string and answers. The runtime depends on nothing; the compiler is the only part that links RE2's parser, so it lives only in the engine, never in the Rugo wheel.

When the binder or optimizer sees a regex call with a constant pattern, it compiles the program once and replaces the pattern argument with the blob, passed down as an ordinary constant `VARBINARY` operand. The [Draken](draken) kernels own the batch loop: they decode the program once per thread, keep a reusable matcher alongside it, and call tyran per row with no allocation. A small per-thread cache, keyed on the blob's bytes, means a program reused across morsels is not decoded again.

Because the pattern is compiled at plan time, an invalid pattern fails before any data is read.

---

## Tiers

The compiler picks one way to run each pattern and records it in the program. There is no switching at run time, and the chosen tier is reported in telemetry, so a slow path is never hidden.

| tier | patterns it takes | how it runs |
|---|---|---|
| literal | no metacharacters — `www\.` | SIMD substring search |
| class-run | one byte class, or one class repeated — `[0-9]+`, `\s+` | SIMD byte classification |
| steps | anchored whole-string extraction — `^https?://([^/]+)/.*$` | a straight-line step program, no search |
| table | match-only patterns with a small byte-level DFA | one table load per byte, with skip-ahead and a literal prefilter |
| literal program | match-only literals joined by `.*` gaps — `google.*search` | successive substring searches |
| general | everything else, including captures and lazy quantifiers | see below |

Every tier must give the general tier's answer, byte for byte. That is how the fast tiers are tested: generated subjects are run through each fast tier and through the general tier, and any disagreement is a bug in the fast tier. A fast tier that measures no faster than the general tier is deleted rather than kept.

### Inside the general tier

The general tier runs any accepted pattern, and does the cheapest work first; each step runs only when the one before cannot answer.

1. **Prefilter.** The compiler records the longest literal every match must contain — `google\.(com|ru)` must contain `google.` — and a row without it is rejected with one substring search.
2. **Lazy DFA.** States are built from the program only as the data visits them, up to a fixed budget; a DFA that fills its budget flushes and carries on. It answers "is there a match?" with one table lookup per byte, and skips stretches where no match can begin. For `RLIKE` this is the whole job. Word boundaries and multi-line anchors are tracked in the DFA state, so `\b` and `(?m)` don't force a slower path.
3. **Where the match is.** For extract, count and replace, an ordered DFA finds where the leftmost-first match *ends*, and a reverse DFA run back from there finds where it *begins*.
4. **Captures.** Only now, and only over that one span, does tyran resolve capture groups — with a search that never revisits the same (instruction, position) pair, so it stays linear. When only the whole match is needed (`REGEXP_COUNT`, a `\0` template), this step is skipped.

On 100M ClickBench rows, these steps took `URL RLIKE '(?i)google\.(com|ru)'` from 1984 ms to 168 ms, and `REGEXP_REPLACE(URL, 'yandex\.([a-z]+)', 'Y.\1')` from 4345 ms to 316 ms, with identical answers.

---

## LIKE runs on tyran too — where it is faster

A `LIKE` pattern is a regex in disguise: `%` is `.*`, `_` is `.`. After predicate pushdown, the optimizer rewrites a case-sensitive `LIKE` or `NOT LIKE` with a constant pattern into an `RLIKE` on a tyran program — but only the shapes where tyran measured faster.

- **General globs** (`'%google%search%'`, `'http://%yandex%'`) and **`LIKE ANY`** go to tyran: on ClickBench URLs these ran in roughly half the time of the dedicated `LIKE` kernel, because several `LIKE`s become one alternation walked in a single pass.
- **Exact, prefix, suffix and plain-contains** patterns keep their own kernels, which are already a single comparison or substring search.
- **`ILIKE`** stays on the `LIKE` kernel: tyran's case folding is ASCII-only, and a case-folded literal falls to the general tier.

The rewrite happens *after* pushdown deliberately. A connector that renders SQL — PostgreSQL, say — is offered the `LIKE` the query wrote, which it can push to the database; only a connector that takes the compiled form, as the native file readers do, receives the tyran program.

---

## Pattern sets

Tyran can also compile up to 31 patterns into one **set**: a single byte-level state machine that answers, in one pass over a value, which of the patterns match it whole, as a bitmask. A set takes no assertions and no case-insensitive matching, and is refused rather than allowed to grow past its state budget.

Sets are how the catalog profiles string columns when it writes a data file. Every value of every string column is walked once through a set of content patterns — URL, email, UUID, IP address, ISO date, integer, decimal and more — and the counts per pattern are stored with the file's statistics. One pass classifies the column against every pattern at once.

---

## How fast

Against other engines on 200,000 URL-like and log-line strings, one thread, called from C++ with every engine's answers checked against tyran's first, tyran beats RE2 on ten of eleven workloads — often by 2–3× — and is fastest of all on five, with the Rust `regex` crate ahead by a few milliseconds on most of the others. The [benchmark tables](https://github.com/mabel-dev/tyran#how-fast) and the scripts to reproduce them are in the tyran repository.

The places tyran is still behind are known: a pattern that needs a very large DFA (`a.{9}$`) and an anchored extraction that doesn't fit the steps tier both run slower than RE2's best case.

---

## In short

Tyran is regex shaped for SQL: parsed by RE2 and answering as RE2 does, matched over bytes in linear time, compiled once at plan time into a program the Draken kernels run without allocating, with a tier per pattern shape and a general path that takes whatever the fast tiers don't. It runs `RLIKE`, the `REGEXP_` functions, most globbed `LIKE`s, and the catalog's column profiling — one engine where there used to be a separate special case for each.
