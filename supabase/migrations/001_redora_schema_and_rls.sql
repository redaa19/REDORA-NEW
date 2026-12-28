-- REDORA Idempotent Schema & Row Level Security Migration
-- Run inside your existing Supabase Dashboard -> SQL Editor -> New Query.
-- Preserves all existing tables and records. Safe to run multiple times.

create extension if not exists pgcrypto;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default 'REDORA Member',
  avatar_url text,
  city text not null default 'Mecca',
  latitude double precision not null default 21.4225,
  longitude double precision not null default 39.8262,
  prayer_method text not null default 'UmmAlQura',
  hydration_goal_ml integer not null default 2500,
  theme_mode text not null default 'dark' check (theme_mode in ('dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists city text not null default 'Mecca';
alter table public.profiles add column if not exists latitude double precision not null default 21.4225;
alter table public.profiles add column if not exists longitude double precision not null default 39.8262;
alter table public.profiles add column if not exists prayer_method text not null default 'UmmAlQura';
alter table public.profiles add column if not exists hydration_goal_ml integer not null default 2500;
alter table public.profiles add column if not exists theme_mode text not null default 'dark';
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- 2. TASKS
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  notes text default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text not null default 'Personal',
  due_date date,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_user_due on public.tasks (user_id, due_date);
create index if not exists idx_tasks_user_completed on public.tasks (user_id, completed);

-- 3. HABITS & HABIT LOGS
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null default 'Wellness',
  target_per_week integer not null default 7,
  color_token text not null default 'emerald',
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  log_date date not null,
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create index if not exists idx_habit_logs_user_date on public.habit_logs (user_id, log_date);

-- 4. GOALS & GOAL MILESTONES
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text default '',
  horizon text not null default 'weekly' check (horizon in ('daily', 'weekly', 'monthly', 'yearly')),
  target_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_goals_user_horizon on public.goals (user_id, horizon);
create index if not exists idx_milestones_goal on public.goal_milestones (goal_id);

-- 5. PRAYER LOGS
create table if not exists public.prayer_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  log_date date not null,
  prayer_name text not null check (prayer_name in ('Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha')),
  status text not null default 'prayed' check (status in ('prayed', 'late', 'missed', 'pending')),
  prayed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, log_date, prayer_name)
);

create index if not exists idx_prayer_logs_user_date on public.prayer_logs (user_id, log_date);

-- 6. DAILY CHECK-INS (New additive table)
create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  checkin_date date not null,
  mood text not null default 'steady',
  daily_note text default '',
  water_ml integer not null default 0,
  focus_minutes integer not null default 0,
  achievements text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

-- 7. QURAN BOOKMARKS & READING PROGRESS (New additive tables)
create table if not exists public.quran_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  surah_number integer not null,
  surah_name text not null,
  ayah_number integer not null,
  note text default '',
  created_at timestamptz not null default now(),
  unique (user_id, surah_number, ayah_number)
);

create table if not exists public.quran_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  last_surah_number integer not null default 1,
  last_ayah_number integer not null default 1,
  pages_read integer not null default 0,
  daily_goal_pages integer not null default 4,
  updated_at timestamptz not null default now()
);

-- 8. SHELF ITEMS (Quick notes, links, references)
create table if not exists public.shelf_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text not null,
  kind text not null default 'note' check (kind in ('note', 'link', 'snippet')),
  created_at timestamptz not null default now()
);

-- =========================================================================
-- ROW LEVEL SECURITY (Strict per-user isolation)
-- =========================================================================

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.goals enable row level security;
alter table public.goal_milestones enable row level security;
alter table public.prayer_logs enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.quran_bookmarks enable row level security;
alter table public.quran_progress enable row level security;
alter table public.shelf_items enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Generic strict isolation helper policies
drop policy if exists "tasks_all_own" on public.tasks;
create policy "tasks_all_own" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "habits_all_own" on public.habits;
create policy "habits_all_own" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "habit_logs_all_own" on public.habit_logs;
create policy "habit_logs_all_own" on public.habit_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "goals_all_own" on public.goals;
create policy "goals_all_own" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "goal_milestones_all_own" on public.goal_milestones;
create policy "goal_milestones_all_own" on public.goal_milestones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "prayer_logs_all_own" on public.prayer_logs;
create policy "prayer_logs_all_own" on public.prayer_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_checkins_all_own" on public.daily_checkins;
create policy "daily_checkins_all_own" on public.daily_checkins for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "quran_bookmarks_all_own" on public.quran_bookmarks;
create policy "quran_bookmarks_all_own" on public.quran_bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "quran_progress_all_own" on public.quran_progress;
create policy "quran_progress_all_own" on public.quran_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "shelf_items_all_own" on public.shelf_items;
create policy "shelf_items_all_own" on public.shelf_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile row on new signup
create or replace function public.handle_new_redora_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'member'), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_redora on auth.users;
create trigger on_auth_user_created_redora
  after insert on auth.users
  for each row execute function public.handle_new_redora_user();
