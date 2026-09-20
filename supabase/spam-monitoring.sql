-- Log blocked post submissions for moderator visibility.
-- Run after anti-spam.sql.

create table if not exists public.spam_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('duplicate_post', 'post_rate_limit')),
  content_type text,
  title text,
  content_hash text,
  related_post_id uuid references public.posts(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists spam_events_created_idx on public.spam_events(created_at desc);
create index if not exists spam_events_actor_idx on public.spam_events(actor_id, created_at desc);
alter table public.spam_events enable row level security;

drop policy if exists "Moderators can read spam events" on public.spam_events;
create policy "Moderators can read spam events" on public.spam_events
for select to authenticated using (public.is_admin_or_moderator());

create or replace function public.prevent_duplicate_post_spam()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
  duplicate_post_id uuid;
  attempt_hash text;
begin
  attempt_hash := md5(lower(trim(coalesce(new.title, ''))) || '|' || lower(trim(coalesce(new.description, ''))));

  select count(*) into recent_count
  from public.posts
  where author_id = new.author_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 3 then
    insert into public.spam_events(actor_id, event_type, content_type, title, content_hash)
    values (new.author_id, 'post_rate_limit', new.type, left(new.title, 120), attempt_hash);
    raise exception 'POST_RATE_LIMIT: You have reached the submission limit. Please try again later.';
  end if;

  select id into duplicate_post_id
  from public.posts
  where author_id = new.author_id
    and type = new.type
    and status in ('pending', 'approved', 'reported', 'hidden')
    and lower(trim(title)) = lower(trim(new.title))
    and lower(trim(description)) = lower(trim(new.description))
  order by created_at asc
  limit 1;

  if duplicate_post_id is not null then
    insert into public.spam_events(actor_id, event_type, content_type, title, content_hash, related_post_id)
    values (new.author_id, 'duplicate_post', new.type, left(new.title, 120), attempt_hash, duplicate_post_id);
    raise exception 'DUPLICATE_POST: This Talent or Testimony has already been submitted and is awaiting review or already published.';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_duplicate_post_spam_trigger on public.posts;
create trigger prevent_duplicate_post_spam_trigger
before insert on public.posts
for each row execute function public.prevent_duplicate_post_spam();
