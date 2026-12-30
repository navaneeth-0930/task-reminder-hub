# Task & Reminder Hub

A hybrid **Android & Progressive Web App (PWA)** task and reminder manager built with React 19, Tailwind CSS v4, Vite (single-file bundle), and a native Android WebView wrapper with exact-alarm notifications, reboot persistence, and calendar integration.

## Key Features

- **Personal & Team Task Views**: Filter by status (`To do`, `In progress`, `Done`), track completion progress, and manage expandable checklists.
- **Native Android Reminders**: Schedules exact/fallback alarms via `AlarmManager` and restores them automatically after device reboot or app updates (`BOOT_COMPLETED`, `MY_PACKAGE_REPLACED`).
- **Cross-Platform Calendar Sync**: Opens native Android Calendar intents on Android and exports RFC 5545 `.ics` files on Web.
- **Offline-First PWA**: Single-file Vite bundle with Service Worker cache versioning and home-screen install support.

## Architecture

```text
├── src/
│   ├── main.jsx                       # Entry point & Service Worker registration
│   ├── App.jsx                        # Root shell & tab orchestration
│   ├── components/                    # Modular UI components (Header, TaskCard, TaskEditorModal, etc.)
│   ├── hooks/                         # State & lifecycle hooks (useTasks, useReminders, useInstallPrompt)
│   ├── services/                      # Platform adapters (androidBridge, notifications, calendar)
│   ├── utils/                         # Pure helpers (storage, date, ics)
│   ├── constants/                     # Domain constants, seed data & storage keys
│   └── styles/                        # Tailwind CSS v4 theme & utility classes
├── public/                            # PWA manifest, app icons, and Service Worker
├── scripts/
│   └── sync-android-assets.mjs        # Copies built single-file bundle into Android assets
├── android/                           # Standard Android Gradle project (minSdk 23, targetSdk 34)
│   ├── settings.gradle
│   ├── build.gradle
│   ├── gradle.properties
│   └── app/
│       ├── build.gradle
│       ├── proguard-rules.pro         # Keeps @JavascriptInterface bridge methods for R8
│       └── src/main/
│           ├── AndroidManifest.xml
│           ├── assets/index.html      # Synced Vite single-file bundle
│           ├── res/                   # Drawables, strings, and day/night themes
│           └── java/in/hub/
│               ├── MainActivity.java
│               ├── bridge/WebAppBridge.java
│               ├── notifications/
│               │   ├── AlarmScheduler.java
│               │   └── NotificationHelper.java
│               └── receivers/
│                   ├── AlarmReceiver.java
│                   └── BootReceiver.java
└── .github/workflows/ci.yml           # CI pipeline: Web build + Android Debug APK build
```

## Development

### Web / PWA

```bash
npm install
npm run dev
```

Build production web bundle (`dist/`):

```bash
npm run build
```

### Android

1. Build and sync the web bundle into `android/app/src/main/assets/index.html`:

```bash
npm run build:android-assets
```

2. Open `android/` in **Android Studio** (or build with Gradle 8.9+ & JDK 17):

```bash
cd android
gradle assembleDebug
```

> **Tip:** Whenever web assets change for PWA deployments, bump `CACHE_NAME` in `public/sw.js` so installed PWAs refresh their cache.

## Branching & Commit Convention

- Develop each component, feature, or fix on a dedicated branch (`feat/...`, `fix/...`, `refactor/...`, `chore/...`).
- Verify `npm run build:android-assets` (and Android Gradle build in CI/Android Studio) before merging into `main`.
