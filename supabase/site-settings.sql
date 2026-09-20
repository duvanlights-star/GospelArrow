create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  require_post_approval boolean not null default true,
  comments_enabled boolean not null default true,
  reactions_enabled boolean not null default true,
  image_uploads_enabled boolean not null default true,
  discord_announcements_enabled boolean not null default false,
  news_feed_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;
alter table public.site_settings enable row level security;
drop policy if exists "Public settings are readable" on public.site_settings;
create policy "Public settings are readable" on public.site_settings for select using (true);
drop policy if exists "Admins can update settings" on public.site_settings;
create policy "Admins can update settings" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
