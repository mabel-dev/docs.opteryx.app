#!/usr/bin/env node
// Run every SQL example that qualifies for a "Try in Playground" button
// against the live playground, and record the ones that fail in
// app/lib/playground-failing.json, which keeps the button off them. Not part of
// the build: it makes one request per example, paced under the playground's
// rate limit (20 a minute per IP), so a full run takes about 13 minutes.
// Rerun it after an engine release or a docs change to SQL examples, and
// commit the JSON.
//
//   node scripts/check-playground-links.mjs                  # run them all, rewrite the JSON
//   node scripts/check-playground-links.mjs --list           # only list them
//   node scripts/check-playground-links.mjs --match <text>   # only paths containing <text>;
//                                                            # reports, leaves the JSON alone
//
// An example whose first line is a `-- Error:` comment shows what the engine
// refuses, so it passes when the playground refuses it, and fails if it runs.
//
// A failure is fixed in the page, or, for a generated function page, in its
// source in opteryx-core.

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// app/lib imports siblings without the .ts extension, as Next expects.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (specifier.startsWith(".") && !specifier.endsWith(".ts")) return next(specifier + ".ts", context);
      throw error;
    }
  },
});
const { playgroundCandidate, sqlKey } = await import("../app/lib/playgroundLink.ts");

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const API = "https://playground.opteryx.app/api/query";
const PACE_MS = 3200;

function* markdownFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* markdownFiles(path);
    else if (name.endsWith(".md")) yield path;
  }
}

const examples = [];
for (const dir of ["reference", "content"]) {
  for (const file of markdownFiles(join(ROOT, dir))) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(/^```sql[^\n]*\n([\s\S]*?)^```/gm)) {
      const sql = m[1].trim();
      if (playgroundCandidate(sql)) {
        const line = text.slice(0, m.index).split("\n").length;
        examples.push({ where: `${relative(ROOT, file)}:${line}`, sql });
      }
    }
  }
}

const matchAt = process.argv.indexOf("--match");
const match = matchAt === -1 ? null : process.argv[matchAt + 1];
if (match) examples.splice(0, examples.length, ...examples.filter((e) => e.where.includes(match)));

// The page's own convention for an example that is meant to be refused.
const expectsError = (sql) => /^--\s*Error\b/i.test(sql);

if (process.argv.includes("--list")) {
  for (const e of examples) console.log(e.where);
  console.log(`${examples.length} examples qualify for a Try in Playground button`);
  process.exit(0);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const failures = [];
for (const [i, e] of examples.entries()) {
  for (;;) {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sql: e.sql }),
    });
    if (response.status === 429) {
      await sleep(1000 * Number(response.headers.get("Retry-After") || 5));
      continue;
    }
    const body = await response.json().catch(() => ({}));
    const error = String(body.error || body.detail || "").split("\n")[0];
    if (expectsError(e.sql)) {
      // Refused as the page says: a pass. A 5xx is the playground failing, not the example.
      if (response.ok || response.status >= 500) {
        const why = response.ok ? "marked -- Error: but ran" : error;
        failures.push({ key: sqlKey(e.sql), where: e.where, status: response.status, error: why });
        console.log(`FAIL ${e.where} (${response.status}) ${why}`);
      } else if (match) {
        console.log(`ok   ${e.where} refused as expected: ${error}`);
      }
    } else if (!response.ok) {
      failures.push({ key: sqlKey(e.sql), where: e.where, status: response.status, error });
      console.log(`FAIL ${e.where} (${response.status}) ${body.error || body.detail || ""}`);
    }
    break;
  }
  if ((i + 1) % 20 === 0) console.log(`${i + 1}/${examples.length}`);
  await sleep(PACE_MS);
}

if (match) {
  console.log(`${examples.length - failures.length} of ${examples.length} matching examples passed (JSON left as it was)`);
  process.exit(failures.length ? 1 : 0);
}
writeFileSync(
  join(ROOT, "app/lib/playground-failing.json"),
  JSON.stringify(failures, null, 2) + "\n",
);
console.log(`${examples.length - failures.length} of ${examples.length} examples passed; ${failures.length} recorded as failing`);
