-- Reversible report moderation. Run after quality-hardening.sql.
-- Adds moderator notes while preserving the existing audit trail.

alter table public.reports add column if not exists moderator_reason text;
alter table public.reports drop constraint if exists reports_moderator_reason_check;
alter table public.reports add constraint reports_moderator_reason_check check (moderator_reason is null or char_length(moderator_reason) between 3 and 1000);
create index if not exists reports_reviewed_status_idx on public.reports(status, reviewed_at desc);

-- Moderators can already manage report rows through report-moderation.sql.
-- Reopening a report clears its current outcome metadata, while audit.sql keeps
-- the previous update in public.moderation_audit_log for accountability.
