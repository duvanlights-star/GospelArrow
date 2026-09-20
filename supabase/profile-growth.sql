-- Run after schema.sql. Adds the fields used by the GospelArrow member profile.

alter table public.profiles add column if not exists ministry_area text;
alter table public.profiles add column if not exists growth_goal text;
alter table public.profiles add column if not exists youtube_channel_url text;
alter table public.profiles add column if not exists website_url text;
alter table public.profiles add column if not exists profile_public boolean not null default true;

-- The existing access.sql policies already let members update their own profile
-- and let the community read public profile metadata.
