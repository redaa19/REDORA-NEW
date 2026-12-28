# REDORA Setup & Deployment Guide

> **Permission Note:** These migrations and OAuth settings have **not** been executed against your Supabase project automatically. Follow the steps below in your own browser sessions.

## 1. Apply the Database Schema (Supabase SQL Editor)

1. Open your existing project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **SQL Editor** → **New query**.
3. Copy the entire contents of `supabase/migrations/001_redora_schema_and_rls.sql`.
4. Review the statements and click **Run**.
   - Every table uses `CREATE TABLE IF NOT EXISTS` to preserve existing tables and data.
   - Row Level Security (RLS) is enabled on every personal table with `auth.uid() = user_id`.
   - New additive tables (`daily_checkins`, `quran_bookmarks`, `quran_progress`, `shelf_items`) are added without dropping or modifying existing records.

## 2. Configure Environment Variables

In your local environment or hosting secrets panel, configure **only public client values**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

Never place a `service_role` key, database password, or OAuth client secret inside `VITE_*` variables or frontend code.

## 3. Configure Google OAuth in Supabase Auth

1. Open [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - Your deployed app origin (e.g., `https://your-app-domain.com`)
4. Under **Authorized redirect URIs**, add your Supabase Auth callback URL:
   - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
5. Copy the **Client ID** and **Client Secret**.
6. In **Supabase Dashboard** → **Authentication** → **Providers** → **Google**:
   - Enable Google.
   - Paste the **Client ID** and **Client Secret**.
   - Save.
7. In **Supabase Dashboard** → **Authentication** → **URL Configuration**:
   - Set **Site URL** to your deployed URL (or `http://localhost:3000` for dev).
   - Add your deployed URL and `http://localhost:3000` under **Redirect URLs**.

## 4. Local Build & Development

```bash
npm install
npm run dev      # runs on port 3000
npm run lint     # TypeScript check
npm run build    # production build to dist/
```
