-- People who asked to be told when Pro launches. Each person can see and remove only their own row.
create table if not exists public.pro_waitlist (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text check (email is null or char_length(email) <= 320),
  created_at timestamptz not null default now()
);
alter table public.pro_waitlist enable row level security;
create policy "waitlist: select own" on public.pro_waitlist for select using (auth.uid() = user_id);
create policy "waitlist: insert own" on public.pro_waitlist for insert with check (auth.uid() = user_id);
create policy "waitlist: delete own" on public.pro_waitlist for delete using (auth.uid() = user_id);
