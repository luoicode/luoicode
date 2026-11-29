import assert from "node:assert/strict";
import test from "node:test";
import { applyEvent, initialAgents, makeEvent, matchesAgentSearch, matchesSearch, parseEvent } from "./zoo";

test("resident search finds the Vietnamese statuses and species shown on screen", () => {
  const scout = initialAgents(1000)[0];
  assert.ok(matchesAgentSearch(scout, " ĐANG LÀM VIỆC "));
  assert.ok(matchesAgentSearch(scout, "scout"));
  assert.ok(matchesAgentSearch(scout, "cáo"));
  assert.ok(matchesAgentSearch(scout, "working"));
  assert.equal(matchesAgentSearch(scout, "cần hỗ trợ"), false);
  assert.ok(matchesAgentSearch({ ...scout, status: "error" }, "Cần hỗ trợ"));
  assert.ok(matchesAgentSearch({ ...scout, status: "idle" }, "Đang nghỉ"));
  assert.ok(matchesAgentSearch({ ...scout, status: "success" }, "Hoàn thành"));
});

test("search treats decomposed and precomposed Vietnamese accents identically", () => {
  const scout = initialAgents(1000)[0];
  assert.ok(matchesAgentSearch(scout, "ĐANG LÀM VIỆC".normalize("NFD")));
  assert.ok(matchesAgentSearch(scout, "cáo".normalize("NFD")));
  assert.ok(matchesAgentSearch({ ...scout, name: "Thủy".normalize("NFD") }, "THỦY"));
  assert.ok(matchesSearch("Nhiệm vụ hoàn tất".normalize("NFD"), "hoàn tất"));
  assert.ok(matchesSearch("Nhiệm vụ hoàn tất", "hoàn tất".normalize("NFD")));
});

test("untrusted realtime payloads must follow the agent event contract", () => {
  const event = {
    agent_id: "agent-scout",
    status: "working",
    log_message: "Searching creators",
  };
  assert.deepEqual(parseEvent(event), event);
  for (const invalid of [
    null,
    "hello",
    {},
    { ...event, status: "unknown" },
    { ...event, agent_id: 42 },
    { ...event, log_message: " " },
    { ...event, log_message: "a".repeat(501) },
  ])
    assert.equal(parseEvent(invalid), null);
});

test("events update only their resident and retain a bounded newest-first log", () => {
  const agents = initialAgents(1000);
  let result = applyEvent(
    agents,
    {
      agent_id: agents[0].id,
      status: "working",
      log_message: "Starting discovery",
    },
    2000,
  );
  assert.equal(agents[0].task, "Đang tìm nhà sáng tạo phù hợp…");
  assert.equal(result[0].executions, agents[0].executions + 1);
  assert.equal(result[0].tokens, agents[0].tokens + 128);
  assert.equal(result[1], agents[1]);
  result = applyEvent(
    result,
    {
      agent_id: agents[0].id,
      status: "success",
      log_message: "Found creators",
    },
    3000,
  );
  assert.equal(result[0].completed, agents[0].completed + 1);
  assert.equal(result[0].logs[0].message, "Found creators");
  for (let i = 0; i < 150; i++)
    result = applyEvent(
      result,
      { agent_id: agents[0].id, status: "idle", log_message: `Event ${i}` },
      4000 + i,
    );
  assert.equal(result[0].logs.length, 100);
  assert.equal(result[0].logs[0].message, "Event 149");
  assert.equal(new Set(result[0].logs.map((log) => log.id)).size, 100);
  assert.deepEqual(
    applyEvent(agents, {
      agent_id: "unknown",
      status: "error",
      log_message: "Ignored",
    }),
    agents,
  );
});

test("mock tasks complete, rest, restart and can surface retryable errors", () => {
  const agents = initialAgents(1000);
  assert.equal(makeEvent(agents[0], () => 0.5).status, "success");
  assert.equal(makeEvent(agents[0], () => 0.99).status, "error");
  assert.equal(
    makeEvent({ ...agents[0], status: "success" }, () => 0.5).status,
    "idle",
  );
  assert.equal(
    makeEvent({ ...agents[0], status: "error" }, () => 0.5).status,
    "working",
  );
  assert.equal(
    makeEvent({ ...agents[0], status: "idle" }, () => 0.5).status,
    "working",
  );
  assert.equal(makeEvent(agents[0], () => 0.5, "error").status, "error");
});

test("burst events have unique IDs after the resident log is full", () => {
  let agents = initialAgents(1000);
  for (let i = 0; i < 250; i++) {
    agents = applyEvent(
      agents,
      { agent_id: "agent-scout", status: "working", log_message: `Burst ${i}` },
      2000,
    );
  }
  assert.equal(agents[0].logs.length, 100);
  assert.equal(new Set(agents[0].logs.map((log) => log.id)).size, 100);
  assert.equal(agents[0].logs[0].message, "Burst 249");
  assert.equal(agents[0].eventSequence, 250);
});
