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

const ALL = Array.from({ length: 1425 }, (_, i) => i + 100)
  .flatMap((n) => ["", "a", "b", "c", "d", "e", "f"].map((end) => additive(`e${n}${end}`)))
  .concat(additive("e14xx"));

test("never rates an additive without a source", () => {
  for (const a of ALL) {
    assert.equal(a.sources.length === 0, a.concern === "unrated", a.code);
    for (const s of a.sources) assert.match(s.url, /^https:\/\//);
  }
});

test("every flagged additive says what it is, what studies found, why it matters and how sure they are", () => {
  for (const a of ALL.filter((x) => x.concern === "high" || x.concern === "some")) {
    assert.deepEqual(
      a.facts.map((f) => f.title),
      ["What it is", "What studies found", "Why it matters", "How sure are scientists?"],
      a.code,
    );
  }
});

// Flesch-Kincaid: about the school year, in US grades, needed to read it.
// Grade 9 is age 14 to 15.
function grade(text: string): number {
  const sentences = text.split(/[.!?:]+(?:\s|$)/).filter((s) => s.trim()).length;
  const words = text.match(/[a-z’'-]+/gi) ?? [];
  const syllables = words.reduce(
    (n, w) => n + Math.max(1, (w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]+/g) ?? []).length),
    0,
  );
  return 0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59;
}

test("a 15-year-old can read it", () => {
  const JARGON =
    /carcinogen|genotox|nitrosamine|cohort|observational|cardiovascular|epidemiolog|inflammat|metaboli|laxative|polyol|adverse effect levels|hazard|insulin|microbiom|neurotox/i;
  for (const a of ALL) {
    const text = a.facts.map((f) => f.text).join(" ");
    assert.doesNotMatch(text, JARGON, a.code);
    assert.ok(grade(text) <= 9, `${a.code} reads at grade ${grade(text).toFixed(1)}`);
    for (const s of text.split(/(?<=[.!?])\s/)) assert.ok(s.split(" ").length <= 32, `${a.code}: ${s}`);
  }
});
