import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateFromIngredients, estimateReasons } from "../services/ingredientEstimate";

const est = (text: string) => {
  const e = estimateFromIngredients(text);
  assert.ok(e, `no estimate for: ${text}`);
  return e;
};

test("rates everyday lists the right way round", () => {
  const cola = est("Carbonated Water, Sugar, Colour (Caramel E150d), Phosphoric Acid, Natural Flavourings including Caffeine");
  const shortbread = est("Wheat flour, butter (milk) 32%, sugar, salt");
  const peanutButter = est("Roasted peanuts (99%), sea salt");
  const oats = est("100% Rolled oats");
  assert.equal(cola.score.breakdown.type.name, "Sugary drink");
  assert.ok(cola.score.score < 20);
  assert.ok(shortbread.score.score <= 39);
  assert.ok(peanutButter.score.score >= 60);
  assert.ok(oats.score.score >= 80);
});

test("reads a messy scan: line breaks, heading and the next panel", () => {
  const e = est("INGREDIENTS: Sugar, whole milk pow-\nder, cocoa butter,\ncocoa mass, emulsifier (soya lecithins), flavouring. May contain nuts. Nutrition: Energy 2000kJ");
  assert.equal(e.score.breakdown.nova.tier, 4);
  assert.equal(e.sugarPlace, 1);
  assert.ok(!/nuts|Energy/.test(e.product.ingredients_text ?? ""));
  const { negatives } = estimateReasons(e);
  assert.match(negatives.find((r) => r.id === "nova")?.subtitle ?? "", /emulsifiers/);
});

test("a percentage on the pack beats the place in the list", () => {
  const e = est("Wheat flour, sugar (8%), rapeseed oil, salt");
  assert.equal(e.score.breakdown.sugarSalt.sugar, 8);
});

test("doesn't rate what it can't judge", () => {
  for (const text of [
    "",
    "Sea salt",
    "Made in the UK by people who care, recycle me",
    "Farine de blé, sucre, huile de tournesol, sel",
    "Water, barley malt, hops, alcohol 5%",
  ]) {
    assert.equal(estimateFromIngredients(text), null, text);
  }
});

test("never calls food Good when the type is unknown", () => {
  const e = est("Sunflower seeds, salt");
  if (e.score.breakdown.type.name === "Other food") assert.ok(e.score.score <= 59);
});

test("salt and sugar inside words or 'no added' claims don't count", () => {
  const e = est("Unsalted peanuts");
  assert.equal(e.saltPlace, null);
  assert.equal(e.sugarPlace, null);
});

test("never shows guessed grams as if they came from the pack", () => {
  for (const text of ["Sugar, wheat flour, salt", "Orange juice", "Apples", "Water, sugar, citric acid"]) {
    const { negatives, positives, other } = estimateReasons(est(text));
    for (const r of [...negatives, ...positives, ...other]) {
      if (r.id !== "sugar" && r.id !== "salt") continue;
      assert.equal(r.value, null);
      assert.ok(!/\d+(\.\d+)? g\b/.test(`${r.title} ${r.subtitle} ${r.detail}`), `${text}: ${r.detail}`);
    }
  }
});
