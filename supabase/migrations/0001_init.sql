-- SmartFileTools initial schema. Run in the Supabase SQL editor or with `supabase db push`.
-- Every table has Row Level Security; users can only see their own rows.

create extension if not exists "pgcrypto";

-- ── Profiles ──────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 120),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  plan_expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles for select using (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Users may edit their display name but never their plan.
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Documents (metadata only; bytes live in Storage) ─────────────────
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  mime_type text not null check (char_length(mime_type) <= 120),
  size_bytes bigint not null check (size_bytes >= 0),
  storage_path text check (storage_path like user_id::text || '/%'),
  kind text not null default 'file' check (kind in ('file', 'cv', 'ocr', 'exam')),
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);

create index if not exists documents_user_idx on public.documents (user_id, updated_at desc);
alter table public.documents enable row level security;

create policy "documents: select own" on public.documents for select using (auth.uid() = user_id);
create policy "documents: insert own" on public.documents for insert with check (auth.uid() = user_id);
create policy "documents: update own" on public.documents for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents: delete own" on public.documents for delete using (auth.uid() = user_id);

-- ── Activity (no document contents) ───────────────────────────────────
create table if not exists public.activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  tool text not null check (char_length(tool) <= 60),
  action text not null check (char_length(action) <= 120),
  meta jsonb not null default '{}'::jsonb check (pg_column_size(meta) <= 2048),
  created_at timestamptz not null default now()
);

create index if not exists activity_user_idx on public.activity (user_id, created_at desc);
alter table public.activity enable row level security;
create policy "activity: select own" on public.activity for select using (auth.uid() = user_id);
create policy "activity: insert own" on public.activity for insert with check (auth.uid() = user_id);
create policy "activity: delete own" on public.activity for delete using (auth.uid() = user_id);

-- ── Usage events (quota source of truth; written by the server with the service role) ──
create table if not exists public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  anon_key text check (anon_key is null or char_length(anon_key) = 32),
  feature text not null check (char_length(feature) <= 40),
  units integer not null default 1 check (units > 0),
  created_at timestamptz not null default now(),
  check (user_id is not null or anon_key is not null)
);

create index if not exists usage_user_idx on public.usage_events (user_id, feature, created_at);
create index if not exists usage_anon_idx on public.usage_events (anon_key, feature, created_at);
create index if not exists usage_feature_idx on public.usage_events (feature, created_at);
alter table public.usage_events enable row level security;
-- Users can read their own usage; no insert/update/delete policies → only the service role writes.
create policy "usage: select own" on public.usage_events for select using (auth.uid() = user_id);

-- ── Saved CVs ─────────────────────────────────────────────────────────
create table if not exists public.cv_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'My CV' check (char_length(title) <= 120),
  locale text not null default 'en' check (locale in ('en', 'hy')),
  data jsonb not null check (pg_column_size(data) <= 200000),
  updated_at timestamptz not null default now()
);

alter table public.cv_documents enable row level security;
create policy "cv: all own" on public.cv_documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Storage bucket (private) ──────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit)
values ('user-files', 'user-files', false, 157286400)
on conflict (id) do nothing;

create policy "storage: read own" on storage.objects for select
  using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage: write own" on storage.objects for insert
  with check (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage: update own" on storage.objects for update
  using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage: delete own" on storage.objects for delete
  using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── Retention ─────────────────────────────────────────────────────────
-- Usage events older than 60 days are not needed for daily quotas.
create or replace function public.purge_old_usage() returns void language sql security definer set search_path = public as $$
  delete from public.usage_events where created_at < now() - interval '60 days';
  delete from public.documents where expires_at is not null and expires_at < now();
$$;
-- Schedule with pg_cron (Dashboard → Database → Cron):  select cron.schedule('purge', '0 3 * * *', 'select public.purge_old_usage()');
-- Note: deleting a documents row does not delete its Storage object; the purge job in docs/DEPLOYMENT.md covers both.
