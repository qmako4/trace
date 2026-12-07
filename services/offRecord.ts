// Mapping between Open Food Facts records and our `off_products` table.
//
// Pure functions with no React Native imports, so both the app
// (services/openFoodFacts.ts) and the importer (scripts/import-off.ts)
// can use them. Data licence: ODbL, see docs/OPEN_FOOD_FACTS_MIRROR.md.

import type { OFFProduct, OffProductRow } from "@/types";

export const BARCODE_PATTERN = /^[0-9]{6,14}$/;

export type OffJson = Json;
type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

// OFF's MongoDB-based exports occasionally carry numbers as strings or as
// Extended JSON wrappers ({"$numberInt": "3"}). Accept all three.
function num(value: Json | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const key of ["$numberInt", "$numberLong", "$numberDouble"]) {
      const inner = value[key];
      if (typeof inner === "string" || typeof inner === "number") return num(inner);
    }
  }
  return null;
}

function str(value: Json | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function strArray(value: Json | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string" && v !== "");
}

function novaGroup(value: Json | undefined): OFFProduct["nova_group"] {
  const n = num(value);
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : null;
}

function grade(value: Json | undefined): string | null {
  const s = str(value);
  return s ? s.toLowerCase() : null;
}

// Keep only per-100g nutrient values; the rest (units, per-serving,
// "_value" copies) is a large share of each record and unused by Trace.
function nutrimentsPer100g(value: Json | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return out;
  for (const [key, raw] of Object.entries(value)) {
    if (!key.endsWith("_100g")) continue;
    const n = num(raw);
    if (n !== null) out[key] = n;
  }
  return out;
}

export type SkipReason = "no_code" | "bad_code" | "obsolete" | "country";

export interface TransformOptions {
  // OFF country tags such as "en:united-kingdom"; null keeps every country.
  countries: string[] | null;
}

export type TransformResult =
  | { ok: true; row: Omit<OffProductRow, "imported_at"> }
  | { ok: false; reason: SkipReason };

// Turns one record from the OFF JSONL export (or a delta file) into a row.
export function offRecordToRow(record: Record<string, Json>, opts: TransformOptions): TransformResult {
  const rawCode = record.code ?? record._id;
  const code = typeof rawCode === "number" ? String(rawCode) : str(rawCode);
  if (!code) return { ok: false, reason: "no_code" };
  if (!BARCODE_PATTERN.test(code)) return { ok: false, reason: "bad_code" };

  // OFF marks withdrawn products with a truthy `obsolete` ("on").
  const obsolete = record.obsolete;
  if (obsolete === true || obsolete === "on" || obsolete === 1) {
    return { ok: false, reason: "obsolete" };
  }

  const countriesTags = strArray(record.countries_tags);
  if (opts.countries && !countriesTags.some((c) => opts.countries?.includes(c))) {
    return { ok: false, reason: "country" };
  }

  const lastModified = num(record.last_modified_t);

  return {
    ok: true,
    row: {
      code,
      source: "off",
      product_name: str(record.product_name),
      brands: str(record.brands),
      image_url: str(record.image_url),
      image_front_url: str(record.image_front_url),
      ingredients_text: str(record.ingredients_text),
      ingredients_n: num(record.ingredients_n),
      additives_n: num(record.additives_n),
      additives_tags: strArray(record.additives_tags),
      nova_group: novaGroup(record.nova_group),
      nutriscore_grade: grade(record.nutriscore_grade),
      ecoscore_grade: grade(record.ecoscore_grade),
      countries: str(record.countries),
      countries_tags: countriesTags,
      origins: str(record.origins),
      manufacturing_places: str(record.manufacturing_places),
      labels_tags: strArray(record.labels_tags),
      categories_tags: strArray(record.categories_tags),
      nutriments: nutrimentsPer100g(record.nutriments),
      off_last_modified: lastModified !== null ? new Date(lastModified * 1000).toISOString() : null,
    },
  };
}

const NUTRISCORE = new Set(["a", "b", "c", "d", "e"]);

// Turns a stored row back into the shape the rest of the app already uses.
export function offRowToProduct(row: OffProductRow): OFFProduct {
  const nutriscore = row.nutriscore_grade && NUTRISCORE.has(row.nutriscore_grade)
    ? (row.nutriscore_grade as OFFProduct["nutriscore_grade"])
    : null;
  return {
    code: row.code,
    product_name: row.product_name,
    brands: row.brands,
    image_url: row.image_url,
    image_front_url: row.image_front_url,
    ingredients_text: row.ingredients_text,
    ingredients_n: row.ingredients_n,
    additives_n: row.additives_n,
    additives_tags: row.additives_tags ?? [],
    nova_group: row.nova_group,
    nutriscore_grade: nutriscore,
    ecoscore_grade: row.ecoscore_grade,
    countries: row.countries,
    countries_tags: row.countries_tags ?? [],
    origins: row.origins,
    manufacturing_places: row.manufacturing_places,
    labels_tags: row.labels_tags ?? [],
    categories_tags: row.categories_tags ?? [],
    nutriments: row.nutriments ?? {},
  };
}
