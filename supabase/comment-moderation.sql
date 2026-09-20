-- Run after schema.sql. This migration includes the admin-role helper function.
-- Authors may remove their own comments; admins and moderators may remove any comment.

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

alter table public.comments add column if not exists status text not null default 'visible';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'comments_status_check') then
    alter table public.comments add constraint comments_status_check check (status in ('visible', 'hidden'));
  end if;
end $$;

drop policy if exists "Public comments are readable" on public.comments;
create policy "Public comments are readable" on public.comments
for select using (status = 'visible' and exists (select 1 from public.posts where posts.id = post_id and posts.status = 'approved'));

alter table public.comments enable row level security;

drop policy if exists "Authors can delete their comments" on public.comments;
create policy "Authors can delete their comments"
on public.comments
for delete
to authenticated
using (auth.uid() = author_id);

drop policy if exists "Moderators can delete comments" on public.comments;
create policy "Moderators can delete comments"
on public.comments
for delete
to authenticated
using (public.is_admin_or_moderator());

drop policy if exists "Authors can edit their comments" on public.comments;
create policy "Authors can edit their comments"
on public.comments
for update
to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);
