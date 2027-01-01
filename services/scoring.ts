// Trace score — a 0-100 score from an Open Food Facts product.
//
//   40% Type of food, from long-term studies (services/foodTypes.ts)
//   35% How processed it is (the NOVA group from Open Food Facts)
//   25% Added sugar and salt: the worse of the two
//   then 20 points off for a higher-concern ("red") additive
//
// The studies, the figures and the limits are in docs/SCORING.md. The
// weights and cut-offs are Trace's own judgement.

import type { OFFProduct, PartialScore, TraceScore } from "@/types";
import { productAdditives } from "./additives";
import { foodType, hasAddedSugar, isScored } from "./foodTypes";
import { isDrink } from "./ingredients";

export const WEIGHTS = { type: 40, nova: 35, sugarSalt: 25 } as const;
const NOVA_POINTS = { 1: 100, 2: 80, 3: 60, 4: 0 } as const;

// The top of "Low". Sweet and savoury snacks, and food with a day's sugar or
// salt in 100 g, can't score above it.
export const LOW_CAP = 39;
// Highest score without a processing group: the top of "OK". We don't call
// something Good without knowing how it's made.
export const PARTIAL_CAP = 59;

// One or more red additives take this off, and the result can't be Good.
// Studies don't tell us how much worse two are than one.
export const RED_PENALTY = 20;
export const RED_CAP = 59;

// A day's limit, in grams.
export const DAY_LIMIT = { sugar: 25, salt: 5 } as const;
// Drinks are judged on a 330 ml can, because nobody drinks 100 ml.
const CAN = 3.3;

type SugarSalt = TraceScore["breakdown"]["sugarSalt"];

// Null when the pack figures we'd need aren't listed.
export function sugarAndSalt(product: OFFProduct, juice: boolean): SugarSalt | null {
  const n = product.nutriments;
  const text = product.ingredients_text ?? "";
  // Group 1 has nothing added, by definition.
  const nothingAdded = product.nova_group === 1;
  const addedSugar = text ? hasAddedSugar(product) : !nothingAdded;
  const addedSalt = text ? /\b(?:salt|sel|sal|salz|sale)\b/i.test(text) : !nothingAdded;

  // The pack doesn't split added from natural sugar, so once any is added we
  // count all of it. Sugar in juice counts like added sugar.
  const sugar = addedSugar || juice ? n.sugars_100g : 0;
  const salt = n.salt_100g ?? (addedSalt ? undefined : 0);
  if (typeof sugar !== "number" || typeof salt !== "number") return null;

  const portion = isDrink(product) ? CAN : 1;
  const points = (grams: number, limit: number) =>
    Math.max(0, 100 * (1 - (grams * portion) / limit));
  const sugarPoints = points(sugar, DAY_LIMIT.sugar);
  const saltPoints = points(salt, DAY_LIMIT.salt);
  return {
    points: Math.min(sugarPoints, saltPoints),
    sugar,
    salt,
    sugarPoints,
    saltPoints,
    juice,
    drink: isDrink(product),
  };
}

function build(product: OFFProduct): { score: TraceScore | null; partial: PartialScore | null } {
  const none = { score: null, partial: null };
  if (!isScored(product)) return none;
  const type = foodType(product);
  const sugarSalt = sugarAndSalt(product, type.juice);
  if (!sugarSalt) return none;

  const daysWorth = !sugarSalt.drink && sugarSalt.points === 0;
  const capped = type.treat || daysWorth;
  const red = productAdditives(product).some((a) => a.concern === "high");
  const finish = (total: number, cap: number) => {
    const before = Math.round(Math.min(total, cap));
    const score = red ? Math.max(0, Math.min(before - RED_PENALTY, RED_CAP)) : before;
    return { score, before, additivePenalty: before - score };
  };
  const known = type.points * WEIGHTS.type + sugarSalt.points * WEIGHTS.sugarSalt;

  const tier = product.nova_group;
  if (tier == null) {
    // With no processing group the food type is most of the score, so we
    // need to know it.
    if (type.name === "Other food" || type.name === "Drink") return none;
    const { score, additivePenalty } = finish(
      known / (WEIGHTS.type + WEIGHTS.sugarSalt),
      capped ? LOW_CAP : PARTIAL_CAP,
    );
    return {
      score: null,
      partial: {
        score,
        additivePenalty,
        type,
        sugarSalt,
      },
    };
  }

  const novaPoints = NOVA_POINTS[tier];
  const total = (known + novaPoints * WEIGHTS.nova) / 100;
  const { score, before, additivePenalty } = finish(total, capped ? LOW_CAP : 100);
  return {
    score: {
      score,
      cappedFrom: before < Math.round(total) ? Math.round(total) : null,
      additivePenalty,
      breakdown: {
        type,
        nova: { tier, points: novaPoints, estimated: !!product.nova_estimated },
        sugarSalt,
        additives: product.additives_n ?? null,
      },
    },
    partial: null,
  };
}

// Null when Open Food Facts has no processing group, or the sugar or salt we
// need isn't listed. Without them we'd be guessing.
export function scoreIfKnown(product: OFFProduct): TraceScore | null {
  return build(product).score;
}

export function partialScore(product: OFFProduct): PartialScore | null {
  return build(product).partial;
}

export function bandForScore(score: number): "good" | "warn" | "bad" {
  if (score >= 80) return "good";
  if (score >= 60) return "warn";
  return "bad";
}

export function colourForBand(band: "good" | "warn" | "bad"): string {
  return band === "good" ? "#34c759" : band === "warn" ? "#ff9500" : "#ff3b30";
}
