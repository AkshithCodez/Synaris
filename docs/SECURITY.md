# Privacy and integrity model

Default deny. Enable RLS on all exposed tables, revoke broad grants, keep sensitive and economic bases in unexposed schemas. Prefer invoker functions for reads. Restrict privileged functions to designated backend roles, pin search_path, qualify names, revoke public execution and recheck authenticated actor, resource and state inside the transaction. Service credentials bypass RLS and stay in server secret storage. [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)

| Principal | Read boundary | Write boundary |
|---|---|---|
| Anonymous | approved public catalog and brand only | auth flows only |
| Owner | own private records via auth.uid() = owner, child ownership through parent joins | both USING and WITH CHECK, immutable owner and version, commands for finalized records |
| Friend or stranger | allowlisted profile fields, templates, inventory and posts per field audience, accepted connection if required, block in either direction wins | permitted requests, reactions and reports only |
| Participant | sanitized assigned/completed counters and game breakdown inside own instance | own response, host lobby only, no direct scores |
| Guild member/admin/owner | current membership scope, no health inheritance | member participation, admin invites and announcements, owner role transfer and approved treasury actions. No self-promotion. |
| Trade party or bidder | parties see offer and messages, bidders see masked history, seller sees listing, owner alone sees wallet | command only, verify audience and block again at execution |
| Worker, curator, moderator | separate minimal job grants, catalog staging or reported material only | audited scoped tasks. No arbitrary ledger updates. |

Use security-invoker views with underlying grants or narrowly authorized projection functions. Filter before pagination, search, aggregation and subscriptions. Revoke channel access on membership change. Suppress small sensitive cohorts. Re-evaluate visibility on every fetch including old feed cards and exports. Blocks stop messages, invites and pending bilateral exchanges. Preserve anonymized locked totals. Rate limit by actor, IP and target, cap payloads, escape text, moderate abuse and record review outcomes. Require reauthentication for deletion and sensitive changes. Use MFA for operators.

Private photo bucket with random owner-prefixed keys, owner-only object policies, no public URLs. Check size, decoded type, dimensions and malicious content in quarantine, strip metadata, re-encode and release only after validation. Prefer authenticated downloads for revocable photos. Short signed links remain usable until expiry, so never log or share them in feeds. [Storage access model](https://supabase.com/docs/guides/storage/buckets/fundamentals)

Require purpose-specific consent for camera processing, uploads, storage and external inference separately. No raw media by default. Clear local caches on account switch after warning about unsynced changes. Encrypt transport and managed storage, redact logs, use neutral lock-screen notifications. Audit actor, action, reason, rule version, receipt and timestamp without private payloads.

Export via reauthenticated short-lived private archive excluding others' records. On deletion disable sessions, stop jobs, unwind holds, anonymize locked rosters, delete private rows, derivatives, objects and cached projections. Retain only justified pseudonymous settlement records under reviewed retention rules. Reapply tombstones after backup restore. Resolve age, consent, region, retention and incident response before pilot.

Self-reported logs can be duplicated, backdated or implausible. Check overlaps, slot uniqueness, impossible timing and anomalous transfers. Quarantine disputed rewards for review and appeal, preserve legitimate training history. Never claim proof of exercise.

## Implemented in Phase 0B

Server-only OTP actions and request-scoped Supabase clients use a publishable key and the authenticated user's own token. Proxy refreshes cookies and checks claims. The protected page verifies the user with Auth and queries only their own profile through RLS. Auth cookies are HTTP-only, SameSite Lax and secure in production. Do not add browser SDK usage without revisiting the server-only session model. No client token cache or Realtime subscription is needed yet. Auth actions rely on Next.js origin validation and Supabase OTP abuse controls. Add deployment limits and verify forwarding headers before exposure.

Anonymous roles have no profile grants. Authenticated reads and updates are owner-only. UPDATE privileges are limited to display_name. IDs, timestamps, inserts and deletions are unavailable to clients. The signup trigger runs with a fixed empty search path and no public execute privilege. Auth deletion cascades. See [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client) and [Next.js data security](https://nextjs.org/docs/app/guides/data-security).

## Production gates · proposed, beyond Phase 0B

- Keep project-wide enrollment restrictions through beta. Verify email delivery and expiry, refresh rotation, session revocation, account recovery and abuse limits before release. Require MFA and recent verification for operators. Recheck enabled account, membership, role scope and resource on every command. Remove administrative access immediately on revocation.
- Default deny for every new relation, storage bucket, function and subscription. CI checks grants and RLS for each migration, including anonymous, cross-tenant and stale-role cases. For internal tables without end-user policies revoke client grants and enable RLS. Protect views and SECURITY DEFINER functions explicitly. Treat service roles as exceptional server-only capabilities.
- Shared throttles by trusted network source, account, recipient and operation. Distinguish OTP send/verify, search, upload, reports, invitations, sync, claim, trading, export and admin limits. Bound batch count, bytes, elapsed work and concurrency. Avoid shared-gym IP lockouts by combining signals. Use provider limits plus atomic shared counters, HTTP 429 and jittered retry. If enforcement fails, pause sensitive writes and preserve local drafts. Never rely on in-memory counters across replicas.
- Track duplicate events, collusion patterns, repeated reversals, unusual issuance, referral loops and price outliers. Limit exposure with holds and scoped flags. Human review, appeal and evidence rules precede permanent sanctions. Preserve genuine private training history. Do not treat self-reported exercise as verified.
- Reauthenticate export/deletion, record requests, restrict the encrypted archive to the requester, expire links and audit delivery. Test object deletion, processor cleanup, cache revocation and restoration tombstones. Resolve pseudonymization before adding financial dependencies to the current cascading profile FK.
- Require independent approvals, immutable correction records, redacted audit and emergency stop controls in [administration](ADMINISTRATION.md). Apply [recovery and incident procedures](OPERATIONS.md) and [automated gates](TESTING.md) before each exposed feature.

## Phase 1A changes

Direct identity updates from 0B are revoked. All three tables allow only authenticated owner SELECT through RLS, including the private fields. A pinned security-definer write function derives the actor from auth.uid(), locks that identity and checks expected_revision, constraints and the original time zone. An authenticated exact-match lookup can return only opted-in display name and username. All other fitness information remains private. Server Actions check the authenticated user against the original editor account. Pending hosted controls include throttling against username enumeration and real two-user checks.

## Exercise library

Authenticated catalog reads require active approved rows. Owners alone read personal definitions (including archives via direct SELECT) and activity under RLS. No direct client writes. Dedicated functions derive identity from auth.uid(), check ownership and reject global edits. Treat search URLs as potentially personal and omit query strings from telemetry. Never cache private responses. Versioned demonstration files are public. Require trusted project-controlled SVGs and never serve arbitrary user uploads from this path.

## Private schedule boundary

RLS on training_versions and training_assignments permits authenticated self reads only. Anonymous and direct client writes are revoked. The write function pins its search path, resolves auth.uid(), serializes edits on the fitness profile, rejects stale base sequences and cross-owner entities, and builds a fresh minimal exercise snapshot for each entry. The normalization helper has no client execute grant. Only active approved or owned movements with matching revisions are accepted on save. Templates in code have no mutation endpoint. Plan notes and targets are private. Never include request payloads in telemetry or service worker caches.

## Workout data

Only authenticated owners may SELECT their own sessions and revisions. They cannot write direct rows or read the internal event table. Definer functions use an empty search path, derive identity from auth.uid(), resolve schedule sources and validate exercise identity, revision, set IDs, numeric fields and state transitions. Completion serializes on the session row. A command UUID belongs to one owner, session and operation. Retries of that command return its existing revision. Never reuse the same command to submit changed data. Corrections retain an audit trail. History removal is a soft delete, separate from future account erasure.

Self-reported values are not verified exercise performance. No client eligibility or personal-record flag is stored. Record previews are provisional. The persisted comparison uses validated data. Event data stays server-only.

Local drafts contain sensitive notes. IndexedDB is keyed by the account ID within the browser origin. It is not encrypted by the application. Sign-out leaves unfinished data available for recovery after the same account signs back in. Do not use shared browser profiles. The service worker does not cache private responses. A stale device stamp blocks competing tab writes. Reload on the original device before resolving conflicts.

## Progress privacy

Only the current owner may read measurements or targets through RLS. Mutations recheck identity and use a constrained RPC with a profile lock. No personal progress is published. Exclude payloads, object names and notes from telemetry. Include measurements, targets and private objects in future authenticated exports and deletion workflows. Disablement alone leaves stored data intact.

The [photo gate](DEVELOPMENT.md#phase-1e-deployment-gate) is closed. A server secret bypasses Storage RLS and must be treated as highly privileged. Use only in the isolated server vault with current identity, explicit allowlist and fixed bucket. Never send it to clients. Reauthorize on every private read instead of sharing bearer links. Before rollout review processor retention, enrollment age, upload quotas, abuse controls and account purge. No automatic sharing or image analysis.

## Offline trust

Enable only on a private, locked device. The browser profile is the local trust boundary. A seven-day refreshed snapshot requires matching current and trusted owner markers. These are local UI guards. Anyone with access to the browser profile, device, developer tools or malicious same-origin script may be able to read stored data. No protection against a compromised client is claimed. Do not enable on a shared device. Sign-out warns about local work, revokes offline access and removes the replaceable copy. Pending entries survive for the original user. Export is plaintext. To remove an account from a device, sync first, verify server history, export unresolved work if needed, disable offline access, sign out and clear site data only after all accounts have recovered their drafts. This last step is irreversible.

RLS allows only owner recovery reads and denies client writes and receipt access. Only the authenticated, fixed-search-path writer may apply a validated command. User identity comes from auth.uid(). Anonymous shell assets and bounded public movement media are separate from IndexedDB. No private HTML, RPC responses, photos or authentication keys go into service worker caches. Treat device time, assignment choice and late arrival as untrusted for competition.

## Phase 1G authentication upgrade

- Primary authentication now uses email/password and Google OAuth 2.0 (PKCE) through Supabase Auth server-side clients with HTTP-only, SameSite=Lax, secure (production) cookies and `Cache-Control: private, no-store`. Email OTP remains an optional fallback on `/login`.
- `ALLOW_SIGNUP` continues to default to `false` and is enforced server-side on registration (`signUpWithPassword`) and OTP fallback (`shouldCreateUser: flags.allowSignup`). Hosted Google OAuth new-user restriction is enforced by Supabase Auth's `enable_signup = false` setting.
- OAuth callbacks (`/auth/callback`) strictly validate `next` parameters via `safeRedirectPath` to block open redirects and redirect loops. Auth errors and recovery/resend flows use uniform non-enumerating messages.
- Forward-only migration `20261229000100_auth_hardening.sql` (pending manual hosted deployment) makes `synaris_create_profile()` idempotent (`on conflict (id) do nothing`), enforces reserved username rejection in Postgres, and exposes an authenticated-only boolean `check_username_available(text)` RPC that never exposes emails or user IDs.
- Global sign-out (`scope: "global"`) revokes sessions across devices while warning about unsynced local drafts and clearing `synaris-current`/`synaris-trusted` markers. Service-role credentials remain strictly excluded from the app runtime; automated permanent account deletion requires a future isolated erasure endpoint.
