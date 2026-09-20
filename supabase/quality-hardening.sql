-- GospelArrow final database hardening. Run after audit.sql.
-- This migration does not remove content or existing capabilities.

alter table public.reports add column if not exists reviewed_by uuid references public.profiles(id) on delete set null;
alter table public.reports add column if not exists reviewed_at timestamptz;
create index if not exists reports_reviewed_by_idx on public.reports(reviewed_by, reviewed_at desc);

create or replace function public.validate_report_target()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if num_nonnulls(new.post_id, new.comment_id) <> 1 then
    raise exception 'REPORT_TARGET_INVALID: A report must target exactly one post or one comment.';
  end if;
  return new;
end;
$$;

drop trigger if exists validate_report_target_trigger on public.reports;
create trigger validate_report_target_trigger
before insert or update on public.reports
for each row execute function public.validate_report_target();

-- These indexes close the concurrency gap left by a trigger-only duplicate check.
create unique index if not exists reports_one_open_post_idx
on public.reports(post_id)
where post_id is not null and status = 'open';

create unique index if not exists reports_one_open_comment_idx
on public.reports(comment_id)
where comment_id is not null and status = 'open';
