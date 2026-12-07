-- Trace — local copy of Open Food Facts (OFF)
--
-- Barcode lookups read from this table first and only fall back to the
-- live OFF API on a miss (see services/openFoodFacts.ts). The table is
-- filled by scripts/import-off.ts from OFF's nightly export, not from
-- the API: OFF asks that bulk/caching needs use the exports.
--
-- LICENCE: everything in the off_* tables is derived from the Open Food
-- Facts database, licensed under the Open Database License (ODbL) 1.0.
-- Keep these tables OFF-only: do not join user data into them or add
-- Trace-authored columns. That keeps the OFF-derived database easy to
-- identify and to share under the ODbL if the share-alike terms apply.
-- See docs/OPEN_FOOD_FACTS_MIRROR.md.

-- ─── Products ─────────────────────────────────────────────────────────
create table if not exists off_products (
  code text primary key,                 -- barcode, as in OFF
  source text not null default 'off'     -- 'off' = Open Food Facts
    check (source in ('off')),
  product_name text,
  brands text,
  image_url text,                        -- OFF CDN URL (images are CC BY-SA)
  image_front_url text,
  ingredients_text text,
  ingredients_n integer,
  additives_n integer,
  additives_tags text[] not null default '{}',
  nova_group smallint check (nova_group between 1 and 4),
  nutriscore_grade text,
  ecoscore_grade text,
  countries text,
  countries_tags text[] not null default '{}',
  origins text,
  manufacturing_places text,
  labels_tags text[] not null default '{}',
  categories_tags text[] not null default '{}',
  nutriments jsonb not null default '{}'::jsonb,  -- per-100g values only
  off_last_modified timestamptz,          -- OFF's last_modified_t
  imported_at timestamptz not null default now()
);

create index if not exists off_products_countries_idx
  on off_products using gin (countries_tags);

-- ─── Import runs (provenance) ─────────────────────────────────────────
-- One row per import, so we can always say which OFF export the copy
-- came from and when.
create table if not exists off_import_runs (
  id bigserial primary key,
  kind text not null check (kind in ('full', 'delta')),
  source_url text not null,
  country_filter text[],                  -- null = all countries
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  rows_read bigint not null default 0,
  rows_upserted bigint not null default 0,
  rows_skipped bigint not null default 0,
  status text not null default 'running'
    check (status in ('running', 'succeeded', 'failed')),
  error text
);

-- ─── Row Level Security ───────────────────────────────────────────────
-- Products are public reference data: anyone can read, only the
-- service role (import script) can write.
alter table off_products enable row level security;
drop policy if exists "off products are world-readable" on off_products;
create policy "off products are world-readable"
  on off_products for select
  using (true);

-- Import runs are operational metadata: service role only.
alter table off_import_runs enable row level security;
