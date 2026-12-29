# Phase 1A · local completion report

Approved scope implemented locally, awaiting review. Hosted integration is owner-managed and unverified. Do not enroll real users until the [manual setup and verification steps](DEVELOPMENT.md) and applicable pilot safeguards pass. No paid services or Phase 1B work.

## Working flow

Sign in → identity and optional exact username visibility → private age, height, weight, optional target and units → multiple compatible goals and experience → 3–7 day commitment, preferred minutes and equipment → dietary preference, restrictions, allergies and optional limitations → Home. Edit from Home. The first completed save fixes the week zone. Edits take effect immediately except weekly days, which can be changed or cancelled for next Monday. In-progress unsaved inputs remain in component memory only. See D17 for provisional assumptions.

[Identity](previews/1a/identity-mobile.png) · [Goals](previews/1a/goals-mobile.png) · [Routine](previews/1a/routine-mobile.png) · [Mobile Home](previews/1a/shell-mobile.png) · [Desktop editor](previews/1a/edit-desktop.png) · [Desktop Home](previews/1a/shell-desktop.png). All screenshots use synthetic data.

## Evidence

- Approximately 9 minutes of observed wall time from 22:04:59 to 22:14:06 UTC on 2026-12-27 through implementation, local checks and evidence collection. Includes tool waits, excludes subsequent final reporting. Human active engineering hours and hosted setup time are unknown.
- npm run validate passed formatting, lint, TypeScript, both database suites and optimized build. PGlite applied both migrations with emulated Auth roles, tested anonymous and cross-user denial, grant restrictions, constraints, unique names, visibility, cancellation, stale writes, rollback and reapply. The manual two-user verification script also passed in PGlite.
- npm run test:e2e passed 5/5 in headless Edge. Simulated Auth and REST transport invoke real PostgreSQL profile functions in PGlite. Includes protected redirects, five steps, unit conversion, validation, completion, editing, reload, stale tab rejection, logout, offline fallback and automated accessibility scans. Viewports include 320, 390, 768 and 1440 px. No physical device or public capacity claim.
- No live OTP, hosted RLS, deployment or hosted CI result. The uploadable profile photo in the broader master remains open. It was outside the 1A field list. Review the age policy, time zone handling and compatibility choices before launch. Ready for 1B review, no authorization assumed.

## Files

Added src/features/profile/{model.ts,actions.ts,editor.tsx,home.tsx}, supabase/{config.jsonc,.gitignore,README.md}, the [migration](../supabase/migrations/20261228000200_fitness_profiles.sql), [manual rollback](../supabase/rollback/20261228000200_fitness_profiles.sql), [policy check](../supabase/checks/profile_isolation.sql), tests/{db.mjs,fitness.test.mjs}, docs/source/PHASE_1.md, this report and six previews.

Updated package.json and lockfile for CLI 3.8.0, src/lib/supabase.ts, src/proxy.ts, src/app/[[...section]]/page.tsx, tests/auth-fixture.mjs, tests/browser/shell.spec.ts and test formatting. Updated AGENTS.md, README, project context, decisions, checklist, development guide, roadmap, security, schema and API notes. The original two prompts remain unchanged.
