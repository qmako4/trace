// Database row types — mirror supabase/migrations/0001_init.sql.
// Regenerate from Supabase CLI (`supabase gen types typescript`) when the
// schema changes in a real project; this hand-written copy is the source
// of truth until then.

export type ProducerType =
  | "raw_milk"
  | "honey"
  | "farmers_market"
  | "water_source"
  | "organic_farm"
  | "dairy"
  | "bakery";

export interface ProducerRow {
  id: string;
  fsa_id: string | null;
  name: string;
  producer_type: ProducerType;
  lat: number;
  lng: number;
  address: string | null;
  postcode: string | null;
  description: string | null;
  hours_json: ProducerHours | null;
  products_sold: string[] | null;
  photo_urls: string[] | null;
  verified: boolean;
  contact_email: string | null;
  contact_phone: string | null;
  website: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProducerNearbyRow {
  id: string;
  name: string;
  producer_type: ProducerType;
  lat: number;
  lng: number;
  postcode: string | null;
  address: string | null;
  photo_urls: string[] | null;
  verified: boolean;
  distance_km: number;
}

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface ProducerHours {
  // null means closed that day
  mon: { open: string; close: string } | null;
  tue: { open: string; close: string } | null;
  wed: { open: string; close: string } | null;
  thu: { open: string; close: string } | null;
  fri: { open: string; close: string } | null;
  sat: { open: string; close: string } | null;
  sun: { open: string; close: string } | null;
}

export type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export interface ScanHistoryRow {
  id: string;
  user_id: string;
  barcode: string;
  product_name: string | null;
  brand: string | null;
  score: number | null;
  // Nutrition-only score, when there's no full one. Kept on the phone only:
  // the scan_history table has no column for it.
  partial_score?: number | null;
  nova_classification: number | null;
  product_image_url: string | null;
  scored_at: string;
  bought_from: string | null;
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  portions: number | null;
  meal: Meal | null;
  logged: boolean;
}

export interface DailyTargetsRow {
  user_id: string;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  max_upf_pct: number;
  updated_at: string;
}

export interface SavedProducerRow {
  user_id: string;
  producer_id: string;
  created_at: string;
}

export interface SavedLocationRow {
  id: string;
  user_id: string;
  name: string;
  postcode: string;
  lat: number | null;
  lng: number | null;
  created_at: string;
}

// Local copy of Open Food Facts — mirrors supabase/migrations/0004_off_products.sql.
// ODbL-licensed data: keep it separate from user tables.
export interface OffProductRow {
  code: string;
  source: "off";
  product_name: string | null;
  brands: string | null;
  image_url: string | null;
  image_front_url: string | null;
  ingredients_text: string | null;
  ingredients_n: number | null;
  additives_n: number | null;
  additives_tags: string[];
  nova_group: 1 | 2 | 3 | 4 | null;
  nutriscore_grade: string | null;
  ecoscore_grade: string | null;
  countries: string | null;
  countries_tags: string[];
  origins: string | null;
  manufacturing_places: string | null;
  labels_tags: string[];
  categories_tags: string[];
  nutriments: Record<string, number>;
  off_last_modified: string | null;
  imported_at: string;
}
