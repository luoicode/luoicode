type AnimalPoint = { id: string; x: number; y: number };
type Bounds = { left: number; top: number; right: number; bottom: number };

// Coordinates are in world units. Touch targets keep a 44px screen-space
// minimum at any zoom; overlapping targets resolve to the closest animal.
export function findAnimalAtPoint(
  animals: AnimalPoint[],
  point: { x: number; y: number },
  scale: number,
  pointerType: string,
  visibleWorld?: Bounds,
): AnimalPoint | undefined {
  const touch = pointerType === "touch" || pointerType === "pen";
  const rx = touch ? Math.max(30, 22 / scale) : 30;
  const ry = touch ? Math.max(32, 22 / scale) : 32;
  let closest: AnimalPoint | undefined;
  let distance = Infinity;
  for (const animal of animals) {
    // Do not extend an invisible sprite's touch target into the viewport.
    // The sprite is 48 world units square; labels are not selection targets.
    if (visibleWorld && (
      animal.x + 24 <= visibleWorld.left ||
      animal.x - 24 >= visibleWorld.right ||
      animal.y + 24 <= visibleWorld.top ||
      animal.y - 24 >= visibleWorld.bottom
    )) continue;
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
