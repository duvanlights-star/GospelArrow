-- Database-managed Christian News Feed sources and manual story briefings.
-- Run after staff-permissions.sql and audit.sql.

alter table public.moderator_permissions
  add column if not exists manage_news boolean not null default false;

create or replace function public.has_staff_permission(requested_permission text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    left join public.moderator_permissions mp on mp.profile_id = p.id
    where p.id = auth.uid()
      and public.is_account_active(p.id)
      and (
        p.role = 'admin'
        or (
          p.role = 'moderator'
          and case requested_permission
            when 'review_submissions' then coalesce(mp.review_submissions, false)
            when 'manage_learn' then coalesce(mp.manage_learn, false)
            when 'manage_news' then coalesce(mp.manage_news, false)
            else false
          end
        )
      )
  );
$$;

revoke all on function public.has_staff_permission(text) from public;
grant execute on function public.has_staff_permission(text) to authenticated;

create table if not exists public.news_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  feed_url text not null unique check (feed_url ~ '^https://[^[:space:]]+$'),
  enabled boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.news_stories (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  summary text not null check (char_length(btrim(summary)) between 10 and 600),
  source text not null check (char_length(btrim(source)) between 2 and 100),
  url text not null unique check (url ~ '^https://[^[:space:]]+$'),
  category text not null default 'Christian News Feed' check (char_length(btrim(category)) between 2 and 80),
  image_url text check (image_url is null or image_url = '' or image_url ~ '^https://[^[:space:]]+$'),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  published_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_sources_enabled_idx on public.news_sources(enabled, updated_at desc);
create index if not exists news_stories_public_idx on public.news_stories(status, featured desc, published_at desc);

alter table public.news_sources enable row level security;
alter table public.news_stories enable row level security;

drop policy if exists "Enabled news sources are readable" on public.news_sources;
create policy "Enabled news sources are readable" on public.news_sources
for select using (enabled = true);

drop policy if exists "Admins can read all news sources" on public.news_sources;
create policy "Admins can read all news sources" on public.news_sources
for select to authenticated using (public.is_admin());

drop policy if exists "Admins can create news sources" on public.news_sources;
create policy "Admins can create news sources" on public.news_sources
for insert to authenticated with check (
  public.is_admin() and created_by = auth.uid() and updated_by = auth.uid()
);

drop policy if exists "Admins can update news sources" on public.news_sources;
create policy "Admins can update news sources" on public.news_sources
for update to authenticated using (public.is_admin()) with check (
  public.is_admin() and updated_by = auth.uid()
);

drop policy if exists "Admins can delete news sources" on public.news_sources;
create policy "Admins can delete news sources" on public.news_sources
for delete to authenticated using (public.is_admin());

drop policy if exists "Published news stories are readable" on public.news_stories;
create policy "Published news stories are readable" on public.news_stories
for select using (status = 'published');

drop policy if exists "Permitted staff can read news stories" on public.news_stories;
create policy "Permitted staff can read news stories" on public.news_stories
for select to authenticated using (public.has_staff_permission('manage_news'));

drop policy if exists "Permitted staff can create news stories" on public.news_stories;
create policy "Permitted staff can create news stories" on public.news_stories
for insert to authenticated with check (
  public.has_staff_permission('manage_news')
  and created_by = auth.uid()
  and updated_by = auth.uid()
);

drop policy if exists "Permitted staff can update news stories" on public.news_stories;
create policy "Permitted staff can update news stories" on public.news_stories
for update to authenticated using (public.has_staff_permission('manage_news')) with check (
  public.has_staff_permission('manage_news') and updated_by = auth.uid()
);

create or replace function public.set_news_content_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists news_sources_updated_at_trigger on public.news_sources;
create trigger news_sources_updated_at_trigger
before update on public.news_sources
for each row execute function public.set_news_content_updated_at();

drop trigger if exists news_stories_updated_at_trigger on public.news_stories;
create trigger news_stories_updated_at_trigger
before update on public.news_stories
for each row execute function public.set_news_content_updated_at();

drop trigger if exists audit_news_sources_trigger on public.news_sources;
create trigger audit_news_sources_trigger
after insert or update or delete on public.news_sources
for each row execute function public.write_moderation_audit();

drop trigger if exists audit_news_stories_trigger on public.news_stories;
create trigger audit_news_stories_trigger
after insert or update on public.news_stories
for each row execute function public.write_moderation_audit();
