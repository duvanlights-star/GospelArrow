-- Query indexes for public browsing and moderation.
-- Safe to run after the numbered migrations; it does not remove data.

create index if not exists posts_public_type_created_idx on public.posts(type, status, created_at desc);
create index if not exists posts_author_type_status_idx on public.posts(author_id, type, status, created_at desc);
create index if not exists comments_post_created_idx on public.comments(post_id, created_at asc);
create index if not exists reactions_post_type_idx on public.reactions(post_id, type);
create index if not exists reports_target_status_idx on public.reports(post_id, status, created_at desc) where post_id is not null;
create index if not exists comment_reports_target_status_idx on public.reports(comment_id, status, created_at desc) where comment_id is not null;

create or replace function public.get_public_post_counts(post_ids uuid[])
returns table(post_id uuid, likes bigint, prayers bigint, comments bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select requested.id,
    (select count(*) from public.reactions where reactions.post_id = requested.id and reactions.type = 'like'),
    (select count(*) from public.reactions where reactions.post_id = requested.id and reactions.type = 'pray'),
    (select count(*) from public.comments where comments.post_id = requested.id)
  from unnest(post_ids) as requested(id);
$$;
