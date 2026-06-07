import { useState, useEffect } from "react";
import { supabase } from "./supabase";

const COLORS = {
  purple: { bg: "#F2EDE8", text: "#8B5E3C", dot: "#C17F4A", border: "#DDD0C4" },
  teal:   { bg: "#EAF0E8", text: "#4A7C59", dot: "#6AAE7A", border: "#C4D9C8" },
  amber:  { bg: "#FBF3E4", text: "#9C6B1A", dot: "#D4983A", border: "#E8D5A8" },
  coral:  { bg: "#F7EAE8", text: "#9C4A3A", dot: "#D4705A", border: "#E8C4BC" },
  blue:   { bg: "#EAEef5", text: "#3A5A8C", dot: "#5A7AB4", border: "#C4D0E8" },
};

const TAG_COLORS = ["purple","teal","amber","coral","blue"];
const DAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const now = new Date();
const todayDate = now.getDate();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const FONT = "'Playfair Display', 'Georgia', serif";
const MONO = "'Courier Prime', 'Courier New', monospace";
const SANS = "'Nunito', 'DM Sans', sans-serif";

const BG = "#FAF7F2";
const SIDEBAR_BG = "#F0EBE3";
const CARD_BG = "#FFFDF9";
const BORDER = "#E8DDD2";
const TEXT_MAIN = "#3D2B1A";
const TEXT_MID = "#7A5C3E";
const TEXT_SOFT = "#B8956A";
const ACCENT = "#C17F4A";
const ACCENT2 = "#6AAE7A";
const ACCENT3 = "#D4705A";

// Date helpers
const toLocalDateStr = (d) => {
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,"0"), day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
};
const todayStr = toLocalDateStr(now);
const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay());
const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6);
const weekStartStr = toLocalDateStr(weekStart);
const weekEndStr = toLocalDateStr(weekEnd);
const monthStartStr = `${currentYear}-${String(currentMonth+1).padStart(2,"0")}-01`;
const monthEndStr = toLocalDateStr(new Date(currentYear, currentMonth+1, 0));

const friendlyDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  if (dateStr === todayStr) return "📌 Today";
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate()+1);
  if (dateStr === toLocalDateStr(tomorrow)) return "⏰ Tomorrow";
  return `📅 ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
};

const isOverdue = (dateStr) => dateStr && dateStr < todayStr;

function Tag({ label, color = "amber", small }) {
  const c = COLORS[color] || COLORS.amber;
  return (
    <span style={{
      background: c.bg, color: c.text,
      padding: small ? "2px 8px" : "3px 10px",
      borderRadius: 99, fontSize: small ? 10 : 11, fontWeight: 700,
      fontFamily: MONO, letterSpacing: "0.03em", whiteSpace: "nowrap",
      border: `1px solid ${c.border}`,
    }}>{label}</span>
  );
}

function Checkbox({ done, onChange }) {
  return (
    <div onClick={onChange} style={{
      width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 2, cursor: "pointer",
      border: done ? "none" : `2px solid ${BORDER}`,
      background: done ? ACCENT : "transparent",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "all 0.2s",
    }}>
      {done && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L4 7L9 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </div>
  );
}

function TaskRow({ t, onToggle, onDelete }) {
  const overdue = isOverdue(t.due_date) && !t.done;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 0", borderBottom: `1px dashed ${BORDER}` }}>
      <Checkbox done={t.done} onChange={onToggle} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontFamily: MONO, color: t.done ? TEXT_SOFT : overdue ? ACCENT3 : TEXT_MAIN, textDecoration: t.done ? "line-through" : "none" }}>{t.text}</div>
        <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap", alignItems: "center" }}>
          {t.tag && <Tag label={t.tag} color={t.color || "amber"} small />}
          {t.due_date && <span style={{ fontSize: 10, fontFamily: MONO, color: overdue ? ACCENT3 : TEXT_SOFT, fontWeight: 700 }}>{overdue ? "⚠️ overdue · " : ""}{friendlyDate(t.due_date)}</span>}
        </div>
      </div>
      {onDelete && <div onClick={onDelete} style={{ fontSize: 18, color: BORDER, cursor: "pointer", lineHeight: 1, transition: "color 0.15s" }}
        onMouseEnter={e => e.currentTarget.style.color = ACCENT3}
        onMouseLeave={e => e.currentTarget.style.color = BORDER}>×</div>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(61,43,26,0.35)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(3px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: CARD_BG, borderRadius: 20, padding: "26px 28px", width: 440, boxShadow: "0 20px 60px rgba(61,43,26,0.18)", border: `1.5px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <span style={{ fontWeight: 700, fontSize: 18, color: TEXT_MAIN, fontFamily: FONT }}>{title}</span>
          <button onClick={onClose} style={{ background: SIDEBAR_BG, border: `1px solid ${BORDER}`, cursor: "pointer", fontSize: 16, color: TEXT_SOFT, lineHeight: 1, width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 13, outline: "none", background: SIDEBAR_BG, color: TEXT_MAIN, marginBottom: 10, fontFamily: MONO, boxSizing: "border-box" };
const btnPrimary = { background: ACCENT, color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: MONO };
const btnSecondary = { background: SIDEBAR_BG, color: TEXT_MID, border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: "10px 16px", fontSize: 13, cursor: "pointer", fontFamily: MONO, fontWeight: 600 };
const panel = { background: CARD_BG, borderRadius: 18, padding: "20px 22px", border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 12px rgba(61,43,26,0.06)" };
const sectionLabel = { fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: TEXT_SOFT, fontFamily: MONO, marginBottom: 14, display: "flex", alignItems: "center", gap: 6 };

function SectionBlock({ emoji, title, tasks, onToggle, onDelete, emptyMsg }) {
  return (
    <div style={{ ...panel, marginBottom: 16 }}>
      <div style={{ ...sectionLabel, marginBottom: 12 }}>
        <span>{emoji}</span> {title}
        <span style={{ marginLeft: "auto", background: "#EDE6DC", color: TEXT_MID, padding: "2px 10px", borderRadius: 99, fontSize: 11 }}>{tasks.filter(t => !t.done).length} left</span>
      </div>
      {tasks.length === 0
        ? <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO }}>{emptyMsg}</div>
        : tasks.map(t => <TaskRow key={t.id} t={t} onToggle={() => onToggle(t.id, t.done)} onDelete={onDelete ? () => onDelete(t.id) : null} />)
      }
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeNote, setActiveNote] = useState(null);
  const [addTask, setAddTask] = useState(false);
  const [addNote, setAddNote] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskDate, setNewTaskDate] = useState("");
  const [newTaskTag, setNewTaskTag] = useState("personal");
  const [newTaskColor, setNewTaskColor] = useState("amber");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteBody, setNewNoteBody] = useState("");
  const [editNote, setEditNote] = useState(null);
  const [addEvent, setAddEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventDay, setNewEventDay] = useState("");
  const [newEventColor, setNewEventColor] = useState("amber");

  useEffect(() => {
    const fetchAll = async () => {
      const [{ data: t }, { data: n }, { data: e }] = await Promise.all([
        supabase.from("tasks").select("*").order("created_at", { ascending: false }),
        supabase.from("notes").select("*").order("updated_at", { ascending: false }),
        supabase.from("events").select("*").order("day", { ascending: true }),
      ]);
      if (t) setTasks(t);
      if (n) setNotes(n);
      if (e) setEvents(e);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const toggleTask = async (id, currentDone) => {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));
    await supabase.from("tasks").update({ done: !currentDone }).eq("id", id);
  };

  const deleteTask = async (id) => {
    setTasks(ts => ts.filter(t => t.id !== id));
    await supabase.from("tasks").delete().eq("id", id);
  };

  const submitTask = async () => {
    if (!newTaskText.trim()) return;
    const newTask = { text: newTaskText, done: false, tag: newTaskTag, color: newTaskColor, due: "", due_date: newTaskDate || null };
    const { data } = await supabase.from("tasks").insert(newTask).select().single();
    if (data) setTasks(ts => [data, ...ts]);
    setNewTaskText(""); setNewTaskDate(""); setNewTaskTag("personal"); setNewTaskColor("amber");
    setAddTask(false);
  };

  const submitNote = async () => {
    if (!newNoteTitle.trim()) return;
    const now2 = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const { data } = await supabase.from("notes").insert({ title: newNoteTitle, body: newNoteBody, tag: "personal", updated_at: now2 }).select().single();
    if (data) setNotes(ns => [data, ...ns]);
    setNewNoteTitle(""); setNewNoteBody(""); setAddNote(false);
  };

  const saveEditNote = async () => {
    const now2 = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    await supabase.from("notes").update({ title: editNote.title, body: editNote.body, updated_at: now2 }).eq("id", editNote.id);
    setNotes(ns => ns.map(n => n.id === editNote.id ? { ...n, ...editNote, updated_at: now2 } : n));
    setEditNote(null); setActiveNote(null);
  };

  const deleteNote = async (id) => {
    setNotes(ns => ns.filter(n => n.id !== id));
    await supabase.from("notes").delete().eq("id", id);
    setActiveNote(null);
  };

  const submitEvent = async () => {
    if (!newEventTitle.trim() || !newEventDay) return;
    const newEv = { title: newEventTitle, time: newEventTime || "All day", day: parseInt(newEventDay), color: newEventColor };
    const { data } = await supabase.from("events").insert(newEv).select().single();
    if (data) setEvents(ev => [...ev, data].sort((a, b) => a.day - b.day));
    setNewEventTitle(""); setNewEventTime(""); setNewEventDay(""); setNewEventColor("amber");
    setAddEvent(false);
  };

  const deleteEvent = async (id) => {
    setEvents(ev => ev.filter(e => e.id !== id));
    await supabase.from("events").delete().eq("id", id);
  };

  // Filtered task groups
  const todayTasks = tasks.filter(t => t.due_date === todayStr);
  const weekTasks = tasks.filter(t => t.due_date && t.due_date >= weekStartStr && t.due_date <= weekEndStr && t.due_date !== todayStr);
  const monthTasks = tasks.filter(t => t.due_date && t.due_date >= monthStartStr && t.due_date <= monthEndStr && t.due_date > weekEndStr);
  const overdueTasks = tasks.filter(t => t.due_date && t.due_date < todayStr && !t.done);
  const noDueTasks = tasks.filter(t => !t.due_date);

  const doneTasks = tasks.filter(t => t.done).length;
  const pendingToday = todayTasks.filter(t => !t.done).length;

  const greetHour = new Date().getHours();
  const greeting = greetHour < 12 ? "Good morning 🌿" : greetHour < 17 ? "Good afternoon 🌻" : "Good evening 🌙";

  const navItems = [
    { key: "dashboard", icon: "🏡", label: "Home" },
    { key: "tasks", icon: "✏️", label: "Tasks" },
    { key: "notes", icon: "📓", label: "Notes" },
    { key: "calendar", icon: "🗓️", label: "Schedule" },
  ];

  if (loading) return (
    <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: BG, fontFamily: FONT }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>🌿</div>
        <div style={{ fontSize: 18, color: TEXT_MID, fontWeight: 700 }}>Loading your notebook…</div>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: SANS, background: BG, color: TEXT_MAIN, fontSize: 14, overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Courier+Prime:wght@400;700&display=swap" rel="stylesheet" />

      {/* Sidebar */}
      <div style={{ width: 220, background: SIDEBAR_BG, display: "flex", flexDirection: "column", padding: "24px 14px", gap: 2, flexShrink: 0, borderRight: `1.5px solid ${BORDER}` }}>
        <div style={{ padding: "0 10px 22px", fontFamily: FONT }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: TEXT_MAIN }}>📒 notebook</div>
          <div style={{ fontSize: 11, color: TEXT_SOFT, fontFamily: MONO, marginTop: 4 }}>{tasks.length} tasks · {notes.length} notes</div>
        </div>

        {navItems.map(n => (
          <div key={n.key} onClick={() => setView(n.key)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, fontSize: 13, cursor: "pointer", userSelect: "none", fontWeight: view === n.key ? 700 : 500, fontFamily: MONO, color: view === n.key ? TEXT_MAIN : TEXT_MID, background: view === n.key ? "#EDE6DC" : "transparent", borderLeft: view === n.key ? `3px solid ${ACCENT}` : "3px solid transparent", transition: "all 0.12s" }}>
            <span style={{ fontSize: 16 }}>{n.icon}</span>{n.label}
          </div>
        ))}

        <div style={{ height: 1, background: BORDER, margin: "14px 0" }} />

        <div style={{ padding: "0 10px" }}>
          <div style={{ fontSize: 10, fontFamily: MONO, color: TEXT_SOFT, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Overview</div>
          {[
            { emoji: "✅", label: `${doneTasks} done` },
            { emoji: "⏳", label: `${tasks.filter(t=>!t.done).length} pending` },
            { emoji: "⚠️", label: `${overdueTasks.length} overdue` },
            { emoji: "🗒️", label: `${notes.length} notes` },
            { emoji: "📅", label: `${events.length} events` },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 12, fontFamily: MONO, color: TEXT_MID }}><span>{s.emoji}</span>{s.label}</div>
          ))}
        </div>

        <div style={{ marginTop: "auto", padding: "14px 10px 0", borderTop: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 11, fontFamily: MONO, color: TEXT_SOFT }}>*.✦.☽.✦.☽.✦.*</div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Topbar */}
        <div style={{ padding: "22px 28px 16px", flexShrink: 0, borderBottom: `1px solid ${BORDER}`, background: BG }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, fontFamily: FONT, color: TEXT_MAIN }}>
                {view === "dashboard" ? greeting : navItems.find(n=>n.key===view)?.icon + " " + navItems.find(n=>n.key===view)?.label}
              </div>
              <div style={{ fontSize: 12, color: TEXT_SOFT, marginTop: 4, fontFamily: MONO }}>
                {DAYS[now.getDay()]}, {MONTHS[currentMonth]} {todayDate}, {currentYear}
                {pendingToday > 0 && ` · 🔔 ${pendingToday} due today`}
                {overdueTasks.length > 0 && ` · ⚠️ ${overdueTasks.length} overdue`}
              </div>
            </div>
            {view !== "dashboard" && (
              <button style={btnPrimary} onClick={() => { if (view==="tasks") setAddTask(true); if (view==="notes") setAddNote(true); if (view==="calendar") setAddTask(true); }}>
                {view === "tasks" ? "✏️ New task" : view === "notes" ? "📝 New note" : "✏️ New task"}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "22px 28px 28px", overflow: "auto" }}>

          {/* DASHBOARD */}
          {view === "dashboard" && (() => {
            // Build calendar grid for mini cal
            const firstDay = new Date(currentYear, currentMonth, 1).getDay();
            const daysInMon = new Date(currentYear, currentMonth + 1, 0).getDate();
            const calGrid = [];
            for (let i = 0; i < firstDay; i++) calGrid.push(null);
            for (let d = 1; d <= daysInMon; d++) calGrid.push(d);
            return (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>

                {/* Tasks */}
                <div style={panel}>
                  <div style={sectionLabel}><span>✏️</span> Tasks <span style={{ marginLeft: "auto", background: "#EDE6DC", color: TEXT_MID, padding: "2px 10px", borderRadius: 99, fontSize: 11 }}>{tasks.filter(t=>!t.done).length} left</span></div>
                  {tasks.length === 0 && <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO }}>nothing yet~ add something ✨</div>}
                  {tasks.slice(0, 5).map(t => <TaskRow key={t.id} t={t} onToggle={() => toggleTask(t.id, t.done)} />)}
                  <div onClick={() => setAddTask(true)} style={{ fontSize: 12, color: TEXT_SOFT, cursor: "pointer", marginTop: 12, fontFamily: MONO, fontWeight: 700 }}>+ add task</div>
                </div>

                {/* Notes */}
                <div style={panel}>
                  <div style={sectionLabel}><span>📓</span> Recent Notes</div>
                  {notes.length === 0 && <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO }}>no notes yet~ write something 🌿</div>}
                  {notes.slice(0, 3).map((n, i) => {
                    const c = COLORS[TAG_COLORS[i % 5]];
                    return (
                      <div key={n.id} onClick={() => setActiveNote(n)} style={{ background: c.bg, borderRadius: 12, padding: "12px 14px", marginBottom: 10, cursor: "pointer", border: `1.5px solid ${c.border}`, transition: "transform 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                        onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: c.text, fontFamily: FONT, marginBottom: 3 }}>{n.title}</div>
                        <div style={{ fontSize: 12, color: c.text, opacity: 0.75, lineHeight: 1.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: MONO }}>{n.body}</div>
                        <div style={{ fontSize: 10, color: c.text, opacity: 0.5, marginTop: 6, fontFamily: MONO }}>{n.updated_at}</div>
                      </div>
                    );
                  })}
                  <div onClick={() => setAddNote(true)} style={{ fontSize: 12, color: TEXT_SOFT, cursor: "pointer", fontFamily: MONO, fontWeight: 700 }}>+ new note</div>
                </div>

                {/* Mini calendar */}
                <div style={panel}>
                  <div style={sectionLabel}><span>🗓️</span> {MONTHS[currentMonth]} {currentYear}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
                    {DAYS.map(d => <div key={d} style={{ textAlign: "center", fontSize: 10, color: TEXT_SOFT, fontWeight: 700, paddingBottom: 5, fontFamily: MONO }}>{d}</div>)}
                    {calGrid.map((d, i) => {
                      const isToday = d === todayDate;
                      const hasEv = d && events.some(e => e.day === d);
                      const hasDue = d && tasks.some(t => t.due_date && new Date(t.due_date + "T00:00:00").getDate() === d);
                      return (
                        <div key={i} style={{ aspectRatio: "1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 11, borderRadius: 7, background: isToday ? ACCENT : "transparent", color: !d ? "transparent" : isToday ? "#fff" : TEXT_MAIN, fontWeight: isToday ? 700 : 400, fontFamily: MONO, position: "relative" }}>
                          {d || ""}
                          {(hasEv || hasDue) && !isToday && <span style={{ width: 4, height: 4, borderRadius: "50%", background: hasDue ? ACCENT2 : ACCENT3, marginTop: 1 }} />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Upcoming events */}
                <div style={panel}>
                  <div style={sectionLabel}><span>🌸</span> Upcoming Events</div>
                  {events.length === 0 && <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO }}>no events~ it's peaceful 🍃</div>}
                  {events.slice(0, 4).map(e => {
                    const c = COLORS[e.color] || COLORS.amber;
                    return (
                      <div key={e.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0", borderBottom: `1px dashed ${BORDER}` }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: c.bg, border: `1.5px solid ${c.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: c.text, flexShrink: 0, fontFamily: MONO }}>{e.day}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, fontFamily: MONO }}>{e.title}</div>
                          <div style={{ fontSize: 11, color: TEXT_SOFT, marginTop: 1, fontFamily: MONO }}>{e.time}</div>
                        </div>
                      </div>
                    );
                  })}
                  <div onClick={() => setAddEvent(true)} style={{ fontSize: 12, color: TEXT_SOFT, cursor: "pointer", marginTop: 12, fontFamily: MONO, fontWeight: 700 }}>+ add event</div>
                </div>

              </div>
            );
          })()}

          {/* TASKS */}
          {view === "tasks" && (
            <div style={{ ...panel, maxWidth: 620 }}>
              <div style={sectionLabel}><span>✏️</span> All Tasks <span style={{ marginLeft: "auto", background: "#EDE6DC", color: TEXT_MID, padding: "2px 10px", borderRadius: 99, fontSize: 11 }}>{tasks.filter(t=>!t.done).length} pending</span></div>
              {tasks.length === 0 && <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO }}>nothing here yet ✨</div>}
              {tasks.map(t => <TaskRow key={t.id} t={t} onToggle={() => toggleTask(t.id, t.done)} onDelete={() => deleteTask(t.id)} />)}
              <div onClick={() => setAddTask(true)} style={{ fontSize: 12, color: TEXT_SOFT, cursor: "pointer", marginTop: 14, fontFamily: MONO, fontWeight: 700 }}>+ add task</div>
            </div>
          )}

          {/* NOTES */}
          {view === "notes" && (
            <div>
              {notes.length === 0 && <div style={{ fontSize: 13, color: TEXT_SOFT, fontFamily: MONO, marginBottom: 16 }}>no notes yet 🌿</div>}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 14 }}>
                {notes.map((n, i) => {
                  const c = COLORS[TAG_COLORS[i % 5]];
                  return (
                    <div key={n.id} onClick={() => setActiveNote(n)} style={{ background: c.bg, borderRadius: 16, padding: "18px 20px", cursor: "pointer", border: `1.5px solid ${c.border}`, transition: "transform 0.15s, box-shadow 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(61,43,26,0.1)"; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                      <div style={{ fontSize: 15, fontWeight: 700, fontFamily: FONT, color: c.text, marginBottom: 8 }}>{n.title}</div>
                      <div style={{ fontSize: 12, color: c.text, opacity: 0.8, lineHeight: 1.7, fontFamily: MONO, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{n.body}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                        <Tag label={n.tag || "personal"} color={TAG_COLORS[i % 5]} small />
                        <span style={{ fontSize: 11, color: c.text, opacity: 0.5, fontFamily: MONO }}>{n.updated_at}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCHEDULE (Calendar replaced) */}
          {view === "calendar" && (
            <div style={{ maxWidth: 680 }}>
              {overdueTasks.length > 0 && (
                <SectionBlock emoji="⚠️" title="Overdue" tasks={overdueTasks} onToggle={toggleTask} onDelete={deleteTask} emptyMsg="" />
              )}
              <SectionBlock emoji="📌" title="Today" tasks={todayTasks} onToggle={toggleTask} onDelete={deleteTask} emptyMsg="nothing due today 🍃 enjoy the peace!" />
              <SectionBlock emoji="🗓️" title="This Week" tasks={weekTasks} onToggle={toggleTask} onDelete={deleteTask} emptyMsg="no tasks this week~ you're on top of things 🌿" />
              <SectionBlock emoji="🌸" title="This Month" tasks={monthTasks} onToggle={toggleTask} onDelete={deleteTask} emptyMsg="nothing planned for the rest of the month ✨" />
              {noDueTasks.length > 0 && (
                <SectionBlock emoji="🌀" title="No due date" tasks={noDueTasks} onToggle={toggleTask} onDelete={deleteTask} emptyMsg="" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {addTask && (
        <Modal title="✏️ new task" onClose={() => setAddTask(false)}>
          <input style={inputStyle} placeholder="what needs to be done?" value={newTaskText} onChange={e => setNewTaskText(e.target.value)} onKeyDown={e => e.key === "Enter" && submitTask()} autoFocus />
          <div style={{ fontSize: 11, color: TEXT_SOFT, fontFamily: MONO, marginBottom: 6, fontWeight: 700, letterSpacing: "0.05em" }}>due date 📅</div>
          <input style={inputStyle} type="date" value={newTaskDate} onChange={e => setNewTaskDate(e.target.value)} />
          <div style={{ fontSize: 11, color: TEXT_SOFT, fontFamily: MONO, marginBottom: 6, fontWeight: 700, letterSpacing: "0.05em" }}>tag</div>
          <input style={inputStyle} placeholder="e.g. work, personal, study…" value={newTaskTag} onChange={e => setNewTaskTag(e.target.value)} />
          <div style={{ fontSize: 11, color: TEXT_SOFT, fontFamily: MONO, marginBottom: 8, fontWeight: 700, letterSpacing: "0.05em" }}>color 🎨</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            {TAG_COLORS.map(name => (
              <div key={name} onClick={() => setNewTaskColor(name)} style={{ width: 26, height: 26, borderRadius: "50%", background: COLORS[name].bg, border: newTaskColor === name ? `3px solid ${COLORS[name].dot}` : `2px solid ${COLORS[name].border}`, cursor: "pointer", transition: "all 0.15s" }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button style={btnSecondary} onClick={() => setAddTask(false)}>cancel</button>
            <button style={btnPrimary} onClick={submitTask}>add task ✓</button>
          </div>
        </Modal>
      )}

      {addNote && (
        <Modal title="📝 new note" onClose={() => setAddNote(false)}>
          <input style={inputStyle} placeholder="title" value={newNoteTitle} onChange={e => setNewNoteTitle(e.target.value)} autoFocus />
          <textarea style={{ ...inputStyle, height: 110, resize: "vertical" }} placeholder="start writing…" value={newNoteBody} onChange={e => setNewNoteBody(e.target.value)} />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button style={btnSecondary} onClick={() => setAddNote(false)}>cancel</button>
            <button style={btnPrimary} onClick={submitNote}>save note 🌿</button>
          </div>
        </Modal>
      )}

      {activeNote && !editNote && (
        <Modal title={activeNote.title} onClose={() => setActiveNote(null)}>
          <div style={{ fontSize: 13, color: TEXT_MID, lineHeight: 1.8, marginBottom: 18, whiteSpace: "pre-wrap", fontFamily: MONO }}>{activeNote.body}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button style={{ ...btnSecondary, color: ACCENT3, borderColor: "#E8C4BC" }} onClick={() => deleteNote(activeNote.id)}>delete 🗑️</button>
            <button style={btnSecondary} onClick={() => setActiveNote(null)}>close</button>
            <button style={btnPrimary} onClick={() => setEditNote({ ...activeNote })}>edit ✏️</button>
          </div>
        </Modal>
      )}

      {editNote && (
        <Modal title="✏️ edit note" onClose={() => { setEditNote(null); setActiveNote(null); }}>
          <input style={inputStyle} value={editNote.title} onChange={e => setEditNote({ ...editNote, title: e.target.value })} autoFocus />
          <textarea style={{ ...inputStyle, height: 130, resize: "vertical" }} value={editNote.body} onChange={e => setEditNote({ ...editNote, body: e.target.value })} />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button style={btnSecondary} onClick={() => { setEditNote(null); setActiveNote(null); }}>cancel</button>
            <button style={btnPrimary} onClick={saveEditNote}>save 🌿</button>
          </div>
        </Modal>
      )}

      {addEvent && (
        <Modal title="📅 new event" onClose={() => setAddEvent(false)}>
          <input style={inputStyle} placeholder="event name" value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} autoFocus />
          <input style={inputStyle} placeholder="day (e.g. 15)" type="number" min="1" max="31" value={newEventDay} onChange={e => setNewEventDay(e.target.value)} />
          <input style={inputStyle} placeholder="time (e.g. 3:00 PM or All day)" value={newEventTime} onChange={e => setNewEventTime(e.target.value)} />
          <div style={{ fontSize: 11, color: TEXT_SOFT, fontFamily: MONO, marginBottom: 8, fontWeight: 700, letterSpacing: "0.05em" }}>color 🎨</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            {TAG_COLORS.map(name => (
              <div key={name} onClick={() => setNewEventColor(name)} style={{ width: 26, height: 26, borderRadius: "50%", background: COLORS[name].bg, border: newEventColor === name ? `3px solid ${COLORS[name].dot}` : `2px solid ${COLORS[name].border}`, cursor: "pointer", transition: "all 0.15s" }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button style={btnSecondary} onClick={() => setAddEvent(false)}>cancel</button>
            <button style={btnPrimary} onClick={submitEvent}>save event 🌸</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
