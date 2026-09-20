-- Native Fellowship Chat. Run after schema.sql, safety.sql, and
-- report-moderation.sql. This migration is safe to rerun.

create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'fellowship' check (channel in ('fellowship')),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  status text not null default 'active' check (status in ('active', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists community_messages_channel_created_idx
on public.community_messages(channel, created_at desc);

create table if not exists public.community_message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.community_messages(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text check (reason is null or char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  moderator_reason text check (moderator_reason is null or char_length(moderator_reason) between 3 and 1000),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists community_message_open_report_idx
on public.community_message_reports(message_id, reporter_id)
where status = 'open';

create index if not exists community_message_reports_status_created_idx
on public.community_message_reports(status, created_at desc);

alter table public.community_messages enable row level security;
alter table public.community_message_reports enable row level security;

grant select, insert, delete on public.community_messages to authenticated;
grant update on public.community_messages to authenticated;
grant select, insert, update on public.community_message_reports to authenticated;

drop policy if exists "Members can read active chat messages" on public.community_messages;
create policy "Members can read active chat messages" on public.community_messages
for select to authenticated
using (status = 'active' or author_id = auth.uid() or public.is_admin_or_moderator());

drop policy if exists "Active members can post chat messages" on public.community_messages;
create policy "Active members can post chat messages" on public.community_messages
for insert to authenticated
with check (
  auth.uid() = author_id
  and channel = 'fellowship'
  and status = 'active'
  and public.is_active_member()
);

drop policy if exists "Authors can delete chat messages" on public.community_messages;
create policy "Authors can delete chat messages" on public.community_messages
for delete to authenticated
using (auth.uid() = author_id or public.is_admin_or_moderator());

drop policy if exists "Moderators can update chat messages" on public.community_messages;
create policy "Moderators can update chat messages" on public.community_messages
for update to authenticated
using (public.is_admin_or_moderator())
with check (public.is_admin_or_moderator());

drop policy if exists "Members can submit chat reports" on public.community_message_reports;
create policy "Members can submit chat reports" on public.community_message_reports
for insert to authenticated
with check (
  auth.uid() = reporter_id
  and status = 'open'
  and public.is_active_member()
  and exists (
    select 1 from public.community_messages
    where community_messages.id = message_id
      and community_messages.status = 'active'
      and community_messages.author_id <> auth.uid()
  )
);

drop policy if exists "Members can read their chat reports" on public.community_message_reports;
create policy "Members can read their chat reports" on public.community_message_reports
for select to authenticated
using (auth.uid() = reporter_id or public.is_admin_or_moderator());

drop policy if exists "Moderators can review chat reports" on public.community_message_reports;
create policy "Moderators can review chat reports" on public.community_message_reports
for update to authenticated
using (public.is_admin_or_moderator())
with check (public.is_admin_or_moderator());

create or replace function public.enforce_community_message_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.body := btrim(new.body);
  if char_length(new.body) < 1 then
    raise exception 'chat_message_empty';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.author_id::text, 0));

  if exists (
    select 1 from public.community_messages
    where author_id = new.author_id and created_at > now() - interval '5 seconds'
  ) then
    raise exception 'chat_rate_limit_short';
  end if;

  if (
    select count(*) from public.community_messages
    where author_id = new.author_id and created_at > now() - interval '1 minute'
  ) >= 12 then
    raise exception 'chat_rate_limit_minute';
  end if;

  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists enforce_community_message_limits_trigger on public.community_messages;
create trigger enforce_community_message_limits_trigger
before insert on public.community_messages
for each row execute function public.enforce_community_message_limits();

do $$
begin
  alter publication supabase_realtime add table public.community_messages;
exception when duplicate_object then null;
end;
$$;

do $$
begin
  if to_regprocedure('public.write_moderation_audit()') is not null then
    execute 'drop trigger if exists audit_community_messages_trigger on public.community_messages';
    execute 'create trigger audit_community_messages_trigger after update or delete on public.community_messages for each row execute function public.write_moderation_audit()';
    execute 'drop trigger if exists audit_community_message_reports_trigger on public.community_message_reports';
    execute 'create trigger audit_community_message_reports_trigger after update on public.community_message_reports for each row execute function public.write_moderation_audit()';
  end if;
end;
$$;
