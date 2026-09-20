-- Read-only. Both installed values should be true.
select
  to_regprocedure('public.search_public_posts(text,text,text,text,integer,integer)') is not null as search_installed,
  to_regprocedure('public.review_member_appeal(uuid,text)') is not null as appeal_review_installed;

-- The lists can be empty if there are no approved posts. This checks the new
-- query executes, not just that its function name exists.
select public.search_public_posts('talent', '', '', 'recent', 0, 2) as latest_talents;
select public.search_public_posts('testimony', '', '', 'popular', 0, 2) as encouraged_testimonies;
