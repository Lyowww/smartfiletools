-- Paid Pro subscriptions (Polar). Written only by the server from verified webhooks. Run after 0005.
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  provider text not null default 'polar',
  status text not null check (char_length(status) <= 40),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  -- When the provider last changed this subscription: older events never overwrite newer ones.
  event_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
create policy "subscriptions: select own" on public.subscriptions for select using (auth.uid() = user_id);

-- Webhooks are delivered more than once; each event id is processed once.
create table if not exists public.billing_events (
  id text primary key check (char_length(id) <= 120),
  type text not null check (char_length(type) <= 80),
  created_at timestamptz not null default now()
);
alter table public.billing_events enable row level security;
