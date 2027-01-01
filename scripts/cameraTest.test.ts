import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport, ingredientNames, settleWatcher, type PackResult } from "../services/cameraTest";

const LIST = "INGREDIENTS: Wheat Flour (Wheat Flour, Calcium Carbonate), Butter (30%), Sugar.\nStorage: keep dry";

test("names include bracketed ingredients and stop at the next panel", () => {
  assert.deepEqual(ingredientNames(LIST), ["wheat flour", "calcium carbonate", "butter", "sugar"]);
  assert.deepEqual(ingredientNames("12, 3"), []);
});

test("a list settles when two different readings mostly agree", () => {
  const check = settleWatcher();
  assert.equal(check(LIST, 0), false);
  assert.equal(check(LIST + " cool", 100), true);
});

test("a list settles when the same reading holds, but not straight away", () => {
  const check = settleWatcher();
  check(LIST, 0);
  assert.equal(check(LIST, 300), false);
  assert.equal(check(LIST, 600), true);
});

test("changing or very short readings never settle", () => {
  const check = settleWatcher();
  check("Ingredients: water, salt", 0);
  assert.equal(check("Ingredients: water, salt", 5000), false);
  check(LIST, 5100);
  assert.equal(check("Ingredients: oats, honey, almonds, rice", 5200), false);
});

test("the report escapes pack text", () => {
  const pack: PackResult = {
    id: "1", kind: "Box", zoom: 2, liveMs: null, liveText: "<script>",
    readings: [{ reader: "mlkit", ms: 90, text: "a & b" }],
  };
  const html = buildReport([pack], "iOS 27", () => "AAAA");
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("a &amp; b") && html.includes("never settled") && html.includes("base64,AAAA"));
});
