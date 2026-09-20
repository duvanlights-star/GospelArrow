-- Run after profile-growth.sql and access.sql.
-- Public pages should never query the full profiles table because it contains
-- account and Discord fields that are not meant for public browsing.

alter table public.profiles enable row level security;

create or replace function public.is_admin_or_moderator()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'moderator')
  );
$$;

drop policy if exists "Profiles are readable" on public.profiles;
drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Admins and moderators can read profiles" on public.profiles;

create policy "Users can read own profile" on public.profiles
for select to authenticated
using (auth.uid() = id);

create policy "Admins and moderators can read profiles" on public.profiles
for select to authenticated
using (public.is_admin_or_moderator());

drop view if exists public.public_profiles;
create view public.public_profiles as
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
from public.profiles
where profile_public = true
   or id = auth.uid();

grant select on public.public_profiles to anon, authenticated;

