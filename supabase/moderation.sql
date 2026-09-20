create or replace function public.is_admin_or_moderator() returns boolean language sql security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'moderator')); $$;
drop policy if exists "Moderators can review all posts" on public.posts;
create policy "Moderators can review all posts" on public.posts for select to authenticated using (public.is_admin_or_moderator());
drop policy if exists "Moderators can update post status" on public.posts;
create policy "Moderators can update post status" on public.posts for update to authenticated using (public.is_admin_or_moderator()) with check (public.is_admin_or_moderator());
drop policy if exists "Moderators can review comments" on public.comments;
create policy "Moderators can review comments" on public.comments for select to authenticated using (public.is_admin_or_moderator());
drop policy if exists "Moderators can manage reports" on public.reports;
create policy "Moderators can manage reports" on public.reports for all to authenticated using (public.is_admin_or_moderator()) with check (public.is_admin_or_moderator());
