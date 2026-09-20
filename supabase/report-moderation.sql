-- Run after reactions.sql. Makes report review policies safe to rerun.

alter table public.posts add column if not exists reporting_locked boolean not null default false;
alter table public.comments add column if not exists reporting_locked boolean not null default false;

alter table public.reports alter column reason drop not null;
alter table public.reports drop constraint if exists reports_reason_check;
alter table public.reports add constraint reports_reason_check check (reason is null or char_length(reason) between 3 and 500);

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

alter table public.reports enable row level security;

drop policy if exists "Moderators can review all posts" on public.posts;
create policy "Moderators can review all posts" on public.posts
for select to authenticated
using (public.is_admin_or_moderator());

drop policy if exists "Users can report content" on public.reports;
create policy "Users can report content" on public.reports
for insert to authenticated
with check (
  auth.uid() = reporter_id
  and (
    (post_id is not null and comment_id is null and exists (
      select 1 from public.posts
      where posts.id = post_id and posts.reporting_locked = false
    ))
    or
    (comment_id is not null and post_id is null and exists (
      select 1 from public.comments
      where comments.id = comment_id and comments.reporting_locked = false
    ))
  )
);

drop policy if exists "Users can see their reports" on public.reports;
create policy "Users can see their reports" on public.reports
for select to authenticated
using (auth.uid() = reporter_id);

drop policy if exists "Moderators can manage reports" on public.reports;
create policy "Moderators can manage reports" on public.reports
for all to authenticated
using (public.is_admin_or_moderator())
with check (public.is_admin_or_moderator());

drop policy if exists "Moderators can lock post reporting" on public.posts;
create policy "Moderators can lock post reporting" on public.posts
for update to authenticated
using (public.is_admin_or_moderator())
with check (public.is_admin_or_moderator());

drop policy if exists "Moderators can delete posts" on public.posts;
create policy "Moderators can delete posts" on public.posts
for delete to authenticated
using (public.is_admin_or_moderator());

drop policy if exists "Moderators can lock comment reporting" on public.comments;
create policy "Moderators can lock comment reporting" on public.comments
for update to authenticated
using (public.is_admin_or_moderator())
with check (public.is_admin_or_moderator());
