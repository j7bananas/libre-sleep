# 📲 Installation Guide — Libre Sleep (Android)

**Languages:** **English** · [Español](INSTALL.es.md)

This guide explains every way to install **Libre Sleep** on Android, in order of convenience. You only need **one** of them.

---

## ⚠️ First: Android only — there is no F-Droid for iPhone

- **F-Droid is an Android-only application store.** There is **no F-Droid for iOS/iPhone**, and there will not be: Apple does not allow third-party app stores or unsigned app installation the way Android does.
- Libre Sleep is currently developed and shipped **only for Android**.
- On iPhone you would need the App Store, TestFlight, or sideloading tools such as AltStore/SideStore — none of which are supported by this project today. Do not expect an iOS build in the near future.

> **TL;DR:** F-Droid = Android. If someone offers you “F-Droid for iPhone”, it is a scam.

---

## Requirements

| Item | Minimum |
|---|---|
| Android version | 8.0 (API 26) |
| Free storage | ~50 MB |
| Internet | **Not required** to use the app (only to download it once) |
| Account | None |
| Root | Not needed |

---

## Method 1 — Install from F-Droid (recommended for most users)

F-Droid is a free and open-source Android app store that only distributes FOSS apps. Libre Sleep is designed to be published there.

> **Status:** before the first stable release, Libre Sleep is **not yet in the official F-Droid repository**. Until then use Method 2 (GitHub Releases). The steps below are the definitive procedure once published, and they also work with a **self-hosted F-Droid repository**.

### 1.1 Install the F-Droid client

1. On your Android phone, open the browser and go to **https://f-droid.org**.
2. Tap **“Download F-Droid”** to get the official APK.
   - Optionally verify the APK signature fingerprint published on the F-Droid site.
3. Android will ask to allow installs from your browser:
   - Go to **Settings → Apps → Special access → Install unknown apps** (wording varies by manufacturer).
   - Select your browser and enable **“Allow from this source”**.
4. Open the downloaded `F-Droid.apk` and tap **Install**.
5. Open F-Droid. On first launch it downloads and indexes the app repository — wait a few seconds.

> **Tip:** You can also install F-Droid from another trusted store, but the official APK from `f-droid.org` is the recommended source.

### 1.2 Add the Libre Sleep repository

**If Libre Sleep is in the official F-Droid repo** (after publication):

1. Open F-Droid → **Settings** (gear icon) → **Repositories**.
2. Make sure the entry **“F-Droid”** pointing to `https://f-droid.org/repo` is enabled.
3. No extra repository is needed.

**If you are using a self-hosted repository** (for example the project’s own F-Droid server):

1. Open F-Droid → **Settings** → **Repositories** → **+** (Add repository).
2. Enter the repository URL, for example:
   ```
   https://YOUR-DOMAIN.example/fdroid/repo
   ```
3. Enter the repository fingerprint if prompted (published on the project website).
4. Tap **Add**, then **OK**, then **Update** to refresh the index.

### 1.3 Install Libre Sleep

1. In F-Droid, tap the search icon and type **Libre Sleep**.
2. Open the app page. Check the developer name and the package ID (`app.libresleep`).
3. Tap **Install**.
4. Wait for the download and installation. F-Droid verifies the APK signature automatically.

### 1.4 Keep it updated

- F-Droid shows an **Updates** tab when a new version is available.
- Enable **Settings → Automatically fetch updates** if you want background checks (F-Droid itself needs network for updates; Libre Sleep does not).

> **Signature rule:** F-Droid signs apps with its own key. If you previously installed the GitHub APK, F-Droid will refuse to update it. **Uninstall the GitHub version first** (your data will be lost unless you exported it).

---

## Method 2 — Install the APK from GitHub Releases

Use this method if you want the latest build before F-Droid publication, or if you prefer GitHub.

### 2.1 Download the APK

1. Open the project’s **Releases** page:
   `https://github.com/j7bananas/libre-sleep/releases`
2. Pick the latest release.
3. Download the file named like `libresleep-vX.Y.Z.apk`.
4. Optionally download `SHA256SUMS.txt` to verify integrity.

### 2.2 Verify the checksum (recommended)

On a computer (or Termux on the phone):

```bash
sha256sum libresleep-vX.Y.Z.apk
# Compare the output with the value in SHA256SUMS.txt
```

If the hashes match, the file was not corrupted or tampered with in transit.

### 2.3 Allow installation from the browser/file manager

Android blocks sideloading by default:

1. **Settings → Apps → Special access → Install unknown apps**.
2. Choose the app you will open the APK with (Chrome, Files, etc.).
3. Enable **Allow from this source**.

On some manufacturers the path is:
- Samsung: **Settings → Security and privacy → Install unknown apps**
- Xiaomi/MIUI: **Settings → Privacy protection → Special permissions → Install unknown apps**
- Pixel/AOSP: **Settings → Apps → Special app access → Install unknown apps**

### 2.4 Install

1. Open the downloaded APK from your notification shade or file manager.
2. Tap **Install**.
3. If **Play Protect** shows a warning about an unknown developer, tap **More details → Install anyway**. This is expected for apps distributed outside Google Play; the checksum verification above is your integrity check.
4. Open the app.

> **Signature rule:** GitHub Releases and F-Droid builds may use different signing keys. Switching between them requires uninstalling first.

---

## Method 3 — Build the APK from source

For developers, reviewers and F-Droid maintainers. This produces an APK you build and sign yourself.

### 3.1 Prerequisites

| Tool | Version |
|---|---|
| Git | any recent |
| Node.js | 20 LTS or newer |
| npm | bundled with Node |
| JDK | 17 |
| Android SDK | Platform 35 + Build-Tools |
| Expo CLI | via `npx` (no global install needed) |

Configure the SDK path:

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"
```

### 3.2 Clone and install dependencies

```bash
git clone https://github.com/j7bananas/libre-sleep.git
cd libre-sleep/libresleep-expo
npm ci        # or: npm install
```

### 3.3 Generate the native Android project

Libre Sleep uses Expo **Continuous Native Generation**: the `android/` folder is generated, never edited by hand.

```bash
npx expo prebuild -p android --clean
```

### 3.4 Build a release APK locally

**Debug build (fastest, for testing):**

```bash
cd android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

**Release build (requires a keystore):**

1. Create a keystore **outside the repository** (never commit it):

```bash
keytool -genkeypair -v \
  -keystore ~/libresleep-release.jks \
  -alias libresleep \
  -keyalg RSA -keysize 4096 -validity 10000
```

2. Configure signing via environment variables or a `keystore.properties` file that is **git-ignored**:

```properties
# android/keystore.properties  (DO NOT COMMIT)
storeFile=/home/you/libresleep-release.jks
storePassword=********
keyAlias=libresleep
keyPassword=********
```

3. Build:

```bash
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

4. Install on a USB-connected device:

```bash
adb install -r app/build/outputs/apk/release/app-release.apk
```

### 3.5 Optional: cloud build with EAS

Expo Application Services can build in the cloud:

```bash
npx eas-cli@latest build -p android --profile production
```

> Note: EAS is a cloud service, so the **build** needs internet. The resulting app still has no network permission. For F-Droid inclusion, use a fully local reproducible build instead.

---

## Method 4 — Live development preview (contributors)

This is the fastest way to see and modify the UI. It requires a computer, a USB cable and **Expo Go** on the phone.

### 4.1 Prepare the phone

1. Enable **Developer options**: Settings → About phone → tap **Build number** 7 times.
2. Enable **USB debugging**: Settings → System → Developer options → **USB debugging**.
3. Connect the phone by USB and accept the **“Allow USB debugging?”** prompt.
4. Install **Expo Go** from Google Play (or the official APK from expo.dev).

### 4.2 Verify the connection

```bash
adb devices
# Expected: <serial>   device
```

If it says `unauthorized`, unlock the phone and accept the prompt. If nothing appears, try `adb kill-server && adb devices` and check the USB cable.

### 4.3 Start the app

```bash
cd libre-sleep/libresleep-expo
npm install
npx expo start --android
```

Expo builds the JS bundle and launches it in Expo Go on the phone. Every file save triggers **Fast Refresh** on the device.

**Web preview (no phone needed):**

```bash
npx expo start --web
```

> Development mode uses the Metro bundler over your local network/USB. This is **only for development** — the production app has no internet permission.

---

## First launch: permissions and setup

Libre Sleep asks only for what it needs, and you can deny optional permissions.

| Permission | Why | Required? |
|---|---|---|
| **Notifications** | Persistent foreground-service notification while tracking | Yes for tracking |
| **Microphone** | Optional sound/snore analysis (never stored raw) | Optional |
| **Physical activity** | Better motion classification | Optional |
| **Alarms & reminders** (Android 12+) | Exact smart-alarm timing | Yes for alarms |
| **Battery optimization exemption** | Avoid the system killing the tracker overnight | Recommended |
| **Internet** | — | **Never requested** |

### Recommended first-run checklist

1. Open the app and complete the short intro.
2. Grant **Notifications** when prompted.
3. Allow **Microphone** only if you want audio-assisted analysis.
4. Allow **Alarms & reminders** so the smart alarm can fire exactly.
5. Exempt the app from battery optimization:
   **Settings → Apps → Libre Sleep → Battery → Unrestricted** (path varies).
6. Set a test alarm a few minutes ahead and confirm it rings with the screen locked.
7. Do a one-night test run and review the hypnogram in the morning.

### Verify the “no internet” promise yourself

- **Settings → Apps → Libre Sleep → Permissions**: there should be **no network/internet** entry.
- **Settings → Apps → Libre Sleep → Mobile data / Wi-Fi**: the app should not appear, or show zero usage.
- Optionally use a firewall (e.g. NetGuard) and confirm Libre Sleep never requests a connection.

---

## Uninstalling, switching channels and backups

- **Uninstall:** long-press the icon → App info → Uninstall. Because `allowBackup=false`, Android will not keep a cloud copy.
- **Switching GitHub ↔ F-Droid:** uninstall the current version first (different signatures). Export any data you care about before uninstalling.
- **Backups:** Libre Sleep deliberately does **not** support `adb backup` or Google cloud backup. Use the app’s own encrypted export feature (when available) and store the file somewhere safe.

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `App not installed` | Signature mismatch or corrupted download. Uninstall the old version, re-download, verify SHA-256. |
| `There was a problem parsing the package` | The APK is incomplete. Download again over a stable connection. |
| Play Protect blocks install | Expected for sideloaded apps. Verify the checksum, then choose **Install anyway**. |
| F-Droid does not show the app | Refresh repositories (Settings → Repositories → Update) and confirm the repo URL/fingerprint. |
| F-Droid cannot update the GitHub APK | Different signing keys. Uninstall, then install from F-Droid. |
| `adb: no devices found` | Enable USB debugging, accept the prompt, try another cable/port, `adb kill-server`. |
| `npx expo start --android` opens nothing | Expo Go must be installed; check `adb devices`; try `npx expo start` and scan the QR code. |
| Alarm does not ring overnight | Grant exact-alarm permission and battery exemption; test with the screen locked. |
| Tracking stops after hours | Disable battery optimization for Libre Sleep and keep the foreground notification enabled. |

---

## iOS / iPhone

There is **no F-Droid for iOS**, and Libre Sleep does not currently ship an iOS build.

- F-Droid is an Android-only FOSS store.
- iPhone apps must come from the App Store, TestFlight, or enterprise/self-signed sideloading (AltStore, SideStore, TrollStore on specific versions).
- Supporting iOS would require a separate native project, Apple developer signing, and a different distribution model — out of scope for now.

If an iOS version ever happens, it will be documented here with its own installation guide.

---

<p align="center">Questions? Open an issue on GitHub.</p>
