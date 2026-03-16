import React, { useState, useEffect, useCallback, useContext, createContext, useRef } from "react";
import { Check, Flame, Trophy, BarChart3, Settings, ChevronLeft, ChevronRight, Shield, Target, Plus, Trash2, X, RotateCcw, Calendar, TrendingUp, TrendingDown, Minus, Eye } from "lucide-react";

// ─── Theme System ────────────────────────────────────────────────────────────
const SUCCESS = "#34D399";
const DANGER = "#EF4444";

const THEMES = {
  dark: {
    GOLD: "#D4A843", GOLD_LIGHT: "#E8C96A",
    BG: "#0A0A0F", CARD_BG: "#131318", CARD_BORDER: "#1E1E28",
    MUTED: "#6B6B80", TEXT: "#E0E0E8",
    TOOLTIP_BG: "#1A1A24",
    GOLD_GLOW: "#D4A84340", GOLD_TINT: "#D4A84308",
    GOLD_BORDER: "#D4A84330", GOLD_ACCENT: "#D4A84320", GOLD_ACCENT_STRONG: "#D4A84340",
    FREEZE: "#60A5FA", STREAK_COLOR: "#F97316",
  },
  light: {
    GOLD: "#A67C00", GOLD_LIGHT: "#C49B1A",
    BG: "#F6F4F0", CARD_BG: "#FFFFFF", CARD_BORDER: "#E2DFD8",
    MUTED: "#8A8478", TEXT: "#1C1A16",
    TOOLTIP_BG: "#FFFFFF",
    GOLD_GLOW: "#A67C0030", GOLD_TINT: "#A67C000A",
    GOLD_BORDER: "#A67C0025", GOLD_ACCENT: "#A67C0012", GOLD_ACCENT_STRONG: "#A67C0030",
    FREEZE: "#3B82F6", STREAK_COLOR: "#EA580C",
  },
};

const ThemeCtx = createContext(THEMES.dark);
const useT = () => useContext(ThemeCtx);

function useSystemTheme() {
  const [dark, setDark] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)").matches : true
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const h = (e) => setDark(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return dark ? THEMES.dark : THEMES.light;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const STORAGE_KEY = "dnn-app-data";

const LEVELS = [
  { level: 1, xp: 0, title: "Starter", icon: "🌱" },
  { level: 2, xp: 200, title: "Warming Up", icon: "🔥" },
  { level: 3, xp: 500, title: "Building", icon: "🧱" },
  { level: 5, xp: 1000, title: "Disciplined", icon: "⚡" },
  { level: 7, xp: 2000, title: "Focused", icon: "🎯" },
  { level: 10, xp: 5000, title: "Consistent", icon: "💎" },
  { level: 13, xp: 10000, title: "Unstoppable", icon: "🛡️" },
  { level: 15, xp: 15000, title: "Relentless", icon: "⚔️" },
  { level: 18, xp: 25000, title: "Elite", icon: "👑" },
  { level: 20, xp: 35000, title: "Non-Negotiable", icon: "🏆" },
  { level: 25, xp: 50000, title: "Mastery", icon: "✨" },
];

const ACHIEVEMENTS = [
  { id: "streak_3", name: "Getting Started", desc: "3-day streak", icon: "🔥", check: (s) => s.currentStreak >= 3 },
  { id: "streak_7", name: "Week Warrior", desc: "7-day streak", icon: "⚡", check: (s) => s.currentStreak >= 7 },
  { id: "streak_14", name: "Fortnight Force", desc: "14-day streak", icon: "💪", check: (s) => s.currentStreak >= 14 },
  { id: "streak_30", name: "Monthly Master", desc: "30-day streak", icon: "🏅", check: (s) => s.currentStreak >= 30 },
  { id: "streak_60", name: "Habit Forged", desc: "60-day streak", icon: "🛡️", check: (s) => s.currentStreak >= 60 },
  { id: "streak_90", name: "Quarter King", desc: "90-day streak", icon: "👑", check: (s) => s.currentStreak >= 90 },
  { id: "streak_365", name: "Year of Iron", desc: "365-day streak", icon: "✨", check: (s) => s.currentStreak >= 365 },
  { id: "perfect_1", name: "Perfect Day", desc: "First 100% day", icon: "⭐", check: (s) => s.perfectDays >= 1 },
  { id: "perfect_10", name: "Decathlon", desc: "10 perfect days", icon: "🎯", check: (s) => s.perfectDays >= 10 },
  { id: "perfect_50", name: "Half Century", desc: "50 perfect days", icon: "💎", check: (s) => s.perfectDays >= 50 },
  { id: "perfect_100", name: "Centurion", desc: "100 perfect days", icon: "🏆", check: (s) => s.perfectDays >= 100 },
  { id: "checks_100", name: "First Hundred", desc: "100 total check-offs", icon: "📋", check: (s) => s.totalChecks >= 100 },
  { id: "checks_500", name: "Five Hundred Club", desc: "500 total check-offs", icon: "🎖️", check: (s) => s.totalChecks >= 500 },
  { id: "checks_1000", name: "Thousand Strong", desc: "1000 total check-offs", icon: "💫", check: (s) => s.totalChecks >= 1000 },
  { id: "xp_1000", name: "XP Milestone", desc: "Earn 1000 XP", icon: "⚡", check: (s) => s.totalXP >= 1000 },
  { id: "xp_10000", name: "XP Legend", desc: "Earn 10,000 XP", icon: "🌟", check: (s) => s.totalXP >= 10000 },
  { id: "chapter_a", name: "A+ Month", desc: "Get an A grade chapter", icon: "📖", check: (s) => s.bestChapterGrade === "A" },
];

const DEFAULT_HABITS = {
  personal: [
    { id: "p1", name: "Morning Routine", active: true },
    { id: "p2", name: "Exercise", active: true },
    { id: "p3", name: "Reading / Learning", active: true },
    { id: "p4", name: "Mindset / Gratitude", active: true },
    { id: "p5", name: "Sleep Discipline", active: true },
  ],
  business: [
    { id: "b1", name: "Revenue Activity", active: true },
    { id: "b2", name: "Content / Thought Leadership", active: true },
    { id: "b3", name: "Networking / Outreach", active: true },
    { id: "b4", name: "Team Check-in", active: true },
    { id: "b5", name: "Strategic Planning", active: true },
  ],
};

// ─── Utilities ───────────────────────────────────────────────────────────────
const dateKey = (d) => {
  const est = new Date(d.toLocaleString("en-US", { timeZone: "America/New_York" }));
  return `${est.getFullYear()}-${String(est.getMonth() + 1).padStart(2, "0")}-${String(est.getDate()).padStart(2, "0")}`;
};
const today = () => dateKey(new Date());
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const monthName = (m) => ["January","February","March","April","May","June","July","August","September","October","November","December"][m];

function getLevel(xp) {
  let current = LEVELS[0], next = LEVELS[1];
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xp) { current = LEVELS[i]; next = LEVELS[i + 1] || null; break; }
  }
  return { current, next };
}

function getChapterGrade(pct) {
  if (pct >= 90) return "A"; if (pct >= 80) return "B"; if (pct >= 70) return "C"; if (pct >= 60) return "D"; return "F";
}
const gradeColors = { A: "#34D399", B: "#60A5FA", C: "#FBBF24", D: "#F97316", F: "#EF4444" };

function initState() {
  return {
    habits: JSON.parse(JSON.stringify(DEFAULT_HABITS)),
    logs: {}, totalXP: 0, currentStreak: 0, longestStreak: 0,
    lastQualifyingDate: null, streakFreezes: 1, perfectDays: 0,
    totalChecks: 0, achievements: [], chapters: [],
  };
}

// ─── Storage (localStorage for standalone PWA) ──────────────────────────────
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...initState(), ...JSON.parse(raw) };
  } catch (e) {}
  return initState();
}
function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
}

// ─── Shared Components ──────────────────────────────────────────────────────

function GoldGradientText({ children, className = "" }) {
  const t = useT();
  return (
    <span className={className} style={{
      background: `linear-gradient(135deg, ${t.GOLD} 0%, ${t.GOLD_LIGHT} 50%, ${t.GOLD} 100%)`,
      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
    }}>{children}</span>
  );
}

function ProgressRing({ pct, size = 80, stroke = 6, children }) {
  const t = useT();
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r, offset = circ - (pct / 100) * circ;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={t.CARD_BORDER} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={t.GOLD} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function XPBar({ current, next }) {
  const t = useT();
  if (!next) return <div className="text-xs font-bold" style={{ color: t.GOLD }}>MAX LEVEL</div>;
  const prevXp = LEVELS.find(l => l.xp <= current && LEVELS[LEVELS.indexOf(l) + 1]?.xp > current)?.xp || 0;
  const progress = ((current - prevXp) / (next.xp - prevXp)) * 100;
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1" style={{ color: t.MUTED }}>
        <span>{current.toLocaleString()} XP</span><span>{next.xp.toLocaleString()} XP</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: t.CARD_BORDER }}>
        <div className="h-full rounded-full" style={{
          width: `${Math.min(progress, 100)}%`,
          background: `linear-gradient(90deg, ${t.GOLD}, ${t.GOLD_LIGHT})`,
          transition: "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

function HabitCheckbox({ checked, onToggle, animating }) {
  const t = useT();
  return (
    <button onClick={onToggle} className="relative flex items-center justify-center rounded-lg transition-all duration-200"
      style={{
        width: 36, height: 36,
        background: checked ? `linear-gradient(135deg, ${t.GOLD}, ${t.GOLD_LIGHT})` : t.CARD_BG,
        border: `2px solid ${checked ? t.GOLD : t.CARD_BORDER}`,
        transform: animating ? "scale(1.2)" : "scale(1)",
        boxShadow: checked ? `0 0 12px ${t.GOLD_GLOW}` : "none",
      }}>
      {checked && <Check size={18} color={t.BG} strokeWidth={3} />}
    </button>
  );
}

function TabBar({ active, onChange }) {
  const t = useT();
  const tabs = [
    { id: "today", icon: Target, label: "Today" },
    { id: "stats", icon: BarChart3, label: "Stats" },
    { id: "achievements", icon: Trophy, label: "Badges" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-around py-2 px-4 border-t z-50"
      style={{ background: t.BG, borderColor: t.CARD_BORDER, paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}>
      {tabs.map(tb => (
        <button key={tb.id} onClick={() => onChange(tb.id)}
          className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all"
          style={{ color: active === tb.id ? t.GOLD : t.MUTED }}>
          <tb.icon size={20} />
          <span className="text-xs font-medium">{tb.label}</span>
        </button>
      ))}
    </div>
  );
}

function FloatingXP({ amount, x, y }) {
  const t = useT();
  return (
    <div className="fixed pointer-events-none font-bold text-sm z-50"
      style={{ left: x, top: y, color: t.GOLD_LIGHT, animation: "floatUp 1s ease-out forwards" }}>
      +{amount} XP
    </div>
  );
}

// ─── Today Screen ───────────────────────────────────────────────────────────

function YesterdayToast({ data }) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const shownDateRef = useRef(null);

  useEffect(() => {
    const todayStr = today();
    if (shownDateRef.current === todayStr || dismissed) return;
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = dateKey(yesterday);
    const yesterdayLog = data.logs[yesterdayStr];
    if (!yesterdayLog) return;
    const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];
    const completed = allHabits.filter(h => yesterdayLog[h.id]).length;
    if (completed === 0) return;
    shownDateRef.current = todayStr;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [data, dismissed]);

  if (!visible || dismissed) return null;

  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = dateKey(yesterday);
  const yesterdayLog = data.logs[yesterdayStr] || {};
  const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];
  const completed = allHabits.filter(h => yesterdayLog[h.id]).length;
  const total = allHabits.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const msg = pct === 100 ? "Perfect day!" : pct >= 80 ? "Strong day!" : pct >= 50 ? "Keep building!" : "New day, fresh start!";

  return (
    <div onClick={() => setDismissed(true)}
      className="mb-4 p-3 rounded-xl cursor-pointer transition-all"
      style={{ background: `linear-gradient(135deg, ${t.GOLD_ACCENT_STRONG}, ${t.GOLD_TINT})`, border: `1px solid ${t.GOLD_BORDER}` }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">{pct === 100 ? "🏆" : pct >= 80 ? "🔥" : "📊"}</span>
          <span className="text-xs font-semibold" style={{ color: t.GOLD }}>Yesterday: {completed}/{total} ({pct}%) — {msg}</span>
        </div>
        <X size={14} color={t.MUTED} />
      </div>
    </div>
  );
}

function TodayScreen({ data, setData, onXPFloat }) {
  const t = useT();
  const [animatingId, setAnimatingId] = useState(null);
  const [, forceUpdate] = useState(0);
  const dateRef = useRef(today());

  // Auto-detect day change via visibility + interval
  useEffect(() => {
    const checkDate = () => {
      const now = today();
      if (now !== dateRef.current) {
        dateRef.current = now;
        forceUpdate(n => n + 1);
      }
    };
    const handleVisibility = () => { if (document.visibilityState === "visible") checkDate(); };
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(checkDate, 60000);
    return () => { document.removeEventListener("visibilitychange", handleVisibility); clearInterval(interval); };
  }, []);

  const todayStr = today();
  const todayLogs = data.logs[todayStr] || {};
  const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];
  const totalActive = allHabits.length;
  const completedCount = allHabits.filter(h => todayLogs[h.id]).length;
  const pct = totalActive > 0 ? Math.round((completedCount / totalActive) * 100) : 0;
  const dps = completedCount * 5;
  const { current, next } = getLevel(data.totalXP);

  const toggle = useCallback((habitId, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wasChecked = todayLogs[habitId];
    const newLogs = { ...data.logs };
    if (!newLogs[todayStr]) newLogs[todayStr] = {};
    newLogs[todayStr][habitId] = !wasChecked;

    let xpDelta = wasChecked ? -10 : 10;
    const newAllChecked = allHabits.every(h => h.id === habitId ? !wasChecked : newLogs[todayStr][h.id]);
    const wasAllChecked = allHabits.every(h => todayLogs[h.id]);
    if (newAllChecked && !wasAllChecked) xpDelta += 50;
    if (!newAllChecked && wasAllChecked) xpDelta -= 50;

    const newTotalChecks = data.totalChecks + (wasChecked ? -1 : 1);
    const newPerfectDays = data.perfectDays + (newAllChecked && !wasAllChecked ? 1 : 0) - (!newAllChecked && wasAllChecked ? 1 : 0);
    const newXP = Math.max(0, data.totalXP + xpDelta);

    let streak = data.currentStreak, lastQ = data.lastQualifyingDate;
    const newCompletedCount = allHabits.filter(h => h.id === habitId ? !wasChecked : newLogs[todayStr]?.[h.id]).length;
    const newPct = totalActive > 0 ? (newCompletedCount / totalActive) * 100 : 0;
    if (newPct >= 80 && lastQ !== todayStr) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      if (lastQ === dateKey(yesterday) || streak === 0) streak += 1; else streak = 1;
      lastQ = todayStr;
    }

    if (!wasChecked) {
      setAnimatingId(habitId); setTimeout(() => setAnimatingId(null), 300);
      if (xpDelta > 0) onXPFloat(xpDelta, rect.left + 18, rect.top - 10);
    }

    const stats = { currentStreak: streak, perfectDays: newPerfectDays, totalChecks: newTotalChecks, totalXP: newXP, bestChapterGrade: "F" };
    const newAchievements = [...data.achievements];
    ACHIEVEMENTS.forEach(a => { if (!newAchievements.includes(a.id) && a.check(stats)) newAchievements.push(a.id); });

    setData({ ...data, logs: newLogs, totalXP: newXP, totalChecks: newTotalChecks, perfectDays: newPerfectDays,
      currentStreak: streak, longestStreak: Math.max(data.longestStreak, streak), lastQualifyingDate: lastQ, achievements: newAchievements });
  }, [data, todayLogs, allHabits, todayStr, totalActive, onXPFloat, setData]);

  const renderSection = (title, habits, emoji) => (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="text-base">{emoji}</span>
        <span className="text-sm font-semibold tracking-wide uppercase" style={{ color: t.MUTED }}>{title}</span>
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: t.CARD_BORDER, color: t.MUTED }}>
          {habits.filter(h => todayLogs[h.id]).length}/{habits.length}
        </span>
      </div>
      <div className="space-y-2">
        {habits.map(h => (
          <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl transition-all"
            style={{ background: todayLogs[h.id] ? t.GOLD_TINT : t.CARD_BG, border: `1px solid ${todayLogs[h.id] ? t.GOLD_BORDER : t.CARD_BORDER}` }}>
            <HabitCheckbox checked={!!todayLogs[h.id]} onToggle={(e) => toggle(h.id, e)} animating={animatingId === h.id} />
            <span className="flex-1 text-sm font-medium" style={{
              color: todayLogs[h.id] ? t.GOLD : t.TEXT,
              textDecoration: todayLogs[h.id] ? "line-through" : "none", opacity: todayLogs[h.id] ? 0.7 : 1,
            }}>{h.name}</span>
            <span className="text-xs font-mono" style={{ color: t.MUTED }}>+10</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="pb-4">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="text-xs font-medium tracking-widest uppercase mb-1" style={{ color: t.MUTED }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
          </div>
          <GoldGradientText className="text-2xl font-bold tracking-tight">Daily Non-Negotiables</GoldGradientText>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
          <Flame size={14} color={data.currentStreak > 0 ? t.STREAK_COLOR : t.MUTED} />
          <span className="text-xs font-bold" style={{ color: data.currentStreak > 0 ? t.STREAK_COLOR : t.MUTED }}>{data.currentStreak}</span>
        </div>
      </div>

      <YesterdayToast data={data} />

      <div className="flex items-center gap-5 p-4 rounded-2xl mb-6" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <ProgressRing pct={pct} size={76} stroke={5}>
          <div className="text-lg font-bold" style={{ color: t.TEXT }}>{pct}%</div>
        </ProgressRing>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base">{current.icon}</span>
            <span className="text-sm font-semibold" style={{ color: t.TEXT }}>Level {current.level}</span>
            <span className="text-xs" style={{ color: t.MUTED }}>· {current.title}</span>
          </div>
          <XPBar current={data.totalXP} next={next} />
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Flame size={12} color={t.GOLD} />
              <span className="text-xs" style={{ color: t.MUTED }}>DPS: <strong style={{ color: t.GOLD }}>{dps}/50</strong></span>
            </div>
            {pct === 100 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: t.GOLD_ACCENT, color: t.GOLD }}>🎯 PERFECT +50 XP</span>
            )}
          </div>
        </div>
      </div>

      {data.streakFreezes > 0 && (
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
          <Shield size={14} color={t.FREEZE} />
          <span className="text-xs" style={{ color: t.MUTED }}>Streak Freezes: <strong style={{ color: t.FREEZE }}>{data.streakFreezes}</strong></span>
        </div>
      )}

      {renderSection("Personal", data.habits.personal.filter(h => h.active), "🧠")}
      {renderSection("Business", data.habits.business.filter(h => h.active), "💼")}
    </div>
  );
}

// ─── Stats Screen ───────────────────────────────────────────────────────────

function DayDetailModal({ dateStr, data, onClose }) {
  const t = useT();
  const log = data.logs[dateStr] || {};
  const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];
  const completed = allHabits.filter(h => log[h.id]).length;
  const total = allHabits.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const d = new Date(dateStr + "T12:00:00");
  const label = d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.5)" }} />
      <div className="relative w-full max-w-lg rounded-t-2xl p-5 pb-8 max-h-[70vh] overflow-y-auto"
        style={{ background: t.BG, border: `1px solid ${t.CARD_BORDER}` }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm font-semibold" style={{ color: t.TEXT }}>{label}</div>
            <div className="text-xs" style={{ color: t.MUTED }}>{completed}/{total} completed ({pct}%)</div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ background: t.CARD_BG }}>
            <X size={18} color={t.MUTED} />
          </button>
        </div>
        {total === 0 ? (
          <div className="text-sm text-center py-6" style={{ color: t.MUTED }}>No habits tracked this day</div>
        ) : (
          <div className="space-y-2">
            {[
              { title: "Personal", emoji: "🧠", habits: data.habits.personal.filter(h => h.active) },
              { title: "Business", emoji: "💼", habits: data.habits.business.filter(h => h.active) },
            ].map(section => (
              <div key={section.title}>
                <div className="flex items-center gap-2 mb-2 mt-3">
                  <span className="text-sm">{section.emoji}</span>
                  <span className="text-xs font-semibold uppercase" style={{ color: t.MUTED }}>{section.title}</span>
                </div>
                {section.habits.map(h => (
                  <div key={h.id} className="flex items-center gap-3 p-2.5 rounded-xl mb-1"
                    style={{ background: log[h.id] ? t.GOLD_TINT : t.CARD_BG, border: `1px solid ${log[h.id] ? t.GOLD_BORDER : t.CARD_BORDER}` }}>
                    <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                      style={{ background: log[h.id] ? `${t.GOLD}20` : `${DANGER}15`, border: `1px solid ${log[h.id] ? t.GOLD : DANGER}40` }}>
                      {log[h.id] ? <Check size={12} color={t.GOLD} /> : <X size={12} color={DANGER} />}
                    </div>
                    <span className="text-sm" style={{ color: log[h.id] ? t.GOLD : t.MUTED, textDecoration: log[h.id] ? "none" : "none" }}>{h.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatsScreen({ data }) {
  const t = useT();
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);
  const days = daysInMonth(viewYear, viewMonth);
  const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];
  const totalActive = allHabits.length;

  const dailyData = [];
  for (let d = 1; d <= days; d++) {
    const dk = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const log = data.logs[dk] || {};
    const completed = allHabits.filter(h => log[h.id]).length;
    dailyData.push({ day: d, dk, pct: totalActive > 0 ? Math.round((completed / totalActive) * 100) : 0, completed, total: totalActive });
  }

  const daysWithData = dailyData.filter(d => d.completed > 0);
  const monthAvg = daysWithData.length > 0 ? Math.round(daysWithData.reduce((s, d) => s + d.pct, 0) / daysWithData.length) : 0;
  const perfectDaysThisMonth = dailyData.filter(d => d.pct === 100).length;
  const monthGrade = getChapterGrade(monthAvg);

  const habitStats = allHabits.map(h => {
    let count = 0;
    for (let d = 1; d <= days; d++) {
      const dk = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      if (data.logs[dk]?.[h.id]) count++;
    }
    return { ...h, count, pct: days > 0 ? Math.round((count / days) * 100) : 0 };
  }).sort((a, b) => b.pct - a.pct);

  // Last 7 days data
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dk = dateKey(d);
    const log = data.logs[dk] || {};
    const completed = allHabits.filter(h => log[h.id]).length;
    last7.push({
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      fullDay: d.toLocaleDateString("en-US", { weekday: "long" }),
      pct: totalActive > 0 ? Math.round((completed / totalActive) * 100) : 0,
      completed, total: totalActive,
    });
  }
  const avg7 = last7.length > 0 ? Math.round(last7.reduce((s, d) => s + d.pct, 0) / last7.length) : 0;

  // Previous 7 days (week before last)
  const prev7 = [];
  for (let i = 13; i >= 7; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const log = data.logs[dateKey(d)] || {};
    prev7.push(totalActive > 0 ? Math.round((allHabits.filter(h => log[h.id]).length / totalActive) * 100) : 0);
  }
  const avgPrev7 = prev7.length > 0 ? Math.round(prev7.reduce((s, p) => s + p, 0) / prev7.length) : 0;
  const weekDiff = avg7 - avgPrev7;

  // Best and worst day this week
  const bestDay = last7.reduce((best, d) => d.pct > best.pct ? d : best, last7[0]);
  const worstDay = last7.reduce((worst, d) => d.pct < worst.pct ? d : worst, last7[0]);

  // Most skipped habit (last 7 days)
  const habitWeekStats = allHabits.map(h => {
    let checked = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      if (data.logs[dateKey(d)]?.[h.id]) checked++;
    }
    return { name: h.name, checked, pct: Math.round((checked / 7) * 100) };
  });
  const mostSkipped = habitWeekStats.length > 0 ? habitWeekStats.reduce((worst, h) => h.pct < worst.pct ? h : worst, habitWeekStats[0]) : null;

  const last30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const log = data.logs[dateKey(d)] || {};
    last30.push(totalActive > 0 ? Math.round((allHabits.filter(h => log[h.id]).length / totalActive) * 100) : 0);
  }
  const avg30 = last30.length > 0 ? Math.round(last30.reduce((s, p) => s + p, 0) / last30.length) : 0;
  const trendDir = avg7 > avg30 ? "up" : avg7 < avg30 ? "down" : "flat";

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); } else setViewMonth(viewMonth - 1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); } else setViewMonth(viewMonth + 1); };
  const heatColor = (pct) => {
    if (pct === 0) return t.CARD_BORDER;
    if (pct < 40) return t.GOLD_ACCENT;
    if (pct < 70) return t.GOLD_ACCENT_STRONG;
    if (pct < 90) return `${t.GOLD}90`;
    return t.GOLD;
  };
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  return (
    <div className="pb-4">
      <GoldGradientText className="text-xl font-bold mb-5 block">Stats & Trends</GoldGradientText>

      {/* Weekly Digest */}
      <div className="p-4 rounded-2xl mb-5" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-semibold tracking-wide uppercase" style={{ color: t.MUTED }}>Weekly Digest</div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: weekDiff >= 0 ? `${SUCCESS}15` : `${DANGER}15`, color: weekDiff >= 0 ? SUCCESS : DANGER }}>
            {weekDiff >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {weekDiff >= 0 ? "+" : ""}{weekDiff}% vs last week
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="p-2 rounded-lg text-center" style={{ background: t.BG }}>
            <div className="text-lg font-bold" style={{ color: t.GOLD }}>{avg7}%</div>
            <div className="text-xs" style={{ color: t.MUTED }}>This Week</div>
          </div>
          <div className="p-2 rounded-lg text-center" style={{ background: t.BG }}>
            <div className="text-sm font-bold" style={{ color: SUCCESS }}>{bestDay.fullDay}</div>
            <div className="text-xs" style={{ color: t.MUTED }}>Best ({bestDay.pct}%)</div>
          </div>
          <div className="p-2 rounded-lg text-center" style={{ background: t.BG }}>
            <div className="text-sm font-bold" style={{ color: worstDay.pct > 0 ? t.STREAK_COLOR : DANGER }}>{worstDay.fullDay}</div>
            <div className="text-xs" style={{ color: t.MUTED }}>Weakest ({worstDay.pct}%)</div>
          </div>
        </div>
        {mostSkipped && mostSkipped.pct < 100 && (
          <div className="flex items-center gap-2 p-2 rounded-lg" style={{ background: `${DANGER}08`, border: `1px solid ${DANGER}20` }}>
            <Target size={14} color={DANGER} />
            <span className="text-xs" style={{ color: t.TEXT }}>
              Most skipped: <strong style={{ color: DANGER }}>{mostSkipped.name}</strong> ({mostSkipped.checked}/7 days)
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[{ v: `${avg7}%`, l: "7-Day Avg" }, { v: `${avg30}%`, l: "30-Day Avg" }].map((x, i) => (
          <div key={i} className="p-3 rounded-xl text-center" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
            <div className="text-lg font-bold" style={{ color: t.TEXT }}>{x.v}</div>
            <div className="text-xs" style={{ color: t.MUTED }}>{x.l}</div>
          </div>
        ))}
        <div className="p-3 rounded-xl text-center" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
          <div className="flex items-center justify-center gap-1">
            {trendDir === "up" && <TrendingUp size={16} color={SUCCESS} />}
            {trendDir === "down" && <TrendingDown size={16} color={DANGER} />}
            {trendDir === "flat" && <Minus size={16} color={t.MUTED} />}
          </div>
          <div className="text-xs" style={{ color: t.MUTED }}>Trend</div>
        </div>
      </div>

      <div className="p-4 rounded-2xl mb-5" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <div className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: t.MUTED }}>Last 7 Days</div>
        <div className="flex items-end justify-between gap-2" style={{ height: 100 }}>
          {last7.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-mono" style={{ color: d.pct >= 80 ? t.GOLD : t.MUTED }}>{d.pct}%</span>
              <div className="w-full rounded-t-md" style={{
                height: `${Math.max(d.pct * 0.7, 2)}px`,
                background: d.pct >= 80 ? `linear-gradient(180deg, ${t.GOLD_LIGHT}, ${t.GOLD})` : t.CARD_BORDER,
              }} />
              <span className="text-xs" style={{ color: t.MUTED }}>{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl mb-5" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <div className="flex items-center justify-between mb-3">
          <button onClick={prevMonth} style={{ color: t.MUTED }}><ChevronLeft size={18} /></button>
          <div className="text-center">
            <span className="text-sm font-semibold" style={{ color: t.TEXT }}>{monthName(viewMonth)} {viewYear}</span>
            <div className="text-xs" style={{ color: t.MUTED }}>Tap a day to see details</div>
          </div>
          <button onClick={nextMonth} style={{ color: t.MUTED }}><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["S","M","T","W","T","F","S"].map((d,i) => <div key={i} className="text-center text-xs py-1" style={{ color: t.MUTED }}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
          {dailyData.map((d, i) => (
            <div key={i} className="aspect-square rounded-md flex items-center justify-center text-xs font-mono relative cursor-pointer active:scale-95 transition-transform"
              onClick={() => d.completed > 0 && setSelectedDay(d.dk)}
              style={{ background: heatColor(d.pct), color: d.pct >= 70 ? t.BG : t.MUTED }}>
              {d.day}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: `1px solid ${t.CARD_BORDER}` }}>
          <span className="text-xs" style={{ color: t.MUTED }}>Avg: <strong style={{ color: t.TEXT }}>{monthAvg}%</strong></span>
          <span className="text-xs" style={{ color: t.MUTED }}>Perfect: <strong style={{ color: t.GOLD }}>{perfectDaysThisMonth}</strong></span>
          <span className="text-sm font-bold px-2 py-0.5 rounded" style={{ background: `${gradeColors[monthGrade]}20`, color: gradeColors[monthGrade] }}>{monthGrade}</span>
        </div>
      </div>

      {selectedDay && <DayDetailModal dateStr={selectedDay} data={data} onClose={() => setSelectedDay(null)} />}

      <div className="p-4 rounded-2xl mb-5" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <div className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: t.MUTED }}>Habit Breakdown</div>
        <div className="space-y-3">
          {habitStats.map(h => (
            <div key={h.id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs" style={{ color: t.TEXT }}>{h.name}</span>
                <span className="text-xs font-mono" style={{ color: h.pct >= 70 ? t.GOLD : t.MUTED }}>{h.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: t.CARD_BORDER }}>
                <div className="h-full rounded-full" style={{
                  width: `${h.pct}%`,
                  background: h.pct >= 80 ? `linear-gradient(90deg, ${t.GOLD}, ${t.GOLD_LIGHT})` : h.pct >= 50 ? "#FBBF24" : DANGER,
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { v: data.totalXP.toLocaleString(), l: "Total XP", c: t.GOLD },
          { v: data.totalChecks, l: "Check-offs", c: t.TEXT },
          { v: data.longestStreak, l: "Best Streak", c: t.STREAK_COLOR },
          { v: data.perfectDays, l: "Perfect Days", c: SUCCESS },
        ].map((x, i) => (
          <div key={i} className="p-3 rounded-xl text-center" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
            <div className="text-lg font-bold" style={{ color: x.c }}>{x.v}</div>
            <div className="text-xs" style={{ color: t.MUTED }}>{x.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Achievements Screen ────────────────────────────────────────────────────

function AchievementsScreen({ data }) {
  const t = useT();
  const { current, next } = getLevel(data.totalXP);
  const unlocked = data.achievements || [];
  const allHabits = [...data.habits.personal.filter(h => h.active), ...data.habits.business.filter(h => h.active)];

  const chaptersMap = {};
  Object.keys(data.logs).forEach(dk => {
    const [y, m] = dk.split("-"); const key = `${y}-${m}`;
    if (!chaptersMap[key]) chaptersMap[key] = { year: parseInt(y), month: parseInt(m) - 1, totalCompleted: 0, totalPossible: 0 };
    allHabits.forEach(h => { chaptersMap[key].totalPossible++; if (data.logs[dk][h.id]) chaptersMap[key].totalCompleted++; });
  });
  const chapters = Object.values(chaptersMap).sort((a, b) => b.year - a.year || b.month - a.month).map(ch => ({
    ...ch, pct: ch.totalPossible > 0 ? Math.round((ch.totalCompleted / ch.totalPossible) * 100) : 0,
    grade: getChapterGrade(ch.totalPossible > 0 ? Math.round((ch.totalCompleted / ch.totalPossible) * 100) : 0),
  }));

  return (
    <div className="pb-4">
      <GoldGradientText className="text-xl font-bold mb-5 block">Achievements</GoldGradientText>

      <div className="p-5 rounded-2xl mb-6 text-center" style={{ background: t.CARD_BG, border: `1px solid ${t.GOLD_ACCENT_STRONG}`, boxShadow: `0 0 30px ${t.GOLD_GLOW}` }}>
        <div className="text-4xl mb-2">{current.icon}</div>
        <GoldGradientText className="text-2xl font-bold">Level {current.level}</GoldGradientText>
        <div className="text-sm mt-1" style={{ color: t.MUTED }}>{current.title}</div>
        <div className="mt-3 max-w-xs mx-auto"><XPBar current={data.totalXP} next={next} /></div>
      </div>

      <div className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: t.MUTED }}>Badges ({unlocked.length}/{ACHIEVEMENTS.length})</div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {ACHIEVEMENTS.map(a => {
          const on = unlocked.includes(a.id);
          return (
            <div key={a.id} className="p-3 rounded-xl text-center" style={{
              background: on ? t.GOLD_TINT : t.CARD_BG, border: `1px solid ${on ? t.GOLD_ACCENT_STRONG : t.CARD_BORDER}`, opacity: on ? 1 : 0.4,
            }}>
              <div className="text-2xl mb-1">{on ? a.icon : "🔒"}</div>
              <div className="text-xs font-semibold" style={{ color: on ? t.GOLD : t.MUTED }}>{a.name}</div>
              <div className="text-xs mt-0.5" style={{ color: t.MUTED }}>{a.desc}</div>
            </div>
          );
        })}
      </div>

      <div className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: t.MUTED }}>Monthly Chapters</div>
      {chapters.length === 0 ? (
        <div className="p-4 rounded-xl text-center text-sm" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}`, color: t.MUTED }}>
          Complete your first month to seal a chapter
        </div>
      ) : (
        <div className="space-y-2">
          {chapters.map((ch, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
              <span className="text-xl font-bold px-2 py-1 rounded" style={{ background: `${gradeColors[ch.grade]}20`, color: gradeColors[ch.grade] }}>{ch.grade}</span>
              <div className="flex-1">
                <div className="text-sm font-semibold" style={{ color: t.TEXT }}>{monthName(ch.month)} {ch.year}</div>
                <div className="text-xs" style={{ color: t.MUTED }}>{ch.totalCompleted}/{ch.totalPossible} · {ch.pct}%</div>
              </div>
              <Calendar size={16} color={t.MUTED} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Settings Screen ────────────────────────────────────────────────────────

function SettingsScreen({ data, setData }) {
  const t = useT();
  const [editingCategory, setEditingCategory] = useState(null);
  const [newHabitName, setNewHabitName] = useState("");

  const updateHabitName = (cat, id, name) => {
    const h = { ...data.habits }; h[cat] = h[cat].map(x => x.id === id ? { ...x, name } : x); setData({ ...data, habits: h });
  };
  const toggleHabit = (cat, id) => {
    const h = { ...data.habits }; h[cat] = h[cat].map(x => x.id === id ? { ...x, active: !x.active } : x); setData({ ...data, habits: h });
  };
  const addHabit = (cat) => {
    if (!newHabitName.trim()) return;
    const h = { ...data.habits }; h[cat] = [...h[cat], { id: `${cat[0]}${Date.now()}`, name: newHabitName.trim(), active: true }];
    setData({ ...data, habits: h }); setNewHabitName(""); setEditingCategory(null);
  };
  const removeHabit = (cat, id) => {
    const h = { ...data.habits }; h[cat] = h[cat].filter(x => x.id !== id); setData({ ...data, habits: h });
  };
  const resetAll = () => { if (confirm("Reset ALL data? This cannot be undone.")) setData(initState()); };

  const renderList = (cat, title, emoji) => (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span>{emoji}</span><span className="text-sm font-semibold" style={{ color: t.TEXT }}>{title}</span>
        </div>
        <button onClick={() => setEditingCategory(editingCategory === cat ? null : cat)}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs" style={{ background: t.CARD_BORDER, color: t.MUTED }}>
          <Plus size={12} /> Add
        </button>
      </div>
      <div className="space-y-2">
        {data.habits[cat].map(h => (
          <div key={h.id} className="flex items-center gap-2 p-3 rounded-xl" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
            <button onClick={() => toggleHabit(cat, h.id)}
              className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
              style={{ background: h.active ? `${SUCCESS}20` : `${DANGER}20`, border: `1px solid ${h.active ? SUCCESS : DANGER}` }}>
              {h.active ? <Check size={12} color={SUCCESS} /> : <X size={12} color={DANGER} />}
            </button>
            <input value={h.name} onChange={(e) => updateHabitName(cat, h.id, e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none" style={{ color: h.active ? t.TEXT : t.MUTED }} />
            <button onClick={() => removeHabit(cat, h.id)} className="p-1 rounded opacity-50 hover:opacity-100">
              <Trash2 size={14} color={DANGER} />
            </button>
          </div>
        ))}
      </div>
      {editingCategory === cat && (
        <div className="flex items-center gap-2 mt-2">
          <input value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit(cat)} placeholder="New habit name..." autoFocus
            className="flex-1 p-2 rounded-lg text-sm outline-none"
            style={{ background: t.CARD_BG, border: `1px solid ${t.GOLD_ACCENT_STRONG}`, color: t.TEXT }} />
          <button onClick={() => addHabit(cat)} className="px-3 py-2 rounded-lg text-xs font-bold"
            style={{ background: `linear-gradient(135deg, ${t.GOLD}, ${t.GOLD_LIGHT})`, color: t.BG }}>Add</button>
        </div>
      )}
    </div>
  );

  return (
    <div className="pb-4">
      <GoldGradientText className="text-xl font-bold mb-5 block">Settings</GoldGradientText>
      {renderList("personal", "Personal Non-Negotiables", "🧠")}
      {renderList("business", "Business Non-Negotiables", "💼")}

      <div className="p-4 rounded-2xl mb-5" style={{ background: t.CARD_BG, border: `1px solid ${t.CARD_BORDER}` }}>
        <div className="flex items-center gap-2">
          <Shield size={18} color={t.FREEZE} />
          <div>
            <div className="text-sm font-semibold" style={{ color: t.TEXT }}>Streak Freezes</div>
            <div className="text-xs" style={{ color: t.MUTED }}>Available: {data.streakFreezes} (earn 1/week)</div>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl" style={{ background: t.CARD_BG, border: `1px solid ${DANGER}30` }}>
        <div className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: DANGER }}>Danger Zone</div>
        <button onClick={resetAll} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
          style={{ background: `${DANGER}15`, color: DANGER, border: `1px solid ${DANGER}30` }}>
          <RotateCcw size={14} /> Reset All Data
        </button>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const theme = useSystemTheme();
  const [data, setData] = useState(() => loadData());
  const [tab, setTab] = useState("today");
  const [xpFloats, setXpFloats] = useState([]);

  useEffect(() => { saveData(data); }, [data]);

  const handleXPFloat = useCallback((amount, x, y) => {
    const id = Date.now();
    setXpFloats(prev => [...prev, { id, amount, x, y }]);
    setTimeout(() => setXpFloats(prev => prev.filter(f => f.id !== id)), 1000);
  }, []);

  return (
    <ThemeCtx.Provider value={theme}>
      <div className="min-h-screen min-h-dvh pb-24" style={{
        background: theme.BG, color: theme.TEXT,
        fontFamily: "'Outfit', 'Inter', system-ui, sans-serif",
        transition: "background 0.3s ease, color 0.3s ease",
      }}>
        {xpFloats.map(f => <FloatingXP key={f.id} amount={f.amount} x={f.x} y={f.y} />)}
        <div className="max-w-lg mx-auto px-4 pt-6">
          {tab === "today" && <TodayScreen data={data} setData={setData} onXPFloat={handleXPFloat} />}
          {tab === "stats" && <StatsScreen data={data} />}
          {tab === "achievements" && <AchievementsScreen data={data} />}
          {tab === "settings" && <SettingsScreen data={data} setData={setData} />}
        </div>
        <TabBar active={tab} onChange={setTab} />
      </div>
    </ThemeCtx.Provider>
  );
}
