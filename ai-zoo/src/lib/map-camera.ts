import { habitats, type HabitatId } from "./zoo";

export const WORLD_WIDTH = 1070;
export const WORLD_HEIGHT = 690;
export type Point = { x: number; y: number };
export type MapViewport = {
  width: number;
  height: number;
  filter: HabitatId | "all";
};

export function changeMapZoom(zoom: number, delta: number) {
  return Math.max(0.6, Math.min(2.5, Math.round((zoom + delta) * 10) / 10));
}

export function mapCamera(viewport: MapViewport, zoom: number, pan: Point) {
  const { width, height, filter } = viewport;
  const focused = habitats.find((h) => h.id === filter);
  const regionWidth = focused ? 540 : WORLD_WIDTH;
  const regionHeight = focused ? 345 : WORLD_HEIGHT;
  const scale = Math.min(width / regionWidth, height / regionHeight) * zoom;
  const cx = focused ? focused.x + focused.w / 2 : WORLD_WIDTH / 2;
  const cy = focused ? focused.y + focused.h / 2 : WORLD_HEIGHT / 2;
  // Center an axis when it fits; otherwise stop at the visible region's edge.
  const limitX = Math.max(0, (regionWidth * scale - width) / 2);
  const limitY = Math.max(0, (regionHeight * scale - height) / 2);
  const boundedPan = {
    x: Math.max(-limitX, Math.min(limitX, pan.x)),
    y: Math.max(-limitY, Math.min(limitY, pan.y)),
  };
  return {
    scale,
    x: width / 2 - cx * scale + boundedPan.x,
    y: height / 2 - cy * scale + boundedPan.y,
    pan: boundedPan,
  };
}

export function zoomMapAt(
  viewport: MapViewport,
  zoom: number,
  nextZoom: number,
  pan: Point,
  anchor: Point,
) {
  const current = mapCamera(viewport, zoom, pan);
  const ratio = nextZoom / zoom;
  return mapCamera(viewport, nextZoom, {
    x: current.pan.x * ratio + (anchor.x - viewport.width / 2) * (1 - ratio),
    y: current.pan.y * ratio + (anchor.y - viewport.height / 2) * (1 - ratio),
  }).pan;
}
