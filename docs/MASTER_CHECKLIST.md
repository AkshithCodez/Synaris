# Master implementation checklist

Checked entries indicate reviewed scope or locally verified work as specified below. Each linked clause defines the full subtask list. Close a mixed-phase row only after its last part. Record phase, commit, command, result and remaining exceptions in an evidence entry.

## Review

- [x] [M2](source/MASTER.md#2-instructions-before-development) Preserve review artifacts and gate development
- [x] [M51](source/MASTER.md#51-implementation-roadmap) Sequence work by dependencies and gates
- [x] [M54](source/MASTER.md#54-your-immediate-task) Present planning package and await review
- [x] Record owner review and D01–D02 outcomes before implementation

## Foundation

- [ ] [M46](source/MASTER.md#46-proposed-technology-stack) Validate stack, deployment and device choices
- [ ] [M47](source/MASTER.md#47-database-architecture) Migrate only required relational slices with indexes
- [x] Pin workspace tooling and CI, create local environment guide and isolated test database
- [x] Implement private email OTP and logout, server-side flags and guarded routes with closed-default access
- [x] Apply, test and roll back profile migration locally with anonymous and two authenticated roles
- [x] Deliver five-tab mobile shell, tokens, reusable states and PWA fallback
- [x] Validate production build, navigation, profile read, offline fallback and automated accessibility using isolated fixtures
- [ ] Verify real Supabase Auth, OTP delivery, RLS, session refresh and backup restore in staging before enrollment
- [ ] Verify hosted CI and physical device installation
- [ ] Later phases only — game policy publication and reward outbox replay

## Continuous obligations

- [ ] [M1](source/MASTER.md#1-project-vision) Keep tracker independent and full RPG loop reachable
- [ ] [M42](source/MASTER.md#42-separation-of-real-fitness-and-game-progression) Enforce one-way eligibility and immutable real facts from game perspective
- [ ] [M43](source/MASTER.md#43-user-interface-and-design-direction) Original accessible dark design with functional logging
- [ ] [M48](source/MASTER.md#48-security-and-privacy) Protect every boundary including uploads, export and erasure
- [ ] [M50](source/MASTER.md#50-testing-requirements) Run risk-based suites and all critical scenarios
- [ ] [M52](source/MASTER.md#52-development-principles) Maintain flags, tests, decisions and evidence
- [ ] [M53](source/MASTER.md#53-final-expected-product) Validate complete loop and fitness-only path

## Phase 1 · Fitness

[Owner scope](source/PHASE_1.md) · [1A evidence and changed files](PHASE_1A.md)

- [x] 1A local — five-step onboarding, compatible goals, profile editing, unit conversion, completion gate and privacy preferences
- [x] 1A local — private migrations, weekly revisions, owner policies, opt-in name lookup, atomic stale-write rejection and rollback
- [x] 1A local — CLI setup, build, responsive and accessibility checks, two-user SQL verification script tested with synthetic records
- [ ] Owner-run hosted connection, all seven migrations and seed, two real test login sessions, email delivery, refresh, logout and RLS verification before enrollment
- [x] Review 1A and explicitly authorize 1B
- [x] [1B scope](source/PHASE_1B.md) and [local evidence](PHASE_1B.md) — Train, combined search, personal activity, custom editing, archives and substitution rules
- [x] 1B original catalog pipeline, 54 exercises, 4 animated schematics, 2 static-only guides and front/rear maps
- [ ] Comprehensive catalog expansion, qualified fitness review, equipment and variation breadth, accurate animations, media optimization, licensing verification and hosted two-account exercise checks
- [x] 1H.1 local — reproducible Python exercise ETL (`scripts/exercise_etl/`), licensing audit (excluding all 2,648 © Gym visual media files and quarantining unverified-license `dataset_1`), multi-stage dedupe preserving 54/54 starter IDs, 1,355 import-ready canonical exercises (1,301 new MIT-licensed), movement-family classification for future single male 3D character, additive migration `20261230000100_catalog_extensibility.sql` & idempotent local seed verified in PGlite (`pytest` 9/9)
- [x] 1H.1B local — Kaggle CC0 update (`niharika41298/gym-exercise-data`, upstream scraped provenance caveat documented), explicit `unknown` difficulty (`20261230000200_difficulty_unknown.sql`), per-field provenance, prioritized `import_ready_duplicate_review.csv`, hardened biomechanical guards (978 variations preserved), 2,524 import-ready canonical exercises (54 Synaris + 1,251 MIT + 1,219 CC0), cross-source contamination tests (`pytest` 10/10) & local PGlite verification
- [x] 1H.1C local — final import preparation: unverified Kaggle prose stripped (`0` descriptions), `instructions_status` (`verified | pending_review | pending`), deterministic exact-token-set merges + 7 Synaris aliases (276 confirmed merges), 403 branded program dupes quarantined, 3,552 import-ready (3,498 new SQL seed rows), rollback verified preserving user favorites/references (`pytest` 10/10, `npm run validate` pending final output)
- [ ] Resolve minimum age, privacy, consent, exercise safety and social rules before enrolling minors
- [x] Owner review of 1B and explicit approval of 1C
- [x] [1C scope](source/PHASE_1C.md) · [local report](PHASE_1C.md) — ten editable starters, blank weeks, workout templates, exercise picker and schema-specific targets
- [x] 1C local — immutable versions, dated activation, temporary weekday swaps, profile-local commitment comparison and ownership checks
- [ ] Hosted schedule isolation and simultaneous edits, physical device review, accessibility review and capacity tests
- [x] Review Phase 1C and explicitly authorize Phase 1D
- [x] [1D scope](source/PHASE_1D.md) · [Local evidence](PHASE_1D.md) — four start modes, immutable snapshots, schema-aware actuals, comparisons and history
- [x] 1D local — IndexedDB draft recovery, timestamp clocks, pending command retry, owner-only revisions and transactional completion event
- [ ] Validate hosted isolation and simultaneous submissions, storage eviction, audio and vibration on real devices and long-history performance
- [ ] Approve attendance, recovery and late-submission rules before any game settlement
- [x] Review 1D and explicitly authorize 1E
- [x] [1E scope](source/PHASE_1E.md) · [Local report](PHASE_1E.md) — analytics, measurements, targets and disabled private photo infrastructure
- [ ] Resolve minimum age, consent, deletion and retention policies. Validate optional Storage in isolation before enabling photos
- [ ] Validate hosted analytics latency and payloads with realistic history and concurrent accounts
- [x] Review 1E and explicitly authorize 1F
- [x] [1F scope](source/PHASE_1F.md) approved following 1E. [Implementation and test evidence](PHASE_1F.md)
- [x] 1F local — v2 draft upgrade, trusted shell, all four start sources, durable mutations, conflict review, authenticated replay, confirmed-only progress and private recovery
- [x] 1F local — npm run validate (17 tests) and npm run test:e2e (13 Edge journeys), owner isolation, migration and rollback evidence in the report
- [ ] Hosted synchronization with real independent accounts, concurrent writes and lost-response replay
- [ ] Exercise catalog expansion, accurate animations, media licensing and qualified fitness review
- [ ] Physical Android and iOS installation, OS eviction and app update testing
- [ ] Hosted Supabase and Storage verification, production load testing and manual accessibility review
- [ ] Minimum enrollment age, attendance eligibility, recovery qualification and progress photograph approval
- [x] Phase 1F approved locally. [1G.1 repository audit](PHASE_1G.md) completed.
- [x] 1G local — email/password & Google Sign-In (PKCE) authentication upgrade, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/settings/security`, reserved username hardening migration (`20261229000100_auth_hardening.sql`), `ALLOW_SIGNUP` enforcement, open-redirect protection and global logout
- [ ] Approve and deploy `20261229000100_auth_hardening.sql` to `Synaris-dev`, configure Google Cloud OAuth + Supabase Google provider + URL allowlist, and manually verify real email/password and Google Sign-In
- [ ] Owner creates dedicated free development project. Verify identity before linking and reviewing remote history.
- [ ] Complete hosted database, auth, isolation, storage, fitness, concurrency, private CI and deployment, device and capacity verification per [1G scope](source/PHASE_1G.md)
- [ ] Review Phase 1G and explicitly authorize 2A

### Original requirement coverage

- [ ] [M3](source/MASTER.md#3-user-authentication-and-onboarding) Private onboarding and future-effective commitments
- [ ] [M4](source/MASTER.md#4-main-dashboard) Workout-first home with optional modules
- [ ] [M5](source/MASTER.md#5-custom-workout-scheduling) Editable splits, set variants, version history and template exchange in 2B
- [ ] [M6](source/MASTER.md#6-comprehensive-exercise-library) Importable movement catalog, filters, favorites and custom movements
- [ ] [M7](source/MASTER.md#7-animated-exercise-demonstrations-and-muscle-anatomy) Reviewed loops and selectable front/back map first, advanced 3D later
- [x] [M8](source/MASTER.md#8-live-workout-tracking) Local execution, timers, substitutions and resumable drafts after online or authorized cached starts. See 1F for local evidence.
- [ ] [M9](source/MASTER.md#9-fitness-progress-analytics) Private comparisons and history, add dietary trends with nutrition
- [ ] [M11](source/MASTER.md#11-recovery-and-fatigue-management) Optional daily check-in in 1F. Adaptive advice and recovery rules remain open
- [ ] [M44](source/MASTER.md#44-application-navigation) Progressively reveal navigation, keep guild optional
- [ ] [M45](source/MASTER.md#45-required-application-screens) Deliver all screen contracts and state matrix
- [ ] [M49](source/MASTER.md#49-offline-functionality) Offline fitness implemented locally. Verify production retries and future reward reconciliation

## Phase 2 · RPG and cooperation

- [ ] [M12](source/MASTER.md#12-rpg-character-progression) XP, avatar and rank first, prestige and advanced effects later
- [ ] [M13](source/MASTER.md#13-xp-reward-system) Authoritative capped XP ledger and corrected-event handling
- [ ] [M14](source/MASTER.md#14-quests-and-achievements) Adaptive quests and achievements, secret and bounty content later
- [ ] [M15](source/MASTER.md#15-friends-and-social-system) Friends, sharing and controls first, exchange in 3, partner rooms later
- [ ] [M16](source/MASTER.md#16-fair-leaderboards) Transparent normalized boards independent of items
- [ ] [M17](source/MASTER.md#17-guild-system) Private guilds and roles first, shared spending and post later
- [ ] [M18](source/MASTER.md#18-cooperative-boss-battles-and-raids) Live phased bosses and milestones, seasonal variants later
- [ ] [M19](source/MASTER.md#19-contribution-based-reward-system) Normalize and cap individual components in every mode
- [ ] [M20](source/MASTER.md#20-loot-rarity-system) All six rarities with audited server rolls
- [ ] [M21](source/MASTER.md#21-contribution-based-loot-chests) Personal chests, transparent odds and zero exclusion
- [ ] [M22](source/MASTER.md#22-functional-item-system) Definition-driven effects and cosmetic unlocks
- [ ] [M23](source/MASTER.md#23-proxy-token-rules) One token, exact expiry, shared protection cooldown
- [ ] [M24](source/MASTER.md#24-inventory-management) Inventory lifecycle with later exchange and listing actions
- [ ] [M36](source/MASTER.md#36-economy-balancing) Simulate drops and monetary flows before tuning
- [ ] [M37](source/MASTER.md#37-character-equipment-and-cosmetics) Equip and preview, later serials and full collections
- [ ] [C1](source/CHALLENGES.md#1-challenge-modes) Solo parity and independent group lobbies
- [ ] [C2](source/CHALLENGES.md#2-challenge-types) Reusable boss and consistency reducers first, remaining types in 5
- [ ] [C3](source/CHALLENGES.md#3-individual-contribution-budgets) Equal normalized budgets across different commitments
- [ ] [C4](source/CHALLENGES.md#4-boss-scaling) Scale reachable target by roster, duration and objectives
- [ ] [C5](source/CHALLENGES.md#5-separate-personal-and-team-progression) Calculate personal and team progress separately
- [ ] [C6](source/CHALLENGES.md#6-individual-reward-distribution) Personal entitlement persists on failure
- [ ] [C7](source/CHALLENGES.md#7-cooperative-milestone-rewards) Participation-gated team milestones
- [ ] [C8](source/CHALLENGES.md#8-challenge-participation-lifecycle) Freeze commitments and roster, handle leave, pause and expiry
- [ ] [C9](source/CHALLENGES.md#9-concurrent-challenge-participation) Fan out one workout within global limits
- [ ] [C10](source/CHALLENGES.md#10-proxy-token-interaction) Exclude protection and boosters from competitive evidence
- [ ] [C11](source/CHALLENGES.md#11-challenge-ui-requirements) Expose all mode screens with sanitized participant detail
- [ ] [C12](source/CHALLENGES.md#12-database-and-architecture-updates) Share objective, settlement and entitlement engine
- [ ] [C13](source/CHALLENGES.md#13-additional-testing-requirements) Run extension acceptance scenarios

## Phase 3 · Friends economy

- [ ] [M25](source/MASTER.md#25-item-crafting-fusion-and-dismantling) Atomic Forge and dismantle, advanced fusion later
- [ ] [M26](source/MASTER.md#26-pity-system) Visible bounded pity with precise reset rules
- [ ] [M27](source/MASTER.md#27-virtual-currency-system) Two currencies and reconciled reservations
- [ ] [M28](source/MASTER.md#28-player-to-player-trading) Direct mixed offers and visible inventory requests
- [ ] [M29](source/MASTER.md#29-bargaining-and-negotiation) Immutable bargaining, messages and exact-version consent
- [ ] [M30](source/MASTER.md#30-trading-security-and-transaction-integrity) Atomic execution with replay and concurrency safety
- [ ] [M31](source/MASTER.md#31-item-gifting) Friend gifts preserve limits and clocks
- [ ] [M35](source/MASTER.md#35-npc-merchant) Limited rotating stock to support small groups

## Phase 4 · Nutrition

- [ ] [M10](source/MASTER.md#10-indian-centric-nutrition-system) Regional meals, household measures, recipes, budgets and groceries

## Phase 5 · Expansions

- [ ] [M32](source/MASTER.md#32-marketplace--the-bazaar) Scoped listings, barter, wanted and wishlist alerts
- [ ] [M33](source/MASTER.md#33-dynamic-item-economy) Observed prices and manipulation controls
- [ ] [M34](source/MASTER.md#34-auction-house) Escrow, bid reserves, refunds and single settlement
- [ ] [M38](source/MASTER.md#38-skill-trees) Independent goal-appropriate skill branches
- [ ] [M39](source/MASTER.md#39-seasonal-events-and-prestige) Seasonal resets preserve permanent progress
- [ ] [M40](source/MASTER.md#40-additional-rpg-and-social-mechanics) Retain every listed expansion, pull trade essentials into 3

## Phase 6 · Assistance

- [ ] [M41](source/MASTER.md#41-ai-and-machine-learning-features) Explainable planning, logging, pose and food analysis

## Phase 7 · Research

- [ ] Validate pose and exercise-specific counting on device
- [ ] Validate regional meal recognition and uncertainty
- [ ] Profile licensed 3D anatomy, layers, rotation, zoom and activation with 2D fallback

## Evidence

Phase 0B local verification on 2026-12-28 in the working tree, no commit created. See [completion report](PHASE_0B.md). See [review brief](PROJECT_CONTEXT.md) for environment. Use [testing strategy](TESTING.md) before checking cases below.

## M50 verification cases

- [ ] A three-day user can fairly compete with a seven-day user.
- [ ] Duplicate workout submissions do not award duplicate XP.
- [ ] Proxy tokens expire after exactly 14 days.
- [ ] Proxy tokens cannot stack beyond their configured limit.
- [ ] Trading does not reset item expiration.
- [ ] Gifting does not reset item expiration.
- [ ] Proxy activation does not create a workout record.
- [ ] Equivalent protection items cannot bypass shared cooldowns.
- [ ] Expired items cannot be activated.
- [ ] Expired items cannot be traded.
- [ ] Expired items cannot be purchased.
- [ ] Two simultaneous trades cannot transfer the same item twice.
- [ ] Currency cannot be spent twice.
- [ ] Trade counteroffers invalidate previous acceptances.
- [ ] Both users must accept the same offer version.
- [ ] Failed trades do not partially transfer assets.
- [ ] Crafting cannot duplicate items.
- [ ] Auction bids reserve currency correctly.
- [ ] Outbid users receive their reserved currency back.
- [ ] Auction settlement cannot execute twice.
- [ ] Loot probabilities match configured distributions within appropriate statistical tolerances.
- [ ] Pity counters operate correctly.
- [ ] Loot Duplicators cannot create recursive reward loops.
- [ ] Private body measurements remain private.
- [ ] Progress photographs cannot be accessed by unauthorized users.
- [ ] Offline synchronization does not duplicate rewards.
- [ ] Nutrition estimates are clearly distinguished from exact measurements.
- [ ] Rest days do not break eligible streaks.
- [ ] Illness and recovery mechanisms do not require lucky loot drops.

## C13 verification cases

- [ ] Solo players can earn every standard rarity tier.
- [ ] Users with different weekly commitments receive fair contribution budgets.
- [ ] One squad member cannot complete the entire team's contribution.
- [ ] Additional workouts cannot bypass personal contribution caps.
- [ ] Inactive participants do not receive equal rewards.
- [ ] Active participants retain earned personal rewards when a team challenge fails.
- [ ] Team rewards require appropriate participation.
- [ ] Proxy Tokens cannot contribute boss damage.
- [ ] XP multipliers cannot inflate contribution.
- [ ] A single workout does not generate duplicate base XP.
- [ ] Concurrent challenges cannot create unlimited rewards.
- [ ] Mid-challenge commitment changes cannot manipulate contribution.
- [ ] Participant removal cannot retroactively inflate completion.
- [ ] Challenge rewards cannot be claimed twice.
- [ ] Challenge settlement cannot execute twice.

## Production release checklist · S1–S6

Planning completed in D13–D15. All implementation, external validation and release approvals below remain open. Require evidence with owner, environment, build, observed metrics and unresolved exceptions at every gate.

### Prototype and private alpha · 5–10

- [ ] Record actual Codex-assisted hours by package, expert work and blocked time. Reforecast after the working offline prototype.
- [ ] Isolate development, staging and production credentials, projects, mail, buckets and telemetry. Verify hosted identity, custom SMTP, enrollment controls, recovery and RLS.
- [ ] Ship private export/deletion, redacted errors, access audit, shared rate limits and per-environment flags with server enforcement.
- [ ] Verify incremental migration, deployment rollback and backup restore including object storage, deletion tombstones and recovery timings.
- [ ] Measure baseline 10-user flow and cost. Resolve age, consent, hosting region, rights, moderation ownership and incident response before personal data.

### Closed beta · 25–50

- [ ] Require scoped admin roles, MFA, grant expiry, deny self-approval and verify tamper-evident audit and sensitive read trail.
- [ ] Deliver user management, blocking, reporting, appeals, support cases, safety holds and moderator queues. Verify revocation and feedback.
- [ ] Deliver approved versions of item, loot probability, challenge difficulty/type and reward limit editors with simulation and effective windows.
- [ ] Exercise trusted rolls, caps, idempotent grants, failed team settlement and safe recovery. Load 50 users with multiple subscriptions.
- [ ] Automate dependency, secret, static, RLS, privilege, privacy, session, rate-limit and isolation checks with release gates.

### Expanded beta · 100–250

- [ ] Verify cursor pagination, index usage under RLS, connection budget, shared cache separation, bounded jobs and live subscription revocation.
- [ ] Enable suspicious trading review, failed receipt inspection and controlled replay. Race currency spends, item transfers, counteroffers, holds and corrections.
- [ ] Deliver source/sink and loot monitoring with policy segmentation, ledger reconciliation, anomaly review and emergency pause.
- [ ] Prove operator changes require reason, independent approval and immutable receipt. Test compensation, member notification and no silent edits.
- [ ] Exercise PITR or equivalent before transfers, reconcile recovery and rollback, run 100–200 user tests and record remediation.

### Public V1 and future

- [ ] Complete exercise and nutrition publishing controls, seasonal scheduling, audited feature switches, usage, health and cost views.
- [ ] Test 1,000 registered fixtures, representative 300–500 DAU traffic, 200 sustained users, 300 burst, reconnect and soak. Compare against actual cohort telemetry.
- [ ] Recheck quotas, budget, email throughput, disk forecast, media egress and operator coverage. Review security findings and incident drill before staged signup.
- [ ] Retest 10,000+ data and independent traffic scenarios. Approve measured scaling changes and retain all expansion and research commitments.




