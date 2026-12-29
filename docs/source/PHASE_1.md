# SYNARIS — Phase 0B Approval and Phase 1 Implementation

I approve the Phase 0B foundation based on the reported implementation and local validation results.

The revised production architecture targeting approximately 1,000 registered users is also approved.

All previously discussed features and long-term requirements must remain preserved.

## 1. Development approach

We have completed sufficient initial planning.

Do not spend additional development sessions repeatedly revising theoretical timelines or generating redundant documentation.

We will now prioritize functional implementation.

Track actual development effort and use completed milestones to refine future estimates.

Maintain the existing documentation, AGENTS.md, decision register and master checklist throughout development.

## 2. Complete live Supabase integration

Before enrolling real users, complete or guide me through:

- Creating or connecting the Supabase project.
- Configuring environment variables.
- Linking the Supabase CLI.
- Applying the existing profile migration.
- Verifying hosted database connectivity.
- Verifying actual authentication.
- Verifying email OTP delivery.
- Verifying protected routes.
- Verifying hosted RLS policies with separate test users.
- Verifying logout and session handling.
- Configuring appropriate authentication redirect URLs.

Provide step-by-step instructions for any action requiring my credentials, approval or interaction.

Do not fabricate successful cloud integration.

Do not expose credentials in source code, logs or documentation.

Use local or free-tier infrastructure during development where appropriate. Do not provision paid services without my explicit approval.

## 3. Phase 1 subdivision

Divide Phase 1 into the following implementation milestones.

### Phase 1A — Onboarding and fitness profiles

Implement:

- Multi-step onboarding.
- Username and display name.
- Age.
- Height.
- Current body weight.
- Optional target weight.
- Fitness goals.
- Fitness experience.
- Weekly workout commitment between three and seven days.
- Preferred workout duration.
- Available equipment.
- Dietary preferences.
- Food restrictions and allergies.
- Optional exercise restrictions.
- Optional injury-related limitations.
- Measurement unit preferences.
- Editable fitness profile.
- Onboarding completion status.
- Appropriate privacy controls.

Fitness goals must include:

- Fat loss.
- Muscle gain.
- Body recomposition.
- Strength.
- Endurance.
- Maintenance.
- General fitness.

Users must be able to select multiple compatible goals where appropriate.

Store sensitive fitness information separately from publicly visible profile information.

Implement proper database constraints, validation and RLS policies.

Do not create unrelated future-phase tables.

### Phase 1B — Exercise library

Implement the comprehensive exercise library defined in the original requirements.

Include:

- Search.
- Equipment filters.
- Muscle group filters.
- Difficulty filters.
- Exercise categories.
- Primary and secondary muscle mapping.
- Exercise instructions.
- Common mistakes.
- Safety guidance.
- Exercise alternatives.
- Favorites.
- Custom exercises.
- Animated demonstrations.
- Exercise media licensing metadata.

Resolve content sourcing before distributing third-party exercise assets.

If comprehensive licensed assets are unavailable, implement the complete data model and media pipeline with a small legally usable initial exercise collection.

Do not represent incomplete exercise coverage as a complete library.

### Phase 1C — Workout schedule builder

Implement:

- Weekly workout calendar.
- Custom workout splits.
- Predefined workout templates.
- Push, Pull, Legs, Upper, Lower and other workout categories.
- Custom workout categories.
- Exercise selection.
- Exercise ordering.
- Sets.
- Repetitions.
- Target weights.
- Rest durations.
- Workout notes.
- Rest days.
- Schedule duplication.
- Schedule editing.
- Schedule history.
- Weekly commitment validation.

Preserve historical workout plans when users change their schedules.

Design the data model to support future challenge commitment snapshots.

### Phase 1D — Live workout tracking

Implement:

- Start, pause, resume and finish workouts.
- Exercise and set logging.
- Weight and repetition tracking.
- Timed exercises.
- Cardio exercises.
- Bodyweight and assisted exercises.
- Warm-up and working sets.
- Supersets and drop sets.
- Rest timers.
- Previous performance.
- Personal record detection.
- Exercise substitutions.
- Workout duration.
- Training volume.
- Session summaries.
- Workout history.
- Incomplete session recovery.

Prioritize speed, simplicity and mobile usability.

Do not implement RPG rewards prematurely.

Design workout completion events so future XP, quests and challenges can consume them without restructuring the fitness data model.

### Phase 1E — Progress analytics

Implement:

- Daily, weekly and monthly progress.
- Body weight trends.
- Weekly weight averages.
- Strength progression.
- Personal records.
- Exercise performance history.
- Workout attendance.
- Weekly goal completion.
- Training volume.
- Muscle group distribution.
- Body measurement tracking.
- Calendar heatmaps.
- Optional private progress photographs.

Use actual user records rather than fabricated dashboard statistics.

### Phase 1F — Offline support and Phase 1 validation

Implement:

- IndexedDB persistence.
- Offline workout logging.
- Cached workout schedules.
- Cached exercise information.
- Synchronization queue.
- Conflict resolution.
- Duplicate submission prevention.
- Recovery check-ins.
- Integration testing.
- Mobile usability testing.
- Accessibility testing.
- Database security testing.
- Performance testing.

Offline persistence requirements must influence the workout logger architecture from Phase 1D onward, rather than being treated as an unrelated feature added at the end.

## 4. UI/UX requirements

Continue using the established Synaris design system.

Maintain the approved navigation:

Home · Train · Progress · Play · Nutrition

Create a premium, polished and cohesive experience.

Fitness screens should prioritize usability, while future RPG screens can use more immersive visual styling.

Avoid:

- Generic dashboard layouts.
- Excessive glassmorphism.
- Unnecessary visual effects.
- Fake statistics.
- Nonfunctional buttons presented as completed features.
- Unlicensed assets.

Test layouts on mobile and desktop.

## 5. Production architecture requirements

Continue designing for approximately 1,000 registered users.

Use:

- Incremental database migrations.
- Appropriate indexes and constraints.
- Secure server-side validation.
- Row Level Security.
- Efficient queries.
- Privacy by default.
- Reusable components.
- Strong TypeScript typing.
- Modular feature boundaries.
- Automated tests.

Do not implement all long-term database relations prematurely.

Do not introduce unnecessary microservices or infrastructure.

## 6. Immediate authorization

You are authorized to complete live Supabase integration where credentials and permissions permit, and implement Phase 1A.

You may inspect and prepare dependencies for later Phase 1 milestones, but do not begin Phase 1B implementation until Phase 1A has been completed and reviewed.

After Phase 1A, provide:

- Implemented functionality.
- Database migrations.
- RLS policies.
- Screenshots or verified UI previews.
- Test results.
- Actual development effort where measurable.
- Files created and modified.
- Outstanding issues.
- Updated master checklist.
- Readiness assessment for Phase 1B.

Stop after Phase 1A and present the results for review.

Preserve all previous project requirements.
