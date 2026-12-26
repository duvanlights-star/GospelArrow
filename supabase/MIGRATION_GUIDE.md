# GospelArrow migration guide

## Important safety rule

These SQL files are the project’s migration history, not a script to repeatedly paste into an existing database. They do not intentionally delete user posts, profiles, comments, reactions, or images. However, several later files intentionally replace policies or functions from earlier compatibility files.

For an existing Supabase project:

1. Run `verify.sql`.
2. Find the first missing table, column, function, policy, bucket, or setting.
3. Run only the migration that creates it and the later migration that finalizes its policy or function, if the README order requires one.
4. Run `verify.sql` again.

Take a Supabase backup before schema changes. Never run `schema.sql` as a reset script, and never use a service-role key in the browser.

## Fresh-project order

Use the numbered order in `README.md`. It builds the base schema first, then access control, reactions, profiles, storage, moderation, anti-spam, settings, notifications, account status, privacy, URL validation, monitoring, performance indexes, Fellowship Chat, and verification.

## Compatibility migrations and final definitions

Some files overlap because they were added while the application was being developed. Keep them in the documented order; the later file is the intended final definition.

| Area | Earlier compatibility files | Final behavior |
| --- | --- | --- |
| Base content | `schema.sql`, `interaction-fixes.sql` | `posts`, `comments`, and `reactions` are used by the application. The legacy `likes` table remains for compatibility and is not used by the app. |
| Roles and moderation | `access.sql`, `moderation.sql`, `comment-moderation.sql`, `report-moderation.sql` | `account-status-enforcement.sql` supplies the final role/status checks. |
| Spam protection | `anti-spam.sql` | `spam-monitoring.sql` adds duplicate-post event tracking and is intentionally last for that trigger. |
| Profile privacy | `access.sql` | `profile-privacy.sql` replaces broad profile visibility with public-profile-safe data. |
| Settings | `site-settings.sql` | `site-settings-enforcement.sql` connects saved settings to post, comment, reaction, and upload rules. |
| Performance | `performance.sql` | Adds indexes and the public post count function; it does not change post data. |
| Error monitoring | `error-monitoring.sql` | Optional admin-readable client error history. The application still logs errors if this migration or the server-only secret key is absent. |
| Fellowship Chat | `community-chat.sql` | Adds native messages, reports, rate limits, Realtime, and moderation policies after the shared safety functions exist. |
| Pending-post revisions | `post-revision-workflow.sql` | Lets moderators request improvements only while a post is pending, lets its author resubmit it, and leaves approved posts unchanged. |
| Learn content | `learn-content.sql`, then `staff-permissions.sql` | Keeps working drafts separate from the last published version. Active administrators and specifically assigned moderators can edit; public visitors can read published content through a restricted function. |
| Moderator assignments | `staff-permissions.sql` | Lets administrators separately assign pending-submission review and Learn-management work to individual moderators, with server-side enforcement. |
| Christian News Feed | `news-feed-management.sql` | Adds database-managed feed sources, manual story briefings, and a separately assigned News-management permission. |
| Security hardening | `security-hardening.sql` | Enforces active-admin privileges, blocks moderator self-promotion, replaces the public profile view with a safe invoker-rights projection, and reduces unnecessary database privileges. |
| API hardening | `api-security-hardening.sql` | Adds durable service-role-only request limits and atomic one-time Discord announcement claims. |
| Public information and homepage spotlight | `public-info-and-featured.sql` | Stores real public contact/retention details and an active-admin-selected approved post, without changing post status or visibility. |
| Personal reading library | `reading-library.sql` | Run once on a project with Auth enabled. Creates a private table with owner-only access for each reader. The transaction verifies access using two synthetic identities and rolls back their test records before committing. Guest choices stay in the browser. |
| Recovery and monitoring | `operations.sql` | Run once after the preceding application migrations. Captures and validates 18 tables, schedules a daily rotation and exposes only aggregate status to active admins. See [the operations guide](../docs/recovery-and-monitoring.md). |
| Prayer groups and replies | `prayer-groups.sql` | Apply once after chat, account status and the private library. Memberships use a separate column on the owner’s private library row. Both backup jobs include it and the new reply references. Three synthetic accounts verify room isolation, reporting, replies, deletion and leaving inside a rolled-back savepoint. |
| Prayer journals and Bible studies | `journals-and-studies.sql` | Apply once after prayer groups and operations. Adds owner-only journal entries, study group memberships and three member conversations. Its savepoint checks isolation, conflict handling and database snapshot recovery with synthetic accounts. Keep this migration last on a fresh install. |

Do not rename or remove an already-applied SQL file just to make the folder look smaller. Keeping the historical files and documenting the overlap is safer than making a new project accidentally diverge from an existing one.
