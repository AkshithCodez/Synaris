# Synaris · Phase 1C review

[Owner brief](source/PHASE_1C.md) · [Master checklist](MASTER_CHECKLIST.md) · [D21–D23](DECISIONS.md) · [Development and deployment](DEVELOPMENT.md)

## Using the builder

Open Train → Weekly plans → New plan. Pick a blank custom routine or one of ten editable starters. Full Body, Upper/Lower, Push/Pull/Legs, Push/Pull/Legs + Upper/Lower, Bro Split, Arnold Split, Strength, Hypertrophy, Cardio and General fitness are included. They are original examples pending qualified review. No split is forced by a weekly target.

Choose any weekday. Name the workout, choose training, rest or recovery, and add movements. The picker supports search, filters, favorites, recent and personal entries, instructions, demonstrations where available, muscle roles and eligible alternatives. Push and Pull names open a removable category filter. Experience and equipment mismatches prompt review. Free-text restrictions disable automated alternatives and require manual review. The system cannot infer medical suitability.

Drag a grip or use the up/down buttons. Replace a movement to reset incompatible targets. Use a block type and matching group labels for supersets, drop sets, circuits or custom groups. Warm-up, cooldown, per-side and optional entries remain explicit. Save as workout copies the day into a reusable private template. Use saved workout copies a version onto a day. Edits do not cascade. Duplicate days, whole plans or standalone workouts. Move onto a rest day or swap with another workout.

Save creates a revision. Activate assigns the latest saved plan version from a local date. Editing alone leaves the assigned version intact. The week arrows preview future and earlier dates. Reschedule this week swaps remaining days within one assigned version through Sunday. Switch active and pending assignments before archiving a referenced plan. History opens frozen targets and exercise names. Confirm discard protects the in-memory editor. Leaving after confirmation discards changes. Browser or device termination can lose drafts.

## Prescriptions and estimates

- Resistance uses working sets, fixed reps or a min/max range, optional load, warm-up count, rest, RPE or reps in reserve and notes.
- Bodyweight tracks added load or assistance separately. Timed targets use rounds, duration and rest. Cardio exposes only supported time, distance, speed, incline, level and pace fields plus optional intensity. Duration is required when the movement includes a time metric.
- Canonical units are kg, km, km/h, seconds and seconds/km. Imperial users edit lb, miles, mph and seconds/mile. Percentage targets and unitless levels stay unchanged.
- Estimates use prescribed duration first, then three seconds per rep or distance times target pace (otherwise speed or a 5 km/h fallback), then a 30-second fallback. Per-side work doubles movement time. Rest applies between rounds. Totals include optional movements. Warm-up sets and warm-up/cooldown blocks are excluded from working-set totals. Group overlap, equipment changes and travel time are not modeled. Primary and secondary coverage is descriptive.

## Data and access

Apply [migration 004](../supabase/migrations/20261228000400_training_plans.sql) after the previous three migrations. Seed the existing catalog for a clean install. The [manual rollback](../supabase/rollback/20261228000400_training_plans.sql) removes planning data. Back up before reverting. No hosted changes made.

- training_versions stores one-day workout or seven-day plan snapshots. A stable UUID links revisions. Archive appends a tombstone with its historical copy. Exercise identifiers, revisions, labels, muscle roles, equipment and metrics are resolved by the database on save. Replacing a changed or archived movement is required before resaving its definition.
- training_assignments references a specific owner and revision. A local date resolves the latest eligible permanent start, then an applicable temporary override. Same-date events use sequence order. A new regular assignment supersedes older swaps from its effective date. Date plus assignment and source weekday identify the scheduled occurrence. No actual session exists in this phase.
- Both tables have RLS, owner-only reads, indexes and no direct client writes. The transactional command locks the signed-in fitness row, checks the owner's schedule sequence, validates targets and dates, and rejects cross-owner changes. Stale edits require a reload. Starters ship in application code and are copied into private data. No starter editing API exists.
- Profile time zone sets today and Monday boundaries. The selected week's effective commitment is read independently. Mismatches warn without changing the commitment. Seven committed days do not force seven hard sessions. Recovery is separate. D23 proposes future credit only for a qualifying completed activity, at most once per date. No completion, missed-day inference, rewards, challenge changes or game items are implemented.
- The [offline handoff](ARCHITECTURE.md) describes immutable session input for a future logger. The builder requires a connection. Limits are 30 entries per day, 20 summaries per page and activation up to 730 days ahead. Capacity targets remain unverified.

## Changed files

Added src/features/training/{actions.ts, editor.tsx, model.ts, parts.tsx, picker.tsx, planner.css, planner.tsx, prescription.tsx, starters.ts}, the migration and rollback linked above, tests/{planning.test.mjs, training.test.mjs, browser/training.spec.ts}, this report, docs/source/PHASE_1C.md and docs/previews/1c.

Updated src/app/[[...section]]/page.tsx, src/features/exercises/library.tsx, src/lib/supabase.ts, tests/{auth-fixture.mjs, db.mjs}, AGENTS.md, README.md and docs/{API_SPECIFICATION, ARCHITECTURE, DATABASE_SCHEMA, DECISIONS, DEVELOPMENT, MASTER_CHECKLIST, PRODUCT_REQUIREMENTS, PROJECT_CONTEXT, SECURITY, TESTING, UI_UX_SPECIFICATION}.md. No new dependencies or catalog changes.

## Verification and readiness

[Mobile calendar](previews/1c/plan-mobile.png) · [Mobile editor](previews/1c/plan-editor.png) · [Desktop overview](previews/1c/plan-desktop.png)

Observed wall time approximately 14 minutes (28 December 2026, 07:48–08:02 UTC), including command waits and test reruns.

- npm run validate passed formatting, lint, strict TypeScript, catalog verification, seven Node and embedded PostgreSQL tests and the production build. Node emitted a non-failing module detection warning. A separate smoke check resolved every movement reference in all ten starter weeks.
- npm run test:e2e passed 7/7 in 48.2 seconds with local Edge, test-only Auth/REST and PGlite. The planner scenario exercised template customization, draft protection, library preview, keyboard-accessible move buttons, targets, saved workout reuse, duplication, activation, rescheduling, archive and history. Automated axe scans and mobile/desktop viewport checks passed. Onboarding, library, sign-out and PWA regressions passed. The final test-only change scoped selection to the saved-workouts dialog. Formatting, lint, TypeScript and Node tests were repeated.
- SQL tests covered private account isolation, denied direct modifications, stale sequence rejection, local dates, commitment boundaries, movement archiving, repeated temporary swaps, switching schedules, retained snapshots, rollback and reinstall. The concurrency test used a stale request. Real parallel database connections, hosted RLS, browser drag gestures, physical devices, assistive technology and load remain unverified.

Ready for owner review of the 1D handoff. No Phase 1D work started. Keep enrollment closed pending hosted validation and age-policy decisions. The unchanged 54-exercise catalog and four schematics require expansion, broader variations, qualified review, optimized demonstrations and individual licensing checks for future media.
