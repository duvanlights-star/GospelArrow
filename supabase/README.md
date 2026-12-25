# GospelArrow Supabase setup

This folder contains additive SQL migrations for GospelArrow. Read [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) before running anything against an existing project.

Run these files in the Supabase SQL Editor in this order only when setting up a new project. The files are additive migrations; keep the order. On an existing project, do not paste the entire list again—run only the first missing migration identified by `verify.sql`. Policy-bearing migrations use `drop policy if exists` before recreating policies, but rerunning every file is still unnecessary and can make troubleshooting harder.

1. `schema.sql`
2. `access.sql`
3. `reactions.sql`
4. `profile-growth.sql`
5. `profile-images.sql`
6. `storage.sql`
7. `comment-moderation.sql`
8. `report-moderation.sql`
9. `interaction-fixes.sql`
10. `anti-spam.sql`
11. `site-settings.sql`
12. `notifications.sql`
13. `safety.sql`
14. `appeals.sql`
15. `audit.sql`
16. `quality-hardening.sql`
17. `site-settings-enforcement.sql`
18. `profile-privacy.sql`
19. `account-status-enforcement.sql`
20. `image-upload-hardening.sql`
21. `notifications-realtime.sql`
22. `reversible-moderation.sql`
23. `url-validation.sql`
24. `spam-monitoring.sql`
25. `performance.sql` (safe indexes for larger datasets)
26. `error-monitoring.sql` (optional saved client-error history; requires a server-only secret key)
27. `browsing-reliability.sql` (global post search and atomic appeal review)
28. `community-chat.sql` (native Fellowship Chat, reports, rate limits, and Realtime)
29. `post-revision-workflow.sql` (pending-post feedback, author resubmission, and server-side content quality checks)
30. `learn-content.sql` (admin-managed Learn drafts, publishing, ordering, and archiving)
31. `staff-permissions.sql` (per-moderator submission-review and Learn-management permissions)
32. `news-feed-management.sql` (editable feed sources, manual stories, and News-management permission)
33. `security-hardening.sql` (active-admin enforcement, protected roles, safe public-profile projection, and privilege cleanup)
34. `api-security-hardening.sql` (durable API limits and one-time Discord announcement delivery)
35. `public-info-and-featured.sql` (public contact and retention details, plus an admin-selected approved homepage spotlight)
36. `reading-library.sql` (private reading progress, saves, focus and text size)
37. `operations.sql` (once per database, pg_cron, private snapshots and admin status)
38. `verify.sql` (read-only deployment check after the migrations)

For existing projects, check for `gospelarrow_recovery.snapshots` and the job in [the operations guide](../docs/recovery-and-monitoring.md) before applying step 37. The local image backup and its verification run separately from Postgres.

## Reading library on existing projects

Check for `public.reading_library` with `verify.sql`. If it is absent, apply `reading-library.sql` once. The migration tests read and write isolation inside the transaction and removes its sample data before committing. The client uses the signed-in reader’s session. Clearing an account library returns all reading fields to their defaults and advances the revision to keep old tabs from restoring cleared choices.

## September 20 reliability update — existing projects

If the previous setup is already complete, run only **the contents** of
`browsing-reliability.sql` in a new Supabase SQL Editor query. Do not paste
TypeScript files, a filename, or the full setup list. This transaction adds
functions and an index; it does not delete posts, profiles, or interactions.
It depends on the existing `performance.sql`, `appeals.sql`, and
`account-status-enforcement.sql` setup. Back up production before migrations.

Default browsing and the Home fix remain available before this update, but
global filters/search and appeal review require it. Run
`browsing-reliability-verify.sql` afterwards for a read-only deployment check.
Active administrators can approve and restore accounts; moderators can deny
appeals but cannot restore accounts under the existing profile permissions.

## Native Fellowship Chat — existing projects

After the prior migrations are complete, back up the project and run only the
contents of `community-chat.sql`. This additive migration creates two new tables,
their row-level security policies, rate-limit trigger, Realtime publication, and
audit triggers. It does not alter or copy Discord messages. Run `verify.sql`
afterwards and confirm the two community-chat tables and rate-limit function are
present.

## Pending-post revision workflow — existing projects

After the prior migrations are complete, back up the project and run only the
contents of `post-revision-workflow.sql`. It adds revision metadata to pending
posts, two permission-checked functions, author notifications, and matching
server-side title and description limits. It does not alter, hide, or reject
approved posts. Run `verify.sql` afterwards.

## Editable Learn library — existing projects

After the prior migrations are complete, back up the project and run only the
contents of `learn-content.sql`. It creates an admin-only editing table and a
public read function for published Biblical figures, Kingdom messengers, and
Good News lessons. Draft edits remain private and do not replace the most recent
published version. Archiving is reversible and does not delete the built-in
fallback content. Run `verify.sql` afterwards.

## Moderator work assignments — existing projects

After `learn-content.sql`, run only the contents of `staff-permissions.sql`.
This creates individual moderator permissions for reviewing pending submissions
and managing Learn content. Administrators always retain both permissions. New
moderator assignments start disabled and must be granted from **Admin → Member
roles**. Database checks prevent an unassigned moderator from bypassing the
interface. Run `verify.sql` afterwards.

## Christian News Feed management — existing projects

After `staff-permissions.sql`, run only the contents of
`news-feed-management.sql`. This additive migration creates editable RSS/Atom
sources and manual story briefings, then adds a separate **Manage News**
assignment for moderators. Administrators manage sources; assigned moderators
can draft, edit, publish, feature, and archive manual briefings. Existing
environment-variable feeds remain available as a compatibility fallback until
this migration is applied. Run `verify.sql` afterwards.

## Security hardening — existing projects

After the prior migrations are complete, run only the contents of
`security-hardening.sql`. It prevents moderator self-promotion, makes admin
privileges conditional on an active account, replaces the public profile view
with a privacy-safe security-invoker projection, and removes unnecessary direct
execution/listing permissions. It preserves existing content, roles, moderator
assignments, and image URLs. Run `verify.sql` afterwards.

## API security hardening — existing projects

After `security-hardening.sql`, run only the contents of
`api-security-hardening.sql`. It adds a service-role-only durable rate limiter
and an atomic claim for each Discord announcement so retries cannot send the
same approved post repeatedly. It does not send announcements or change any
existing post status. Run `verify.sql` afterwards.

## Public information and homepage spotlight — existing projects

After the previous migrations are complete, take a database backup and run only
the contents of `public-info-and-featured.sql`. This creates a singleton settings
table with public read access and active-administrator-only updates. A homepage
selection must be an approved post; the public reader checks approval again on
every read. Clearing or changing the spotlight does not modify, hide, or delete
the post. If no selection is configured, the homepage keeps its latest-content
sections without calling the newest post featured.

In **Admin → Settings**, fill in the real public contact email, operator name,
country, and actual retention practices. These fields are public. Saving a
retention explanation does not schedule data deletion or alter storage behavior.
Privacy and Terms still need an operator/jurisdiction-specific review, including
lawful bases, recipients, transfers, retention, and rights/complaint procedures.
No operator identity, contact email, or retention period is invented by the app.
Run `verify.sql` afterwards if you want a read-only database check.

After running migrations, use Supabase **Database → Backups** before making large schema changes. Keep the publishable key in `.env.local`; never add a service-role key to the browser or commit secrets.

The built-in Featured examples are presentation content. Submitted and approved community posts are the records that use persistent reactions, comments, reports, moderation, and notifications.

If `verify.sql` reports missing columns, functions, buckets, or settings, do not delete existing tables or policies. Run the first missing migration from the list, then run the verification check again. Keep a Supabase backup before changing an already-used production project.
