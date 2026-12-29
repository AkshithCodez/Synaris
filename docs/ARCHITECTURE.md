# System architecture · proposed

Use a modular monolith. One TypeScript deployment and one Postgres transaction boundary fit a staged public launch and simplify locking. Avoid separate game, market and event services. Split workers only for measured queue delay, compute or data isolation.

```mermaid
flowchart LR
  UI[React mobile PWA] <--> Local[IndexedDB sessions and outbox]
  UI --> Auth[Supabase Auth]
  UI --> API[Next.js API]
  API --> Fit[Private fitness and nutrition]
  Fit --> Events[Durable eligibility outbox]
  Events --> Game[XP quests and challenge engine]
  Game --> Claims[Entitlements and chests]
  Claims --> Assets[Items and wallets]
  Assets <--> Exchange[Trade forge market]
  API --> Social[Friends guilds moderation]
  Social --> Game
  API --> Storage[Private media]
  Game --> Views[Redacted read models]
  Views --> RT[Realtime invalidation]
  RT --> UI
```

Arrows show data or calls. Social supplies permissions only for relevant modes. Fitness is the sole writer of real records. Game receives a pseudonymous actor, qualifying slot, effective time, revision, objective units and validation status. No health notes or loads. An outage in game processing leaves fitness usable and displays pending rewards.

## Boundaries and dependencies

- Phase 0B uses one root npm package with src/app (Next.js App Router, React, Tailwind), src/components/ui (shadcn-compatible source), src/lib (server boundaries and utilities), supabase/migrations, tests/browser and PostgreSQL tests. Extract packages when another consumer exists. Keep the offline logger client-rendered and free of server actions. Recharts with equivalent tables. npm lockfile and local TypeScript. Avoid shared client imports of authoritative code.
- Web first on Vercel with nearby Supabase Auth, Postgres, Storage and Realtime. Validate region, latency, pool limits, backup options, cost, job cadence and data handling before choosing hosts. Use small scheduled batches and transaction-scoped DB functions. Move continuous consumers to a managed worker if measured backlog grows. A static export cannot host the dynamic API. A later Capacitor shell should bundle a static client using shared components and a remote HTTPS API. Test deep links, tokens, timers and local persistence on device. [Next deployment modes](https://nextjs.org/docs/app/getting-started/deploying) · [Capacitor configuration](https://capacitorjs.com/docs/config)
- Identity, authorization, clocks, config and dedupe precede all writes. Licensed catalog → immutable plan versions → scheduled slots → performed sets → analytics and eligibility. Recovery windows affect eligibility only. Friend visibility precedes templates and team invitations. Guild membership is a scope adapter. Quests and normalized events feed the shared engine. Settlement → entitlement → chest → roll → inventory. Inventory and ledger precede barter, crafting, escrow and listings. Nutrition has its own provenance and consent. ML consumes permissioned projections only.
- Consumers lease outbox rows with bounded retry, unique consumer receipts and dead-letter review. Recompute from current eligible facts when revisions arrive out of order. Commit projection, receipt and notification together. Realtime carries resource ID and revision on private channels. Fetch authorized state after gaps, reconnect or missed broadcasts. Never drive rewards from push delivery.
- Cache only versioned public shell and cleared assets in service worker. Partition private IndexedDB by account with explicit trusted-device choice, minimize offline fields and hide on logout. Persist session and queued revision together after each change. Keep stable UUIDs across retries. Store rest deadline and pause intervals instead of counting background ticks. Show storage failures immediately and offer export before discard. No offline economic commands.
- Sync oldest dependent changes first on foreground, manual retry or connectivity. Refresh auth, reject account mismatch, back off with jitter. Auto-merge disjoint set IDs only against common base. Same-field edits, delete/edit and divergent finishes require a side-by-side choice and new revision. Retain local copy until acknowledgement. Test OS eviction, quota, clock drift, travel and app updates. Browser storage loss before sync remains a risk.
- Deploy additive migrations before readers then writers. Disable through server flags, drain old jobs and retain old rule versions. Track sync age, conflict rate, worker lag, lock waits, claim errors and ledger imbalance without health fields. Restore isolated backups and reconcile receipts before resuming exchange. Index before partitioning. Consider partitioning large append logs only after query measurements.

## Production evolution · D13

The alpha is a cohort within a public product. Retain Next.js, React, strict TypeScript, Tailwind, shadcn/ui, Supabase Postgres/Auth/Realtime/Storage and IndexedDB in one modular monolith. PWA first, Capacitor later. FastAPI remains conditional on ML needs and Three.js on measured device budgets. No cluster orchestration or service split on account count alone. [Workload, vendor limits and costs](CAPACITY.md) · [Operations](OPERATIONS.md) · [Admin controls](ADMINISTRATION.md).

- Stateless web requests go to a deployment region near Postgres. Keep authorization in the data-access layer and protected commands. No local mutable balance, global session cache, long-lived web worker or per-user DB connection. Apply shared abuse limits across replicas.
- Prefer Supabase HTTP data API plus narrow SQL functions for atomic work. If a future worker needs SQL directly, bound its connection pool and use transaction mode for short serverless transactions with prepared statements disabled. Migrations use an appropriate direct or session connection. Bound total pools across replicas with operator and platform headroom. [Supabase connection guidance](https://supabase.com/docs/guides/database/connecting-to-postgres)
- Seek by indexed cursor for feeds, ledger, inbox and history. Filter by audience and owner in SQL before limiting. Select projections, batch related reads, avoid per-participant lookups and full-table leaderboard sorts. Cache immutable licensed public assets by version and use short TTL for public catalogs with rights revocation. Never share cached identity, health, balance, admin or entitlement results. Refresh stale summaries on reconnect.
- Direct authorized private object transfers bypass function body limits. Bound upload sizes, quarantine pending inspection, verify ownership and strip metadata. Stream only approved media variants. Enforce limits per account and batch.
- Prefer one authorized multiplexed Realtime client per active browser context, join only visible rooms, coalesce invalidations and unsubscribe on exit. Keep HTTP-only Auth cookies. Before enabling browser Realtime, review a supported scoped authorization flow and revocation model, including role changes. Never expose server credentials. If client token exposure cannot be safely scoped, use authorized short polling until reviewed. On overload disable presence, back off reconnects with jitter and reconcile by revision.
- Scheduled bounded jobs process outbox, settlement, exports, retention and moderation tasks. Use indexed due times, short leases with fencing, SKIP LOCKED selection, separate fairness budgets per queue, exponential retry and a limited dead-letter path. Commit receipt and effect atomically. Reclaim after crashes. Avoid singleton assumptions when scaling horizontally.
- Add /admin as a separately authorized module in the same deployment. No generic privileged CRUD or independent balance source. Use domain commands, append-only audit and aggregate read models. Measure pool waits, contention and cost before changing topology.

## Schedule snapshots and future offline execution

The server resolves a profile-local date to one assignment, plan revision and ordered movement array. For 1D, pin that resolved occurrence before starting a session. A future IndexedDB record should carry schema version, subject, local date and IANA zone, assignment sequence, plan UUID and revision, source weekday, movement IDs and revisions, canonical targets and block metadata. Position within this immutable snapshot distinguishes repeated exercises. Allocate a separate session UUID and persist actual sets independently. Never re-resolve a started session against a newer plan. Keep commitment and challenge snapshots separate, partition device data by subject, and reconcile queued changes idempotently. Phase 1C performs online planning only.

## Phase 1D live execution

Online start pins today's occurrence or selected source. Freestyle requires no plan. The client persists canonical values immediately on edits in a single account-specific IndexedDB record. The record holds a monotonic local stamp and the session revision. Finalization first stores the pending command and its request ID, then sends it. The page retries when connectivity returns or a pending draft is recovered. A successful database response clears the device record. A rejected validation returns the user to editing. A revision conflict never auto-merges.

This phase implements a single pending workout, not general background synchronization. The next offline phase can migrate the versioned database to a queue keyed by owner, session and command. Preserve command IDs, compare-and-swap writes, base revisions, work/rest timestamps, immutable source references and account isolation.

## Personal progress

A single stable SQL read uses the caller's RLS context and existing owner/date indexes. Postgres scores each session using the 1D record function and compares scores against earlier workouts. The application receives one per-account projection. Shared TypeScript selectors compute arbitrary ranges without a new network round trip for each tab. There is no shared analytics cache. The projection grows with personal history. Profile long histories and network payloads before beta. Move to range slices and revision-aware summaries if measurements justify that cost.

Phase 1F refreshes confirmed measurements by stable ID and revision. Queued edits use durable command IDs, conflict handling and explicit pending markers. Today only server-confirmed values enter charts. Pending workouts and in-memory measurement forms are excluded.

## Phase 1F supersedes draft-only operation

```mermaid
flowchart LR
  A[Anonymous shell] --> B[Trusted device check]
  B --> C[Owner snapshot]
  C --> D[Live logger and private forms]
  D --> E[IndexedDB draft and command queue]
  E --> F[Authenticated POST]
  F --> G[Owner lock and replay check]
  G --> H[Workout revisions and events]
  G --> I[Measurements and recovery]
  H --> J[Refresh confirmed snapshot]
  I --> J
  J --> C
```

The same IndexedDB database upgrades from 1 to 2. Preserve stamped draft writes. Move frozen commands into an owner queue and delete the matching draft in the same local transaction. Serialize drains via Web Locks when present. Server correctness depends on unique constraints, revision checks and database transactions even if a browser lacks locks. No service worker holds credentials. Pull on open, foreground, manual request and reconnect. No global subscriptions. [Scope and limitations](PHASE_1F.md).

## Phase 1G authentication flow

- Primary auth routes: `/login` (email/password, Google Sign-In, optional OTP fallback), `/signup` (gated by `ALLOW_SIGNUP`), `/verify-email` (resend with 60s cooldown), `/forgot-password`, `/reset-password` (protected), `/auth/google` (PKCE OAuth initiation GET route), `/auth/callback` (PKCE code exchange for OAuth, email verification and recovery), and `/settings/security` (private email view, password change/recovery, connected methods, local/global logout, deletion confirmation).
- All auth redirects pass through `safeRedirectPath` (`src/lib/auth-validation.ts`). New or incomplete users route to `/onboarding`; existing users route to their intended protected path or `/`.
- OAuth callback URL construction (`getAuthCallbackUrl`) isolates origin/path so future Capacitor Android/iOS deep-link handling can swap the redirect URI cleanly without altering auth logic.
