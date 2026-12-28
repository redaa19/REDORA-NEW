-- REDORA Migration 002: Arabic/English Preferences, 10 Themes, Reciters, Adhkar, Duas & Listening History
-- Safe, idempotent, additive migration. Preserves all existing tables and data.
-- Run in your existing Supabase Dashboard -> SQL Editor -> New Query.

-- Extend profiles safely with locale, theme, font, and Dynamic Island preferences
alter table public.profiles add column if not exists locale text not null default 'en' check (locale in ('ar', 'en'));
alter table public.profiles add column if not exists numeral_system text not null default 'western' check (numeral_system in ('western', 'arabic'));
alter table public.profiles add column if not exists arabic_font text not null default 'IBM Plex Sans Arabic';
alter table public.profiles add column if not exists theme_id text not null default 'obsidian';
alter table public.profiles add column if not exists island_position text not null default 'top-center';
alter table public.profiles add column if not exists custom_accent text;
alter table public.profiles add column if not exists launch_at_startup boolean not null default false;
alter table public.profiles add column if not exists minimize_to_tray boolean not null default true;

-- Favorite reciters
create table if not exists public.favorite_reciters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reciter_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, reciter_id)
);

-- Favorite Surahs
create table if not exists public.favorite_surahs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  surah_number integer not null check (surah_number >= 1 and surah_number <= 114),
  created_at timestamptz not null default now(),
  unique (user_id, surah_number)
);

-- Listening history
create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reciter_id text not null,
  surah_number integer not null check (surah_number >= 1 and surah_number <= 114),
  position_seconds double precision not null default 0,
  played_at timestamptz not null default now()
);

create index if not exists idx_listening_history_user_time on public.listening_history (user_id, played_at desc);

-- Download metadata
create table if not exists public.download_metadata (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('recitation', 'mushaf_pack', 'backup')),
  item_key text not null,
  filename text not null,
  size_bytes bigint default 0,
  created_at timestamptz not null default now(),
  unique (user_id, kind, item_key)
);

-- Dhikr progress & custom collections
create table if not exists public.dhikr_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  dhikr_id text not null,
  log_date date not null default current_date,
  count integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, dhikr_id, log_date)
);

create table if not exists public.custom_dhikr (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  arabic_text text not null,
  target_count integer not null default 33,
  created_at timestamptz not null default now()
);

-- Dua favorites & Adhkar favorites
create table if not exists public.spiritual_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('dua', 'dhikr')),
  item_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

-- Enable Row Level Security & strict auth.uid() isolation
alter table public.favorite_reciters enable row level security;
alter table public.favorite_surahs enable row level security;
alter table public.listening_history enable row level security;
alter table public.download_metadata enable row level security;
alter table public.dhikr_progress enable row level security;
alter table public.custom_dhikr enable row level security;
alter table public.spiritual_favorites enable row level security;

drop policy if exists "favorite_reciters_own" on public.favorite_reciters;
create policy "favorite_reciters_own" on public.favorite_reciters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "favorite_surahs_own" on public.favorite_surahs;
create policy "favorite_surahs_own" on public.favorite_surahs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "listening_history_own" on public.listening_history;
create policy "listening_history_own" on public.listening_history for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "download_metadata_own" on public.download_metadata;
create policy "download_metadata_own" on public.download_metadata for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "dhikr_progress_own" on public.dhikr_progress;
create policy "dhikr_progress_own" on public.dhikr_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "custom_dhikr_own" on public.custom_dhikr;
create policy "custom_dhikr_own" on public.custom_dhikr for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "spiritual_favorites_own" on public.spiritual_favorites;
create policy "spiritual_favorites_own" on public.spiritual_favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
