# Production operations and release gates

Proposed controls for subsequent implementation. The current Phase 0B application has no deployed monitoring, administered control plane or validated recovery environment.

## Environments and release

- Local development uses synthetic fixtures or a development project. Keep separate Supabase projects, app URLs, auth redirects, credentials, mail destinations, buckets, logs and flags for staging and production. Previews never inherit production access. No production copies in developer or CI environments.
- CI builds an immutable release, records commit, dependency lock, schema and policy versions, tests migration compatibility and scans secrets and dependencies. Promote the tested revision with environment-scoped configuration. Require review of privileged grants, new processors and destructive steps. Keep staging close to production for load tests. Restrict and expire test access.
- Additive migration first. Set lock timeouts, backfill by bounded primary-key ranges with checkpoints, validate constraints and indexes, deploy compatible readers, enable writers for a cohort, then observe. Build large concurrent indexes outside transaction blocks with separate failure handling. Delay destructive cleanup until the rollback window and old PWA clients are accounted for.
- Release flags default off on the server. Record owner, cohort, expiry, fallback and audit ID. Ramp staff → alpha → beta → public with a hold at every failed gate. A UI flag cannot authorize a backend operation. Test disabling claims, trading or new signups while allowing history, logout and local workout drafts.
- Rollback trigger examples include privacy failure, ledger mismatch, duplicate grant, repeated latency breach or a spike in failed writes. Freeze affected commands and related jobs, preserve evidence, roll back the app to a known compatible artifact, pin old policy readers, verify sessions and reconciliation. Repair schema forward after writes. Never run the destructive profile rollback against enrolled users as a routine release rollback.

## Monitoring and incident ownership

Assign a release owner, backup operator and escalation contact before enrollment. A small team can combine duties except independent approval of sensitive corrections. Use provider metrics plus structured, scrubbed errors and traces. Capture route template, environment, release, trace ID, error class and timing. Never capture OTPs, cookies, bodies, photo URLs, health fields or private messages. Keep audit evidence separate from sampled telemetry.

| Signal | Initial alert | Response |
|---|---|---|
| Privacy breach, unexplained balance drift, duplicate claim or missing audit chain | Any occurrence | On-call freezes impacted feature, preserves restricted evidence and escalates to privacy or economy owner. Follow incident notification plan. |
| Availability | Unexpected 5xx >1% for 5 minutes with ≥100 requests, or repeated synthetic failures at low traffic | Compare deployment, upstream errors, cold starts and pool waits. Roll back or limit optional reads. |
| Background delivery | Oldest eligible event >60 s for 5 minutes, dead letters or reconciliation gaps | Check leases, attempts and poison events. Throttle producers and replay by existing event key after repair. |
| Storage and cost | Disk forecast under 30 days, failed backup or budget threshold | Investigate top tables, media and fan-out. Verify last restorable point. Pause expansion until safe. |

Review cost, capacity, error rates, abuse queues, moderation response times and open incidents weekly during rollout. Record release evidence and postmortems. Set retention and escalation deadlines for the applicable jurisdiction before collecting personal data.

## Backup and recovery runbook

Proposed objectives pending owner approval. Alpha without exchange aims at ≤24h data loss and ≤8h restoration. Before enabling valuable transfers or public launch target ≤5 min database loss and ≤2h service restoration. For private objects propose ≤24h loss and ≤8h recovery, displaying unavailable media explicitly. If tests miss targets, improve protection or hold launch. Daily backups alone cannot meet the transactional target.

Supabase Pro offers seven days of daily backups. PITR is an add-on that replaces daily backups. Database backups exclude Storage object contents. Maintain an independent encrypted versioned object backup with a manifest, access restrictions, deletion lifecycle and tested restore. Protect configuration, migration history, templates and secret recovery separately. [Supabase backup documentation](https://supabase.com/docs/guides/platform/backups)

1. Check backup freshness and restore permissions daily. Drill before enrollment, before exchange, before public launch, quarterly thereafter and after material changes. Use isolated approved recovery infrastructure and restrict recovered personal data.
2. Declare incident, record UTC cutoff, stop writes, queue workers and outgoing notifications. Preserve the current state separately. Choose a consistent restore point before corruption and document expected loss.
3. Restore database to isolation, reconnect approved secrets, validate versions, Auth identities, grants, triggers and RLS. Restore object versions by manifest. Reapply deletion tombstones and revoke stale access before reconnecting clients.
4. Compare receipt IDs and high-water marks with independent evidence. Reconcile grants, item ownership, journals, holds, auctions and outstanding jobs. Replay only verified missing events using original idempotency keys. Never infer balances from client screenshots. Quarantine ambiguity for reviewed correction.
5. Test two-user isolation, sync retry and account access. Reopen reads, then writes, then workers in bounded batches. Record actual loss window, restoration time, missing objects, owner sign-off and remediation. Keep transfers frozen until reconciled.
