-- GospelArrow notifications.
-- Run after schema.sql, reactions.sql, and report-moderation.sql.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('comment', 'reaction', 'report')),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 300),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_idx on public.notifications(recipient_id, created_at desc);
alter table public.notifications enable row level security;

drop policy if exists "Users can read their notifications" on public.notifications;
create policy "Users can read their notifications" on public.notifications
for select to authenticated using (auth.uid() = recipient_id);

drop policy if exists "Users can mark their notifications read" on public.notifications;
create policy "Users can mark their notifications read" on public.notifications
for update to authenticated using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

create or replace function public.notify_post_author_of_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare post_author uuid;
begin
  select author_id into post_author from public.posts where id = new.post_id;
  if post_author is not null and post_author <> new.author_id then
    insert into public.notifications(recipient_id, actor_id, type, post_id, comment_id, message)
    values (post_author, new.author_id, 'comment', new.post_id, new.id, 'Someone left an encouraging comment on your post.');
  end if;
  return new;
end;
$$;

drop trigger if exists notify_post_author_comment_trigger on public.comments;
create trigger notify_post_author_comment_trigger
after insert on public.comments
for each row execute function public.notify_post_author_of_comment();

create or replace function public.notify_post_author_of_reaction()
returns trigger language plpgsql security definer set search_path = public as $$
declare post_author uuid; reaction_label text;
begin
  select author_id into post_author from public.posts where id = new.post_id;
  reaction_label := case when new.type = 'pray' then 'prayed for' else 'liked' end;
  if post_author is not null and post_author <> new.user_id then
    insert into public.notifications(recipient_id, actor_id, type, post_id, message)
    values (post_author, new.user_id, 'reaction', new.post_id, 'Someone ' || reaction_label || ' your post.');
  end if;
  return new;
end;
$$;

drop trigger if exists notify_post_author_reaction_trigger on public.reactions;
create trigger notify_post_author_reaction_trigger
after insert on public.reactions
for each row execute function public.notify_post_author_of_reaction();

create or replace function public.notify_moderators_of_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications(recipient_id, actor_id, type, post_id, comment_id, message)
  select profiles.id, new.reporter_id, 'report', new.post_id, new.comment_id, 'A new community report needs review.'
  from public.profiles
  where profiles.role in ('admin', 'moderator')
    and profiles.id <> new.reporter_id;
  return new;
end;
$$;

drop trigger if exists notify_moderators_report_trigger on public.reports;
create trigger notify_moderators_report_trigger
after insert on public.reports
for each row execute function public.notify_moderators_of_report();
