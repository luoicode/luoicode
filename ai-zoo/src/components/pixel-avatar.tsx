import { palettes, sprites } from "@/lib/sprites";
import type { Species } from "@/lib/zoo";

export default function PixelAvatar({
  species,
  size = 38,
}: {
  species: Species;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {sprites[species].flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell !== "." ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill={palettes[species][cell]}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
