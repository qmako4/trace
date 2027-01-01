// Run with: npx tsx --test scripts/additives.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { additive, additiveCode, additivesFor, worstConcern } from "../services/additives";

test("reads Open Food Facts tags", () => {
  assert.equal(additiveCode("en:e322i"), "e322");
  assert.equal(additiveCode("en:e160ai"), "e160a");
  assert.equal(additiveCode("en:e150d"), "e150d");
  assert.equal(additiveCode("en:e14xx"), "e14xx");
  assert.equal(additiveCode("en:vitamin-c"), null);
});

test("lists each additive once, worst first", () => {
  const list = additivesFor(["en:e322", "en:e322i", "en:e472", "en:e472e", "en:e250", "en:e450", "en:e903"]);
  assert.deepEqual(list.map((a) => [a.code, a.concern]), [
    ["E250", "high"],
    ["E450", "some"],
    ["E903", "unrated"],
    ["E322", "low"],
    ["E472e", "low"],
  ]);
  assert.equal(worstConcern(list), "high");
  assert.equal(worstConcern([]), null);
});

test("never rates an additive without a source", () => {
  for (let n = 100; n < 1525; n++) {
    for (const end of ["", "a", "b", "c", "d", "e", "f"]) {
      const a = additive(`e${n}${end}`);
      assert.equal(a.source === null, a.concern === "unrated", a.code);
      if (a.source) assert.match(a.source.url, /^https:\/\//);
    }
  }
});
