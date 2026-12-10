-- HarborLearn Idempotent Supabase PostgreSQL & Storage Schema
-- Safe to run multiple times in Supabase SQL Editor without duplicate-policy errors.

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  name text not null,
  age_level text not null default 'Level 1 Learner',
  current_level integer not null default 1,
  current_semester integer not null default 1,
  academic_semester text not null default '2026 — Semester 1',
  avatar_url text not null default '',
  support_note text not null default '',
  settings jsonb not null default '{}'::jsonb,
  enabled_modules jsonb not null default '["communication","literacy","numeracy","routines"]'::jsonb,
  pinned_video_ids jsonb not null default '[]'::jsonb,
  hidden_video_ids jsonb not null default '[]'::jsonb,
  daily_streak integer not null default 1,
  level_progress integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure columns exist if upgrading an earlier profiles table
alter table public.profiles add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.profiles add column if not exists current_level integer not null default 1;
alter table public.profiles add column if not exists current_semester integer not null default 1;
alter table public.profiles add column if not exists level_progress integer not null default 0;
alter table public.profiles add column if not exists pinned_video_ids jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists hidden_video_ids jsonb not null default '[]'::jsonb;

create table if not exists public.semester_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  semester_label text not null default '2026 — Semester 1',
  current_level integer not null default 1,
  current_semester integer not null default 1,
  items jsonb not null default '[]'::jsonb,
  current_index integer not null default 0,
  in_progress_step_index integer not null default 0,
  in_progress_answers jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.semester_queue add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.semester_queue add column if not exists current_level integer not null default 1;
alter table public.semester_queue add column if not exists current_semester integer not null default 1;

create table if not exists public.completed_questions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  topic_id text not null,
  module_id text not null,
  level_number integer not null default 1,
  semester_number integer not null default 1,
  completed_at timestamptz not null default now(),
  unique (user_id, semester_number, level_number, question_id)
);

create table if not exists public.watched_videos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id text not null,
  topic_id text not null default 'general',
  level_number integer not null default 1,
  semester_number integer not null default 1,
  watched_at timestamptz not null default now(),
  unique (user_id, video_id)
);

create table if not exists public.game_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  best_score integer not null default 0,
  completions integer not null default 0,
  stars integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, game_id)
);

create table if not exists public.session_logs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  module_id text not null,
  lesson_title text not null,
  level_number integer not null default 1,
  semester_number integer not null default 1,
  completed_at timestamptz not null default now(),
  steps_completed integer not null default 0,
  first_try_count integer not null default 0,
  total_scored_steps integer not null default 0,
  is_routine boolean not null default false
);

-- Shared daily verified YouTube video cache across devices (level-aware)
create table if not exists public.daily_topic_videos (
  cache_key text primary key,
  topic_id text not null,
  level_number integer not null default 1,
  semester_number integer not null default 1,
  date_key text not null,
  query_used text not null default '',
  videos jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Self-healing registry of broken/unembeddable video IDs
create table if not exists public.blocked_video_ids (
  video_id text primary key,
  reason text not null default 'playback_error',
  error_code integer,
  reported_at timestamptz not null default now()
);

-- Explicit Grants
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.semester_queue to authenticated;
grant select, insert, update, delete on public.completed_questions to authenticated;
grant select, insert, update, delete on public.watched_videos to authenticated;
grant select, insert, update, delete on public.game_progress to authenticated;
grant select, insert, update, delete on public.session_logs to authenticated;
grant select on public.daily_topic_videos to anon, authenticated;
grant insert, update on public.daily_topic_videos to authenticated;
grant select, insert on public.blocked_video_ids to anon, authenticated;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.semester_queue enable row level security;
alter table public.completed_questions enable row level security;
alter table public.watched_videos enable row level security;
alter table public.game_progress enable row level security;
alter table public.session_logs enable row level security;
alter table public.daily_topic_videos enable row level security;
alter table public.blocked_video_ids enable row level security;

-- Drop existing policies cleanly before recreating (idempotent)
drop policy if exists "Users manage own profiles" on public.profiles;
create policy "Users manage own profiles"
  on public.profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own semester queues" on public.semester_queue;
create policy "Users manage own semester queues"
  on public.semester_queue for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own completed questions" on public.completed_questions;
create policy "Users manage own completed questions"
  on public.completed_questions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own watched videos" on public.watched_videos;
create policy "Users manage own watched videos"
  on public.watched_videos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own game progress" on public.game_progress;
create policy "Users manage own game progress"
  on public.game_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own session logs" on public.session_logs;
create policy "Users manage own session logs"
  on public.session_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Anyone reads daily verified topic videos" on public.daily_topic_videos;
create policy "Anyone reads daily verified topic videos"
  on public.daily_topic_videos for select
  using (true);

drop policy if exists "Authenticated users write daily topic videos" on public.daily_topic_videos;
create policy "Authenticated users write daily topic videos"
  on public.daily_topic_videos for insert
  with check (auth.role() in ('authenticated', 'service_role'));

drop policy if exists "Authenticated users update daily topic videos" on public.daily_topic_videos;
create policy "Authenticated users update daily topic videos"
  on public.daily_topic_videos for update
  using (auth.role() in ('authenticated', 'service_role'));

drop policy if exists "Anyone reads blocked video registry" on public.blocked_video_ids;
create policy "Anyone reads blocked video registry"
  on public.blocked_video_ids for select
  using (true);

drop policy if exists "Authenticated or anon devices report blocked video" on public.blocked_video_ids;
create policy "Authenticated or anon devices report blocked video"
  on public.blocked_video_ids for insert
  with check (true);

-- Storage bucket for compressed learner avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated users upload avatars" on storage.objects;
create policy "Authenticated users upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
