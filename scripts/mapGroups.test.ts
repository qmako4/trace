// Run with: npx tsx --test scripts/mapGroups.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  groupFarms,
  PIN_GAP,
  regionAround,
  spreadSamePlace,
  zoomStep,
} from "../services/mapGroups";
import hours from "../data/raw-milk-hours.json";
import { RAW_MILK_FARMS } from "../services/rawMilk";

const farms = spreadSamePlace(RAW_MILK_FARMS);
const WIDTH = 342;

test("every farm appears once, and no two pins overlap, at every zoom", () => {
  for (let zoom = 3; zoom <= 16; zoom += 0.5) {
    const groups = groupFarms(farms, zoom);
    const ids = groups.flatMap((g) => g.farms.map((f) => f.id));
    assert.equal(ids.length, RAW_MILK_FARMS.length);
    assert.equal(new Set(ids).size, RAW_MILK_FARMS.length);
    const size = 256 * 2 ** zoom;
    const at = groups.map((g) => ({
      x: ((g.lng + 180) / 360) * size,
      y: (0.5 - Math.asinh(Math.tan((g.lat * Math.PI) / 180)) / (2 * Math.PI)) * size,
    }));
    at.forEach((a, i) =>
      at.slice(0, i).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > PIN_GAP - 0.01)),
    );
  }
});

test("zoomed right in, every farm has its own pin", () => {
  assert.equal(groupFarms(farms, 16).length, RAW_MILK_FARMS.length);
});

test("tapping any group splits it", () => {
  for (let zoom = 3; zoom <= 15; zoom += 0.5) {
    for (const g of groupFarms(farms, zoom).filter((x) => x.farms.length > 1)) {
      const closer = regionAround(g.farms);
      // The map widens the area to fit its shape, 342 x 380 points.
      const tall = (closer.latitudeDelta / Math.cos((g.lat * Math.PI) / 180)) * (WIDTH / 380);
      const shown = { ...closer, longitudeDelta: Math.max(closer.longitudeDelta, tall) };
      const after = groupFarms(farms, zoomStep(shown, WIDTH));
      const parts = after.filter((a) => a.farms.some((f) => g.farms.some((x) => x.id === f.id)));
      assert.ok(parts.length > 1, `${g.key} stays joined from zoom ${zoom}`);
    }
  }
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
