# Synaris foundation · local setup and deployment

## Start without credentials

Use Node 24 and npm 11 from the repository root. The root lockfile is authoritative. No global TypeScript, Docker, external fonts or database credentials are needed for local validation.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Copy the example only on first setup. Open http://localhost:3000/login. An unconfigured application displays sign-in and refuses access on submit. No bypass or default account exists. Never commit .env.local.

## Hosted development setup · manual by owner

The CLI is pinned to the repository. Project selection, linking and all hosted changes are yours to run. The local test provider is isolated to tests. Never send access tokens, email codes, keys, database passwords or live user data in chat, logs or screenshots.

1. In the [Supabase dashboard](https://supabase.com/dashboard) choose a **dedicated development** project or create Synaris in an organization that confirms free capacity. Pick a region near the intended users and store the database password in a password manager. Stop if a paid plan is required. Do not reuse another application's database.
2. Run these PowerShell commands in this repository. Use interactive login only if needed. Replace the example reference with the project reference from project settings. Enter the password only in the official interactive prompt if requested.

```powershell
npx supabase --version
# If signed out, run npx supabase login
npx supabase link --project-ref YOUR_DEV_PROJECT_REF
npx supabase migration list --remote
npx supabase db push --remote --dry-run --skip-vault
```

3. Verify the target and the pending files. For a clean project expect [private profiles](../supabase/migrations/20261228000100_private_profiles.sql) followed by [fitness profiles](../supabase/migrations/20261228000200_fitness_profiles.sql) then [exercise library](../supabase/migrations/20261228000300_exercise_library.sql) and [training plans](../supabase/migrations/20261228000400_training_plans.sql), then [workout logging](../supabase/migrations/20261228000500_workout_sessions.sql) and [progress](../supabase/migrations/20261228000600_progress.sql), then [device sync](../supabase/migrations/20261228000700_device_sync.sql). Skip already tracked versions. Review the [seed](../supabase/seed.sql) separately. Run npm test to check catalog drift before applying. If the database has existing untracked SQL objects or unexpected history, reconcile before proceeding. Do not force or reset it. [Supabase migration workflow](https://supabase.com/docs/guides/deployment/database-migrations)

```powershell
npx supabase db push --remote --skip-vault --include-seed
npx supabase migration list --remote
```

All seven timestamps should now appear remotely. Verify 54 active official entries in Train with a fresh account after onboarding. If seed execution was skipped, run the reviewed seed.sql as project owner in the dedicated development SQL Editor. This verifies database access, not web authentication. Do not push local config or run the manual rollback files. If needed, export data and review [1F rollback](../supabase/rollback/20261228000700_device_sync.sql) before [1E rollback](../supabase/rollback/20261228000600_progress.sql) before [1D rollback](../supabase/rollback/20261228000500_workout_sessions.sql) before [1C rollback](../supabase/rollback/20261228000400_training_plans.sql) before [1B rollback](../supabase/rollback/20261228000300_exercise_library.sql) before [1A rollback](../supabase/rollback/20261228000200_fitness_profiles.sql) before [0B rollback](../supabase/rollback/20261228000100_private_profiles.sql). All destroy data.

4. In the local ignored .env.local file set SUPABASE_URL to the HTTPS project origin and SUPABASE_PUBLISHABLE_KEY to its sb_publishable_ key from Connect or API keys. Keep ALLOW_SIGNUP=false and disable new public registrations in the hosted Auth settings. No secret key, service role, DB password or CLI token belongs in the app.
5. Under Authentication → URL Configuration, use http://localhost:3000 as the development Site URL and allow `http://localhost:3000/auth/callback` (and `http://127.0.0.1:3000/auth/callback` if using that origin) for PKCE OAuth, email verification and password recovery redirects. Add `http://localhost:3000/login` only if needed for legacy OTP fallback. In each separate hosted environment set the exact HTTPS site origin and `/auth/callback` URL. No broad wildcard in production. [Redirect guidance](https://supabase.com/docs/guides/auth/redirect-urls)
6. Enable the Email provider (password sign-in + verification/recovery links) and optionally configure Google Sign-In under Authentication → Sign In / Providers → Google using a Google Cloud OAuth 2.0 Web Client whose authorized redirect URI is `https://tjdsgnsumutxtlctksig.supabase.co/auth/v1/callback` (distinct from Synaris's app callback `/auth/callback`). Keep `enable_signup = false` during the private pilot so neither Google OAuth nor direct API calls open public registration. Pre-create two confirmed test users under Authentication → Users using separate inboxes you control. The built-in sender is limited and may restrict recipients to project team addresses. Use a verified custom SMTP sender before friend enrollment and check quotas without buying services. [Email Auth](https://supabase.com/docs/guides/auth/passwords) · [Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Delivery limits](https://supabase.com/docs/guides/auth/rate-limits)
7. Restart with npm run dev. In separate browser profiles, visit /profile signed out and check the login redirect. Sign in to each using its delivered code. Confirm first login opens /onboarding, and /train redirects there until completion. Use synthetic data and usernames **synaris_qa_one** and **synaris_qa_two**, with lookup off. Finish, reload and verify the two different Home summaries. Edit the weekly target, confirm the current week stays fixed and the new date survives reload. Keep one session open through access-token expiry and check refresh. Sign out, reload /profile and /play and confirm access is denied. Confirm the other account is unaffected.
8. Run the entire [two-user isolation check](../supabase/checks/profile_isolation.sql) in the development SQL Editor after both test accounts finish. It assumes the authenticated role per subject, checks rows and grants, returns a pass marker and rolls back. Running unrestricted SELECT as an administrator alone would bypass RLS. The check complements the browser test, which exercises actual OTP sessions. Record only pass/fail and date in the checklist. If any step fails, keep enrollment closed and inspect grants, migrations, email and Auth settings without logging private values.


## Test locally

```powershell
npm run format
npm run validate
npx playwright install chromium
npm run test:e2e
```

Validation checks formatting, ESLint, strict TypeScript, embedded PostgreSQL and production build. Browser tests require that build. On Windows with Edge installed use `$env:PLAYWRIGHT_CHANNEL="msedge"` instead of installing Chromium. Use free loopback ports 3240–3242. Test-only servers simulate Auth and the REST transport and execute all seven real migrations, seed and RPCs in PGlite. No real emails are sent. Test database runs the actual SQL with stubbed Supabase roles and auth.uid(). The CI workflow repeats the checks on Linux. Never deploy test servers. Screenshots under test-results are regenerated each run.

## Deploy after review

Use a Node 24 Next.js host such as Vercel, project root here, npm ci and npm run build. For self-hosting run npm start behind HTTPS. Static export does not support this authentication design. Scope secrets to each environment. Set ALLOW_SIGNUP=false by default. Configure a separate staging project and apply its migration before the app. Keep preview environments disconnected from production users. Preserve Origin, Host, Set-Cookie and private/no-store headers. Never cache authenticated HTML, RSC payloads or server actions at a CDN. Enforce TLS, upstream OTP abuse limits and provider quotas. Check error logs without collecting addresses, cookies or request bodies.

Smoke-test the previous section over HTTPS. Confirm manifest, install icons, refresh after session expiry and offline fallback in a production build. Test physical iOS and Android before pilot. Service worker caches only /offline.html. Bump its cache version for offline page changes. Offline workouts, IndexedDB, Realtime subscriptions and native packaging are later phases. Roll back app deployment independently of schema where compatible. No cloud deployment or linked project is included.

## Beyond the local foundation

The public V1 plan keeps the current shell behind invitation controls until staging gates pass. Follow [environment separation and releases](OPERATIONS.md), [load and security tests](TESTING.md) and [provider assumptions](CAPACITY.md). Current CI runs the 0B checks only. Future pipeline sections describe required work. Do not use production credentials for CI, previews, staging, load fixtures or local development.


## Phase 1E deployment gate

Apply 006 after 005 in the dedicated development project only through the owner workflow above. Back up first. Compare profile weights before and after backfill. Test two isolated users, a correction, deletion and direct write denial. Roll back 006 only after exporting measurements and targets. This drops historical data and leaves the current fitness profile in place.

Keep PROGRESS_PHOTOS=false. No Storage key is needed for ordinary use. After explicit privacy and age approval, review [optional bucket SQL](../supabase/optional/progress_photos.sql) separately in staging. Confirm the bucket is private and Storage RLS enabled. Test direct list, read, update and delete denial as anonymous and both signed-in users. Provision a dedicated revocable server secret in PROGRESS_PHOTO_STORAGE_KEY, never a public variable, and list approved test UUIDs in PROGRESS_PHOTO_USERS separated by commas. Set PROGRESS_PHOTOS=true only for an approved isolated trial. Use synthetic files. Verify transport limits, owner-only gallery and comparison, removal, revoked sessions, flag shutdown and cache headers. Disable the flag and rotate the key to stop access. Inventory and purge objects through Storage before account removal or bucket teardown. Remove the restrictive policy only after removing the bucket.

## Phase 1F verification by the owner

1. Follow steps 1–8 above for a dedicated environment. Review 007 and back up before applying. The optional photo bucket is outside the migration chain. Leave its flag off and don't provision it for this test.
2. Run npm run build followed by npm start on localhost or deploy that build to an isolated HTTPS staging origin. The worker is production-only. Use different browser profiles for A on phone and desktop and a third profile for B. Verify OTP, redirects, refresh and sign-out across sessions.
3. As A, create a plan and reusable template. Open the cloud status control and choose Enable offline access on a private device. Check the success time and cached exercise count. Inspect Cache Storage for anonymous shell assets and public illustrations only. Disconnect, reopen, log a scheduled session, a freestyle session, weight and a recovery check-in. Reload and verify pending entries. Reconnect and use Sync now. Check the same history, weekly report, targets and recovery on the second A session. Edit and delete a measurement there. Refresh the first session and check that it disappears.
4. Test a lost HTTP acknowledgement using staging network tooling. Repeat the identical packet on two authenticated connections and verify one receipt, revision and completion event. Race different command IDs against one revision. Require a conflict and exactly one winning revision. Test simultaneous check-ins for the same date. Confirm a changed plan cannot replace an old snapshot. Verify client_started, received_at, revision recorded time and event creation order in SQL.
5. Use authenticated A and B clients with the publishable key. Verify B reads zero A rows from recovery_entries, body_logs, personal_targets, workout_sessions and workout_revisions. Test direct writes, receipt/event reads, mismatched owner and anonymous device_apply denial. Sign out A with pending work, verify the warning, then sign in B and verify the private offline copy is inaccessible. Reauthenticate A before retry. Test both expired and revoked sessions.
6. Before wider enrollment, run connection, latency and payload tests at each beta gate under authorized load. Include long histories, reconnect bursts, database pool pressure and storage limits. Test installing a new build with an active draft, browser termination, quota failure and device eviction. Keep only sanitized evidence. Do not roll back 007 with active queues or destroy receipts until clients are drained, writes paused and recovery data exported.

## Phase 1G.1 checkpoint

Follow the [current audit](PHASE_1G.md). Complete only step 1 of hosted development setup now. Wait for project identity verification before linking. Later commands are reference material.

## Phase 1H.1 exercise ETL regeneration (clean checkout)

Raw archives (`datasets/*.zip`), extracted files (`datasets/raw/`), generated datasets/reports (`datasets/processed/`, `datasets/reports/`), and the optional expansion seed (`supabase/optional/catalog_expansion_seed.sql`) are excluded from Git. On a clean checkout:

1. Place `dataset_1.zip` (Kaggle `niharika41298/gym-exercise-data`, CC0 tag) and `dataset_2.zip` (`hasaneyldrm/exercises-dataset`, MIT metadata/text) in `datasets/`.
2. Install Python dependencies: `python -m pip install -r scripts/exercise_etl/requirements.txt`.
3. Regenerate all outputs deterministically: `python -m scripts.exercise_etl`.
4. Verify: `python -m pytest tests/exercise_etl/test_pipeline.py -v` and `node --test tests/catalog_expansion.test.mjs`.
   - When the ignored expansion seed is absent, `tests/catalog_expansion.test.mjs` still verifies migrations, rollback, and user-reference preservation on the 54 starter rows, and `test_pipeline.py` skips the two generated-artifact checks cleanly.

## Developer-only pending catalog access

Migration `20261230000300_catalog_reviewer_access.sql` keeps `public.exercises` strictly `verification = 'approved'` for ordinary users while allowing explicitly allowlisted UUIDs in `public.catalog_reviewers` (no client grants, empty by default) to inspect pending rows in `Synaris-dev`. To grant your own development account access, run in the Supabase SQL Editor:

```sql
insert into public.catalog_reviewers (user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;
```
