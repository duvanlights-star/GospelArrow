-- Phase 7. Apply once after prayer-groups.sql and operations.sql.
begin;
set local lock_timeout = '4s';
set local statement_timeout = '25s';

-- Journal text is never included in the community schema projections, chat,
-- realtime publication, analytics, reading progress or workstation exports.
create table public.prayer_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 4000),
  answered boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revision integer not null default 1 check (revision > 0)
);
create index prayer_entries_owner_idx on public.prayer_entries(user_id,created_at desc,id);
alter table public.prayer_entries enable row level security;
revoke all on public.prayer_entries from public, anon, authenticated, service_role;
grant select, delete on public.prayer_entries to authenticated;
grant insert (id,user_id,title,body,answered), update (title,body,answered)
  on public.prayer_entries to authenticated;
create policy "Readers manage their own prayer entries" on public.prayer_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.prepare_prayer_entry() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.title := regexp_replace(new.title,'^[[:space:]]+|[[:space:]]+$','','g');
  new.body := regexp_replace(new.body,'^[[:space:]]+|[[:space:]]+$','','g');
  if tg_op='UPDATE' then
    new.revision := old.revision + 1;
    new.updated_at := clock_timestamp();
  end if;
  return new;
end $$;
revoke all on function public.prepare_prayer_entry() from public, anon, authenticated, service_role;
create trigger prepare_prayer_entry before insert or update on public.prayer_entries
  for each row execute function public.prepare_prayer_entry();

-- Membership is independent of study completions. Preserve prayer channels
-- and all existing messages while adding three distinct study conversations.
alter table public.reading_library add column study_groups text[] not null default '{}'
  check (study_groups <@ array['study-mark','study-psalms','study-letters']
    and cardinality(study_groups) <= 3 and coalesce(array_ndims(study_groups),1) = 1);
grant update (study_groups) on public.reading_library to authenticated;

create function public.set_study_group(p_owner uuid, p_channel text, p_join boolean)
returns text[] language plpgsql security invoker set search_path = '' as $$
declare
  result text[];
begin
  if auth.uid() is null or p_owner is distinct from auth.uid() or p_join is null
    or p_channel is null or p_channel not in ('study-mark','study-psalms','study-letters')
    or (p_join and not public.is_active_member()) then
    raise insufficient_privilege;
  end if;
  insert into public.reading_library as r (user_id, study_groups)
    values (p_owner, case when p_join then array[p_channel] else '{}'::text[] end)
    on conflict (user_id) do update set study_groups = case
      when not p_join then array_remove(r.study_groups,p_channel)
      when p_channel = any(r.study_groups) then r.study_groups
      else array_append(r.study_groups,p_channel) end
    returning study_groups into result;
  return result;
end $$;
revoke all on function public.set_study_group(uuid,text,boolean) from public, anon;
grant execute on function public.set_study_group(uuid,text,boolean) to authenticated;

alter table public.community_messages
  drop constraint community_messages_channel_check,
  add constraint community_messages_channel_check check (channel in (
    'fellowship','prayer-peace','prayer-gratitude','prayer-neighbours',
    'study-mark','study-psalms','study-letters'
  ));
alter policy "Members can read active chat messages" on public.community_messages using (
  (select public.is_admin_or_moderator()) or (
    (status = 'active' or author_id = (select auth.uid())) and
    (channel = 'fellowship' or ((select public.is_active_member()) and exists (
      select 1 from public.reading_library r where r.user_id = (select auth.uid())
        and (community_messages.channel = any(r.prayer_groups) or community_messages.channel = any(r.study_groups))
    )))
  )
);
alter policy "Active members can post chat messages" on public.community_messages with check (
  (select auth.uid()) = author_id and status = 'active' and (select public.is_active_member())
  and (channel = 'fellowship' or exists (
    select 1 from public.reading_library r where r.user_id = (select auth.uid())
      and (community_messages.channel = any(r.prayer_groups) or community_messages.channel = any(r.study_groups))
  ))
);

-- In-project recovery stays inside the existing restricted schema. Keep the
-- previous allowlist and append the journal. No API access to snapshot rows.
create or replace function gospelarrow_recovery.collect_data() returns jsonb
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
    'prayer_entries', coalesce((select jsonb_agg(to_jsonb(r)) from public.prayer_entries r), '[]'::jsonb),
    'reading_library', coalesce((select jsonb_agg(to_jsonb(r)) from public.reading_library r), '[]'::jsonb)
  );
$$;

revoke all on function gospelarrow_recovery.collect_data() from public, anon, authenticated, service_role;

-- Anonymous clients and application service credentials have no journal grant.
-- Test real policies with disposable readers. No user or sample rows persist.
savepoint verify_phase_seven;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  entry_id uuid := gen_random_uuid();
  original uuid := gen_random_uuid();
  reply uuid := gen_random_uuid();
  snap jsonb;
begin
  if has_table_privilege('anon','public.prayer_entries','select')
    or has_table_privilege('service_role','public.prayer_entries','select')
    or has_column_privilege('authenticated','public.prayer_entries','user_id','update')
    or has_function_privilege('anon','public.set_study_group(uuid,text,boolean)','execute')
    or has_function_privilege('authenticated','gospelarrow_recovery.collect_data()','execute')
    or exists(select from pg_publication_tables where pubname='supabase_realtime'
      and schemaname='public' and tablename='prayer_entries')
    then raise exception 'Unexpected grants or publication'; end if;
  insert into auth.users(id) values (a),(b),(c);
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',a::text,true);
  insert into public.prayer_entries(id,user_id,title,body) values (entry_id,a,' Test ',' A ');
  if not exists(select from public.prayer_entries where id=entry_id and title='Test' and body='A' and revision=1)
    then raise exception 'Owner read failed'; end if;
  update public.prayer_entries set answered=true, body='B' where id=entry_id and user_id=a and revision=1;
  if not found then raise exception 'Owner edit failed'; end if;
  update public.prayer_entries set body='Old value' where id=entry_id and revision=1;
  if found then raise exception 'Stale write'; end if;
  delete from public.prayer_entries where id=entry_id and revision=1;
  if found then raise exception 'Stale deletion'; end if;
  begin
    insert into public.prayer_entries(user_id,title,body) values (a,'Test',chr(10));
    raise exception 'Blank accepted';
  exception when check_violation then null; end;
  begin
    insert into public.prayer_entries(user_id,title,body) values (a,'Test',repeat('x',4001));
    raise exception 'Overlong accepted';
  exception when check_violation then null; end;
  perform public.set_prayer_group(a,'prayer-peace',true);
  perform public.set_study_group(a,'study-mark',true);
  if public.set_study_group(a,'study-mark',true) <> array['study-mark'] then raise exception 'Double join'; end if;
  update public.reading_library set completed=array['study:mark:1','outreach:listen'] where user_id=a;
  insert into public.community_messages(id,channel,author_id,body) values (original,'study-mark',a,'Test A');

  perform set_config('request.jwt.claim.sub',b::text,true);
  if exists(select from public.prayer_entries where id=entry_id) then raise exception 'Cross-reader select'; end if;
  update public.prayer_entries set title='Test B' where id=entry_id;
  if found then raise exception 'Cross-reader edit'; end if;
  delete from public.prayer_entries where id=entry_id;
  if found then raise exception 'Cross-reader delete'; end if;
  begin
    insert into public.prayer_entries(user_id,title,body) values (a,'Test B','Blocked');
    raise exception 'Cross-reader insertion';
  exception when insufficient_privilege then null; end;
  perform public.set_prayer_group(b,'prayer-peace',true);
  perform public.set_study_group(b,'study-letters',true);
  if exists(select from public.community_messages where id=original) then raise exception 'Wrong group'; end if;
  begin
    insert into public.community_messages(channel,author_id,body) values ('study-mark',b,'Blocked');
    raise exception 'Non-member post';
  exception when insufficient_privilege then null; end;
  begin
    perform public.set_study_group(a,'study-mark',false);
    raise exception 'Cross-reader change';
  exception when insufficient_privilege then null; end;
  perform public.set_study_group(b,'study-mark',true);
  if not exists(select from public.community_messages where id=original) then raise exception 'Member read'; end if;
  begin
    insert into public.community_messages(channel,author_id,body,reply_to) values ('prayer-peace',b,'Blocked',original);
    raise exception 'Wrong-room reply';
  exception when raise_exception then if sqlerrm <> 'chat_reply_unavailable' then raise; end if; end;
  insert into public.community_messages(id,channel,author_id,body,reply_to) values (reply,'study-mark',b,'Test B',original);
  perform set_config('request.jwt.claim.sub',c::text,true);
  perform public.set_study_group(c,'study-psalms',true);
  if exists(select from public.community_messages where id in (original,reply)) then raise exception 'Room mix'; end if;

  reset role;
  snap := gospelarrow_recovery.collect_data();
  if not exists(select from jsonb_populate_recordset(null::public.prayer_entries,snap->'prayer_entries')
    where id=entry_id and user_id=a and answered and body='B' and revision=2)
    or (select count(*) from jsonb_object_keys(snap)) <> 19 then raise exception 'Snapshot validation'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',a::text,true);
  if not exists(select from public.community_messages where id=reply)
    or not exists(select from public.reading_library where user_id=a and prayer_groups=array['prayer-peace']
      and study_groups=array['study-mark'] and completed[1]='study:mark:1') then raise exception 'Compatibility'; end if;
  perform public.set_study_group(a,'study-mark',false);
  if exists(select from public.community_messages where id=reply) then raise exception 'Leave failed'; end if;
  delete from public.prayer_entries where id=entry_id and user_id=a and revision=2;
  if not found then raise exception 'Owner delete failed'; end if;
end $$;
rollback to savepoint verify_phase_seven;
notify pgrst, 'reload schema';
commit;
select 'Private journal and study checks passed' as result,
  (select count(*) from public.prayer_entries) as entries,
  (select count(*) from public.reading_library where cardinality(study_groups)>0) as study_memberships;
