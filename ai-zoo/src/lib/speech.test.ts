import assert from "node:assert/strict";
import test from "node:test";
import { speechPreview } from "./speech";

test("ordinary tasks wrap at word boundaries without losing the message", () => {
  for (const task of [
    "Finding creators in your niche…",
    "Looking for patterns in the data",
    "API rate limit reached. Needs a retry.",
  ]) {
    const lines = speechPreview(task);
    assert.equal(lines.join(" "), task);
    assert.ok(lines.every((line) => line.length <= 28));
  }
});

test("long realtime messages cannot overflow ambient speech bubbles", () => {
  for (const task of ["word ".repeat(100), "a".repeat(500)]) {
    const lines = speechPreview(task);
    assert.equal(lines.length, 2);
    assert.ok(lines.every((line) => line.length <= 28));
    assert.ok(lines[1].endsWith("…"));
  }
  assert.deepEqual(speechPreview("  short\nmessage  "), ["short message"]);
});
