-- GospelArrow initial schema. Run this in Supabase SQL Editor after reviewing it.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  username text unique,
  avatar_url text,
  bio text,
  discord_user_id text unique,
  role text not null default 'member' check (role in ('member', 'moderator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('talent', 'testimony')),
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 3 and 5000),
  category text not null,
  youtube_video_id text,
  image_path text,
  reporting_locked boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'hidden', 'reported')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  reporting_locked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists posts_status_created_idx on public.posts(status, created_at desc);
create index if not exists comments_post_idx on public.comments(post_id, created_at);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;

drop policy if exists "Approved posts are public" on public.posts;
create policy "Approved posts are public" on public.posts for select using (status = 'approved' or auth.uid() = author_id);
drop policy if exists "Signed-in users can submit posts" on public.posts;
create policy "Signed-in users can submit posts" on public.posts for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Authors can update pending posts" on public.posts;
create policy "Authors can update pending posts" on public.posts for update to authenticated using (auth.uid() = author_id and status = 'pending') with check (auth.uid() = author_id);
drop policy if exists "Public comments are readable" on public.comments;
create policy "Public comments are readable" on public.comments for select using (exists (select 1 from public.posts where posts.id = post_id and posts.status = 'approved'));
drop policy if exists "Signed-in users can comment" on public.comments;
create policy "Signed-in users can comment" on public.comments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Users can manage their likes" on public.likes;
create policy "Users can manage their likes" on public.likes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id, display_name, avatar_url) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url'); return new; end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
