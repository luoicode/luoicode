type AnimalPoint = { id: string; x: number; y: number };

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
  const ry = touch ? Math.max(32, 22 / scale) : 32;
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
