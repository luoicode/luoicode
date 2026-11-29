"use client";

import { useEffect, useRef, useState } from "react";
import { habitats, statusLabel, type Agent, type HabitatId } from "@/lib/zoo";
import { palettes, sprites } from "@/lib/sprites";
import { findAnimalAtPoint, isSpriteVisible } from "@/lib/map-hit-test";
import { animationPose } from "@/lib/animation";
import { speechPreview } from "@/lib/speech";
import {
  changeMapZoom,
  mapCamera,
  zoomMapAt,
  WORLD_WIDTH as W,
  WORLD_HEIGHT as H,
  type Point,
} from "@/lib/map-camera";

const statusColors = {
  working: "#5e9d51",
  idle: "#a59d91",
  error: "#df725e",
  success: "#669fbe",
};

function rect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function tree(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind = "green",
) {
  rect(c, x - 21, y + 17, 47, 10, "#0000000c");
  rect(c, x - 4, y - 4, 9, 26, "#87694c");
  rect(c, x + 1, y - 2, 4, 23, "#6f5841");
  const colors =
    kind === "purple"
      ? ["#8e7ca5", "#a897b8", "#bdadcb"]
      : kind === "palm"
        ? ["#739357", "#8aa96a", "#a4bd7c"]
        : ["#577d50", "#739563", "#8aaa72"];
  rect(c, x - 23, y - 35, 46, 30, colors[0]);
  rect(c, x - 17, y - 48, 34, 49, colors[0]);
  rect(c, x - 25, y - 35, 43, 25, colors[1]);
  rect(c, x - 15, y - 48, 27, 39, colors[1]);
  rect(c, x - 16, y - 41, 22, 9, colors[2]);
  rect(c, x - 20, y - 31, 15, 7, colors[2]);
  rect(c, x + 10, y - 15, 12, 10, colors[0]);
}
function bush(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color = "#8da36b",
) {
  rect(c, x - 13, y - 7, 26, 13, color);
  rect(c, x - 8, y - 13, 17, 20, color);
  rect(c, x - 7, y - 10, 10, 4, "#ffffff20");
}
function plant(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color = "#edc779",
) {
  rect(c, x, y, 3, 12, "#749060");
  rect(c, x - 5, y + 3, 5, 3, "#88a570");
  rect(c, x - 3, y - 2, 9, 5, color);
  rect(c, x, y - 5, 3, 11, color);
  rect(c, x, y, 3, 3, "#f9edb6");
}
function fence(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  for (const fy of [y + 3, y + h]) {
    rect(c, x, fy, w, 5, "#00000009");
    rect(c, x, fy - 11, w, 5, color);
    rect(c, x, fy - 2, w, 4, color);
    for (let fx = x; fx <= x + w; fx += 30) {
      rect(c, fx, fy - 17, 6, 24, color);
      rect(c, fx, fy - 17, 4, 5, "#ffffff30");
    }
  }
  for (const fx of [x, x + w]) {
    rect(c, fx, y, 4, h, color);
    for (let fy = y + 30; fy < y + h; fy += 30) {
      rect(c, fx, fy - 10, 6, 23, color);
      rect(c, fx, fy - 10, 4, 4, "#ffffff30");
    }
  }
}
function desk(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color = "#b69374",
) {
  rect(c, x - 22, y + 6, 46, 8, "#00000010");
  rect(c, x - 20, y, 42, 9, color);
  rect(c, x - 17, y + 9, 5, 13, "#8e765e");
  rect(c, x + 14, y + 9, 5, 13, "#8e765e");
  rect(c, x - 9, y - 17, 24, 17, "#3d514c");
  rect(c, x - 6, y - 14, 18, 11, "#b8d9bb");
  rect(c, x - 13, y, 31, 3, "#6f8271");
  rect(c, x - 2, y - 11, 10, 2, "#7ba28b");
  rect(c, x - 2, y - 6, 6, 2, "#7ba28b");
  rect(c, x - 17, y - 6, 5, 6, "#f4e8ce");
}
function rock(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color = "#a5aaa0",
) {
  rect(c, x - 14, y - 10, 28, 16, color);
  rect(c, x - 8, y - 17, 18, 23, color);
  rect(c, x - 8, y - 14, 13, 4, "#ffffff25");
  rect(c, x - 11, y + 5, 26, 4, "#0000000b");
}
function drawStatic(c: CanvasRenderingContext2D) {
  rect(c, 0, 0, W, H, "#dbe5c6");
  for (let i = 0; i < 950; i++) {
    const x = (i * 127 + 41) % W,
      y = (i * 193 + 17) % H;
    rect(c, x, y, 2 + (i % 2), 2, i % 3 ? "#c3d3ac66" : "#f1f1d766");
  }
  // A broad, walkable cross through the four habitats.
  rect(c, 26, 326, 1018, 43, "#c1c9a1");
  rect(c, 27, 330, 1016, 35, "#f1e6c5");
  rect(c, 517, 24, 36, 631, "#c1c9a1");
  rect(c, 521, 24, 28, 631, "#f1e6c5");
  for (let i = 0; i < 80; i++) {
    rect(c, 32 + i * 13, 340 + (i % 3) * 7, 3, 2, "#ded2b1");
    rect(c, 528 + (i % 3) * 5, 35 + i * 8, 2, 2, "#ded2b1");
  }
  const fills = ["#e9d6a7", "#e4daeb", "#c6e1df", "#d3dfb5"];
  habitats.forEach((h, i) => {
    rect(c, h.x + 5, h.y + 5, h.w, h.h, "#0000000c");
    rect(c, h.x, h.y, h.w, h.h, fills[i]);
    for (let n = 0; n < 180; n++) {
      const px = h.x + 12 + ((n * 61) % (h.w - 20)),
        py = h.y + 12 + ((n * 37) % (h.h - 20));
      rect(
        c,
        px,
        py,
        3,
        2,
        ["#ccb88755", "#bfaaca44", "#98c4c744", "#a6bb8555"][i],
      );
    }
    fence(
      c,
      h.x,
      h.y,
      h.w,
      h.h,
      ["#b89d72", "#b19cba", "#86afb0", "#9eaf7c"][i],
    );
  });
  // Safari: acacias, camp, a winding trail and a tiny watering hole.
  rect(c, 95, 231, 107, 6, "#dac394");
  rect(c, 107, 224, 90, 20, "#dac394");
  rect(c, 122, 218, 64, 33, "#dac394");
  tree(c, 111, 155, "palm");
  tree(c, 460, 279, "palm");
  bush(c, 95, 278, "#b5b879");
  bush(c, 127, 289, "#b5b879");
  rect(c, 390, 108, 55, 28, "#c1a571");
  rect(c, 395, 103, 45, 32, "#f1deac");
  rect(c, 401, 97, 33, 36, "#e5c886");
  rect(c, 410, 91, 15, 43, "#e5c886");
  rect(c, 410, 112, 16, 23, "#927c55");
  rect(c, 409, 133, 24, 3, "#ba9e69");
  rock(c, 312, 285, "#b5ac8e");
  plant(c, 291, 267);
  plant(c, 469, 194);
  plant(c, 91, 196);
  desk(c, 200, 164, "#b99a6b");
  desk(c, 345, 208, "#b99a6b");
  // Content den: lilac trees, little library, camp rug and creative stations.
  tree(c, 614, 153, "purple");
  tree(c, 973, 280, "purple");
  bush(c, 586, 278, "#ae9bb9");
  rect(c, 831, 115, 99, 43, "#c8bad0");
  rect(c, 836, 120, 89, 33, "#d7c9dd");
  rect(c, 848, 89, 60, 38, "#9e879f");
  rect(c, 853, 94, 50, 27, "#e9d7d5");
  rect(c, 875, 91, 4, 35, "#9e879f");
  rect(c, 852, 105, 53, 4, "#9e879f");
  ["#819e80", "#c7ac75", "#ae8082", "#8d97b7", "#c5ac77"].forEach((col, i) =>
    rect(c, 856 + i * 8, 97, 5, 9 + (i % 2) * 10, col),
  );
  rect(c, 789, 230, 53, 33, "#d5b0ad");
  rect(c, 793, 234, 45, 25, "#eed3c3");
  rect(c, 801, 238, 29, 17, "#d5b0ad");
  desk(c, 683, 167, "#b59cb3");
  desk(c, 855, 209, "#b59cb3");
  plant(c, 755, 126, "#d4a1bc");
  plant(c, 600, 220, "#d4a1bc");
  // Aquarium: stepped pixel pond, ice and reeds.
  rect(c, 96, 434, 113, 116, "#a6cdd1");
  rect(c, 111, 421, 83, 141, "#a6cdd1");
  rect(c, 87, 458, 133, 70, "#a6cdd1");
  rect(c, 102, 441, 100, 102, "#85b9c9");
  rect(c, 117, 428, 70, 128, "#85b9c9");
  rect(c, 94, 465, 119, 56, "#85b9c9");
  for (let i = 0; i < 8; i++)
    rect(c, 112 + ((i * 29) % 83), 444 + i * 13, 15, 3, "#b8dce1");
  rect(c, 117, 466, 41, 10, "#dceddf");
  rect(c, 122, 459, 29, 22, "#eaf4e6");
  rock(c, 462, 578, "#99b4b7");
  rock(c, 444, 597, "#a8c0bd");
  for (const p of [
    [90, 434],
    [202, 555],
    [229, 574],
    [98, 574],
  ]) {
    rect(c, p[0], p[1], 4, 18, "#7eaa8f");
    rect(c, p[0] + 6, p[1] + 6, 4, 13, "#8db59d");
  }
  desk(c, 278, 449, "#8fb6b8");
  desk(c, 375, 502, "#8fb6b8");
  plant(c, 330, 580, "#eff0bf");
  // Aviary: birdhouse, shade trees, flowers and a story circle.
  tree(c, 613, 465);
  tree(c, 980, 591);
  bush(c, 588, 589);
  bush(c, 932, 592);
  rect(c, 872, 405, 7, 65, "#b18b68");
  rect(c, 852, 410, 46, 33, "#d9b78d");
  rect(c, 847, 409, 56, 6, "#a47d60");
  rect(c, 854, 403, 42, 6, "#a47d60");
  rect(c, 861, 397, 28, 6, "#a47d60");
  rect(c, 868, 391, 14, 6, "#a47d60");
  rect(c, 868, 417, 13, 14, "#6e7655");
  rect(c, 794, 557, 37, 11, "#a68d66");
  rect(c, 800, 552, 27, 5, "#c4aa7b");
  rock(c, 754, 583, "#b0b697");
  desk(c, 705, 469, "#a1b785");
  desk(c, 924, 429, "#a1b785");
  for (let i = 0; i < 9; i++)
    plant(c, 608 + i * 32, 583 + (i % 2) * 12, i % 2 ? "#efe8b0" : "#e6b8a0");
  // Habitat signage is an interface layer, kept quiet and readable.
  habitats.forEach((h, i) => {
    const labelW = [196, 229, 200, 166][i];
    rect(c, h.x + 18, h.y + 17, labelW, 29, "#ffffffd9");
    rect(c, h.x + 18, h.y + 17, 4, 29, h.color);
    c.fillStyle = "#455343";
    c.font = "600 12px ui-monospace, monospace";
    c.fillText(h.name.toUpperCase(), h.x + 30, h.y + 36);
  });
  c.font = "10px ui-monospace, monospace";
  c.fillStyle = "#7e8d6c";
  c.textAlign = "center";
  c.fillText("THẾ GIỚI NHỎ. Ý TƯỞNG LỚN.", W / 2, 667);
  c.textAlign = "left";
  // Entrance and path markers.
  [36, 1041].forEach((x) => {
    rect(c, x, 330, 8, 36, "#a9ad83");
    rect(c, x - 3, 324, 14, 9, "#889a70");
  });
  for (const x of [281, 773]) {
    rect(c, x, 333, 41, 4, "#e1d4b3");
    rect(c, x, 359, 41, 4, "#e1d4b3");
  }
}

export default function ZooCanvas({
  agents,
  filter,
  zoom,
  resetKey,
  selectedId,
  onSelect,
  onZoom,
}: {
  agents: Agent[];
  filter: HabitatId | "all";
  zoom: number;
  resetKey: number;
  selectedId?: string;
  onSelect: (id: string) => void;
  onZoom: (delta: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null),
    wrapRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    agents,
    filter,
    zoom,
    selectedId,
    onSelect,
    onZoom,
  });
  stateRef.current = { agents, filter, zoom, selectedId, onSelect, onZoom };
  const pan = useRef<Point>({ x: 0, y: 0 }),
    drag = useRef<{ start: Point; origin: Point; moved: boolean } | null>(null);
  const pendingTap = useRef<string | null>(null);
  const drawn = useRef<
    {
      id: string;
      x: number;
       y: number;
       spriteVisible: boolean;
       painted: { left: number; top: number; right: number; bottom: number }[];
      bubble?: { x: number; y: number; w: number; h: number };
    }[]
  >([]);
  const transform = useRef({ scale: 1, x: 0, y: 0 });
  const [isDragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredIdRef = useRef(hoveredId);
  hoveredIdRef.current = hoveredId;
  const hovered = agents.find((agent) => agent.id === hoveredId);
  useEffect(() => {
    const dismissSpeech = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHoveredId(null);
    };
    window.addEventListener("keydown", dismissSpeech);
    return () => window.removeEventListener("keydown", dismissSpeech);
  }, []);
  useEffect(() => {
    pan.current = { x: 0, y: 0 };
  }, [resetKey, filter]);
  useEffect(() => {
    const canvas = canvasRef.current,
      wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    const back = document.createElement("canvas");
    back.width = W;
    back.height = H;
    drawStatic(back.getContext("2d")!);
    let width = wrap.clientWidth,
      height = wrap.clientHeight,
      frame = 0;
    const resize = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const start = performance.now();
    const draw = (time: number) => {
      const { agents, filter, zoom, selectedId } = stateRef.current;
      // Read the live query so an OS preference change applies without reload.
      const reduced = motionPreference.matches;
      const t = reduced ? 0 : (time - start) / 1000;
      c.save();
      c.clearRect(0, 0, width, height);
      c.imageSmoothingEnabled = false;
      const camera = mapCamera({ width, height, filter }, zoom, pan.current);
      pan.current = camera.pan;
      const { scale, x: ox, y: oy } = camera;
      transform.current = { scale, x: ox, y: oy };
      c.translate(ox, oy);
      c.scale(scale, scale);
      c.drawImage(back, 0, 0);
      drawn.current = [];
      agents.forEach((a, i) => {
        if (filter !== "all" && a.habitat !== filter) {
          return;
        }
        const moving = a.status === "working";
        const age = Math.max(0, (Date.now() - a.statusSince) / 1000);
        const pose = animationPose(a.status, t, age, i, reduced);
        const x = Math.round(a.x + pose.dx),
          y = Math.round(a.y + pose.dy);
        const bob = Math.round(pose.bob);
        const sprite = sprites[a.species],
          palette = palettes[a.species];
        const hitArea: (typeof drawn.current)[number] = {
          id: a.id, x, y,
          painted: [],
          spriteVisible: isSpriteVisible(sprite, { x: x - 24, y: y - 24 + bob }, {
            left: -ox / scale,
            top: -oy / scale,
            right: (width - ox) / scale,
            bottom: (height - oy) / scale,
          }, pose),
        };
        drawn.current.push(hitArea);
        c.fillStyle = "#34472d1b";
        c.beginPath();
        c.ellipse(x, y + 20, 23, 7, 0, 0, Math.PI * 2);
        c.fill();
        if (a.id === selectedId) {
          c.strokeStyle = "#536b3e";
          c.lineWidth = 2;
          c.setLineDash([4, 3]);
          c.strokeRect(x - 29, y - 29, 58, 58);
          c.setLineDash([]);
        }
        const eyeRow = { fox: 5, bear: 4, monkey: 4, penguin: 3, owl: 5, rabbit: 7 }[a.species];
        sprite.forEach((row, py) =>
          [...row].forEach((cell, px) => {
            if (cell !== ".") {
              const left = Math.round(x - 24 + px * 3 + Math.round(py < 8 ? pose.head : 0));
              const top = Math.round(y - 24 + py * 3 + bob + Math.round(py >= 12 ? pose.feet * (px < 8 ? 1 : -1) : 0));
              hitArea.painted.push({ left, top, right: left + 3, bottom: top + 3 });
              rect(
                c,
                left,
                top,
                3,
                3,
                palette[pose.blink && py === eyeRow && cell === "x" ? "a" : cell],
              );
            }
          }),
        );
        // Status-specific visual language, independent of color.
        if (a.status === "idle") {
          c.font = "bold 11px monospace";
          c.fillStyle = "#7f7b8f";
          c.fillText("z", x + 16, y - 24 - ((t * 5) % 10));
          c.font = "bold 15px monospace";
          c.fillText("Z", x + 24, y - 33 - ((t * 5) % 10));
        }
        if (a.status === "error") {
          const alertY = Math.round(pose.alert);
          rect(c, x + 15, y - 39 + alertY, 17, 17, "#e57560");
          c.fillStyle = "#fff6dd";
          c.font = "bold 14px monospace";
          c.fillText("!", x + 19, y - 25 + alertY);
        }
        if (pose.celebrating) {
          for (let k = 0; k < 5; k++)
            rect(
              c,
              x - 30 + k * 14,
              y - 30 - Math.sin(age * 3 + i + k) * 9,
              3,
              5,
              ["#e7ae66", "#ba9ac9", "#80b49d"][k % 3],
            );
        } else if (a.status === "success") {
          c.fillStyle = "#548c68";
          c.font = "bold 17px monospace";
          c.fillText("✓", x + 17, y - 24);
        }
        // A tiny nameplate keeps every animal identifiable.
        c.font = "600 10px ui-monospace, monospace";
        const nw = c.measureText(a.name).width + 23;
        const nameLeft = Math.round(x - nw / 2);
        hitArea.painted.push({ left: nameLeft, top: y + 27, right: nameLeft + nw, bottom: y + 45 });
        rect(c, x - nw / 2, y + 27, nw, 18, "#ffffffe6");
        rect(c, x - nw / 2 + 5, y + 33, 5, 5, statusColors[a.status]);
        c.fillStyle = "#4c594b";
        c.fillText(a.name, x - nw / 2 + 15, y + 39);
        if (
          (moving && i % 3 === Math.floor(t / 6) % 3) ||
          a.id === hoveredIdRef.current ||
          a.id === selectedId ||
          a.status === "error"
        ) {
          const lines = speechPreview(a.task);
          c.font = "10px ui-monospace, monospace";
          const bw =
            Math.max(...lines.map((line) => c.measureText(line).width), 0) + 20;
          const bh = 10 + lines.length * 13;
          hitArea.bubble = {
            x: x - bw / 2,
            y: y - 34 - bh + bob,
            w: bw,
            h: bh,
          };
          const bubbleLeft = Math.round(hitArea.bubble.x);
          const bubbleTop = Math.round(hitArea.bubble.y);
          hitArea.painted.push({ left: bubbleLeft, top: bubbleTop, right: bubbleLeft + bw, bottom: bubbleTop + bh });
          rect(
            c,
            x - bw / 2,
            y - 34 - bh + bob,
            bw,
            bh,
            a.status === "error" ? "#fff2e7" : "#fffffff2",
          );
          rect(
            c,
            x - 3,
            y - 34 + bob,
            6,
            5,
            a.status === "error" ? "#fff2e7" : "#fffffff2",
          );
          c.fillStyle = a.status === "error" ? "#b4654e" : "#56604e";
          lines.forEach((line, index) =>
            c.fillText(
              line,
              x - bw / 2 + 10,
              y - 34 - bh + 14 + index * 13 + bob,
            ),
          );
        }
      });
      c.restore();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const wheel = (e: WheelEvent) => {
      // Leave ordinary scrolling to the page rather than trapping visitors.
      if ((!e.ctrlKey && !e.metaKey) || e.deltaY === 0) return;
      e.preventDefault();
      const state = stateRef.current;
      const nextZoom = changeMapZoom(state.zoom, e.deltaY < 0 ? 0.1 : -0.1);
      const bounds = canvas.getBoundingClientRect();
      pan.current = zoomMapAt(
        { width, height, filter: state.filter },
        state.zoom,
        nextZoom,
        pan.current,
        { x: e.clientX - bounds.left, y: e.clientY - bounds.top },
      );
      const delta = nextZoom - state.zoom;
      state.zoom = nextZoom;
      state.onZoom(delta);
    };
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("wheel", wheel);
    };
  }, []);
  return (
    <div
      className="zoo-map-shell"
      onPointerLeave={() => setHoveredId(null)}
    >
      <div ref={wrapRef} className={`canvas-wrap ${isDragging ? "is-dragging" : ""}`}>
      <canvas
        ref={canvasRef}
        aria-label="Bản đồ AI Zoo tương tác. Kéo để di chuyển, giữ Ctrl hoặc Command và cuộn để thu phóng. Dùng mục Thành viên để chọn bằng bàn phím."
        onPointerDown={(e) => {
          pendingTap.current = null;
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            start: { x: e.clientX, y: e.clientY },
            origin: { ...pan.current },
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (drag.current) {
            const dx = e.clientX - drag.current.start.x,
              dy = e.clientY - drag.current.start.y;
            if (drag.current.moved || Math.abs(dx) + Math.abs(dy) > 5) {
              setHoveredId(null);
              drag.current.moved = true;
              setDragging(true);
              pan.current = mapCamera(
                {
                  width: e.currentTarget.clientWidth,
                  height: e.currentTarget.clientHeight,
                  filter: stateRef.current.filter,
                },
                stateRef.current.zoom,
                {
                  x: drag.current.origin.x + dx,
                  y: drag.current.origin.y + dy,
                },
              ).pan;
              // Discard overshoot at the boundary so reversing never feels stuck.
              drag.current.origin = pan.current;
              drag.current.start = { x: e.clientX, y: e.clientY };
            }
          } else {
            const b = e.currentTarget.getBoundingClientRect(),
              tr = transform.current,
              x = (e.clientX - b.left - tr.x) / tr.scale,
              y = (e.clientY - b.top - tr.y) / tr.scale;
            const hit = findAnimalAtPoint(drawn.current, { x, y }, tr.scale, "mouse");
            // Keep the last task readable while the pointer travels to its card.
            if (hit) setHoveredId(hit.id);
            e.currentTarget.style.cursor = hit ? "pointer" : "grab";
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
          pendingTap.current = null;
          setDragging(false);
        }}
        onPointerUp={(e) => {
          if (!drag.current) return;
          // Wait for the compatibility click before mounting a dialog. Opening
          // on pointerup lets the same touch click hit a new drawer button.
          pendingTap.current = drag.current && !drag.current.moved ? e.pointerType : null;
          drag.current = null;
          setDragging(false);
        }}
        onClick={(e) => {
          const pointerType = pendingTap.current;
          pendingTap.current = null;
          if (pointerType !== null) {
            const b = e.currentTarget.getBoundingClientRect(),
              tr = transform.current,
              x = (e.clientX - b.left - tr.x) / tr.scale,
              y = (e.clientY - b.top - tr.y) / tr.scale;
            const hit = findAnimalAtPoint(drawn.current, { x, y }, tr.scale, pointerType);
            if (hit) onSelect(hit.id);
            else setHoveredId(null);
          }
        }}
      />
      <span className="map-corner">
        GÓC KHÁM PHÁ <span>01—04</span>
      </span>
      <span className="map-compass" aria-hidden="true">
        N<span>↑</span>
      </span>
      <div className="sr-only">
        {agents
          .filter((a) => filter === "all" || a.habitat === filter)
          .map((a) => (
            <button key={a.id} onClick={() => onSelect(a.id)}>
              Xem {a.name}, {statusLabel[a.status]}
            </button>
          ))}
      </div>
      </div>
      {hovered && !isDragging && (
        <button
          className="agent-speech"
          onClick={() => onSelect(hovered.id)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setHoveredId(null);
          }}
        >
          <strong>
            {hovered.name} <span>· {statusLabel[hovered.status]}</span>
          </strong>
          <span className="speech-task">{hovered.task}</span>
          <span className="text-button">Mở hồ sơ thành viên →</span>
        </button>
      )}
    </div>
  );
}
