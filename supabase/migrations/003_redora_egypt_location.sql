-- REDORA Migration 003: Structured Per-User Egypt Location Fields
-- Safe, idempotent, non-destructive migration.
-- Preserves all existing tables, profiles, and user records.
-- Run inside your existing Supabase Dashboard -> SQL Editor -> New Query.

alter table public.profiles add column if not exists country_code text default 'EG';
alter table public.profiles add column if not exists country_name text default 'Egypt';
alter table public.profiles add column if not exists governorate_id text;
alter table public.profiles add column if not exists governorate_ar text;
alter table public.profiles add column if not exists governorate_en text;
alter table public.profiles add column if not exists markaz_id text;
alter table public.profiles add column if not exists markaz_ar text;
alter table public.profiles add column if not exists markaz_en text;
alter table public.profiles add column if not exists locality_id text;
alter table public.profiles add column if not exists locality_ar text;
alter table public.profiles add column if not exists locality_en text;
alter table public.profiles add column if not exists custom_locality text;

create index if not exists idx_profiles_country_gov on public.profiles (country_code, governorate_id);

-- Ensure strict per-user Row Level Security remains active (no cross-user reads or overwrites)
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Also ensure new signups automatically inherit optional safe location metadata if provided at registration
create or replace function public.handle_new_redora_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    display_name,
    avatar_url,
    country_code,
    country_name,
    governorate_id,
    governorate_ar,
    governorate_en,
    markaz_id,
    markaz_ar,
    markaz_en,
    locality_id,
    locality_ar,
    locality_en,
    custom_locality
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'member'), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    coalesce(new.raw_user_meta_data ->> 'country_code', 'EG'),
    coalesce(new.raw_user_meta_data ->> 'country_name', 'Egypt'),
    new.raw_user_meta_data ->> 'governorate_id',
    new.raw_user_meta_data ->> 'governorate_ar',
    new.raw_user_meta_data ->> 'governorate_en',
    new.raw_user_meta_data ->> 'markaz_id',
    new.raw_user_meta_data ->> 'markaz_ar',
    new.raw_user_meta_data ->> 'markaz_en',
    new.raw_user_meta_data ->> 'locality_id',
    new.raw_user_meta_data ->> 'locality_ar',
    new.raw_user_meta_data ->> 'locality_en',
    new.raw_user_meta_data ->> 'custom_locality'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
