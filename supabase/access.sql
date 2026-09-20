-- Run after schema.sql. These policies allow the application to read public profile metadata
-- and let members maintain their own profile.
alter table public.profiles enable row level security;

drop policy if exists "Profiles are readable" on public.profiles;
create policy "Profiles are readable" on public.profiles for select to anon, authenticated using (true);

drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Admins can assign roles" on public.profiles;
create policy "Admins can assign roles" on public.profiles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());
