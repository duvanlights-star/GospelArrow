# GospelArrow launch checklist

The application code and Supabase migrations are prepared. Complete this list after choosing a host and public domain.

## 1. Hosting and environment

- Connect the GospelArrow project to the chosen Node.js/Next.js host.
- Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin, with no trailing path (for example, `https://www.yourdomain.com`).
- Copy the required Supabase public URL and publishable key into the host's production environment.
- Add `SUPABASE_SECRET_KEY` as a server-only secret. Never use a `NEXT_PUBLIC_` prefix for it.
- Copy the intended Discord and news-feed settings from `.env.example`.
- Run `npm run release:check`. It must finish with zero blockers.

## 2. Authentication

- In Supabase Authentication URL Configuration, set the Site URL to the final HTTPS origin.
- Add `https://YOUR-DOMAIN/auth/callback` to Supabase's allowed redirect URLs.
- Confirm the same production callback/origin in the Google OAuth client used by Supabase.
- Test Google sign-in, sign-out, session refresh, and switching accounts on the deployed domain.

## 3. Database and access

- Verify scheduled application snapshots and encrypted uploads in the [recovery runbook](docs/recovery-and-monitoring.md). Confirm the Windows task succeeded and review provider-level recovery coverage separately.
- Run `supabase/verify.sql` and resolve every missing item.
- Confirm one Admin account, one Moderator account, and one ordinary Member account.
- From Admin → Member roles, assign only the moderator work each person needs.
- Test pending-post approval, requested revisions, Learn publishing, reports, appeals, and chat moderation with the appropriate accounts.

## 4. Public-domain verification

- Confirm `/api/health` returns `status: ok` on the deployed domain.
- In PowerShell, set `$env:GOSPEL_ARROW_BASE_URL = "https://YOUR-DOMAIN"`, then run `npm run test:smoke`, `npm run test:journey` and `npm run test:community`. The last check requires a healthy database and compares both public feeds with their rendered pages. Review the counts against the approved posts you expect.
- Open `/robots.txt` and `/sitemap.xml`; every generated URL must use the public domain, never `localhost`.
- Test Home, Learn, Talents, Testimonies, Community, News, Privacy, and Terms on a phone and desktop.
- Confirm uploaded images, YouTube embeds, Google avatars, Supabase Realtime chat, and Discord links load without Content Security Policy errors.

## 5. HTTPS and launch operations

- Require HTTPS at the host and enable an HSTS header only after the final domain and all required subdomains work over HTTPS.
- Check the latest GospelArrow uptime run in GitHub Actions and confirm the intended responders receive failure notifications.
- Confirm production error monitoring receives a controlled test error, then remove the test.
- Record who can respond to moderation reports, account appeals, security issues, and database incidents.
- Begin with a small invited group before wider promotion.
