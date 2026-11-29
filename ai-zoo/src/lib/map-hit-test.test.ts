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

test("blank edge taps never select fully clipped sprites after panning", () => {
  const viewport = { left: 0, top: 0, right: 300, bottom: 600 };
  for (const [animal, point] of [
    [{ id: "left", x: -36, y: 100 }, { x: 20, y: 100 }],
    [{ id: "right", x: 336, y: 100 }, { x: 280, y: 100 }],
    [{ id: "above", x: 100, y: -36 }, { x: 100, y: 20 }],
    [{ id: "below", x: 100, y: 636 }, { x: 100, y: 580 }],
  ] as const) {
    assert.equal(findAnimalAtPoint([animal], point, 0.25, "touch")?.id, animal.id);
    assert.equal(findAnimalAtPoint([animal], point, 0.25, "touch", viewport), undefined);
  }
  assert.equal(findAnimalAtPoint(
    [{ id: "partly-visible", x: -20, y: 100 }],
    { x: 20, y: 100 }, 0.25, "touch", viewport,
  )?.id, "partly-visible");
});
