-- Run after schema.sql. GospelArrow reactions are intentionally separate from YouTube likes/comments.
create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('like', 'pray')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, type)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now(),
  constraint report_has_target check (post_id is not null or comment_id is not null)
);

create index if not exists reactions_post_type_idx on public.reactions(post_id, type);
create index if not exists reports_status_idx on public.reports(status, created_at desc);

alter table public.reactions enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Reaction counts are public" on public.reactions;
create policy "Reaction counts are public" on public.reactions for select using (true);
drop policy if exists "Signed-in users can react" on public.reactions;
create policy "Signed-in users can react" on public.reactions for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can remove their reactions" on public.reactions;
create policy "Users can remove their reactions" on public.reactions for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can report content" on public.reports;
create policy "Users can report content" on public.reports for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists "Users can see their reports" on public.reports;
create policy "Users can see their reports" on public.reports for select to authenticated using (auth.uid() = reporter_id);

-- Add ownership controls for comments.
drop policy if exists "Authors can delete their comments" on public.comments;
create policy "Authors can delete their comments" on public.comments for delete to authenticated using (auth.uid() = author_id);
