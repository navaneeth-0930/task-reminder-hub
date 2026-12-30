# Task & Reminder Hub

A hybrid **Android & Progressive Web App (PWA)** task and reminder manager built with React, Tailwind CSS, Vite (single-file bundle), and a native Android WebView wrapper with exact-alarm notifications, reboot persistence, and calendar integration.

## Features

- **Personal & Team Task Views**: Filter tasks by status (`To do`, `In progress`, `Done`) with progress tracking and expandable checklists.
- **Native Android Reminders**: Uses `AlarmManager` (`setExactAndAllowWhileIdle`) with `BOOT_COMPLETED` / `MY_PACKAGE_REPLACED` rescheduling so reminders fire even when the app is closed.
- **Calendar Sync**: Opens native Android Calendar intents on Android or exports `.ics` calendar events on the web.
- **Offline-First PWA**: Single-file Vite bundle with a Service Worker for offline caching and home-screen install support.

## Project Structure

```text
├── src/                  # React + Tailwind UI and reminder/ICS logic
├── public/               # PWA manifest, icons, and Service Worker
├── android/
│   ├── AndroidManifest.xml
│   ├── assets/           # Bundled single-file web app loaded by WebView
│   ├── res/              # App launcher icon & Android resources
│   └── src/in/hub/       # Native Android bridge (Main, Alarm, Boot)
└── vite.config.js        # Single-file Vite build configuration
```

## Development

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
```

Host `dist/` on any HTTPS host (Netlify, Vercel, GitHub Pages) for PWA usage, or copy `dist/index.html` into `android/assets/index.html` before packaging the Android APK.

> **Note:** After updating web assets, bump the cache version `C` in `public/sw.js` so installed PWAs refresh their cache.
