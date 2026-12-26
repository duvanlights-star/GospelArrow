-- Read-only deployment check for GospelArrow.
-- Run this after the numbered migrations. It does not change data or schema.

with required_columns(table_name, column_name) as (
  values
    ('profiles', 'id'),
    ('profiles', 'role'),
    ('profiles', 'account_status'),
    ('public_profile_cards', 'id'),
    ('public_profile_cards', 'profile_public'),
    ('posts', 'status'),
    ('posts', 'reporting_locked'),
    ('posts', 'revision_state'),
    ('posts', 'revision_request'),
    ('posts', 'revision_submitted_at'),
    ('posts', 'discord_announced_at'),
    ('posts', 'discord_announcement_claim'),
    ('comments', 'reporting_locked'),
    ('reactions', 'type'),
    ('reports', 'status'),
    ('site_settings', 'news_feed_enabled'),
    ('site_public_info', 'contact_email'),
    ('site_public_info', 'operator_name'),
    ('site_public_info', 'operator_country'),
    ('site_public_info', 'retention_notice'),
    ('site_public_info', 'featured_post_id'),
    ('moderation_audit_log', 'details'),
    ('spam_events', 'event_type'),
    ('client_error_events', 'message'),
    ('community_messages', 'body'),
    ('community_messages', 'status'),
    ('community_messages', 'reply_to'),
    ('community_message_reports', 'status'),
    ('reading_library', 'user_id'),
    ('reading_library', 'prayer_groups'),
    ('reading_library', 'study_groups'),
    ('prayer_entries', 'user_id'),
    ('prayer_entries', 'answered'),
    ('prayer_entries', 'revision'),
    ('reading_library', 'saved'),
    ('reading_library', 'completed'),
    ('reading_library', 'focus'),
    ('reading_library', 'large_text'),
    ('reading_library', 'revision'),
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
    ('news_stories', 'featured'),
    ('api_rate_limits', 'key_hash')
)
select required_columns.table_name, required_columns.column_name,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = required_columns.table_name and column_name = required_columns.column_name) as present
from required_columns
order by required_columns.table_name, required_columns.column_name;

select routine_name, routine_schema
from information_schema.routines
where routine_schema = 'public'
  and routine_name in ('is_admin', 'is_admin_or_moderator', 'is_active_member', 'release_expired_suspensions', 'comments_are_enabled', 'reactions_are_enabled', 'image_uploads_are_enabled', 'enforce_community_message_limits', 'request_post_revision', 'resubmit_post_revision', 'validate_post_content_quality', 'get_published_learn_content', 'has_staff_permission', 'sync_public_profile_card', 'consume_api_rate_limit', 'claim_discord_announcement', 'complete_discord_announcement', 'get_homepage_featured_post', 'validate_site_public_info')
order by routine_name;

select to_regclass('public.profiles') as profiles_table,
  to_regclass('public.public_profile_cards') as public_profile_cards_table,
  to_regclass('public.public_profiles') as public_profiles_view,
  to_regclass('public.posts') as posts_table,
  to_regclass('public.comments') as comments_table,
  to_regclass('public.reactions') as reactions_table,
  to_regclass('public.reports') as reports_table,
  to_regclass('public.site_settings') as site_settings_table,
  to_regclass('public.site_public_info') as site_public_info_table,
  to_regclass('public.moderation_audit_log') as audit_table,
  to_regclass('public.spam_events') as spam_events_table,
  to_regclass('public.client_error_events') as client_error_events_table,
  to_regclass('public.community_messages') as community_messages_table,
  to_regclass('public.community_message_reports') as community_message_reports_table,
  to_regclass('public.reading_library') as reading_library_table,
  to_regclass('public.learn_content') as learn_content_table,
  to_regclass('public.moderator_permissions') as moderator_permissions_table,
  to_regclass('public.news_sources') as news_sources_table,
  to_regclass('public.news_stories') as news_stories_table,
  to_regclass('public.api_rate_limits') as api_rate_limits_table;

select c.relrowsecurity as reading_library_rls,
  not has_table_privilege('anon', c.oid, 'select') as anonymous_reads_blocked,
  exists (select 1 from pg_catalog.pg_policy p where p.polrelid = c.oid
    and p.polname = 'Readers manage their own library') as owner_policy_present
from pg_catalog.pg_class c
where c.oid = to_regclass('public.reading_library');

select c.relname as view_name,
  c.reloptions @> array['security_invoker=true'] as uses_invoker_security
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname = 'public_profiles';

select id as bucket_id, public as is_public
from storage.buckets
where id in ('post-images', 'profile-images')
order by id;

-- Only aggregate recovery readiness. Does not read member data.
select to_regclass('gospelarrow_recovery.snapshots') is not null as recovery_table_present,
  to_regprocedure('public.gospelarrow_operations()') is not null as status_function_present,
  exists(select 1 from pg_extension where extname = 'pg_cron') as cron_installed;

select c.relrowsecurity as journal_rls,
  not has_table_privilege('anon', c.oid, 'select') as anonymous_reads_blocked,
  not has_table_privilege('service_role', c.oid, 'select') as server_reads_blocked,
  exists (select 1 from pg_catalog.pg_policy p where p.polrelid = c.oid
    and p.polname = 'Readers manage their own prayer entries') as owner_policy_present,
  to_regprocedure('public.set_study_group(uuid,text,boolean)') is not null as study_membership_function
from pg_catalog.pg_class c
where c.oid = to_regclass('public.prayer_entries');
