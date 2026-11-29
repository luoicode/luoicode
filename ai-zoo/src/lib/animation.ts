import type { Status } from "./zoo";

export function animationPose(
  status: Status,
  time: number,
  statusAge: number,
  index: number,
  reduced = false,
) {
  const phase = time + index * 1.73;
  const cycle = phase % 10;
  const walking = status === "working" && cycle < 4;
  const celebrating = status === "success" && statusAge < 4;
  const shake = status === "error" && phase % 4 < 0.65;
  if (reduced) return { dx: 0, dy: 0, bob: 0, head: 0, feet: 0, blink: false, alert: 0, celebrating: false };
  return {
    // Walk out and back, then stop to think/type; no perpetual orbiting.
    dx: walking ? Math.sin(cycle / 4 * Math.PI * 2) * 13 : shake ? Math.sin(phase * 28) * 2 : 0,
    dy: walking ? Math.sin(cycle / 4 * Math.PI) * 5 : 0,
    bob: celebrating
      ? -Math.abs(Math.sin(statusAge * 5 + index)) * 9 * (1 - statusAge / 4)
      : walking ? Math.sin(phase * 12) * 1.5
      : status === "idle" ? Math.sin(phase * 1.8) * 1.2 : 0,
    head: status === "working" && !walking ? Math.sin(phase * 3) : 0,
    feet: status === "working" ? Math.sin(phase * (walking ? 12 : 7)) * (walking ? 2 : 1) : 0,
    blink: phase % 5 > 4.8,
    alert: status === "error" ? Math.sin(phase * 3) * 2 : 0,
    celebrating,
  };
}
