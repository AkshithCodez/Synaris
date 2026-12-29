# Verification strategy

This is a plan. [Master checklist](MASTER_CHECKLIST.md) carries every M50 and C13 critical scenario. Use deterministic synthetic fixtures in isolated databases, no production personal data. A passing UI demo alone cannot verify backend invariants.

| Layer | Fixtures and assertions | Gate |
|---|---|---|
| Unit and property | Generated weekly commitments 3–7, plan versions, missed days, mixed units, partial goals and time zones. Verify score monotonicity, ceilings, exact threshold boundaries, XP curve, expiry and conservation. | Each change |
| Schema and RLS | Migrate from clean and prior snapshot. Test anonymous, owner, stranger, friend, blocked, participant, former admin and worker across direct reads, joins, mutations, functions, storage and channels. Attempt ownership reassignment. | Each migration |
| API integration | Invalid credentials, malformed body, duplicate key with changed payload, same event with new key, stale versions, pagination, revoked permissions, retry after commit. Assert status, receipts and DB deltas. | Each change |
| Offline and lifecycle | Kill before and after local commit, reconnect twice, conflicting edits on two devices, clock skew, travel, account switch, quota, upgrade, server unavailable and reconnect across grace. | Before pilot and shell upgrades |
| End to end | New account → plan → session → progress with all flags off. Repeat with five active modes, defeat, claim, open, equip, counter and settle. Verify privacy from second account throughout. | Release |
| Mobile and accessibility | Browser automation plus real iOS and Android, narrow screens, landscape, large text, reduced motion, keyboard, screen readers, non-color cues, rest timer backgrounding, slow media. | Every changed screen |
| Transaction races | Barrier-start two independent DB sessions for same claim, offer vs counter, two gifts, buy vs expiry, craft vs equip, outbid vs close and duplicate workers. Inject failure after each write. | No partial transfer, duplicate receipt, orphan hold or negative player balance |
| Operations | Replay dead letters, restore backup, revoke keys, test rollback flags and deletion propagation. Reconcile balances, locked assets, XP and entitlements against journals. | Before enabling economic writes |
| Nutrition and AI | Weighed recipe fixtures, missing oil, changed serving conversions, conflicting allergies, uncertain voice, revoked camera consent and low confidence. | Manual fallback, no unsafe automatic action or unconfirmed log |

## Golden examples

- Compare 3/3, 4/5 and 4/7 as 100%, 80% and approximately 57%. Equal fractions tie. Check 0, first positive unit and just below, exactly on and above each 30/60/80/95% threshold.
- Four equal budgets, three perfect participants and one inactive produce 3,000/4,000, three Diamond grants, no fourth chest and no victory. Replay after departure, pause and roster edit attempt. Same source across five modes yields one base entry and at most one effective credit per assigned objective.
- Token at T + 336h minus one millisecond eligible, at T + 336h invalid, even across DST and ownership transfer. Test alternate protection before, at and after rolling cooldown. No fake workout, damage or competitive delta.
- Trade v1 at 150 Gold → v2 at 200 plus potion → v3 at 175 plus potion. Reject stale v2 despite old acceptance. Conflict with simultaneous listing and check total funds including fees and timestamp preservation.

## Balance experiments before locking numbers

Enumerate all 10,000 intervals for each generated effective distribution. Check zero-weight outcomes unreachable. For stochastic integration, sample independent draws per fixed policy with reproducible test seeds, size trials for at least 100 expected occurrences of the rarest nonzero tier. Use predeclared simultaneous binomial confidence intervals with multiple-test adjustment. Separately test stateful streaks around pity guarantees, overlapping floors, bonus exclusions and season transitions. Never seed production rolls from clients.

Simulate small friend groups, inactive rosters and larger cohorts over multiple seasons. Vary commitment, dropout, illness, market participation, caps, stock, crafting, trade fees and multi-mode overlap. Compare time to first useful item, reward variance by commitment at equal completion, rarity scarcity, unused balances, source/sink ratio, concentration, trade liquidity and expiry loss. Include coordinated farming and no-trade scenarios. Reject positive unlimited cycles, solo exclusion, unsafe incentives and unbounded issuance. Record assumptions, seeds, policy hash, distributions and proposed changes for review.

## Local suite available in 0B

Run npm run validate then npm run test:e2e with a Playwright browser installed. [Setup](DEVELOPMENT.md) describes the isolated providers. [Results](PHASE_0B.md) separate executed tests from future cases.

## Capacity and release verification protocol

Planned work. Local Phase 0B fixture results do not prove any scale target. Use a dedicated isolated staging deployment with region, compute, indexes, policies and representative data matching the candidate release. Use synthetic identities and a mail sink. Never stress production or send bulk real OTPs. Confirm provider testing terms, traffic budget, stop authority and cleanup first.

1. Generate 1,000 registered accounts, skewed histories, stale and revoked roles, a popular guild, private photos represented by safe test objects, competing offers and delayed receipts. Repeat with 10,000 accounts at fixed concurrency to isolate data growth. Seed only enabled domains. Verify expected balances and row counts independently.
2. Use a reproducible HTTP load runner such as k6 plus a scoped WebSocket client. Model 40% history/catalog reads, 20% progress/boards, 20% sync, 10% social and 10% claims/exchange. Adjust by measured traffic. Account for 5–10 alpha, 25–50 closed beta and 100–250 expanded registrations. Ramp active users 10 → 50 → 100 → 200 with 10-minute steps. Run 200 users at 40 requests/s for one hour, burst 300 at 120 requests/s for five minutes and soak four hours at expected peak. Run cold and warm. Use independent arrival-rate checks so slow responses cannot hide overload.
3. Simulate 300 sockets, hot-room fan-out, join churn, revocation and missed pushes. Disconnect 200 users and replay queued edits with duplicates across settlement cutoff. Race two workers on the same grant, one item through gift/trade/list, bid refunds, pity and version changes. Inject worker crashes, dead letters, deployment overlap and dependency timeouts. Confirm no lost acknowledged writes and no duplicate rewards.
4. Proposed steady gates per critical route at 200 users: p95 reads ≤400 ms, p95 commands ≤800 ms, p99 commands ≤2 s, unexpected errors <0.5%, no sustained pool growth, p95 committed update visible ≤3 s, p95 eligible queue age ≤30 s. Measure transfer bytes and cold starts separately. Record expected denials and throttles separately and fail if legitimate sessions are systematically throttled. After a burst drain backlog within five minutes, honoring backoff. Stop immediately on any cross-user exposure, wrong balance, duplicate effect or missing privileged audit. Pause overload tests on uncontrolled cost or sustained saturation.
5. Record build SHA, schema, policy versions, region, test seed, load script revision, arrival and completion rates, latencies, retries, DB plans and pool usage, lock waits, Realtime billing, throughput, queue age, errors, cost projection and before/after invariants. Compare actual DAU and busiest periods at each cohort gate. Repeat after material changes. Mark unrun cases explicitly. Require named sign-off before expansion.

### Automated security and operational gates

- On pull requests run dependency, secret and static checks, migration grant and RLS matrix, ownership, session expiry, origin rejection, boundary validation and sanitized logging tests. Fail on new unresolved critical issues. Verify absence of secrets and personal data in client artifacts, service worker caches and traces.
- Before release run separate staging tests for live Auth, signed URL expiry, block/revoke propagation, cross-replica limits, export isolation, deletion and restored tombstones. Verify admin self-approval denial, stale revision rejection, audited correction conservation, disabled-feature enforcement and fail-closed audit outages.
- Exercise canary rollback across mixed app versions, backup restoration including Storage and ledger reconciliation. Measure actual recovery against [objectives](OPERATIONS.md). Rollout stops on integrity failures even at low traffic. No automated scanning or hosted load run was performed for this documentation update.

## Exercise checks

Run npm run validate then npm run test:e2e following [development setup](DEVELOPMENT.md). Catalog drift, invalid records, SQL permissions, repeat imports, substitutions and browser flows are covered locally. On the dedicated hosted development project verify 54 entries with a fresh account, search DB curl, favorite one entry and create a private movement. Confirm a second account cannot open the private link or see the first account's activity. Test archive, refresh and sign-out. Check query plans and latency with realistic volume before beta.

## Phase 1C

Run npm run validate and then npm run test:e2e. The training SQL suite covers owner policy boundaries, stale submissions, version retention, future commitment changes, local civil dates, reactivation, overlapping swaps, custom movement archive, rejection of invalid targets and unauthorized starter mutations, and reverse/reapply. The browser uses an isolated account and real migrated embedded database behind the Auth/REST fixture. Exercise both week-level and movement-level preview buttons.

Before hosted enrollment, repeat the flow on two real accounts in a dedicated development project. Check that account B cannot read or activate A's version, a second tab cannot overwrite an intervening edit, a private movement stays private after copying a workout, an archived plan retains history, and the next local Monday applies the expected commitment. Stage actual simultaneous requests, date rollovers, accessibility with assistive technology and latency tests separately.

## Phase 1D

Run npm run validate and npm run test:e2e. [Model tests](../tests/live.test.mjs) simulate time jumps and pauses, including an expired background timer. [Embedded PostgreSQL tests](../tests/workout.test.mjs) cover all sources, schedule edits after starting, authenticated scopes, invalid fields, rollback, prior results, duplicate commands, stale revisions, event uniqueness, record recalculation and deletion. [Browser tests](../tests/browser/workout.spec.ts) use an isolated test account. A Monday-through-Sunday plan is not required for freestyle.

Hosted checks remain manual. Test real sign-in, deny a different owner direct row reads and writes, and race two completion requests on separate connections. Verify exactly one completion outbox entry using authorized server access. Reopen on a real phone after a background period, attempt refresh without networking, confirm the generic offline page, then reconnect and check the restored draft. Exercise sign-out and account switching, storage eviction, vibration, audio restrictions and device time changes before release. Load-test long histories and aggregate queries with representative per-user volume.

## Phase 1E

Run npm run validate and npm run test:e2e. Progress tests cover owner boundaries, history and corrections, comparisons, calendar and aggregation, optional image processing and simulated Storage policy enforcement. Edge uses a dedicated synthetic account for viewport checks, axe and interactions. Require hosted negative-access tests, actual device and assistive technology review, and production-shaped query and transfer measurements before rollout.

## Phase 1F

[Queue and database tests](../tests/sync.test.mjs) and [device journey](../tests/browser/device.spec.ts) exercise failure paths with local fixtures. Use production builds for worker tests and a clean browser context per scenario. [Manual gates](DEVELOPMENT.md#phase-1f-verification-by-the-owner) include independent hosted connections, installed-device upgrades, accessibility and real storage pressure. Simulated stale writes are distinct from database concurrency tests.

## Phase 1G authentication upgrade

Run `npm run validate` then `npm run test:e2e`. [Auth tests](../tests/auth.test.mjs) cover email/password validation, password strength, open-redirect and auth-loop prevention, reserved username protection, idempotent profile creation, `check_username_available(text)` grants and case-insensitive uniqueness, and migration rollback/reapply. [Auth browser tests](../tests/browser/auth.spec.ts) cover login/password visibility toggle, invalid credentials, Google OAuth PKCE callback and cancellation handling, closed registration gate, forgot password, verify-email resend cooldown, security settings, global sign-out, protected `?next=` redirects and axe accessibility. Real hosted Google OAuth and email delivery remain manual verification checks against `Synaris-dev`.
