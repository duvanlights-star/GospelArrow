-- GospelArrow interaction repair migration.
-- Run this once in Supabase SQL Editor after schema.sql.

create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('like', 'pray')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, type)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now(),
  constraint report_has_target check (post_id is not null or comment_id is not null)
);

alter table public.posts add column if not exists reporting_locked boolean not null default false;
alter table public.comments add column if not exists reporting_locked boolean not null default false;
alter table public.reports alter column reason drop not null;
alter table public.reports drop constraint if exists reports_reason_check;
alter table public.reports add constraint reports_reason_check check (reason is null or char_length(reason) between 3 and 500);

alter table public.reactions enable row level security;
alter table public.reports enable row level security;
alter table public.comments enable row level security;

drop policy if exists "Reaction counts are public" on public.reactions;
create policy "Reaction counts are public" on public.reactions for select using (true);
drop policy if exists "Signed-in users can react" on public.reactions;
create policy "Signed-in users can react" on public.reactions for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can remove their reactions" on public.reactions;
create policy "Users can remove their reactions" on public.reactions for delete to authenticated using (auth.uid() = user_id);

create or replace function public.is_admin_or_moderator()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'moderator')
  );
$$;

drop policy if exists "Users can report content" on public.reports;
create policy "Users can report content" on public.reports
for insert to authenticated
with check (
  auth.uid() = reporter_id
  and (
    (post_id is not null and comment_id is null and exists (
      select 1 from public.posts where posts.id = post_id and posts.reporting_locked = false
    ))
    or
    (comment_id is not null and post_id is null and exists (
      select 1 from public.comments where comments.id = comment_id and comments.reporting_locked = false
    ))
  )
);

drop policy if exists "Users can see their reports" on public.reports;
create policy "Users can see their reports" on public.reports for select to authenticated using (auth.uid() = reporter_id);
drop policy if exists "Moderators can manage reports" on public.reports;
create policy "Moderators can manage reports" on public.reports for all to authenticated using (public.is_admin_or_moderator()) with check (public.is_admin_or_moderator());

drop policy if exists "Authors can delete their comments" on public.comments;
create policy "Authors can delete their comments" on public.comments for delete to authenticated using (auth.uid() = author_id);
drop policy if exists "Authors can edit their comments" on public.comments;
create policy "Authors can edit their comments" on public.comments for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Moderators can delete comments" on public.comments;
create policy "Moderators can delete comments" on public.comments for delete to authenticated using (public.is_admin_or_moderator());

