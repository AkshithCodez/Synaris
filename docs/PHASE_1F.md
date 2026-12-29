# Phase 1F · Core fitness review

[Owner scope](source/PHASE_1F.md) · [Master checklist](MASTER_CHECKLIST.md) · [Development and hosted verification](DEVELOPMENT.md#phase-1f-verification-by-the-owner) · [Decision log](DECISIONS.md)

## Using the device

Run the production build on localhost or HTTPS. Sign in, complete onboarding and open the cloud status control. Choose **Enable offline access** on a trusted private browser. Wait for the cached count and refresh time before going offline. Prepare after selecting your plan. Reopen the app without a network connection for Train, Schedule, Progress and Recovery. Normal authenticated pages also show online status, pending totals, draft and review indicators. Use **Sync now** to refresh from another device.

- Start from the saved schedule, freestyle, a saved workout template or recent workout. A local UUID, client start time and full prescription travel with a local start. The logger still supports sets, weights, repetitions, time, cardio, ordering, replacement, notes, pause, rest timers, review and correction. Device-local edits persist in sequence. A save failure leaves a warning. Wait for local save before closing.
- The snapshot includes the current and next schedule week, assignment and version identifiers, commitments, rest and active recovery, up to 20 templates, 12 recent history details, progress data and check-ins. Up to 180 visible exercise definitions prioritize favorites, custom and recently viewed entries. The current seed fits. Planned movement fields remain in prescriptions even if a full preview is missing. No guarantee every future movement or media item is cached.
- The public worker caches only the generic /device page, its static assets, fallback and public movement files viewed on demand. Media uses FIFO eviction at 12 objects with a 1 MiB individual limit. Build-specific shell caches retire at activation. Existing tabs can finish before a waiting update takes over. The worker never clears IndexedDB or sends queued writes. No guarantee of background execution.
- Body logs use the existing date, notes and canonical metric conversions. New measurements and edits/deletes against confirmed revisions queue locally. Unconfirmed readings remain outside charts. Targets and photo uploads have no offline mutation path. Photos remain disabled by default pending approval.
- Recovery supports dated private entries, changes and deletion, optional sleep hours and subjective sleep quality, energy, soreness, fatigue, stress and readiness on 1–5 scales, plus notes. The trend plots the chosen reported field only. The history is separate from actual workouts, medical evaluation, attendance and game outcomes.
- First sign-in, renewing authorization, onboarding, profile and plan edits, catalog changes, target changes, deleting workout history, older detail requests and cross-device updates require connectivity. No live draft handoff. Browser termination can interrupt uncommitted writes. Service worker, persistent storage and quota behavior vary by platform.

## Sync and failure policy

The existing synaris-live-v1 IndexedDB database upgrades in place to schema 2. The drafts store uses session and stamp comparisons. The queue and snapshots stores key by account. Freeze a completion in the draft before atomically handing it to the queue. If interrupted, recover the same command. Pending work has no automatic expiry. Trusted snapshots have a seven-day offline reopen window since the last refresh. Authorization depends on a prior verified session and explicit device consent. Server access always rechecks the authenticated identity.

Each schema-1 packet carries its command UUID as idempotency key, owner, entity, base revision, creation time, operation and dependencies. A job adds attempts, next attempt, state and error. On launch, foreground, reconnect or manual request, process ready jobs and refresh confirmed records. There is no global Realtime stream. Current confirmed history replaces the cache, so deleted items disappear after refresh. Unfinished drafts and pending operations are excluded from reported totals.

| Condition | Handling |
| --- | --- |
| Active edit | Save locally. A stale tab cannot overwrite a newer draft stamp. |
| Pending or interrupted send | Wait for dependencies. Submit the same frozen packet. Remove only after acknowledgement. |
| Network or temporary server failure | Time out after 18 seconds. Retry after 2, 4, 8 and 16 seconds while open. Pause after five attempts. Manual retry starts a fresh budget. |
| Expired or changed account | Keep local entries. Sign in with the original account. No cached identity can write server records. |
| Stale workout, measurement or check-in | Retain the local packet for review. Inspect the confirmed version where available or check online history. Export before choosing Keep server version. Reapply a reviewed correction from the latest confirmed record. No automatic same-record merge. |
| Different source or archived movement | Resolve saved schedules against their original owner, assignment, day and immutable version. Reconstruct templates and repeat sources. Reject unavailable sources or new archived movement references. Already pinned prescription snapshots remain usable. |
| Invalid data or unknown local format | Preserve the entry and stop unsafe writes. Check input, close outdated tabs, check space or update the application. Never reset the database as automatic recovery. |
| Logout and removal | Warn before logout with pending work. Remove replaceable data while preserving unsynced entries. Export private JSON if necessary. See [device safety](SECURITY.md#offline-trust). |

The server locks the owner, verifies command fingerprints and atomically stores receipts with mutations. A receipt replay returns success without repeating the write. Separate revision and event uniqueness protections remain active. A submitted creation's local entity ID is a correlation ID for measurements. The canonical body row gets its server ID on refresh. New commands with distinct IDs represent distinct user submissions. No fingerprint deduplication of intentionally repeated same-day readings.

## Future eligibility boundary

Workout events retain distinct event ID, command, session and revision. Order processing per session by revision. Deduplicate by event ID and reconcile corrections and deletion against the previously accepted revision. Server receipt and event creation times remain separate from client-reported starts and derived activity times. A proposed future settlement should hold late arrivals for a configurable review window and never accept client timestamps alone as deadline proof. No rewards, inventory, currency, streaks or contribution writes are implemented.

Proposed only, count at most one qualifying day in the applicable local week after independent server validation. Decide thresholds for partial activity and active recovery separately. Preserve planned rest. Classify a missed scheduled day only after its window and any late-review period close. Illness, injury and significant fatigue must allow free recovery regardless of items. Optional check-ins do not prove attendance. Eligibility, exceptions and late credit require explicit decisions.

## Integration audit

| Area | Local evidence and open gates |
| --- | --- |
| Auth and profile | OTP fixture, onboarding, profile revisions, units, commitment changes, route guards and logout. Real sessions still required. |
| Library and planning | Search, custom lifecycle, favorites, demonstrations, plan and template versioning, substitutions and schedules. Catalog quality and rights review remain open. |
| Execution and history | Draft recovery, clocks, actual sets, completion, correction, deletion and event replay. Hosted race testing remains open. |
| Progress | Existing aggregation, strength records, targets, private measurements and corrected history. No provisional values feed confirmed charts. |
| Recovery and offline | Owner isolation, daily uniqueness, edits, deletion, reconnect and offline navigation. Active edits stay local. |
| Deployment | Local worker and build tests only. Physical installation, assistive technology, real storage pressure, production load, monitoring and hosted recovery remain unverified. |

## File inventory

- Added src/features/sync/{model.ts,queue.ts,provider.tsx,recovery.tsx,logout.tsx}, src/app/device/page.tsx and src/app/api/device/route.ts.
- Updated src/app/[[...section]]/page.tsx, src/components/pwa.tsx, src/lib/supabase.ts, src/features/workouts/{logger.tsx,storage.ts,model.ts,exercise.tsx}, src/features/training/{parts.tsx,picker.tsx}, src/features/exercises/{media.tsx,model.ts}, src/features/progress/dashboard.tsx, next.config.ts and public/sw.js.
- Added [migration 007](../supabase/migrations/20261228000700_device_sync.sql) and [rollback](../supabase/rollback/20261228000700_device_sync.sql). See [database notes](DATABASE_SCHEMA.md#phase-1f-physical-slice) for recovery_entries, sync_receipts, RLS and timing columns.
- Added tests/sync.test.mjs and tests/browser/device.spec.ts. Updated tests/db.mjs, tests/auth-fixture.mjs and browser shell and library specs.
- Updated AGENTS.md, README.md and docs/{PROJECT_CONTEXT,MASTER_CHECKLIST,DECISIONS,DEVELOPMENT,ARCHITECTURE,API_SPECIFICATION,DATABASE_SCHEMA,SECURITY,PRODUCT_REQUIREMENTS,IMPLEMENTATION_ROADMAP,UI_UX_SPECIFICATION,TESTING}.md. Added this report, verbatim owner scope and browser previews.

## Local verification

[Mobile recovery check-in](previews/1f/device-recovery.png) · [Pending sync queue](previews/1f/device-queue.png). These images show synthetic test accounts in Edge with a 390 × 844 viewport.

The journey signs in through the OTP double, completes onboarding, chooses three training days, builds and activates a plan, saves a reusable workout and opts into offline access. It starts both a template and a scheduled session offline, discards the test drafts, starts the scheduled session online, completes cardio and disconnects for assisted work. It closes the tab, reopens offline, finishes the recovered session, starts and finishes freestyle, logs weight and recovery, reloads with four pending commands and drops the first successful response. Retry uses the same command ID. Two sessions appear. After a correction, a separate browser context checks the 14 kg record, 112 kg·reps volume, 71.3 kg reading and private check-in. A different account cannot reopen that offline profile.

Failure exercises cover an interrupted IndexedDB transaction, migration with a retained draft-store entry, a simulated quota exception, missing cookies, cancelled logout with pending work, reauthentication and same-day edit/deletion. Two independent browser contexts generate a stale daily write. A waiting service worker leaves the pending operation intact. Both versions are inspected before the confirmed copy is retained. The local fixture serializes database work. This exercises stale revisions without proving behavior under hosted parallel load.

The expanded repeat-workout test exposed an ambiguous SQL column when rebuilding completed sets. Qualifying both fields with their row alias resolved it. The migration test also verifies one completion event per session after retry, source tampering rejection, invalid ratings, archived catalog checks, stale workout and measurement changes, deleted-row replay, recovery isolation, access denial and rollback. Before media failure testing the cached illustration is explicitly evicted so the test reaches the network error path.

Browser checks include axe on selected screens, narrow and wide layouts, keyboard dismissal and reduced motion. These do not certify all assistive technologies. A closed tab in an existing browser context simulates reopening. Actual OS termination, forced eviction, a fully installed update cycle across app versions and mobile installation still need hardware validation.

## Readiness and follow-up

The local core fitness journey is ready for owner review. Keep real enrollment closed until hosted authentication, RLS, recovery, reconnect races, backup/restore and installation checks have been completed. The current catalog contains 54 validated entries, four animated and two static-only demonstrations. Expansion, accurate animations, licensing, qualified content review, minimum enrollment age, progress photo approval, private Storage tests, production load tests, attendance qualification and recovery policy remain open.

The existing confirmed-event boundary is suitable for reviewing the next phase. Phase 2A has not started. Before implementing any settlement, review late synchronization, revision reversals, identity and eligibility decisions. No offline command grants game value.

The initial library tests sometimes matched hidden navigation content. The tests now select the accessible status and figure. The device journey also selects the weekday in the browser timezone used during onboarding. This fixes scheduling near the local and UTC date boundary. The test with a different account verifies isolation through the UI. Hosted sessions, independent database connection races and physical devices remain separate owner gates.

## Final results

- npm run validate passed formatting, zero-warning lint, strict TypeScript, catalog validation, 17 Node and embedded database tests and the Next.js production build. After test-only changes, formatting, lint and type checks passed again.
- PLAYWRIGHT_CHANNEL=msedge npm run test:e2e passed 13 of 13 in 1.3 minutes on the final run. The separate full Node rerun took 17.06 seconds. All three source copies matched the attachments byte for byte. All 374 local documentation links resolved.
- Observed on 2026-12-28. Implementation began at 16:47:56 UTC. The validated build was written at 17:08:28 UTC, 20 minutes 32 seconds later. Browser verification continued before the interruption. The resumed review was observed from 20:21:04 UTC through 20:24:32 UTC. The interruption is excluded from active effort. Exact continuous hands-on time was not tracked.
