// Dev / preview fallback. When the relevant env vars are missing, the
// app degrades gracefully to canned data so you can see the UI shells
// without setting up Supabase / Google AQ / R2. As soon as the keys
// are filled in, the real services take over — there's no opt-in flag
// and no code path divergence in production.

import type {
  AirQualityResult,
  PhotoFoodResult,
  WeatherResult,
} from "@/types";

export const hasSupabase = Boolean(
  process.env.EXPO_PUBLIC_SUPABASE_URL && process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
);

export const hasAirQualityKey = Boolean(process.env.EXPO_PUBLIC_GOOGLE_AIR_QUALITY_KEY);

export const hasR2 = Boolean(process.env.EXPO_PUBLIC_R2_PUBLIC_URL);

// Demo mode triggers when Supabase isn't configured — that's the bare
// minimum the app needs to function with real data. Once you point it
// at a real Supabase project, demoMode flips off automatically.
export const isDemoMode = !hasSupabase;

// ─── Demo fixtures ────────────────────────────────────────────────────

export const DEMO_AIR_QUALITY: AirQualityResult = {
  aqi: 32,
  category: "good",
  dominantPollutant: "pm25",
  pollutants: [
    { code: "pm25", name: "PM2.5", value: 9, unit: "µg/m³" },
    { code: "pm10", name: "PM10", value: 14, unit: "µg/m³" },
    { code: "no2", name: "NO₂", value: 22, unit: "µg/m³" },
    { code: "o3", name: "O₃", value: 48, unit: "µg/m³" },
  ],
  source: "Demo data",
  timestamp: new Date().toISOString(),
};

export const DEMO_WEATHER: WeatherResult = {
  uv: 7,
  uvBand: "high",
  tempC: 22,
  feelsLikeC: 21,
  humidity: 58,
  windKph: 12,
  conditionCode: 1,
  conditionLabel: "Mainly clear",
  uvMaxToday: 8,
  uvPeakHour: 13,
  source: "Demo data",
  timestamp: new Date().toISOString(),
};

// Canned photo-analysis result for demo mode (no Anthropic key required).
export const DEMO_PHOTO_RESULT: PhotoFoodResult = {
  items: ["beef burger", "fries"],
  title: "Cheeseburger and fries",
  verdict: "ultra_processed",
  score: 38,
  nova_estimate: 4,
  calories_estimate: 920,
  macros: { protein_g: 35, carbs_g: 78, fat_g: 52 },
  additives_likely: [
    "Phosphate binders (in patty)",
    "Emulsifiers (in bun)",
    "Anti-caking agents (on fries)",
  ],
  concerns: [
    "Likely industrial beef — grain-finished, not grass-fed.",
    "Fries probably deep-fried in seed oil (rapeseed or sunflower).",
    "Bun is ultra-processed bread with added emulsifiers.",
  ],
  alternatives: [
    {
      title: "Home-cook with grass-fed beef from Hartley Farm",
      score: 82,
      rationale: "Whole-ingredient beef, oven-baked fries, sourdough bun would put this in NOVA 1-2.",
    },
    {
      title: "Build it at a market — Borough or Heaton Moor",
      score: 75,
      rationale: "Pick beef from a local butcher and bake fries at home.",
    },
  ],
  confidence: "medium",
};
