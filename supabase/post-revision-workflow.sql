-- Pending-post revision workflow and server-side quality rules.
-- Run after notifications.sql, account-status-enforcement.sql, audit.sql,
-- and spam-monitoring.sql. This migration does not change approved posts.

alter table public.posts add column if not exists revision_state text not null default 'none';
alter table public.posts add column if not exists revision_request text;
alter table public.posts add column if not exists revision_requested_at timestamptz;
alter table public.posts add column if not exists revision_requested_by uuid references public.profiles(id) on delete set null;
alter table public.posts add column if not exists revision_submitted_at timestamptz;

alter table public.posts drop constraint if exists posts_revision_state_check;
alter table public.posts add constraint posts_revision_state_check
check (revision_state in ('none', 'requested', 'resubmitted'));

alter table public.posts drop constraint if exists posts_revision_request_check;
alter table public.posts add constraint posts_revision_request_check
check (revision_request is null or char_length(revision_request) between 10 and 1000);

create index if not exists posts_moderation_revision_idx
on public.posts(status, revision_state, created_at desc);

alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check
check (type in ('comment', 'reaction', 'report', 'revision'));

create or replace function public.validate_post_content_quality()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.title := btrim(new.title);
  new.description := btrim(new.description);

  if char_length(new.title) < 8 or char_length(new.title) > 100 then
    raise exception 'POST_TITLE_QUALITY: Titles must contain between 8 and 100 characters.';
  end if;

  if char_length(new.description) < 40 or char_length(new.description) > 5000 then
    raise exception 'POST_DESCRIPTION_QUALITY: Descriptions must contain between 40 and 5000 characters.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_post_content_quality_trigger on public.posts;
create trigger validate_post_content_quality_trigger
before insert or update of title, description on public.posts
for each row execute function public.validate_post_content_quality();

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
  if not public.is_admin_or_moderator() then
    raise exception 'MODERATOR_REQUIRED: Only an active moderator can request post changes.';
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

create or replace function public.resubmit_post_revision(
  target_post_id uuid,
  next_title text,
  next_description text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_title text;
  clean_description text;
begin
  if auth.uid() is null or not public.is_active_member() then
    raise exception 'ACTIVE_MEMBER_REQUIRED: An active member account is required.';
  end if;

  clean_title := btrim(coalesce(next_title, ''));
  clean_description := btrim(coalesce(next_description, ''));

  if char_length(clean_title) < 8 or char_length(clean_title) > 100 then
    raise exception 'POST_TITLE_QUALITY: Titles must contain between 8 and 100 characters.';
  end if;

  if char_length(clean_description) < 40 or char_length(clean_description) > 5000 then
    raise exception 'POST_DESCRIPTION_QUALITY: Descriptions must contain between 40 and 5000 characters.';
  end if;

  update public.posts
  set title = clean_title,
      description = clean_description,
      revision_state = 'resubmitted',
      revision_submitted_at = now()
  where id = target_post_id
    and author_id = auth.uid()
    and status = 'pending'
    and revision_state = 'requested';

  if not found then
    raise exception 'REVISION_NOT_AVAILABLE: This pending revision request is no longer available.';
  end if;
end;
$$;

revoke all on function public.request_post_revision(uuid, text) from public;
revoke all on function public.resubmit_post_revision(uuid, text, text) from public;
grant execute on function public.request_post_revision(uuid, text) to authenticated;
grant execute on function public.resubmit_post_revision(uuid, text, text) to authenticated;

comment on function public.request_post_revision(uuid, text) is
'Requests improvements to a pending post without hiding, rejecting, or altering approved content.';
comment on function public.resubmit_post_revision(uuid, text, text) is
'Allows an active author to revise and return a requested pending post to the moderation queue.';
