// Trace score — calculates a 0-100 score from an Open Food Facts product.
//
// Weights:
//   50% NOVA classification (from OFF)
//     NOVA is a peer-reviewed system by Monteiro et al at the University
//     of São Paulo (2019). Adopted by FAO, WHO and multiple national
//     health bodies. Open Food Facts auto-derives the NOVA group from
//     the ingredient list.
//     Ultra-processed products (NOVA 4) can't score above 39, so they
//     always land in the "Low" band.
//   15% Additive count and EFSA risk
//     EFSA — European Food Safety Authority (efsa.europa.eu) publishes
//     official EU safety opinions per additive. OFF cross-references its
//     additives_tags against EFSA opinions.
//   15% Ingredient quality (proxied by NOVA + additive density here)
//     When OFF has no additive information, both 15% parts are left out
//     and the other weights are scaled up to 100%.
//   10% Provenance — boosted when the product is sourced from a
//        verified local producer (passed in via `source`).
//   10% Nutrient density — sugar/salt/sat-fat/fibre/protein per 100g, or
//        per 100ml for drinks, using the UK front-of-pack label limits.

import type { OFFProduct, PartialScore, TraceScore } from "@/types";
import { isDrink, LIMITS, nutritionTiles } from "./ingredients";

// Highest score an ultra-processed product can get: the top of "Low".
export const ULTRA_PROCESSED_CAP = 39;

// EFSA-flagged additives the app treats as "high risk" — short list for
// v0.1, drawn from EFSA re-evaluation opinions and the UK Food Standards
// Agency's Southampton Six colourings. Extend over time.
const HIGH_RISK_ADDITIVES = new Set([
  "en:e102", // Tartrazine
  "en:e104", // Quinoline yellow
  "en:e110", // Sunset yellow
  "en:e122", // Carmoisine
  "en:e124", // Ponceau 4R
  "en:e129", // Allura red
  "en:e171", // Titanium dioxide (banned EU 2022)
  "en:e249", // Potassium nitrite
  "en:e250", // Sodium nitrite
  "en:e251", // Sodium nitrate
  "en:e320", // BHA
  "en:e321", // BHT
  "en:e951", // Aspartame (IARC class 2B, 2023)
]);

// Cosmetic ingredients of concern — EWG / Hawaii reef-safe regulations /
// EU 1223/2009 endocrine-disruption flags. Strings are matched as
// substrings against ingredients_text (case-insensitive).
const COSMETIC_CONCERNS = [
  "oxybenzone", // Hormone disruption, banned for reef damage (HI, palau)
  "octinoxate", // Banned in Hawaii reefs
  "homosalate", // Hormone disruption flagged by EU SCCS
  "octocrylene", // Breaks down into benzophenone (possible carcinogen)
  "retinyl palmitate", // Vit A — may speed UV skin damage
  "parabens", // Methyl/ethyl/butyl/propyl-paraben — endocrine
  "formaldehyde",
  "phthalate",
  "triclosan",
];

function scoreFromNova(nova: 1 | 2 | 3 | 4 | null): number {
  // Linear scale: NOVA 1 = 100, NOVA 4 = 25.
  // If unknown, treat as middling.
  if (nova === null) return 60;
  return { 1: 100, 2: 85, 3: 55, 4: 25 }[nova];
}

function scoreFromAdditives(product: OFFProduct): TraceScore["breakdown"]["additives"] {
  const tags = product.additives_tags ?? [];
  // Null means OFF doesn't say, which is not the same as none.
  const listed = product.additives_n ?? (tags.length > 0 ? tags.length : null);
  const highRiskHits = tags.filter((t) => HIGH_RISK_ADDITIVES.has(t)).length;

  // For cosmetics, ingredient string is the better signal (additives_n
  // mostly empty). Scan for flagged ingredients in plain text.
  const ingredientsLower = (product.ingredients_text ?? "").toLowerCase();
  const cosmeticHits = COSMETIC_CONCERNS.filter((c) =>
    ingredientsLower.includes(c),
  ).length;

  const totalHits = highRiskHits + cosmeticHits;
  if (listed === null && totalHits === 0) return { score: null, risk: "unknown", count: null };
  const count = listed ?? 0;

  let risk: "low" | "medium" | "high";
  if (totalHits > 0 || count >= 5) {
    risk = "high";
  } else if (count >= 2) {
    risk = "medium";
  } else {
    risk = "low";
  }

  const score =
    risk === "low" ? 95 : risk === "medium" ? 65 : Math.max(15, 50 - totalHits * 10);

  return { score, risk, count: count + cosmeticHits };
}

function scoreFromProvenance(
  product: OFFProduct,
  source: "supermarket" | "producer" | undefined,
): { score: number; status: "verified" | "unknown" | "imported" } {
  if (source === "producer") {
    return { score: 100, status: "verified" };
  }
  const tags = product.countries_tags ?? [];
  if (tags.length === 0) {
    return { score: 50, status: "unknown" };
  }
  const isUK = tags.some((t) => t === "en:united-kingdom" || t === "en:uk");
  if (isUK) {
    return { score: 85, status: "verified" };
  }
  return { score: 55, status: "imported" };
}

function scoreFromNutrition(product: OFFProduct): TraceScore["breakdown"]["nutrition"] {
  const n = product.nutriments;
  const drink = isDrink(product);
  const limits = drink ? LIMITS.drink : LIMITS.food;
  let score = 70;
  const notes: string[] = [];

  if (typeof n.sugars_100g === "number") {
    const [low, high] = limits.Sugars;
    if (n.sugars_100g > high) {
      score -= 18;
      notes.push("high sugar");
    } else if (drink ? n.sugars_100g <= low : n.sugars_100g < low) {
      score += 6;
    } else if (drink) {
      score -= 9;
      notes.push("medium sugar");
    }
  }
  if (typeof n.salt_100g === "number") {
    if (n.salt_100g > limits.Salt[1]) {
      score -= 12;
      notes.push("high salt");
    }
  }
  if (typeof n["saturated-fat_100g"] === "number") {
    if (n["saturated-fat_100g"] > limits.Saturates[1]) {
      score -= 10;
      notes.push("high saturated fat");
    }
  }
  if (typeof n.fiber_100g === "number" && n.fiber_100g >= 6) {
    score += 8;
    notes.push("high fibre");
  }
  if (typeof n.proteins_100g === "number" && n.proteins_100g >= 12) {
    score += 4;
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    notes: notes.join(", ") || "balanced macros",
    basis: drink ? "drink" : "food",
  };
}

function readCertifications(product: OFFProduct): string[] {
  const labels = product.labels_tags ?? [];
  const interesting: Array<[string, string]> = [
    ["en:organic", "Organic"],
    ["en:eu-organic", "EU Organic"],
    ["en:soil-association-organic-standard", "Soil Association"],
    ["en:fairtrade", "Fairtrade"],
    ["en:red-tractor", "Red Tractor"],
    ["en:rspca-assured", "RSPCA Assured"],
    ["en:grass-fed", "Grass-fed"],
    ["en:b-corp", "B Corp"],
  ];
  return interesting.filter(([tag]) => labels.includes(tag)).map(([, label]) => label);
}

function verdictFor(nova: 1 | 2 | 3 | 4 | null): TraceScore["verdict"] {
  if (nova === 4) return "ultra_processed";
  if (nova === 3) return "processed";
  return "real_food";
}

function explanationFor(score: TraceScore): string {
  const parts: string[] = [];
  const v = score.verdict;
  if (v === "real_food") parts.push("Real food.");
  else if (v === "processed") parts.push("Processed.");
  else parts.push("Ultra-processed.");

  const { count } = score.breakdown.additives;
  if (count === null) parts.push("additive information missing");
  else if (count > 0) parts.push(`${count} additives`);
  if (score.breakdown.provenance.status === "verified") {
    parts.push("UK provenance");
  } else if (score.breakdown.provenance.status === "imported") {
    parts.push("imported");
  }
  if (score.breakdown.certifications.length > 0) {
    parts.push(score.breakdown.certifications[0]);
  }
  return parts.join(" · ");
}

// Highest score a product can get on nutrition alone: the top of "OK". We
// don't call something Good without knowing what's in it.
export const PARTIAL_CAP = 59;
const LEVEL_POINTS = { Low: 100, Medium: 50, High: 0 } as const;

// Nutrition only, for products with no processing group: the average of the
// UK front-of-pack levels for fat, saturates, sugars and salt. Null unless
// all four are listed.
export function partialScore(product: OFFProduct): PartialScore | null {
  const parts: PartialScore["parts"] = [];
  for (const { name, level } of nutritionTiles(product)) {
    if (level === null) return null;
    parts.push({ name, level, points: LEVEL_POINTS[level] });
  }
  const average = Math.round(parts.reduce((sum, p) => sum + p.points, 0) / parts.length);
  return { score: Math.min(PARTIAL_CAP, average), parts, drink: isDrink(product) };
}

// Null when Open Food Facts has no processing group for the product. That
// is half of the score, so without it we'd be guessing.
export function scoreIfKnown(
  product: OFFProduct,
  source?: "supermarket" | "producer",
): TraceScore | null {
  return product.nova_group == null ? null : calculateTraceScore(product, source);
}

export function calculateTraceScore(
  product: OFFProduct,
  source?: "supermarket" | "producer",
): TraceScore {
  const novaTier = (product.nova_group ?? 3) as 1 | 2 | 3 | 4;
  const nova = { tier: novaTier, score: scoreFromNova(product.nova_group) };
  const additives = scoreFromAdditives(product);
  const provenance = scoreFromProvenance(product, source);
  const nutrition = scoreFromNutrition(product);
  const certifications = readCertifications(product);

  // Weighted total — ingredient-quality slot folds into NOVA+additives
  // (50% + 15%) since OFF's ingredient parsing already drives both.
  const known = nova.score * 0.5 + provenance.score * 0.1 + nutrition.score * 0.1;
  const weighted =
    additives.score === null
      ? known / 0.7
      : known +
        additives.score * 0.15 +
        additives.score * 0.15; // ingredient quality proxy
  const total = Math.round(weighted);
  const capped = product.nova_group === 4 && total > ULTRA_PROCESSED_CAP;

  const score: TraceScore = {
    score: capped ? ULTRA_PROCESSED_CAP : total,
    cappedFrom: capped ? total : null,
    verdict: verdictFor(product.nova_group),
    explanation: "",
    breakdown: {
      nova,
      additives,
      provenance,
      nutrition,
      certifications,
    },
  };
  score.explanation = explanationFor(score);
  return score;
}

export function bandForScore(score: number): "good" | "warn" | "bad" {
  if (score >= 80) return "good";
  if (score >= 60) return "warn";
  return "bad";
}

export function colourForBand(band: "good" | "warn" | "bad"): string {
  return band === "good" ? "#34c759" : band === "warn" ? "#ff9500" : "#ff3b30";
}
