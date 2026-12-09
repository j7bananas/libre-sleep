# 🌙 Libre Sleep

> **A privacy-first, fully offline sleep tracker and real alarm clock for Android.**
> Open source, no account, no ads, no trackers — and no `INTERNET` permission at all.

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Platform: Android](https://img.shields.io/badge/Platform-Android-3ddc84.svg)](#requirements)
[![No Internet Permission](https://img.shields.io/badge/Network-none-critical.svg)](#privacy--security)
[![No Ads / No Trackers](https://img.shields.io/badge/Ads%20%26%20Trackers-none-success.svg)](#privacy--security)
[![F-Droid Ready](https://img.shields.io/badge/F--Droid-ready-1976d2.svg)](#f-droid)

**Languages:** **English** · [Español](README.es.md)

---

> ### 📲 Download the APK
>
> **[⬇️ Download `libre-sleep-v1.1.0-alpha-arm64.apk`](https://github.com/j7bananas/libre-sleep/releases/download/v1.1.0-alpha/libre-sleep-v1.1.0-alpha-arm64.apk)**
> · 20.2 MB · `arm64-v8a` · Android 7.0+ (API 24+)
>
> `SHA-256: 26fe855ecf3a640b86430764a221438f0b846417aa053a5ed48eb591862cf189`
>
> This alpha is signed with a **debug key** for testing only — it is not an F-Droid or production signature. Sideloading steps: [docs/INSTALL.md](docs/INSTALL.md).

---

## Overview

**Libre Sleep** is an open-source Android app for **sleeping better without handing over your data**:

- **Real alarms** scheduled as local system notifications, with weekly repeats, snooze and 12-hour (AM/PM) time.
- **Night tracking** with a real stopwatch: pressing “Sleep now” measures actual time asleep, and the night is saved to your history when you finish.
- **Seven sleep sounds** synthesized on the device (brown noise, rain, white noise, ocean, wind, fan and stream), mixable, with volume and a fade-out timer.
- **History and insights** computed locally: duration, estimated quality, approximate hypnogram, notes, factors and JSON/CSV export.
- **A one-time welcome guide** that points at each feature the first time, repeatable from Settings.

> **Honest note:** this version **does not use sleep sensors or the microphone**. Duration is real (measured with the phone clock), but quality and sleep stages are **estimates based on that duration** and are labelled as such. It is not a medical device or a diagnosis.

Libre Sleep is designed as a private, libre alternative to commercial apps such as *Sleep Cycle*:

- ❌ No account, no sign-up, no cloud.
- ❌ No ads, no analytics, no trackers.
- ❌ No `android.permission.INTERNET` — the app is technically incapable of sending data anywhere.
- ✅ Data stored only in the app's private storage (`allowBackup="false"`).
- ✅ 100% free software under the **GNU GPLv3**.

---

## Why Libre Sleep vs. Sleep Cycle

| Capability | Sleep Cycle (commercial) | **Libre Sleep** |
|---|---|---|
| Price | Subscription / freemium | **Free forever** |
| Account required | Yes | **No** |
| Works fully offline | Limited | **Yes, by design** |
| Source code auditable | No | **Yes (GPLv3)** |
| Ads / trackers | Yes | **None** |
| Data location | Vendor cloud | **Your device only** |
| Reliable local alarms | Yes | **Yes (system notifications)** |
| Sleep sounds | Downloaded assets | **Synthesized on device** |
| Sensor-based analysis | Yes | **Not in this version (roadmap)** |
| Smart wake-up window | Yes | **Not in this version (roadmap)** |

---

## Features

### Real alarms
- Weekly alarms per day, with a label and configurable snooze (none, 5, 9 or 10 minutes).
- Time always in **12-hour format with AM/PM**, including midnight and noon.
- Scheduled with `expo-notifications` as local notifications: they ring with the app closed and **without internet**.
- **Snooze** action straight from the system notification.
- Clear warning if Android denies notification permission or delays alarms under extreme battery saving.

### Night tracking
- Real session stopwatch, with an option to keep the screen awake.
- Note and factors (caffeine, alcohol, exercise, stress, screen, pain, medication, light) saved with the night.
- Summary when you finish, with real duration and quality/stages **marked as estimates**.
- The session survives closing the app: the timer continues when you return.

### Sleep sounds
- Seven bundled synthesized WAV loops: **brown, rain, white, ocean, wind, fan and stream**.
- Mix several sounds at once, volume control and a 15/30/60-minute or unlimited timer.
- Fade-out before stopping and background playback.
- Everything is generated and played on the device: nothing is downloaded or transmitted.

### History, data and insights
- History **empty for new users**: only what you record appears.
- Automatic purge of nights older than **182 days** (~6 months), treated as cache.
- Quality filters, estimated hypnogram, editable notes, deletion with “Undo”.
- 7- or 30-night insights: average duration, consistency, best night, estimated stages and a quick read.
- **JSON** and **CSV** export through the system share sheet.
- Optional demo data from Settings, behind a confirmation.

### Accessibility and design
- Dark Nocturne theme with **Fraunces + Manrope** typography, gentle animations and an optional reduced-motion setting.
- Large touch targets, screen-reader labels and text that never overflows its container.
- Spotlight guide pointing at Home, Sleep, Alarms, Sounds, Data and Settings — once, and repeatable.
- A single “What should we call you?” form on welcome and in Settings.

---

## Requirements

- **Android 7.0 (API 24) or newer**, `arm64-v8a` for the published APK.
- No internet connection is needed at any point.
- **Notification** permission so alarms can ring (Android 13+ asks the first time).
- **Exact alarm** permission recommended so the system does not delay the alarm.

> **iOS / iPhone:** F-Droid is an **Android-only** store; there is no F-Droid for iOS. See [docs/INSTALL.md](docs/INSTALL.md#ios--iphone) for details.

---

## Installation

📖 **Full step-by-step guide (recommended):**
- 🇬🇧 [docs/INSTALL.md](docs/INSTALL.md) — English
- 🇪🇸 [docs/INSTALL.es.md](docs/INSTALL.es.md) — Spanish

### Quick summary

| Method | For whom | Where |
|---|---|---|
| **GitHub Releases (APK)** | Anyone who wants the latest build now | [Releases](../../releases) |
| **F-Droid** | Most users, once published | Add the repo in F-Droid and search “Libre Sleep” |
| **Build from source** | Developers and F-Droid maintainers | `npx expo prebuild` + Gradle |
| **Development preview** | Contributors | Expo Go / `npx expo start --android` |

### Developer quick start

```bash
git clone https://github.com/j7bananas/libre-sleep.git
cd libre-sleep/libresleep-expo
npm install
npx expo start --android   # requires a USB-connected device + Expo Go
```

Check types and lint before opening a pull request:

```bash
npx tsc --noEmit
npx expo lint
```

---

## Repository structure

```
libre-sleep/
├── README.md                 # English overview
├── README.es.md              # Spanish overview
├── LICENSE                   # GNU GPLv3
├── docs/
│   ├── INSTALL.md            # Android / F-Droid install guide (EN)
│   ├── INSTALL.es.md         # Android / F-Droid install guide (ES)
│   └── ARCHITECTURE.md       # System design, security and roadmap
├── design/v2/                # Approved visual prototype (HTML/CSS/JS)
├── libresleep-expo/          # Expo / React Native application
│   ├── app/                  # Expo Router screens
│   ├── src/                  # State, audio, notifications, theme and UI
│   ├── assets/sounds/        # The 7 synthesized WAV loops
│   └── app.json              # Configuration (no INTERNET permission)
└── SHA256SUMS.txt            # Checksums of published APKs
```

---

## Privacy & security

Libre Sleep is built around **data minimisation** and **purely local processing**:

1. **No network capability.** `android.permission.INTERNET` is not declared, so neither the app nor its dependencies can open sockets.
2. **No microphone or sensors.** This version does not record audio or read the accelerometer; there is no biometric data to collect.
3. **Data in the app's private storage.** State is stored with AsyncStorage inside the Android sandbox. The app does not share it with third parties.
4. **No backup extraction.** `android:allowBackup="false"` prevents extraction through `adb backup`.
5. **No accounts or third-party services.** No login, analytics, advertising or Google Play Services.
6. **Export under your control.** JSON/CSV are generated only when you ask and shared through the system sheet.

> Encryption at rest with SQLCipher/Keystore is on the roadmap; this alpha keeps state in the app's private storage, protected by the Android sandbox.

---

## F-Droid

Libre Sleep is **F-Droid friendly by design**: no proprietary dependencies, no Google Play Services, no Firebase, no ads or trackers and no closed-source binaries.

Inclusion in the official F-Droid repository requires a reproducible build from source. The metadata recipe is prepared in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#5-f-droid-metadata) and will be submitted to `fdroiddata` when the first stable version is tagged.

> **Important:** F-Droid builds from source and signs with **its own key**. An F-Droid APK and a GitHub Releases APK may have **different signatures**: uninstall one before switching to the other.

---

## Roadmap

- [x] UI prototype and Nocturne visual direction
- [x] Full Expo / React Native port with persistent data
- [x] Weekly local alarms with snooze and 12-hour time
- [x] Real duration tracking and night summary
- [x] Seven synthesized sounds, mixing, volume and timer
- [x] History, notes, filters, insights and JSON/CSV export
- [x] One-time, repeatable welcome guide
- [x] Automatic 182-day history purge
- [x] Alpha APK published on GitHub Releases with SHA-256
- [ ] Sensor pipeline (accelerometer/microphone) and real stage classifier
- [ ] Smart wake-up window during light sleep
- [ ] Encryption at rest with SQLCipher + Android Keystore
- [ ] Reproducible build + production signing
- [ ] F-Droid metadata submission

---

## Contributing

Contributions are welcome. Please:

1. Open an issue describing the change before large pull requests.
2. Keep the app **offline**: never add network permissions, analytics or tracking SDKs.
3. Run `npx tsc --noEmit` and `npx expo lint` before submitting.
4. Use clear commit messages and sign your work when possible.

---

## License

Libre Sleep is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0 or later**, as published by the Free Software Foundation.

See [LICENSE](LICENSE) for the full text.

---

## Disclaimer

Libre Sleep **is not a medical device** and does not diagnose or treat any condition. Duration is measured with the device clock; quality and stages are estimates derived from that duration. If you have concerns about your sleep or health, consult a qualified professional.

---

<p align="center">Made with 💙 for sleepy people who value their privacy.</p>
