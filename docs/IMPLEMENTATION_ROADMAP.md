# Delivery and active effort forecast

D13–D15 supersede the original planning estimate. This is a proposal for review, not a delivery commitment. Phase 0B is locally implemented. Its actual hours were not tracked here. Estimates start from that baseline and include hosted verification. The original forecast below is retained for comparison. Subsequent owner approvals through [Phase 1F](PHASE_1F.md) cover local implementation. Hosted validation and real-device testing remain open. Stop before 2A for review. Observed tool execution times are distinct from developer effort.

## Milestones

One experienced developer using Codex, an existing component shell, npm libraries and automated CI. One **active day = 8 person-hours** for comparison. Count specification, prompting, implementation, review, debugging, accessible UI, tests, deployment and remediation. Exclude elapsed waiting, independent specialist time, content production at scale, procurement, beta observation and ongoing live operations. Hours below are additive across rows. Days in parentheses are rounded up, cumulative totals calculated from hours.

| Milestone | Added hours (days) | Cumulative hours (days) | Minimum usable outcome and gate |
|---|---:|---:|---|
| Working prototype | 64–112 (8–14) | 64–112 (8–14) | Phase 1 slice. Hosted auth and one cleared exercise, schedule → interrupted offline set → reconnect twice → one private history record. Internal only. |
| Private alpha · 5–10 | 144–248 (18–31) | 208–360 (26–45) | Phase 1 usable training loop, onboarding, commitments, small reviewed animated catalog, front/back anatomy, custom plans, logger, progress and recovery. Verify SMTP, access, support, data rights, observability and restore before collecting personal data. |
| Closed beta · 25–50 | 264–448 (33–56) | 472–808 (59–101) | Phase 1 depth, phases 2A and first 2B. Playable Solo and Duo, XP, ranks, quests, inventory, expiry, Proxy, chests and earned rewards on defeat. Require game controls, friends, blocks, moderation and replay tests. |
| Expanded beta · 100–250 | 320–544 (40–68) | 792–1,352 (99–169) | Remaining 2B and phase 3 pilot. Trio, Squad, Guild, live raids, normalized boards, concurrent limits, Gold and Crystals, pity, gifts, bargaining and atomic exchange. Require transactional recovery drill, audit, economic controls, dispute handling and load baseline before transfers. |
| Public V1 · up to 1,000 | 400–688 (50–86) | **1,192–2,040 (149–255)** | Complete core phases 1–4 including Forge, merchant and reviewed Indian nutrition. Admin dashboard, privacy, moderation, staged public signup, security, load, cost and recovery sign-off. Keep public rollout closed if a gate fails. |
| Complete long-term scope | 1,528–3,008+ (191–376+) | **2,720–5,048+ (340–631+)** | Phases 5–7, advanced economy and gameplay, adaptive systems, native packaging and validated research features. Additional rounds possible. Revalidate the 10,000+ path independently. |

The original 55–97+ weeks correspond to 2,200–3,880+ hours **if** interpreted as 40 active hours per week. The previous roadmap left production research open and estimated a smaller audience. The new V1 is a narrower milestone than complete delivery. The complete range explicitly includes administrative tooling, reliability, verification and research integration. It is not a blanket AI discount. At 30 active hours per calendar week V1 represents roughly 40–68 working weeks, plus external waits, feedback and interruptions.

## Bottom-up work packages

Each milestone below sums to the incremental range above. Each package includes its local tests and review. Separate hardening packages cover cross-module work only.

| Stage | Active engineering hours by package |
|---|---|
| Prototype | Hosted environment and OTP 16–24 + thin plan and session UI 24–40 + IndexedDB replay, isolation and feedback 24–48 |
| Alpha | Profile and commitment flow 24–40 + exercise import, demonstrations and anatomy 32–56 + customizable logger and schedules 40–72 + history and recovery 24–40 + operations, export/deletion and privacy controls 24–40 |
| Closed | Analytics, photos and training edge cases 40–72 + authoritative eligibility, XP and quests 56–88 + shared engine, Solo and Duo 56–96 + inventory, drops and streak safeguards 48–80 + moderation, admin controls and social verification 64–112 |
| Expanded | Remaining modes, guilds and Realtime 72–120 + ledgers, reservation and pity 64–104 + negotiation, gifts and trading 72–128 + administrative risk and reconciliation views 56–96 + concurrency, deployment and restore drills 56–96 |
| V1 | Forge, merchant and balancing 56–96 + regional nutrition, recipes, plans, reminders and analytics 120–208 + content tools, seasons configuration and admin approvals 64–112 + scaling, privacy, abuse prevention and operations 88–152 + cross-device, accessibility and beta remediation 72–120 |
| Long term | Phase 5 advanced RPG, omitted-from-V1 challenge types, Bazaar, auctions, collections, guild upgrades, seasons, prestige and M40 social expansions 456–800 + phase 6 explainable planning and language input 288–544 + phase 7 research and productization 640–1,360+ + Capacitor, native QA, scale tuning and integration 144–304 |

Phase 7 allowance includes three feasibility studies of 40–80 hours each, pose/repetition engineering 200–440, Indian food and portion recognition 160–360, and interactive 3D anatomy 160–320. Gate each study separately on consent, rights, representative validation, latency and usefulness. Failed hypotheses require replanning. No deadline can guarantee safe validation. All original M and C clauses remain in the [inventory](FEATURE_INVENTORY.md) and [checklist](MASTER_CHECKLIST.md).

## Critical path, external work and calibration

1. **Critical path** starts with live identity, privacy and rights-cleared movement data. Follow stable offline revisions → validated event and receipt → common challenge engine → frozen objectives and payout → inventory and journal → transfer controls → measured public launch. A missed gate delays exposure. Keep the standalone tracker usable.
2. **Parallel work** after contracts stabilize includes UI states, deterministic fixtures, content staging, CI, test scenarios and operational documentation. Reuse one mode engine, one ledger and common controls. Codex can draft adapters, migrations and tests concurrently with independent design or content review. One engineer still reviews every merge, especially locks, RLS and data deletion. Do not double-count savings from concurrent drafts.
3. **External dependencies** start early. Confirm hosting jurisdiction, operator availability, MFA, second approver, SMTP reputation, consent and retention review, test devices and independent security review. Commission original movement loops and trainer review. Obtain written IFCT rights or cleared alternatives and dietitian review. Validate avatar, animation, anatomy, model and dataset licenses. See [sourcing](SOURCING.md). Budget content separately as approved item count × measured hours per reviewed item plus rework. Supplier waits and research datasets have no reliable dates yet.
4. **Reforecast** after the prototype and each cohort. Log active engineering, generated-code review, defect rework, blocked time and expert hours separately. Compare actual/estimated by work package, update remaining ranges, publish assumptions and require release sign-off. Never substitute generated tests for independent evidence on authorization, conservation or safety.

## Current delivery boundary

[Phase 1A](PHASE_1A.md) was authorized after D15 and is locally implemented. See the [six milestone scope](source/PHASE_1.md) and [current checklist](MASTER_CHECKLIST.md). The recorded local elapsed interval covers only this slice. It cannot calibrate hosted or later exercise, scheduling and sync work yet. No 1B work before review.
