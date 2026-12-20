import { createHash } from "node:crypto";
import failing from "./playground-failing.json" with { type: "json" };
import { isReadOnlySelect, PLACEHOLDER } from "./studioLink";

/*
 * "Try in Playground" links for SQL examples, built at compile time.
 *
 * playground.opteryx.app runs SQL with no sign-in, so it is the quickest way
 * for a reader to see an example work. Its #sql= fragment takes the SQL as
 * plain percent-encoded text and opens it in the editor unrun
 * (opteryx-playground static/app.js fromHash is the source of truth).
 *
 * The playground reads far less than Studio, so the rule is narrower:
 *   - a single read-only SELECT with no placeholders, as for Studio;
 *   - every table is one the playground holds: the engine's own samples
 *     below, or public.astronomy.*. Anything else ($me, a workspace table,
 *     READ_PARQUET(...)) would only fail there.
 * scripts/check-playground-links.mjs runs every example that qualifies against
 * the live playground and records the ones that fail in playground-failing.json
 * (by a hash of their SQL), so they get no button until a later run sees them
 * work. Most failures are in pages generated from opteryx-core, which is
 * where they need fixing.
 */

export function sqlKey(sql: string): string {
  return createHash("sha256").update(sql.trim()).digest("hex").slice(0, 16);
}

const FAILING = new Set((failing as { key: string }[]).map((f) => f.key));

const PLAYGROUND_URL = "https://playground.opteryx.app/";

// The engine's built-in samples the playground answers. $me, $grants and the
// like belong to a signed-in Studio session.
const PLAYGROUND_SAMPLES = new Set(["$planets", "$no_table"]);

function readsOnlyPlaygroundTables(sql: string): boolean {
  const bare = sql
    .replace(/--[^\n]*/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/'(?:[^']|'')*'/g, "''");
  // A quoted table name (FROM `my-bucket.my-data`) is never one of the playground's.
  if (/\b(?:FROM|JOIN)\s+[`"]/i.test(bare)) return false;
  const ctes = new Set(
    [...bare.matchAll(/(?:\bWITH|,)\s+([A-Za-z_][\w]*)\s+AS\s*\(/gi)].map((m) => m[1].toLowerCase()),
  );
  for (const m of bare.matchAll(/\b(?:FROM|JOIN)\s+([A-Za-z_$][\w$]*(?:\.[\w$]+)*)(\s*\()?/gi)) {
    const name = m[1].toLowerCase();
    if (m[2]) return false; // table functions read files the playground cannot reach
    if (ctes.has(name)) continue;
    if (PLAYGROUND_SAMPLES.has(name)) continue;
    if (name.startsWith("public.astronomy.")) continue;
    return false;
  }
  return true;
}

// Whether an example qualifies, before the record of which ones fail.
export function playgroundCandidate(sql: string): boolean {
  const text = sql.trim();
  return isReadOnlySelect(text) && !PLACEHOLDER.test(text) && readsOnlyPlaygroundTables(text);
}

export function playgroundLinkFor(sql: string): string | null {
  const text = sql.trim();
  if (!playgroundCandidate(text) || FAILING.has(sqlKey(text))) return null;
  return `${PLAYGROUND_URL}#sql=${encodeURIComponent(text)}`;
}
