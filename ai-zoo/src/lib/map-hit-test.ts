type AnimalPoint = {
  id: string;
  x: number;
  y: number;
  spriteVisible?: boolean;
  painted?: Bounds[];
};
type Bounds = { left: number; top: number; right: number; bottom: number };

// Match the renderer's nontransparent 3px cells, including rounded bob offsets.
// Only sprites with painted pixels inside the canvas enter its hit-test list.
export function isSpriteVisible(
  sprite: string[],
  origin: { x: number; y: number },
  viewport: Bounds,
  pose: { head: number; feet: number } = { head: 0, feet: 0 },
): boolean {
  return sprite.some((row, py) => [...row].some((cell, px) => {
    if (cell === ".") return false;
    const left = Math.round(origin.x + px * 3 + Math.round(py < 8 ? pose.head : 0));
    const top = Math.round(origin.y + py * 3 + Math.round(py >= 12 ? pose.feet * (px < 8 ? 1 : -1) : 0));
    return left < viewport.right && left + 3 > viewport.left &&
      top < viewport.bottom && top + 3 > viewport.top;
  }));
}

// Coordinates are in world units. Touch targets keep a 44px screen-space
// minimum at any zoom; overlapping targets resolve to the closest animal.
export function findAnimalAtPoint(
  animals: AnimalPoint[],
  point: { x: number; y: number },
  scale: number,
  pointerType: string,
): AnimalPoint | undefined {
  // Explicit painted pixels, nameplates and bubbles beat invisible touch slop.
  // Reverse render order resolves occlusion just as the canvas paints it.
  for (let i = animals.length - 1; i >= 0; i--) {
    const animal = animals[i];
    if (animal.painted?.some((bounds) =>
      point.x >= bounds.left && point.x < bounds.right &&
      point.y >= bounds.top && point.y < bounds.bottom,
    )) return animal;
  }
  const touch = pointerType === "touch" || pointerType === "pen";
  const rx = touch ? Math.max(30, 22 / scale) : 30;
  const ry = touch ? Math.max(45, 22 / scale) : 45;
  let closest: AnimalPoint | undefined;
  let distance = Infinity;
  for (const animal of touch ? animals : [...animals].reverse()) {
    if (animal.spriteVisible === false) continue;
    const dx = animal.x - point.x, dy = animal.y - point.y;
    if (Math.abs(dx) >= rx || Math.abs(dy) >= ry) continue;
    if (!touch) return animal;
    const next = dx * dx + dy * dy;
    if (next < distance) {
      closest = animal;
      distance = next;
    }
  }
  return closest;
}
