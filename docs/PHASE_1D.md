# Synaris · Phase 1D live workout review

[Approved scope](source/PHASE_1D.md) · [Checklist](MASTER_CHECKLIST.md) · [Decisions D24–26](DECISIONS.md) · [Development setup](DEVELOPMENT.md)

## Training flow

Open Train → Log workout. Start today's assigned training or recovery day, choose a reusable workout, start freestyle with no plan, or repeat a previous workout. Repeats use actual completed movements as editable suggestions with new set IDs. A user must mark each set complete. Notes, left/right performance, optional RPE and RIR, warm-ups, working sets, drops, supersets, groups, circuits, timed rounds, cooldowns and custom set labels are supported.

Use the exercise buttons to navigate. Change unfinished movements, add or remove sets, undo completion to edit, skip an exercise or replace it without altering the source. Replacement begins with the original movement's available instructions, demonstrations and alternatives. The 1B restrictions gate still applies. Work already marked complete must be undone before replacement. Previous completed sets and notes can be copied as editable values.

Pause stops active time. Total elapsed time continues. The rest clock uses deadlines, supports manual start, automatic set completion, pause/resume, reset, skip and ±15 seconds. An explicit rest value takes priority over a prescription, then the configurable default (initially 90 seconds). No default rest time is written as measured performance. Alerts are optional. Browser audio may need a fresh gesture, and vibration and background delivery depend on the platform.

Review freezes the proposed end time. Check totals, provisional records and target versus actual values, then confirm or go back to edit. History supports date selection, adjacent days, mode, exercise name, pagination, detail, correction, deletion and repeat. History removal is a soft delete. The private audit revisions remain. Corrections update performance, name and notes while preserving timestamps and source.

## Data and offline scope

Apply [migration 005](../supabase/migrations/20261228000500_workout_sessions.sql) after the four earlier migrations. The [manual rollback](../supabase/rollback/20261228000500_workout_sessions.sql) destroys workout data and events. Back up before reverting. No hosted project was changed.

- workout_sessions pins the source and owner, original ordered exercises, IDs, schemas, groups, targets, training version, dated assignment or prior session revision as applicable, local start date, profile time zone and effective weekly target. One open session is allowed per account.
- workout_revisions holds validated, ordered JSONB actuals with movement and set UUIDs. The command locks the session, checks the base revision, validates metrics and exercise visibility, resolves the authoritative movement metadata and atomically advances the head. Replay of the same command returns its recorded revision. No direct client mutations are granted.
- workout_events is a server-only transactional outbox. RLS permits only owner reads on the first two tables and no client access to events. [Security](SECURITY.md) and [RPC contracts](API_SPECIFICATION.md) document these boundaries.

Opening and starting require connectivity. Once open, edits persist in the same browser under the signed-in account in IndexedDB, including snapshots, exercise order, timers, pause state, stable identifiers, values and the pending command. A local stamp catches competing tab edits. Closing and reopening the authenticated page restores that draft. Sets are not backed up to the server until submitted. Unfinished device data may be lost if browser storage is cleared or evicted. Use a trusted device.

While disconnected, log already-loaded movements and confirm a pending result. Keep the original browser profile. The app retries on reconnect while open, on recovery or by explicit retry. A stale server revision requires review. There is no cold offline authentication, general cache of private pages, cross-device merge or guaranteed background sync. The full offline queue remains Phase 1F.

## Performance and records

Resistance volume sums completed external load × reps only for applicable resistance exercises. Bodyweight, assistance, cardio and timed movement totals stay separate. Cardio totals use the speed, pace or incline schema. Canonical values use kg, km, km/h, seconds and seconds/km. Display converts to the chosen units. Muscle labels come from performed exercises. No calories or fatigue estimates are inferred.

The database compares earlier nondeleted workouts at their latest revision, by movement and side. Completed warm-up and cooldown sets are excluded from competitive comparisons. The first comparable result establishes a baseline. Ties produce no additional record. Strict improvements can include load, reps at the same load or assistance, comparable set volume, duration, cardio distance, lower assistance for the same reps and lower seconds/km for matched distance, incline and resistance level. Pace prefers elapsed exercise seconds divided by distance when supplied together. Actual singles are distinct from an estimated 1RM calculated as load × (1 + reps / 30) for 2–10 reps. Estimates are descriptive only. Corrections and deletion change subsequent comparisons on read. No client-submitted record flag is authoritative.

## Future eligibility and event handoff

A start is active only. Discard stores a tombstone with no completion event. A finish requires a recorded set. Missing required work or warm-up-only performance produces a partial result. These are logger states, not eligibility decisions. Compare scheduled occurrences after their local day closes to identify possible misses separately from rest, recovery, unscheduled sessions and incomplete drafts. Missed-day decisions are deferred.

The v1 outbox includes event UUID, owner, session, event type, schema version, command idempotency key, completion timestamp, local day, assignment, revision and unassessed eligibility facts. A unique constraint permits one workout.completed per owner/session. Corrections and deletions emit separate events referencing the same session and original finish time. Delivery and settlement have not begun.

Proposed future rule subject to approval: maintain a unique (owner, local date) attendance decision across all qualifying sessions. Evaluate the frozen commitment and policy against the latest revision, and reconcile prior effects by stable session identity, including reversals. Never award again for receipt of a correction. Partial sessions, recovery, duration thresholds and late submissions need policy decisions. No XP, loot, coins, damage, streaks, tokens, challenge contributions or attendance credits are issued.

## Files

Added src/features/workouts/{actions.ts, display.tsx, exercise.tsx, live.css, logger.tsx, model.ts, storage.ts, timer.tsx}, migration and rollback 005, tests/{live.test.mjs, workout.test.mjs, browser/workout.spec.ts}, docs/source/PHASE_1D.md, this report and docs/previews/1d.

Updated src/app/[[...section]]/page.tsx, src/features/exercises/library.tsx, src/features/training/picker.tsx, src/lib/supabase.ts, tests/{auth-fixture.mjs, db.mjs}, README.md, AGENTS.md and docs/{API_SPECIFICATION, ARCHITECTURE, DATABASE_SCHEMA, DECISIONS, DEVELOPMENT, MASTER_CHECKLIST, PRODUCT_REQUIREMENTS, PROJECT_CONTEXT, SECURITY, TESTING, UI_UX_SPECIFICATION}.md. No new dependency or catalog edit.

## UI and local validation

[Start screen](previews/1d/live-start.png) · [Mobile live timer](previews/1d/live-mobile.png) · [Mobile set entry](previews/1d/live-set.png) · [Confirmed desktop summary](previews/1d/live-summary.png)

The screenshots show synthetic test accounts. The browser suite runs against the production build with a loopback Auth/REST fixture and real migrations in embedded PostgreSQL. It sends no real email and does not provision a hosted project.

- Model tests cover elapsed versus active time, pause cycles, absolute rest deadlines, timer adjustments, measured versus suggested values, metric compatibility, volume exclusions and warm-up versus working sets.
- Database tests exercise all start modes, schedule edits during a session, local date and commitment capture, invalid set inputs, owner privacy, restricted events, duplicate commands, stale revisions, records after corrections, deletion and rollback/reapply.
- Edge closes a tab with a paused workout, restores its deadline and notes in another tab, logs while offline and reconnects after confirmation. The test then corrects, repeats, copies suggestions, substitutes, discards and deletes. A second scenario runs a scheduled cardio session and reloads an assisted workout from a saved template. Automated accessibility checks cover exercise entry and the confirmed summary. Earlier onboarding, exercise, planner, routing and PWA regressions are included.

## Open checks and handoff

The local session model is ready for Phase 1E review. Earlier exercise content remains starter material (54 exercises, four animations). Catalog expansion, qualified review, variation coverage, media optimization and further licensing checks remain open. The minimum enrollment age, recovery policy and attendance criteria remain unresolved. Hosted configuration is owner-managed.

No real parallel connection test, large-history benchmark, device restart, physical phone test, cross-device synchronization, screen reader session or hardware alert test was run. The tab recovery test covers same-browser persistence. The timestamp tests simulate suspension. A generic offline page is still expected for offline reload. Corrections retain prior private revisions. Server load and cost at the provisional public capacity are unverified. No Phase 1E, Phase 1F or RPG work was started.

## Final run

npm run validate passed Prettier, ESLint, strict TypeScript, catalog drift verification, 10/10 Node and embedded SQL tests and the production build. npm run test:e2e passed 9/9 in 51.6 seconds on Edge. Node emitted non-failing module type and terminal color warnings. The master and challenge source files matched the original attachments byte-for-byte. The Phase 1D brief also matched its attachment.

Observed execution was about 18 minutes including validation waits. Work was observed on 28 December 2026 at 08:38–08:53 UTC and 14:59–15:02 UTC. The gap before the continuation is excluded from active time. Total wall-clock span was about 6 hours 24 minutes.
