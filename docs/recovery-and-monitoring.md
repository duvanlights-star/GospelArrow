# GospelArrow recovery and monitoring

## During an incident

1. Open [uptime runs](https://github.com/duvanlights-star/GospelArrow/actions/workflows/uptime.yml), then [the public health check](https://gospel-arrow.vercel.app/api/health). Check the HTTP status, settings access, public feed access and elapsed milliseconds. A 503 or an old success requires investigation. Compare with Vercel deployment logs and Supabase project health.
2. Open **Admin → Site health** for the database snapshot age, schedule status and number of rendering reports over 24 hours. An inactive schedule, missing status or last capture more than 30 hours old needs attention. A healthy public probe cannot confirm staff sign-in, moderation, upload access or backup completeness.
3. For an application regression, inspect the last healthy deployment before rolling back. Website rollbacks leave the database and storage unchanged. Preserve current data before considering a recovery.

The workflow checks five public endpoints every 15 minutes, on main pushes and on manual runs. Failures appear in GitHub Actions. Each responder should verify their notification settings. GitHub may delay runs or [suspend the schedule after 60 days without repository activity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). Check the timestamp of the most recent run. Persistent site errors should be investigated even when a later retry succeeds.

## Daily database snapshots

After `journals-and-studies.sql`, the protected database snapshot includes 19 application tables. The Windows export deliberately stays at 18. It cannot read or restore personal prayer entries. Keep the journal out of workstation backups and diagnostic output. Both copies include study memberships on the private library row. Snapshots taken before this upgrade have no journal data or study memberships.

The named Supabase Cron job runs at 02:15 UTC. The first snapshot is taken when `supabase/operations.sql` is installed. It keeps seven calendar days of application snapshots in an access-restricted schema in the same project. It skips duplicate dates. Each run verifies a round trip through the real table types before rotating. A failed transaction preserves existing copies. A snapshot above 16 MiB of JSON requires a capacity review. A database owner can check the schedule and last runs in Supabase Cron, or run these separate read-only checks in the SQL editor.

```sql
select active, schedule from cron.job where jobname = 'gospelarrow-daily-v1';
select d.start_time, d.end_time, d.status from cron.job_run_details d
join cron.job j using (jobid) where j.jobname = 'gospelarrow-daily-v1'
order by start_time desc limit 7;
select snapshot_day, captured_at, pg_column_size(data) as bytes
from gospelarrow_recovery.snapshots order by snapshot_day desc;
```

For recovery, select an appropriate date and work in an isolated database with matching schema and disabled notifications. Verify the backup before copying. The following example counts reconstructed rows without writing posts or printing their contents. Replace the date condition with the intended recovery date when reviewing older copies.

```sql
select count(*) as reconstructed_posts
from gospelarrow_recovery.snapshots s
cross join lateral jsonb_populate_recordset(null::public.posts,s.data->'posts') p
where s.snapshot_day = (select max(snapshot_day) from gospelarrow_recovery.snapshots);
```

## Encrypted Windows recovery copy

The limited, interactive user task **GospelArrow - encrypted recovery** runs at 09:15 local time with catch-up enabled. It requires the same Windows account, the project’s local environment file, Node.js, a running computer and internet access. Check LastTaskResult in Task Scheduler and run `npm run backup:verify` to decrypt and validate the latest copy. A successful task result is 0. Check the printed UTC capture time as well. Run `npm run backup:run` for a missing day. The tool will not replace an existing daily copy.

The private folder is `%LOCALAPPDATA%\GospelArrow\Recovery`. Keep access to the original Windows user profile and machine. The runner installed beside this folder is a reviewed copy, independent of changes to the checkout. The task only stores the path to the credentials. Use `scripts/install-recovery.ps1` once for a fresh installation. If the project moves, review the task arguments. For updates, compare the installed runner to the new script before replacing it. The job keeps seven successful generations. The 64 MiB input budget, exact counts, primary keys and image size checks make incomplete exports fail. The local export reads multiple pages over time, so related records may differ during active writes.

The archive contains application tables and files from `post-images` and `profile-images`. On the original Windows account use `recover(await readFile(path))` from `scripts/recovery.mjs` with Node's `fs/promises` in an isolated recovery tool. It validates counts and file hashes in memory. Use `tables` for records and `storage[bucket]` for the object names, MIME types and base64 content. Never commit archives or print the returned data. Preserve existing account mappings, review changes to roles, permissions, deletions and moderation decisions, and restore only the intended data. Test with notifications, webhooks and announcement delivery disabled before any authorised production changes.

Neither layer captures Auth credentials, sessions, provider configuration, rate limits, diagnostic history or database roles. Schema migrations and Bible source files are in Git. These copies cannot replace a full project restore. The same-project snapshot is lost with its project, and the Windows copy depends on the original user profile. Review [provider backup options](https://supabase.com/docs/guides/platform/backups) for separate disaster recovery. A full production restore is never part of a routine verification.
