# SYNARIS — Phase 1B Approval and Phase 1C Implementation

I approve the Phase 1B exercise library architecture and locally validated functionality.

However, the current 54-exercise catalog and four animated demonstrations represent starter content, not completion of the comprehensive exercise library requirement.

Keep exercise catalog expansion, qualified fitness review and demonstration coverage open in the master checklist.

Do not block Phase 1C on catalog expansion.

Hosted Supabase integration remains pending and owner-managed.

Proceed with Phase 1C only.

## 1. Workout schedule builder objectives

Implement a comprehensive, flexible workout schedule builder that allows users to create personalized training routines.

Users must not be restricted to predefined workout splits.

The schedule architecture must support future workout logging, progress analytics, attendance tracking, RPG progression, challenge contributions and AI-generated routines.

## 2. Predefined workout splits

Provide reusable starter templates for:

- Full Body.
- Upper/Lower.
- Push/Pull/Legs.
- Push/Pull/Legs combined with Upper/Lower.
- Bro Split.
- Arnold Split.
- Strength-focused routines.
- Hypertrophy-focused routines.
- Cardio-focused routines.
- General fitness routines.
- Custom routines.

Templates should be editable after selection.

Do not impose a specific training split based solely on weekly commitment.

Provide appropriate guidance based on experience, available equipment and declared restrictions.

## 3. Custom workout categories

Allow users to create their own workout categories and names.

Examples:

- Upper A.
- Upper B.
- Lower A.
- Lower B.
- Chest and Triceps.
- Back and Biceps.
- Shoulders and Arms.
- Leg Day.
- Cardio.
- Core.
- Mobility.
- Recovery.

Support arbitrary custom names rather than hardcoding only these categories.

## 4. Weekly schedule builder

Implement:

- Seven-day weekly calendar.
- Assign workouts to specific weekdays.
- Planned rest days.
- Active recovery days.
- Exercise selection from the existing exercise library.
- Private custom exercise selection.
- Exercise ordering.
- Drag-and-drop reordering with accessible alternatives.
- Workout duplication.
- Day duplication.
- Schedule duplication.
- Schedule editing.
- Schedule archiving.
- Schedule history.
- Active training plan selection.
- Estimated workout duration.
- Weekly commitment validation.
- Weekly muscle group overview.

Users should be able to create multiple training plans but initially have only one active weekly plan.

Do not allow a seven-day commitment to imply seven days of intense training.

## 5. Exercise prescription

Each scheduled exercise should support appropriate prescription fields based on its tracking schema.

For resistance exercises:

- Number of sets.
- Fixed repetition target.
- Repetition range.
- Optional target weight.
- Rest duration.
- Warm-up sets.
- Working sets.
- Optional RPE or repetitions in reserve.
- Exercise notes.

For cardio exercises:

- Duration.
- Distance.
- Speed.
- Incline.
- Resistance level.
- Pace.
- Optional intensity targets.

For bodyweight exercises:

- Sets.
- Repetitions.
- Optional added weight.
- Optional assistance weight.

For timed exercises:

- Number of rounds or sets.
- Duration.
- Rest duration.

Support appropriate combinations without displaying irrelevant fields.

Preserve metric and imperial preferences while using consistent canonical storage units.

## 6. Advanced workout structures

Design support for:

- Supersets.
- Drop sets.
- Circuits.
- Warm-up blocks.
- Cooldown blocks.
- Exercise groups.
- Unilateral exercises.
- Optional exercises.

These structures should be represented clearly in the schedule builder.

Actual workout execution and logging remain Phase 1D responsibilities.

## 7. Exercise selection experience

Reuse the existing exercise library.

Allow users to:

- Search exercises.
- Filter by muscle group.
- Filter by equipment.
- Filter by difficulty.
- Browse favorites.
- Browse recently viewed exercises.
- Select custom exercises.
- Preview exercise instructions.
- View available demonstrations.
- View primary and secondary muscles.
- Select exercise alternatives.
- Add multiple exercises efficiently.

Avoid navigating away from the schedule builder in a way that loses unsaved changes.

Respect declared exercise restrictions and equipment availability.

## 8. Workout template architecture

Distinguish between:

- Reusable workout templates.
- Weekly training plans.
- Scheduled workout occurrences.
- Actual completed workout sessions.

Do not treat these as a single mutable entity.

Allow reusable workout templates to appear on multiple days or in multiple training plans.

Implement versioning or appropriate snapshots so future edits cannot modify historical workout records.

Archiving an exercise or template must not invalidate historical references.

## 9. Weekly commitment integration

Integrate with the existing weekly_commitments system.

Validate the relationship between scheduled training days and the user's weekly commitment.

Provide clear feedback when they do not match.

Do not silently change a user's weekly commitment when editing their training plan.

Preserve future-effective commitment changes.

Distinguish:

- Weekly workout commitment.
- Planned training days.
- Actual completed workout days.
- Planned rest days.
- Active recovery days.
- Missed workout days.

These distinctions will be required by future RPG and challenge mechanics.

Define and document how qualifying recovery activities interact with weekly commitments without introducing game rewards in this phase.

## 10. Schedule flexibility

Support:

- Moving a workout to another weekday.
- Swapping two scheduled workouts.
- Temporarily rescheduling a workout.
- Replacing exercises.
- Editing future workout prescriptions.
- Changing the active training plan.
- Previewing upcoming schedule changes.

Preserve historical schedule information.

Use explicit effective dates and consistent timezone handling.

Future challenge commitment snapshots must remain unaffected by retroactive schedule manipulation.

Do not implement Proxy Tokens or Time Warp items yet.

## 11. Schedule analytics preview

Provide useful planning information such as:

- Total planned weekly workouts.
- Estimated weekly workout duration.
- Planned exercise count.
- Planned working sets.
- Muscle group coverage.
- Equipment requirements.
- Recovery days.

Distinguish planned training volume from actual completed training volume.

Do not present planned exercises as completed workouts.

Muscle coverage should be descriptive rather than presented as a medically validated recovery or muscle growth score.

## 12. UI and UX

Integrate the schedule builder into the Train section.

Implement:

- Training overview.
- Weekly schedule calendar.
- Training plan creation.
- Template selection.
- Workout editor.
- Exercise picker.
- Exercise prescription editor.
- Schedule preview.
- Saved training plans.
- Schedule history.
- Appropriate confirmation dialogs.

Preserve the established Synaris design system.

Prioritize mobile usability, efficient exercise selection and minimal interaction friction.

Provide unsaved-change protection.

Use accessible controls and keyboard alternatives for drag-and-drop interactions.

## 13. Database and security

Introduce only the database relations required for Phase 1C.

Use appropriate:

- Foreign keys.
- Unique constraints.
- Check constraints.
- Indexes.
- Versioning.
- Row Level Security.
- Transactional updates.
- Ownership validation.
- Server-side input validation.
- Concurrent edit protection.

Users must not be able to modify other users' private workout plans.

Global starter templates must not be editable by normal users.

Design for approximately 1,000 registered users.

Do not introduce unnecessary infrastructure.

## 14. Offline readiness

Design schedule data structures to support future IndexedDB caching and offline workout execution.

Ensure stable identifiers and version information are available.

Do not prematurely implement the complete offline synchronization system.

Document how the future workout logger will consume schedule snapshots while offline.

## 15. Testing requirements

Test:

- Training plan creation.
- Template selection and customization.
- Custom workout categories.
- Weekly schedule assignment.
- Exercise selection.
- Exercise reordering.
- Exercise prescription validation.
- Tracking-schema-specific fields.
- Superset and circuit structures.
- Schedule duplication.
- Schedule archiving.
- Active plan selection.
- Weekly commitment validation.
- Future-effective commitment changes.
- Schedule versioning.
- Historical reference preservation.
- Schedule rescheduling.
- Timezone handling.
- Concurrent edits.
- User ownership isolation.
- Unauthorized template modification.
- Unsaved-change protection.
- Mobile and desktop layouts.
- Accessibility.
- Database migrations and rollback.
- Existing onboarding and exercise library regressions.

Run production build, TypeScript checks, linting and all relevant automated tests.

## 16. Exercise library limitations

Preserve the existing 54-exercise starter catalog.

Keep the following outstanding requirements tracked:

- Comprehensive catalog expansion.
- Accurate animated demonstrations.
- Qualified fitness content review.
- Broader equipment and exercise variation coverage.
- Media optimization.
- Licensing verification.

Do not mark these outstanding content requirements as complete merely because the exercise library infrastructure works.

## 17. Completion report

After completing Phase 1C, report:

- Implemented functionality.
- Training plan and workout template architecture.
- Supported exercise prescription types.
- Number of predefined templates.
- Database migrations.
- RLS policies.
- Schedule versioning strategy.
- Weekly commitment integration.
- UI screenshots.
- Test results.
- Actual observed execution time.
- Outstanding limitations.
- Files created and modified.
- Updated master checklist.
- Readiness assessment for Phase 1D.

Preserve all original project requirements.

Do not begin Phase 1D until Phase 1C has been completed and reviewed.
