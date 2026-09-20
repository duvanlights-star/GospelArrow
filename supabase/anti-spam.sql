-- Run after schema.sql, reactions.sql, report-moderation.sql, and interaction-fixes.sql.
-- Server-side anti-spam protections for reports, posts, and comments.

-- Keep only the oldest open report for each post/comment target.
with ranked as (
  select id,
    row_number() over (
      partition by case
        when post_id is not null then 'post:' || post_id::text
        else 'comment:' || comment_id::text
      end
      order by created_at asc, id asc
    ) as row_number
  from public.reports
  where status = 'open'
)
update public.reports
set status = 'dismissed'
where id in (select id from ranked where row_number > 1);

create or replace function public.prevent_report_spam()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  -- Maximum of five reports from one account per hour.
  select count(*) into recent_count
  from public.reports
  where reporter_id = new.reporter_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 5 then
    raise exception 'REPORT_RATE_LIMIT: You have reached the report limit. Please try again later.';
  end if;

  -- Only one open report may exist for a target, regardless of reporter.
  if exists (
    select 1 from public.reports
    where status = 'open'
      and ((new.post_id is not null and post_id = new.post_id)
        or (new.comment_id is not null and comment_id = new.comment_id))
  ) then
    raise exception 'REPORT_ALREADY_OPEN: This content already has an open report.';
  end if;

  -- A reporter cannot submit the same target again for 24 hours, even after
  -- an administrator dismisses or reviews the earlier report.
  if exists (
    select 1 from public.reports
    where reporter_id = new.reporter_id
      and created_at > now() - interval '24 hours'
      and ((new.post_id is not null and post_id = new.post_id)
        or (new.comment_id is not null and comment_id = new.comment_id))
  ) then
    raise exception 'REPORT_DUPLICATE: You have already reported this content recently.';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_report_spam_trigger on public.reports;
create trigger prevent_report_spam_trigger
before insert on public.reports
for each row execute function public.prevent_report_spam();

create or replace function public.prevent_duplicate_post_spam()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  -- Maximum of three submissions from one account per hour.
  select count(*) into recent_count
  from public.posts
  where author_id = new.author_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 3 then
    raise exception 'POST_RATE_LIMIT: You have reached the submission limit. Please try again later.';
  end if;

  if exists (
    select 1 from public.posts
    where author_id = new.author_id
      and type = new.type
      and status in ('pending', 'approved', 'reported', 'hidden')
      and lower(trim(title)) = lower(trim(new.title))
      and lower(trim(description)) = lower(trim(new.description))
  ) then
    raise exception 'DUPLICATE_POST: This Talent or Testimony has already been submitted and is awaiting review or already published.';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_duplicate_post_spam_trigger on public.posts;
create trigger prevent_duplicate_post_spam_trigger
before insert on public.posts
for each row execute function public.prevent_duplicate_post_spam();

create or replace function public.prevent_comment_spam()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
  post_recent_count integer;
begin
  -- Maximum of fifteen comments from one account per hour.
  select count(*) into recent_count
  from public.comments
  where author_id = new.author_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 15 then
    raise exception 'COMMENT_RATE_LIMIT: You have reached the comment limit. Please try again later.';
  end if;

  -- Maximum of five comments from one account on the same post per hour.
  select count(*) into post_recent_count
  from public.comments
  where author_id = new.author_id
    and post_id = new.post_id
    and created_at > now() - interval '1 hour';

  if post_recent_count >= 5 then
    raise exception 'COMMENT_POST_RATE_LIMIT: You have reached the comment limit for this post. Please try again later.';
  end if;

  if exists (
    select 1 from public.comments
    where post_id = new.post_id
      and author_id = new.author_id
      and created_at > now() - interval '24 hours'
      and lower(trim(body)) = lower(trim(new.body))
  ) then
    raise exception 'DUPLICATE_COMMENT: You have already posted this comment.';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_comment_spam_trigger on public.comments;
create trigger prevent_comment_spam_trigger
before insert on public.comments
for each row execute function public.prevent_comment_spam();
