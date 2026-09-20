-- Per-moderator responsibilities. Run after account-status-enforcement.sql,
-- post-revision-workflow.sql, and learn-content.sql.

create table if not exists public.moderator_permissions (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  id uuid not null default gen_random_uuid() unique,
  review_submissions boolean not null default false,
  manage_learn boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.moderator_permissions enable row level security;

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
            else false
          end
        )
      )
  );
$$;

revoke all on function public.has_staff_permission(text) from public;
grant execute on function public.has_staff_permission(text) to authenticated;

drop policy if exists "Staff can read relevant moderator permissions" on public.moderator_permissions;
create policy "Staff can read relevant moderator permissions" on public.moderator_permissions
for select to authenticated using (
  profile_id = auth.uid()
  or exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and public.is_account_active(id)
  )
);

drop policy if exists "Admins can create moderator permissions" on public.moderator_permissions;
create policy "Admins can create moderator permissions" on public.moderator_permissions
for insert to authenticated with check (
  updated_by = auth.uid()
  and exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and public.is_account_active(id)
  )
  and exists (
    select 1 from public.profiles
    where id = profile_id and role = 'moderator'
  )
);

drop policy if exists "Admins can update moderator permissions" on public.moderator_permissions;
create policy "Admins can update moderator permissions" on public.moderator_permissions
for update to authenticated using (
  exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and public.is_account_active(id)
  )
) with check (
  updated_by = auth.uid()
  and exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and public.is_account_active(id)
  )
  and exists (
    select 1 from public.profiles
    where id = profile_id and role = 'moderator'
  )
);

create or replace function public.set_moderator_permissions_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists moderator_permissions_updated_at_trigger on public.moderator_permissions;
create trigger moderator_permissions_updated_at_trigger
before update on public.moderator_permissions
for each row execute function public.set_moderator_permissions_updated_at();

-- A moderator without review_submissions cannot bypass the interface and alter
-- a pending submission directly. Authors may still edit/resubmit their own work.
create or replace function public.enforce_pending_post_review_permission()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and old.status = 'pending'
     and old.author_id is distinct from auth.uid()
     and public.is_admin_or_moderator()
     and not public.has_staff_permission('review_submissions') then
    raise exception 'REVIEW_SUBMISSIONS_REQUIRED: You have not been assigned permission to review pending submissions.';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_pending_post_review_permission_trigger on public.posts;
create trigger enforce_pending_post_review_permission_trigger
before update on public.posts
for each row execute function public.enforce_pending_post_review_permission();

create or replace function public.request_post_revision(target_post_id uuid, request_text text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  post_author uuid;
  clean_request text;
begin
  if not public.has_staff_permission('review_submissions') then
    raise exception 'REVIEW_SUBMISSIONS_REQUIRED: You have not been assigned permission to review pending submissions.';
  end if;

  clean_request := btrim(coalesce(request_text, ''));
  if char_length(clean_request) < 10 or char_length(clean_request) > 1000 then
    raise exception 'REVISION_REQUEST_LENGTH: Explain the requested change in 10 to 1000 characters.';
  end if;

  select author_id into post_author
  from public.posts
  where id = target_post_id and status = 'pending'
  for update;

  if not found then
    raise exception 'PENDING_POST_REQUIRED: Changes can only be requested for a pending post.';
  end if;

  update public.posts
  set revision_state = 'requested',
      revision_request = clean_request,
      revision_requested_at = now(),
      revision_requested_by = auth.uid(),
      revision_submitted_at = null
  where id = target_post_id;

  insert into public.notifications(recipient_id, actor_id, type, post_id, message)
  values (post_author, auth.uid(), 'revision', target_post_id, 'A moderator requested changes to your pending post.');
end;
$$;

revoke all on function public.request_post_revision(uuid, text) from public;
grant execute on function public.request_post_revision(uuid, text) to authenticated;

drop policy if exists "Admins can read Learn content" on public.learn_content;
drop policy if exists "Admins can create Learn content" on public.learn_content;
drop policy if exists "Admins can update Learn content" on public.learn_content;

drop policy if exists "Permitted staff can read Learn content" on public.learn_content;
create policy "Permitted staff can read Learn content" on public.learn_content
for select to authenticated using (public.has_staff_permission('manage_learn'));

drop policy if exists "Permitted staff can create Learn content" on public.learn_content;
create policy "Permitted staff can create Learn content" on public.learn_content
for insert to authenticated with check (
  public.has_staff_permission('manage_learn')
  and created_by = auth.uid()
  and updated_by = auth.uid()
);

drop policy if exists "Permitted staff can update Learn content" on public.learn_content;
create policy "Permitted staff can update Learn content" on public.learn_content
for update to authenticated using (
  public.has_staff_permission('manage_learn')
) with check (
  public.has_staff_permission('manage_learn')
  and updated_by = auth.uid()
);

drop trigger if exists audit_moderator_permissions_trigger on public.moderator_permissions;
create trigger audit_moderator_permissions_trigger
after insert or update on public.moderator_permissions
for each row execute function public.write_moderation_audit();
