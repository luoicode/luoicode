export const statuses = ["working", "idle", "error", "success"] as const;
export type Status = (typeof statuses)[number];
export type Species = "fox" | "bear" | "monkey" | "penguin" | "owl" | "rabbit";
export const speciesLabel: Record<Species, string> = {
  fox: "cáo", bear: "gấu", monkey: "khỉ", penguin: "chim cánh cụt", owl: "cú mèo", rabbit: "thỏ",
};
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
    name: "Khu săn KOC",
    short: "Săn KOC",
    color: "#d6a259",
    icon: "01",
    x: 60,
    y: 70,
    w: 450,
    h: 248,
    description: "Tìm nhà sáng tạo phù hợp cho chiến dịch tiếp theo.",
  },
  {
    id: "den",
    name: "Xưởng nội dung",
    short: "Nội dung",
    color: "#a591c8",
    icon: "02",
    x: 560,
    y: 70,
    w: 450,
    h: 248,
    description: "Biến ý tưởng thành những câu chuyện cuốn hút.",
  },
  {
    id: "aquarium",
    name: "Thủy cung dữ liệu",
    short: "Dữ liệu",
    color: "#74b4c5",
    icon: "03",
    x: 60,
    y: 376,
    w: 450,
    h: 248,
    description: "Khám phá dữ liệu, tìm ra điều đáng chú ý.",
  },
  {
    id: "aviary",
    name: "Vườn chim hỗ trợ",
    short: "Hỗ trợ",
    color: "#8eae73",
    icon: "04",
    x: 560,
    y: 376,
    w: 450,
    h: 248,
    description: "Đội hỗ trợ thân thiện, luôn sẵn sàng giúp bạn.",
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
    "Tìm nhà sáng tạo",
    "fox",
    "safari",
    "working",
    "Đang tìm nhà sáng tạo phù hợp…",
    210,
    198,
  ],
  [
    "Milo",
    "Bổ sung hồ sơ",
    "monkey",
    "safari",
    "working",
    "Đang bổ sung 24 hồ sơ nhà sáng tạo",
    355,
    240,
  ],
  [
    "Maple",
    "Kết nối đối tác",
    "bear",
    "safari",
    "idle",
    "Sẵn sàng cho nhiệm vụ tiếp theo",
    415,
    161,
  ],
  [
    "Cleo",
    "Viết nội dung",
    "fox",
    "den",
    "working",
    "Đang viết nội dung thật cuốn hút…",
    691,
    200,
  ],
  [
    "Bramble",
    "Định hướng sáng tạo",
    "bear",
    "den",
    "success",
    "Đã hoàn thành đề bài chiến dịch!",
    857,
    244,
  ],
  [
    "Coco",
    "Nội dung mạng xã hội",
    "monkey",
    "den",
    "idle",
    "Đang ấp ủ ý tưởng mới",
    932,
    159,
  ],
  [
    "Pip",
    "Phân tích dữ liệu",
    "penguin",
    "aquarium",
    "working",
    "Đang phân tích số liệu tuần này",
    203,
    518,
  ],
  [
    "Pebble",
    "Lập báo cáo",
    "penguin",
    "aquarium",
    "idle",
    "Đang nghỉ ngơi sau giờ làm",
    390,
    538,
  ],
  [
    "Otto",
    "Xử lý dữ liệu",
    "bear",
    "aquarium",
    "error",
    "API đã hết lượt truy cập. Cần thử lại.",
    420,
    453,
  ],
  [
    "Olive",
    "Chăm sóc khách hàng",
    "owl",
    "aviary",
    "working",
    "Đang giải đáp thắc mắc của khách hàng",
    706,
    504,
  ],
  [
    "Juniper",
    "Quản lý tri thức",
    "rabbit",
    "aviary",
    "idle",
    "Đã xử lý xong, đang chờ việc mới.",
    868,
    551,
  ],
  [
    "Wren",
    "Phân loại yêu cầu",
    "owl",
    "aviary",
    "working",
    "Đang phân loại yêu cầu hỗ trợ mới",
    938,
    461,
  ],
];
export const statusLabel: Record<Status, string> = {
  working: "Đang làm việc",
  idle: "Đang nghỉ",
  error: "Cần hỗ trợ",
  success: "Hoàn thành",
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
    "Đang xem 120 hồ sơ nhà sáng tạo",
    "Đang kiểm tra tương tác khán giả",
    "Đang chấm điểm phù hợp thương hiệu",
    "Đang lập danh sách đối tác tiềm năng",
  ],
  den: [
    "Đang phác thảo chiến dịch tiếp theo",
    "Đang trau chuốt tiêu đề",
    "Đang biến đề bài thành câu chuyện",
    "Đang tạo 3 phiên bản bài đăng",
  ],
  aquarium: [
    "Đang lấy số liệu chiến dịch mới",
    "Đang tìm xu hướng trong dữ liệu",
    "Đang lập báo cáo hằng tuần",
    "Đang tính tỷ lệ chuyển đổi",
  ],
  aviary: [
    "Đang đọc yêu cầu hỗ trợ mới",
    "Đang tìm trong kho tri thức",
    "Đang soạn câu trả lời",
    "Đang chuyển yêu cầu tới đúng nhóm",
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
          ? "Nhiệm vụ hoàn tất. Thêm một thành công!"
          : status === "error"
            ? "Công cụ hết thời gian chờ. Có thể thử lại."
            : "Đang nghỉ ngơi. Sẵn sàng khi bạn cần.",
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
export function matchesSearch(text: string, query: string) {
  const normalize = (value: string) => value.normalize("NFC").toLocaleLowerCase("vi");
  return normalize(text).includes(normalize(query.trim()));
}
export function matchesAgentSearch(agent: Agent, query: string) {
  return matchesSearch(
    `${agent.name} ${agent.role} ${agent.status} ${statusLabel[agent.status]} ${speciesLabel[agent.species]}`,
    query,
  );
}
export function elapsed(time: number, now: number) {
  const secs = Math.max(0, Math.floor((now - time) / 1000));
  return secs < 5
    ? "vừa xong"
    : secs < 60
      ? `${secs} giây trước`
      : `${Math.floor(secs / 60)} phút trước`;
}
