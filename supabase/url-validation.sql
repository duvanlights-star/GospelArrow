-- Validate user-provided profile links. Run after profile-growth.sql.
-- NOT VALID keeps existing rows intact while enforcing new and updated values.

create or replace function public.is_safe_https_url(value text)
returns boolean
language sql
immutable
as $$
  select value ~* '^https://[A-Za-z0-9.-]+(:[0-9]+)?([/?#].*)?$';
$$;

create or replace function public.is_safe_youtube_url(value text)
returns boolean
language sql
immutable
as $$
  select value ~* '^https://((www|m|music)\.)?youtube\.com([/:?#]|$)'
    or value ~* '^https://youtu\.be([/:?#]|$)';
$$;

alter table public.profiles drop constraint if exists profiles_website_url_https_check;
alter table public.profiles add constraint profiles_website_url_https_check
  check (website_url is null or (btrim(website_url) = website_url and public.is_safe_https_url(website_url))) not valid;

alter table public.profiles drop constraint if exists profiles_youtube_url_check;
alter table public.profiles add constraint profiles_youtube_url_check
  check (youtube_channel_url is null or (btrim(youtube_channel_url) = youtube_channel_url and public.is_safe_youtube_url(youtube_channel_url))) not valid;
