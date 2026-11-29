import assert from "node:assert/strict";
import test from "node:test";
import {
  changeMapZoom,
  mapCamera,
  zoomMapAt,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  type MapViewport,
} from "./map-camera";
import { habitats } from "./zoo";

const viewport: MapViewport = { width: 900, height: 570, filter: "all" };
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} ≠ ${expected}`);

test("extreme drags cannot lose the map at any supported zoom or viewport", () => {
  for (const [width, height] of [[900, 570], [1600, 570], [350, 460]]) {
    for (const zoom of [0.6, 1, 1.1, 2, 2.5]) {
      for (const sign of [-1, 1]) {
        const camera = mapCamera(
          { width, height, filter: "all" }, zoom,
          { x: sign * 10000, y: sign * 10000 },
        );
        const scaledWidth = WORLD_WIDTH * camera.scale;
        const scaledHeight = WORLD_HEIGHT * camera.scale;
        if (scaledWidth <= width) near(camera.x, (width - scaledWidth) / 2);
        else {
          assert.ok(camera.x <= 0.00001);
          assert.ok(camera.x + scaledWidth >= width - 0.00001);
        }
        if (scaledHeight <= height) near(camera.y, (height - scaledHeight) / 2);
        else {
          assert.ok(camera.y <= 0.00001);
          assert.ok(camera.y + scaledHeight >= height - 0.00001);
        }
      }
    }
  }
});

test("pointer zoom preserves the world point beneath the cursor while panned", () => {
  const anchor = { x: 220, y: 170 };
  const pan = { x: 80, y: -55 };
  const before = mapCamera(viewport, 1.6, pan);
  const after = mapCamera(viewport, 1.7, zoomMapAt(viewport, 1.6, 1.7, pan, anchor));
  near((anchor.x - before.x) / before.scale, (anchor.x - after.x) / after.scale);
  near((anchor.y - before.y) / before.scale, (anchor.y - after.y) / after.scale);
});

test("filtered habitats stay centered when fitted and reachable when zoomed", () => {
  for (const habitat of habitats) {
    const focused = { ...viewport, filter: habitat.id };
    const fitted = mapCamera(focused, 1, { x: 10000, y: -10000 });
    near(fitted.x + (habitat.x + habitat.w / 2) * fitted.scale, viewport.width / 2);
    near(fitted.y + (habitat.y + habitat.h / 2) * fitted.scale, viewport.height / 2);
    const zoomed = mapCamera(focused, 2, { x: 10000, y: -10000 });
    assert.ok(zoomed.pan.x > 0);
    assert.ok(zoomed.pan.y < 0);
  }
});

test("zooming out and resizing re-constrain a previously panned camera", () => {
  const pan = mapCamera(viewport, 2.5, { x: 10000, y: -10000 }).pan;
  const zoomedOut = mapCamera(viewport, 0.6, zoomMapAt(viewport, 2.5, 0.6, pan, { x: 0, y: 0 }));
  near(zoomedOut.pan.x, 0);
  near(zoomedOut.pan.y, 0);
  const resized = mapCamera({ ...viewport, width: 3000, height: 2000 }, 1, pan);
  near(resized.pan.x, 0);
  near(resized.pan.y, 0);
});

test("zoom bounds remain stable under repeated wheel and button input", () => {
  let zoom = 1;
  for (let i = 0; i < 100; i++) zoom = changeMapZoom(zoom, 0.1);
  assert.equal(zoom, 2.5);
  for (let i = 0; i < 100; i++) zoom = changeMapZoom(zoom, -0.1);
  assert.equal(zoom, 0.6);
  assert.equal(changeMapZoom(1, 0.1), 1.1);
});
