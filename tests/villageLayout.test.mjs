import test from "node:test";
import assert from "node:assert/strict";
import { bank, contour, distance, landmarks, roadClearance, village } from "../lib/villageLayout.ts";
import { computeVillageVisuals } from "../lib/policies.ts";

test("House footprints clear other roofs, landmarks, paths, trees and lamps", () => {
  assert.ok(village.houses.length > 99);
  for (const h of village.houses) {
    assert.ok(roadClearance(h) >= h.radius);
    assert.ok(roadClearance(h.door) < 0);
    for (const other of [...village.houses, ...landmarks]) {
      if (h !== other) assert.ok(distance(h, other) > h.radius + other.radius);
    }
    for (const lamp of village.lamps) assert.ok(distance(h, lamp) > h.radius + 0.25);
    for (const tree of village.trees) assert.ok(distance(h, tree) > h.radius + 0.48 * tree.scale);
    for (let z = h.z - h.radius; z < h.z + h.radius; z += 0.02) assert.ok(h.x - h.radius > bank(z, 1));
  }
});

test("Terraces stay west of the river and ascend without crossing", () => {
  for (let z = -24; z <= 24; z += 0.025) {
    assert.ok(contour(0, z).x < bank(z, -1));
    for (let i = 0; i < 5; i++) {
      const a = contour(i, z),
        b = contour(i + 1, z);
      assert.ok(a.x - b.x > 1.5);
      assert.ok(b.y - a.y > 0.2);
    }
  }
});

test("Farming policies can be shown simultaneously", () => {
  const v = computeVillageVisuals(["pertanian_intensif", "pertanian_biodiversitas"]);
  assert.ok(v.intensive && v.biodiverse);
});
