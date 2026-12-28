# Building REDORA for Windows 10 & Windows 11 (Tauri v2 + Rust + WebView2)

Because this web workspace runs on Linux, native `.exe` / `.msi` installers cannot be compiled here. A complete **Tauri v2** project scaffold is included inside `src-tauri/` so you can compile and package REDORA natively on Windows.

## Prerequisites on Windows 10/11
1. Install **Node.js 20+** and **Rust** (`https://rustup.rs`, MSVC toolchain).
2. Install **Microsoft Visual Studio Build Tools** with *"Desktop development with C++"*.
3. Install **Microsoft Edge WebView2 Runtime** (pre-installed on Windows 11).

## Build Commands
```powershell
npm install
npm install -D @tauri-apps/cli
npx tauri icon path\to\your-redora-icon.png   # Generates .ico/.png desktop icons
npx tauri dev                                  # Launches native Windows window
npx tauri build                                # Produces NSIS (.exe) & MSI installers
```

Built installers are placed inside:
- `src-tauri/target/release/bundle/nsis/REDORA_1.0.0_x64-setup.exe`
- `src-tauri/target/release/bundle/msi/REDORA_1.0.0_x64_en-US.msi`

## Features Wired in `src-tauri/src/lib.rs`
- System tray icon with **Open REDORA** and **Quit** menu items.
- Close button minimizes cleanly to system tray for background reminders/audio.
- Window size/position memory via `tauri-plugin-window-state`.
- Native Windows toast notifications via `tauri-plugin-notification`.
- Optional Windows startup launch via `tauri-plugin-autostart` (user-controlled).
- Global keyboard shortcut foundation via `tauri-plugin-global-shortcut`.
- Scoped Content Security Policy allowing only trusted Quran, audio, weather, and Supabase HTTPS hosts.
