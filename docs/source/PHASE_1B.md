# SYNARIS — Phase 1A Approval and Phase 1B Implementation

I approve Phase 1A based on the reported implementation and local validation results.

Hosted Supabase integration remains a separate pending task. Continue supporting local development without fabricating successful hosted integration.

Proceed with Phase 1B only.

## 1. Exercise library objectives

Build a comprehensive, extensible and production-quality exercise library.

This library will serve as the foundation for:

- Workout schedule creation.
- Live workout tracking.
- Personal records.
- Strength progression.
- Muscle group analytics.
- Exercise substitutions.
- Workout recommendations.
- AI-generated workout plans.
- Future computer vision functionality.
- RPG quests and challenge objectives.

Do not implement these future systems yet, but ensure the exercise architecture supports them.

## 2. Exercise classification

Support comprehensive muscle group classification, including:

- Chest and its subdivisions.
- Back and its subdivisions.
- Shoulders and individual deltoid regions.
- Biceps.
- Triceps.
- Forearms.
- Quadriceps.
- Hamstrings.
- Calves.
- Glutes.
- Hip abductors.
- Hip adductors.
- Abdominals.
- Obliques.
- Other relevant stabilizing muscles.
- Full-body movements.

Support multiple primary and secondary muscles per exercise.

Do not restrict an exercise to a single muscle group.

Support equipment categories including:

- Barbell.
- Dumbbell.
- Cable machine.
- Smith machine.
- Plate-loaded machine.
- Selectorized machine.
- Kettlebell.
- Resistance band.
- Bodyweight.
- Assisted machine.
- Cardio equipment.
- Other equipment.

Support movement patterns including:

- Horizontal push.
- Vertical push.
- Horizontal pull.
- Vertical pull.
- Squat.
- Hip hinge.
- Lunge.
- Carry.
- Rotation.
- Anti-rotation.
- Isolation.
- Cardiovascular movement.
- Mobility and flexibility.

Also classify exercises by difficulty, compound or isolation mechanics, unilateral or bilateral execution, and appropriate tracking method.

## 3. Exercise data model

Every exercise should support:

- Stable unique identifier.
- Canonical name.
- Alternative names and search aliases.
- Description.
- Primary muscles.
- Secondary muscles.
- Equipment requirements.
- Movement pattern.
- Exercise category.
- Difficulty.
- Mechanics.
- Laterality.
- Tracking method.
- Step-by-step instructions.
- Common mistakes.
- General safety guidance.
- Exercise alternatives.
- Exercise variations.
- Media references.
- Content source.
- License metadata.
- Attribution requirements.
- Content verification status.
- Creation and modification timestamps.

Use normalized relationships where appropriate.

Avoid hardcoding exercise definitions directly into frontend components.

Introduce only the database relations required for this phase.

## 4. Exercise tracking types

Design exercise definitions to support different future logging schemas.

Examples:

- Weight and repetitions.
- Bodyweight and repetitions.
- Weighted bodyweight and repetitions.
- Assisted bodyweight and repetitions.
- Duration.
- Distance.
- Speed.
- Incline.
- Resistance level.
- Pace.
- Appropriate combinations of these metrics.

An assisted exercise must distinguish assistance weight from resistance weight.

Do not assume every exercise can be represented by sets, weight and repetitions alone.

## 5. Exercise discovery

Implement:

- Exercise library browsing.
- Fast search.
- Search aliases.
- Muscle group filtering.
- Equipment filtering.
- Difficulty filtering.
- Movement pattern filtering.
- Exercise category filtering.
- Favorites.
- Recently viewed exercises.
- Relevant sorting options.
- Pagination or efficient incremental loading.
- Appropriate loading, empty and error states.

Allow users to combine multiple filters.

Design for a comprehensive exercise catalog without loading all records and media simultaneously.

## 6. Exercise detail page

Each exercise detail page should contain:

- Exercise name.
- Animated demonstration or appropriate media fallback.
- Equipment information.
- Difficulty.
- Movement classification.
- Primary muscle visualization.
- Secondary muscle visualization.
- Step-by-step instructions.
- Common mistakes.
- General safety guidance.
- Alternative exercises.
- Exercise variations.
- Favorite control.

Use distinct visual treatments for primary and secondary muscles.

Support front and rear anatomical views where appropriate.

Implement reusable muscle visualization components.

A properly licensed or original two-dimensional anatomical SVG system is sufficient for this phase.

Advanced interactive 3D anatomy remains a future feature.

## 7. Exercise media and animation

Exercise demonstrations are an important product requirement.

Support:

- GIF.
- WebM.
- MP4.
- SVG or appropriate animation formats.
- Static image fallback.
- Media loading states.
- Responsive media presentation.
- Lazy loading.
- Reduced-motion accessibility preferences.

Before importing external assets, verify their individual licensing and redistribution permissions.

Do not assume a dataset's code or JSON license automatically applies to its images and videos.

Maintain source and licensing metadata for every distributed asset.

Do not scrape copyrighted exercise animations without authorization.

If a complete legally usable animated library is unavailable, implement the complete media infrastructure and a smaller verified initial collection.

Clearly report actual media coverage.

Do not present static images as animated demonstrations.

## 8. Exercise catalog sourcing

Review the existing SOURCING.md documentation.

Identify legally reusable exercise metadata and media sources.

Where possible, implement a reproducible import pipeline with:

- Schema validation.
- Duplicate detection.
- Name normalization.
- Muscle mapping.
- Equipment mapping.
- Source tracking.
- License tracking.
- Import reports.
- Idempotent execution.
- Safe updates.

Aim for broad coverage of common gym exercises across all supported muscle groups and equipment categories.

Do not invent exercise data merely to achieve an arbitrary catalog size.

Report the actual number of exercises imported, validated and equipped with demonstrations.

## 9. Custom exercises

Allow users to create personal exercises when the required exercise is unavailable.

Support:

- Custom name.
- Equipment.
- Primary and secondary muscles.
- Tracking method.
- Optional instructions.
- Optional notes.
- Editing and archiving.

Custom exercises should be private by default.

Do not automatically publish user-created exercises into the global exercise catalog.

Preserve stable references for future historical workout records.

## 10. Exercise alternatives

Implement a reusable exercise substitution model.

Alternatives should consider:

- Similar primary muscle targeting.
- Movement pattern.
- Equipment availability.
- Exercise difficulty.
- User preferences.
- Relevant exercise restrictions.

Do not claim two exercises are medically interchangeable.

Avoid automatically recommending exercises that conflict with a user's declared restrictions.

Provide appropriate explanations for suggested alternatives.

## 11. Security and production scalability

Continue supporting the planned scale of approximately 1,000 registered users.

Implement:

- Public or authenticated read access to approved catalog content as appropriate.
- Owner-only access to private custom exercises.
- Owner-only access to favorites.
- Server-side validation.
- Database constraints.
- Row Level Security.
- Efficient indexes.
- Paginated queries.
- Appropriate caching.
- Media optimization.
- Restricted catalog modification permissions.

Normal users must not be able to modify global exercise definitions.

Do not build the complete future administrative dashboard in this phase.

## 12. UI and UX

Preserve the established Synaris design system.

Integrate the exercise library naturally into the Train section.

Prioritize:

- Mobile usability.
- Fast exercise discovery.
- Clear visual hierarchy.
- Readable exercise instructions.
- Consistent muscle visualization.
- Efficient filtering.
- Accessible interaction.
- Responsive desktop layouts.

Do not implement the workout schedule builder or live workout logger prematurely.

## 13. Existing Phase 1A decisions

Preserve the completed onboarding and fitness profile functionality.

Do not silently finalize the provisional minimum enrollment age.

Record the decision as unresolved. Before enrolling minors, establish appropriate privacy, consent, fitness safety and social interaction policies.

Preserve future-effective weekly commitments and private fitness profile isolation.

## 14. Testing

Test:

- Exercise catalog loading.
- Search and aliases.
- Combined filters.
- Muscle group relationships.
- Equipment relationships.
- Exercise tracking classifications.
- Favorites.
- Recently viewed exercises.
- Custom exercise creation and editing.
- Custom exercise ownership isolation.
- Unauthorized global catalog modification.
- Duplicate import prevention.
- Invalid source data.
- Media fallback.
- Exercise alternatives.
- Mobile layouts.
- Accessibility.
- Database migrations.
- Existing onboarding regression tests.

Run production build, TypeScript checks, linting and all relevant automated tests.

## 15. Completion report

After completing Phase 1B, report:

- Implemented functionality.
- Actual number of exercises.
- Exercise count by muscle group.
- Exercise count by equipment category.
- Number of exercises with animated demonstrations.
- Number of exercises with static media.
- Number of exercises without media.
- Media sources and licensing status.
- Database migrations.
- RLS policies.
- Import pipeline details.
- UI screenshots.
- Test results.
- Actual observed development time.
- Outstanding limitations.
- Files created and modified.
- Updated master checklist.
- Readiness assessment for Phase 1C.

Preserve all original requirements and update the relevant documentation.

Stop after Phase 1B and present the results for review before implementing Phase 1C.
