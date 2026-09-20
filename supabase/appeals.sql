-- Member appeals for muted, suspended, or disabled accounts.

create table if not exists public.appeals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 10 and 2000),
  status text not null default 'open' check (status in ('open', 'approved', 'denied')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists appeals_status_created_idx on public.appeals(status, created_at desc);
alter table public.appeals enable row level security;

drop policy if exists "Members can submit appeals" on public.appeals;
create policy "Members can submit appeals" on public.appeals
for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Members can read their appeals" on public.appeals;
create policy "Members can read their appeals" on public.appeals
for select to authenticated using (auth.uid() = user_id or public.is_admin_or_moderator());

drop policy if exists "Moderators can review appeals" on public.appeals;
create policy "Moderators can review appeals" on public.appeals
for update to authenticated using (public.is_admin_or_moderator()) with check (public.is_admin_or_moderator());
