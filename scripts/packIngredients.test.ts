import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFlags } from "../services/ingredients";
import { additivesIn, cleanPackText, estimateNova, looksLikeIngredients, withPackIngredients, withPlainMilk } from "../services/packIngredients";
import { partialScore, scoreIfKnown } from "../services/scoring";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct> = {}): OFFProduct =>
  ({
    code: "1", ingredients_text: null, additives_n: null, additives_tags: [], nova_group: null,
    countries_tags: ["en:united-kingdom"], categories_tags: [], labels_tags: [],
    nutriments: { fat_100g: 28, "saturated-fat_100g": 19, sugars_100g: 16, salt_100g: 0.44 },
    ...over,
  }) as OFFProduct;

const SHORTBREAD = { categories_tags: ["en:biscuits", "en:shortbread"] };

test("shortbread with no ingredients gets a partial score", () => {
  // (20*.4 + 36*.25) / .65 = 26
  assert.equal(partialScore(product(SHORTBREAD))?.score, 26);
});

test("a partial score never reaches Good, and needs the food type, sugar and salt", () => {
  const yogurt = { categories_tags: ["en:yogurts"], ingredients_text: "milk" };
  assert.equal(partialScore(product(yogurt))?.score, 59);
  assert.equal(partialScore(product()), null);
  assert.equal(partialScore(product({ ...SHORTBREAD, nutriments: {} })), null);
});

test("additives are found by number and name, once each", () => {
  assert.deepEqual(additivesIn("flour, emulsifier (soya lecithin, E322), raising agent: sodium bicarbonate"), ["e322", "e500"]);
  assert.deepEqual(additivesIn("water, E 150d, e-211"), ["e150d", "e211"]);
  assert.deepEqual(additivesIn("wheat flour, butter, sugar, salt"), []);
});

test("processing group estimate follows the published ingredient rules", () => {
  assert.equal(estimateNova("Wheat flour, butter (30%), sugar, salt"), 3);
  assert.equal(estimateNova("Wheat flour, butter, sugar, raising agents (E500, E503)"), 3);
  for (const t of ["oats, natural flavouring", "milk, whey powder", "water, aspartame", "flour, E471", "sugar, mono- and diglycerides of fatty acids", "rice, maltodextrin"]) {
    assert.equal(estimateNova(t), 4, t);
  }
  assert.equal(estimateNova("Oats"), null);
  assert.equal(estimateNova("lactose-free milk"), null);
  assert.equal(estimateNova("Oats. Free from colours and flavourings."), null);
});

test("text after the list and may-contain wording don't change the group", () => {
  const t = cleanPackText("SHORTBREAD\nINGREDIENTS: Wheat flour, but-\nter, sugar. May contain whey.\nStorage: keep dry, no colours");
  assert.ok(t.startsWith("Wheat flour, butter, sugar."));
  assert.equal(estimateNova(t), 3);
  // but the allergen check still sees it
  const p = withPackIngredients(product(), "Ingredients: oats, sugar. May contain milk.");
  assert.equal(checkFlags(p, ["Milk"]).hits[0].kind, "may_contain");
});

test("added ingredients give a full score, Open Food Facts wins if it has a group", () => {
  const added = withPackIngredients(product(SHORTBREAD), "Wheat flour, butter, sugar, salt");
  assert.equal(added.from_pack, true);
  assert.equal(added.additives_n, 0);
  // 20*.4 + 60*.35 + 36*.25 = 38
  assert.equal(scoreIfKnown(added)?.score, 38);
  const upf = scoreIfKnown(withPackIngredients(product(SHORTBREAD), "sugar, emulsifier (E471)"));
  assert.ok(upf && upf.score <= 39);
  const known = product({ nova_group: 1 });
  assert.equal(withPackIngredients(known, "sugar, E471"), known);
  assert.ok(!looksLikeIngredients(" 12, 3 "));
});

test("plain milk is recognised when Open Food Facts doesn't know the wording", () => {
  const group = (ingredients_text: string, categories_tags = ["en:milks"]) =>
    withPlainMilk(product({ ingredients_text, categories_tags })).nova_group;
  assert.equal(group("Pasteurised homogenised standardised whole milk"), 1);
  assert.equal(group("Semi-skimmed _milk_ 100%."), 1);
  assert.equal(group("Skimmed milk, sugar, cocoa"), null);
  assert.equal(group("Whole milk", ["en:chocolates"]), null);
});
