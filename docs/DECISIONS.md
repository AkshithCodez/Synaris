# Decision register · architecture approved, Phase 0B only

Confirmed by M and C: independent fitness, optional nutrition, protected game streak distinct from attendance, configurable balance, no purchased power, authoritative online economy, normalized participation, Solo access through every standard rarity and personal grants even on defeat. C supersedes guild-only interpretations and M21's ambiguous zero threshold. Proxy 336 hours and one held are hard rules. No approval of proposed defaults is implied.

| ID | Proposal and reason | Decision needed before |
|---|---|---|
| D01 | Keep Synaris as repo label. Configurable brand and original art. Start with a private adult friends pilot to narrow moderation exposure. | Public name, languages, country, age eligibility, consent, retention and distribution before enrollment |
| D02 | Next.js PWA and Supabase modular monolith. Delay Capacitor until storage, notification and background tests. | Confirm web versus immediate native, hosting region, budget and device targets before scaffold |
| D03 | Monday local snapshots, reward grace 24h, private corrections after cutoff. Equalized weekly XP plus capped bonuses. | Approve qualifying sets, missed slot policy, PR review, time-zone changes, late disputes and XP parity before scoring |
| D04 | Fixed locked roster, extension by consent, private continuation on medical pause. No retroactive denominator edits. | Approve continuation compensation, deadlines, exits, cancellation and safety moderation before team launch |
| D05 | One active per mode, five funded starts per settlement week, .30 team gate, equal caps and default full-team HP. | Simulate inactive members, partial weeks, milestone allowances and difficulty before tuning |
| D06 | Legend at 101, fixed participation material, shared pity on openings 9/21, nonrecursive bonus, no initial auction extensions. | Approve odds, pool eligibility, duplicate conversions, cooldowns, stock, fees, limits, escrow and trade eligibility after simulation |
| D07 | Commission loops and stage metadata separately. Permissioned regional nutrition sources. | Confirm content budget, trainers, dietitian, licensing, formulas and validation population before publishing |
| D08 | Play tab with guild nested, opt-in nutrition, on-device camera preferred. | Test navigation and accessibility with solo and guild users. Confirm AI consent, model rights and accuracy thresholds before inference |

For each resolution append date, approver, alternatives, rationale, affected M/C clauses, changed files, effective rule version and migration impact. Mark superseded decisions explicitly.

## 2026-12-28 · Phase 0B approval

- D09 (owner, M1/43–46, C11) supersedes the open stack, naming and navigation parts of D01/02/08. Use Synaris, one Next.js PWA and Supabase, then IndexedDB for workout data, Realtime for play, Capacitor for Android, FastAPI and Three.js when their phases arrive. Home, Train, Progress, Play and Nutrition remain visible. Nest all RPG and social systems under Play. Small friends pilot. No Phase 1 authorization. See architecture, UI specification and roadmap.
- D10 (implementation, M3/47/48) uses email OTP with closed signup by default, server-only cookies and a single profiles table keyed directly to auth.users. This defers a separate pseudonymous account layer until retention or game obligations require it. Migration 20261228000100. No health fields yet. See schema and development guide.
- D11 (implementation, M46/49) uses one npm package, checked-in shadcn-style components and a public offline fallback. Defer multi-package boundaries and private offline records. Use isolated PGlite and loopback provider fixtures for credential-free CI. No production bypass.
- D12 (owner clarification, M19/23/36 and C3–10) requires separate solo and cooperative formulas, independent caps, scaling, protected streak and global reward gates before RPG implementation. See game mechanics. All tuning remains pending. No runtime game rules or migrations in 0B.

## 2026-12-28 · Audience correction and production planning

- D13 (owner, S1–S2) supersedes any friends-only interpretation of D01/D09. Friends test the alpha. Target a public fitness RPG, provisionally 5–10 → 25–50 → 100–250 → up to 1,000 registered, 300–500 DAU and 100–200 peak concurrent, with 10,000+ growth. Keep the modular monolith and approved stack. No automatic public signup change or capacity claim. See product, architecture and capacity plans.
- D14 (owner, S3–S5) requires accountable administrators, moderation, security automation, observed performance and recoverability. New admin and operational specifications supplement UI, schema, security, testing and API. Proposed approval quorum, retention, spend limits, SLOs and recovery objectives require operator review. No admin rights, migrations, purchases or deployment changes in this revision.
- D15 (estimate, S6) replaces the old single timeline with cumulative active person-hours and stage gates from current 0B. Milestone packaging is proposed and preserves all M and C scope. Reforecast using measured work. Owner approval still required before Phase 1.

## 2026-12-28 · Phase 1A authorization

D16 (owner) accepts Phase 0B and the 1,000-user production plan. Authorizes hosted integration where access permits and 1A only. See [Phase 1 brief](source/PHASE_1.md). Preserve all prior scope. No paid infrastructure or 1B implementation. Track observed time and separate live evidence from local fixtures.

D17 (1A implementation) uses a single atomic completion save and private owner-only tables. Opt-in exact username lookup returns identity only. Store canonical metric values. Maintenance excludes fat loss and muscle gain, all other combinations allowed. The first saved device time zone defines Monday boundaries. Commitment changes apply next week. Age 13–120 and 5–300 minute session bounds are provisional input validation, not eligibility or medical advice. Confirm age and consent rules before enrollment. No separate draft persistence on reload.

D18 (owner) handles project selection and hosted setup manually. No remote link, provisioning, credential writes or cloud migrations performed in 1A. Follow [development guide](DEVELOPMENT.md).

D19 (owner, 2026-12-28) accepts Phase 1A and authorizes the [exercise library only](source/PHASE_1B.md). Hosted Supabase remains pending. No scheduling, logging or RPG work. The minimum enrollment age remains unresolved. Do not enroll minors before establishing age-appropriate privacy, consent, fitness safety and social interaction policies. The current profile input bounds do not grant eligibility.

D20 (1B implementation) selects an authenticated library with stable text keys, indexed arrays checked against controlled terms, and private per-owner activity. Only project-original content ships. Approval indicates local catalog inclusion, with expert review pending. Free-text injuries or restrictions suppress all personalized substitutions. See [the report](PHASE_1B.md).

D21 (owner, 2026-12-28) approves 1B locally and [Phase 1C only](source/PHASE_1C.md). M5 planning is in scope. M6/M7 coverage, professional review and media rights checks remain open. No hosted work, logging, rewards or offline synchronization. D19 age safeguards continue.

D22 (1C implementation) uses private versioned copies. Selecting a reusable workout copies a snapshot into a plan. Edits never cascade. Scheduling a version is explicit. The latest start on or before a date wins, with the higher owner sequence breaking ties. A temporary swap ends Sunday. Profile time zone and commitments stay authoritative. M5 sharing and AI remain later work.

D23 (proposed for later attendance review) displays recovery separately. A future qualifying recovery day may count once toward attendance only after an explicitly completed recovery session meets the reviewed activity criteria in effect for that week. Planning, rest and elapsed calendar dates confer no credit. Never infer a missed or completed day from a schedule. No rewards or attendance changes in 1C.

D24 (owner, 2026-12-28) approves the 1C local builder and authorizes [Phase 1D only](source/PHASE_1D.md), covering M8 and the history needed by logging. Hosted configuration stays with the owner. The catalog, demonstration and professional review gates remain open. No 1E analytics, 1F sync or RPG settlement.

D25 (1D implementation) requires online sign-in and a server-confirmed start to freeze the source, profile zone and commitment. One open session per account. Sets are saved in owner-scoped IndexedDB on the device until finalization. No offline sign-in, service-worker caching of private pages or multi-device merge. Original targets and actual sets remain separate. Public starter content is unchanged.

D26 (1D implementation) appends immutable revisions and one transactional event per finish, correction or deletion. Personal records are derived on demand from current, nondeleted revisions. D23 recovery eligibility remains open. A partial or completed record is evidence for future assessment only. [Proposed attendance rules](PHASE_1D.md) require a unique user/day decision across sessions.

D27 (owner, 2026-12-28) approves 1D and authorizes [1E personal progress only](source/PHASE_1E.md). M9 nutrition, recovery, AI, RPG and general offline sync stay deferred. Enrollment and photograph policies remain unresolved. Hosted changes stay with the owner.

D28 (1E implementation) uses one owner-only database snapshot and shared TypeScript aggregations. Reuse workout_scores for records and estimated singles. Use native responsive SVG, HTML tables and buttons without a new chart dependency. Fitness profile changes append a weight when the stored value changes. After deleting the last historical weight, keep the required profile field visibly distinct. No BMI, derived body composition or universal score.

D29 (1E privacy gate) defaults photographs off and restricts authorization to a server-only flag plus individually approved IDs. The optional bucket denies direct client access. A narrowly scoped application route checks the current user before every private download. Photo paths use server-derived owner IDs, dates, view labels and random identifiers. No hosted provisioning or enrollment performed.

D30 (owner, 2026-12-28) approves 1E locally and authorizes [Phase 1F](source/PHASE_1F.md) only. M8/M9/M49 extend D25 to trusted-device offline starts. Hosted work remains pending. Stop before 2A.

D31 (1F) upgrades the existing owner-keyed draft database in place. Keep an optional seven-day private snapshot on trusted devices and a durable command queue. Public worker caches only a generic shell and static assets. No offline plan editing, photo access, server credentials, competitive eligibility or settlement. Record client times separately and preserve the server event sequence.

D32 (owner, 2026-12-28) approves 1F locally and inserts [1G](source/PHASE_1G.md) before 2A, superseding the direct 1F-to-2A review gate. Verify M8/M9/M49 against real hosted services before game work. Begin with repository audit only. Account steps require owner action and verification one at a time. No paid resources without approval.

## 2026-12-29 · Phase 1G authentication upgrade

- D33 (owner, M3/47/48, supersedes D10 OTP-only primary auth) replaces email OTP-only primary authentication with email/password and Google Sign-In (Supabase Auth PKCE via `/auth/google` and `/auth/callback`), keeping email OTP only as an optional fallback. Keeps `ALLOW_SIGNUP=false` by default, private emails strictly inside `auth.users`, and public player identity separated via unique case-insensitive `username`. Adds forward-only migration `20261229000100_auth_hardening.sql` (not auto-deployed to hosted DB) for idempotent profile creation, reserved username constraints, and authenticated-only `check_username_available(text)`. Adds `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, and `/settings/security`. Account deletion UI verifies identity and confirmation without exposing service-role credentials; automated erasure requires a future privileged endpoint. Two-factor authentication (MFA) and Apple Sign-In remain documented future enhancements.
