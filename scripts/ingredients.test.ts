// Run with: npx tsx --test scripts/ingredients.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { checkFlags, nutritionTiles, parseIngredients, splitIngredients } from "../services/ingredients";
import { farmsByDistance, RAW_MILK_FARMS } from "../services/rawMilk";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct>): OFFProduct =>
  ({ code: "1", ingredients_text: null, categories_tags: [], nutriments: {}, ...over }) as OFFProduct;

test("splits on top-level commas only", () => {
  assert.deepEqual(splitIngredients("Oats, Chocolate (Sugar, Cocoa), Salt 2,5%"), [
    "Oats",
    "Chocolate (Sugar, Cocoa)",
    "Salt 2,5%",
  ]);
});

test("describes only what the pack says", () => {
  const [oats, emul, salt] = parseIngredients("Ingredients: Oats (60%), Emulsifier (Soya Lecithin), Salt.");
  assert.equal(oats.name, "Oats");
  assert.equal(emul.additive, true);
  assert.match(emul.detail, /Soya Lecithin/);
  assert.equal(salt.name, "Salt");
  assert.equal(salt.additive, false);
  assert.equal(salt.detail, "");
  assert.match(salt.about ?? "", /taste/);
  assert.deepEqual(parseIngredients(null), []);
});

test("copes with a missing bracket and pack wording in the list", () => {
  assert.deepEqual(
    parseIngredients("Water, Sweeteners (Sucralose, Preservatives (E202, E223), Emmental -, Made using British pork, Per one slice 100g")
      .map((g) => g.name),
    ["Water", "Sweeteners", "Preservatives", "Emmental"],
  );
});

test("flags an ingredient the user asked about", () => {
  const r = checkFlags(product({ ingredients_text: "Sugar, _whole milk powder_, hazelnuts" }), ["Milk", "Nuts", "Egg"]);
  assert.deepEqual(r.hits.map((h) => [h.flag, h.kind]), [["Milk", "contains"], ["Nuts", "contains"]]);
  assert.deepEqual(r.notFound, ["Egg"]);
});

test("does not mistake look-alikes", () => {
  const r = checkFlags(
    product({ ingredients_text: "Coconut milk, cocoa butter, buckwheat, nutmeg, gluten free flour" }),
    ["Milk", "Nuts", "Gluten"],
  );
  assert.deepEqual(r.hits, []);
});

test("plant milks still flag their own allergen", () => {
  const r = checkFlags(product({ ingredients_text: "Almond milk, soya milk" }), ["Milk", "Nuts", "Soy"]);
  assert.deepEqual(r.hits.map((h) => h.flag), ["Nuts", "Soy"]);
});

test("separates may contain, and uses OFF tags", () => {
  const r = checkFlags(
    product({
      ingredients_text: "Potatoes, oil. May contain milk.",
      allergens_tags: ["en:gluten"],
      traces_tags: ["en:eggs"],
    }),
    ["Milk", "Gluten", "Egg"],
  );
  assert.deepEqual(r.hits.map((h) => [h.flag, h.kind]), [
    ["Milk", "may_contain"],
    ["Gluten", "contains"],
    ["Egg", "may_contain"],
  ]);
});

test("says when there is nothing to check", () => {
  assert.equal(checkFlags(product({}), ["Milk"]).canCheck, false);
});

test("nutrition levels, drinks use the lower limits, gaps stay empty", () => {
  const n = { sugars_100g: 10.6 };
  const food = nutritionTiles(product({ nutriments: n }));
  const drink = nutritionTiles(product({ nutriments: { sugars_100g: 12 }, categories_tags: ["en:beverages"] }));
  assert.equal(food.find((t) => t.name === "Sugars")?.level, "Medium");
  assert.equal(drink.find((t) => t.name === "Sugars")?.level, "High");
  assert.equal(food.find((t) => t.name === "Salt")?.value, null);
});

test("raw milk list has 156 mapped farms, sorted by distance", () => {
  assert.equal(RAW_MILK_FARMS.length, 156);
  const near = farmsByDistance(51.4545, -2.5879);
  assert.ok(near[0].miles <= near[1].miles && near[155].miles > near[0].miles);
  assert.ok(RAW_MILK_FARMS.every((f) => f.lat > 49.8 && f.lat < 56 && f.name && f.postcode));
});
