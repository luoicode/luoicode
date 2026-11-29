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
  makeEvent,
  parseEvent,
  statuses,
  statusLabel,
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
      aria-label={`Inspect ${agent.name}: ${log.message}`}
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
      `${a.name} ${a.role} ${a.status}`
        .toLowerCase()
        .includes(search.toLowerCase()),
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
    `${agent.name} ${log.message}`.toLowerCase().includes(search.toLowerCase()),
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
    if (agent) dispatch(makeEvent(agent, Math.random, status));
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
        setConnectionNote("Use a secure wss:// URL on this HTTPS site.");
        return;
      }
    } catch {
      setConnectionNote("Enter a valid ws:// or wss:// endpoint.");
      return;
    }
    socket.current?.close();
    setSource("websocket");
    setConnection("connecting");
    setConnectionNote("Connecting to your event stream…");
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      setConnection("error");
      setConnectionNote(
        "Could not open this endpoint. Check the URL and try again.",
      );
      return;
    }
    socket.current = ws;
    ws.onopen = () => {
      if (socket.current !== ws) return;
      setConnection("connected");
      setConnectionNote("Connected. Waiting for agent events.");
    };
    ws.onmessage = (e) => {
      if (socket.current !== ws) return;
      try {
        const event = parseEvent(JSON.parse(e.data));
        if (!event || !agentsRef.current.some((a) => a.id === event.agent_id)) {
          setConnectionNote("Ignored an invalid event or unknown agent_id.");
          return;
        }
        dispatch(event);
        setConnectionNote(`Last update: ${event.agent_id}`);
      } catch {
        setConnectionNote(
          "Ignored a message that was not a valid JSON agent event.",
        );
      }
    };
    ws.onerror = () => {
      if (socket.current !== ws) return;
      setConnection("error");
      setConnectionNote(
        "Connection failed. Check your server or switch back to simulation.",
      );
    };
    ws.onclose = () => {
      if (socket.current !== ws) return;
      setConnection((c) => (c === "error" ? "error" : "disconnected"));
      setConnectionNote(
        "Stream disconnected. Reconnect or switch back to simulation.",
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
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <a
          href="#"
          aria-label="AI Zoo home"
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
              { id: "map", label: "Zoo map", icon: Trees },
              { id: "agents", label: "Residents", icon: Users },
              { id: "activity", label: "Activity", icon: Activity },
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
            title="Field guide"
            aria-label="Field guide"
            onClick={() => setGuide(true)}
          >
            <CircleHelp size={21} />
            <span>Field guide</span>
          </button>
          <button
            className="nav-button"
            title="Connections & settings"
            aria-label="Connections & settings"
            onClick={() => setSettings(true)}
          >
            <Settings2 size={21} />
            <span>Settings</span>
          </button>
          <button
            className="user-avatar"
            aria-label="Workspace settings"
            onClick={() => setSettings(true)}
          >
            H<span />
          </button>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="wordmark">
            AI ZOO<span className="wordmark-tag">a wild workspace</span>
          </div>
          <div className="topbar-right">
            <span className="workspace-label">
              <span className="workspace-icon">
                <Sprout size={15} />
              </span>{" "}
              Huy’s workspace <ChevronDown size={13} />
            </span>
            <span className="topbar-divider" />
            <a
              href="https://app.devin.ai/sessions/cb5ce957d35d4e58a00f99ce2658a25f"
              target="_blank"
              rel="noreferrer"
              className="updates-link"
            >
              Request changes <ArrowUpRight size={14} />
            </a>
            <span className="small-avatar">H</span>
          </div>
        </header>

        <main>
          <section className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> YOUR AGENTS, IN THEIR NATURAL HABITAT
              </div>
              <h1 ref={pageTitle} tabIndex={-1}>
                {view === "map"
                  ? "A little wild. A lot getting done."
                  : view === "agents"
                    ? "Meet your wild little team."
                    : "Every little step, in real time."}
              </h1>
              <p>
                {view === "map"
                  ? "An AI team, reimagined as 12 pixel-art animals in four habitats."
                  : view === "agents"
                    ? "Big personalities. Specialized skills. Always something in motion."
                    : "Follow the work, celebrate the wins, and spot who needs a hand."}
              </p>
              {view === "map" && (
                <div className="visitor-intro">
                  <span className="demo-explanation">
                    <FlaskConical size={13} />
                    {source === "simulation"
                      ? "Interactive demo · Tasks and metrics are simulated. No real AI runs."
                      : "Event viewer · Animals reflect your connected stream, not AI executed here."}
                  </span>
                  <div className="visitor-actions">
                    <button
                      className="button secondary"
                      onClick={() => navigate("agents")}
                    >
                      <Users size={14} /> Meet the residents{" "}
                      <ArrowRight size={13} />
                    </button>
                    <button
                      className="visitor-guide"
                      onClick={() => setGuide(true)}
                    >
                      <CircleHelp size={14} /> How it works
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
                      ? "Pause simulation"
                      : "Resume simulation"
                    : "View stream connection"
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
                      ? "Live stream"
                      : "Stream offline"
                    : playing
                      ? "Simulation live"
                      : "Simulation paused"}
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
                  Trigger event
                  <ChevronDown size={13} />
                </button>
                {showEvents && (
                  <>
                    <button
                      className="popover-dismiss"
                      aria-label="Close test events"
                      onClick={() => setShowEvents(false)}
                    />
                    <div className="event-popover">
                      <div className="popover-title">
                        A little organized chaos <Sparkles size={15} />
                      </div>
                      <p>Send a mock event to a resident.</p>
                      <label htmlFor="event-agent">Agent</label>
                      <select
                        id="event-agent"
                        value={eventTarget}
                        onChange={(e) => setEventTarget(e.target.value)}
                      >
                        <option value="random">
                          {filter === "all"
                            ? "Random resident across the zoo"
                            : `Random resident in ${habitats.find((h) => h.id === filter)?.short}`}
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

          <section className="metrics" aria-label="Zoo statistics">
            <div className="metric">
              <div className="metric-icon mint">
                <Footprints size={19} />
              </div>
              <div className="metric-info">
                <span>Total residents</span>
                <strong>
                  {agents.length || 12}
                  <small>across 4 habitats</small>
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
                <span>Busy making things</span>
                <strong>
                  {working}
                  <small>
                    <i className="status-dot dot-working" /> working now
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
                <span>Tasks completed</span>
                <strong>
                  {completed}
                  <small>little wins & counting</small>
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
                <span>A little attention</span>
                <strong>
                  {errors}
                  <small>
                    {errors
                      ? "resident needs a hand"
                      : "everyone’s doing great"}
                  </small>
                </strong>
              </div>
              <ChevronRight size={17} className="metric-arrow" />
            </button>
          </section>

          <section
            className="habitat-discovery"
            aria-labelledby="habitat-discovery-heading"
          >
            <div className="habitat-discovery-heading">
              <h2 id="habitat-discovery-heading">Choose a habitat</h2>
              <span>Pick a home, then select an animal to meet its agent.</span>
            </div>
            <div className="habitat-summary">
              {habitats.map((h) => {
                const list = agents.filter((a) => a.habitat === h.id);
                return (
                  <button
                    key={h.id}
                    aria-pressed={filter === h.id}
                    className={`habitat-summary-card ${filter === h.id ? "is-selected" : ""}`}
                    onClick={() => {
                      setFilter(filter === h.id ? "all" : h.id);
                      setZoom(1);
                      setEventTarget("random");
                    }}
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
                        {list.map((a) => a.name).join(" · ") || "Waking up…"}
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
            <section className="zoo-panel">
              <div className="panel-heading">
                <div className="panel-title">
                  <span className="panel-icon">
                    <LayoutGrid size={17} />
                  </span>
                  <h2>
                    {view === "map"
                      ? "The zoo map"
                      : view === "agents"
                        ? "The residents"
                        : "Activity journal"}
                  </h2>
                  <span className="soft-badge">
                    {view === "agents"
                      ? `${filtered.length} ${filtered.length === 1 ? "resident" : "residents"}`
                      : filter === "all"
                        ? "4 habitats"
                        : habitats.find((h) => h.id === filter)?.short}
                  </span>
                </div>
                <div className="map-heading-right">
                  <span
                    className={`connection-indicator ${source === "websocket" && connection !== "connected" ? "offline" : ""}`}
                  >
                    <i />
                    {source === "simulation"
                      ? "DEMO WORLD"
                      : connection === "connected"
                        ? "CONNECTED"
                        : "OFFLINE"}
                  </span>
                  <button
                    className="icon-button"
                    aria-label="Map field guide"
                    title="Map field guide"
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
                  aria-label="Filter by habitat"
                >
                  <button
                    className={filter === "all" ? "selected" : ""}
                    onClick={() => {
                      setFilter("all");
                      setZoom(1);
                      setEventTarget("random");
                    }}
                  >
                    <Trees size={14} />
                    All habitats
                  </button>
                  {habitats.map((h) => (
                    <button
                      key={h.id}
                      className={filter === h.id ? "selected" : ""}
                      onClick={() => {
                        setFilter(h.id);
                        setZoom(1);
                        setEventTarget("random");
                      }}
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
                      aria-label="Zoom out"
                    >
                      <Minus size={14} />
                    </button>
                    <span>{Math.round(zoom * 100)}%</span>
                    <button
                      onClick={() => changeZoom(0.1)}
                      disabled={zoom >= 2.5}
                      aria-label="Zoom in"
                    >
                      <Plus size={14} />
                    </button>
                    <span className="zoom-separator" />
                    <button
                      aria-label="Reset map view"
                      title="Reset map view"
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
                      aria-label="Search residents"
                      placeholder="Find a resident…"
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
                          {a.completed} tasks <ChevronRight size={12} />
                        </span>
                      </div>
                    </button>
                  ))}
                  {!filtered.length && (
                    <div className="empty-state">
                      <Search size={25} />
                      <h3>No residents found</h3>
                      <p>Try a different name or habitat.</p>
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
                        {search ? "No matching activity" : "No activity yet"}
                      </h3>
                      <p>
                        {search
                          ? "Try another name or message, or clear your search."
                          : "New events will appear here for this habitat."}
                      </p>
                      {search && (
                        <button
                          className="button secondary"
                          onClick={() => setSearch("")}
                        >
                          Clear search <X size={13} />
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
                    ? "Drag to explore · Ctrl/⌘ + scroll to zoom"
                    : "Select a resident to peek inside"}
                </span>
              </div>
            </section>

            <aside className="activity-panel">
              <div className="activity-heading">
                <h2>Around the zoo</h2>
                <span className="broadcast-icon">
                  <Radio size={17} />
                </span>
              </div>
              <div
                className="activity-tabs"
                role="tablist"
                aria-label="Zoo sidebar"
              >
                <button
                  role="tab"
                  aria-selected={panelTab === "activity"}
                  className={panelTab === "activity" ? "active" : ""}
                  onClick={() => setPanelTab("activity")}
                >
                  Live activity <span className="live-dot" />
                </button>
                <button
                  role="tab"
                  aria-selected={panelTab === "agents"}
                  className={panelTab === "agents" ? "active" : ""}
                  onClick={() => setPanelTab("agents")}
                >
                  Residents <span>{roster.length}</span>
                </button>
              </div>
              <div
                className="activity-list"
                role="tabpanel"
                aria-label={
                  panelTab === "activity" ? "Live activity" : "Residents"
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
                        No residents match. Try another name or habitat.
                      </p>
                    )}
                  </>
                )}
                {!agents.length && (
                  <div className="loading-state">
                    <LoaderCircle size={20} className="spin" /> Waking up the
                    zoo…
                  </div>
                )}
              </div>
              <div className="activity-bottom">
                <span>
                  <i className="status-dot dot-working" />
                  {source === "simulation"
                    ? "Mock event stream"
                    : connection === "connected"
                      ? "WebSocket connected"
                      : "WebSocket offline"}
                </span>
                <button onClick={() => setSettings(true)}>
                  Configure <ArrowUpRight size={12} />
                </button>
              </div>
            </aside>
          </div>

          <footer className="page-footer">
            <span>
              <Sprout size={13} /> A happier habitat for the work that matters.
            </span>
            <span>
              Made for a little organized chaos{" "}
              <span className="footer-dot">·</span>
              <button onClick={() => setGuide(true)}>
                Field guide <ArrowUpRight size={11} />
              </button>
            </span>
          </footer>
        </main>
      </div>

      {selected && (
        <Modal
          drawer
          onClose={() => setSelectedId(null)}
          label={`${selected.name} agent details`}
        >
          <div className="drawer-heading">
            <span>
              <span className="eyebrow">RESIDENT PROFILE</span>
            </span>
            <button
              className="icon-button"
              aria-label="Close agent details"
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
                <span>the {selected.species}</span>
              </h2>
              <p>{selected.role}</p>
            </div>
            <StatusPill status={selected.status} />
          </div>
          <div
            className="drawer-tabs"
            role="tablist"
            aria-label="Agent profile tabs"
          >
            <button
              role="tab"
              aria-selected={drawerTab === "overview"}
              className={drawerTab === "overview" ? "active" : ""}
              onClick={() => setDrawerTab("overview")}
            >
              Overview
            </button>
            <button
              role="tab"
              aria-selected={drawerTab === "activity"}
              className={drawerTab === "activity" ? "active" : ""}
              onClick={() => setDrawerTab("activity")}
            >
              Activity log <span>{selected.logs.length}</span>
            </button>
          </div>
          <div className="drawer-body">
            <div className="agent-identifier">
              <span>AGENT ID</span>
              <code>{selected.id}</code>
              {copyError && (
                <small role="status">
                  Couldn’t copy. Select the ID above to copy it manually.
                </small>
              )}
            </div>
            {drawerTab === "overview" ? (
              <>
                <div className="section-label">
                  <Activity size={14} /> CURRENT TASK
                </div>
                <div className={`current-task task-${selected.status}`}>
                  <span className={`status-dot dot-${selected.status}`} />
                  <p>{selected.task}</p>
                </div>
                <div className="agent-stat-grid">
                  <div>
                    <span>Tokens used</span>
                    <strong>{selected.tokens.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span>Executions</span>
                    <strong>{selected.executions}</strong>
                  </div>
                  <div>
                    <span>Completed</span>
                    <strong>{selected.completed}</strong>
                  </div>
                  <div>
                    <span>Event source</span>
                    <strong className="stat-source">
                      {source === "simulation" ? "Simulation" : "WebSocket"}
                    </strong>
                  </div>
                </div>
                <div className="section-label">
                  <Footprints size={14} /> RECENT FOOTPRINTS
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
                  See full activity log <ArrowRight size={14} />
                </button>
              </>
            ) : (
              <>
                <div className="log-explainer">
                  The latest {selected.logs.length} events for {selected.name}.
                  Up to 100 events are kept per resident in this session.
                  {selectedLog &&
                    " The selected event is highlighted below; the profile badge shows current status."}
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
                            Selected event
                          </small>
                        )}
                        <strong>{statusLabel[log.status]}</strong>
                        <p>{log.message}</p>
                        <time>{new Date(log.time).toLocaleTimeString()}</time>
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
              {copied ? "Copied!" : "Copy agent ID"}
            </button>
            <button
              className="button primary"
              onClick={() => trigger("working", selected.id)}
            >
              <Play size={14} />
              {selected.status === "error" ? "Retry task" : "Run test task"}
            </button>
          </div>
        </Modal>
      )}

      {settings && (
        <Modal
          onClose={() => setSettings(false)}
          label="Connections and settings"
        >
          <div className="modal-heading">
            <div className="modal-icon">
              <Unplug size={23} />
            </div>
            <button
              className="icon-button"
              aria-label="Close settings"
              onClick={() => setSettings(false)}
            >
              <X size={20} />
            </button>
          </div>
          <h2>Make yourself at home.</h2>
          <p className="modal-intro">
            Start with our mock residents, or bring a live agent stream into the
            zoo.
          </p>
          <div className="settings-section">
            <div className="settings-title">
              <span>
                <FlaskConical size={16} /> Simulation
              </span>
              <span className="soft-badge">No API keys needed</span>
            </div>
            <p>
              Mock tasks cycle through working, completion, rest, and occasional
              errors. All metrics are simulated.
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
                  ? "Use simulation"
                  : playing
                    ? "Pause"
                    : "Resume"}
              </button>
              <label>
                Event speed
                <select
                  aria-label="Simulation speed"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                >
                  <option value={1}>1× · relaxed</option>
                  <option value={2}>2× · lively</option>
                  <option value={4}>4× · a little wild</option>
                </select>
              </label>
            </div>
          </div>
          <div className="settings-section">
            <div className="settings-title">
              <span>
                <Wifi size={16} /> WebSocket connection
              </span>
              <span className={`connection-tag ${connection}`}>
                {connection}
              </span>
            </div>
            <label className="form-label" htmlFor="ws-endpoint">
              Your event endpoint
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
                  "Connect"
                )}
              </button>
            </div>
            {connectionNote && (
              <p role="status" className="connection-note">
                {connectionNote}
              </p>
            )}
            <p>Send a JSON message using an existing resident’s agent ID:</p>
            <pre>
              {
                '{\n  "agent_id": "agent-scout",\n  "status": "working",\n  "log_message": "Finding new creators…"\n}'
              }
            </pre>
            <p className="integration-note">
              Statuses: working, idle, error, success. For Supabase Realtime,
              forward channel payloads through this WebSocket contract or the
              event adapter in the source. No hosted backend is connected by
              default.
            </p>
            {source === "websocket" && (
              <button className="text-button" onClick={disconnect}>
                <Unplug size={14} /> Disconnect & use simulation
              </button>
            )}
          </div>
          <div className="modal-footer">
            <span>
              <Code2 size={13} /> Built for your own wild ideas.
            </span>
            <button
              className="button secondary"
              onClick={() => setSettings(false)}
            >
              All set <Check size={14} />
            </button>
          </div>
        </Modal>
      )}

      {guide && (
        <Modal onClose={() => setGuide(false)} label="AI Zoo field guide">
          <div className="modal-heading">
            <div className="modal-icon">
              <Trees size={24} />
            </div>
            <button
              className="icon-button"
              aria-label="Close field guide"
              onClick={() => setGuide(false)}
            >
              <X size={20} />
            </button>
          </div>
          <span className="eyebrow">THE AI ZOO FIELD GUIDE</span>
          <h2>Welcome to the wild side.</h2>
          <p className="modal-intro">
            A small world for a team with big ideas. Here’s how to find your way
            around.
          </p>
          <div className="guide-items">
            <div>
              <span>01</span>
              <section>
                <h3>Take a look around</h3>
                <p>
                  Drag the map to pan, Ctrl/⌘ + scroll to zoom, or use the map
                  controls. Pick a habitat to get closer.
                </p>
              </section>
            </div>
            <div>
              <span>02</span>
              <section>
                <h3>Get to know the residents</h3>
                <p>
                  Click an animal to see its task, token counts, executions, and
                  activity log. The Residents view works with a keyboard, too.
                </p>
              </section>
            </div>
            <div>
              <span>03</span>
              <section>
                <h3>Stir things up</h3>
                <p>
                  Trigger a test event, pause the simulation, or retry a
                  resident that needs help. Everything here starts as a demo,
                  not a real AI execution.
                </p>
              </section>
            </div>
            <div>
              <span>04</span>
              <section>
                <h3>Bring your own agents</h3>
                <p>
                  Connect a WebSocket in Settings to receive real events.
                  Session logs are in memory and reset when you reload.
                </p>
              </section>
            </div>
          </div>
          <button
            className="button primary guide-cta"
            onClick={() => setGuide(false)}
          >
            Let’s explore <ArrowRight size={15} />
          </button>
        </Modal>
      )}
    </div>
  );
}
