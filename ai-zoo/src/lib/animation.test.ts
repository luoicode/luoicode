import assert from "node:assert/strict";
import test from "node:test";
import { animationPose } from "./animation";
import { applyEvent, initialAgents, statuses } from "./zoo";

test("success settles after a brief non-synchronized celebration", () => {
  assert.equal(animationPose("success", 20, 2, 0).celebrating, true);
  assert.notEqual(animationPose("success", 20, 2, 0).bob, animationPose("success", 20, 2, 1).bob);
  for (const age of [4, 90, 600]) {
    const pose = animationPose("success", 100, age, 0);
    assert.equal(pose.celebrating, false);
    assert.equal(pose.bob, 0);
  }
});

test("working has a walking gait and a stationary working pose; errors and idle breathe", () => {
  assert.notEqual(animationPose("working", 1, 1, 0).feet, 0);
  assert.equal(animationPose("working", 6, 6, 0).dx, 0);
  assert.notEqual(animationPose("working", 6, 6, 0).head, 0);
  assert.notEqual(animationPose("error", 0.2, 1, 0).dx, 0);
  assert.notEqual(animationPose("idle", 1, 1, 0).bob, 0);
});

test("reduced motion fixes every pose regardless of time", () => {
  for (const status of statuses) {
    const first = animationPose(status, 1, 1, 1, true);
    assert.deepEqual(first, animationPose(status, 300, 300, 10, true));
    assert.equal(first.bob, 0);
    assert.equal(first.feet, 0);
    assert.equal(first.dx, 0);
  }
});

test("same-state events don't restart the celebration clock", () => {
  let agents = initialAgents(0);
  const event = { agent_id: agents[0].id, status: "success" as const, log_message: "Done" };
  agents = applyEvent(agents, event, 1000);
  agents = applyEvent(agents, event, 20000);
  assert.equal(agents[0].statusSince, 1000);
});
