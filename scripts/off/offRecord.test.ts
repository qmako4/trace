// Run: npm run test:off
import { test } from "node:test";
import assert from "node:assert/strict";
import { offRecordToRow, offRowToProduct } from "../../services/offRecord";
import type { OffProductRow } from "../../types";

const nutella = {
  code: "3017620422003",
  product_name: "Nutella",
  countries_tags: ["en:france"],
  nova_group: 3,
  nutriscore_grade: "e",
  last_modified_t: 1796071156,
  obsolete: "",
  manufacturing_places: "",
  nutriments: { "energy-kcal": 539, "energy-kcal_100g": 539, "energy-kcal_unit": "kcal" },
};

test("maps a real OFF record and keeps only per-100g nutriments", () => {
  const r = offRecordToRow(nutella, { countries: null });
  assert.ok(r.ok);
  assert.equal(r.row.code, "3017620422003");
  assert.equal(r.row.nova_group, 3);
  assert.equal(r.row.manufacturing_places, null);
  assert.deepEqual(r.row.nutriments, { "energy-kcal_100g": 539 });
  assert.equal(r.row.off_last_modified, new Date(1796071156 * 1000).toISOString());
});

test("applies the country filter", () => {
  const r = offRecordToRow(nutella, { countries: ["en:united-kingdom"] });
  assert.deepEqual(r, { ok: false, reason: "country" });
});

test("coerces string and Extended JSON numbers", () => {
  const r = offRecordToRow(
    {
      code: "5000000000017",
      countries_tags: ["en:united-kingdom"],
      nova_group: "1",
      nutriscore_grade: "A",
      additives_n: { $numberInt: "2" },
      nutriments: { "energy-kcal_100g": "375" },
    },
    { countries: ["en:united-kingdom"] },
  );
  assert.ok(r.ok);
  assert.equal(r.row.nova_group, 1);
  assert.equal(r.row.nutriscore_grade, "a");
  assert.equal(r.row.additives_n, 2);
  assert.deepEqual(r.row.nutriments, { "energy-kcal_100g": 375 });
});

test("skips obsolete, missing and malformed barcodes", () => {
  const opts = { countries: null };
  assert.deepEqual(offRecordToRow({ code: "5000000000024", obsolete: "on" }, opts), { ok: false, reason: "obsolete" });
  assert.deepEqual(offRecordToRow({ code: "abc" }, opts), { ok: false, reason: "bad_code" });
  assert.deepEqual(offRecordToRow({ product_name: "x" }, opts), { ok: false, reason: "no_code" });
});

test("round-trips a row into the app's OFFProduct shape", () => {
  const r = offRecordToRow(nutella, { countries: null });
  assert.ok(r.ok);
  const row: OffProductRow = { ...r.row, imported_at: new Date().toISOString() };
  const p = offRowToProduct(row);
  assert.equal(p.product_name, "Nutella");
  assert.equal(p.nutriscore_grade, "e");
  assert.equal(p.nutriments["energy-kcal_100g"], 539);
});
