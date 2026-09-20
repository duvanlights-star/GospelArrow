-- Optional error history for the admin dashboard.
-- The API writes with SUPABASE_SERVICE_ROLE_KEY, which must remain server-only.

create table if not exists public.client_error_events (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 1 and 500),
  digest text,
  path text,
  stack text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists client_error_events_created_idx on public.client_error_events(created_at desc);
alter table public.client_error_events enable row level security;

drop policy if exists "Moderators can read client error history" on public.client_error_events;
create policy "Moderators can read client error history" on public.client_error_events
for select to authenticated
using (public.is_admin_or_moderator());
