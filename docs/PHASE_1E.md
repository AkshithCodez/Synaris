# Phase 1E · Personal progress

[Approved scope](source/PHASE_1E.md) · [Checklist](MASTER_CHECKLIST.md) · [Decisions D27–29](DECISIONS.md) · [Setup](DEVELOPMENT.md)

## Review in Progress

Open the protected Progress tab after onboarding. The overview includes the current week's commitment, latest weight, selected period totals, recent sessions and records. Switch among this or previous calendar week, rolling 7/30/90 days, six months, one year, all history or inclusive custom dates. Loading, unavailable, insufficient data and empty states are separate. Only the test account has generated observations.

- Body accepts timestamped readings with notes, edit and delete. Log weight, chest, waist, hips, neck, shoulders, left/right upper arms, forearms, thighs and calves, and optional self-reported body fat. Values can be sparse. Compare readings and plot daily, weekly and trailing seven-day means. Use profile units.
- Exercises and Strength separate exercise identity, revision and limb. Select supported fields for load, repetitions at comparable load, added weight, assistance, level, time, distance, sets, best set volume, session volume, performed single or estimated 1RM. Inspect linked session details. Records shows first results and improvements with category, date, preceding best, filters and sort.
- Volume groups by workout, week or month, with exercise selection and scheduled versus actual totals for the period. Muscles shows direct and secondary involvement, days, historical weeks and planned direct work using stacked bars and the existing front/rear anatomy. These counts cannot establish activation, growth or recovery.
- Cardio shows duration, recorded distance and session counts with separate exercise histories for pace, speed, incline, level and heart rate when supported. Pace uses elapsed seconds per recorded distance. Compare within distance, incline and level conditions. No pooled speed or pace.
- Consistency includes the daily heatmap, weekly and monthly histories, rest and recovery plans, partial and unscheduled sessions. Weekly moves between historical reports. Current-week actuals compare through the same weekday, plans cover both full weeks. Goals uses the onboarding goal and optional weight, exercise load, repetitions, time and distance targets. No transformation forecasts, attendance settlement or scores.
- Responsive line and bar charts use native SVG, point selection, keyboard sliders and tables. The week strip, calendar, record timeline and target indicators provide additional views. No chart animation required.

## Calculation and storage rules

1. Each new onboarding weight is preserved. Migration 006 imports unchanged profiles at onboarding and labels revised profiles at migration time. Earlier edits cannot be reconstructed. A new profile weight appends a reading. Logging, correcting or deleting a reading updates the profile to the newest remaining weight. If none remains the required profile value stays separate from empty history. Weight targets reuse the profile field.
2. Store kg, cm and percent. Convert with 0.45359237 kg per pound and 2.54 cm per inch. Latest is an individual reading. Trends use a mean per local date per field, then equal weight per observed day within the window. Trailing windows use up to seven calendar days of selected data. Period change uses last minus first daily mean. Gaps contribute no observations. Percentage change is 100 × difference / previous only with a positive baseline. No automatic favorable direction.
3. Weeks start Monday. Measurements use the profile IANA zone and absolute timestamps. Nonexistent local times are rejected. Ambiguous times follow PostgreSQL's timezone resolution. Workouts keep their recorded local day. Apply the effective assignment, eligible overrides, plan version and historical commitment. Count active dates once across partial and completed sessions. Completed sessions are counted separately. Future plans and rest are never marked missed.
4. Sum recorded weight × repetitions for conventional working sets only. Use the entered dumbbell load once without assuming a pair. Machine loads are recorded settings with weights, comparisons remain exercise-specific. Count a recorded side once. Scheduled per-side prescriptions count both sides, using known loads and prescribed reps at the low end of a range. Count each completed drop, superset or circuit work row once. Exclude warm-ups and cooldowns. No tonnage for bodyweight, additional bodyweight loads, assistance, timed or cardio work. One row can involve multiple muscles. Never sum muscle counts to derive working sets.
5. The authenticated SQL snapshot reads only current completed and partial revisions. Phase 1D workout_scores supplies the categories and comparison direction. The previous best is the highest normalized score strictly before this start time. A tie adds no improvement. Corrections replace superseded sets and deletion removes the session from subsequent reads, including all downstream bests. Refresh an already-open view after changes on another device.
6. Indexed owner queries and one private projection avoid secondary aggregate writes. TypeScript groups this account's snapshot in memory. No shared result cache. The projection grows with account history. Measure transport size, database time and browser rendering under real concurrency before claiming 1,000-user capacity. Consider bounded server ranges if measurements warrant them.
7. Pending workout commands and local drafts are excluded and identified separately. An open offline screen shows the last confirmed view. Reconnect triggers refresh. Measurement writes require a connection and are never silently queued. Full offline sync is outside this phase.

## Database and privacy

[006](../supabase/migrations/20261228000600_progress.sql) and [destructive rollback](../supabase/rollback/20261228000600_progress.sql) cover body_logs, personal_targets, profile trigger and RPCs. Owner-only SELECT policies body_self and targets_self use auth.uid(). Direct client mutations are revoked. The writer validates fields and ownership under a profile lock, checks revisions for measurements and target weight, and upserts exercise targets by unique key. No social publication.

Photos stay off. The separate [optional policy](../supabase/optional/progress_photos.sql) denies direct client access. The server checks the flag, allowlisted user and authenticated owner. Opt-in upload handles JPEG, PNG or WebP up to 750,000 bytes and 16 megapixels. Sharp re-encodes oriented JPEGs without source metadata. Date, optional pose and random ID form the private filename. Gallery pages hold 20 objects with comparison and deletion. A private no-store route checks each request. No public URLs. Hosted Storage, real upload/download and deletion remain unverified. Follow the [activation gate](DEVELOPMENT.md#phase-1e-deployment-gate).

## Changed files

- Added src/features/progress/{actions.ts,analytics.ts,body.tsx,charts.tsx,dashboard.tsx,image.ts,performance.tsx,photo-actions.ts,photos.tsx,progress.css,training.tsx,vault.ts} and src/app/progress/photo/[name]/route.ts. Updated src/app/[[...section]]/page.tsx, src/features/exercises/anatomy.tsx and src/lib/supabase.ts.
- Added the three SQL files linked above. Updated .env.example, package.json and package-lock.json for configuration and explicit Sharp dependency.
- Added tests/progress.test.mjs, tests/progress-fixture.mjs and tests/browser/progress.spec.ts. Updated tests/db.mjs, tests/auth-fixture.mjs and tests/workout.test.mjs.
- Updated AGENTS.md, README.md and docs/{PROJECT_CONTEXT,ARCHITECTURE,DATABASE_SCHEMA,DEVELOPMENT,SECURITY,API_SPECIFICATION,PRODUCT_REQUIREMENTS,TESTING,UI_UX_SPECIFICATION,DECISIONS,MASTER_CHECKLIST}.md. Added this report, the verbatim scope and three previews.

## Browser evidence

Synthetic account only. [Desktop overview](previews/1e/progress-desktop.png) · [Mobile viewport](previews/1e/progress-mobile.png) · [Muscle coverage](previews/1e/progress-muscles.png)

## Validation and readiness

Observed implementation and verification window on 2026-12-28 from 15:33:13 through 15:55:35 UTC, 22 minutes 22 seconds to the final browser result. Local Windows environment only.

- npm run validate passed Prettier, ESLint, strict TypeScript, catalog integrity, 14/14 Node tests (21.0 seconds) and Next.js production build. Formatting and lint were checked again after chart polish.
- npm run test:e2e with PLAYWRIGHT_CHANNEL=msedge passed 10/10 in 2.0 minutes. Includes mobile and desktop widths, axe scans on selected views, protected navigation, onboarding, library, planning, workout recovery, corrections and Progress. A scrollable table initially failed keyboard accessibility and passed after adding focus access.
- Embedded PostgreSQL exercises the migration chain, owner isolation, stale updates, rollback and current revisions. A focused local snapshot of 367 readings took approximately 13 ms. This is a smoke measurement only. Simulated Storage policies and synthetic image tests cannot establish hosted authorization.
- Verified both original prompts and the current phase prompt against the attachments. All 347 local references resolved. The original 67 requirement groups and long-term 151-relation design remain mapped.

Ready for owner review of 1E. Hosted setup, genuine multi-user Storage checks, load testing, physical-device testing, manual accessibility review, catalog growth, demonstration coverage and qualified fitness review remain open. The current catalog has 54 validated entries, four animated and two static-only demonstrations. Minimum age, photo policy, attendance and recovery qualification remain open. Phase 1F requires separate approval and has not started.
