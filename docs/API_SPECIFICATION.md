# Backend contract proposal

HTTPS /api/v1, JSON, UUID resources, ISO UTC timestamps, decimal strings for physical quantities and integer currency. Validate session and derive actor per request. Use an authenticated cookie with CSRF and origin checks on web, scoped bearer sessions for native. No client-selected actor, score, probability, price of merchant stock or wallet balance. GET by ID or cursor with bounded limit, stable (time,id) order and filters within authorized scope. PATCH and destructive changes require If-Match revision. POST actions below are commands. All mutations require Idempotency-Key.

| Resource | Reads | Commands and authority |
|---|---|---|
| Supabase Auth, /me | session, profile, goals, effective week, preferences | register, verify, sign in/reset/logout through Auth. PATCH me, PUT commitments/{week}, privacy, notifications. Owner only. |
| /catalog, /plans, /calendar | exercises by search, muscle, equipment, difficulty, type, category, favorites, detail/media, versions, templates | create custom or favorite, publish revision, duplicate, archive, schedule, substitute, reschedule, share, import a permitted copy. Curator-only reviewed imports. |
| /sessions, /sync | draft, previous sets, records, revision, changes since cursor | start, pause, resume, finish, edit, sync/batch. Owner supplies performed data. Server validates slot and emits revision. |
| /progress, /recovery, /media | history, range comparison, measurements, photo grants, check-ins | log measurements, check in, begin/end pause, request upload, finalize, authorize short download, delete |
| /nutrition | foods, portions, recipes, targets, meal logs, water, plans, groceries | owner creates or edits each, substitutes, scales, confirms estimates, configures reminders |
| /social, /guilds | filtered search, profile, feed, boards, members, announcements, treasury | request, accept, decline, unfriend, react, invite, join, leave, manage roles, post, upgrade, partner, sync room, block, report. Recheck scope per command. |
| /challenges | modes, compatible types, difficulties, active, invitations, roster, objectives, contributions, milestones, previews, results, history | create, invite, respond, leave, replace before lock, confirm, start, request cancellation. Host manages lobby, invitee responds, worker finalizes. |
| /character, /quests, /rewards | ranks, XP ledger, achievements, skills, seasons, collection, pity, odds, claim history | accept/reroll quest, unlock, prestige, claim entitlement, open chest with odds revision, equip/unequip |
| /inventory, /forge, /wallets | authorized item inspection, history, recipes, balances, holds, ledger | activate, gift, craft, fuse, dismantle. Require current instance IDs, quantities, recipe revision and recipient where relevant. |
| /trades | inbox, history, version, messages, receipt | draft, offer, counter with base version and complete lines, message, accept exact version, reject, withdraw. Parties only. |
| /market, /auctions, /merchant | listings, wanted, comparable sales, bids, wishlist, rotation | list, delist, buy, barter via trade, watch, bid, purchase stock. Worker settles auctions. |
| /inbox, /me/data, /recommendations | notifications, export status, consent, explanations | mark read, export, delete account, grant/revoke purpose, request draft, correct or dismiss. Confirm through normal domain API. |

## Examples and failure contract

POST /sync/batch receives e.g. {"changes":[{"op":"op1","session":"s1","base":3,"action":"finish","slot":"d1","endedAt":"2026-12-21T08:00:00Z"}]}. IDs abbreviated. Earlier revisions contain sets. Return 200 with per-operation results e.g. {"op":"op1","revision":4,"sync":"saved","rewards":"pending"}. Transaction per operation, stop dependent operations after conflict. Keep server cursor until all preceding results are acknowledged.

POST /challenges/{id}/start with roster revision checks confirmations, mode size, concurrent slots, eligibility, caps and rule validity in one transaction. Return 201 with frozen roster, end, budget and rules ID. POST /trades/{id}/accept with {"version":4} yields awaiting_other or completed with receipt ID. POST /rewards/{id}/claim yields a single grant ID, including on a retry.

Lock actor/route/key, compare canonical request hash, return prior authorized receipt on replay or 409 on mismatch. Commit receipt with effects. Durable business uniqueness survives key cleanup. 202 for jobs, 401 expired session, 403 forbidden, 404 for invisible IDs, 409 stale state with authorized current revision, 410 expired, 422 field validation, 429 Retry-After, 503 retry same key. Error body has code, field errors, retryable and trace ID. Never return raw DB errors.

Internal jobs only: schedule cycles, evaluate eligibility, expire invitations and listings, finalize challenges, settle auctions, deliver reminders, process exports/deletions and reconcile. Use restricted DB roles, no public grant or settle endpoint. Lock aggregate then accounts and assets in stable ID order under a consistent cross-command hierarchy. Retry serialization failures with the same keys. Run no network calls inside transactions.

## Current surface · Phase 0B

The versioned resource matrix above is future scope. Today only /login and five protected page destinations exist. Server Actions request an email code, verify it and sign out locally. They validate form inputs and return generic public errors. Server rendering calls the authenticated profiles endpoint for the owner's display name only. No public application REST endpoints or service keys.

## Growth and operator contracts · future

Use opaque cursor over stable sort key plus ID, audience and filter context. Default page 25, maximum 100 proposed. Reject mismatched cursors. Authorize before slicing. Limit sync operations per payload, return per-op receipts, reject oversized bodies with 413 and support Retry-After on throttles. Propagate correlation IDs without logging user inputs. Cache immutable catalog assets only. Route long tasks to durable jobs with 202 and authorized status resource.

All proposed admin paths below inherit /api/v1/admin, MFA, resource permissions and the [approval protocol](ADMINISTRATION.md). No generic table endpoints.

| Resource | Operations |
|---|---|
| /users, /reports, /appeals | Scoped search and case detail, assign, restrict, dismiss, expire or appeal by revision |
| /risk, /economy, /loot, /health | Filtered read-only aggregates, freshness, sample size and audited receipt drill-down |
| /content, /items, /probabilities, /challenges, /limits, /seasons | Validate draft, preview, simulate and submit immutable revision |
| /changes, /access, /corrections, /audit | Request, independently approve/reject exact revision, schedule applied change, inspect immutable receipt |
| /failures, /flags | Retry by original key, quarantine, immediate scoped pause, reviewed resume |

Privileged commands require actor from verified session, reason, request key, expected revision and capability. Return 403 on lost permission, 409 for stale state and a redacted receipt or job location on success. No client-provided final balance, replacement score or forced drop. User-side report status, appeal, block, export and deletion remain under their own scoped resources.

## Phase 1A surface

Authenticated users without a completed fitness row are routed to /onboarding. Home links to /profile. The profile Server Action validates the draft and expected owner, calls save_fitness_profile(payload, expected_revision), then invalidates cached pages. Duplicate handle 23505 and stale profile PT409 are actionable failures. my_fitness_profile() reads the current account only. find_member(handle) is a restricted opt-in identity projection, with no directory UI in 1A.

## Train in Phase 1B

Authenticated browse_exercises(filters) returns a count and at most 12 summaries. exercise_detail(target) returns a visible definition with up to 40 related entries or null. mark_exercise(target, kind) records a view or favorite change. write_custom_exercise(payload) creates a personal definition or requires its current revision to edit or archive. Stale writes fail with PT409. See the [SQL signatures](../supabase/migrations/20261228000300_exercise_library.sql) and [typed model](../src/features/exercises/model.ts).

## Phase 1C planning

At /train?planner=1, server actions require the signed-in editor's account. training_read(options) accepts week and offset, returns seven resolved local dates, the commitment, sequence, and 20 summaries each of history and current definitions. A version request instead returns one immutable owner snapshot. training_movements(ids) hydrates up to 30 visible definitions in a single request. Picker uses the existing exercise RPCs. training_write(payload) accepts save, activate, temporary or archive and requires the owner's last observed base sequence. PT409 means refresh, PT422 means replace an unavailable movement and PT423 means switch assignments before archive. See [contracts](../src/features/training/model.ts).

## Live workout actions

The signed-in page at /train?live=1 calls typed [server actions](../src/features/workouts/actions.ts). workout_begin(request) accepts a client UUID plus Freestyle, Scheduled with today's assignment, Template with a saved version, or Repeat with a previous session UUID. workout_read(options) lists 12 current history summaries with day, mode, exercise substring and offset filters. By ID it returns the session, actuals, previous sets, bests and improvements. A preview payload only affects the provisional comparison. workout_write(request) accepts id, command UUID, expected base, operation and actual data. Finish and correct use ordered actuals. Discard and delete store tombstones. A stale revision yields PT409. An unavailable exercise yields PT422. See [contracts](../src/features/workouts/model.ts).

Outbox v1 contains event_id, owner_id, session_id, event_type, schema_version, idempotency_key, completed_at, local_day, assignment, revision, eligibility and created_at. The authoritative time zone and exact plan version are available via session_id and owner_id. See [handoff](PHASE_1D.md).

## Phase 1E

Authenticated progress_read() returns the current owner's snapshot. See [typed projection and input union](../src/features/progress/analytics.ts) and [SQL](../supabase/migrations/20261228000600_progress.sql). progress_write(payload) handles measurement and target changes. PT409 requires refresh. After success refetch the snapshot. Read and write actions reject a changed session owner. Optional gallery, upload and erase actions use an approved owner prefix. GET /progress/photo/[name] accepts a single validated basename and returns private JPEG bytes with no-store or fails closed.

## Device transport

POST /api/device with JSON and X-Synaris set to device uses server-verified session identity. Requests carry owner and either a full boolean for device_read or one immutable [packet](../src/features/sync/model.ts) for device_apply. A successful mutation returns JSON true, including replay. 401/403 require sign-in, 409 needs review, 400/413/422 indicate invalid input or size. Network failures and 5xx back off. No shared caching. The RPC authenticates independently. Receipt creation and domain changes commit together.
