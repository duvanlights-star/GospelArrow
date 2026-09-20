-- Run once on an existing project after performance.sql and
-- account-status-enforcement.sql. Safe to rerun; no content is deleted.
begin;

create index if not exists posts_public_stable_order_idx
  on public.posts(type, created_at desc, id desc) where status = 'approved';

-- Invoker security preserves post, comment, reaction and profile visibility.
-- Search uses literal substrings, not SQL wildcard or PostgREST filter syntax.
create or replace function public.search_public_posts(
  post_type text, search_query text default '', category_filter text default '',
  sort_order text default 'recent', page_offset integer default 0, page_size integer default 24
)
returns jsonb language plpgsql stable security invoker set search_path = public
as $$
declare result jsonb;
begin
  if post_type not in ('talent', 'testimony') or post_type is null
     or sort_order not in ('recent', 'popular') or sort_order is null
     or page_offset is null or page_offset < 0
     or page_size is null or page_size < 1 or page_size > 24
     or length(coalesce(search_query, '')) > 160
     or length(coalesce(category_filter, '')) > 80 then
    raise exception 'Invalid search parameters';
  end if;
  with candidates as (
    select p.id, p.title, p.description, p.category, p.type,
      p.youtube_video_id, p.image_path, p.created_at, p.author_id,
      coalesce(nullif(pr.display_name, ''), nullif(pr.username, ''), 'Community member') as author_name
    from public.posts p
    left join public.public_profiles pr on pr.id = p.author_id
    where p.status = 'approved' and p.type = post_type
      and (coalesce(category_filter, '') = '' or p.category = category_filter)
      and (coalesce(trim(search_query), '') = '' or
        strpos(lower(concat_ws(' ', p.title, p.description, pr.display_name, pr.username)), lower(trim(search_query))) > 0)
  ), ranked as (
    select c.*, counts.likes, counts.prayers, counts.comments
    from candidates c
    cross join lateral public.get_public_post_counts(array[c.id]) counts
  ), page as (
    select * from ranked
    order by case when sort_order = 'popular' then likes + prayers + comments else 0 end desc,
      created_at desc, id desc
    limit (page_size + 1) offset page_offset
  )
  select coalesce(jsonb_agg(to_jsonb(page) order by
    case when sort_order = 'popular' then likes + prayers + comments else 0 end desc,
    created_at desc, id desc), '[]'::jsonb) into result from page;
  return result;
end;
$$;
revoke all on function public.search_public_posts(text,text,text,text,integer,integer) from public;
grant execute on function public.search_public_posts(text,text,text,text,integer,integer) to anon, authenticated;

-- Both updates share a transaction: a missing row, denied update or trigger
-- failure rolls back the entire review. Existing RLS remains authoritative.
create or replace function public.review_member_appeal(appeal_id uuid, decision text)
returns uuid language plpgsql security invoker set search_path = public
as $$
declare target public.appeals%rowtype; changed_id uuid;
begin
  if auth.uid() is null or not public.is_admin_or_moderator() then
    raise exception 'Only active administrators or moderators can review appeals.';
  end if;
  if decision is null or decision not in ('approved', 'denied') then
    raise exception 'Invalid appeal decision.';
  end if;
  select * into target from public.appeals where id = appeal_id for update;
  if not found or target.status <> 'open' then
    raise exception 'This appeal is no longer open. Refresh the queue.';
  end if;
  if decision = 'approved' then
    -- Restoring account access follows the existing admin-only profile policy.
    if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
      raise exception 'An administrator must approve this appeal and restore account access.';
    end if;
    update public.profiles set account_status = 'active', suspended_until = null,
      suspension_reason = null, updated_at = now()
    where id = target.user_id returning id into changed_id;
    if changed_id is null then
      raise exception 'Account could not be restored. The appeal has not been changed.';
    end if;
  end if;
  changed_id := null;
  update public.appeals set status = decision, reviewed_by = auth.uid(), reviewed_at = now()
  where id = target.id and status = 'open' returning id into changed_id;
  if changed_id is null then raise exception 'Appeal could not be updated.'; end if;
  return changed_id;
end;
$$;
revoke all on function public.review_member_appeal(uuid,text) from public;
grant execute on function public.review_member_appeal(uuid,text) to authenticated;

notify pgrst, 'reload schema';
commit;
