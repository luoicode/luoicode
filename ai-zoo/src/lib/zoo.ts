export const statuses = ["working", "idle", "error", "success"] as const;
export type Status = (typeof statuses)[number];
export type Species = "fox" | "bear" | "monkey" | "penguin" | "owl" | "rabbit";
export type HabitatId = "safari" | "den" | "aquarium" | "aviary";
export type Log = {
  id: string;
  agentId: string;
  status: Status;
  message: string;
  time: number;
};
export type Agent = {
  id: string;
  name: string;
  role: string;
  species: Species;
  habitat: HabitatId;
  status: Status;
  task: string;
  statusSince: number;
  tokens: number;
  executions: number;
  completed: number;
  eventSequence: number;
  x: number;
  y: number;
  logs: Log[];
};
export type ZooEvent = {
  agent_id: string;
  status: Status;
  log_message: string;
};
export const habitats: {
  id: HabitatId;
  name: string;
  short: string;
  color: string;
  icon: string;
  x: number;
  y: number;
  w: number;
  h: number;
  description: string;
}[] = [
  {
    id: "safari",
    name: "KOC Hunter Safari",
    short: "KOC Safari",
    color: "#d6a259",
    icon: "01",
    x: 60,
    y: 70,
    w: 450,
    h: 248,
    description: "On the trail of your next great creator.",
  },
  {
    id: "den",
    name: "Content Generator Den",
    short: "Content Den",
    color: "#a591c8",
    icon: "02",
    x: 560,
    y: 70,
    w: 450,
    h: 248,
    description: "Where wild ideas become great stories.",
  },
  {
    id: "aquarium",
    name: "Analytics Aquarium",
    short: "Analytics",
    color: "#74b4c5",
    icon: "03",
    x: 60,
    y: 376,
    w: 450,
    h: 248,
    description: "Diving deep. Making waves with data.",
  },
  {
    id: "aviary",
    name: "Support Aviary",
    short: "Support",
    color: "#8eae73",
    icon: "04",
    x: 560,
    y: 376,
    w: 450,
    h: 248,
    description: "A friendly little flock, always here to help.",
  },
];
const specs: [
  string,
  string,
  Species,
  HabitatId,
  Status,
  string,
  number,
  number,
][] = [
  [
    "Scout",
    "Creator discovery",
    "fox",
    "safari",
    "working",
    "Finding creators in your niche…",
    210,
    198,
  ],
  [
    "Milo",
    "Profile enrichment",
    "monkey",
    "safari",
    "working",
    "Enriching 24 creator profiles",
    355,
    240,
  ],
  [
    "Maple",
    "Partnership outreach",
    "bear",
    "safari",
    "idle",
    "Waiting for the next adventure",
    415,
    161,
  ],
  [
    "Cleo",
    "Copywriter",
    "fox",
    "den",
    "working",
    "Writing something worth reading…",
    691,
    200,
  ],
  [
    "Bramble",
    "Creative director",
    "bear",
    "den",
    "success",
    "Campaign brief is ready!",
    857,
    244,
  ],
  [
    "Coco",
    "Social content",
    "monkey",
    "den",
    "idle",
    "Dreaming up the next big idea",
    932,
    159,
  ],
  [
    "Pip",
    "Data analyst",
    "penguin",
    "aquarium",
    "working",
    "Crunching this week’s numbers",
    203,
    518,
  ],
  [
    "Pebble",
    "Report builder",
    "penguin",
    "aquarium",
    "idle",
    "Taking a well-earned ice break",
    390,
    538,
  ],
  [
    "Otto",
    "Data pipeline",
    "bear",
    "aquarium",
    "error",
    "API rate limit reached. Needs a retry.",
    420,
    453,
  ],
  [
    "Olive",
    "Customer support",
    "owl",
    "aviary",
    "working",
    "Helping a customer find their way",
    706,
    504,
  ],
  [
    "Juniper",
    "Knowledge keeper",
    "rabbit",
    "aviary",
    "idle",
    "All caught up. Ears on standby.",
    868,
    551,
  ],
  [
    "Wren",
    "Ticket triage",
    "owl",
    "aviary",
    "working",
    "Sorting the newest support tickets",
    938,
    461,
  ],
];
export const statusLabel: Record<Status, string> = {
  working: "Working",
  idle: "Resting",
  error: "Needs help",
  success: "Task complete",
};
export function initialAgents(now = Date.now()): Agent[] {
  return specs.map(([name, role, species, habitat, status, task, x, y], i) => ({
    id: `agent-${name.toLowerCase()}`,
    name,
    role,
    species,
    habitat,
    status,
    task,
    statusSince: now,
    x,
    y,
    tokens: 4200 + i * 1739,
    executions: 12 + i * 7,
    completed: 11 + i * 6,
    eventSequence: 0,
    logs: [
      {
        id: `init-${i}`,
        agentId: `agent-${name.toLowerCase()}`,
        status,
        message: task,
        time: now - i * 18000,
      },
    ],
  }));
}
export const tasks: Record<HabitatId, string[]> = {
  safari: [
    "Scanning 120 creator profiles",
    "Checking audience engagement",
    "Scoring brand-fit signals",
    "Preparing an outreach shortlist",
  ],
  den: [
    "Drafting your next campaign",
    "Polishing the final headline",
    "Turning a brief into a story",
    "Creating 3 social variations",
  ],
  aquarium: [
    "Fetching fresh campaign metrics",
    "Looking for patterns in the data",
    "Building the weekly report",
    "Calculating conversion rates",
  ],
  aviary: [
    "Reading a new support request",
    "Searching the knowledge base",
    "Drafting a helpful reply",
    "Routing a ticket to the right team",
  ],
};
export function makeEvent(
  agent: Agent,
  random = Math.random,
  forced?: Status,
): ZooEvent {
  const status: Status =
    forced ??
    (agent.status === "working"
      ? random() < 0.88
        ? "success"
        : "error"
      : agent.status === "success"
        ? "idle"
        : "working");
  const messages = tasks[agent.habitat];
  return {
    agent_id: agent.id,
    status,
    log_message:
      status === "working"
        ? messages[Math.floor(random() * messages.length) % messages.length]
        : status === "success"
          ? "Task complete. Another little win!"
          : status === "error"
            ? "Tool timed out. Ready to retry."
            : "Taking a breather. Ready when you are.",
  };
}
export function parseEvent(value: unknown): ZooEvent | null {
  if (!value || typeof value !== "object") return null;
  const event = value as Record<string, unknown>;
  if (
    typeof event.agent_id !== "string" ||
    !statuses.includes(event.status as Status) ||
    typeof event.log_message !== "string" ||
    !event.log_message.trim() ||
    event.log_message.length > 500
  )
    return null;
  return {
    agent_id: event.agent_id,
    status: event.status as Status,
    log_message: event.log_message,
  };
}
export function applyEvent(
  agents: Agent[],
  event: ZooEvent,
  now = Date.now(),
): Agent[] {
  return agents.map((agent) =>
    agent.id !== event.agent_id
      ? agent
      : {
          ...agent,
          status: event.status,
          task: event.log_message,
          statusSince: agent.status === event.status ? agent.statusSince : now,
          tokens:
            agent.tokens +
            (event.status === "working"
              ? 128
              : event.status === "success"
                ? 420
                : 0),
          executions: agent.executions + (event.status === "working" ? 1 : 0),
          completed: agent.completed + (event.status === "success" ? 1 : 0),
          eventSequence: agent.eventSequence + 1,
          logs: [
            {
              id: `${agent.id}-event-${agent.eventSequence + 1}`,
              agentId: agent.id,
              status: event.status,
              message: event.log_message,
              time: now,
            },
            ...agent.logs,
          ].slice(0, 100),
        },
  );
}
export function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}
export function elapsed(time: number, now: number) {
  const secs = Math.max(0, Math.floor((now - time) / 1000));
  return secs < 5
    ? "just now"
    : secs < 60
      ? `${secs}s ago`
      : `${Math.floor(secs / 60)}m ago`;
}
