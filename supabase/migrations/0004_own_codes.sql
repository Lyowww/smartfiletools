-- Sign-in codes created by our own server (4 digits). Only a hash is stored. Run after 0003_otp.sql.
create table if not exists public.otp_codes (
  email text primary key check (char_length(email) <= 320),
  code_hash text not null check (char_length(code_hash) = 64),
  expires_at timestamptz not null,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.otp_codes enable row level security;  -- no policies: the server (service role) only

-- Checks a guess atomically, so parallel requests can't exceed the attempt limit.
-- Returns 'ok' (code is used up), 'wrong', 'expired' or 'locked' (too many wrong guesses; the code is destroyed).
create or replace function public.otp_attempt(p_email text, p_hash text, p_max integer default 5) returns text
language plpgsql security definer set search_path = public as $$
declare r public.otp_codes;
begin
  select * into r from public.otp_codes where email = p_email for update;
  if not found or r.expires_at < now() then
    delete from public.otp_codes where email = p_email;
    return 'expired';
  end if;
  if r.code_hash = p_hash then
    delete from public.otp_codes where email = p_email;
    return 'ok';
  end if;
  if r.attempts + 1 >= p_max then
    delete from public.otp_codes where email = p_email;
    return 'locked';
  end if;
  update public.otp_codes set attempts = attempts + 1 where email = p_email;
  return 'wrong';
end $$;
revoke all on function public.otp_attempt(text, text, integer) from public, anon, authenticated;
grant execute on function public.otp_attempt(text, text, integer) to service_role;

create or replace function public.purge_old_usage() returns void language sql security definer set search_path = public as $$
  delete from public.usage_events where created_at < now() - interval '60 days';
  delete from public.documents where expires_at is not null and expires_at < now();
  delete from public.otp_log where created_at < now() - interval '2 days';
  delete from public.otp_codes where expires_at < now();
$$;
