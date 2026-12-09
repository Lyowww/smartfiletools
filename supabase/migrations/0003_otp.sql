-- One-time-code sign-in sent by our own mailer instead of Supabase's. Run after 0002_sites.sql.

-- Rate-limit log: written only by the server (RLS on, no policies).
create table if not exists public.otp_log (
  id bigint generated always as identity primary key,
  email text not null check (char_length(email) <= 320),
  ip text check (ip is null or char_length(ip) <= 64),
  created_at timestamptz not null default now()
);
create index if not exists otp_log_email_idx on public.otp_log (email, created_at desc);
create index if not exists otp_log_ip_idx on public.otp_log (ip, created_at desc);
alter table public.otp_log enable row level security;

-- Lets the server tell "sign in" from "create account" without listing every user.
create or replace function public.auth_user_exists(p_email text) returns boolean
language sql security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users where lower(email) = lower(p_email));
$$;
revoke all on function public.auth_user_exists(text) from public, anon, authenticated;
grant execute on function public.auth_user_exists(text) to service_role;

create or replace function public.purge_old_usage() returns void language sql security definer set search_path = public as $$
  delete from public.usage_events where created_at < now() - interval '60 days';
  delete from public.documents where expires_at is not null and expires_at < now();
  delete from public.otp_log where created_at < now() - interval '2 days';
$$;
