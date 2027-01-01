// Run with: npx tsx --test scripts/rawMilk.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { pinSize, regionAbove, spreadSamePlace } from "../services/mapRegion";
import hours from "../data/raw-milk-hours.json";
import { findFarms, RAW_MILK_FARMS } from "../services/rawMilk";

const farms = spreadSamePlace(RAW_MILK_FARMS);

test("every farm has its own pin in its own place", () => {
  assert.equal(farms.length, RAW_MILK_FARMS.length);
  assert.equal(new Set(farms.map((f) => `${f.lat},${f.lng}`)).size, farms.length);
});

test("pins grow as the map zooms in", () => {
  const at = (across: number) =>
    pinSize({ latitude: 53, longitude: -2, latitudeDelta: across, longitudeDelta: across }, 390);
  assert.deepEqual([at(10), at(2), at(0.5)], ["dot", "small", "full"]);
});

test("opening times belong to real farms and name their source", () => {
  const ids = new Set(RAW_MILK_FARMS.map((f) => f.id));
  for (const [id, h] of Object.entries(hours.farms)) {
    assert.ok(ids.has(id), id);
    assert.ok(h.what && h.lines.length > 0, id);
    assert.ok(new URL(h.source).hostname, id);
    assert.match(h.checked, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("an area stays clear of whatever covers the bottom of the map", () => {
  const area = { latitude: 52, longitude: -1, latitudeDelta: 1, longitudeDelta: 1 };
  const r = regionAbove(area, 390, 500, 200);
  const top = r.latitude + r.latitudeDelta / 2;
  const y = (lat: number) => ((top - lat) / r.latitudeDelta) * 500;
  assert.ok(Math.abs(y(52) - 150) < 0.01); // centred in the 300 points showing
  assert.ok(y(52.5) >= -0.01 && y(51.5) <= 300.01);
  assert.ok(r.longitudeDelta >= 1);
});

test("finds farms by name, town or postcode", () => {
  assert.equal(findFarms("", null).length, RAW_MILK_FARMS.length);
  assert.deepEqual(
    findFarms("bb7 4ee", null).map((r) => r.farm.name),
    ["Emma's Dairy"],
  );
  assert.ok(findFarms("bakewell", { lat: 53.2, lng: -1.7 }).length >= 2);
  assert.equal(findFarms("zzzz", null).length, 0);
});
