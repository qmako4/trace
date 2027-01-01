// Run with: npx tsx --test scripts/scoring.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { foodType, hasAddedSugar } from "../services/foodTypes";
import { isDrink } from "../services/ingredients";
import { offRecordToRow, offRowToProduct } from "../services/offRecord";
import { partialScore, scoreIfKnown } from "../services/scoring";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct>): OFFProduct =>
  ({
    code: "1",
    ingredients_text: null,
    additives_n: 0,
    additives_tags: [],
    nova_group: 1,
    countries_tags: [],
    categories_tags: [],
    labels_tags: [],
    nutriments: {},
    ...over,
  }) as OFFProduct;

// Records copied from Open Food Facts on 1 Jan 2027, cut to what the score reads.
type Row = [string, string, string, 1 | 2 | 3 | 4, number?, number?, string?];
const REAL: Record<number, Row[]> = {
  0: [["Coca-Cola", "beverages sodas", "Agua carbonatada, azúcar, colorante (E-150d)", 4, 10.6, 0]],
  8: [
    ["Toblerone", "sweet-snacks chocolates milk-chocolates", "Sugar, whole MILK powder, honey (3%)", 4, 61.49, 0.129],
    ["Nutella", "desserts spreads sweet-spreads chocolate-spreads", "sugar, palm oil, HAZELNUTS (13%)", 4, 56.3, 0.107],
  ],
  13: [["Streaky bacon", "prepared-meats bacon", "Pork, salt, sugar, sodium nitrite", 3, 0.333, 2.667]], // 33, then 20 off
  33: [["Coke Zero", "beverages soft-drinks artificially-sweetened-beverages sodas", "carbonated water, sweeteners (aspartame)", 4, 0, 0.02]],
  28: [["Pringles", "snacks salty-snacks potatoes-and-their-products crisps", "Pommes de terre déshydratées, sel", 4, 0.9, 1]],
  39: [["Plain sugar", "sugars", "Sugar", 2, 100, 0]],
  37: [["Hovis white", "cereals-and-their-products breads white-breads", "_Wheat_ Flour, Water, Yeast, Salt", 4, 3.5, 0.885]],
  40: [["Shortbread", "sweet-snacks biscuits-and-cakes biscuits shortbread", "Wheat Flour, Butter, Sugar, Salt", 3, 14, 0.41]],
  45: [["Heinz Beanz", "legumes-and-their-products vegetables-based-foods baked-beans-in-tomato-sauce", "Beans (50%), Tomatoes, Sugar, Salt", 4, 10.3, 0.6]],
  51: [["Orange juice", "beverages plant-based-beverages fruit-juices", "orange juice,", 1, 8.6, 0]],
  60: [["Wholemeal bread", "cereals-and-their-products breads wholemeal-breads", "Wholemeal Wheat Flour, Water, Salt", 4, 2.4, 0.95]],
  67: [["Cheddar", "dairies cheeses cheddar-cheese", "Cheddar Cheese", 3, 0.1, 1.8]],
  82: [["Tinned salmon", "seafood fishes canned-fishes salmons", "red salmon 99 %, salt.", 3, 0, 0.9]],
  86: [["Muesli", "breakfast-cereals mueslis", "Flocons d'avoine complète, Raisins 8%", 3, 14, 0.03]],
  88: [["Whole milk", "dairies milks whole-milks", "Pasteurised homogenised standardised whole milk", 1, 4.7, 0.11]],
  90: [["UHT milk, only fat listed", "dairies milks", "Lait entier 100%", 1]],
  93: [["Olive oil", "fats vegetable-oils olive-oils", "Huile d'olive", 2, 0, 0]],
  99: [["Plain yogurt", "desserts dairy-desserts yogurts plain-yogurts", "LAIT écrémé, ferments lactiques", 1, 5.1, 0.14]],
  100: [["Evian", "beverages waters mineral-waters", "Eau minérale naturelle,", 1, 0, 0.001625]],
};
REAL[39].push(...REAL[40]); // adds up to 40, held at 39 because it's a sweet snack
delete REAL[40];

const fromRow = ([, tags, ingredients_text, nova_group, sugars_100g, salt_100g]: Row) =>
  product({
    ingredients_text,
    nova_group,
    categories_tags: tags.split(" ").map((t) => `en:${t}`),
    nutriments: { sugars_100g, salt_100g },
  });

test("real products score what docs/SCORING.md says", () => {
  for (const [want, rows] of Object.entries(REAL)) {
    for (const row of rows) assert.equal(scoreIfKnown(fromRow(row))?.score, Number(want), row[0]);
  }
});

test("a limit that lowered the score is reported", () => {
  const sugar = scoreIfKnown(fromRow(REAL[39][0]));
  assert.equal(sugar?.cappedFrom, 44);
  const crisps = product({ nova_group: 1, ingredients_text: "potatoes", categories_tags: ["en:crisps"] });
  assert.equal(scoreIfKnown(crisps)?.score, 39);
});

test("only added sugar counts", () => {
  const added = (ingredients_text: string) => hasAddedSugar(product({ ingredients_text }));
  assert.ok(added("oats, honey"));
  assert.ok(added("Farine, sucre"));
  assert.ok(added("apples, grape juice concentrate"));
  assert.ok(!added("oats, raisins. No added sugar"));
  assert.ok(!added("sugar snap peas"));
});

test("the first matching type wins", () => {
  const type = (tags: string, over: Partial<OFFProduct> = {}) =>
    foodType(product({ categories_tags: tags.split(" ").map((t) => `en:${t}`), ...over })).name;
  assert.equal(type("snacks salty-snacks nuts"), "Nuts");
  assert.equal(type("sweet-snacks chocolates dark-chocolates"), "Dark chocolate");
  assert.equal(type("snacks sweet-snacks dried-fruits"), "Fruit");
  assert.equal(type("breakfast-cereals", { ingredients_text: "Rolled oats 80%, sugar" }), "Whole grains");
  assert.equal(type("breakfast-cereals", { ingredients_text: "Maize, sugar" }), "White grains");
  assert.equal(type("beverages waters", { ingredients_text: "water, sugar" }), "Sugary drink");
  assert.equal(type("milks", { ingredients_text: "milk, sugar, cocoa" }), "Sweetened milk drink");
  assert.equal(type("something-new"), "Other food");
});

test("no score when the sugar or salt we need isn't listed, or we don't score it", () => {
  const biscuit = { nova_group: 4 as const, categories_tags: ["en:biscuits"], ingredients_text: "flour, sugar" };
  assert.equal(scoreIfKnown(product(biscuit)), null);
  assert.ok(scoreIfKnown(product({ ...biscuit, nutriments: { sugars_100g: 20 } })));
  const wine = product({ categories_tags: ["en:alcoholic-beverages"] });
  assert.equal(scoreIfKnown(wine), null);
  assert.equal(partialScore({ ...wine, nova_group: null }), null);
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

test("no processing group still means no full score", () => {
  assert.equal(scoreIfKnown(product({ nova_group: null })), null);
  assert.ok(scoreIfKnown(product({ nova_group: 1 })));
});

test("a red additive takes 20 points off once, and keeps food out of Good", () => {
  const food = (ingredients_text: string, tags: string[] = []) =>
    scoreIfKnown(product({
      nova_group: 3, categories_tags: ["en:fishes"], ingredients_text, additives_tags: tags,
      nutriments: { sugars_100g: 0, salt_100g: 0.9 },
    }));
  const plain = food("Salmon, salt");
  const one = food("Salmon, salt, preservative (sodium nitrite)");
  const two = food("Salmon, salt, preservative (sodium nitrite), colour (E110)");
  assert.equal(plain?.score, 82);
  assert.equal(plain?.additivePenalty, 0);
  assert.equal(one?.score, 59);
  assert.equal(one?.additivePenalty, 23);
  assert.equal(two?.score, 59);
  // Amber ones don't count, and the score never goes below 0.
  assert.equal(food("Salmon, salt", ["en:e450"])?.score, 82);
  const cola = product({ nova_group: 4, categories_tags: ["en:sodas", "en:beverages"], ingredients_text: "Water, sugar, E102", nutriments: { sugars_100g: 11, salt_100g: 0 } });
  assert.equal(scoreIfKnown(cola)?.score, 0);
  assert.equal(scoreIfKnown(cola)?.additivePenalty, 0);
  const partial = partialScore(product({ nova_group: null, categories_tags: ["en:fishes"], ingredients_text: "Salmon, E250", nutriments: { salt_100g: 0.9 } }));
  assert.equal(partial?.score, 39);
  assert.equal(partial?.additivePenalty, 20);
});
