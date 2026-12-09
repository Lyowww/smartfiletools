-- Published websites (built in the website builder) and their custom domains.
-- Run in the Supabase SQL editor after 0001_init.sql.

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  -- The subdomain: <slug>.<your sites domain>. Globally unique, lowercase.
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  title text check (title is null or char_length(title) <= 200),
  html text not null check (octet_length(html) <= 3145728),
  published boolean not null default true,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz not null default now()
);

create index if not exists sites_user_idx on public.sites (user_id, updated_at desc);
alter table public.sites enable row level security;

-- Owners manage their own sites. Anyone may read a published one (the page is public anyway).
create policy "sites: select own or published" on public.sites for select using (auth.uid() = user_id or published);
create policy "sites: insert own" on public.sites for insert with check (auth.uid() = user_id);
create policy "sites: update own" on public.sites for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sites: delete own" on public.sites for delete using (auth.uid() = user_id);

create table if not exists public.site_domains (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  domain text not null unique check (domain = lower(domain) and char_length(domain) between 4 and 253),
  status text not null default 'pending' check (status in ('pending', 'active', 'error')),
  -- DNS records Vercel asks for to prove ownership, e.g. [{"type":"TXT","domain":"_vercel.example.com","value":"vc-domain-verify=..."}]
  verification jsonb not null default '[]'::jsonb check (pg_column_size(verification) <= 4096),
  message text check (message is null or char_length(message) <= 300),
  created_at timestamptz not null default now()
);

create index if not exists site_domains_site_idx on public.site_domains (site_id);
alter table public.site_domains enable row level security;

-- Visitors' requests look a domain up, so active domains are readable. Writes go through the server only.
create policy "domains: select own or active" on public.site_domains for select using (auth.uid() = user_id or status = 'active');
