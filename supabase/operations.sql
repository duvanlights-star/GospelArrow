-- GospelArrow application snapshots. Run once as the project database owner.
-- The first copy, round-trip check and schedule commit together.
begin;
set local statement_timeout = '35s';
set local lock_timeout = '4s';
create extension if not exists pg_cron;
create schema gospelarrow_recovery;
revoke all on schema gospelarrow_recovery from public, anon, authenticated, service_role;
create table gospelarrow_recovery.snapshots (
  snapshot_day date primary key,
  captured_at timestamptz not null default now(),
  data jsonb not null check (jsonb_typeof(data) = 'object')
);
alter table gospelarrow_recovery.snapshots enable row level security;
revoke all on gospelarrow_recovery.snapshots from public, anon, authenticated, service_role;

-- A stable function reads one consistent database snapshot. Explicit sources
-- exclude credentials, sessions, error logs, rate limits and derived views.
create function gospelarrow_recovery.collect_data() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'profiles', coalesce((select jsonb_agg(to_jsonb(r)) from public.profiles r), '[]'::jsonb),
    'moderator_permissions', coalesce((select jsonb_agg(to_jsonb(r)) from public.moderator_permissions r), '[]'::jsonb),
    'site_settings', coalesce((select jsonb_agg(to_jsonb(r)) from public.site_settings r), '[]'::jsonb),
    'site_public_info', coalesce((select jsonb_agg(to_jsonb(r)) from public.site_public_info r), '[]'::jsonb),
    'learn_content', coalesce((select jsonb_agg(to_jsonb(r)) from public.learn_content r), '[]'::jsonb),
    'news_sources', coalesce((select jsonb_agg(to_jsonb(r)) from public.news_sources r), '[]'::jsonb),
    'news_stories', coalesce((select jsonb_agg(to_jsonb(r)) from public.news_stories r), '[]'::jsonb),
    'posts', coalesce((select jsonb_agg(to_jsonb(r)) from public.posts r), '[]'::jsonb),
    'likes', coalesce((select jsonb_agg(to_jsonb(r)) from public.likes r), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(to_jsonb(r)) from public.comments r), '[]'::jsonb),
    'reactions', coalesce((select jsonb_agg(to_jsonb(r)) from public.reactions r), '[]'::jsonb),
    'reports', coalesce((select jsonb_agg(to_jsonb(r)) from public.reports r), '[]'::jsonb),
    'community_messages', coalesce((select jsonb_agg(to_jsonb(r)) from public.community_messages r), '[]'::jsonb),
    'community_message_reports', coalesce((select jsonb_agg(to_jsonb(r)) from public.community_message_reports r), '[]'::jsonb),
    'notifications', coalesce((select jsonb_agg(to_jsonb(r)) from public.notifications r), '[]'::jsonb),
    'appeals', coalesce((select jsonb_agg(to_jsonb(r)) from public.appeals r), '[]'::jsonb),
    'moderation_audit_log', coalesce((select jsonb_agg(to_jsonb(r)) from public.moderation_audit_log r), '[]'::jsonb),
    'reading_library', coalesce((select jsonb_agg(to_jsonb(r)) from public.reading_library r), '[]'::jsonb)
  );
$$;

create function gospelarrow_recovery.capture() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  today date := (now() at time zone 'UTC')::date;
  name text;
  source jsonb;
  recovered jsonb;
  snapshot jsonb;
begin
  if not pg_try_advisory_xact_lock(19421852) then return; end if;
  if exists(select from gospelarrow_recovery.snapshots where snapshot_day = today) then return; end if;
  snapshot := gospelarrow_recovery.collect_data();
  if jsonb_array_length(snapshot->'site_settings') <> 1
     or octet_length(snapshot::text) > 16777216 then
    raise exception 'Application snapshot requires an operator review';
  end if;
  insert into gospelarrow_recovery.snapshots(snapshot_day, data) values(today, snapshot);
  -- Reconstruct all saved rows against their actual table types, in memory.
  -- No inserts into public tables, trigger execution or member notifications.
  for name, source in select j.key, j.value from gospelarrow_recovery.snapshots s
    cross join lateral jsonb_each(s.data) j where s.snapshot_day = today
  loop
    execute format('select coalesce(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) from jsonb_populate_recordset(null::public.%I, $1) t', name)
      into recovered using source;
    if recovered is distinct from source then raise exception 'Application snapshot validation failed'; end if;
  end loop;
  -- Rotate only this job's own verified generations, never live records.
  delete from gospelarrow_recovery.snapshots where snapshot_day < today - 6;
end;
$$;
revoke all on function gospelarrow_recovery.collect_data(), gospelarrow_recovery.capture()
  from public, anon, authenticated, service_role;
select gospelarrow_recovery.capture();
select cron.schedule('gospelarrow-daily-v1', '15 2 * * *', 'select gospelarrow_recovery.capture()');

-- Admin-only aggregate status. No snapshots, files or user identifiers are
-- exposed by this function, even to administrators.
create function public.gospelarrow_operations() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'lastSnapshot', (select max(captured_at) from gospelarrow_recovery.snapshots),
    'copies', (select count(*) from gospelarrow_recovery.snapshots),
    'scheduled', exists(select from cron.job where jobname = 'gospelarrow-daily-v1' and active),
    'errors24h', (select count(*) from public.client_error_events where created_at >= now() - interval '24 hours')
  );
end;
$$;
revoke all on function public.gospelarrow_operations() from public, anon, service_role;
grant execute on function public.gospelarrow_operations() to authenticated;
do $$
begin
  if has_schema_privilege('authenticated','gospelarrow_recovery','usage')
     or has_schema_privilege('anon','gospelarrow_recovery','usage')
     or has_table_privilege('authenticated','gospelarrow_recovery.snapshots','select')
     or has_table_privilege('anon','gospelarrow_recovery.snapshots','select')
     or has_function_privilege('anon','public.gospelarrow_operations()','execute')
     or not exists(select from cron.job where jobname = 'gospelarrow-daily-v1' and active)
     or not exists(select from gospelarrow_recovery.snapshots where snapshot_day = (now() at time zone 'UTC')::date)
  then raise exception 'Snapshot or access verification failed'; end if;
end $$;
commit;
select 'Private snapshot verified' as result,
  (select count(*) from jsonb_object_keys(s.data)) as tables,
  (select schedule from cron.job where jobname = 'gospelarrow-daily-v1' and active) as daily_utc
from gospelarrow_recovery.snapshots s order by captured_at desc limit 1;
