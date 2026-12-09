# 🏗️ Architecture & Security Design — Libre Sleep

**Languages:** **English** · [Español](ARCHITECTURE.es.md)

This document describes the target architecture for Libre Sleep: how the app is layered, how sensor data is processed, how privacy is enforced, and how the project stays F-Droid compatible.

> Current implementation status: the app already works as an **offline alpha** (real local alarms, duration tracking, synthesized sounds and history). The sensor pipeline below is the design target and is being implemented incrementally. See the roadmap in the README.

---

## 1. Design principles

1. **Offline by construction** — no `INTERNET` permission, no network libraries, no telemetry.
2. **Local-first storage** — encrypted database, no cloud, no account.
3. **Minimal raw data** — audio is processed in RAM and discarded; only derived features are stored.
4. **Least privilege** — optional permissions, all components `exported="false"`.
5. **Battery-aware** — hardware FIFO batching, low-power sensors, foreground service with explicit `wakeLock` lifecycle.
6. **Auditable & reproducible** — GPLv3, no proprietary SDKs, builds from source.

---

## 2. Module layout (target native architecture)

```
app/                         Integration module, manifest, release config
core/
  common/                    Coroutines, dispatchers, time utilities
  security/                  Keystore, biometric gate, signature verification
  database/                  Room + SQLCipher, DAOs, entities, migrations
  dsp/                       C++/JNI: FFT, windowing, procedural noise
  sensor/                    Accelerometer + microphone collectors
feature/
  tracking/                  Foreground service, epoch integrator, classifier
  alarm/                     Smart alarm scheduler + receiver + player
  noisegenerator/            White/pink/brown noise UI and engine
  analytics/                 Hypnogram, trends, Sleep Quality Index
  settings/                  Preferences, privacy controls
```

The current Expo/React Native prototype follows the same boundaries in JS/TS:

```
libresleep-expo/
  app/(tabs)/                Screens: home, sleep, alarms, sounds, insights, history
  src/                       Theme, shared components, Screen wrapper
  app.json                   Android config (package app.libresleep, allowBackup=false, no permissions)
```

---

## 3. Data flow

```
Sensors                     Processing (on device)                 Storage
────────                    ──────────────────────                 ───────
Accelerometer ─┐
               ├─► 30 s epochs ─► feature extraction ─► stage classifier ─► encrypted DB
Microphone ────┘   (RAM only)      (energy, bands)        (Awake/REM/
                                                        Light/Deep)
                                   │
                                   └─► smart-alarm policy ─► AlarmManager
```

### Actigraphy
- Hardware FIFO sampling at 20–50 Hz.
- Vector magnitude `r(t) = sqrt(x² + y² + z²)`.
- High-pass filter (2nd-order Butterworth, ~0.5 Hz) removes gravity.
- Activity index per 30 s epoch (Cole–Kripke-style weighted sum).

### Audio (ephemeral)
- 16 kHz mono PCM into a **ring buffer in RAM**.
- Hann window + STFT + Mel filter bank (20–4000 Hz).
- Features: band energies, dBFS, breathing periodicity, snore/cough peaks.
- Raw PCM is **never written to disk**; buffers are zeroed after feature extraction.

### Stage classifier
- On-device model (TensorFlow Lite / ONNX Runtime, FOSS build) over epoch features.
- Output: `Awake`, `REM`, `Light`, `Deep` with confidence.
- No cloud inference.

### Smart alarm
- User sets deadline (e.g. 07:00) and window (e.g. 30 min).
- Inside the window, fire on the first `Light`/`Awake` transition.
- Deadline fallback guarantees the alarm still rings.
- `AlarmManager.setAlarmClock()` for Doze-proof timing; immutable `PendingIntent`.
- Volume follows a sigmoid crescendo over 1–5 minutes.

---

## 4. Security & privacy model (OWASP MASVS)

| OWASP area | Control |
|---|---|
| **MASVS-STORAGE** | SQLCipher AES-256 database; key wrapped by Android Keystore; `allowBackup=false`; no external storage writes. |
| **MASVS-CRYPTO** | AES-GCM with random 96-bit IVs; modern KDF only; no custom crypto. |
| **MASVS-AUTH** | Optional `BiometricPrompt` + `CryptoObject` to unlock history/settings/export; auto-lock after backgrounding. |
| **MASVS-NETWORK** | No `INTERNET` permission; no HTTP clients configured; no sockets possible. |
| **MASVS-PLATFORM** | All components `exported="false"`; immutable PendingIntents; `FLAG_SECURE` on sensitive screens. |
| **MASVS-CODE** | R8 full mode; SHA-256 signature check against the official certificate; no dynamic code loading. |
| **MASVS-RESILIENCE** | Tamper detection warns the user; open-source build remains reproducible. |

### Anti-tampering (FOSS-compatible)
- Runtime verification of the APK signing certificate (SHA-256) against expected values for the official and F-Droid certificates.
- On mismatch: show a warning and disable sensitive exports; never crash silently.
- **No obfuscation that breaks reproducibility.** R8 is used for size/optimisation, not for hiding logic from auditors.

### Access control note
Android already isolates the app in its own Linux UID sandbox. “Admin roles” in a single-user local app are implemented as **local privilege gates**: biometric/PIN re-authentication before destructive or sensitive operations (wipe data, export, change alarm policy). There is no remote admin surface and no multi-user server.

---

## 5. F-Droid metadata

`fdroiddata/metadata/app.libresleep.yml` (template — finalised at first stable release):

```yaml
Categories:
  - Health & Fitness
License: GPL-3.0-or-later
AuthorName: Libre Sleep contributors
SourceCode: https://github.com/j7bananas/libre-sleep
IssueTracker: https://github.com/j7bananas/libre-sleep/issues
Changelog: https://github.com/j7bananas/libre-sleep/releases

AutoName: Libre Sleep
Summary: Private offline sleep tracker and smart alarm
Description: |
  Libre Sleep tracks your sleep entirely on your device using the accelerometer
  and microphone. It classifies sleep stages, wakes you gently during light
  sleep, plays procedurally generated white noise and shows long-term
  statistics. No account, no ads, no trackers and no internet permission.

RepoType: git
Repo: https://github.com/j7bananas/libre-sleep.git

Builds:
  - versionName: 1.1.0
    versionCode: 2
    commit: v1.1.0-alpha
    subdir: libresleep-expo
    sudo:
      - apt-get update
      - apt-get install -y nodejs npm
    init: npm ci
    prebuild:
      - npx expo prebuild -p android --no-install
    gradle:
      - assembleRelease
    output: android/app/build/outputs/apk/release/app-release-unsigned.apk

AutoUpdateMode: Version
UpdateCheckMode: Tags
CurrentVersion: 1.1.0
CurrentVersionCode: 2
```

> The recipe must be validated with `fdroid build app.libresleep` before submitting a merge request to `fdroiddata`. F-Droid signs the resulting APK with its own key; document the signature difference for users.

### F-Droid inclusion checklist

- [x] GPLv3 license file at repository root.
- [x] No Google Play Services, Firebase, Crashlytics or proprietary SDKs.
- [x] No ads, tracking or anti-features.
- [x] No `INTERNET` permission.
- [x] All dependencies from Maven Central / npm public registry.
- [x] Fastlane metadata structure under `fastlane/metadata/android/`.
- [ ] Reproducible build verified by `fdroid build`.
- [ ] `fdroiddata` merge request submitted.

---

## 6. Performance & battery targets

| Metric | Target |
|---|---|
| Overnight battery drain (8 h) | < 8 % |
| CPU wake-ups | Batched every 30 s, not per sample |
| Storage per night | < 50 KB (features only) |
| Cold start | < 1.5 s |
| APK size | < 20 MB (procedural audio, no large assets) |

---

## 7. Non-goals

- No user accounts, cloud sync or social features.
- No web dashboard with personal data.
- No medical diagnosis claims.
- No iOS build in the current scope.
- No proprietary crash reporting or analytics.

---

## 8. Release & reproducibility

1. Tag `vX.Y.Z` on `main`.
2. Build locally with a locked toolchain (JDK 17, Node 20, pinned Gradle).
3. Publish APK + `SHA256SUMS.txt` on GitHub Releases.
4. Verify `fdroid build` reproduces the same source build.
5. Submit/update the `fdroiddata` metadata.

Secrets (keystores, `keystore.properties`, `.env`) are **never** committed; see `.gitignore`.
