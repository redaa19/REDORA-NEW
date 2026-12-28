-- REDORA Migration 004: Timezone, Asr Method & Adhan Preferences Sync
-- Safe, idempotent, additive migration. Preserves all existing tables and user records.
-- Run manually in your Supabase Dashboard -> SQL Editor -> New Query.

alter table public.profiles
  add column if not exists timezone text;

alter table public.profiles
  add column if not exists asr_method text not null default 'Shafi'
  check (asr_method in ('Shafi', 'Hanafi'));

alter table public.profiles
  add column if not exists adhan_preferences jsonb;

-- Existing RLS policy on public.profiles (auth.uid() = id) automatically protects all new columns.
