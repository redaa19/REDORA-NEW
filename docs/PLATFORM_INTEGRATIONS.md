# REDORA Cross-Platform Native Integration Architecture

Web browsers sandbox OS-level capabilities. The web app runs every browser-safe capability directly and uses this clean adapter boundary for Android and Windows native hosts.

## 1. Web Capabilities (Active in Browser)
- **Supabase Auth & Sync**: Email, Password Recovery, Google OAuth, and RLS-isolated storage.
- **Prayer Calculation**: Astronomical solar math + Hijri date formatting (`Intl.DateTimeFormat`).
- **Audio & Adhan**: Web Audio API synthesis for gentle harmonic chimes and ambient soundscapes.
- **Clipboard**: On-demand `navigator.clipboard.readText()` / `writeText()` upon explicit user click (never background sniffing).
- **Notifications**: Browser `Notification` API for focus timers, water, study, and smart dhikr alerts when granted.
- **Weather & Quran**: Optional HTTPS fetch to Open-Meteo (weather) and AlQuran Cloud (Surah reader) with graceful local fallback.

## 2. Android Native Bridge (Kotlin + Jetpack Compose)
To unlock system-wide features on Android:
- **Dynamic Island Pill**: `ForegroundService` + `TYPE_APPLICATION_OVERLAY` window (requires `SYSTEM_ALERT_WINDOW`).
- **Adhan & Smart Dhikr Alarms**: `AlarmManager.setExactAndAllowWhileIdle` (requires `SCHEDULE_EXACT_ALARM` and `POST_NOTIFICATIONS`).
- **Media Session Tracking**: `NotificationListenerService` for external music apps.
- **Shared Supabase Session**: `supabase-kt` + EncryptedSharedPreferences (`AndroidKeyStore`).
- **Local Offline Cache**: Room database mirroring `tasks`, `habits`, `habit_logs`, `goals`, `prayer_logs`, `daily_checkins`.

## 3. Windows Native Bridge (Tauri / WinUI 3)
To unlock OS-level features on Windows 11:
- **Always-on-Top Dynamic Island**: Frameless translucent Win32 window with `WS_EX_TOPMOST` and Mica/Acrylic backdrop.
- **System Media Controls**: `GlobalSystemMediaTransportControlsSessionManager` (SMTC) via WinRT.
- **Smart Clipboard**: Opt-in `AddClipboardFormatListener` with sensitive secret/password exclusion filter.
- **App Launcher & Downloads**: Local process launcher and `%USERPROFILE%\Downloads` watcher with user-approved folder scope.
- **Notifications**: Native Windows Toast Notifications (`ToastNotificationManager`) for Prayer, Adhan, Water, and Study reminders.
