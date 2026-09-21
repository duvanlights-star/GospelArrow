-- Durable API abuse protection and one-time Discord announcement delivery.
-- Run after security-hardening.sql.

begin;

create table if not exists public.api_rate_limits (
  scope text not null,
  key_hash text not null,
  window_started_at timestamptz not null default now(),
  hits integer not null default 1 check (hits > 0),
  primary key (scope, key_hash)
);

alter table public.api_rate_limits enable row level security;
revoke all on table public.api_rate_limits from public, anon, authenticated;

create or replace function public.consume_api_rate_limit(
  requested_scope text,
  requested_key_hash text,
  maximum_hits integer,
  window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed boolean;
begin
  if requested_scope !~ '^[a-z0-9-]{1,80}$'
     or requested_key_hash !~ '^[a-f0-9]{64}$'
     or maximum_hits < 1 or maximum_hits > 1000
     or window_seconds < 1 or window_seconds > 86400 then
    raise exception 'INVALID_RATE_LIMIT: Invalid rate-limit parameters.';
  end if;

  insert into public.api_rate_limits as limits (
    scope,
    key_hash,
    window_started_at,
    hits
  )
  values (
    requested_scope,
    requested_key_hash,
    pg_catalog.now(),
    1
  )
  on conflict (scope, key_hash) do update set
    window_started_at = case
      when limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => window_seconds)
        then pg_catalog.now()
      else limits.window_started_at
    end,
    hits = case
      when limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => window_seconds)
        then 1
      else limits.hits + 1
    end
  returning hits <= maximum_hits into allowed;

  return allowed;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer)
from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer)
to service_role;

alter table public.posts
  add column if not exists discord_announced_at timestamptz,
  add column if not exists discord_announcement_claimed_at timestamptz,
  add column if not exists discord_announcement_claim uuid;

create or replace function public.claim_discord_announcement(target_post_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  claim_token uuid;
begin
  update public.posts
  set discord_announcement_claim = extensions.gen_random_uuid(),
      discord_announcement_claimed_at = pg_catalog.now()
  where id = target_post_id
    and status = 'approved'
    and discord_announced_at is null
    and (
      discord_announcement_claimed_at is null
      or discord_announcement_claimed_at < pg_catalog.now() - pg_catalog.make_interval(mins => 10)
    )
  returning discord_announcement_claim into claim_token;

  return claim_token;
end;
$$;

revoke all on function public.claim_discord_announcement(uuid)
from public, anon, authenticated;
grant execute on function public.claim_discord_announcement(uuid)
to service_role;

create or replace function public.complete_discord_announcement(
  target_post_id uuid,
  claim_token uuid,
  was_sent boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  completed boolean;
begin
  update public.posts
  set discord_announced_at = case when was_sent then pg_catalog.now() else discord_announced_at end,
      discord_announcement_claimed_at = null,
      discord_announcement_claim = null
  where id = target_post_id
    and discord_announcement_claim = claim_token
  returning true into completed;

  return coalesce(completed, false);
end;
$$;

revoke all on function public.complete_discord_announcement(uuid, uuid, boolean)
from public, anon, authenticated;
grant execute on function public.complete_discord_announcement(uuid, uuid, boolean)
to service_role;

commit;
