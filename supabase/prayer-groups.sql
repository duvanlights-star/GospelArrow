-- Phase 6. Apply once after community-chat, account status and reading-library.
-- Keep join choices on the owner's existing private row. They are independent
-- of reading revisions and survive Clear library. Both backup jobs cover them.
begin;
set local lock_timeout = '4s';
set local statement_timeout = '24s';
alter table public.reading_library add column prayer_groups text[] not null default '{}'
  check (prayer_groups <@ array['prayer-peace','prayer-gratitude','prayer-neighbours']
    and cardinality(prayer_groups) <= 3 and coalesce(array_ndims(prayer_groups), 1) = 1);
grant update (prayer_groups) on public.reading_library to authenticated;

-- Signed-out visitors use only the public guide. Deny direct chat access
-- at the grant layer as well as through the existing row-level policies.
revoke all on public.community_messages, public.community_message_reports from anon;
do $$
begin
  if has_table_privilege('anon','public.community_messages','select')
    or has_table_privilege('anon','public.community_message_reports','select')
    or not has_table_privilege('authenticated','public.community_messages','select')
    or not has_table_privilege('authenticated','public.community_message_reports','insert')
    then raise exception 'Unexpected community grants'; end if;
end $$;

create function public.set_prayer_group(p_owner uuid, p_channel text, p_join boolean)
returns text[] language plpgsql security invoker set search_path = '' as $$
declare
  result text[];
begin
  if auth.uid() is null or p_owner is distinct from auth.uid() or p_join is null
    or p_channel is null or p_channel not in ('prayer-peace','prayer-gratitude','prayer-neighbours')
    or (p_join and not public.is_active_member()) then
    raise insufficient_privilege;
  end if;
  insert into public.reading_library as r (user_id, prayer_groups)
    values (p_owner, case when p_join then array[p_channel] else '{}'::text[] end)
    on conflict (user_id) do update set prayer_groups = case
      when not p_join then array_remove(r.prayer_groups,p_channel)
      when p_channel = any(r.prayer_groups) then r.prayer_groups
      else array_append(r.prayer_groups,p_channel) end
    returning prayer_groups into result;
  return result;
end $$;
revoke all on function public.set_prayer_group(uuid,text,boolean) from public, anon;
grant execute on function public.set_prayer_group(uuid,text,boolean) to authenticated;

-- Expand only the channel allowlist. Preserve messages, reporting and throttling.
alter table public.community_messages
  drop constraint community_messages_channel_check,
  add constraint community_messages_channel_check check
    (channel in ('fellowship','prayer-peace','prayer-gratitude','prayer-neighbours')),
  add column reply_to uuid references public.community_messages(id) on delete set null;
create index community_messages_reply_idx on public.community_messages(reply_to) where reply_to is not null;
alter policy "Members can read active chat messages" on public.community_messages using (
  (select public.is_admin_or_moderator()) or (
    (status = 'active' or author_id = (select auth.uid())) and
    (channel = 'fellowship' or ((select public.is_active_member()) and exists (
      select 1 from public.reading_library r where r.user_id = (select auth.uid())
        and community_messages.channel = any(r.prayer_groups)
    )))
  )
);
alter policy "Active members can post chat messages" on public.community_messages with check (
  (select auth.uid()) = author_id and status = 'active' and (select public.is_active_member())
  and (channel = 'fellowship' or exists (
    select 1 from public.reading_library r where r.user_id = (select auth.uid())
      and community_messages.channel = any(r.prayer_groups)
  ))
);

-- Never quote a body or name. A deleted parent clears only its reply pointers.
create function public.guard_chat_reply() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and (new.channel is distinct from old.channel or
    (new.reply_to is not null and new.reply_to is distinct from old.reply_to)) then
    raise exception 'chat_reply_unavailable';
  end if;
  if tg_op = 'INSERT' and new.reply_to is not null and not exists (
    select 1 from public.community_messages m where m.id = new.reply_to
      and m.channel = new.channel and m.status = 'active' and m.author_id <> new.author_id
  ) then raise exception 'chat_reply_unavailable'; end if;
  return new;
end $$;
revoke all on function public.guard_chat_reply() from public, anon, authenticated;
create trigger check_chat_reply before insert or update of channel, reply_to on public.community_messages
  for each row execute function public.guard_chat_reply();

-- Check real policies as synthetic readers in this transaction. No real accounts,
-- member text or external sign-in, and no committed test memberships or messages.
savepoint verify_rooms;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  parent uuid := gen_random_uuid();
  child uuid := gen_random_uuid();
  lobby uuid := gen_random_uuid();
begin
  if has_function_privilege('anon','public.set_prayer_group(uuid,text,boolean)','execute')
    or not (select relrowsecurity from pg_class where oid='public.community_messages'::regclass)
    or not (select relrowsecurity from pg_class where oid='public.reading_library'::regclass)
    then raise exception 'Access configuration failed'; end if;
  insert into auth.users(id) values (a),(b),(c);
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',a::text,true);
  insert into public.reading_library(user_id,saved,completed)
    values (a,array['lesson:gospel','event:peace:2026-12-29'],array['journey:peace:1']);
  perform public.set_prayer_group(a,'prayer-peace',true);
  if public.set_prayer_group(a,'prayer-peace',true) <> array['prayer-peace']
    then raise exception 'Duplicate join'; end if;
  insert into public.community_messages(id,channel,author_id,body) values (parent,'prayer-peace',a,'Test A');
  perform set_config('request.jwt.claim.sub',b::text,true);
  if exists(select from public.reading_library where user_id=a)
    or exists(select from public.community_messages where id=parent)
    then raise exception 'Non-member read'; end if;
  begin
    perform public.set_prayer_group(a,'prayer-peace',false);
    raise exception 'Wrong owner';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.community_messages(channel,author_id,body) values ('prayer-peace',b,'Blocked');
    raise exception 'Non-member sent';
  exception when insufficient_privilege then null; end;
  perform public.set_prayer_group(b,'prayer-gratitude',true);
  if exists(select from public.community_messages where id=parent) then raise exception 'Group mix'; end if;
  perform public.set_prayer_group(b,'prayer-peace',true);
  if not exists(select from public.community_messages where id=parent) then raise exception 'Missing message'; end if;
  begin
    insert into public.community_messages(channel,author_id,body,reply_to) values ('prayer-gratitude',b,'Blocked',parent);
    raise exception 'Wrong channel';
  exception when raise_exception then if sqlerrm <> 'chat_reply_unavailable' then raise; end if; end;
  insert into public.community_messages(id,channel,author_id,body,reply_to) values (child,'prayer-peace',b,'Test B',parent);
  insert into public.community_message_reports(message_id,reporter_id) values(parent,b);
  perform set_config('request.jwt.claim.sub',c::text,true);
  insert into public.community_messages(id,channel,author_id,body) values (lobby,'fellowship',c,'Test C');
  if exists(select from public.community_messages where id in (parent,child)) then raise exception 'Lobby leak'; end if;
  perform set_config('request.jwt.claim.sub',a::text,true);
  if not exists(select from public.community_messages where id=lobby)
    or not exists(select from public.community_messages where id=child and reply_to=parent)
    or not exists(select from public.reading_library where user_id=a and saved[1]='lesson:gospel'
      and completed[1]='journey:peace:1' and revision=1) then raise exception 'Compatibility'; end if;
  delete from public.community_messages where id=parent and author_id=a;
  if not exists(select from public.community_messages where id=child and reply_to is null)
    then raise exception 'Deleted parent'; end if;
  perform public.set_prayer_group(a,'prayer-peace',false);
  if exists(select from public.community_messages where id=child) then raise exception 'Leave failed'; end if;
end $$;
rollback to savepoint verify_rooms;
notify pgrst, 'reload schema';
commit;
select 'GospelArrow group checks passed' as result, count(*) as rooms_joined
  from public.reading_library where cardinality(prayer_groups)>0;
