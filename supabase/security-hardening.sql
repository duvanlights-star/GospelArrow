-- GospelArrow production security hardening.
--
-- Run once after news-feed-management.sql. This migration:
--   * prevents moderators from changing protected access fields on themselves;
--   * removes admin powers from suspended, muted, or disabled administrators;
--   * replaces the SECURITY DEFINER public_profiles view with a safe
--     SECURITY INVOKER view backed by a public-only projection table;
--   * removes direct execution rights from internal trigger functions; and
--   * removes object-listing policies from public image buckets while keeping
--     their public object URLs working.
--
-- It does not delete profiles, posts, comments, images, roles, or moderator
-- assignments. The transaction rolls back as a unit if any statement fails.

begin;

-- An administrator is privileged only while the account is active. This
-- function is used by role, settings, and news-management policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and public.is_account_active(p.id)
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Members and moderators may edit ordinary profile fields, but only an active
-- administrator may change roles or account-status fields. Using is_admin()
-- here closes the moderator self-promotion path.
create or replace function public.prevent_member_access_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null
     and auth.uid() = old.id
     and not public.is_admin()
     and (new.role is distinct from old.role
       or new.account_status is distinct from old.account_status
       or new.suspended_until is distinct from old.suspended_until
       or new.suspension_reason is distinct from old.suspension_reason) then
    raise exception 'ACCESS_FIELDS_PROTECTED: Only an active administrator can change roles or account status.';
  end if;
  return new;
end;
$$;

revoke all on function public.prevent_member_access_escalation() from public, anon, authenticated;

drop trigger if exists prevent_member_access_escalation_trigger on public.profiles;
create trigger prevent_member_access_escalation_trigger
before update on public.profiles
for each row execute function public.prevent_member_access_escalation();

-- Store only fields that are intentionally safe for public browsing. This
-- lets public_profiles use invoker rights without granting public SELECT on
-- private columns such as discord_user_id or account-status details.
create table if not exists public.public_profile_cards (
  id uuid primary key references public.profiles(id) on delete cascade,
  display_name text,
  username text,
  avatar_url text,
  bio text,
  ministry_area text,
  growth_goal text,
  youtube_channel_url text,
  website_url text,
  profile_public boolean not null default true,
  role text not null default 'member'
    check (role in ('member', 'moderator', 'admin'))
);

alter table public.public_profile_cards enable row level security;

revoke all on table public.public_profile_cards from public, anon, authenticated;
grant select on table public.public_profile_cards to anon, authenticated;

drop policy if exists "Public profile cards are readable" on public.public_profile_cards;
create policy "Public profile cards are readable"
on public.public_profile_cards
for select
to anon, authenticated
using (profile_public = true or id = auth.uid());

create or replace function public.sync_public_profile_card()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.public_profile_cards (
    id,
    display_name,
    username,
    avatar_url,
    bio,
    ministry_area,
    growth_goal,
    youtube_channel_url,
    website_url,
    profile_public,
    role
  )
  values (
    new.id,
    new.display_name,
    new.username,
    new.avatar_url,
    new.bio,
    new.ministry_area,
    new.growth_goal,
    new.youtube_channel_url,
    new.website_url,
    new.profile_public,
    new.role
  )
  on conflict (id) do update set
    display_name = excluded.display_name,
    username = excluded.username,
    avatar_url = excluded.avatar_url,
    bio = excluded.bio,
    ministry_area = excluded.ministry_area,
    growth_goal = excluded.growth_goal,
    youtube_channel_url = excluded.youtube_channel_url,
    website_url = excluded.website_url,
    profile_public = excluded.profile_public,
    role = excluded.role;

  return new;
end;
$$;

revoke all on function public.sync_public_profile_card() from public, anon, authenticated;

drop trigger if exists sync_public_profile_card_trigger on public.profiles;
create trigger sync_public_profile_card_trigger
after insert or update of display_name, username, avatar_url, bio,
  ministry_area, growth_goal, youtube_channel_url, website_url,
  profile_public, role
on public.profiles
for each row execute function public.sync_public_profile_card();

insert into public.public_profile_cards (
  id,
  display_name,
  username,
  avatar_url,
  bio,
  ministry_area,
  growth_goal,
  youtube_channel_url,
  website_url,
  profile_public,
  role
)
select
  p.id,
  p.display_name,
  p.username,
  p.avatar_url,
  p.bio,
  p.ministry_area,
  p.growth_goal,
  p.youtube_channel_url,
  p.website_url,
  p.profile_public,
  p.role
from public.profiles p
on conflict (id) do update set
  display_name = excluded.display_name,
  username = excluded.username,
  avatar_url = excluded.avatar_url,
  bio = excluded.bio,
  ministry_area = excluded.ministry_area,
  growth_goal = excluded.growth_goal,
  youtube_channel_url = excluded.youtube_channel_url,
  website_url = excluded.website_url,
  profile_public = excluded.profile_public,
  role = excluded.role;

create or replace view public.public_profiles
with (security_invoker = true)
as
select
  id,
  display_name,
  username,
  avatar_url,
  bio,
  ministry_area,
  growth_goal,
  youtube_channel_url,
  website_url,
  profile_public,
  role
from public.public_profile_cards;

revoke all on table public.public_profiles from public, anon, authenticated;
grant select on table public.public_profiles to anon, authenticated;

-- Public buckets already permit direct reads through their public object URLs.
-- Removing these broad SELECT policies prevents clients from listing every
-- stored filename without affecting image display.
drop policy if exists "Public can view post images" on storage.objects;
drop policy if exists "Profile images are publicly readable" on storage.objects;

-- Pure validation functions do not access database objects and can use an
-- empty search path, satisfying the database linter without behavior changes.
alter function public.is_safe_https_url(text) set search_path = '';
alter function public.is_safe_youtube_url(text) set search_path = '';

-- Trigger functions are invoked by their triggers; browser/API roles never
-- need permission to call them directly.
do $$
declare
  trigger_function record;
begin
  for trigger_function in
    select p.oid::regprocedure as signature
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prorettype = 'pg_catalog.trigger'::pg_catalog.regtype
  loop
    execute pg_catalog.format(
      'revoke all on function %s from public, anon, authenticated',
      trigger_function.signature
    );
  end loop;
end;
$$;

-- Internal authorization helpers are needed by signed-in policies, not by
-- anonymous callers. Public content/settings getters remain publicly callable.
revoke all on function public.is_account_active(uuid) from public, anon;
revoke all on function public.is_active_member() from public, anon;
revoke all on function public.is_admin_or_moderator() from public, anon;
revoke all on function public.has_staff_permission(text) from public, anon;

grant execute on function public.is_account_active(uuid) to authenticated;
grant execute on function public.is_active_member() to authenticated;
grant execute on function public.is_admin_or_moderator() to authenticated;
grant execute on function public.has_staff_permission(text) to authenticated;

-- Fail the transaction if the critical protections are not present.
do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_trigger t
    join pg_catalog.pg_class c on c.oid = t.tgrelid
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'profiles'
      and t.tgname = 'prevent_member_access_escalation_trigger'
      and not t.tgisinternal
  ) then
    raise exception 'Security migration verification failed: access-escalation trigger is missing.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'public_profiles'
      and c.reloptions @> array['security_invoker=true']
  ) then
    raise exception 'Security migration verification failed: public_profiles is not a security-invoker view.';
  end if;

  if exists (
    select 1
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prorettype = 'pg_catalog.trigger'::pg_catalog.regtype
      and (
        pg_catalog.has_function_privilege('anon', p.oid, 'execute')
        or pg_catalog.has_function_privilege('authenticated', p.oid, 'execute')
      )
  ) then
    raise exception 'Security migration verification failed: a trigger function remains directly executable.';
  end if;
end;
$$;

commit;
