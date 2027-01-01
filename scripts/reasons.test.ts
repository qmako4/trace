// Run with: npx tsx --test scripts/reasons.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { foodType } from "../services/foodTypes";
import { reasonsFor } from "../services/reasons";
import type { OFFProduct } from "../types";

const product = (over: Partial<OFFProduct>): OFFProduct =>
  ({
    code: "1", product_name: null, ingredients_text: null, additives_n: 0, additives_tags: [],
    nova_group: null, categories_tags: [], labels_tags: [], nutriments: {}, ...over,
  }) as OFFProduct;
const titles = (p: OFFProduct) => {
  const r = reasonsFor(p);
  return [r.negatives, r.positives, r.other].map((l) => l.map((x) => x.title));
};

test("Toblerone is mostly negatives", () => {
  const p = product({
    nova_group: 4, categories_tags: ["en:chocolates"], ingredients_text: "Sugar, whole milk powder, emulsifier (soya lecithin)",
    additives_n: 1, additives_tags: ["en:e322"], nutriments: { sugars_100g: 61.49, salt_100g: 0.129 },
  });
  assert.deepEqual(titles(p), [
    ["High in added sugar", "Ultra-processed", "Sweet snack"],
    ["Low in salt"],
    ["Additives"],
  ]);
});

test("bacon shows its nitrite even without figures", () => {
  const p = product({
    nova_group: 3, categories_tags: ["en:bacon"], ingredients_text: "Pork, salt, preservative (sodium nitrite)",
    additives_n: 1, additives_tags: ["en:e250"],
  });
  const r = reasonsFor(p);
  assert.deepEqual(r.negatives.map((x) => x.title), ["Processed meat", "Additives"]);
  assert.equal(r.negatives[1].additives?.[0].code, "E250");
});

test("whole milk has no negatives", () => {
  const p = product({
    nova_group: 1, categories_tags: ["en:milks"], ingredients_text: "Whole milk",
    nutriments: { sugars_100g: 4.7, salt_100g: 0.11 },
  });
  assert.deepEqual(titles(p), [
    [],
    ["No added sugar", "Barely processed", "Milk", "No additives found"],
    [],
  ]);
});

test("an empty record claims nothing", () => {
  assert.deepEqual(titles(product({ additives_n: null })), [[], [], []]);
});

test("squash, sweet yogurt and garden peas get the right type", () => {
  const type = (tags: string, over: Partial<OFFProduct>) =>
    foodType(product({ categories_tags: tags.split(" ").map((t) => `en:${t}`), ...over })).name;
  assert.equal(
    type("beverages sodas", { product_name: "Orange squash", ingredients_text: "Water, orange from concentrate, stabiliser (sucrose acetate isobutyrate)", additives_tags: ["en:e955"] }),
    "Diet drink",
  );
  assert.equal(type("yogurts", { ingredients_text: "Milk, sugar" }), "Sweetened yogurt");
  assert.equal(type("yogurts", { ingredients_text: "Milk" }), "Yogurt");
  assert.equal(type("vegetables legumes green-peas", {}), "Fruit and vegetables");
});
