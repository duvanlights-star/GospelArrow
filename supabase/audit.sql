-- Admin/moderation audit trail.

create table if not exists public.moderation_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists moderation_audit_created_idx on public.moderation_audit_log(created_at desc);
alter table public.moderation_audit_log enable row level security;

drop policy if exists "Moderators can read audit log" on public.moderation_audit_log;
create policy "Moderators can read audit log" on public.moderation_audit_log
for select to authenticated using (public.is_admin_or_moderator());

create or replace function public.write_moderation_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare record_id uuid; payload jsonb;
begin
  record_id := case when tg_op = 'DELETE' then (to_jsonb(old)->>'id')::uuid else (to_jsonb(new)->>'id')::uuid end;
  payload := jsonb_build_object('table', tg_table_name, 'operation', tg_op);
  if tg_op = 'UPDATE' then payload := payload || jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)); end if;
  insert into public.moderation_audit_log(actor_id, action, target_type, target_id, details)
  values (auth.uid(), lower(tg_op), tg_table_name, record_id, payload);
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

drop trigger if exists audit_profiles_trigger on public.profiles;
create trigger audit_profiles_trigger after update on public.profiles for each row when (old.role is distinct from new.role or old.account_status is distinct from new.account_status) execute function public.write_moderation_audit();
drop trigger if exists audit_posts_trigger on public.posts;
create trigger audit_posts_trigger after update or delete on public.posts for each row execute function public.write_moderation_audit();
drop trigger if exists audit_comments_trigger on public.comments;
create trigger audit_comments_trigger after delete on public.comments for each row execute function public.write_moderation_audit();
drop trigger if exists audit_reports_trigger on public.reports;
create trigger audit_reports_trigger after update on public.reports for each row execute function public.write_moderation_audit();
