// Run with: npx tsx --test scripts/scoring.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreLevel } from "../components/ui/theme";
import { isDrink } from "../services/ingredients";
import { offRecordToRow, offRowToProduct } from "../services/offRecord";
import { calculateTraceScore, scoreIfKnown } from "../services/scoring";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct>): OFFProduct =>
  ({
    code: "1",
    ingredients_text: null,
    additives_n: 0,
    additives_tags: [],
    nova_group: 1,
    countries_tags: ["en:united-kingdom"],
    categories_tags: [],
    labels_tags: [],
    nutriments: {},
    ...over,
  }) as OFFProduct;

const DRINK = ["en:beverages-and-beverages-preparations", "en:beverages"];
const nutrition = (over: Partial<OFFProduct>) =>
  calculateTraceScore(product(over)).breakdown.nutrition;

test("the best possible ultra-processed product is still Low", () => {
  const best = calculateTraceScore(
    product({
      nova_group: 4,
      nutriments: { sugars_100g: 0, salt_100g: 0, fiber_100g: 10, proteins_100g: 20 },
    }),
    "producer",
  );
  assert.equal(best.score, 39);
  assert.ok(best.cappedFrom !== null && best.cappedFrom > 39);
  assert.equal(scoreLevel(best.score).word, "Low");
  const unknown = calculateTraceScore(product({ nova_group: 4, additives_n: null }));
  assert.ok(unknown.score <= 39);
});

test("the cap leaves lower scores and other groups alone", () => {
  const poor = calculateTraceScore(
    product({
      nova_group: 4,
      additives_n: 6,
      countries_tags: ["en:france"],
      nutriments: { sugars_100g: 50, salt_100g: 2, "saturated-fat_100g": 10 },
    }),
  );
  // 25*.5 + 50*.3 + 55*.1 + 30*.1
  assert.equal(poor.score, 36);
  assert.equal(poor.cappedFrom, null);
  // 55*.5 + 95*.3 + 85*.1 + 70*.1 = 71.5
  assert.equal(calculateTraceScore(product({ nova_group: 3 })).score, 72);
});

test("missing additive information is left out, a real zero is not", () => {
  const zero = calculateTraceScore(product({ nova_group: 3 }));
  assert.deepEqual(zero.breakdown.additives, { count: 0, risk: "low", score: 95 });
  for (const additives_n of [null, undefined]) {
    const s = calculateTraceScore(product({ nova_group: 3, additives_n } as Partial<OFFProduct>));
    assert.deepEqual(s.breakdown.additives, { count: null, risk: "unknown", score: null });
    // (55*.5 + 85*.1 + 70*.1) / .7 = 61.4
    assert.equal(s.score, 61);
  }
});

test("additive tags and cosmetic ingredients count without a total", () => {
  const tagged = calculateTraceScore(
    product({ additives_n: null, additives_tags: ["en:e322", "en:e330"] }),
  ).breakdown.additives;
  assert.deepEqual(tagged, { count: 2, risk: "medium", score: 65 });
  const cosmetic = calculateTraceScore(
    product({ additives_n: null, ingredients_text: "Aqua, Oxybenzone" }),
  ).breakdown.additives;
  assert.deepEqual(cosmetic, { count: 1, risk: "high", score: 40 });
});

test("our own product copy keeps missing additives missing", () => {
  const additives = (extra: Record<string, number>) => {
    const r = offRecordToRow({ code: "5000000000017", nova_group: 3, ...extra }, { countries: null });
    assert.ok(r.ok);
    return offRowToProduct({ ...r.row, imported_at: "" }).additives_n;
  };
  assert.equal(additives({}), null);
  assert.equal(additives({ additives_n: 0 }), 0);
});

test("drinks use the drink limits for sugar", () => {
  const sugar = (sugars_100g: number) =>
    nutrition({ categories_tags: DRINK, nutriments: { sugars_100g } });
  assert.deepEqual(sugar(2.5), { score: 76, notes: "balanced macros", basis: "drink" });
  assert.deepEqual(sugar(2.6), { score: 61, notes: "medium sugar", basis: "drink" });
  assert.deepEqual(sugar(10.6), { score: 61, notes: "medium sugar", basis: "drink" });
  assert.equal(sugar(11.25).notes, "medium sugar");
  assert.deepEqual(sugar(11.3), { score: 52, notes: "high sugar", basis: "drink" });
});

test("drinks use the drink limits for salt and saturates", () => {
  const n = (nutriments: OFFProduct["nutriments"]) =>
    nutrition({ categories_tags: DRINK, nutriments }).score;
  assert.equal(n({ salt_100g: 0.75 }), 70);
  assert.equal(n({ salt_100g: 0.8 }), 58);
  assert.equal(n({ "saturated-fat_100g": 2.5 }), 70);
  assert.equal(n({ "saturated-fat_100g": 2.6 }), 60);
});

test("food limits are unchanged", () => {
  const n = (nutriments: OFFProduct["nutriments"]) => nutrition({ nutriments });
  assert.equal(n({ sugars_100g: 4.9 }).score, 76);
  assert.equal(n({ sugars_100g: 5 }).score, 70);
  assert.deepEqual(n({ sugars_100g: 22.5 }), { score: 70, notes: "balanced macros", basis: "food" });
  assert.deepEqual(n({ sugars_100g: 22.6 }), { score: 52, notes: "high sugar", basis: "food" });
  assert.equal(n({ salt_100g: 1.5 }).score, 70);
  assert.equal(n({ salt_100g: 1.6 }).score, 58);
  assert.equal(n({ "saturated-fat_100g": 5 }).score, 70);
  assert.equal(n({ "saturated-fat_100g": 5.1 }).score, 60);
});

// Category tags copied from Open Food Facts.
test("milk is a drink, but powders, tea bags and squash are not", () => {
  const drink = (...tags: string[]) => isDrink(product({ categories_tags: tags }));
  assert.ok(drink("en:beverages", "en:waters", "en:spring-waters"));
  assert.ok(drink("en:beverages", "en:plant-based-milk-alternatives", "en:oat-based-drinks"));
  assert.ok(!drink("en:beverages", "en:beverage-preparations", "en:instant-chocolate-powders"));
  assert.ok(!drink("en:beverages", "en:hot-beverages", "en:beverage-preparations", "en:teas"));
  assert.ok(!drink("en:beverages", "en:beverage-preparations", "en:syrups", "en:cordials"));
  assert.ok(!drink("en:cocoa-and-its-products", "en:cocoa-powders"));
  assert.ok(!drink("en:beverages", "en:hot-beverages", "en:teas", "en:teas-in-tea-bags"));
  assert.ok(!drink("en:dairies", "en:beverages", "en:dehydrated-beverages", "en:milk-powders"));
  assert.ok(drink("en:dairies", "en:milks-liquid-and-powder", "en:milks", "en:whole-milks"));
  assert.ok(drink("en:beverages", "en:tea-based-beverages", "en:iced-teas"));
});

test("no processing group still means no score", () => {
  assert.equal(scoreIfKnown(product({ nova_group: null })), null);
  assert.equal(scoreIfKnown(product({ nova_group: undefined } as unknown as Partial<OFFProduct>)), null);
  assert.ok(scoreIfKnown(product({ nova_group: 1 })));
});
