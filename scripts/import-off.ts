// Imports Open Food Facts (OFF) into our Supabase `off_products` table.
//
// Two modes:
//   --full   Stream the nightly JSONL export (all products) and upsert.
//            Run once to fill the table, then occasionally (e.g. monthly)
//            to pick up removals, which deltas can't express.
//   --delta  Import OFF's daily delta files (last 14 days are published).
//            Each file is imported once; already-imported files are
//            skipped using the off_import_runs table. Run daily.
//
// Options:
//   --source <url|path>   Full mode: JSONL(.gz) to read instead of the
//                         default OFF export URL. A downloaded local file
//                         is faster to retry.
//   --countries <tags>    Comma-separated OFF country tags to keep.
//                         Default: en:united-kingdom (Trace is UK-first).
//   --all-countries       Keep every product (the whole OFF database).
//   --prune               Full mode: after a successful run, delete rows
//                         the export no longer contains (removed products,
//                         or products now outside the country filter).
//   --limit <n>           Stop after reading n records (for testing).
//   --dry-run             Read and transform only; no Supabase writes and
//                         no env vars needed. Prints counts.
//
// Run:
//   npm run import-off -- --full
//   npm run import-off -- --delta
//   npm run import-off -- --full --source ./off.jsonl.gz --dry-run
//
// Needs EXPO_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env
// (except with --dry-run), and migration 0004_off_products.sql applied.
//
// Licence: OFF data is under the Open Database License (ODbL).
// See docs/OPEN_FOOD_FACTS_MIRROR.md before shipping.

import "dotenv/config";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { offRecordToRow, type OffJson, type SkipReason } from "../services/offRecord";

const FULL_EXPORT_URL = "https://static.openfoodfacts.org/data/openfoodfacts-products.jsonl.gz";
const DELTA_BASE_URL = "https://static.openfoodfacts.org/data/delta/";
const DEFAULT_COUNTRIES = ["en:united-kingdom"];
const BATCH_SIZE = 500;
// OFF asks API users to identify themselves; we do the same for downloads.
const USER_AGENT = "Trace/0.1 (OFF mirror importer)";

interface Args {
  mode: "full" | "delta";
  source: string;
  countries: string[] | null;
  limit: number | null;
  dryRun: boolean;
  prune: boolean;
}

function parseArgs(argv: string[]): Args {
  const has = (flag: string) => argv.includes(flag);
  const value = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  if (has("--full") === has("--delta")) {
    throw new Error("Pass exactly one of --full or --delta.");
  }
  if (has("--prune") && (has("--delta") || value("--limit"))) {
    throw new Error("--prune only works with a complete --full run (no --limit).");
  }
  const countriesArg = value("--countries");
  const limitArg = value("--limit");
  return {
    mode: has("--full") ? "full" : "delta",
    source: value("--source") ?? FULL_EXPORT_URL,
    countries: has("--all-countries")
      ? null
      : countriesArg
        ? countriesArg.split(",").map((c) => c.trim()).filter(Boolean)
        : DEFAULT_COUNTRIES,
    limit: limitArg ? Number(limitArg) : null,
    dryRun: has("--dry-run"),
    prune: has("--prune"),
  };
}

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env`);
  return v;
}

async function openLines(source: string): Promise<AsyncIterable<string>> {
  let input: Readable;
  if (/^https?:\/\//.test(source)) {
    const res = await fetch(source, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok || !res.body) throw new Error(`GET ${source} → HTTP ${res.status}`);
    input = Readable.fromWeb(res.body as import("node:stream/web").ReadableStream);
  } else {
    input = createReadStream(source);
  }
  const stream = source.endsWith(".gz") ? input.pipe(createGunzip()) : input;
  return createInterface({ input: stream, crlfDelay: Infinity });
}

interface Counts {
  read: number;
  upserted: number;
  skipped: number;
  parseErrors: number;
  skipReasons: Record<SkipReason, number>;
}

function newCounts(): Counts {
  return {
    read: 0,
    upserted: 0,
    skipped: 0,
    parseErrors: 0,
    skipReasons: { no_code: 0, bad_code: 0, obsolete: 0, country: 0 },
  };
}

async function upsertBatch(db: SupabaseClient, rows: object[]): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    const { error } = await db.from("off_products").upsert(rows, { onConflict: "code" });
    if (!error) return;
    if (attempt >= 3) throw new Error(`Upsert failed after 3 attempts: ${error.message}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

async function importSource(
  source: string,
  args: Args,
  db: SupabaseClient | null,
  counts: Counts,
): Promise<void> {
  const lines = await openLines(source);
  // Deduplicate within a batch: Postgres rejects an upsert that touches
  // the same primary key twice in one statement.
  let batch = new Map<string, object>();
  const flush = async () => {
    if (batch.size === 0) return;
    if (db) await upsertBatch(db, [...batch.values()]);
    counts.upserted += batch.size;
    batch = new Map();
  };

  for await (const line of lines) {
    if (args.limit !== null && counts.read >= args.limit) break;
    if (!line.trim()) continue;
    counts.read++;
    let record: Record<string, OffJson>;
    try {
      record = JSON.parse(line);
    } catch {
      counts.parseErrors++;
      continue;
    }
    const result = offRecordToRow(record, { countries: args.countries });
    if (!result.ok) {
      counts.skipped++;
      counts.skipReasons[result.reason]++;
      continue;
    }
    batch.set(result.row.code, { ...result.row, imported_at: new Date().toISOString() });
    if (batch.size >= BATCH_SIZE) await flush();
    if (counts.read % 100_000 === 0) {
      console.log(`  …read ${counts.read.toLocaleString()}, kept ${counts.upserted.toLocaleString()}`);
    }
  }
  await flush();
}

async function startRun(db: SupabaseClient | null, kind: Args["mode"], sourceUrl: string, args: Args) {
  if (!db) return null;
  const { data, error } = await db
    .from("off_import_runs")
    .insert({ kind, source_url: sourceUrl, country_filter: args.countries })
    .select("id")
    .single();
  if (error) throw new Error(`Could not record import run: ${error.message}`);
  return (data as { id: number }).id;
}

async function finishRun(db: SupabaseClient | null, id: number | null, counts: Counts, error?: unknown) {
  if (!db || id === null) return;
  await db
    .from("off_import_runs")
    .update({
      finished_at: new Date().toISOString(),
      rows_read: counts.read,
      rows_upserted: counts.upserted,
      rows_skipped: counts.skipped + counts.parseErrors,
      status: error ? "failed" : "succeeded",
      error: error ? String(error instanceof Error ? error.message : error) : null,
    })
    .eq("id", id);
}

async function runOne(db: SupabaseClient | null, args: Args, source: string): Promise<Counts> {
  const counts = newCounts();
  const runId = await startRun(db, args.mode, source, args);
  try {
    await importSource(source, args, db, counts);
    await finishRun(db, runId, counts);
  } catch (e) {
    await finishRun(db, runId, counts, e);
    throw e;
  }
  return counts;
}

async function deltaFiles(db: SupabaseClient | null): Promise<string[]> {
  const res = await fetch(`${DELTA_BASE_URL}index.txt`, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`GET delta index → HTTP ${res.status}`);
  const names = (await res.text())
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .sort(); // OFF: import in alphabetical (= chronological) order
  const urls = names.map((n) => DELTA_BASE_URL + n);
  if (!db) return urls;
  const { data, error } = await db
    .from("off_import_runs")
    .select("source_url")
    .eq("kind", "delta")
    .eq("status", "succeeded")
    .in("source_url", urls);
  if (error) throw new Error(`Could not read import history: ${error.message}`);
  const done = new Set((data ?? []).map((r: { source_url: string }) => r.source_url));
  return urls.filter((u) => !done.has(u));
}

function report(label: string, c: Counts) {
  console.log(
    `${label}: read ${c.read.toLocaleString()}, upserted ${c.upserted.toLocaleString()}, ` +
      `skipped ${c.skipped.toLocaleString()} ${JSON.stringify(c.skipReasons)}, ` +
      `unparseable ${c.parseErrors.toLocaleString()}`,
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const db = args.dryRun
    ? null
    : createClient(requireEnv("EXPO_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
        auth: { persistSession: false },
      });

  console.log(
    `Open Food Facts import (${args.mode}${args.dryRun ? ", dry run" : ""}); ` +
      `countries: ${args.countries ? args.countries.join(", ") : "all"}`,
  );

  if (args.mode === "full") {
    console.log(`Source: ${args.source}`);
    const startedAt = new Date().toISOString();
    report("Done", await runOne(db, args, args.source));
    if (args.prune && db) {
      const { count, error } = await db
        .from("off_products")
        .delete({ count: "exact" })
        .lt("imported_at", startedAt);
      if (error) throw new Error(`Prune failed: ${error.message}`);
      console.log(`Pruned ${(count ?? 0).toLocaleString()} rows not in this export.`);
    }
    return;
  }

  const files = await deltaFiles(db);
  if (files.length === 0) {
    console.log("No new delta files.");
    return;
  }
  for (const file of files) {
    console.log(`Delta: ${file}`);
    report("  done", await runOne(db, args, file));
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
