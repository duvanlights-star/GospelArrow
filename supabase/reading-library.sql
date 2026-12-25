-- Phase 3. Private reading choices, independent of public member profiles.
begin;
create table public.reading_library (
  user_id uuid primary key references auth.users(id) on delete cascade deferrable initially deferred,
  saved text[] not null default '{}',
  completed text[] not null default '{}',
  focus text not null default 'explore' check (focus in ('explore','prayer','hope','service')),
  large_text boolean not null default false,
  revision integer not null default 1 check (revision > 0),
  check (cardinality(saved) <= 256 and cardinality(completed) <= 256),
  check (coalesce(array_ndims(saved),1) = 1 and coalesce(array_ndims(completed),1) = 1),
  check (octet_length(array_to_string(saved,',')) <= 24000 and octet_length(array_to_string(completed,',')) <= 24000)
);
alter table public.reading_library enable row level security;
revoke all on public.reading_library from public, anon, authenticated;
grant select, insert, delete on public.reading_library to authenticated;
grant update (saved, completed, focus, large_text, revision) on public.reading_library to authenticated;
create policy "Readers manage their own library" on public.reading_library
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Exercise two synthetic readers before committing. Roll back all sample rows.
savepoint reader_check;
set local role authenticated;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
begin
  perform set_config('request.jwt.claim.sub', a::text, true);
  insert into public.reading_library(user_id, saved) values (a, array['lesson:gospel']);
  update public.reading_library set focus = 'prayer', revision = 2 where user_id = a and revision = 1;
  if not found then raise exception 'Owner update failed'; end if;
  perform set_config('request.jwt.claim.sub', b::text, true);
  if exists(select from public.reading_library where user_id = a) then raise exception 'Cross-reader select'; end if;
  update public.reading_library set focus = 'hope' where user_id = a;
  if found then raise exception 'Cross-reader update'; end if;
  delete from public.reading_library where user_id = a;
  if found then raise exception 'Cross-reader delete'; end if;
  begin
    insert into public.reading_library(user_id) values (gen_random_uuid());
    raise exception 'Cross-reader insert';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claim.sub', a::text, true);
  if not exists(select from public.reading_library where user_id = a and focus = 'prayer' and revision = 2) then
    raise exception 'Owner read failed';
  end if;
  delete from public.reading_library where user_id = a;
  if not found then raise exception 'Owner reset failed'; end if;
end $$;
rollback to savepoint reader_check;
commit;
select 'Private reading library verified' as result;
