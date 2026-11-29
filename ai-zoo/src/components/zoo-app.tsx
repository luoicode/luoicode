"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Code2,
  Copy,
  ExternalLink,
  FlaskConical,
  Focus,
  Footprints,
  LayoutGrid,
  Leaf,
  LoaderCircle,
  Maximize,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Settings2,
  Sparkles,
  Sprout,
  Trees,
  Unplug,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import {
  applyEvent,
  compact,
  elapsed,
  habitats,
  initialAgents,
  matchesAgentSearch,
  matchesSearch,
  makeEvent,
  parseEvent,
  statuses,
  statusLabel,
  speciesLabel,
  type Agent,
  type HabitatId,
  type Log,
  type Status,
  type ZooEvent,
} from "@/lib/zoo";
import PixelAvatar from "./pixel-avatar";
import ZooCanvas from "./zoo-canvas";
import { createSimulation } from "@/lib/simulation";
import { changeMapZoom } from "@/lib/map-camera";
import { TutorialWelcome, TutorialComplete, TutorialMission } from "./zoo-tutorial";

type View = "map" | "agents" | "activity";
function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`status-pill status-${status}`}>
      <i />
      {statusLabel[status]}
    </span>
  );
}
function Modal({
  children,
  onClose,
  drawer = false,
  label,
}: {
  children: ReactNode;
  onClose: () => void;
  drawer?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={drawer ? "agent-drawer" : "modal"}
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            onClose();
        }
      }}
    >
      {children}
    </dialog>
  );
}
function LogRow({
  log,
  agent,
  now,
  full = false,
  onClick,
}: {
  log: Log;
  agent: Agent;
  now: number;
  full?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      className={`log-row ${full ? "full-log" : ""}`}
      onClick={onClick}
      aria-label={`Xem ${agent.name}: ${log.message}`}
    >
      <span className={`feed-avatar habitat-${agent.habitat}`}>
        <PixelAvatar species={agent.species} size={31} />
        <i className={`dot-${log.status}`} />
      </span>
      <span className="log-content">
        <span className="log-meta">
          <strong>{agent.name}</strong>
          <time dateTime={new Date(log.time).toISOString()}>
            {elapsed(log.time, now)}
          </time>
        </span>
        <span className="log-message">{log.message}</span>
        {full && (
          <span className="log-habitat">
            {habitats.find((h) => h.id === agent.habitat)?.name} ·{" "}
            {statusLabel[log.status]}
          </span>
        )}
      </span>
    </button>
  );
}

export default function ZooApp() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(true),
    [speed, setSpeed] = useState(1);
  const [view, setView] = useState<View>("map"),
    [filter, setFilter] = useState<HabitatId | "all">("all");
  const [zoom, setZoom] = useState(1),
    [resetKey, setResetKey] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null),
    [drawerTab, setDrawerTab] = useState("overview");
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const selectedLogRef = useRef<HTMLDivElement>(null);
  const [panelTab, setPanelTab] = useState("activity"),
    [search, setSearch] = useState("");
  const [showEvents, setShowEvents] = useState(false),
    [eventTarget, setEventTarget] = useState("random");
  const [settings, setSettings] = useState(false),
    [guide, setGuide] = useState(false),
    [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<0 | 1 | 2 | 3 | 4 | null>(null);
  const tutorialPlayback = useRef(true);
  const tutorialTarget = useRef("agent-scout");
  const pageTitle = useRef<HTMLHeadingElement>(null);
  const [source, setSource] = useState<"simulation" | "websocket">(
      "simulation",
    ),
    [endpoint, setEndpoint] = useState("");
  const [connection, setConnection] = useState<
    "disconnected" | "connecting" | "connected" | "error"
  >("disconnected");
  const [connectionNote, setConnectionNote] = useState("");
  const socket = useRef<WebSocket | null>(null),
    agentsRef = useRef(agents),
    sourceRef = useRef(source);
  const simulation = useRef<ReturnType<typeof createSimulation> | null>(null);
  if (!simulation.current) simulation.current = createSimulation();
  agentsRef.current = agents;
  sourceRef.current = source;
  useEffect(() => {
    try {
      if (localStorage.getItem("ai-zoo-tutorial-v1") === "done") return;
    } catch { /* Private browsers may not allow persistent storage. */ }
    setTutorialStep(0);
    setPlaying(false);
  }, []);
  function finishTutorial() {
    try { localStorage.setItem("ai-zoo-tutorial-v1", "done"); } catch { /* The tour remains usable without storage. */ }
    setTutorialStep(null);
    setPlaying(tutorialPlayback.current);
  }
  function openTutorial() {
    tutorialPlayback.current = playing;
    setPlaying(false);
    setGuide(false);
    setSettings(false);
    setSelectedId(null);
    setShowEvents(false);
    setTutorialStep(0);
  }
  function chooseHabitat(habitat: HabitatId | "all") {
    setFilter(habitat);
    setZoom(1);
    setEventTarget("random");
    if (habitat !== "all") setTutorialStep((step) => step === 1 ? 2 : step);
  }
  useEffect(() => {
    const time = Date.now();
    setAgents(initialAgents(time));
    setNow(time);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(timer);
      socket.current?.close();
    };
  }, []);
  const dispatch = useCallback((event: ZooEvent) => {
    setAgents((prev) => applyEvent(prev, event));
  }, []);
  useEffect(() => {
    if (!playing || source !== "simulation") return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const time = performance.now();
      // Do not replay a burst of missed events after a background-tab sleep.
      const delta = Math.min(1000, time - previous) * speed;
      previous = time;
      const list = agentsRef.current;
      if (!list.length) return;
      const events = simulation.current!(list, delta);
      if (events.length) {
        const now = Date.now();
        setAgents((prev) => events.reduce((next, event) => applyEvent(next, event, now), prev));
      }
    }, 500);
    return () => clearInterval(timer);
  }, [playing, speed, source]);
  const selected = agents.find((a) => a.id === selectedId);
  const filtered = agents.filter(
    (a) =>
      (filter === "all" || a.habitat === filter) &&
      matchesAgentSearch(a, search),
  );
  const roster =
    view === "agents"
      ? filtered
      : agents.filter((a) => filter === "all" || a.habitat === filter);
  function navigate(next: View) {
    setView(next);
    setSearch("");
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      pageTitle.current?.focus({ preventScroll: true }),
    );
  }
  const logs = useMemo(
    () =>
      agents
        .flatMap((a) => a.logs.map((log) => ({ log, agent: a })))
        .filter(({ agent }) => filter === "all" || agent.habitat === filter)
        .sort((a, b) => b.log.time - a.log.time),
    [agents, filter],
  );
  const journalLogs = logs.filter(({ agent, log }) =>
    matchesSearch(`${agent.name} ${log.message}`, search),
  );
  useEffect(() => {
    if (drawerTab === "activity" && selectedLog) {
      selectedLogRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [drawerTab, selectedLog, selectedId]);
  const working = agents.filter((a) => a.status === "working").length,
    errors = agents.filter((a) => a.status === "error").length;
  const completed = agents.reduce((n, a) => n + a.completed, 0),
    tokens = agents.reduce((n, a) => n + a.tokens, 0);
  const selectAgent = (id: string, log?: Log) => {
    setCopied(false);
    setCopyError(false);
    setSelectedLog(log ?? null);
    setDrawerTab(log ? "activity" : "overview");
    setSelectedId(id);
    tutorialTarget.current = id;
    setTutorialStep((step) => step === 2 ? 3 : step);
  };
  const changeZoom = useCallback(
    (delta: number) => setZoom((z) => changeMapZoom(z, delta)),
    [],
  );
  function trigger(status: Status, id = eventTarget) {
    const pool = agentsRef.current.filter(
      (a) => filter === "all" || a.habitat === filter,
    );
    const agent =
      id === "random"
        ? pool[Math.floor(Math.random() * pool.length)]
        : agentsRef.current.find((a) => a.id === id);
    if (agent) {
      dispatch(makeEvent(agent, Math.random, status));
      if (tutorialStep === 3) {
        setSelectedId(null);
        setTutorialStep(4);
      }
    }
    setShowEvents(false);
  }
  function disconnect() {
    const old = socket.current;
    socket.current = null;
    old?.close();
    setSource("simulation");
    setConnection("disconnected");
    setConnectionNote("");
    setPlaying(true);
  }
  function connect() {
    let url: URL;
    try {
      url = new URL(endpoint);
      if (!["ws:", "wss:"].includes(url.protocol)) throw new Error();
      if (location.protocol === "https:" && url.protocol !== "wss:") {
        setConnectionNote("Trang HTTPS này cần địa chỉ bảo mật wss://.");
        return;
      }
    } catch {
      setConnectionNote("Nhập địa chỉ ws:// hoặc wss:// hợp lệ.");
      return;
    }
    socket.current?.close();
    setSource("websocket");
    setConnection("connecting");
    setConnectionNote("Đang kết nối luồng sự kiện…");
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      setConnection("error");
      setConnectionNote(
        "Không mở được kết nối. Kiểm tra địa chỉ rồi thử lại.",
      );
      return;
    }
    socket.current = ws;
    ws.onopen = () => {
      if (socket.current !== ws) return;
      setConnection("connected");
      setConnectionNote("Đã kết nối. Đang chờ sự kiện của trợ lý.");
    };
    ws.onmessage = (e) => {
      if (socket.current !== ws) return;
      try {
        const event = parseEvent(JSON.parse(e.data));
        if (!event || !agentsRef.current.some((a) => a.id === event.agent_id)) {
          setConnectionNote("Đã bỏ qua sự kiện không hợp lệ hoặc agent_id không tồn tại.");
          return;
        }
        dispatch(event);
        setConnectionNote(`Cập nhật mới: ${event.agent_id}`);
      } catch {
        setConnectionNote(
          "Đã bỏ qua tin nhắn không đúng định dạng JSON sự kiện.",
        );
      }
    };
    ws.onerror = () => {
      if (socket.current !== ws) return;
      setConnection("error");
      setConnectionNote(
        "Kết nối thất bại. Kiểm tra máy chủ hoặc quay lại mô phỏng.",
      );
    };
    ws.onclose = () => {
      if (socket.current !== ws) return;
      setConnection((c) => (c === "error" ? "error" : "disconnected"));
      setConnectionNote(
        "Luồng đã ngắt. Kết nối lại hoặc quay về mô phỏng.",
      );
    };
  }
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowEvents(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <div className={`app-shell ${tutorialStep !== null ? "tutorial-active" : ""}`}>
      <aside className="sidebar" aria-label="Điều hướng chính">
        <a
          href="#"
          aria-label="Trang chủ AI Zoo"
          className="brand-mark"
          onClick={(e) => {
            e.preventDefault();
            navigate("map");
          }}
        >
          <img src="/icon.svg" alt="" width="40" height="40" />
        </a>
        <span className="sidebar-rule" />
        <nav>
          {(
            [
              { id: "map", label: "Bản đồ", icon: Trees },
              { id: "agents", label: "Thành viên", icon: Users },
              { id: "activity", label: "Hoạt động", icon: Activity },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              title={item.label}
              aria-label={item.label}
              aria-current={view === item.id ? "page" : undefined}
              className={`nav-button ${view === item.id ? "active" : ""}`}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={21} />
              <span>{item.label}</span>
              {item.id === "activity" && errors > 0 && (
                <i className="nav-notification" />
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className="nav-button"
            title="Hướng dẫn"
            aria-label="Hướng dẫn"
            onClick={() => setGuide(true)}
          >
            <CircleHelp size={21} />
            <span>Hướng dẫn</span>
          </button>
          <button
            className="nav-button"
            title="Kết nối và cài đặt"
            aria-label="Kết nối và cài đặt"
            onClick={() => setSettings(true)}
          >
            <Settings2 size={21} />
            <span>Cài đặt</span>
          </button>
          <button
            className="user-avatar"
            aria-label="Cài đặt không gian"
            onClick={() => setSettings(true)}
          >
            H<span />
          </button>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="wordmark">
            AI ZOO<span className="wordmark-tag">vườn thú của biệt đội AI</span>
          </div>
          <div className="topbar-right">
            <button
              className="workspace-label"
              aria-label="Không gian của Huy — Cài đặt không gian"
              onClick={() => setSettings(true)}
            >
              <span className="workspace-icon">
                <Sprout size={15} />
              </span>{" "}
              Không gian của Huy <ChevronDown size={13} />
            </button>
            <span className="topbar-divider" />
            <a
              href="https://app.devin.ai/sessions/cb5ce957d35d4e58a00f99ce2658a25f"
              target="_blank"
              rel="noreferrer"
              className="updates-link"
            >
              Góp ý <ArrowUpRight size={14} />
            </a>
            <span className="small-avatar" aria-hidden="true">H</span>
          </div>
        </header>

        <main>
          <section className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> BIỆT ĐỘI AI, MỖI BẠN MỘT TÀI NĂNG
              </div>
              <h1 ref={pageTitle} tabIndex={-1}>
                {view === "map"
                  ? "Thế giới nhỏ. Ý tưởng lớn."
                  : view === "agents"
                    ? "Gặp gỡ biệt đội tí hon."
                    : "Mỗi bước tiến, ngay tại đây."}
              </h1>
              <p>
                {view === "map"
                  ? "12 người bạn pixel, 4 khu làm việc. Cùng khám phá biệt đội AI của bạn."
                  : view === "agents"
                    ? "Mỗi bạn một tính cách, một tài năng. Luôn có điều mới đang diễn ra."
                    : "Theo dõi công việc, ăn mừng thành quả và giúp những bạn đang gặp khó."}
              </p>
              {view === "map" && (
                <div className="visitor-intro">
                  <span className="demo-explanation">
                    <FlaskConical size={13} />
                    {source === "simulation"
                      ? "Bản chơi thử · Nhiệm vụ và số liệu đều mô phỏng, không chạy AI thật."
                      : "Chế độ nhận sự kiện · Các con vật phản ánh dữ liệu từ luồng kết nối, không chạy AI tại đây."}
                  </span>
                  <div className="visitor-actions">
                    <button
                      className="button secondary"
                      onClick={() => navigate("agents")}
                    >
                      <Users size={14} /> Gặp gỡ thành viên <ArrowRight size={13} />
                    </button>
                    <button
                      className="visitor-guide"
                      onClick={openTutorial}
                    >
                      <CircleHelp size={14} /> Bắt đầu thế nào?
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="heading-actions">
              <button
                className={`simulation-toggle ${(playing && source === "simulation") || connection === "connected" ? "running" : ""}`}
                onClick={() =>
                  source === "simulation"
                    ? setPlaying((p) => !p)
                    : setSettings(true)
                }
                aria-label={
                  source === "simulation"
                    ? playing
                      ? "Tạm dừng mô phỏng"
                      : "Tiếp tục mô phỏng"
                    : "Xem kết nối sự kiện"
                }
              >
                {source === "websocket" ? (
                  <Wifi size={14} />
                ) : playing ? (
                  <span className="live-dot" />
                ) : (
                  <Pause size={13} />
                )}
                <span>
                  {source === "websocket"
                    ? connection === "connected"
                      ? "Luồng trực tiếp"
                      : "Luồng đã ngắt"
                    : playing
                      ? "Mô phỏng đang chạy"
                      : "Đã dừng mô phỏng"}
                </span>
                {source === "simulation" &&
                  (playing ? <Pause size={12} /> : <Play size={12} />)}
              </button>
              <div className="event-anchor">
                <button
                  className="button primary"
                  onClick={() => setShowEvents((v) => !v)}
                  aria-expanded={showEvents}
                >
                  <FlaskConical size={15} />
                  Tạo sự kiện
                  <ChevronDown size={13} />
                </button>
                {showEvents && (
                  <>
                    <button
                      className="popover-dismiss"
                      aria-label="Đóng bảng sự kiện"
                      onClick={() => setShowEvents(false)}
                    />
                    <div className="event-popover">
                      <div className="popover-title">
                        Thêm một chút bất ngờ <Sparkles size={15} />
                      </div>
                      <p>Gửi một sự kiện mô phỏng cho thành viên.</p>
                      <label htmlFor="event-agent">Thành viên</label>
                      <select
                        id="event-agent"
                        value={eventTarget}
                        onChange={(e) => setEventTarget(e.target.value)}
                      >
                        <option value="random">
                          {filter === "all"
                            ? "Ngẫu nhiên trong toàn vườn thú"
                            : `Ngẫu nhiên trong ${habitats.find((h) => h.id === filter)?.short}`}
                        </option>
                        {agents
                          .filter(
                            (a) => filter === "all" || a.habitat === filter,
                          )
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} · {a.role}
                            </option>
                          ))}
                      </select>
                      <div className="event-options">
                        {statuses.map((s) => (
                          <button key={s} onClick={() => trigger(s)}>
                            <span className={`status-dot dot-${s}`} />
                            {statusLabel[s]}
                            <ArrowRight size={13} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          <section className="metrics" aria-label="Thống kê vườn thú">
            <div className="metric">
              <div className="metric-icon mint">
                <Footprints size={19} />
              </div>
              <div className="metric-info">
                <span>Tổng thành viên</span>
                <strong>
                  {agents.length || 12}
                  <small>trong 4 khu làm việc</small>
                </strong>
              </div>
              <div className="metric-sprig">
                <Leaf size={25} />
              </div>
            </div>
            <div className="metric">
              <div className="metric-icon lime">
                <Zap size={19} />
              </div>
              <div className="metric-info">
                <span>Đang làm việc</span>
                <strong>
                  {working}
                  <small>
                    <i className="status-dot dot-working" /> đang thực hiện nhiệm vụ
                  </small>
                </strong>
              </div>
              <div className="mini-bars">
                {[13, 22, 17, 30, 24, 34, 26].map((h, i) => (
                  <i key={i} style={{ height: h, opacity: 0.35 + i * 0.09 }} />
                ))}
              </div>
            </div>
            <div className="metric">
              <div className="metric-icon peach">
                <CheckCheck size={20} />
              </div>
              <div className="metric-info">
                <span>Nhiệm vụ hoàn tất</span>
                <strong>
                  {completed}
                  <small>thành quả đang tăng dần</small>
                </strong>
              </div>
              <ArrowUpRight size={22} className="metric-arrow" />
            </div>
            <button
              className={`metric metric-button ${errors ? "has-errors" : ""}`}
              onClick={() => {
                const error = agents.find((a) => a.status === "error");
                if (error) selectAgent(error.id);
                else navigate("agents");
              }}
            >
              <div className="metric-icon lavender">
                <AudioLines size={20} />
              </div>
              <div className="metric-info">
                <span>Cần bạn giúp</span>
                <strong>
                  {errors}
                  <small>
                    {errors
                      ? "bạn đang cần hỗ trợ"
                      : "mọi người đều ổn"}
                  </small>
                </strong>
              </div>
              <ChevronRight size={17} className="metric-arrow" />
            </button>
          </section>

          <section
            className={`habitat-discovery ${tutorialStep === 1 ? "tutorial-highlight" : ""}`}
            aria-labelledby="habitat-discovery-heading"
          >
            <div className="habitat-discovery-heading">
              <h2 id="habitat-discovery-heading">Chọn khu làm việc</h2>
              <span>Chọn một khu, rồi bấm vào con vật để làm quen.</span>
            </div>
            <div className="habitat-summary">
              {habitats.map((h) => {
                const list = agents.filter((a) => a.habitat === h.id);
                return (
                  <button
                    key={h.id}
                    aria-pressed={filter === h.id}
                    className={`habitat-summary-card ${filter === h.id ? "is-selected" : ""}`}
                    onClick={() => chooseHabitat(filter === h.id ? "all" : h.id)}
                  >
                    <span className={`habitat-mini habitat-${h.id}`}>
                      <PixelAvatar
                        species={list[0]?.species ?? "fox"}
                        size={36}
                      />
                    </span>
                    <span className="habitat-summary-text">
                      <strong>{h.name}</strong>
                      <small>
                        {list.map((a) => a.name).join(" · ") || "Đang thức dậy…"}
                      </small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                );
              })}
            </div>
          </section>

          <div
            className={`workspace-grid ${view !== "map" ? "alternate-view" : ""}`}
          >
            <section className={`zoo-panel ${tutorialStep === 2 ? "tutorial-highlight" : ""}`}>
              <div className="panel-heading">
                <div className="panel-title">
                  <span className="panel-icon">
                    <LayoutGrid size={17} />
                  </span>
                  <h2>
                    {view === "map"
                      ? "Bản đồ vườn thú"
                      : view === "agents"
                        ? "Các thành viên"
                        : "Nhật ký hoạt động"}
                  </h2>
                  <span className="soft-badge">
                    {view === "agents"
                      ? `${filtered.length} ${filtered.length === 1 ? "thành viên" : "thành viên"}`
                      : filter === "all"
                        ? "4 khu làm việc"
                        : habitats.find((h) => h.id === filter)?.short}
                  </span>
                </div>
                <div className="map-heading-right">
                  <span
                    className={`connection-indicator ${source === "websocket" && connection !== "connected" ? "offline" : ""}`}
                  >
                    <i />
                    {source === "simulation"
                      ? "THẾ GIỚI MÔ PHỎNG"
                      : connection === "connected"
                        ? "ĐÃ KẾT NỐI"
                        : "NGOẠI TUYẾN"}
                  </span>
                  <button
                    className="icon-button"
                    aria-label="Hướng dẫn bản đồ"
                    title="Hướng dẫn bản đồ"
                    onClick={() => setGuide(true)}
                  >
                    <Maximize size={15} />
                  </button>
                </div>
              </div>
              <div className="map-toolbar">
                <div
                  className="habitat-tabs"
                  role="group"
                  aria-label="Lọc theo khu làm việc"
                >
                  <button
                    className={filter === "all" ? "selected" : ""}
                    onClick={() => chooseHabitat("all")}
                  >
                    <Trees size={14} />
                    Tất cả khu
                  </button>
                  {habitats.map((h) => (
                    <button
                      key={h.id}
                      className={filter === h.id ? "selected" : ""}
                      onClick={() => chooseHabitat(h.id)}
                    >
                      <i style={{ background: h.color }} />
                      {h.short}
                    </button>
                  ))}
                </div>
                {view === "map" ? (
                  <div className="zoom-controls">
                    <button
                      onClick={() => changeZoom(-0.1)}
                      disabled={zoom <= 0.6}
                      aria-label="Thu nhỏ"
                    >
                      <Minus size={14} />
                    </button>
                    <span>{Math.round(zoom * 100)}%</span>
                    <button
                      onClick={() => changeZoom(0.1)}
                      disabled={zoom >= 2.5}
                      aria-label="Phóng to"
                    >
                      <Plus size={14} />
                    </button>
                    <span className="zoom-separator" />
                    <button
                      aria-label="Đặt lại bản đồ"
                      title="Đặt lại bản đồ"
                      onClick={() => {
                        setZoom(1);
                        setResetKey((k) => k + 1);
                      }}
                    >
                      <Focus size={15} />
                    </button>
                  </div>
                ) : (
                  <label className="search-field">
                    <Search size={14} />
                    <input
                      aria-label={view === "activity" ? "Tìm trong nhật ký" : "Tìm thành viên"}
                      placeholder={view === "activity" ? "Tìm tên hoặc nội dung…" : "Tìm thành viên…"}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                )}
              </div>
              {view === "map" ? (
                <ZooCanvas
                  agents={agents}
                  filter={filter}
                  zoom={zoom}
                  resetKey={resetKey}
                  selectedId={selectedId ?? undefined}
                  onSelect={selectAgent}
                  onZoom={changeZoom}
                />
              ) : view === "agents" ? (
                <div className="residents-grid">
                  {filtered.map((a) => (
                    <button
                      key={a.id}
                      className={`resident-card habitat-${a.habitat}`}
                      onClick={() => selectAgent(a.id)}
                    >
                      <div className="resident-top">
                        <span className="resident-avatar">
                          <PixelAvatar species={a.species} size={68} />
                        </span>
                        <ArrowUpRight size={17} />
                      </div>
                      <div className="resident-name">
                        {a.name}
                        <StatusPill status={a.status} />
                      </div>
                      <span className="resident-role">{a.role}</span>
                      <p>{a.task}</p>
                      <div className="resident-footer">
                        <span>{compact(a.tokens)} tokens</span>
                        <span>
                          {a.completed} nhiệm vụ <ChevronRight size={12} />
                        </span>
                      </div>
                    </button>
                  ))}
                  {!filtered.length && (
                    <div className="empty-state">
                      <Search size={25} />
                      <h3>Không tìm thấy thành viên</h3>
                      <p>Thử tên khác hoặc chọn khu làm việc khác.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="journal">
                  {journalLogs.map(({ agent, log }) => (
                    <LogRow
                      key={log.id}
                      log={log}
                      agent={agent}
                      now={now}
                      full
                      onClick={() => selectAgent(agent.id, log)}
                    />
                  ))}
                  {!journalLogs.length && (
                    <div className="empty-state" role="status">
                      <Search size={25} />
                      <h3>
                        {search ? "Không có hoạt động phù hợp" : "Chưa có hoạt động"}
                      </h3>
                      <p>
                        {search
                          ? "Thử tên hoặc nội dung khác, hoặc xóa từ khóa tìm kiếm."
                          : "Sự kiện mới của khu này sẽ xuất hiện ở đây."}
                      </p>
                      {search && (
                        <button
                          className="button secondary"
                          onClick={() => setSearch("")}
                        >
                          Xóa tìm kiếm <X size={13} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
              <div className="map-footer">
                <div className="map-legend">
                  {statuses.map((s) => (
                    <span key={s}>
                      <i className={`status-dot dot-${s}`} />
                      {statusLabel[s]}
                    </span>
                  ))}
                </div>
                <span className="map-hint">
                  {view === "map"
                    ? "Kéo để khám phá · Ctrl/⌘ + cuộn để thu phóng"
                    : "Chọn thành viên để xem chi tiết"}
                </span>
              </div>
            </section>

            <aside className="activity-panel">
              <div className="activity-heading">
                <h2>Chuyện trong vườn</h2>
                <span className="broadcast-icon">
                  <Radio size={17} />
                </span>
              </div>
              <div
                className="activity-tabs"
                role="tablist"
                aria-label="Bảng tin vườn thú"
              >
                <button
                  role="tab"
                  aria-selected={panelTab === "activity"}
                  className={panelTab === "activity" ? "active" : ""}
                  onClick={() => setPanelTab("activity")}
                >
                  Hoạt động mới <span className="live-dot" />
                </button>
                <button
                  role="tab"
                  aria-selected={panelTab === "agents"}
                  className={panelTab === "agents" ? "active" : ""}
                  onClick={() => setPanelTab("agents")}
                >
                  Thành viên{" "}
                  <span>{roster.length}</span>
                </button>
              </div>
              <div
                className="activity-list"
                role="tabpanel"
                aria-label={
                  panelTab === "activity" ? "Hoạt động mới" : "Thành viên"
                }
              >
                {panelTab === "activity" ? (
                  <>
                    {logs.slice(0, 20).map(({ log, agent }) => (
                      <LogRow
                        key={log.id}
                        log={log}
                        agent={agent}
                        now={now}
                        onClick={() => selectAgent(agent.id, log)}
                      />
                    ))}
                  </>
                ) : (
                  <>
                    {roster.map((a) => (
                      <button
                        key={a.id}
                        className="roster-row"
                        onClick={() => selectAgent(a.id)}
                      >
                        <span className={`feed-avatar habitat-${a.habitat}`}>
                          <PixelAvatar species={a.species} size={33} />
                        </span>
                        <span>
                          <strong>{a.name}</strong>
                          <small>{a.role}</small>
                        </span>
                        <i className={`status-dot dot-${a.status}`} />
                        <ChevronRight size={13} />
                      </button>
                    ))}
                    {agents.length > 0 && !roster.length && (
                      <p className="roster-empty">
                        Không có thành viên phù hợp. Thử tên hoặc khu khác.
                      </p>
                    )}
                  </>
                )}
                {!agents.length && (
                  <div className="loading-state">
                    <LoaderCircle size={20} className="spin" /> Vườn thú đang thức dậy…
                  </div>
                )}
              </div>
              <div className="activity-bottom">
                <span>
                  <i className="status-dot dot-working" />
                  {source === "simulation"
                    ? "Luồng sự kiện mô phỏng"
                    : connection === "connected"
                      ? "WebSocket đã kết nối"
                      : "WebSocket đã ngắt"}
                </span>
                <button onClick={() => setSettings(true)}>
                  Thiết lập <ArrowUpRight size={12} />
                </button>
              </div>
            </aside>
          </div>

          <footer className="page-footer">
            <span>
              <Sprout size={13} /> Một góc làm việc vui hơn cho những điều ý nghĩa.
            </span>
            <span>
              Cùng làm việc, cùng khám phá{" "}
              <span className="footer-dot">·</span>
              <button onClick={() => setGuide(true)}>
                Hướng dẫn <ArrowUpRight size={11} />
              </button>
            </span>
          </footer>
        </main>
      </div>

      {selected && (
        <Modal
          drawer
          onClose={() => setSelectedId(null)}
          label={`Hồ sơ ${selected.name}`}
        >
          <div className="drawer-heading">
            <span>
              <span className="eyebrow">HỒ SƠ THÀNH VIÊN</span>
            </span>
            <button
              className="icon-button"
              aria-label="Đóng hồ sơ thành viên"
              onClick={() => setSelectedId(null)}
            >
              <X size={20} />
            </button>
          </div>
          <div className={`drawer-hero habitat-${selected.habitat}`}>
            <span className="hero-decoration">✦</span>
            <PixelAvatar species={selected.species} size={116} />
            <span className="hero-decoration second">✧</span>
            <span className="drawer-habitat">
              {habitats.find((h) => h.id === selected.habitat)?.name}
            </span>
          </div>
          <div className="drawer-profile">
            <div>
              <h2>
                {selected.name}
                <span>{speciesLabel[selected.species]}</span>
              </h2>
              <p>{selected.role}</p>
            </div>
            <StatusPill status={selected.status} />
          </div>
          <div
            className="drawer-tabs"
            role="tablist"
            aria-label="Các mục hồ sơ thành viên"
          >
            <button
              role="tab"
              aria-selected={drawerTab === "overview"}
              className={drawerTab === "overview" ? "active" : ""}
              onClick={() => setDrawerTab("overview")}
            >
              Tổng quan
            </button>
            <button
              role="tab"
              aria-selected={drawerTab === "activity"}
              className={drawerTab === "activity" ? "active" : ""}
              onClick={() => setDrawerTab("activity")}
            >
              Nhật ký hoạt động <span>{selected.logs.length}</span>
            </button>
          </div>
          <div className="drawer-body">
            {tutorialStep === 3 && <div className="tutorial-drawer-hint" role="status"><strong>Nhiệm vụ 3/3: Thử giao việc</strong><p>Xem nhiệm vụ và nhật ký bên dưới, rồi bấm <b>Chạy thử nhiệm vụ</b> (hoặc <b>Thử lại nhiệm vụ</b>) ở cuối hồ sơ để hoàn thành hướng dẫn.</p></div>}
            <div className="agent-identifier">
              <span>MÃ THÀNH VIÊN</span>
              <code>{selected.id}</code>
              {copyError && (
                <small role="status">
                  Không sao chép được. Chọn mã phía trên để sao chép thủ công.
                </small>
              )}
            </div>
            {drawerTab === "overview" ? (
              <>
                <div className="section-label">
                  <Activity size={14} /> NHIỆM VỤ HIỆN TẠI
                </div>
                <div className={`current-task task-${selected.status}`}>
                  <span className={`status-dot dot-${selected.status}`} />
                  <p>{selected.task}</p>
                </div>
                <div className="agent-stat-grid">
                  <div>
                    <span>Token đã dùng</span>
                    <strong>{selected.tokens.toLocaleString("vi-VN")}</strong>
                  </div>
                  <div>
                    <span>Lượt thực hiện</span>
                    <strong>{selected.executions}</strong>
                  </div>
                  <div>
                    <span>Hoàn tất</span>
                    <strong>{selected.completed}</strong>
                  </div>
                  <div>
                    <span>Nguồn sự kiện</span>
                    <strong className="stat-source">
                      {source === "simulation" ? "Mô phỏng" : "WebSocket"}
                    </strong>
                  </div>
                </div>
                <div className="section-label">
                  <Footprints size={14} /> HOẠT ĐỘNG GẦN ĐÂY
                </div>
                <div className="agent-timeline">
                  {selected.logs.slice(0, 5).map((log) => (
                    <div key={log.id}>
                      <i className={`status-dot dot-${log.status}`} />
                      <span>
                        <p>{log.message}</p>
                        <time>{elapsed(log.time, now)}</time>
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  className="text-button"
                  onClick={() => setDrawerTab("activity")}
                >
                  Xem toàn bộ nhật ký <ArrowRight size={14} />
                </button>
              </>
            ) : (
              <>
                <div className="log-explainer">
                  Có {selected.logs.length} sự kiện mới nhất của {selected.name}. Mỗi thành viên lưu tối đa 100 sự kiện trong phiên này.
                  {selectedLog && " Sự kiện được chọn được tô sáng bên dưới; nhãn hồ sơ thể hiện trạng thái hiện tại."}
                </div>
                <div className="agent-timeline full-timeline">
                  {(selectedLog &&
                  !selected.logs.some((log) => log.id === selectedLog.id)
                    ? [...selected.logs, selectedLog]
                    : selected.logs
                  ).map((log) => (
                    <div
                      key={log.id}
                      ref={
                        log.id === selectedLog?.id ? selectedLogRef : undefined
                      }
                      className={
                        log.id === selectedLog?.id ? "selected-log" : undefined
                      }
                    >
                      <i className={`status-dot dot-${log.status}`} />
                      <span>
                        {log.id === selectedLog?.id && (
                          <small className="selected-log-label">
                            Sự kiện đã chọn
                          </small>
                        )}
                        <strong>{statusLabel[log.status]}</strong>
                        <p>{log.message}</p>
                        <time>{new Date(log.time).toLocaleTimeString("vi-VN")}</time>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="drawer-bottom">
            <button
              className="button secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(selected.id);
                  setCopied(true);
                  setCopyError(false);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  setCopied(false);
                  setCopyError(true);
                }
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
              {copied ? "Đã sao chép!" : "Sao chép mã"}
            </button>
            <button
              className="button primary"
              onClick={() => trigger("working", selected.id)}
            >
              <Play size={14} />
              {selected.status === "error" ? "Thử lại nhiệm vụ" : "Chạy thử nhiệm vụ"}
            </button>
          </div>
        </Modal>
      )}

      {settings && (
        <Modal
          onClose={() => setSettings(false)}
          label="Kết nối và cài đặt"
        >
          <div className="modal-heading">
            <div className="modal-icon">
              <Unplug size={23} />
            </div>
            <button
              className="icon-button"
              aria-label="Đóng cài đặt"
              onClick={() => setSettings(false)}
            >
              <X size={20} />
            </button>
          </div>
          <h2>Thiết lập góc làm việc.</h2>
          <p className="modal-intro">
            Bắt đầu bằng các thành viên mô phỏng hoặc kết nối luồng sự kiện của riêng bạn.
          </p>
          <div className="settings-section">
            <div className="settings-title">
              <span>
                <FlaskConical size={16} /> Mô phỏng
              </span>
              <span className="soft-badge">Không cần khóa API</span>
            </div>
            <p>
              Nhiệm vụ mô phỏng luân phiên làm việc, hoàn thành, nghỉ ngơi và đôi lúc gặp lỗi. Mọi số liệu đều là mô phỏng.
            </p>
            <div className="settings-controls">
              <button
                className="button secondary"
                onClick={() => {
                  if (source !== "simulation") disconnect();
                  else setPlaying((p) => !p);
                }}
              >
                {source === "simulation" && playing ? (
                  <Pause size={14} />
                ) : (
                  <Play size={14} />
                )}{" "}
                {source !== "simulation"
                  ? "Dùng mô phỏng"
                  : playing
                    ? "Tạm dừng"
                    : "Tiếp tục"}
              </button>
              <label>
                Tốc độ sự kiện
                <select
                  aria-label="Tốc độ mô phỏng"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                >
                  <option value={1}>1× · thư thả</option>
                  <option value={2}>2× · nhộn nhịp</option>
                  <option value={4}>4× · sôi động</option>
                </select>
              </label>
            </div>
          </div>
          <div className="settings-section">
            <div className="settings-title">
              <span>
                <Wifi size={16} /> Kết nối WebSocket
              </span>
              <span className={`connection-tag ${connection}`}>
                {{ disconnected: "Chưa kết nối", connecting: "Đang kết nối", connected: "Đã kết nối", error: "Lỗi kết nối" }[connection]}
              </span>
            </div>
            <label className="form-label" htmlFor="ws-endpoint">
              Địa chỉ luồng sự kiện
            </label>
            <div className="endpoint-field">
              <input
                id="ws-endpoint"
                type="url"
                placeholder="wss://your-server.com/agents"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
              />
              <button
                className="button primary"
                disabled={connection === "connecting"}
                onClick={connect}
              >
                {connection === "connecting" ? (
                  <LoaderCircle size={15} className="spin" />
                ) : (
                  "Kết nối"
                )}
              </button>
            </div>
            {connectionNote && (
              <p role="status" className="connection-note">
                {connectionNote}
              </p>
            )}
            <p>Gửi tin nhắn JSON với mã của một thành viên có sẵn:</p>
            <pre>
              {
                '{\n  "agent_id": "agent-scout",\n  "status": "working",\n  "log_message": "Đang tìm nhà sáng tạo…"\n}'
              }
            </pre>
            <p className="integration-note">
              Các mã trạng thái: working, idle, error, success. Với Supabase Realtime, chuyển dữ liệu kênh theo định dạng WebSocket này hoặc qua bộ nhận sự kiện trong mã nguồn. Mặc định chưa kết nối máy chủ bên ngoài.
            </p>
            {source === "websocket" && (
              <button className="text-button" onClick={disconnect}>
                <Unplug size={14} /> Ngắt kết nối và dùng mô phỏng
              </button>
            )}
          </div>
          <div className="modal-footer">
            <span>
              <Code2 size={13} /> Sẵn sàng cho ý tưởng của bạn.
            </span>
            <button
              className="button secondary"
              onClick={() => setSettings(false)}
            >
              Xong rồi <Check size={14} />
            </button>
          </div>
        </Modal>
      )}

      {guide && (
        <Modal onClose={() => setGuide(false)} label="Cẩm nang AI Zoo">
          <div className="modal-heading">
            <div className="modal-icon">
              <Trees size={24} />
            </div>
            <button
              className="icon-button"
              aria-label="Đóng hướng dẫn"
              onClick={() => setGuide(false)}
            >
              <X size={20} />
            </button>
          </div>
          <span className="eyebrow">CẨM NANG AI ZOO</span>
          <h2>Chào mừng đến với AI Zoo!</h2>
          <p className="modal-intro">
            Một thế giới nhỏ cho những ý tưởng lớn. Khám phá theo cách của bạn nhé.
          </p>
          <div className="guide-items">
            <div>
              <span>01</span>
              <section>
                <h3>Khám phá xung quanh</h3>
                <p>
                  Kéo bản đồ để di chuyển, giữ Ctrl/⌘ và cuộn để thu phóng, hoặc dùng nút +/−. Chọn một khu để xem gần hơn.
                </p>
              </section>
            </div>
            <div>
              <span>02</span>
              <section>
                <h3>Làm quen với các thành viên</h3>
                <p>
                  Bấm con vật để xem nhiệm vụ, token, lượt chạy và nhật ký. Bạn cũng có thể dùng bàn phím trong mục Thành viên.
                </p>
              </section>
            </div>
            <div>
              <span>03</span>
              <section>
                <h3>Thử tạo bất ngờ</h3>
                <p>
                  Tạo sự kiện thử, tạm dừng mô phỏng hoặc chạy lại nhiệm vụ đang lỗi. Đây là bản mô phỏng, không thực thi AI thật.
                </p>
              </section>
            </div>
            <div>
              <span>04</span>
              <section>
                <h3>Kết nối trợ lý của bạn</h3>
                <p>
                  Kết nối WebSocket trong Cài đặt để nhận sự kiện thật. Nhật ký chỉ lưu trong phiên và được đặt lại khi tải lại trang.
                </p>
              </section>
            </div>
          </div>
          <button
            className="button primary guide-cta"
            onClick={() => setGuide(false)}
          >
            Cùng khám phá <ArrowRight size={15} />
          </button>
          <button className="button secondary guide-cta" onClick={openTutorial}>Chơi lại hướng dẫn từng bước <Play size={15} /></button>
        </Modal>
      )}
      {(tutorialStep === 0 || tutorialStep === 4) && <Modal label={tutorialStep === 0 ? "Hướng dẫn người mới" : "Hoàn thành hướng dẫn"} onClose={finishTutorial}>
        {tutorialStep === 0 ? <TutorialWelcome onSkip={finishTutorial} onStart={() => { navigate("map"); chooseHabitat("all"); setTutorialStep(1); }} /> : <TutorialComplete onFinish={finishTutorial} />}
      </Modal>}
      {tutorialStep !== null && tutorialStep >= 1 && tutorialStep <= 3 && !selected && <TutorialMission
        step={tutorialStep as 1 | 2 | 3}
        onSkip={finishTutorial}
        onBack={() => { setSelectedId(null); setTutorialStep(tutorialStep === 3 ? 2 : 1); }}
        onAssist={() => {
          if (tutorialStep === 1) {
            navigate("map");
            requestAnimationFrame(() => {
              const habitat = document.querySelector<HTMLButtonElement>(".habitat-summary-card");
              habitat?.scrollIntoView({ block: "center", behavior: "smooth" });
              habitat?.focus({ preventScroll: true });
            });
          } else if (tutorialStep === 2) navigate("agents");
          else selectAgent(tutorialTarget.current);
        }}
      />}
    </div>
  );
}
