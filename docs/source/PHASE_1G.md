# SYNARIS — Phase 1F Approval and Phase 1G Cloud Integration

I approve Phase 1F based on the reported local implementation and validation.

All six core fitness milestones are now implemented locally.

Before beginning Phase 2A, I want to integrate Synaris with actual hosted infrastructure and verify all previously implemented functionality using a real Supabase project.

Introduce a new milestone:

**Phase 1G — Cloud Integration, Deployment and Core Fitness Verification.**

Do not begin RPG mechanics until this milestone has been reviewed and approved.

## 1. Development approach

Unlike previous phases, this phase must involve actual hosted integration rather than exclusively simulated database and authentication environments.

Work interactively with me.

For actions requiring access to my Supabase, GitHub or Vercel accounts:

- Explain exactly what I need to do.
- Provide the relevant commands or dashboard instructions.
- Wait for me to complete the required action.
- Verify the result before proceeding.
- Do not fabricate successful cloud integration.
- Do not provision paid resources without my approval.

Proceed one subphase at a time rather than presenting every manual setup instruction simultaneously.

## 2. Repository and configuration audit

Inspect the existing repository and verify:

- Current environment variable requirements.
- Supabase client configuration.
- Server-side authentication configuration.
- Supabase CLI installation.
- Existing Supabase configuration files.
- All seven database migrations.
- Migration rollback files.
- Catalog seed files.
- Database verification scripts.
- Existing RLS tests.
- Private storage configuration.
- PWA configuration.
- Offline synchronization architecture.
- GitHub Actions configuration.
- Deployment readiness.

Identify any inconsistencies before connecting to hosted infrastructure.

Preserve all original project requirements.

## 3. Hosted Supabase project

Guide me through creating a dedicated Supabase development project for Synaris.

Use a separate project from my other applications.

Initially use the free tier where appropriate.

Explain:

- Project naming.
- Region selection.
- Database password management.
- Project reference.
- Project URL.
- Publishable key.
- Any required server-side credentials.
- Environment variable configuration.

Do not request that I paste database passwords, secret keys or privileged credentials into the conversation.

Ensure privileged credentials never enter client-side code, public environment variables, Git history or documentation.

## 4. Supabase CLI integration

Guide me through:

- Supabase CLI authentication.
- Linking the repository to the correct hosted development project.
- Verifying the linked project.
- Inspecting remote migration history.
- Running a migration dry run.
- Reviewing pending database changes.

Use commands compatible with the installed CLI version.

Do not reset, overwrite or modify unrelated Supabase projects.

Before applying migrations, verify that the linked project is the intended Synaris development project.

## 5. Database migration deployment

Review and deploy all existing migrations in their correct order:

- Migration 001 — Private profiles.
- Migration 002 — Fitness profiles and commitments.
- Migration 003 — Exercise library.
- Migration 004 — Training plans.
- Migration 005 — Workout sessions.
- Migration 006 — Progress analytics.
- Migration 007 — Device synchronization and recovery.

Verify:

- Relations.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Indexes.
- Database functions.
- Triggers.
- Transactional operations.
- RLS policies.
- Role permissions.
- Migration history.

Import the existing 54-exercise catalog using the approved reproducible seed process.

Ensure repeated seed execution does not duplicate catalog records.

Do not introduce unnecessary schema changes.

Fix genuine hosted compatibility issues through appropriately tracked migrations.

## 6. Real authentication integration

Configure and verify actual Supabase authentication.

Test:

- Real email OTP delivery.
- Account registration.
- Login.
- Logout.
- Session refresh.
- Session expiration.
- Protected routes.
- Onboarding redirects.
- Profile creation.
- Duplicate username handling.
- Account switching.
- Authentication recovery during synchronization.

Review email delivery limitations and rate limits.

Do not enable unrestricted public registration.

Use controlled test accounts.

Minimum enrollment age remains unresolved and must be decided before public enrollment.

## 7. Hosted RLS verification

Use at least two independent real test accounts.

Verify that User A cannot read or modify User B's private:

- Fitness profile.
- Weekly commitments.
- Custom exercises.
- Favorites.
- Training plans.
- Workout sessions.
- Workout revisions.
- Body measurements.
- Personal targets.
- Recovery check-ins.
- Synchronization records.
- Progress photograph data.

Test both normal application behavior and direct unauthorized requests using ordinary authenticated credentials.

Verify that anonymous users cannot access protected records.

Verify that normal users cannot modify global exercise catalog content or create unauthorized workout events.

Do not use privileged service credentials as a substitute for ordinary user isolation testing.

## 8. Hosted storage verification

Review the existing private progress photograph infrastructure.

Verify:

- Bucket configuration.
- Private access policies.
- Ownership restrictions.
- Authorized file access.
- Unauthorized access rejection.
- File validation.
- Signed URL behavior where applicable.
- Deletion behavior.

Use synthetic test images only.

Keep progress photograph functionality disabled for ordinary users until enrollment and privacy policies are approved.

Do not enable public storage access for sensitive user photographs.

## 9. Core fitness functionality verification

Using real hosted authentication and database records, verify every implemented Phase 1 feature.

Phase 1A:

- Onboarding.
- Fitness profiles.
- User preferences.
- Weekly commitments.
- Future-effective commitment changes.

Phase 1B:

- Exercise browsing.
- Search and filters.
- Favorites.
- Recently viewed exercises.
- Exercise details.
- Muscle visualizations.
- Custom exercises.
- Exercise alternatives.

Phase 1C:

- Training plan creation.
- Workout templates.
- Schedule assignments.
- Exercise prescriptions.
- Schedule versioning.
- Rescheduling.
- Historical preservation.

Phase 1D:

- Scheduled workouts.
- Freestyle workouts.
- Workout execution.
- Set logging.
- Rest timers.
- Exercise substitutions.
- Personal records.
- Workout completion.
- Historical corrections.
- Workout deletion.
- Completion event integrity.

Phase 1E:

- Progress analytics.
- Body weight history.
- Body measurements.
- Exercise progression.
- Strength analytics.
- Muscle coverage.
- Cardio analytics.
- Historical weekly reports.
- Personal fitness targets.

Phase 1F:

- Offline workout initiation.
- Offline workout logging.
- Offline completion.
- Local persistence.
- Synchronization.
- Conflict resolution.
- Recovery check-ins.
- Cross-device confirmed history.
- Cached analytics.
- PWA offline behavior.

Fix genuine integration defects discovered during verification.

Do not begin unrelated future features.

## 10. Real concurrency and synchronization

Perform controlled tests using actual hosted database sessions.

Test:

- Simultaneous workout completion requests.
- Duplicate mutation submissions.
- Concurrent historical corrections.
- Concurrent body measurement edits.
- Lost-response replay.
- Revision conflicts.
- Authentication expiration.
- Multiple pending offline mutations.
- Cross-device synchronization.
- Deleted record reconciliation.

Verify that transactional processing and idempotency work correctly in the hosted PostgreSQL environment.

Ensure duplicate workout completion events cannot be generated.

This is a prerequisite for future RPG rewards and economic integrity.

## 11. GitHub integration

Review the existing Git repository.

If not already configured, guide me through connecting it to a private GitHub repository.

Verify:

- Appropriate .gitignore configuration.
- No committed secrets.
- Environment example files.
- Existing GitHub Actions workflow.
- Automated build checks.
- TypeScript checks.
- Linting.
- Formatting.
- Database tests.
- Browser tests where supported.

Verify actual CI execution.

Do not publish the repository publicly without approval.

Do not perform destructive Git operations.

## 12. Vercel private deployment

After hosted Supabase integration and local application verification succeed, guide me through deploying Synaris to Vercel.

Initially create a private or access-controlled development or preview deployment.

Configure:

- GitHub integration.
- Build settings.
- Environment variables.
- Supabase project connection.
- Authentication redirect URLs.
- Secure headers.
- HTTPS.
- PWA assets.
- Service worker behavior.
- Deployment access restrictions.

Keep public enrollment disabled.

Verify that real authentication and core fitness functionality work through the deployed application.

Do not purchase a custom domain or paid hosting plan without approval.

Review whether the selected hosting tier is appropriate for the intended usage.

## 13. Physical-device testing

Guide me through testing the deployed application on actual mobile devices.

Prioritize Android.

Test iOS if a physical device is available.

Verify:

- Responsive layouts.
- Touch targets.
- Numeric keyboards.
- Workout logging.
- Rest timers.
- Screen rotation.
- PWA installation.
- Offline application startup.
- Offline workout completion.
- Background and foreground transitions.
- Synchronization after connectivity returns.
- Storage persistence.
- Authentication redirects.
- Performance on realistic mobile hardware.

Clearly distinguish actual physical-device tests from desktop browser emulation.

Do not claim iOS verification if an iOS device is unavailable.

Native Capacitor packaging remains a separate implementation task unless explicitly authorized.

## 14. Performance and capacity verification

Preserve the intended scale of approximately 1,000 registered users.

Review the provisional capacity assumptions:

- 300–500 daily active users.
- 100–200 peak concurrent users.
- 300 concurrent users as a future stress-testing target.

Inspect:

- Database query performance.
- Index effectiveness.
- Connection usage.
- Pagination.
- Analytics aggregation.
- Authentication limits.
- Storage consumption.
- Network egress.
- Realtime usage where applicable.
- Synchronization request volume.

Perform controlled development-environment load tests within provider limits.

Do not conduct expensive or disruptive stress tests without approval.

Distinguish preliminary performance verification from full production-scale certification.

## 15. Operational and security readiness

Review:

- Error logging.
- Monitoring.
- Rate limiting.
- Database backups.
- Recovery procedures.
- Migration rollback procedures.
- Environment separation.
- Secret management.
- Account privacy.
- Data export requirements.
- Account deletion requirements.
- Provider usage monitoring.
- Cost limits.
- Deployment rollback.
- Feature flags.

Identify which capabilities are implemented, which require configuration and which remain future production gates.

Do not claim production readiness merely because deployment succeeds.

## 16. Outstanding product and content decisions

Keep the following requirements open:

- Comprehensive exercise catalog expansion.
- Animated demonstration expansion.
- Exercise media licensing.
- Qualified fitness content review.
- Minimum enrollment age.
- Attendance eligibility rules.
- Recovery qualification rules.
- Progress photograph approval.
- Full production-scale load testing.
- Manual accessibility review.

Prepare a concise decision document for unresolved policies that affect Phase 2A.

Do not silently finalize attendance or recovery rules.

Do not require users to consume rare items to protect medically necessary recovery.

## 17. Phase 1G documentation

Create or update:

- docs/PHASE_1G.md
- docs/DEVELOPMENT.md
- docs/MASTER_CHECKLIST.md
- docs/DECISIONS.md
- docs/SECURITY.md
- docs/OPERATIONS.md
- docs/CAPACITY.md
- docs/TESTING.md

Document reproducible setup instructions without exposing credentials.

Preserve both original master prompts verbatim.

## 18. Completion report

After Phase 1G, report:

- Actual hosted Supabase integration status.
- Applied migration history.
- Catalog seed status.
- Real authentication results.
- Hosted RLS verification.
- Storage verification.
- Core fitness integration results.
- Real concurrency results.
- Offline synchronization results.
- GitHub CI status.
- Vercel deployment status.
- Physical-device testing results.
- Performance measurements.
- Security findings.
- Defects discovered and corrected.
- Current infrastructure costs and limits.
- Remaining production gates.
- Updated master checklist.
- Readiness assessment for Phase 2A.

Clearly distinguish locally tested, hosted tested, physically tested and unverified functionality.

## 19. Immediate instruction

Begin with Phase 1G.1 only.

Inspect the repository and existing Supabase configuration.

Tell me exactly what I need to do first to create and connect the Synaris Supabase development project.

Guide me interactively, one step at a time.

Do not begin Phase 2A, RPG rewards, multiplayer, trading, nutrition or AI implementation until I explicitly authorize it.
