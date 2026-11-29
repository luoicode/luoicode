type AnimalPoint = { id: string; x: number; y: number };
type Bounds = { left: number; top: number; right: number; bottom: number };

// Match the renderer's nontransparent 3px cells, including rounded bob offsets.
// Only sprites with painted pixels inside the canvas enter its hit-test list.
export function isSpriteVisible(
  sprite: string[],
  origin: { x: number; y: number },
  viewport: Bounds,
): boolean {
  return sprite.some((row, py) => [...row].some((cell, px) => {
    if (cell === ".") return false;
    const left = Math.round(origin.x + px * 3);
    const top = Math.round(origin.y + py * 3);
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
  const touch = pointerType === "touch" || pointerType === "pen";
  const rx = touch ? Math.max(30, 22 / scale) : 30;
  const ry = touch ? Math.max(45, 22 / scale) : 45;
  let closest: AnimalPoint | undefined;
  let distance = Infinity;
  for (const animal of animals) {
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
