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
      nutriments: { sugars_100g: 0, salt_100g: 0, fat_100g: 0, "saturated-fat_100g": 0 },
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
      nutriments: { fat_100g: 30, sugars_100g: 50, salt_100g: 2, "saturated-fat_100g": 10 },
    }),
  );
  // 0*.4 + 25*.35 + 50*.25 = 21.25
  assert.equal(poor.score, 21);
  assert.equal(poor.cappedFrom, null);
});

test("missing additive information is left out, a real zero is not", () => {
  const zero = calculateTraceScore(product({ nova_group: 3 }));
  assert.deepEqual(zero.breakdown.additives, { count: 0, risk: "low", score: 95 });
  for (const additives_n of [null, undefined]) {
    const s = calculateTraceScore(product({ nova_group: 3, additives_n } as Partial<OFFProduct>));
    assert.deepEqual(s.breakdown.additives, { count: null, risk: "unknown", score: null });
    // No nutrition either, so only the processing group is left.
    assert.equal(s.score, 55);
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

const SHORTBREAD = { fat_100g: 29, "saturated-fat_100g": 18, sugars_100g: 24, salt_100g: 0.2 };

test("nutrition is 40%, processing 35%, additives 25%", () => {
  // 25*.4 + 55*.35 + 95*.25 = 53
  const p = product({ nova_group: 3, nutriments: SHORTBREAD });
  assert.equal(calculateTraceScore(p).score, 53);
  // (25*.4 + 55*.35) / .75 = 39
  assert.equal(calculateTraceScore({ ...p, additives_n: null }).score, 39);
  // (55*.35 + 95*.25) / .6 = 71.7
  assert.equal(calculateTraceScore({ ...p, nutriments: {} }).score, 72);
});

test("where it's sold doesn't change the score", () => {
  const sold = (countries_tags: string[]) =>
    calculateTraceScore(product({ nova_group: 3, countries_tags, nutriments: SHORTBREAD })).score;
  assert.equal(sold(["en:france"]), sold(["en:united-kingdom"]));
  assert.equal(sold([]), 53);
});

test("nutrition figures that aren't listed are left out, a real zero is not", () => {
  const none = nutrition({});
  assert.equal(none.score, null);
  assert.equal(none.missing.length, 4);
  const some = nutrition({ nutriments: { sugars_100g: 30, salt_100g: 0 } });
  assert.equal(some.score, 50);
  assert.deepEqual(some.missing, ["Fat", "Saturates"]);
});

test("drinks use the drink limits, food uses the food limits", () => {
  const points = (nutriments: OFFProduct["nutriments"], categories_tags: string[] = []) =>
    nutrition({ nutriments, categories_tags }).score;
  assert.equal(points({ sugars_100g: 2.5 }, DRINK), 100);
  assert.equal(points({ sugars_100g: 11.25 }, DRINK), 50);
  assert.equal(points({ sugars_100g: 11.3 }, DRINK), 0);
  assert.equal(points({ salt_100g: 0.8 }, DRINK), 0);
  assert.equal(points({ "saturated-fat_100g": 2.6 }, DRINK), 0);
  assert.equal(points({ sugars_100g: 11.3 }), 50);
  assert.equal(points({ sugars_100g: 22.5 }), 50);
  assert.equal(points({ sugars_100g: 22.6 }), 0);
  assert.equal(points({ salt_100g: 1.6 }), 0);
  assert.equal(points({ "saturated-fat_100g": 5.1 }), 0);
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
