# SYNARIS — Phase 1D Approval and Phase 1E Implementation

I approve Phase 1D based on the reported implementation and local validation.

Proceed with Phase 1E — Progress Analytics.

Preserve all previous functionality, architecture decisions and original project requirements.

Hosted Supabase integration remains pending and owner-managed.

Exercise catalog expansion, demonstration coverage, qualified fitness review and physical-device testing remain outstanding.

## 1. Progress analytics objectives

Build a comprehensive personal fitness analytics system that converts actual workout history and body measurements into meaningful visual insights.

The analytics system must support future:

- AI-generated workout recommendations.
- Progressive overload recommendations.
- Plateau detection.
- Personalized nutrition recommendations.
- Weekly goal settlement.
- RPG achievements.
- Solo challenges.
- Multiplayer contribution calculations.

Do not implement these future systems prematurely.

All displayed statistics must originate from actual user records.

Never fabricate progress data for real accounts.

## 2. Progress dashboard

Implement a comprehensive dashboard within the Progress navigation tab.

Include:

- Current body weight.
- Latest body measurements.
- Weekly workout commitment.
- Completed workouts.
- Weekly goal progress.
- Workout frequency.
- Total workout duration.
- Comparable resistance training volume.
- Working sets.
- Personal records.
- Strength progression.
- Muscle group distribution.
- Cardiovascular performance.
- Recent progress highlights.

Support appropriate date ranges:

- Current week.
- Previous week.
- Last 7 days.
- Last 30 days.
- Last 90 days.
- Last 6 months.
- Last year.
- All time.
- Custom date range.

Distinguish calendar periods from rolling date ranges.

Provide clear loading, empty, error and insufficient-data states.

## 3. Body weight tracking

Implement historical body weight logging.

Support:

- Adding weight measurements.
- Editing incorrect measurements.
- Deleting measurements.
- Measurement date and time.
- Optional measurement notes.
- Metric and imperial units.
- Historical weight charts.
- Weekly average weight.
- Moving averages.
- Weight change over selected periods.
- Optional target weight.
- Progress towards target weight.

Preserve the original onboarding measurement as historical data where appropriate.

Do not overwrite previous measurements when the user records a new weight.

Define a consistent relationship between fitness profile weight and the latest valid historical weight measurement.

Handle multiple measurements on the same day without incorrectly inflating weekly averages.

Do not interpolate missing measurements as though they were recorded.

Do not treat weight loss as universally positive or weight gain as universally negative.

Interpret changes relative to the user's selected fitness goals.

## 4. Body measurements

Support optional tracking of:

- Chest.
- Waist.
- Hips.
- Neck.
- Shoulders.
- Left and right upper arms.
- Left and right forearms.
- Left and right thighs.
- Left and right calves.
- Optional self-reported body fat percentage.

Support measurement history, editing, deletion, notes and visual comparisons.

Respect metric and imperial preferences.

All measurements must remain private by default.

Do not infer body fat percentage from photographs or unsupported measurements.

If BMI is displayed, explain its limitations and avoid applying adult BMI classifications to minors.

Do not present body measurements as medical diagnoses.

## 5. Exercise performance analytics

Provide individual exercise analytics pages.

Allow users to select any previously performed exercise.

Support relevant metrics including:

- Highest working-set resistance weight.
- Repetitions at comparable weight.
- Best comparable set volume.
- Total comparable session volume.
- Estimated one-repetition maximum.
- Actually performed single repetitions.
- Exercise frequency.
- Working-set count.
- Duration.
- Distance.
- Pace.
- Assistance weight.
- Added bodyweight resistance.
- Resistance level.
- Relevant cardio metrics.

Reuse the existing exercise tracking schemas and personal record comparison rules.

Do not display irrelevant metrics for a selected exercise.

Distinguish assistance weight from resistance weight.

Do not combine incomparable equipment configurations or exercise variations into a misleading progression series.

Where appropriate, show separate trends for exercise variations.

Provide historical workout references for individual chart data points.

## 6. Strength progression

Implement useful strength progression visualizations.

Include:

- Best comparable performance over time.
- Previous versus current performance.
- Estimated 1RM progression where appropriate.
- Working-set weight progression.
- Repetition progression.
- Personal record history.
- Percentage changes where mathematically meaningful.

Clearly label estimated metrics.

Handle zero baselines and missing comparison periods safely.

Do not classify every temporary performance reduction as regression.

Do not automatically recommend unsafe weight increases.

Advanced progressive overload recommendations remain a future AI feature.

## 7. Training volume analytics

Implement resistance training volume calculations where appropriate.

Support:

- Per-exercise volume.
- Per-workout volume.
- Weekly volume.
- Monthly volume.
- Working-set count.
- Repetition count.
- Planned versus actual training volume.
- Historical volume trends.

For conventional resistance exercises, use recorded weight multiplied by repetitions where the tracking convention supports it.

Document conventions for:

- Dumbbells.
- Unilateral exercises.
- Added bodyweight resistance.
- Assisted exercises.
- Machine resistance.
- Warm-up sets.
- Drop sets.
- Supersets.
- Circuits.

Do not calculate a misleading universal tonnage metric for bodyweight, assisted, timed and cardio exercises.

Keep incompatible metrics separate.

## 8. Muscle group analytics

Reuse the existing primary and secondary muscle classifications.

Implement:

- Muscle group training frequency.
- Direct working-set distribution.
- Secondary muscle involvement.
- Weekly muscle coverage.
- Historical muscle group trends.
- Planned versus actual muscle coverage.
- Front and rear anatomical visualizations.

Distinguish direct muscle targeting from secondary involvement.

If weighted secondary-muscle contributions are introduced, document the assumptions and keep them configurable.

Do not double-count total working sets when presenting overall workout volume.

Do not represent muscle involvement as a scientifically measured muscle activation percentage.

Do not claim to calculate actual muscle growth, fatigue or recovery from workout logs alone.

Reuse the existing 2D anatomy components.

Advanced interactive 3D anatomy remains a future phase.

## 9. Workout consistency and calendar

Implement:

- Workout activity calendar.
- Calendar heatmap.
- Weekly workout history.
- Monthly workout history.
- Completed workout days.
- Scheduled workout days.
- Planned rest days.
- Active recovery days.
- Partially completed workouts.
- Unscheduled workout days.
- Weekly commitment history.

Use the user's timezone and historical schedule assignments.

Do not classify future scheduled workouts as missed.

Do not count planned rest days as missed workouts.

Do not count multiple sessions on the same day as multiple completed workout days.

Keep actual workout activity distinct from qualifying attendance.

Attendance eligibility and recovery qualification remain unresolved product decisions.

Display factual workout activity without prematurely implementing competitive attendance settlement.

Do not implement RPG streaks or Proxy Token effects.

## 10. Weekly progress reports

Implement a weekly summary containing:

- Weekly workout commitment.
- Actual workout days.
- Completed workout sessions.
- Total workout duration.
- Relevant training volume.
- Working sets.
- Muscle groups trained.
- Personal records.
- Body weight changes.
- Cardiovascular activity.
- Planned versus actual training.

Allow navigation between historical weeks.

Compare against the previous comparable week.

Use the commitment and schedule versions that applied during the selected historical period.

Do not retroactively change historical weekly goals when a user changes their current commitment.

Avoid unsupported claims about health outcomes.

## 11. Cardiovascular analytics

Implement cardio-specific analytics.

Support:

- Total cardio duration.
- Total distance where recorded.
- Comparable pace.
- Comparable speed.
- Incline.
- Resistance level.
- Session frequency.
- Optional recorded heart rate.
- Historical cardio performance.

Do not average pace or speed incorrectly across incompatible sessions.

Do not fabricate calorie expenditure, VO2 max or cardiovascular fitness scores.

Keep different cardio modalities distinguishable.

## 12. Personal records dashboard

Reuse the existing Phase 1D personal record system.

Implement:

- Personal record timeline.
- Exercise-specific records.
- Record dates.
- Previous record comparisons.
- Record categories.
- Historical record details.
- Filtering and sorting.

Ensure corrected or deleted workouts affect record calculations appropriately.

Do not introduce a second incompatible personal record calculation engine.

Do not issue RPG achievements or rewards yet.

## 13. Fitness goal tracking

Integrate with existing onboarding goals.

Support relevant progress views for:

- Fat loss.
- Muscle gain.
- Body recomposition.
- Strength.
- Endurance.
- Maintenance.
- General fitness.

Allow users to define optional measurable personal targets.

Examples:

- Target body weight.
- Target exercise weight.
- Target repetitions.
- Target plank duration.
- Target cardio duration.
- Target cardio distance.

Do not impose a universal fitness score.

Do not promise a specific date by which a physical transformation will occur.

Body recomposition cannot be reliably measured from body weight alone.

Distinguish user-defined goals from future RPG quests.

## 14. Private progress photographs

Implement or establish the secure infrastructure for optional private progress photographs.

Support:

- Photograph upload.
- Measurement date.
- Optional front, side and rear labels.
- Historical gallery.
- Side-by-side comparison.
- Photograph deletion.
- Explicit privacy controls.

Use private storage buckets and appropriate access policies.

Use short-lived signed URLs where appropriate.

Validate file types and file sizes.

Remove unnecessary embedded metadata, including location information.

Do not expose photographs through public profile URLs.

Do not automatically share photographs with friends, squads or guilds.

Do not perform body image analysis, attractiveness scoring or body fat estimation.

Minimum enrollment age remains unresolved. Keep photograph functionality behind an appropriate feature flag until privacy and enrollment policies are finalized.

If hosted storage cannot be verified, clearly report the limitation.

## 15. Analytics correctness

Analytics must use the latest valid workout revisions.

Corrected and deleted workouts must not continue contributing invalid historical values.

Implement reusable analytics functions rather than duplicating formulas across UI components.

Define and document:

- Measurement aggregation rules.
- Weekly boundary rules.
- Timezone handling.
- Volume calculation rules.
- Personal record comparisons.
- Muscle distribution calculations.
- Missing-data handling.
- Historical correction behavior.
- Percentage-change calculations.

Avoid false precision.

Do not treat missing data as zero unless zero is semantically correct.

Keep actual measurements distinguishable from estimates.

## 16. Charting and visualization

Use the existing approved charting architecture or select an appropriate lightweight charting library.

Support:

- Line charts.
- Bar charts.
- Stacked bar charts where appropriate.
- Calendar heatmaps.
- Muscle distribution charts.
- Anatomical muscle maps.
- Personal record timelines.
- Goal progress indicators.

Charts should support:

- Responsive mobile layouts.
- Accessible labels.
- Readable axes.
- Correct units.
- Interactive data point inspection.
- Date-range selection.
- Appropriate empty states.
- Reduced-motion preferences.
- Text or tabular alternatives for accessibility.

Avoid decorative charts that do not provide meaningful information.

## 17. UI and UX

Maintain the established Synaris visual identity.

The Progress section should feel premium, informative and visually cohesive.

Provide intuitive navigation between:

- Overview.
- Body measurements.
- Strength.
- Exercise progression.
- Training volume.
- Muscle coverage.
- Cardio.
- Consistency.
- Personal records.
- Weekly reports.
- Progress photographs where enabled.

Use progressive disclosure rather than placing every metric on a single overcrowded screen.

Prioritize mobile usability.

Allow users to inspect individual exercises and historical sessions from relevant charts.

Do not implement future RPG character statistics in the fitness analytics dashboard.

## 18. Database architecture

Introduce only the database relations required for Phase 1E.

Potential entities include:

- Body weight measurements.
- Body measurement records.
- Personal fitness targets.
- Progress photograph metadata.

Reuse existing workout sessions, workout revisions, exercise definitions, training versions, training assignments and weekly commitments.

Avoid duplicating workout data unnecessarily.

Evaluate whether analytics should be calculated through:

- Indexed database queries.
- Reusable SQL functions.
- Server-side aggregation.
- Derived summaries.
- Cached results where justified.

Do not prematurely introduce a separate analytics microservice.

Ensure corrections and deletions invalidate affected derived results.

Design for approximately 1,000 registered users.

## 19. Security and privacy

Implement:

- Owner-isolated RLS.
- Server-side validation.
- Appropriate database constraints.
- Efficient indexes.
- Private measurement access.
- Private photograph storage.
- Cache isolation.
- Secure file access.
- Explicit deletion behavior.

Users must not be able to access another user's private fitness analytics.

Future social features must expose only explicitly approved information.

Do not automatically expose body weight, body measurements, photographs or exercise restrictions through leaderboards.

Preserve future account deletion and data export requirements.

## 20. Offline readiness

Design analytics and measurement logging to integrate with Phase 1F.

Distinguish:

- Locally recorded data.
- Pending synchronization.
- Server-confirmed records.

Do not silently mix stale cached analytics with current confirmed analytics.

Document how unsynchronized workouts and measurements will affect displayed progress.

Do not claim complete cross-device synchronization in this phase.

## 21. Testing requirements

Test:

- Weight measurement creation, editing and deletion.
- Historical weight preservation.
- Weekly average calculations.
- Moving average calculations.
- Metric and imperial conversion.
- Body measurement validation.
- Exercise-specific progression.
- Assisted exercise comparisons.
- Resistance volume calculations.
- Unilateral exercise conventions.
- Cardio aggregation.
- Personal record consistency.
- Muscle distribution calculations.
- Weekly commitment history.
- Calendar boundaries.
- Timezone handling.
- Multiple workouts on the same day.
- Planned rest day classification.
- Missing data.
- Zero-baseline percentage calculations.
- Workout correction propagation.
- Workout deletion propagation.
- Fitness target tracking.
- Private photograph access where implemented.
- User ownership isolation.
- Analytics query performance.
- Mobile and desktop layouts.
- Accessibility.
- Database migrations and rollback.
- All previous feature regressions.

Run production build, TypeScript checks, linting, formatting and all relevant automated tests.

## 22. Completion report

After completing Phase 1E, report:

- Implemented functionality.
- Supported analytics categories.
- Available chart types.
- Body measurement capabilities.
- Exercise progression capabilities.
- Personal record integration.
- Analytics calculation conventions.
- Weekly commitment integration.
- Historical correction behavior.
- Photograph storage implementation status.
- Database migrations.
- RLS policies.
- Query and caching architecture.
- UI screenshots.
- Test results.
- Actual observed execution time.
- Files created and modified.
- Outstanding limitations.
- Updated master checklist.
- Readiness assessment for Phase 1F.

Preserve all original project requirements.

Stop after Phase 1E.

Do not begin Phase 1F, RPG mechanics, nutrition implementation or AI recommendations without further authorization.
