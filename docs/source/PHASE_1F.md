# SYNARIS — Phase 1E Approval and Phase 1F Implementation

I approve Phase 1E based on the reported implementation and local validation.

Proceed with Phase 1F — Offline Synchronization, Recovery Check-ins and Core Fitness Validation.

This is the final core fitness implementation milestone before Phase 2A — Solo RPG.

Preserve all previously implemented functionality and original project requirements.

Hosted Supabase integration remains owner-managed and pending.

Do not fabricate hosted verification or production readiness.

## 1. Phase objectives

Implement a reliable offline-capable fitness experience.

Users must be able to perform essential workout-tracking activities even when internet connectivity is unavailable.

Implement synchronization, conflict resolution, durable local persistence, recovery check-ins and comprehensive integration validation.

The architecture must support future server-authoritative RPG progression without allowing offline manipulation of competitive rewards.

## 2. Review existing implementation

Before introducing new infrastructure, inspect the existing:

- IndexedDB workout draft persistence.
- Pending workout completion recovery.
- Workout session lifecycle.
- Workout revision architecture.
- Workout completion events.
- Training plan snapshots.
- Exercise catalog.
- Fitness profile.
- Body measurement history.
- Personal targets.
- Progress analytics.
- PWA manifest.
- Service worker.
- Authentication and private cache policies.

Reuse existing functionality wherever possible.

Do not introduce a second incompatible offline storage system.

## 3. Offline application architecture

Implement a coherent offline data architecture using IndexedDB or the existing approved persistence layer.

Support:

- Versioned local database schemas.
- Stable client-generated identifiers.
- User-specific local data isolation.
- Cached server records.
- Pending local mutations.
- Synchronization metadata.
- Mutation dependencies.
- Retry information.
- Conflict information.
- Last successful synchronization timestamp.
- Local schema migration.
- Safe recovery from interrupted writes.

Keep local storage modular and maintainable.

Avoid storing unnecessary sensitive information.

Do not store authentication secrets or privileged server credentials in IndexedDB.

## 4. Offline workout initiation

Remove the current connectivity requirement for starting workouts where sufficient authorized cached data exists.

Support:

- Starting a cached scheduled workout offline.
- Starting a freestyle workout offline.
- Starting from a cached workout template.
- Repeating a previously cached workout.
- Creating stable local session identifiers.
- Capturing immutable exercise and prescription snapshots.
- Recording local start timestamps.
- Pausing and resuming offline.
- Completing workouts offline.
- Recovering interrupted offline sessions.

The user must previously have authenticated successfully on the device.

First-time authentication remains online-only.

Define an appropriate offline authorization policy.

If the session expires while offline, preserve existing drafts safely and require appropriate reauthentication before synchronization.

Do not allow cached authentication state to authorize server-side mutations.

## 5. Offline exercise library

Cache exercise metadata needed for workout execution.

Support:

- Previously loaded exercise definitions.
- Exercises included in the active training plan.
- Frequently used exercises.
- Favorites where appropriate.
- Private custom exercises.
- Tracking schemas.
- Exercise instructions.
- Muscle classifications.
- Relevant alternatives.
- Available demonstration assets.

Use bounded media caching.

Do not download the entire future exercise media catalog automatically.

Provide appropriate cache size limits and eviction policies.

Clearly distinguish unavailable media from loading errors.

Do not claim every exercise is available offline unless its required information is actually cached.

## 6. Offline training schedules

Support offline access to:

- Active training plan.
- Upcoming scheduled workouts.
- Cached reusable workout templates.
- Exercise prescriptions.
- Rest and recovery days.
- Weekly commitment information.

Preserve version identifiers and effective dates.

If offline schedule editing is implemented, use explicit version checks and synchronization conflict handling.

Otherwise, keep schedule editing online-only and clearly document the limitation.

Offline workouts must retain the schedule snapshot that was available when the session started.

Do not silently replace historical prescriptions with newer server versions.

## 7. Offline workout logging

Support essential workout functionality without connectivity:

- Set creation.
- Weight logging.
- Repetition logging.
- Duration logging.
- Cardio logging.
- Exercise substitution using cached exercises.
- Exercise addition and removal.
- Exercise reordering.
- Set completion.
- Notes.
- Rest timers.
- Session pause and resume.
- Workout completion.

Persist changes incrementally.

Do not rely exclusively on in-memory React state.

Avoid losing a completed set when the application is closed unexpectedly.

Use atomic local writes where appropriate.

## 8. Offline body measurements

Support local recording of:

- Body weight.
- Supported body measurements.
- Measurement dates.
- Optional notes.

Queue new records and supported corrections for synchronization.

Clearly distinguish pending measurements from confirmed server records.

Do not overwrite newer measurements silently.

Preserve canonical measurement units.

Private progress photograph functionality must remain disabled pending approval.

Do not implement offline photograph uploads prematurely.

## 9. Synchronization queue

Implement a durable synchronization queue.

Each mutation should include appropriate:

- Mutation identifier.
- User identifier.
- Entity identifier.
- Operation type.
- Schema version.
- Idempotency key.
- Base server revision.
- Local creation timestamp.
- Dependency information.
- Retry count.
- Synchronization state.
- Error classification.

Support synchronization when:

- Connectivity is restored.
- The application is reopened.
- The application returns to the foreground.
- The user manually requests synchronization.

Background Sync APIs may be used where supported, but must not be the only synchronization mechanism.

Do not claim guaranteed background synchronization across all browsers and mobile platforms.

## 10. Synchronization state machine

Implement clear synchronization states such as:

- Local draft.
- Pending synchronization.
- Synchronizing.
- Server confirmed.
- Retry scheduled.
- Authentication required.
- Conflict detected.
- Permanent failure.

Define valid state transitions.

Distinguish temporary network errors from validation errors and authorization failures.

Use bounded retries and exponential backoff where appropriate.

Prevent infinite retry loops.

Preserve unsynchronized user data when a retry fails.

Provide actionable error messages.

## 11. Idempotency and duplicate prevention

Ensure synchronization cannot create duplicate:

- Workout sessions.
- Workout revisions.
- Recorded sets.
- Workout completion events.
- Body measurements.
- Recovery check-ins.

Reuse stable identifiers and existing transactional completion mechanisms.

Test the case where the server successfully commits a mutation but the response is lost.

A repeated request must return the existing result or safely reconcile with it.

Do not generate a new completion event merely because a request was retried.

This is essential for future XP and reward integrity.

## 12. Cross-device synchronization

Support synchronization of confirmed server records across devices.

Examples:

- A workout recorded on a phone becomes available on a desktop after synchronization.
- A body measurement recorded on one device appears on another.
- Historical corrections are reflected across devices.
- Deleted records do not reappear from stale caches.

Do not require unnecessary global Realtime subscriptions.

Use appropriately scoped queries, invalidation or Realtime subscriptions.

Clearly distinguish confirmed cross-device records from unfinished drafts stored on a single device.

If active workout draft transfer between devices is not implemented, report that limitation explicitly.

## 13. Conflict resolution

Implement a deterministic conflict resolution strategy.

Consider:

- Concurrent workout edits.
- Stale workout revisions.
- Concurrent body measurement corrections.
- Deleted records.
- Archived exercises.
- Updated workout plans.
- Changed exercise prescriptions.
- Duplicate workout submissions.
- Account changes.
- Expired authentication.
- Unsupported local schema versions.

Do not use unconditional last-write-wins for sensitive workout history.

Automatically merge only changes that are demonstrably independent and safe.

For conflicting changes to the same record, preserve the local version and provide a clear resolution interface.

Possible options include:

- Keep the confirmed server version.
- Apply a reviewed local correction.
- Compare both versions.
- Recover unsynchronized data without duplicating reward eligibility.

Document the conflict policy for each supported entity.

## 14. Offline analytics behavior

Provide appropriate access to cached progress information.

Clearly display:

- Last successful refresh.
- Cached data status.
- Pending workouts.
- Pending measurements.
- Synchronization errors.

Do not silently present stale analytics as current.

If provisional local analytics are calculated, distinguish them clearly from server-confirmed statistics.

Do not include pending records twice when synchronization completes.

Ensure workout corrections and deletions invalidate affected analytics.

Reuse the existing Phase 1E calculation engine.

## 15. Recovery check-ins

Implement the recovery check-in system preserved in the original requirements.

Support optional user-reported information such as:

- Sleep duration.
- Sleep quality.
- Energy level.
- Muscle soreness.
- General fatigue.
- Stress level.
- Readiness to train.
- Optional notes.

Support:

- Daily check-ins.
- Historical check-ins.
- Editing and deletion.
- Offline recording.
- Synchronization.
- Private storage.
- Historical trends where appropriate.

Do not diagnose medical conditions.

Do not claim to measure physiological recovery from subjective check-ins alone.

Do not introduce a medically validated readiness score without appropriate evidence.

Provide general, non-diagnostic guidance where appropriate.

Users must not be pressured to train when they report illness, injury or significant fatigue.

## 16. Recovery and attendance decisions

Preserve the distinction between:

- Planned rest.
- Active recovery.
- Actual workout activity.
- Qualifying attendance.
- Missed scheduled workouts.
- Illness or injury-related recovery.

Attendance eligibility and recovery qualification remain unresolved product decisions.

Document proposed rules and their implications for future RPG mechanics.

Do not silently finalize these rules.

Medically necessary recovery must not depend on obtaining or consuming a rare virtual item.

Do not implement Proxy Tokens, streak protection, competitive attendance settlement or RPG rewards in this phase.

## 17. Offline security and privacy

Implement appropriate protections for locally stored private fitness data.

Address:

- User-specific IndexedDB namespaces or equivalent isolation.
- Account switching.
- Logout.
- Shared devices.
- Expired authentication.
- Stale private caches.
- Service worker cache isolation.
- Local database migrations.
- Pending unsynchronized records.

Before logout or clearing local data, warn the user if unsynchronized records exist.

Provide an appropriate recovery or synchronization option.

Do not allow another account to access the previous account's cached data.

Do not silently delete unsynchronized workouts during logout.

Define safe behavior for explicit account removal from a device.

Do not claim browser storage provides guaranteed encryption or protection against a compromised device.

## 18. Storage reliability

Browser storage may be cleared or evicted.

Implement reasonable safeguards:

- Request persistent storage where supported.
- Monitor available storage where supported.
- Bound exercise media caches.
- Prioritize unsynchronized workout records over replaceable media.
- Handle storage quota failures.
- Handle corrupted or incompatible local records.
- Provide clear warnings when local persistence fails.

Consider a user-controlled export or recovery mechanism for unsynchronized records if justified.

Do not promise permanent local storage.

Server synchronization remains the preferred method of protecting completed workout history.

## 19. Future RPG integration boundaries

Maintain a server-authoritative boundary for all future competitive and economic systems.

Offline clients may record legitimate fitness activities.

Offline clients must not independently grant:

- XP.
- Gold Coins.
- Ascension Crystals.
- Loot chests.
- Inventory items.
- Proxy Tokens.
- Challenge contributions.
- Boss damage.
- Achievements.
- Leaderboard positions.
- Trade settlements.
- Marketplace transactions.

Future rewards must originate from validated server-side processing.

Ensure the existing workout_events architecture supports:

- Idempotent processing.
- Late synchronization.
- Historical revisions.
- Event ordering.
- Server-confirmed completion.
- Future reward reconciliation.

Record client timestamps separately from server timestamps.

Do not assume client-recorded workout timestamps are trustworthy for competitive deadlines.

Document how future challenge settlement should handle late-synchronized workouts.

Do not implement the reward engine yet.

## 20. PWA improvements

Review and improve the existing PWA implementation.

Support:

- Installable application behavior.
- Offline application shell.
- Cached essential routes and assets.
- Appropriate service worker update handling.
- Safe cache versioning.
- Offline fallback screens.
- Recovery after application updates.
- Mobile browser compatibility.

Do not allow service worker updates to discard active workouts or pending synchronization queues.

Avoid caching authenticated API responses in shared caches.

Test the available browser environments.

Physical Android and iOS installation testing remains outstanding until actual devices are available.

## 21. Synchronization UI

Implement reusable synchronization status components.

Include:

- Online or offline status.
- Local draft status.
- Pending record count.
- Synchronizing indicator.
- Last successful synchronization.
- Confirmed record status.
- Retry controls.
- Authentication-required state.
- Conflict resolution interface.
- Storage failure warnings.

Integrate these indicators into relevant areas:

- Home.
- Train.
- Live workout logger.
- Workout history.
- Progress.
- Body measurement logging.
- Recovery check-ins.
- Profile or settings.

Avoid intrusive notifications during active workouts.

Prioritize clarity and minimal interaction friction.

## 22. Database architecture

Introduce only the database relations required for Phase 1F.

Potential additions may include:

- Recovery check-ins.
- Mutation receipts.
- Synchronization metadata where server-side persistence is necessary.

Reuse existing workout_sessions, workout_revisions, workout_events, body_logs and training plan relations.

Do not duplicate fitness records into a separate synchronization database.

Use:

- Appropriate indexes.
- Unique constraints.
- Owner-isolated RLS.
- Transactional writes.
- Idempotent operations.
- Server-side validation.
- Revision checks.
- Secure deletion behavior.

Continue designing for approximately 1,000 registered users.

Do not introduce unnecessary microservices or infrastructure.

## 23. Core fitness integration audit

Perform a comprehensive audit of all completed phases.

Verify integration between:

- Authentication.
- Onboarding.
- Fitness profiles.
- Weekly commitments.
- Exercise library.
- Custom exercises.
- Workout schedules.
- Workout templates.
- Live workout execution.
- Workout history.
- Personal records.
- Body measurements.
- Progress analytics.
- Personal fitness targets.
- Recovery check-ins.
- Offline persistence.
- Synchronization.

Identify and fix genuine integration defects within the authorized scope.

Do not introduce unrelated future-phase functionality.

## 24. End-to-end fitness journey

Test a complete realistic user journey:

1. Register or authenticate using the test environment.
2. Complete onboarding.
3. Select a weekly workout commitment.
4. Create a personalized training plan.
5. Select exercises.
6. Start a scheduled workout.
7. Record working sets.
8. Lose internet connectivity.
9. Continue recording exercises.
10. Close and reopen the application.
11. Recover the workout.
12. Complete the workout offline.
13. Record body weight.
14. Complete a recovery check-in.
15. Restore connectivity.
16. Synchronize all pending records.
17. Verify no duplicate sessions or completion events.
18. View updated workout history.
19. View updated progress analytics.
20. Correct a historical workout.
21. Verify corrected analytics and personal records.
22. Confirm private data remains isolated from another account.

Test both scheduled and freestyle workout scenarios.

## 25. Failure and concurrency testing

Test:

- Starting workouts entirely offline.
- Missing cached exercise definitions.
- Interrupted local writes.
- Browser refresh.
- Browser closure.
- Application restart.
- Temporary connectivity loss.
- Repeated connectivity changes.
- Server timeout.
- Lost successful server response.
- Duplicate synchronization requests.
- Multiple pending mutations.
- Mutation dependency ordering.
- Authentication expiration.
- Account switching.
- Concurrent workout corrections.
- Conflicting measurements.
- Stale schedule versions.
- Deleted server records.
- Archived exercise references.
- Local storage quota errors.
- Local schema upgrades.
- Service worker updates.
- Pending workout recovery.
- Cross-device confirmed record visibility.
- Recovery check-in isolation.
- Analytics invalidation.
- Completion event integrity.

Clearly distinguish simulated concurrency tests from real hosted concurrent database testing.

## 26. Security and accessibility validation

Perform relevant:

- RLS ownership tests.
- Unauthorized mutation tests.
- Private cache isolation tests.
- Account switching tests.
- Duplicate event tests.
- Server-side validation tests.
- Automated accessibility scans.
- Mobile layout tests.
- Keyboard navigation tests.
- Reduced-motion tests.
- Error state tests.

Run production build, TypeScript checks, linting, formatting and all relevant automated tests.

Do not represent automated accessibility checks as complete manual accessibility certification.

## 27. Hosted Supabase integration readiness

Keep hosted setup owner-managed.

Update the development guide to cover:

- All current database migrations.
- Exercise catalog seeding.
- Hosted authentication.
- Email OTP configuration.
- Redirect URLs.
- RLS verification.
- Private storage configuration.
- Synchronization verification.
- Multiple real test accounts.
- Production-like concurrency checks.

Do not provision paid resources without approval.

Do not fabricate successful hosted verification.

Report the exact manual steps still required.

## 28. Outstanding content requirements

Keep the following open in the master checklist:

- Comprehensive exercise catalog expansion.
- Accurate exercise animations.
- Qualified fitness content review.
- Exercise media licensing.
- Physical-device testing.
- Hosted Supabase integration.
- Hosted storage verification.
- Production load testing.
- Minimum enrollment age.
- Attendance eligibility.
- Recovery qualification.
- Progress photograph approval.

Do not mark the comprehensive exercise content requirement as complete merely because its infrastructure is implemented.

## 29. Phase 1 completion report

After completing Phase 1F, provide:

- Implemented offline capabilities.
- Features that still require connectivity.
- Synchronization architecture.
- Conflict resolution strategy.
- Cross-device synchronization behavior.
- Local storage architecture.
- Recovery check-in implementation.
- Database migrations.
- RLS policies.
- Idempotency guarantees.
- PWA improvements.
- Core fitness integration audit.
- End-to-end test results.
- Security test results.
- UI screenshots.
- Actual observed execution time.
- Files created and modified.
- Outstanding limitations.
- Updated master checklist.
- Complete Phase 1 readiness assessment.
- Readiness assessment for Phase 2A.

Preserve both original master prompts and all long-term requirements.

Stop after Phase 1F.

Do not begin Phase 2A, RPG mechanics, multiplayer challenges, trading, nutrition or AI implementation without further authorization.
