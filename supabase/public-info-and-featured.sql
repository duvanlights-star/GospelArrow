-- After security-hardening.sql and browsing-reliability.sql.
-- Additive: does not update, hide, delete, or change the approval of any post.
begin;

create table if not exists public.site_public_info (
  id integer primary key default 1 check (id = 1),
  contact_email text not null default '' check (
    contact_email = '' or (length(contact_email) <= 254 and
      contact_email ~ '^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
  ),
  operator_name text not null default '' check (length(operator_name) <= 120),
  operator_country text not null default '' check (length(operator_country) <= 80),
  retention_notice text not null default '' check (length(retention_notice) <= 3000),
  featured_post_id uuid references public.posts(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.site_public_info (id) values (1) on conflict (id) do nothing;
alter table public.site_public_info enable row level security;
revoke all on public.site_public_info from public, anon, authenticated;
grant select on public.site_public_info to anon, authenticated;
grant update (contact_email, operator_name, operator_country, retention_notice, featured_post_id)
  on public.site_public_info to authenticated;

drop policy if exists "Public site information is readable" on public.site_public_info;
create policy "Public site information is readable" on public.site_public_info
  for select to anon, authenticated using (true);
drop policy if exists "Active admins can edit public site information" on public.site_public_info;
create policy "Active admins can edit public site information" on public.site_public_info
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.validate_site_public_info()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  -- Validate only a new selection. A later moderation change must not prevent
  -- editing contact details; the public reader separately checks approval.
  if new.featured_post_id is not null and
     (tg_op = 'INSERT' or new.featured_post_id is distinct from old.featured_post_id) then
    if not exists (select 1 from public.posts where id = new.featured_post_id and status = 'approved') then
      raise exception 'Only an approved post can be featured. Refresh the selection.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.validate_site_public_info() from public, anon, authenticated;
drop trigger if exists validate_site_public_info on public.site_public_info;
create trigger validate_site_public_info before insert or update on public.site_public_info
  for each row execute function public.validate_site_public_info();

-- Invoker security and the safe public profile view preserve existing privacy.
-- A removed, hidden, or no-longer-approved selection is never returned publicly.
create or replace function public.get_homepage_featured_post()
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select to_jsonb(featured) from (
    select p.id, p.title, p.description, p.category, p.type,
      p.youtube_video_id, p.image_path, p.created_at, p.author_id,
      coalesce(nullif(pr.display_name, ''), nullif(pr.username, ''), 'Community member') as author_name,
      counts.likes, counts.prayers, counts.comments
    from public.site_public_info settings
    join public.posts p on p.id = settings.featured_post_id and p.status = 'approved'
    left join public.public_profiles pr on pr.id = p.author_id
    cross join lateral public.get_public_post_counts(array[p.id]) counts
    where settings.id = 1
  ) featured;
$$;
revoke all on function public.get_homepage_featured_post() from public, anon, authenticated;
grant execute on function public.get_homepage_featured_post() to anon, authenticated;

notify pgrst, 'reload schema';
commit;
