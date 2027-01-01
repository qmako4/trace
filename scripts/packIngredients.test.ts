import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFlags } from "../services/ingredients";
import { additivesIn, cleanPackText, estimateNova, looksLikeIngredients, withPackIngredients } from "../services/packIngredients";
import { partialScore, scoreIfKnown } from "../services/scoring";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct> = {}): OFFProduct =>
  ({
    code: "1", ingredients_text: null, additives_n: null, additives_tags: [], nova_group: null,
    countries_tags: ["en:united-kingdom"], categories_tags: [], labels_tags: [],
    nutriments: { fat_100g: 28, "saturated-fat_100g": 19, sugars_100g: 16, salt_100g: 0.44 },
    ...over,
  }) as OFFProduct;

test("shortbread with no ingredients gets a partial score", () => {
  const p = partialScore(product());
  assert.equal(p?.score, 25); // high, high, medium, medium
  assert.deepEqual(p?.parts.map((x) => x.level), ["High", "High", "Medium", "Medium"]);
});

test("a partial score never reaches Good, and needs all four figures", () => {
  const low = { fat_100g: 0, "saturated-fat_100g": 0, sugars_100g: 0, salt_100g: 0 };
  assert.equal(partialScore(product({ nutriments: low }))?.score, 59);
  assert.equal(partialScore(product({ nutriments: { ...low, salt_100g: undefined } })), null);
  assert.equal(partialScore(product({ nutriments: {} })), null);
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
  const added = withPackIngredients(product(), "Wheat flour, butter, sugar, salt");
  assert.equal(added.from_pack, true);
  assert.equal(added.additives_n, 0);
  // 55*.5 + 95*.3 + 85*.1 + 60*.1 = 70.5
  assert.equal(scoreIfKnown(added)?.score, 71);
  const upf = scoreIfKnown(withPackIngredients(product(), "sugar, emulsifier (E471)"));
  assert.ok(upf && upf.score <= 39);
  const known = product({ nova_group: 1 });
  assert.equal(withPackIngredients(known, "sugar, E471"), known);
  assert.ok(!looksLikeIngredients(" 12, 3 "));
});
