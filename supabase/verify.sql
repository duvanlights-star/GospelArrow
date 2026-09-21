-- Read-only deployment check for GospelArrow.
-- Run this after the numbered migrations. It does not change data or schema.

with required_columns(table_name, column_name) as (
  values
    ('profiles', 'id'),
    ('profiles', 'role'),
    ('profiles', 'account_status'),
    ('posts', 'status'),
    ('posts', 'reporting_locked'),
    ('posts', 'revision_state'),
    ('posts', 'revision_request'),
    ('posts', 'revision_submitted_at'),
    ('comments', 'reporting_locked'),
    ('reactions', 'type'),
    ('reports', 'status'),
    ('site_settings', 'news_feed_enabled'),
    ('moderation_audit_log', 'details'),
    ('spam_events', 'event_type'),
    ('client_error_events', 'message'),
    ('community_messages', 'body'),
    ('community_messages', 'status'),
    ('community_message_reports', 'status'),
    ('learn_content', 'kind'),
    ('learn_content', 'content'),
    ('learn_content', 'published_content'),
    ('learn_content', 'status'),
    ('moderator_permissions', 'review_submissions'),
    ('moderator_permissions', 'manage_learn'),
    ('moderator_permissions', 'manage_news'),
    ('news_sources', 'feed_url'),
    ('news_sources', 'enabled'),
    ('news_stories', 'status'),
    ('news_stories', 'featured')
)
select required_columns.table_name, required_columns.column_name,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = required_columns.table_name and column_name = required_columns.column_name) as present
from required_columns
order by required_columns.table_name, required_columns.column_name;

select routine_name, routine_schema
from information_schema.routines
where routine_schema = 'public'
  and routine_name in ('is_admin', 'is_admin_or_moderator', 'is_active_member', 'release_expired_suspensions', 'comments_are_enabled', 'reactions_are_enabled', 'image_uploads_are_enabled', 'enforce_community_message_limits', 'request_post_revision', 'resubmit_post_revision', 'validate_post_content_quality', 'get_published_learn_content', 'has_staff_permission')
order by routine_name;

select to_regclass('public.profiles') as profiles_table,
  to_regclass('public.posts') as posts_table,
  to_regclass('public.comments') as comments_table,
  to_regclass('public.reactions') as reactions_table,
  to_regclass('public.reports') as reports_table,
  to_regclass('public.site_settings') as site_settings_table,
  to_regclass('public.moderation_audit_log') as audit_table,
  to_regclass('public.spam_events') as spam_events_table,
  to_regclass('public.client_error_events') as client_error_events_table,
  to_regclass('public.community_messages') as community_messages_table,
  to_regclass('public.community_message_reports') as community_message_reports_table,
  to_regclass('public.learn_content') as learn_content_table,
  to_regclass('public.moderator_permissions') as moderator_permissions_table,
  to_regclass('public.news_sources') as news_sources_table,
  to_regclass('public.news_stories') as news_stories_table;

select id as bucket_id, public as is_public
from storage.buckets
where id in ('post-images', 'profile-images')
order by id;
