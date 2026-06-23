import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

const ANTHROPIC_KEY = process.env.REACT_APP_ANTHROPIC_API_KEY || "";

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

function timeLeft(due) {
  const diff = new Date(due) - Date.now();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (diff < 0) return { text: "Overdue!", cls: "red" };
  if (diff < 3600000) return { text: `${m}m left`, cls: "red" };
  if (diff < 10800000) return { text: `${h}h ${m}m left`, cls: "amber" };
  if (diff < 86400000) return { text: `${h}h left`, cls: "" };
  return { text: `${Math.floor(diff / 86400000)}d left`, cls: "" };
}

function fmt(due) {
  return new Date(due).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

const INITIAL_TASKS = [
  { id: 1, title: "Submit hackathon project", due: new Date(Date.now() + 3 * 3600000).toISOString(), priority: "urgent", done: false, notes: "Build and deploy on Vercel" },
  { id: 2, title: "Pay electricity bill", due: new Date(Date.now() + 6 * 3600000).toISOString(), priority: "urgent", done: false, notes: "" },
  { id: 3, title: "Review teammate's PR", due: new Date(Date.now() + 24 * 3600000).toISOString(), priority: "high", done: false, notes: "" },
  { id: 4, title: "Prepare interview presentation", due: new Date(Date.now() + 48 * 3600000).toISOString(), priority: "high", done: false, notes: "" },
  { id: 5, title: "Read ML paper", due: new Date(Date.now() + 96 * 3600000).toISOString(), priority: "low", done: true, notes: "" },
];

const INITIAL_HABITS = [
  { id: 1, name: "Morning planning", streak: 5, history: [1, 1, 1, 0, 1, 1, 1] },
  { id: 2, name: "Exercise", streak: 3, history: [0, 1, 1, 1, 0, 1, 1] },
  { id: 3, name: "Read 20 min", streak: 7, history: [1, 1, 1, 1, 1, 1, 1] },
  { id: 4, name: "Evening review", streak: 2, history: [0, 0, 1, 1, 0, 1, 1] },
];

// ── TaskCard ──────────────────────────────────────────────────────────────────
function TaskCard({ task, onToggle, compact }) {
  const tl = timeLeft(task.due);
  return (
    <div className={`task-card ${task.priority}`} onClick={() => onToggle(task.id)}>
      <div className="task-header">
        <div className={`task-check ${task.done ? "done" : ""}`} aria-label={task.done ? "Mark undone" : "Mark done"}>
          {task.done && <i className="ti ti-check" aria-hidden="true" />}
        </div>
        <div className="task-body">
          <div className={`task-title ${task.done ? "done" : ""}`}>{task.title}</div>
          <div className="task-meta">
            <span className={`badge badge-${task.priority}`}>{task.priority}</span>
            <span className="badge badge-gray">
              <i className="ti ti-calendar" aria-hidden="true" /> {fmt(task.due)}
            </span>
            <span className={`time-left ${tl.cls}`}>{tl.text}</span>
          </div>
          {task.notes && !compact && (
            <div className="task-notes">{task.notes}</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ tasks, onToggle, onAdd, onNavigate }) {
  const [insight, setInsight] = useState("Analyzing your schedule…");
  const [chips, setChips] = useState([]);

  useEffect(() => {
    const urgent = tasks.filter((t) => !t.done && t.priority === "urgent");
    const overdue = tasks.filter((t) => !t.done && new Date(t.due) < Date.now());
    if (overdue.length > 0) {
      setInsight(`🚨 You have ${overdue.length} overdue task${overdue.length > 1 ? "s" : ""}. Let's tackle "${overdue[0].title}" first — it's already past its deadline.`);
      setChips(["Reschedule overdue", "Mark as done", "Get AI help"]);
    } else if (urgent.length > 0) {
      const h = Math.round((new Date(urgent[0].due) - Date.now()) / 3600000);
      setInsight(`⏰ "${urgent[0].title}" is due in ${h} hours. Based on your past patterns, starting now gives you the best chance to finish on time.`);
      setChips(["Start focus session", "Break it down", "Reschedule"]);
    } else {
      setInsight("✅ You're on track today! No urgent deadlines in the next 3 hours. Great time to make progress on high-priority tasks.");
      setChips(["Plan tomorrow", "Review habits", "Start focusing"]);
    }
  }, [tasks]);

  const sorted = [...tasks]
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || new Date(a.due) - new Date(b.due);
    })
    .slice(0, 5);

  const urgent = tasks.filter((t) => !t.done && t.priority === "urgent").length;
  const dueToday = tasks.filter((t) => !t.done && new Date(t.due) - Date.now() < 86400000 && new Date(t.due) > Date.now()).length;
  const done = tasks.filter((t) => t.done).length;
  const score = tasks.length ? Math.round((done / tasks.length) * 100) + "%" : "—";

  return (
    <div>
      <div className="stats-row">
        <div className="stat-card"><div className="stat-val red-val">{urgent}</div><div className="stat-lbl">Urgent tasks</div></div>
        <div className="stat-card"><div className="stat-val amber-val">{dueToday}</div><div className="stat-lbl">Due today</div></div>
        <div className="stat-card"><div className="stat-val green-val">{done}</div><div className="stat-lbl">Completed</div></div>
        <div className="stat-card"><div className="stat-val">{score}</div><div className="stat-lbl">Productivity score</div></div>
      </div>

      <div className="ai-panel">
        <div className="ai-header"><div className="ai-icon"><i className="ti ti-brain" aria-hidden="true" /></div> AI Insight</div>
        <div className="ai-msg">{insight}</div>
        <div className="ai-actions">
          {chips.map((c) => (
            <button key={c} className="ai-chip" onClick={() => onNavigate("ai", c)}>{c}</button>
          ))}
        </div>
      </div>

      <div className="section-head">
        <h2>Priority queue</h2>
        <button className="btn" onClick={onAdd}><i className="ti ti-plus" aria-hidden="true" /> Add task</button>
      </div>
      {sorted.map((t) => <TaskCard key={t.id} task={t} onToggle={onToggle} compact />)}
    </div>
  );
}

// ── Tasks Page ────────────────────────────────────────────────────────────────
function TasksPage({ tasks, onToggle, onAdd }) {
  const [filter, setFilter] = useState("");
  const list = [...tasks]
    .filter((t) => !filter || t.priority === filter)
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || new Date(a.due) - new Date(b.due));

  return (
    <div>
      <div className="section-head">
        <h2>All tasks</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button className="btn btn-primary" onClick={onAdd}><i className="ti ti-plus" aria-hidden="true" /> Add task</button>
        </div>
      </div>
      {list.map((t) => <TaskCard key={t.id} task={t} onToggle={onToggle} compact={false} />)}
    </div>
  );
}

// ── AI Chat Page ──────────────────────────────────────────────────────────────
function AIPage({ tasks, habits, initialQuery }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "👋 Hi! I'm your AI productivity companion. I can help you prioritize tasks, plan your day, break down complex goals, and keep you on track. What would you like help with today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const sentInitial = useRef(false);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = useCallback(async (text) => {
    if (!text.trim()) return;
    const userMsg = { role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    const taskSummary = tasks.map((t) => `- ${t.title} (${t.priority}, due ${new Date(t.due).toLocaleString()}, ${t.done ? "done" : "pending"})`).join("\n");
    const habSummary = habits.map((h) => `- ${h.name}: ${h.streak}-day streak`).join("\n");
    const systemPrompt = `You are LifeSaver AI, an empathetic and action-focused productivity companion. The user's tasks:\n${taskSummary}\n\nHabits:\n${habSummary}\n\nGive concise, actionable advice. Use bullet points for lists. Be encouraging but realistic. Reference specific tasks when relevant. Keep responses under 150 words.`;

    const history = [...messages, userMsg]
      .filter((m) => m.role !== "system")
      .slice(-10)
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system: systemPrompt, messages: history }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I had trouble responding. Please try again.";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Couldn't reach the AI right now. Check your connection and try again." }]);
    }
    setLoading(false);
  }, [messages, tasks, habits]);

  useEffect(() => {
    if (initialQuery && !sentInitial.current) {
      sentInitial.current = true;
      send(initialQuery);
    }
  }, [initialQuery, send]);

  return (
    <div className="chat-wrap">
      <div className="chat-msgs">
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role === "assistant" ? "ai" : "user"}`}>
            {m.role === "assistant" && <div className="msg-label">LifeSaver AI</div>}
            <span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span>
          </div>
        ))}
        {loading && (
          <div className="typing">
            <div className="dot" /><div className="dot" /><div className="dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="chat-input-row">
        <input
          type="text" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask me anything about your tasks, schedule, or productivity…"
        />
        <button className="btn btn-primary" onClick={() => send(input)}><i className="ti ti-send" aria-hidden="true" /></button>
      </div>
    </div>
  );
}

// ── Habits Page ───────────────────────────────────────────────────────────────
function HabitsPage({ habits, setHabits }) {
  const addHabit = () => {
    const name = window.prompt("Habit name:");
    if (name) setHabits((h) => [...h, { id: Date.now(), name, streak: 0, history: [0, 0, 0, 0, 0, 0, 0] }]);
  };
  return (
    <div>
      <div className="section-head"><h2>Habit tracker</h2><button className="btn btn-primary" onClick={addHabit}><i className="ti ti-plus" aria-hidden="true" /> New habit</button></div>
      <div className="habit-grid">
        {habits.map((h) => (
          <div key={h.id} className="habit-card">
            <div className="habit-name">{h.name}</div>
            <div className="habit-streak"><i className="ti ti-flame" style={{ color: "#E24B4A" }} aria-hidden="true" /> {h.streak}-day streak</div>
            <div className="habit-dots">
              {h.history.map((d, i) => <div key={i} className={`h-dot ${d ? "done" : ""} ${i === 6 ? "today" : ""}`} />)}
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${Math.round(h.history.filter(Boolean).length / 7 * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="ai-panel">
        <div className="ai-header"><div className="ai-icon"><i className="ti ti-brain" aria-hidden="true" /></div> Habit insight</div>
        <div className="ai-msg">Your morning routine streak is strong! Consider adding a 10-minute review session before bed — users who do this complete 40% more tasks the next day.</div>
      </div>
    </div>
  );
}

// ── Calendar Page ─────────────────────────────────────────────────────────────
function CalendarPage({ tasks, onToggle }) {
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const now = new Date();
  const y = now.getFullYear(), mo = now.getMonth();
  const firstDay = new Date(y, mo, 1).getDay();
  const lastDate = new Date(y, mo + 1, 0).getDate();
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const dayTasks = tasks.filter((t) => {
    const d = new Date(t.due);
    return d.getFullYear() === y && d.getMonth() === mo && d.getDate() === selectedDay;
  });

  return (
    <div>
      <div className="section-head"><h2>Calendar view</h2></div>
      <div className="ai-panel" style={{ background: "var(--color-bg-secondary, #f0f4f8)", border: "none" }}>
        <div className="ai-header"><div className="ai-icon"><i className="ti ti-brain" aria-hidden="true" /></div> Schedule intelligence</div>
        <div className="ai-msg">Tasks are clustering near month-end. Consider spreading work earlier to avoid deadline pressure. Click any date to see your tasks.</div>
      </div>
      <div className="cal-wrap">
        <div className="cal-month-label">{now.toLocaleString("default", { month: "long" })} {y}</div>
        <div className="cal-grid">
          {DAYS.map((d) => <div key={d} className="cal-day-hd">{d}</div>)}
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: lastDate }).map((_, i) => {
            const d = i + 1;
            const isToday = d === now.getDate();
            const isPast = d < now.getDate();
            const dayDate = new Date(y, mo, d);
            const hasTasks = tasks.some((t) => !new Date(t.due).toDateString().localeCompare(dayDate.toDateString()) === false && new Date(t.due).toDateString() === dayDate.toDateString());
            return (
              <div key={d} className={`cal-day ${isToday ? "today" : ""} ${isPast ? "past" : ""} ${hasTasks ? "has-task" : ""} ${selectedDay === d ? "selected" : ""}`} onClick={() => setSelectedDay(d)}>{d}</div>
            );
          })}
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Tasks on {selectedDay} {now.toLocaleString("default", { month: "long" })}</div>
        {dayTasks.length === 0 ? <div className="empty-day">No tasks on this day — enjoy the breathing room!</div> : dayTasks.map((t) => <TaskCard key={t.id} task={t} onToggle={onToggle} compact />)}
      </div>
    </div>
  );
}

// ── Focus Mode ────────────────────────────────────────────────────────────────
function FocusPage({ tasks }) {
  const [secs, setSecs] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(2);
  const [focusTask, setFocusTask] = useState(null);
  const intervalRef = useRef(null);

  const fmt2 = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const toggle = () => {
    if (running) { clearInterval(intervalRef.current); setRunning(false); }
    else {
      setRunning(true);
      intervalRef.current = setInterval(() => {
        setSecs((s) => {
          if (s <= 1) { clearInterval(intervalRef.current); setRunning(false); setSessions((n) => n + 1); alert("Session complete! Take a 5-min break. 🎉"); return 25 * 60; }
          return s - 1;
        });
      }, 1000);
    }
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const incomplete = tasks.filter((t) => !t.done).slice(0, 5);

  return (
    <div>
      <div className="section-head"><h2>Focus mode</h2></div>
      <div className="focus-overlay">
        <div className="focus-current">{focusTask ? `Focusing on: ${focusTask}` : "Select a task below to begin"}</div>
        <div className="focus-timer">{fmt2(secs)}</div>
        <div className="focus-label">Pomodoro session</div>
        <div className="focus-presets">
          {[25, 45, 60].map((m) => <button key={m} className="btn" onClick={() => { clearInterval(intervalRef.current); setRunning(false); setSecs(m * 60); }}>{m} min</button>)}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <button className="btn btn-primary" onClick={toggle}><i className={`ti ti-player-${running ? "pause" : "play"}`} aria-hidden="true" /> {running ? "Pause" : "Start"}</button>
          <button className="btn" onClick={() => { clearInterval(intervalRef.current); setRunning(false); setSecs(25 * 60); }}><i className="ti ti-refresh" aria-hidden="true" /> Reset</button>
        </div>
        <div className="session-row">
          <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>Sessions completed today</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
            {Array.from({ length: Math.max(sessions, 4) }).map((_, i) => <div key={i} className={`session-dot ${i < sessions ? "done" : ""}`} />)}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <div className="section-head"><h2>Pick a task to focus on</h2></div>
        {incomplete.map((t) => (
          <div key={t.id} className={`task-card ${t.priority}`} style={{ cursor: "pointer" }} onClick={() => setFocusTask(t.title)}>
            <div className="task-header">
              <div className="task-body"><div className="task-title">{t.title}</div><div className="task-meta"><span className={`badge badge-${t.priority}`}>{t.priority}</span></div></div>
              <button className="btn" style={{ fontSize: 12, padding: "4px 10px", flexShrink: 0 }} onClick={(e) => { e.stopPropagation(); setFocusTask(t.title); }}><i className="ti ti-bolt" aria-hidden="true" /> Focus</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Add Task Modal ────────────────────────────────────────────────────────────
function AddTaskModal({ onSave, onClose }) {
  const defaultDue = new Date();
  defaultDue.setHours(defaultDue.getHours() + 1, 0, 0, 0);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(defaultDue.toISOString().slice(0, 16));
  const [priority, setPriority] = useState("medium");
  const [notes, setNotes] = useState("");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Add new task</h3>
        <div className="form-row"><label>Task title</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Submit project report" /></div>
        <div className="form-row"><label>Due date & time</label><input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        <div className="form-row"><label>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </div>
        <div className="form-row"><label>Notes (optional)</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any context or subtasks…" /></div>
        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => { if (title.trim()) onSave({ id: Date.now(), title: title.trim(), due: new Date(due).toISOString(), priority, done: false, notes }); }}>
            <i className="ti ti-check" aria-hidden="true" /> Save task
          </button>
        </div>
      </div>
    </div>
  );
}

// ── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [showModal, setShowModal] = useState(false);
  const [aiQuery, setAiQuery] = useState(null);
  const streakCount = 5;

  const toggleDone = (id) => setTasks((ts) => ts.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  const addTask = (task) => { setTasks((ts) => [...ts, task]); setShowModal(false); };
  const navigate = (p, query) => { setPage(p); if (query) setAiQuery(query); };

  const navItems = [
    { id: "dashboard", icon: "ti-layout-dashboard", label: "Dashboard", group: "Overview" },
    { id: "tasks", icon: "ti-checklist", label: "Tasks", group: "Overview" },
    { id: "ai", icon: "ti-brain", label: "AI Assistant", group: "Overview" },
    { id: "habits", icon: "ti-repeat", label: "Habits", group: "Track" },
    { id: "calendar", icon: "ti-calendar", label: "Calendar", group: "Track" },
    { id: "focus", icon: "ti-clock", label: "Focus Mode", group: "Track" },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">
          <div className="logo-icon"><i className="ti ti-bolt" aria-hidden="true" /></div>
          <span>LifeSaver AI</span>
        </div>
        <div className="streak"><i className="ti ti-flame" style={{ color: "#E24B4A" }} aria-hidden="true" /> {streakCount} day streak</div>
      </header>

      <div className="main">
        <nav className="sidebar">
          {["Overview", "Track"].map((group) => (
            <div key={group}>
              <div className="sidebar-title">{group}</div>
              {navItems.filter((n) => n.group === group).map((n) => (
                <button key={n.id} className={`nav-btn ${page === n.id ? "active" : ""}`} onClick={() => { setPage(n.id); setAiQuery(null); }}>
                  <i className={`ti ${n.icon}`} aria-hidden="true" /> {n.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <main className="content">
          {page === "dashboard" && <Dashboard tasks={tasks} onToggle={toggleDone} onAdd={() => setShowModal(true)} onNavigate={navigate} />}
          {page === "tasks" && <TasksPage tasks={tasks} onToggle={toggleDone} onAdd={() => setShowModal(true)} />}
          {page === "ai" && <AIPage tasks={tasks} habits={habits} initialQuery={aiQuery} key={aiQuery} />}
          {page === "habits" && <HabitsPage habits={habits} setHabits={setHabits} />}
          {page === "calendar" && <CalendarPage tasks={tasks} onToggle={toggleDone} />}
          {page === "focus" && <FocusPage tasks={tasks} />}
        </main>
      </div>

      {showModal && <AddTaskModal onSave={addTask} onClose={() => setShowModal(false)} />}
    </div>
  );
}
