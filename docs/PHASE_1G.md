# Phase 1G.1 · Repository audit

[Scope](source/PHASE_1G.md) · [Checklist](MASTER_CHECKLIST.md) · [Owner guide](DEVELOPMENT.md)

Local audit only. No account access, remote linking, migrations, provisioning or deployment performed. The next checkpoint is owner confirmation of a new dedicated free synaris-dev project. Verify identity and billing before connection. Never target another app. Do not run the later deployment commands in the guide yet.

- Node 24.15.0, npm 11.12.1 and repository CLI 3.8.0 detected. CLI help confirms remote targeting, dry run, skip-vault and seed options. The local config.jsonc uses PostgreSQL 17, localhost, closed registration and seed.sql. Its project_id is a local label. No project-ref or .env.local found. Local settings do not enforce hosted Auth settings.
- Server-only SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required for ordinary access. The server uses HTTP-only cookies, uncached requests, claims checks and authenticated user verification. ALLOW_SIGNUP and PROGRESS_PHOTOS default off. No privileged key is needed for core fitness.
- Seven migration and rollback pairs cover profiles, fitness, catalog, plans, workouts, progress and device sync. Static counts show 15 table declarations and 15 RLS enablements. No remote grants or history verified. Catalog import check passed for 54 entries. Seed uses an ID upsert. Confirm repeatability on the dedicated project later.
- Existing two-user SQL check covers profiles. Embedded PostgreSQL tests and browser fixtures do not establish hosted isolation for every domain. Expand the hosted checks before enrollment. Optional private bucket SQL is outside migrations. Keep photos off.
- Manifest, static service worker shell, bounded media cache, owner-keyed IndexedDB and authenticated replay endpoint are present. Installed-device, multi-session and provider capacity tests remain open.
- GitHub origin exists on main. Only README.md is tracked. Local env files and CLI state are ignored. Repository visibility and actual CI execution are unknown. The untracked workflow targets Node 24, npm ci, validation and Chromium. Review staged files and secret exposure before any later private push. No deployment is ready from the tracked tree.
