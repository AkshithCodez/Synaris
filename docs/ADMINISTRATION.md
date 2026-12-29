# Administration and moderation specification

Required production capability, unimplemented. Separate protected /admin routes in the monolith. No sixth player tab. Privileges are scoped by action, environment and resource. Default deny. Prefer existing domain services, ledgers, reports, approval workflows and sanitized projections. No general SQL console, impersonation or service key in the UI.

## Dashboard screens and permissions

| Screen | Authorized role | Actions and safeguards |
|---|---|---|
| User directory | Support | Exact handle or scoped ID lookup, account status, suspend pending review, revoke sessions and route deletion/export requests. No access to credentials or training history. Permanent sanctions require review. |
| Reports and appeals | Moderator | Filter by reason, severity and age, assign case, inspect reported evidence, restrict contact, resolve, notify and record appeal. A different moderator decides an appeal. |
| Trade risk | Investigator | Inspect flagged exchange timelines, linked receipts, duplicate patterns, circular transfers, self-dealing indicators and suspicious pricing. Place a time-limited reviewed hold, release or escalate. No confiscation by editing rows. |
| Economy | Economy analyst | Currency minted, spent and reserved by source, sink, cohort and period. Reconciliation deltas, balance concentration, item creation, expiry and trade velocity. Read-only drill-down by receipt. |
| Loot health | Economy analyst | Actual versus configured rarity and item counts by policy, chest, pity and modifier. Show sample size, interval and insufficient-data warning. Flag deviations without rerolling. |
| Items and odds | Game designer | Draft definitions, effects, ownership caps, binding and expiry. Edit versioned tables, preview player odds and reject invalid weight totals, empty pools or recursive grants. |
| Challenges and rewards | Game designer | Draft mode/type combinations, difficulty, attainable budgets, Solo and cooperative coefficients, milestones, concurrent eligibility and global caps. Simulate parity and liability before review. |
| Seasons | Event manager | Preview, schedule and retire bosses, events, pools, titles and ranking windows. Show time zone and collision checks. Preserve lifetime progress and existing commitments. |
| Exercise and nutrition publishing | Content curator | Stage imports, inspect licenses, provenance, animation rights, cue and allergen review, versioned nutrients, conversions and regional recipes. Require independent subject review before publish. Quarantine unsafe content. |
| Failed operations | Operations | Filter by status, release, age, reason and trace. Inspect redacted logs, leases and retries. Replay existing event keys only after reviewing prior effects. No manual payout button. |
| Health and controls | Operator | Availability, errors, usage and budget, pool pressure, lag and backup freshness. Disable scoped features immediately with incident ID. Re-enable after review and health checks. |
| Access and audit | Security reviewer | Review role grants, expiry, denials, sensitive reads and action diffs. Grant or revoke through independent authorization. No self-elevation or audit editing. |
| Change approvals | Designated reviewer | Compare before/after, forecast impacted cohorts and effective time. Approve or reject exact revision, require reason and show receipt. Finance and competition corrections need a second qualified person. |

Every screen needs loading, no results, stale, denied and service-error states. Paginate queues. Keep filters in safe request state. Display environment and freshness prominently. Disable mutations offline, when stale or if permissions lapse. Require a fresh preview after any revision change. Preserve least privilege when exporting reports. No raw health or private photo browser.

## Control protocol

1. Require an authenticated operator with MFA, active short-lived role and recent step-up for sensitive changes. Validate each action and object server-side, including background execution. Check conflicts of interest. Affected users and guild competitors may not decide their own case.
2. Append a request with actor, reason, linked incident/case, bounded scope, environment, base revision, proposed diff, hash, effective window and idempotency key. Require validation and dry run. Record denials and sensitive reads separately from success events.
3. Require independent approval for balance or score corrections, policy publication, permission grants, destructive actions and re-enabling paused financial features. If there is only one operator, keep these writes disabled pending an independent reviewer. Emergency pause can be immediate, narrowly scoped and audited.
4. Lock request and affected aggregates. Recheck authority, expiry, exact hash and version, separation of duties and prior receipt. Mutate, append audit and write notification outbox in one transaction. Fail closed if required audit cannot be written. Repeating the same command returns the receipt. Editing the proposal invalidates votes.
5. Only compensating ledger entries or explicit adjudication events can correct balances and competitive results. Preserve original, reason, author, reviewer, impacted receipts, before/after totals and rule version. No silent score resets, loot substitutions, backdated policies or direct mutation of workout history. Notify affected players and provide an appeal path. Reconcile before unfreezing.
6. Revoke UPDATE/DELETE on audit for application and dashboard roles. Export signed or checksummed append-only batches to separate restricted retention storage, alert on gaps and audit privileged provider access. Database owners remain a separate trust boundary. Restrict break-glass credentials, alert on use and reconcile out-of-band changes.

## Moderation lifecycle

A player can block immediately and separately file a report from a profile, post, trade or challenge. Limit evidence to the referenced material, protect reporter identity, rate-limit repeated submissions and issue a tracking ID. Block in either direction suppresses contact, discovery where appropriate, invitations and unilateral exchange. Recheck before settlement, unwind pending holds safely and mask locked challenge participants without changing team denominators. Do not erase completed trade history. Triage → assigned → investigated → action or dismissal → appealed → final. Record every transition and expiry. Escalate urgent cases to a named responder. Document coverage, response expectations and retention before public registration.

## Rollout

Before private data onboarding establish access control, audit, recovery and a support route. Before social beta deliver user cases, reporting, blocking and incident controls. Before the first corresponding economy or game write deliver approval, reconciliation, freeze and version controls. Before V1 require every listed dashboard capability for enabled systems, with seasonal scheduling and configuration review available ahead of seasonal content release. No unguarded temporary admin endpoint.
