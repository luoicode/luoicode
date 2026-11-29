import assert from "node:assert/strict";
import test from "node:test";
import { findAnimalAtPoint } from "./map-hit-test";

const animals = [
  { id: "scout", x: 100, y: 100 },
  { id: "milo", x: 200, y: 100 },
];

test("zoomed-out animal can be tapped within a 44px screen target", () => {
  // At the narrow phone overview scale, this is 20 screen pixels away.
  assert.equal(findAnimalAtPoint(animals, { x: 20, y: 100 }, 0.25, "touch")?.id, "scout");
  assert.equal(findAnimalAtPoint(animals, { x: 10, y: 100 }, 0.25, "touch"), undefined);
  assert.equal(findAnimalAtPoint(animals, { x: 20, y: 100 }, 0.25, "mouse"), undefined);
});

test("overlapping touch targets choose the nearest animal, not render order", () => {
  assert.equal(findAnimalAtPoint(animals, { x: 170, y: 100 }, 0.25, "touch")?.id, "milo");
  assert.equal(findAnimalAtPoint(animals, { x: 130, y: 100 }, 0.25, "pen")?.id, "scout");
});

test("zoomed-in animal retains its sprite-sized target and empty space misses", () => {
  assert.equal(findAnimalAtPoint(animals, { x: 125, y: 125 }, 2, "touch")?.id, "scout");
  assert.equal(findAnimalAtPoint(animals, { x: 150, y: 200 }, 2, "touch"), undefined);
});
