import assert from "node:assert/strict";
import test from "node:test";
import { createSimulation, stateDurations } from "./simulation";
import { applyEvent, initialAgents } from "./zoo";

test("every resident progresses within its state bound for a long session", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const tick = createSimulation(random);
  let agents = initialAgents(0);
  const firstChange = new Map<string, number>();
  // Thirty minutes, including thousands of updates and bounded log rollover.
  for (let now = 500; now <= 30 * 60000; now += 500) {
    const events = tick(agents, 500);
    for (const event of events) {
      if (!firstChange.has(event.agent_id)) firstChange.set(event.agent_id, now);
      agents = applyEvent(agents, event, now);
    }
    for (const agent of agents) {
      assert.ok(now - agent.statusSince <= stateDurations[agent.status][1]);
    }
  }
  assert.equal(firstChange.size, 12);
  assert.ok(new Set(firstChange.values()).size > 3, "residents are staggered");
  for (const agent of agents) {
    assert.ok(agent.eventSequence > 100, `${agent.name} must not starve`);
    assert.ok(agent.logs.length <= 100);
    assert.equal(new Set(agent.logs.map((log) => log.id)).size, agent.logs.length);
  }
});

test("manual transitions reset only that resident's clock; paused time is not consumed", () => {
  const tick = createSimulation(() => 0);
  let agents = initialAgents(0);
  tick(agents, 1000);
  agents = applyEvent(agents, { agent_id: agents[0].id, status: "success", log_message: "Manual success" }, 1000);
  assert.equal(tick(agents, 0).length, 0);
  assert.equal(tick(agents, 2500).filter((e) => e.agent_id === agents[0].id).length, 0);
  assert.equal(tick(agents, 500).find((e) => e.agent_id === agents[0].id)?.status, "idle");
});

test("an event just before a 4x tick is not charged for the preceding interval", () => {
  const tick = createSimulation(() => 0);
  let agents = initialAgents(0);
  tick(agents, 2000);
  agents = applyEvent(agents, { agent_id: agents[0].id, status: "success", log_message: "Manual success just before tick" }, 999);
  const scoutEvent = (delta: number) => tick(agents, delta).find((e) => e.agent_id === agents[0].id);
  assert.equal(scoutEvent(2000), undefined, "do not consume the pre-event interval");
  assert.equal(scoutEvent(2000), undefined, "minimum success duration still not reached");
  assert.equal(scoutEvent(1000)?.status, "idle");
});
