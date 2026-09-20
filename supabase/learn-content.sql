-- Editable Learn library. Run after account-status-enforcement.sql and audit.sql.
-- Built-in application content remains the public fallback until an administrator
-- publishes an override. Draft changes never replace the last published version.

create table if not exists public.learn_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('figure', 'messenger', 'lesson')),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 1 and 80),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 100,
  content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);

create index if not exists learn_content_kind_order_idx on public.learn_content(kind, sort_order, title);
alter table public.learn_content enable row level security;

drop policy if exists "Admins can read Learn content" on public.learn_content;
create policy "Admins can read Learn content" on public.learn_content
for select to authenticated using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and public.is_account_active(id))
);

drop policy if exists "Admins can create Learn content" on public.learn_content;
create policy "Admins can create Learn content" on public.learn_content
for insert to authenticated with check (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and public.is_account_active(id))
  and created_by = auth.uid() and updated_by = auth.uid()
);

drop policy if exists "Admins can update Learn content" on public.learn_content;
create policy "Admins can update Learn content" on public.learn_content
for update to authenticated using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and public.is_account_active(id))
) with check (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and public.is_account_active(id))
  and updated_by = auth.uid()
);

create or replace function public.get_published_learn_content(requested_kind text default null)
returns table(kind text, slug text, title text, status text, sort_order integer, content jsonb, is_archived boolean)
language sql
stable
security definer
set search_path = public
as $$
  select lc.kind,
         lc.slug,
         lc.title,
         lc.status,
         lc.sort_order,
         lc.published_content as content,
         lc.status = 'archived' as is_archived
  from public.learn_content lc
  where (requested_kind is null or lc.kind = requested_kind)
    and (lc.published_content is not null or lc.status = 'archived')
  order by lc.sort_order, lc.title;
$$;

revoke all on function public.get_published_learn_content(text) from public;
grant execute on function public.get_published_learn_content(text) to anon, authenticated;

create or replace function public.set_learn_content_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists learn_content_updated_at_trigger on public.learn_content;
create trigger learn_content_updated_at_trigger
before update on public.learn_content
for each row execute function public.set_learn_content_updated_at();

drop trigger if exists audit_learn_content_trigger on public.learn_content;
create trigger audit_learn_content_trigger
after insert or update on public.learn_content
for each row execute function public.write_moderation_audit();
