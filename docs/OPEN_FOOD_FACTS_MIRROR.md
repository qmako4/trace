# Open Food Facts: our local copy

Trace looks up barcodes in its own copy of Open Food Facts (OFF), stored in
Supabase, and only calls the live OFF API when our copy doesn't have the
product.

## Why a copy

- OFF's live API is rate-limited and OFF asks that it be used for "1 API
  call = 1 real scan by a user". Anything bulk or cached should come from
  their nightly exports: <https://world.openfoodfacts.org/data>.
- Reading from our own database is faster and keeps working if OFF is slow
  or down.

## How it fits together

| Piece | File |
|---|---|
| Tables `off_products`, `off_import_runs` | `supabase/migrations/0004_off_products.sql` |
| Importer (full export + daily deltas) | `scripts/import-off.ts` |
| Export record ↔ table row mapping | `services/offRecord.ts` |
| Lookup order: our copy → OFF API → Open Beauty Facts | `services/openFoodFacts.ts` |
| In-app attribution | `components/scan/OffAttribution.tsx`, Profile → About |
| Tests | `scripts/off/offRecord.test.ts` (`npm run test:off`) |

Products found via the live API fallback are **not** written into our copy.
They arrive with the next import.

Demo mode (no Supabase) skips the local copy and uses the live API, as
before.

## Running the import

1. Apply the migrations `0003_scan_history_logged.sql` and
   `0004_off_products.sql` (SQL editor or `supabase db push`).
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env`.
3. First fill:
   ```bash
   npm run import-off -- --full
   ```
   This streams OFF's full JSONL export
   (`https://static.openfoodfacts.org/data/openfoodfacts-products.jsonl.gz`)
   and keeps only UK products by default. It never writes the whole file
   to disk. The download is several GB, so on a slow connection download it
   once and pass `--source ./openfoodfacts-products.jsonl.gz`.
4. Daily updates:
   ```bash
   npm run import-off -- --delta
   ```
   OFF publishes daily delta files for the last 14 days. Each file is
   imported once; already-imported files are skipped. Run at least every
   two weeks or you'll miss changes and need a full import.
5. Occasionally (e.g. monthly) run `npm run import-off -- --full --prune`.
   Deltas can't tell us about deleted products; `--prune` removes rows the
   latest full export no longer contains.

Useful flags: `--dry-run` (no writes, no keys needed), `--limit 1000`,
`--countries en:united-kingdom,en:ireland`, `--all-countries`.

Every run is recorded in `off_import_runs` (source file, filter, counts,
status), so we can always say which export the data came from.

### Size

The UK-only default is a deliberate choice: the whole OFF database is
millions of products and would not fit comfortably in a small Supabase
plan. I have not measured the UK row count or table size. After the first
import, check the counts the script prints and the table size in Supabase
before widening the country filter.

### Scheduling

Nothing is scheduled by this change. Options for running `--delta` daily
include a GitHub Actions cron with the service-role key as a repository
secret, or a Supabase scheduled Edge Function. Both need secrets set up,
so they are left for a separate decision.

## Licence obligations (needs a lawyer's confirmation)

OFF's own summary, from <https://world.openfoodfacts.org/data>:

- The database is under the **Open Database License (ODbL) 1.0**; individual
  contents under the **Database Contents License**; **product images under
  CC BY-SA**.
- **Attribute** any public use, e.g. "Contains data from Open Food Facts,
  available under the Open Database License", with links to OFF and the
  licence. OFF asks for this on product screens and in About/Settings.
- **Share-alike:** if you publicly use an *adapted* version of the database,
  or works produced from one, you must offer that adapted database under the
  ODbL.
- OFF asks apps that let users add or correct products to send those
  contributions back to OFF.

What this change does to make compliance easy:

- Attribution with links to OFF and the ODbL on every scan result, plus a
  row in Profile → About.
- The OFF-derived data lives only in `off_products` and `off_import_runs`.
  No Trace or user data is mixed into them, and nothing references them by
  foreign key, so the OFF-derived database can be exported and shared on
  its own (for example as a periodic dump) if that is required.
- The mapping from OFF fields to our columns is in one file
  (`services/offRecord.ts`), which documents what "adapted" means for us:
  we select a subset of fields and keep only per-100g nutrients.
- Scan results link to the product on OFF so users can fix wrong or missing
  data there.

Open questions for the lawyer: whether our field subset counts as an
adapted database that triggers share-alike, how and where to offer it if
so, and whether the Trace score shown to users is a "produced work" and
what notice it needs.
