-- Run after safety.sql, anti-spam.sql, site-settings-enforcement.sql,
-- profile-privacy.sql, and the interaction/moderation migrations.
-- Active accounts can participate. Muted, suspended, and disabled accounts
-- remain able to read the site, but cannot create or change community content.

alter table public.profiles add column if not exists account_status text not null default 'active';
alter table public.profiles add column if not exists suspended_until timestamptz;
alter table public.profiles add column if not exists suspension_reason text;
alter table public.profiles drop constraint if exists profiles_account_status_check;
alter table public.profiles add constraint profiles_account_status_check check (account_status in ('active', 'muted', 'suspended', 'disabled'));

create or replace function public.is_account_active(target_user_id uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = target_user_id
      and (
        account_status = 'active'
        or (account_status = 'suspended' and suspended_until is not null and suspended_until <= now())
      )
  );
$$;

create or replace function public.is_active_member()
returns boolean
language sql
security definer
set search_path = public
as $$
  select public.is_account_active(auth.uid());
$$;

-- Final admin definition: a role alone is not sufficient when the account has
-- been muted, suspended, or disabled.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and public.is_account_active(p.id)
  );
$$;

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
      and public.is_account_active(id)
  );
$$;

create or replace function public.release_expired_suspensions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  released_count integer;
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and public.is_account_active(id)
  ) then
    raise exception 'ADMIN_REQUIRED: Only an active administrator can release suspensions.';
  end if;

  update public.profiles
  set account_status = 'active',
      suspended_until = null,
      suspension_reason = null,
      updated_at = now()
  where account_status = 'suspended'
    and suspended_until is not null
    and suspended_until <= now();

  get diagnostics released_count = row_count;
  return released_count;
end;
$$;

revoke all on function public.release_expired_suspensions() from public;
grant execute on function public.release_expired_suspensions() to authenticated;

create or replace function public.comments_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select comments_enabled from public.site_settings where id = 1), true);
$$;

create or replace function public.reactions_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select reactions_enabled from public.site_settings where id = 1), true);
$$;

create or replace function public.image_uploads_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select image_uploads_enabled from public.site_settings where id = 1), true);
$$;

drop policy if exists "Signed-in users can submit posts" on public.posts;
create policy "Signed-in users can submit posts" on public.posts
for insert to authenticated
with check (auth.uid() = author_id and public.is_active_member());

drop policy if exists "Authors can update pending posts" on public.posts;
create policy "Authors can update pending posts" on public.posts
for update to authenticated
using (auth.uid() = author_id and status = 'pending' and public.is_active_member())
with check (auth.uid() = author_id and status = 'pending' and public.is_active_member());

drop policy if exists "Signed-in users can comment" on public.comments;
create policy "Signed-in users can comment" on public.comments
for insert to authenticated
with check (auth.uid() = author_id and public.is_active_member() and public.comments_are_enabled());

drop policy if exists "Authors can edit their comments" on public.comments;
create policy "Authors can edit their comments"
on public.comments
for update to authenticated
using (auth.uid() = author_id and public.is_active_member())
with check (auth.uid() = author_id and public.is_active_member());

drop policy if exists "Authors can delete their comments" on public.comments;
create policy "Authors can delete their comments"
on public.comments
for delete to authenticated
using (auth.uid() = author_id and public.is_active_member());

drop policy if exists "Moderators can delete comments" on public.comments;
create policy "Moderators can delete comments"
on public.comments
for delete to authenticated
using (public.is_admin_or_moderator());

drop policy if exists "Signed-in users can react" on public.reactions;
create policy "Signed-in users can react" on public.reactions
for insert to authenticated
with check (auth.uid() = user_id and public.is_active_member() and public.reactions_are_enabled());

drop policy if exists "Users can remove their reactions" on public.reactions;
create policy "Users can remove their reactions" on public.reactions
for delete to authenticated
using (auth.uid() = user_id and public.is_active_member());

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

drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile" on public.profiles
for update to authenticated
using (auth.uid() = id and public.is_active_member())
with check (auth.uid() = id and public.is_active_member());

create or replace function public.prevent_member_access_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and auth.uid() = old.id
     and not public.is_admin()
     and (new.role is distinct from old.role
       or new.account_status is distinct from old.account_status
       or new.suspended_until is distinct from old.suspended_until
       or new.suspension_reason is distinct from old.suspension_reason) then
    raise exception 'ACCESS_FIELDS_PROTECTED: Only an active administrator can change roles or account status.';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_member_access_escalation_trigger on public.profiles;
create trigger prevent_member_access_escalation_trigger
before update on public.profiles
for each row execute function public.prevent_member_access_escalation();
