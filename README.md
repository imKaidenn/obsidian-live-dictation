<div align="center">

# 🎙️ Live Dictation for Obsidian

**Speak — your words land at the cursor. No recordings, no cloud, no API keys.**

![License](https://img.shields.io/badge/license-GPL--3.0-7c3aed?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-Desktop-22d3ee?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-8b5cf6?style=for-the-badge)

[☕ Buy me a coffee](https://buymeacoffee.com/ridhakaiden) · [PayPal](https://paypal.me/1mkaiden)

</div>

---

## ✨ What it does

A tiny, fully **local** dictation plugin built on the browser's native `Web Speech API`.

- 🔒 **Private** — no audio is recorded, saved, or uploaded. No Whisper, no API calls.
- ⚡ **Instant** — uses the built-in speech engine, runs locally.
- ✍️ **Cursor-aware** — inserts recognized text right where you're typing.

## 🎛️ Features

- **🎤 Ribbon toggle** — click the mic to start, click again to stop.
- **Visual feedback** — `Notice` popups, the mic turns red, and a **🎙️ Listening…** status-bar item.
- **Auto-stop** — leaving the active note safely stops listening.
- **Hotkey** — bind the *“Toggle Live Dictation”* command to any shortcut.
- **Robust** — ignores benign drop-outs, auto-restarts on silent timeouts, and fails gracefully with a clear message.

## 📦 Install (manual)

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases).
2. Drop them into your vault at `.obsidian/plugins/live-dictation/`.
3. In Obsidian: **Settings → Community plugins**, reload, then enable **Live Dictation**.
4. Open a note, click the **🎤** ribbon icon, allow microphone access, and start talking.

## 🛠️ Build from source

```bash
npm install
npm run build   # outputs main.js
```

## ⚠️ Note

Live recognition relies on the system speech backend exposed to Obsidian's runtime. On some builds it may be unavailable — the plugin detects this and shows a clear notice instead of failing silently.

---

<div align="center">

**Made by Kaiden** ❤️

If this saved you some typing, [buy me a coffee ☕](https://buymeacoffee.com/ridhakaiden) or [tip via PayPal](https://paypal.me/1mkaiden).

</div>
