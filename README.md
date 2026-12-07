# 🌙 Libre Sleep

> **A privacy-first, fully offline sleep tracker and smart alarm for Android.**
> Open source, no account, no ads, no trackers — and no `INTERNET` permission at all.

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Platform: Android](https://img.shields.io/badge/Platform-Android-3ddc84.svg)](#requirements)
[![No Internet Permission](https://img.shields.io/badge/Network-none-critical.svg)](#privacy--security-design)
[![No Ads / No Trackers](https://img.shields.io/badge/Ads%20%26%20Trackers-none-success.svg)](#privacy--security-design)
[![F-Droid Ready](https://img.shields.io/badge/F--Droid-ready-1976d2.svg)](#f-droid)

**Languages:** **English** · [Español](README.es.md)

---

> ### 📲 Download the prototype APK
>
> **[⬇️ Download `libre-sleep-v1.0.0-alpha-arm64.apk`](https://github.com/j7bananas/libre-sleep/releases/download/v1.0.0-alpha/libre-sleep-v1.0.0-alpha-arm64.apk)**
> · 14.6 MB · `arm64-v8a` · Android 7.0+ (API 24+)
>
> `SHA-256: fdf5796b2b1dac5dc351977db750293d75d2a1fbe5fcb5f4558157f3bd54054c`
>
> This alpha is signed with a **debug key** for testing only — it is not an F-Droid or production signature. Sideloading steps: [docs/INSTALL.md](docs/INSTALL.md).

---

## Overview

**Libre Sleep** is an open-source Android application that analyzes your sleep using **on-device sensor fusion** (accelerometer + microphone), classifies sleep stages, wakes you gently during **light sleep** inside a configurable time window, and shows long-term sleep statistics.

It is designed as a private, libre alternative to commercial apps such as *Sleep Cycle*:

- ❌ No account, no sign-up, no cloud.
- ❌ No ads, no analytics, no trackers.
- ❌ No `android.permission.INTERNET` — the app is technically incapable of sending data anywhere.
- ✅ All data stored locally and **encrypted** (SQLCipher / Android Keystore on the native roadmap).
- ✅ 100% free software under the **GNU GPLv3**.

> **Project status — honest note:** the repository currently contains the **UI prototype** (Expo / React Native) and the full architecture documentation. The native sensor pipeline, encrypted database, smart-alarm engine and F-Droid release are on the [roadmap](#roadmap). Star/watch the repo to follow progress.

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
| Encrypted local storage | Unclear | **Yes (planned SQLCipher + Keystore)** |
| Raw audio recording | Possible | **Never written to disk** |
| White noise | Downloaded assets | **Procedurally generated** |
| Smart wake-up window | Yes | **Yes (configurable)** |

---

## Features

### Sleep tracking
- Accelerometer-based actigraphy with hardware FIFO batching for low battery impact.
- Optional microphone analysis with **ephemeral in-RAM buffers** — raw audio is never persisted.
- Sensor-fusion classifier for **Awake / REM / Light / Deep** stages in 30-second epochs.
- Snore, cough and ambient-noise event detection (no voice content stored).

### Smart alarm
- Configurable wake-up window (e.g. 06:30 – 07:00).
- Wakes you at the first **light-sleep** transition inside the window.
- Hard fallback at the window deadline, so you never oversleep.
- Gradual volume crescendo (sigmoid curve) instead of a stressful jump-scare.

### Sleep sounds
- Procedural **white, pink and brown noise** generated in real time (no large audio files).
- Sleep timer with gradual fade-out.
- Mixable ambience (rain, wind, fireplace) from CC0 assets.

### Insights
- Hypnogram (sleep-stage graph) for every night.
- Weekly / monthly trends, sleep efficiency and a custom **Sleep Quality Index**.
- All statistics computed on-device — nothing is uploaded.

### Accessibility & design
- Jetpack Compose / React Native UI with true-black AMOLED theme.
- Large touch targets, screen-reader labels, dynamic type and reduced-motion support.

---

## Requirements

- **Android 7.0 (API 24) or newer.**
- No internet connection required at any point.
- Optional: microphone, physical-activity sensor and battery-optimization exemption for best tracking accuracy.

> **iOS / iPhone:** F-Droid is an **Android-only** store; there is no F-Droid for iOS. See [docs/INSTALL.md](docs/INSTALL.md#ios--iphone) for details.

---

## Installation

📖 **Full, step-by-step guide (recommended):**
- 🇬🇧 [docs/INSTALL.md](docs/INSTALL.md) — English
- 🇪🇸 [docs/INSTALL.es.md](docs/INSTALL.es.md) — Español

### Quick overview

| Method | Who it is for | Where |
|---|---|---|
| **F-Droid** | Most users, once published | Add the repo in F-Droid and search “Libre Sleep” |
| **GitHub Releases (APK)** | Users who want the latest build now | [Releases](../../releases) |
| **Build from source** | Developers, F-Droid maintainers | `npx expo prebuild` + Gradle |
| **Development preview** | Contributors | Expo Go / `npx expo start --android` |

### Developer quick start

```bash
git clone https://github.com/j7bananas/libre-sleep.git
cd libre-sleep/libresleep-expo
npm install
npx expo start --android   # requires a USB-connected device + Expo Go
```

Type-check and lint before sending a pull request:

```bash
npx tsc --noEmit
npx expo lint
```

---

## Repository layout

```
libre-sleep/
├── README.md                 # English overview (this file)
├── README.es.md              # Spanish overview
├── LICENSE                   # GNU GPLv3
├── docs/
│   ├── INSTALL.md            # Detailed Android / F-Droid install guide (EN)
│   ├── INSTALL.es.md         # Detailed Android / F-Droid install guide (ES)
│   └── ARCHITECTURE.md       # System design, security model, roadmap
├── libresleep-expo/          # Expo / React Native application
│   ├── app/                  # Expo Router screens (tabs)
│   ├── src/                  # Shared UI components and theme
│   ├── assets/               # Icons and splash screens
│   └── app.json              # App config (no INTERNET permission)
├── libresleep-gui.html       # Standalone HTML UI prototype
└── index.html                # Project landing page
```

---

## Privacy & security design

Libre Sleep is built around **data minimization** and **local-only processing**:

1. **No network capability.** `android.permission.INTERNET` is not declared, so neither the app nor its dependencies can open sockets.
2. **No raw audio on disk.** Microphone samples live in a ring buffer in RAM; only derived features (energy, spectral bands) are used.
3. **Encrypted at rest.** Sleep records are stored in a SQLCipher database whose key is wrapped by the **Android Keystore** (TEE / StrongBox).
4. **No backups exfiltration.** `android:allowBackup="false"` prevents `adb backup` extraction.
5. **Optional biometric lock.** Sensitive screens (history, settings, data export) can require `BiometricPrompt`.
6. **Hardened manifest.** All components are `android:exported="false"`; PendingIntents are immutable; sensitive screens use `FLAG_SECURE`.

The design targets **OWASP MASVS-L2** and the OWASP Mobile Top 10. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## F-Droid

Libre Sleep is **F-Droid ready by design**: no proprietary dependencies, no Google Play Services, no Firebase, no ads or tracking anti-features, and no closed-source blobs.

Inclusion in the official F-Droid repository requires a reproducible build from source. The metadata recipe is prepared in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#5-f-droid-metadata) and will be submitted to `fdroiddata` when the first stable release is tagged.

> **Important:** F-Droid builds from source and signs with its **own key**. An APK from F-Droid and an APK from GitHub Releases may have **different signatures** — uninstall one before switching to the other.

---

## Roadmap

- [x] UI prototype (Expo Router, 6-tab navigation, dark theme)
- [x] Architecture and security design
- [ ] Foreground tracking service + hardware sensor pipeline
- [ ] On-device sleep-stage classifier
- [ ] SQLCipher + Android Keystore integration
- [ ] Smart alarm engine (`AlarmManager.setAlarmClock`)
- [ ] Procedural noise generator UI
- [ ] Hypnogram and statistics screens
- [x] Prototype APK published on GitHub Releases with SHA-256 (debug-signed)
- [ ] Reproducible build + production signing
- [ ] F-Droid metadata submission

---

## Contributing

Contributions are welcome. Please:

1. Open an issue describing the change before large pull requests.
2. Keep the app **offline**: never add network permissions, analytics or tracking SDKs.
3. Run `npx tsc --noEmit` and `npx expo lint` before submitting.
4. Use clear commit messages and sign off your work where possible.

---

## License

Libre Sleep is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0 or later** as published by the Free Software Foundation.

See [LICENSE](LICENSE) for the full text.

---

## Disclaimer

Libre Sleep is **not a medical device** and does not diagnose or treat any condition. Sleep-stage estimates are approximations derived from consumer sensors. If you have concerns about your sleep or health, consult a qualified professional.

---

<p align="center">Made with 💙 for sleepy people who value privacy.</p>
