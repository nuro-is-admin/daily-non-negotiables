# CLAUDE.md - Daily Non-Negotiables

## Project Overview
PWA habit tracker with gamification. Single-user, localStorage-based.
Vite + React 18 + Tailwind + vite-plugin-pwa.

## Commands
- `npm run dev` — local dev server (port 5173)
- `npm run build` — production build to /dist
- `npm run preview` — preview production build
- `npx vercel --prod` — deploy to Vercel

## Architecture
- Single-file app: `src/App.jsx` contains all components
- Theme system: React Context with `useSystemTheme()` hook detecting `prefers-color-scheme`
- Storage: `localStorage` under key `dnn-app-data`
- PWA: `vite-plugin-pwa` handles manifest + service worker generation

## Key Data Structure
```json
{
  "habits": { "personal": [...], "business": [...] },
  "logs": { "2026-03-14": { "p1": true, "b2": true } },
  "totalXP": 0, "currentStreak": 0, "longestStreak": 0,
  "streakFreezes": 1, "perfectDays": 0, "totalChecks": 0,
  "achievements": ["streak_3", "perfect_1"]
}
```

## Rules
- Do NOT change the STORAGE_KEY or data schema without migration logic
- Streak qualifies at ≥80% daily completion (not 100%)
- XP: 10 per habit check, +50 bonus for perfect day
- All colors must use the theme system (useT() hook), never hardcoded
- Tab bar must account for safe-area-inset-bottom

## Phase 2 Targets
- Supabase backend (auth + sync)
- Push notifications
- Daily priorities with pomodoro timer
- Weekly goals section
