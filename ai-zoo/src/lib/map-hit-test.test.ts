import assert from "node:assert/strict";
import test from "node:test";
import { findAnimalAtPoint, isSpriteVisible } from "./map-hit-test";
import { sprites } from "./sprites";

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

test("touch selection includes the visible nameplate below an animal", () => {
  assert.equal(findAnimalAtPoint(animals, { x: 100, y: 139 }, 2, "touch")?.id, "scout");
});

test("foreground sprite pixels beat a covered speech bubble", () => {
  const layered = [
    { id: "speaker", x: 100, y: 160, painted: [{ left: 70, top: 85, right: 170, bottom: 120 }] },
    { id: "foreground", x: 150, y: 100, painted: [{ left: 147, top: 97, right: 153, bottom: 103 }] },
  ];
  assert.equal(findAnimalAtPoint(layered, { x: 150, y: 100 }, 0.25, "touch")?.id, "foreground");
  assert.equal(findAnimalAtPoint(layered, { x: 80, y: 90 }, 0.25, "touch")?.id, "speaker");
});

test("an explicit nameplate tap beats a closer neighboring center", () => {
  const neighbors = [
    { id: "otto", x: 100, y: 100, painted: [{ left: 75, top: 127, right: 125, bottom: 145 }] },
    { id: "pebble", x: 125, y: 160, painted: [{ left: 100, top: 187, right: 150, bottom: 205 }] },
  ];
  assert.equal(findAnimalAtPoint(neighbors, { x: 120, y: 139 }, 0.25, "touch")?.id, "otto");
  assert.equal(findAnimalAtPoint(neighbors, { x: 160, y: 145 }, 0.25, "touch")?.id, "pebble");
});

test("only actually painted sprite pixels inside the viewport are selectable", () => {
  const viewport = { left: 0, top: 0, right: 300, bottom: 600 };
  for (const origin of [
    { x: -60, y: 100 }, { x: 312, y: 100 },
    { x: 100, y: -60 }, { x: 100, y: 612 },
  ]) {
    assert.equal(isSpriteVisible(sprites.fox, origin, viewport), false);
  }
  // A success bounce brings the top of this fox back into view at the bottom.
  assert.equal(isSpriteVisible(sprites.fox, { x: 100, y: 603 }, viewport), false);
  assert.equal(isSpriteVisible(sprites.fox, { x: 100, y: 603 - 9 }, viewport), true);
  assert.equal(isSpriteVisible(sprites.fox, { x: -20, y: 100 }, viewport), true);
  // Transparent padding cannot make a fully clipped animal selectable.
  assert.equal(isSpriteVisible(["..x"], { x: -9, y: 100 }, viewport), false);
  assert.equal(isSpriteVisible(["..x"], { x: -8, y: 100 }, viewport), true);
});

test("edge visibility follows animated head and feet offsets", () => {
  const viewport = { left: 0, top: 0, right: 300, bottom: 600 };
  assert.equal(isSpriteVisible(["x"], { x: -3, y: 100 }, viewport), false);
  assert.equal(isSpriteVisible(["x"], { x: -3, y: 100 }, viewport, { head: 1, feet: 0 }), true);
  const foot = [...Array(12).fill("."), "x"];
  assert.equal(isSpriteVisible(foot, { x: 100, y: -39 }, viewport), false);
  assert.equal(isSpriteVisible(foot, { x: 100, y: -39 }, viewport, { head: 0, feet: 1 }), true);
});
