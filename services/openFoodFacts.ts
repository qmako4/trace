// Open Food Facts client.
//   https://openfoodfacts.github.io/openfoodfacts-server/api/
//
// Open, crowdsourced product database, ~3M products. Free, no key.
// License: Open Database License (ODbL) — attribute "Open Food Facts
// contributors" in the UI.
//
// Lookup order:
//   1. Our own copy of OFF in Supabase (`off_products`, filled nightly by
//      scripts/import-off.ts). This is the main path: OFF's live API is
//      rate-limited and OFF asks that caching use the bulk exports.
//   2. The live OFF API, for barcodes our copy doesn't have yet (new
//      products, or countries outside the import filter).
//   3. Open Beauty Facts, below.
// In demo mode (no Supabase) step 1 is skipped.
//
// Also tries Open Beauty Facts (cosmetics — sunscreen, lotion, etc.)
// as a fallback when the barcode isn't food. Same data shape, same
// open license, same contributors network.

import type { OFFProduct, OffProductRow } from "@/types";
import { ensureProductImageCached } from "./imageCache";
import { BARCODE_PATTERN, offRowToProduct } from "./offRecord";
import { isDemoMode } from "./demoMode";
import { supabase } from "./supabase";

const FOOD_URL = "https://world.openfoodfacts.org/api/v2";
const BEAUTY_URL = "https://world.openbeautyfacts.org/api/v2";
const USER_AGENT = "Trace/0.1 (trace.app; contact@trace.app)";

const FIELDS = [
  "code",
  "product_name",
  "brands",
  "image_url",
  "image_front_url",
  "ingredients_text",
  "ingredients_text_en",
  "ingredients_n",
  "additives_n",
  "additives_tags",
  "nova_group",
  "nutriscore_grade",
  "ecoscore_grade",
  "countries",
  "countries_tags",
  "origins",
  "manufacturing_places",
  "labels_tags",
  "categories_tags",
  "allergens_tags",
  "traces_tags",
  "nutriments",
].join(",");

export class ProductNotFoundError extends Error {
  constructor(public readonly barcode: string) {
    super(`Product ${barcode} not found in Open Food Facts.`);
    this.name = "ProductNotFoundError";
  }
}

async function tryLookup(baseUrl: string, barcode: string): Promise<OFFProduct | null> {
  const url = `${baseUrl}/product/${barcode}?fields=${FIELDS}`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (res.status === 404) return null;
  // Anything else is a problem at their end, not an unknown product.
  if (!res.ok) throw new Error(`Open Food Facts returned ${res.status}`);
  const json = (await res.json()) as { status: 0 | 1; product?: OFFProduct };
  if (json.status !== 1 || !json.product) return null;
  // ingredients_text is in the product's main language, which may not be English.
  const { ingredients_text_en: english, ...product } = json.product;
  return { ...product, ingredients_text: english || product.ingredients_text || null };
}

async function tryLocalCopy(barcode: string): Promise<OFFProduct | null> {
  if (isDemoMode) return null;
  const { data, error } = await supabase
    .from("off_products")
    .select("*")
    .eq("code", barcode)
    .maybeSingle();
  // A failure here (e.g. migration not run yet) shouldn't block scanning:
  // fall through to the live API.
  if (error) {
    if (__DEV__) console.warn("[Trace] off_products lookup failed:", error.message);
    return null;
  }
  return data ? offRowToProduct(data as OffProductRow) : null;
}

export async function getProductByBarcode(barcode: string): Promise<OFFProduct> {
  const clean = barcode.trim();
  if (!BARCODE_PATTERN.test(clean)) {
    throw new Error(`Invalid barcode: ${barcode}`);
  }

  // Our local copy of Open Food Facts first, then the live API.
  let product = await tryLocalCopy(clean);
  if (!product) {
    product = await tryLookup(FOOD_URL, clean);
  }

  // Fall back to Open Beauty Facts (cosmetics — sunscreen, soap, etc.)
  if (!product) {
    product = await tryLookup(BEAUTY_URL, clean);
  }

  if (!product) {
    throw new ProductNotFoundError(clean);
  }

  // Fire-and-forget image caching to R2 (no-op for v0.1 — see imageCache.ts).
  const sourceUrl = product.image_front_url ?? product.image_url;
  if (sourceUrl) {
    ensureProductImageCached(clean, sourceUrl).catch(() => undefined);
  }

  return product;
}
