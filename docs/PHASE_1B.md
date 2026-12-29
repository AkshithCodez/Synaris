# Synaris · Phase 1B review

[Approved scope](source/PHASE_1B.md) · [Checklist](MASTER_CHECKLIST.md) · [Decisions](DECISIONS.md) · [Setup and owner-managed hosted steps](DEVELOPMENT.md)

## Train

Search names and aliases, combine six filters (muscle in either role, equipment, difficulty, movement, category and mechanics), sort by name, difficulty or newest, and page through 12 results at a time. Favorites, recent views and personal entries are account-specific. Loading, empty and error states cover incomplete results.

Each detail offers steps, mistakes, safety cues, equipment, tracking fields, front/rear muscle maps, related variations where available and media or reading fallback. Highlight colors have matching text labels. Personal exercises support multiple muscles and equipment, tracking fields, optional instructions and private notes. Edit with revision checks or archive without reusing the ID.

Alternatives require an overlapping primary muscle other than full body, same pattern, all required equipment (bodyweight assumed available) and difficulty within both experience and source limits. Favorites rank first. Unknown gear is excluded. The three best eligible results show why they matched. A missing profile or declared injury or exercise restriction suppresses suggestions. Variations remain reference links. Neither implies medical suitability.

## Local previews

[Library on mobile](previews/1b/library-mobile.png) · [Detail on mobile](previews/1b/detail-mobile.png) · [Desktop library](previews/1b/library-desktop.png) · [Desktop detail](previews/1b/detail-desktop.png)

## Catalog evidence

54 distinct records validated and imported into embedded PostgreSQL. Zero external records. No hosted import attempted. Four animated SVG schematics (dumbbell curl, hammer curl, lateral raise and shrug), two static-only illustrations (plank and side plank) and 48 without dedicated demonstrations. Six exercises have still visuals when counting the four motion posters. Muscle maps are excluded from these counts.

All drawings and descriptions are project originals. [Source review](SOURCING.md) and the generated seed track provenance. Local approval indicates catalog inclusion only. Qualified trainer review remains pending. The media player supports local GIF, WebM, MP4, SVG and still files with lazy rendering, motion preferences, pause, poster fallback and text recovery. Only SVG content was exercised end to end.

### Muscle assignments

Each row counts distinct definitions tagged directly with that term. Subdivisions are separate. A movement can have multiple assignments, so columns do not sum to the catalog total.

| Muscle | Primary | Secondary | Either |
|---|---:|---:|---:|
| Chest | 7 | 0 | 7 |
| Upper chest | 1 | 0 | 1 |
| Lower chest | 1 | 0 | 1 |
| Lats | 9 | 0 | 9 |
| Upper back | 2 | 3 | 5 |
| Middle back | 3 | 5 | 8 |
| Lower back | 1 | 3 | 4 |
| Trapezius | 1 | 5 | 6 |
| Front deltoids | 2 | 8 | 10 |
| Side deltoids | 3 | 1 | 4 |
| Rear deltoids | 2 | 5 | 7 |
| Biceps | 3 | 9 | 12 |
| Triceps | 4 | 6 | 10 |
| Forearms | 3 | 9 | 12 |
| Quadriceps | 11 | 0 | 11 |
| Hamstrings | 3 | 6 | 9 |
| Calves | 2 | 2 | 4 |
| Glutes | 11 | 7 | 18 |
| Hip abductors | 1 | 3 | 4 |
| Hip adductors | 1 | 5 | 6 |
| Abdominals | 2 | 2 | 4 |
| Obliques | 4 | 2 | 6 |
| Deep core | 3 | 9 | 12 |
| Rotator cuff | 1 | 1 | 2 |
| Serratus anterior | 0 | 3 | 3 |
| Hip flexors | 1 | 0 | 1 |
| Full body | 2 | 1 | 3 |

### Equipment assignments

| Required item | Exercises |
|---|---:|
| Barbell | 4 |
| Dumbbell | 11 |
| Cable machine | 6 |
| Smith machine | 1 |
| Plate-loaded machine | 2 |
| Selectorized machine | 7 |
| Kettlebell | 2 |
| Resistance band | 3 |
| Bodyweight | 11 |
| Assisted machine | 2 |
| Cardio equipment | 3 |
| Bench | 4 |
| Pull-up bar | 2 |
| Mat | 2 |
| Other equipment | 1 |

## Import and database

Edit only original entries in [exercises.psv](../catalog/exercises.psv). Keep IDs stable. Run `npm run catalog`, inspect [report.json](../catalog/report.json), diagrams and SQL diff, then `npm test`. The importer normalizes names, rejects duplicate IDs and canonical names, checks controlled terms and tracking combinations, validates variations and verifies generated media paths. CI rejects stale outputs. The transactional [seed](../supabase/seed.sql) updates changed columns for active approved global entries of the same source. Reapplication leaves unchanged revisions untouched. Missing rows are never implicitly deleted.

Apply the [migration](../supabase/migrations/20261228000300_exercise_library.sql) after profiles, then seed. It adds three relations, controlled classifications, pg_trgm search and GIN indexes, bounded results, activity indexes and four RPCs. Tracking fields distinguish assistance, added load, resistance and bodyweight and allow timed, distance and cardio combinations. No workout logs are written. The [manual rollback](../supabase/rollback/20261228000300_exercise_library.sql) destroys exercise data. Back up first. Keep the shared extension.

RLS restricts reads to authenticated vocabulary, approved active global definitions, owned definitions and owned activity. Clients have no global edit permission. Owner-checked write functions handle personal changes and activity. Public versioned assets may be cached separately from private pages. [Security notes](SECURITY.md) cover deployment.

## Files added and updated

- Added catalog/exercises.psv, import.mjs, illustrations.mjs and report.json, ten files in public/movement/v1, the migration, matching rollback and supabase/seed.sql.
- Added src/features/exercises/{actions.ts, anatomy.tsx, controls.tsx, library.tsx, media.tsx, model.ts, taxonomy.json}. Updated src/app/[[...section]]/page.tsx, src/lib/supabase.ts, next.config.ts and package.json. No new runtime dependency.
- Added tests/exercises.test.mjs, tests/substitution.test.mjs and tests/browser/library.spec.ts. Updated tests/db.mjs tests/auth-fixture.mjs and tests/browser/shell.spec.ts.
- Added docs/source/PHASE_1B.md, this report and docs/previews/1b. Updated README.md, AGENTS.md and docs/{API_SPECIFICATION, DATABASE_SCHEMA, DECISIONS, DEVELOPMENT, MASTER_CHECKLIST, PROJECT_CONTEXT, SECURITY, SOURCING, TESTING}.md.

## Local verification and handoff

Observed elapsed development and verification time was approximately 18 minutes on 28 December 2026 (04:38:43–04:56 UTC, including tool and test waits). No hosted setup time is included.

- npm run catalog and npm run validate passed. Prettier, zero-warning ESLint, strict TypeScript, catalog drift check, 5/5 Node tests and production build passed. The tests use PGlite with simulated Supabase roles. Coverage includes profile regressions, invalid and duplicate records, unchanged and changed imports, protected pending/archived rows, SQL rollback and reinstall, filters, metrics, access control, revisions and substitution rules.
- npm run test:e2e with PLAYWRIGHT_CHANNEL=msedge passed 6/6 in 46.2 seconds using a test Auth and REST transport. Includes alias and filter combinations, pagination, private create/edit/archive, favorites, recent views, motion and broken media, automated axe checks and viewport checks, onboarding, future-effective commitments, stale saves, navigation, logout and offline privacy. The primary navigation assertion now distinguishes the library's own active link. Rechecked formatting, lint and types after the test change.
- Both master prompt files matched their attachments byte for byte. 272 local references and 67 mapped clauses checked. No production traffic, hosted credentials or email tests. No manual screen-reader or physical phone testing.

Ready for owner review before 1C. The local model supports selecting stable IDs. Schedule construction and historical snapshots have not begun. The seed is a starter collection. Expand coverage after review, check real devices and validate load and pagination costs before wider rollout. Some gear types lack matching profile options and will conservatively yield fewer alternatives. The minimum enrollment age remains unresolved. Establish consent, privacy, fitness safety and social policies before enrolling minors. Hosted Supabase configuration and two-user isolation checks remain owner-managed.
