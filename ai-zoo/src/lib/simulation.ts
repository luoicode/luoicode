import { makeEvent, type Agent, type Status, type ZooEvent } from "./zoo";

// Each resident owns a clock: random selection must never starve a resident.
// Durations use active simulation time, so pausing and speed changes are safe.
export const stateDurations: Record<Status, [number, number]> = {
  working: [12000, 22000],
  idle: [5000, 10000],
  error: [7000, 12000],
  success: [3000, 5000],
};

export function createSimulation(random = Math.random) {
  const clocks = new Map<string, { remaining: number; sequence: number }>();
  function duration(status: Status) {
    const [min, max] = stateDurations[status];
    return min + random() * (max - min);
  }
  return (agents: Agent[], deltaMs: number): ZooEvent[] => {
    const events: ZooEvent[] = [];
    for (const agent of agents) {
      let clock = clocks.get(agent.id);
      // A manual/realtime event gets a fresh duration, not a pending old tick.
      if (clock && clock.sequence !== agent.eventSequence) {
        clocks.set(agent.id, { remaining: duration(agent.status), sequence: agent.eventSequence });
        // This interval includes time before the external event. Start fresh
        // instead of shortening its state (especially at accelerated speeds).
        continue;
      }
      if (!clock) {
        clock = { remaining: duration(agent.status), sequence: agent.eventSequence };
        clocks.set(agent.id, clock);
      }
      clock.remaining -= Math.max(0, deltaMs);
      if (clock.remaining <= 0) {
        const event = makeEvent(agent, random);
        events.push(event);
        clock.remaining = duration(event.status);
        clock.sequence = agent.eventSequence + 1;
      }
    }
    return events;
  };
}
