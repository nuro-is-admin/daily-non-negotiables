# Daily Non-Negotiables (PWA)

Gamified daily habit tracker for personal and business non-negotiables. Runs as a Progressive Web App — no app store needed.

## Stack
- **Vite** + **React 18** + **Tailwind CSS**
- **vite-plugin-pwa** → auto-generates service worker + manifest
- **localStorage** → all data persists on-device
- **Vercel** → deploy target

## Quick Deploy (Chase)

### 1. Clone & install
```bash
git clone <this-repo>
cd daily-non-negotiables
npm install
```

### 2. Dev server
```bash
npm run dev
```
Open `http://localhost:5173`

### 3. Deploy to Vercel
```bash
# If not already linked:
npx vercel

# Production deploy:
npx vercel --prod
```

Or just push to GitHub with Vercel auto-deploy connected. Zero config needed — Vite is auto-detected.

### 4. Add to phone home screen
1. Open the deployed URL on your phone (Safari on iOS, Chrome on Android)
2. **iOS**: Share → "Add to Home Screen"
3. **Android**: Three-dot menu → "Add to Home Screen" or "Install App"

The app will launch fullscreen with no browser chrome.

## Project Structure
```
├── index.html              # Entry HTML with PWA meta tags
├── package.json
├── vite.config.js          # Vite + PWA plugin config
├── tailwind.config.js
├── postcss.config.js
├── public/
│   ├── favicon.svg         # SVG favicon
│   ├── icon-192.png        # PWA icon (192×192)
│   ├── icon-512.png        # PWA icon (512×512)
│   └── apple-touch-icon.png # iOS home screen icon
└── src/
    ├── main.jsx            # React entry
    ├── index.css           # Tailwind + global styles
    └── App.jsx             # Full application
```

## Key PWA Features
- **`display: standalone`** in manifest → fullscreen, no URL bar
- **Service worker** via workbox → offline caching of app shell + fonts
- **Safe area insets** → handles iPhone notch / Dynamic Island
- **`apple-mobile-web-app-capable`** → iOS standalone mode
- **`theme-color`** with `prefers-color-scheme` → status bar matches light/dark mode
- **`overscroll-behavior: contain`** → prevents pull-to-refresh

## Customization
- Edit habits in Settings screen (in-app)
- Theme auto-follows device light/dark mode
- All data in localStorage under key `dnn-app-data`

## Future (Phase 2+)
- Supabase backend for cross-device sync
- Push notifications for daily reminders
- Daily Top Priorities with pomodoro tracking
- Weekly commitments section
- AI insights on habit patterns
