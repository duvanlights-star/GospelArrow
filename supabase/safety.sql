-- Account safety controls. Run after schema.sql, access.sql, reactions.sql,
-- comment-moderation.sql, report-moderation.sql, and interaction-fixes.sql.

alter table public.profiles add column if not exists account_status text not null default 'active';
alter table public.profiles add column if not exists suspended_until timestamptz;
alter table public.profiles add column if not exists suspension_reason text;
alter table public.profiles drop constraint if exists profiles_account_status_check;
alter table public.profiles add constraint profiles_account_status_check check (account_status in ('active', 'muted', 'suspended', 'disabled'));

create or replace function public.is_active_member()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (
        account_status = 'active'
        or (account_status = 'suspended' and suspended_until is not null and suspended_until <= now())
      )
  );
$$;

drop policy if exists "Signed-in users can submit posts" on public.posts;
create policy "Signed-in users can submit posts" on public.posts
for insert to authenticated
with check (auth.uid() = author_id and public.is_active_member());

drop policy if exists "Signed-in users can comment" on public.comments;
create policy "Signed-in users can comment" on public.comments
for insert to authenticated
with check (auth.uid() = author_id and public.is_active_member());

drop policy if exists "Signed-in users can react" on public.reactions;
create policy "Signed-in users can react" on public.reactions
for insert to authenticated
with check (auth.uid() = user_id and public.is_active_member());

drop policy if exists "Users can report content" on public.reports;
create policy "Users can report content" on public.reports
for insert to authenticated
with check (
  auth.uid() = reporter_id
  and public.is_active_member()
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
