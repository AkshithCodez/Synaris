# SYNARIS — Phase 1C Approval and Phase 1D Implementation

I approve Phase 1C based on the reported implementation and local validation.

Proceed with Phase 1D — Live Workout Tracking.

Preserve all previously implemented functionality and original project requirements.

Hosted Supabase integration remains pending and owner-managed.

Exercise catalog expansion, animation coverage and qualified fitness review remain outstanding requirements.

## 1. Core workout execution

Implement a complete live workout execution system.

Support:

- Starting a scheduled workout.
- Starting a freestyle workout.
- Starting from a reusable workout template.
- Repeating a previous workout.
- Pausing a workout.
- Resuming a workout.
- Completing a workout.
- Discarding an unfinished workout with confirmation.
- Recovering an interrupted workout.
- Recording workout notes.
- Recording exercise-specific notes.
- Tracking active workout duration.
- Tracking total elapsed session duration.

Users must be able to train even when they do not have an active training plan.

Do not require a scheduled workout for all fitness tracking functionality.

## 2. Workout session architecture

Reuse the existing training_versions and training_assignments architecture.

Create immutable session snapshots containing the relevant:

- Training plan version.
- Workout template version.
- Scheduled occurrence.
- Exercise identifiers.
- Exercise tracking schemas.
- Exercise prescriptions.
- Exercise order.
- Exercise groups.
- User timezone.
- Relevant commitment snapshot.

Editing a training plan after a workout begins must not modify the active session or completed historical records.

Distinguish prescribed exercise targets from actual recorded performance.

Do not overwrite the original prescription when users perform different weights, repetitions or exercises.

## 3. Live exercise logging

Support:

- Adding sets.
- Removing sets.
- Editing sets.
- Completing sets.
- Undoing set completion.
- Skipping exercises.
- Reordering remaining exercises.
- Adding exercises during a workout.
- Replacing exercises.
- Recording optional notes.
- Recording unilateral performance.
- Recording warm-up sets.
- Recording working sets.
- Recording drop sets.
- Recording supersets.
- Recording circuits.
- Recording timed rounds.
- Recording cooldown activities.

Support optional RPE and repetitions in reserve.

Use appropriate validation without preventing legitimate variations in training performance.

## 4. Tracking-schema-specific interfaces

Reuse the exercise library tracking schemas.

Resistance exercises:

- Weight.
- Repetitions.
- Set classification.
- Optional RPE.
- Optional RIR.
- Rest duration.

Bodyweight exercises:

- Repetitions.
- Optional added weight.
- Optional assistance weight.

Timed exercises:

- Duration.
- Rounds.
- Rest duration.

Cardio exercises:

- Duration.
- Distance.
- Speed.
- Incline.
- Resistance level.
- Pace.
- Optional heart rate.
- Optional intensity information.

Display only relevant fields for the selected exercise.

Distinguish assistance weight from resistance weight.

Do not calculate misleading training volume for assisted exercises, bodyweight exercises or cardio activities.

Use canonical storage units and respect the user's measurement preferences.

## 5. Previous performance

For each exercise, display relevant previous performance where available.

Support:

- Previous workout date.
- Previous set weights.
- Previous repetitions.
- Previous duration.
- Previous assistance weight.
- Previous exercise notes.
- Relevant personal records.

Allow users to copy previous performance into the current workout as editable suggestions.

Do not automatically mark copied sets as completed.

Previous performance must be based on actual recorded workouts rather than fabricated statistics.

## 6. Rest timer

Implement a reusable rest timer.

Support:

- Automatic start after completing a set.
- Manual start.
- Pause and resume.
- Skip.
- Reset.
- Add or subtract rest time.
- Configurable default duration.
- Exercise-specific rest prescriptions.
- Optional sound and vibration where supported.

Use timestamp-based timing rather than relying exclusively on JavaScript interval counters.

Timers must remain accurate when the application is backgrounded and reopened.

Do not claim reliable background notifications on platforms where browser limitations prevent them.

## 7. Exercise substitutions

Allow users to replace an exercise during an active workout.

Reuse the existing exercise alternatives system.

Consider:

- Equipment availability.
- Primary muscle targeting.
- Movement pattern.
- Experience.
- Declared exercise restrictions.

Preserve the original prescribed exercise and the actual performed replacement.

Do not modify the reusable workout template unless the user explicitly chooses to edit it separately.

## 8. Personal record detection

Implement appropriate personal record detection for supported tracking types.

Potential records include:

- Highest resistance weight.
- Highest repetitions at a comparable weight.
- Highest estimated one-repetition maximum where appropriate.
- Highest comparable set volume.
- Longest timed exercise.
- Longest cardio distance.
- Fastest comparable pace.
- Reduced assistance at comparable repetitions.

Do not treat warm-up sets as competitive records by default.

Use exercise-specific comparison rules.

Clearly distinguish estimated one-repetition maximum from an actually performed one-repetition maximum.

Do not encourage unsafe maximum-effort attempts.

Personal record detection must be deterministic, testable and resistant to duplicate processing.

## 9. Workout completion and summary

When completing a workout, display:

- Workout name.
- Workout date.
- Total duration.
- Active duration where available.
- Exercises performed.
- Completed sets.
- Skipped exercises.
- Total repetitions where meaningful.
- Resistance training volume where meaningful.
- Cardio duration.
- Cardio distance.
- Personal records.
- Muscle groups trained.
- Workout notes.
- Planned versus actual performance.

Do not combine incompatible exercise metrics into misleading totals.

Allow users to review their records before finalizing the session.

Do not fabricate calories burned or medically validated muscle fatigue scores.

## 10. Workout history

Implement:

- Chronological workout history.
- Calendar-based navigation.
- Workout detail views.
- Filtering by workout type.
- Filtering by exercise.
- Filtering by date.
- Previous workout summaries.
- Repeating a historical workout.
- Correcting erroneous workout records.
- Deleting workouts with confirmation.

Historical corrections must use an explicit revision or audit strategy.

Design future reward reconciliation so corrected or deleted workouts cannot be used to repeatedly farm rewards.

Do not implement RPG reward reconciliation itself in this phase.

## 11. Attendance and commitment eligibility

Record the information necessary to determine future attendance eligibility.

Distinguish:

- Scheduled workouts.
- Unscheduled workouts.
- Completed workouts.
- Partially completed workouts.
- Discarded workouts.
- Planned rest days.
- Active recovery activities.
- Missed scheduled workouts.

A user must not receive multiple future attendance credits merely by completing several workouts on the same qualifying day.

Do not equate starting a workout with completing it.

Document proposed completion and attendance eligibility rules.

Do not silently finalize unresolved recovery qualification rules.

Do not implement Proxy Tokens, streak protection or challenge settlement yet.

## 12. Future game event architecture

Implement or prepare a reliable server-authoritative workout completion event contract.

Each event should support:

- Stable event identifier.
- User identifier.
- Workout session identifier.
- Event type.
- Event schema version.
- Completion timestamp.
- Relevant local workout date.
- Schedule occurrence reference where applicable.
- Session revision reference.
- Idempotency key.
- Relevant eligibility information.

Design this architecture for future consumers including:

- XP progression.
- Quests.
- Achievements.
- Personal challenges.
- Duo challenges.
- Trio challenges.
- Squad challenges.
- Guild raids.
- Contribution calculations.
- Loot eligibility.
- Weekly goal settlement.

A workout completion event must not be duplicated when a client retries a request.

Use transactional event persistence or an appropriate outbox strategy where justified.

Do not award XP, loot, coins, boss damage or RPG rewards in Phase 1D.

## 13. Session persistence and offline readiness

The workout logger must be designed for unreliable gym connectivity.

Implement durable local persistence for active workout drafts, preferably using IndexedDB.

Support recovery after:

- Page refresh.
- Browser closure.
- Accidental navigation.
- Temporary connectivity loss.
- Application restart.

Preserve:

- Session identifiers.
- Exercise snapshots.
- Recorded sets.
- Exercise order.
- Session timestamps.
- Rest timer state.
- Pending changes.
- Synchronization status.

Use stable client-generated identifiers where appropriate.

Ensure repeated submissions cannot create duplicate workouts or sets.

Clearly indicate whether a workout is saved locally, pending synchronization or confirmed by the server.

The complete offline synchronization and conflict resolution system remains Phase 1F.

However, do not build Phase 1D in a way that requires substantial architectural replacement during Phase 1F.

Do not claim complete offline functionality unless it has actually been implemented and tested.

## 14. Mobile-first workout UI

The live workout interface must prioritize gym usability.

Requirements:

- Large touch targets.
- Minimal taps for set logging.
- Numeric input keyboards where appropriate.
- Clear previous-performance values.
- Fast set completion.
- Visible workout progress.
- Accessible rest timer.
- Easy exercise navigation.
- Quick exercise replacement.
- Expandable exercise instructions.
- Available demonstration previews.
- Clear distinction between planned and completed sets.
- Unsaved-workout protection.
- Visible synchronization status.
- Responsive desktop support.

Avoid unnecessary animations or decorative effects that interfere with workout logging.

Maintain the established Synaris visual identity.

## 15. Database and security

Introduce only the database relations required for Phase 1D.

Potential entities include:

- Workout sessions.
- Session exercise snapshots.
- Recorded sets.
- Recorded cardio activities.
- Session revisions.
- Personal records.
- Workout completion events.

Evaluate whether normalized relations or validated structured snapshots are most appropriate for each entity.

Implement:

- Owner-isolated RLS.
- Server-side validation.
- Transactional session completion.
- Foreign keys.
- Database constraints.
- Appropriate indexes.
- Idempotent writes.
- Concurrent edit protection.
- Historical reference preservation.
- Restricted event creation.
- Appropriate privacy controls.

Users must not be able to submit workout records on behalf of another user.

Do not trust client-supplied reward eligibility or personal record claims.

Continue designing for approximately 1,000 registered users.

## 16. Testing requirements

Test:

- Starting scheduled workouts.
- Starting freestyle workouts.
- Repeating historical workouts.
- Session snapshot immutability.
- Set creation and editing.
- Set completion and undo.
- Exercise substitution.
- Exercise addition and removal.
- Supersets and circuits.
- Warm-up and working set classification.
- Tracking-schema-specific validation.
- Assistance weight semantics.
- Previous-performance retrieval.
- Personal record detection.
- Rest timer accuracy.
- Background timer recovery.
- Workout pause and resume.
- Interrupted workout recovery.
- Local draft persistence.
- Duplicate submission prevention.
- Workout completion idempotency.
- Workout history.
- Historical corrections.
- Workout deletion.
- Timezone handling.
- User ownership isolation.
- Concurrent updates.
- Completion event integrity.
- Mobile usability.
- Accessibility.
- Database migration and rollback.
- Existing onboarding, exercise library and schedule builder regressions.

Run production build, TypeScript checks, linting and all relevant automated tests.

## 17. Completion report

After completing Phase 1D, report:

- Implemented functionality.
- Supported exercise tracking types.
- Workout session architecture.
- Database migrations.
- RLS policies.
- Local persistence strategy.
- Offline functionality actually implemented.
- Personal record detection rules.
- Workout completion event architecture.
- Historical correction strategy.
- UI screenshots.
- Test results.
- Actual observed execution time.
- Files created and modified.
- Outstanding limitations.
- Updated master checklist.
- Readiness assessment for Phase 1E.

Preserve all original requirements.

Stop after Phase 1D.

Do not begin Phase 1E, Phase 1F or RPG implementation without further authorization.
