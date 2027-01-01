export * from "./db";

import type { ProducerType } from "./db";

// ─── Open Food Facts ──────────────────────────────────────────────────
// Subset of fields we actually use. The full OFF response is documented at
// https://openfoodfacts.github.io/openfoodfacts-server/api/

export interface OFFProduct {
  code: string;
  product_name: string | null;
  brands: string | null;
  image_url: string | null;
  image_front_url: string | null;
  ingredients_text: string | null;
  ingredients_n: number | null;
  additives_n: number | null;
  additives_tags: string[];
  nova_group: 1 | 2 | 3 | 4 | null;
  nutriscore_grade: "a" | "b" | "c" | "d" | "e" | null;
  ecoscore_grade: string | null;
  countries: string | null;
  countries_tags: string[];
  origins: string | null;
  manufacturing_places: string | null;
  labels_tags: string[];
  categories_tags: string[];
  // Only the live API returns these two; our own OFF copy doesn't store them.
  allergens_tags?: string[];
  traces_tags?: string[];
  ingredients_text_en?: string | null;
  // True when the ingredients came from the person's own pack, which makes
  // the additives and nova_group our estimate (services/packIngredients.ts).
  from_pack?: boolean;
  // True when we worked out the processing group ourselves.
  nova_estimated?: boolean;
  nutriments: {
    "energy-kcal_100g"?: number;
    fat_100g?: number;
    carbohydrates_100g?: number;
    sugars_100g?: number;
    salt_100g?: number;
    "saturated-fat_100g"?: number;
    fiber_100g?: number;
    proteins_100g?: number;
  };
}

// ─── Trace score ──────────────────────────────────────────────────────
export type Verdict = "real_food" | "processed" | "ultra_processed";
export type ScoreBand = "good" | "warn" | "bad";

// What kind of food it is, from services/foodTypes.ts.
export interface FoodType {
  name: string;
  points: number; // 0–100
  // False when we found no study for it, so the points are our own.
  studied: boolean;
  // Sweet and savoury snacks, which can't score above Low.
  treat: boolean;
  juice: boolean;
}

export interface SugarSalt {
  points: number; // the worse of the two below
  sugar: number; // grams per 100 that count as added
  salt: number;
  sugarPoints: number;
  saltPoints: number;
  juice: boolean;
  drink: boolean;
}

export interface TraceScore {
  score: number; // 0–100
  // What the parts added up to, when a limit lowered it.
  cappedFrom: number | null;
  additivePenalty: number; // points a higher-concern additive took off
  breakdown: {
    type: FoodType;
    nova: { tier: 1 | 2 | 3 | 4; points: number; estimated: boolean };
    sugarSalt: SugarSalt;
    // How many. Null means Open Food Facts doesn't say.
    additives: number | null;
  };
}

// For products with no processing group.
export interface PartialScore {
  score: number; // 0–59
  additivePenalty: number;
  type: FoodType;
  sugarSalt: SugarSalt;
}

// ─── Air quality ──────────────────────────────────────────────────────
export interface AirQualityResult {
  aqi: number;
  category: "good" | "moderate" | "poor" | "unhealthy" | "hazardous";
  dominantPollutant: string | null;
  pollutants: Array<{
    code: string; // "pm25", "pm10", "no2", "o3", "so2", "co"
    name: string;
    value: number;
    unit: string;
  }>;
  source: string;
  timestamp: string;
}

// ─── Water quality ────────────────────────────────────────────────────
export type WaterGrade = "A+" | "A" | "B+" | "B" | "C" | "D";
export type TapSafety = "safe" | "filtered_ok" | "boil_or_bottled" | "bottled_only" | "unknown";

export interface WaterRecommendations {
  drinking: string;
  bottled_brands: string[];
  showering: string;
  watch_out: string[];
  travel_filter: string[];
}

export interface WaterQualityResult {
  // For UK: postcode-specific. For other countries: country-level.
  scope: "uk_supplier" | "country";
  postcode: string | null;
  region: string;
  supplier: string;
  grade: WaterGrade | null; // null for country-level results
  tap_safety: TapSafety;
  scoreOutOf100: number;
  notes: string;
  contaminants: Array<{
    name: string;
    value: number;
    limit: number;
    unit: string;
    withinLimit: boolean;
  }>;
  // Supplier-specific facts (UK detailed flow). Why the score is what
  // it is. Empty for country-level results.
  issues: string[];
  recommendations: WaterRecommendations | null;
  source: string;
  lastPublished: string;
}

// ─── Postcode lookup ──────────────────────────────────────────────────
export interface PostcodeLookup {
  postcode: string;
  lat: number;
  lng: number;
  region: string;
  adminDistrict: string;
}

// ─── Weather + UV ─────────────────────────────────────────────────────
export type UVBand = "low" | "moderate" | "high" | "very_high" | "extreme";

export interface WeatherResult {
  // Current
  uv: number;
  uvBand: UVBand;
  tempC: number;
  feelsLikeC: number;
  humidity: number; // %
  windKph: number;
  conditionCode: number; // WMO code
  conditionLabel: string; // "Clear", "Cloudy", "Light rain", etc.
  // Today
  uvMaxToday: number;
  uvPeakHour: number; // 0-23 local time
  source: string;
  timestamp: string;
}

// ─── Photo food analysis (Trace+) ────────────────────────────────────
export interface PhotoFoodResult {
  items: string[];
  title: string;
  verdict: Verdict;
  score: number;
  nova_estimate: 1 | 2 | 3 | 4;
  calories_estimate: number;
  macros: {
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  additives_likely: string[];
  concerns: string[];
  alternatives: Array<{
    title: string;
    score: number;
    rationale: string;
  }>;
  confidence: "low" | "medium" | "high";
}

// ─── Beach / bathing water ────────────────────────────────────────────
export type BathingWaterClassification = "excellent" | "good" | "sufficient" | "poor" | "unknown";

export interface BathingWater {
  id: string;
  name: string;
  region: string; // e.g. "South West", "Wales"
  countryCode: string; // "GB" only for v1
  lat: number;
  lng: number;
  classification: BathingWaterClassification;
  classificationYear: number | null;
  distance_km: number;
  // Recent sewage / pollution-incident flag if available. Null = unknown.
  recentIncident: boolean | null;
}

// ─── Daily tracking ────────────────────────────────────────────────────
export interface TodaySummary {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  scan_count: number;
  upf_count: number; // NOVA 4 scans (ultra-processed)
  processed_count: number; // NOVA 3 + NOVA 4 combined (any processing)
  whole_count: number; // NOVA 1-2 scans (real food)
  verified_count: number; // scans from verified Supabase producers
  upf_percent: number; // 0-100, NOVA 4 only
  processed_percent: number; // 0-100, NOVA 3 + NOVA 4 combined
  whole_percent: number; // 0-100, NOVA 1-2
  verified_percent: number; // 0-100 of all scans
}

// ─── Category helpers ─────────────────────────────────────────────────
export const PRODUCER_CATEGORY_COLOUR: Record<ProducerType, string> = {
  raw_milk: "#ffcc00", // dairy/honey
  dairy: "#ffcc00",
  honey: "#ffcc00",
  farmers_market: "#ff9500", // producer
  organic_farm: "#34c759", // food
  water_source: "#007aff", // water
  bakery: "#ff9500", // producer
};

export const PRODUCER_TYPE_LABEL: Record<ProducerType, string> = {
  raw_milk: "Raw milk",
  dairy: "Dairy",
  honey: "Honey",
  farmers_market: "Farmers' market",
  organic_farm: "Organic farm",
  water_source: "Water source",
  bakery: "Bakery",
};
