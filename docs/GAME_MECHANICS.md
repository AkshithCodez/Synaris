# Progression and challenge rules

M12–24, M37–39 and C1–13 govern. All proposed figures below belong to versioned policy. Preserve explicit invariants such as Proxy lifetime and maximum ownership.

## Policy publication

Draft → schema and invariant checks → deterministic replay and population simulation → reviewer approval → scheduled activation. Store immutable rules ID and digest on definitions, instances, XP, chests, grants and journals. Roll back by activating a previous version for new activity. Keep existing contracts and item clocks. Global safety switches may suspend issuance without deleting earned rights. Client renders server-supplied labels, amounts, progress and effective odds.

| Namespace | Proposed values and checks |
|---|---|
| calendar | Monday local week, IANA zone locked for cycle. Future commitment or zone changes start next cycle. No overlapping weeks or retroactive slot creation. |
| progression | Example next cost 100 + 25 × (level − 1), materialized cumulative thresholds. Bronze 1, Silver 11, Gold 21, Platinum 36, Diamond 51, Master 71, Titan 91, Legend 101 to resolve M12 overlap. Validate strictly increasing starts. |
| xp | Scheduled 100, planned completion +30, validated PR +50 once/week, weekly goal +200, progress +20/week, recovery +20/week, group quest +100/week. Solo equivalent quest available. |
| challenges | Version mode size, active limit, allowed type, cadence, duration, objective weights, units, target, phase triggers, milestone gates, reward costs and grace. Reject impossible objectives and nonpositive caps. |
| economy | Version chest odds, pity buckets, effects, stack and slot caps, cooldowns, recipes, stock, fees, transfer permissions and issuance budgets. See [economy](ECONOMY_AND_TRADING.md). |

Award base once per qualifying scheduled day up to commitment. Extra real sessions remain visible. Use a weekly ceiling for scheduled XP and reduce per-slot amounts for longer plans if simulation shows pressure to train more. Proposed equalized pilot ceiling 390 inclusive of plan bonus, distributing 300 base and 90 bonus over committed slots with cumulative rounding. This changes the illustrative 100/30 for commitments above three. No PR payout for unreviewed spikes, repeated edits or unsafe load targets. XP boosts affect base game XP only. Prestige and skill branches unlock recognition, never competitive power. Season reset affects seasonal boards only.

Quest templates specify cadence, individual or guild scope, applicable goals, allowed evidence, cap and reward. Adapt daily, weekly, monthly, personal, guild, secret and seasonal objectives to the frozen plan. Offer equivalent non-exertion objectives. Achievements use unique lifetime or season keys. Preserve M14 examples. Keep actual consistency = distinct completed eligible days / locked commitment, capped at one for scoring. Show raw days too. Rank equal fractions equally with no volume tie-break. Seasonal boards average eligible weeks. Exclude paused periods from competition without granting wins. Keep protected streak separate.

## Shared challenge engine

Solo 1, Duo 2, Trio 3, Squad 4–6 configurable, Guild configurable larger roster with membership check only here. Reuse definitions across modes. Boss reducer sums damage. Dungeon, tower and expedition unlock ordered stages. Treasure hunt collects distinct objectives. Territory assigns capped points to zones. Rival compares normalized fractions. Weekly, long-term, recovery and seasonal types use windowed objectives. No type can write workout data. Solo can receive all standard tiers. Cooperative exclusives are themed cosmetics only.

1. Host selects type, mode, difficulty, duration and eligible objectives. Lobby accepts invitation declines, withdrawals, removals and replacements. Changes increment roster revision and invalidate confirmations.
2. Start locks participant accounts in order, verifies accepted and confirmed exact roster, capacity, membership if applicable and global budgets. Freeze objectives, plan, time windows, commitments, rules, individual budgets and denominator. Default one active per mode. Reserve reward allowance before activation. Solo self-confirms.
3. Active → closing at deadline → settled success or failure after proposed 24h sync grace. Display provisional results until reconciliation. Accept only plausible pre-deadline evidence within grace. Later corrections update private history, never mint another grant. No post-start kick, replacement, denominator shrink or slot reuse by leaving. A leaver retains earned share and stops accruing. Inactive members remain at actual progress. Host may cancel lobby. After lock only audited operational cancellation, settle earned personal and reached milestones without victory.
4. Medical pause is free. Freeze streak and affected competitive window. Offer a consented roster-wide time extension with new deadline and unchanged caps, or preserve earned points and carry unfinished personal objectives into a private continuation against the same capped entitlement. No automatic credit. On continuation issue only an upgrade difference under a reviewed compensation table, never a second chest. Team result remains fixed. Resolve compensation and privacy before enabling this variant. No diagnosis shown.
5. Lock instance, drain accepted revisions through cutoff, recompute and persist one settlement and beneficiary-specific grants atomically. Duplicate workers read the same result. Claim once online, even on failure. Keep history of assignment, score, thresholds, grants and reason.

## Scoring contract

For each player define W = eligible distinct days / goal, P = completed planned units / assigned units, Q = challenge objectives met / assigned objectives, R = consistency or recovery units / target. Clamp each to [0,1]. Solo uses personal Q. Offer a non-sensitive consistency option for R. Remove inapplicable components before start and renormalize remaining weights. Reject an empty objective set. A pure recovery challenge uses only explicitly selected non-exertion objectives. Never infer activity from a protection item, pause, XP boost or health disclosure.

Personal fraction p = 0.50W + 0.20P + 0.20Q + 0.10R for full mix. W counts attendance and P counts distinct prescribed tasks by design. Do not reuse attendance as Q or R. A shorter window uses actual eligible planned slots. Multiweek windows use frozen weekly targets and equal window weights. Use exact ratios for thresholds, round only displayed values. Example 4/5, .90, .80, 1 gives .84 or Gold.

Allocate equal B per player for equal windows regardless of days. Proposed B = 1,000 per weekly window. Damage = B × p. Default boss HP = sum B, scaling from 1,000 Solo through 6,000 for six. Ten guild players yield 10,000. Team fraction = min(1, sum damage / HP). Select budgets by mode, duration, difficulty and objective set. Validate HP reachable within caps and greater than any single cap for multiplayer. Prefer changing puzzle order, phases and coordination over workload. Publish sanitized progress after commit.

| Personal fraction | Grant |
|---|---|
| 0 | none |
| (0, .30) | participation, proposed small material |
| [.30, .60) | Bronze |
| [.60, .80) | Silver |
| [.80, .95) | Gold |
| [.95, 1] | Diamond |

Proposed cooperative gate p ≥ .30. Team thresholds .25 minor bonus, .50 coins, .75 materials, 1 victory and cosmetic opportunity. Scale divisible bonuses by p. Evaluate final fractions once. Solo has equivalent personal milestones. For [1,1,1,0] the result is 75%, three Diamond chests, first three milestones for those players, nothing for the fourth and no victory.

One eligibility event can advance one or more compatible assignments across active modes. Deduplicate by assignment/event/revision and apply only net change, never replay the full amount. Base XP key is independent of instance. Reserve one potential personal chest per start against a global weekly ceiling (proposed five), plus finite per-family milestone allowances. Reserve by settlement period and prevent moving reservations through extensions. Decline unfunded starts with a reset date before confirmation. Never silently downgrade an earned chest. No extra reward for repeating an already credited slot.

## Phase 0B design clarification · pre-RPG gate

No game logic ships in Phase 0B. This distinction supersedes the shared full-mix example for Solo only. Keep objective weights and caps in a versioned policy when scoring ships.

- Solo proposal = clamp(0.50W + 0.25P + 0.15S + 0.10R), where S is the fraction of assigned personal challenge tasks completed. No team, guild or social evidence. Every component is in [0,1].
- Cooperative proposal = clamp(0.50W + 0.20P + 0.20Q + 0.10R), where Q counts that member's distinct assigned cooperative objectives. Do not use the team result as Q. Remove unavailable objectives and renormalize before roster lock. Keep equal attainable budgets and all standard rarities in both paths.
- Cap damage at individual B. Personal entitlement depends only on p. For each reached milestone award zero below its participation gate, otherwise floor(pool amount per qualifying member × p) for divisible rewards, once per beneficiary. Victory cosmetics use disclosed odds. Team result never reduces a personal chest.
- Before launch set finite weekly account ceilings per reward family across all modes, including XP, currency, materials and chest starts. Forecast worst-case liability including modifiers. Reserve before admission with one account/week lock, release unused allowance after settlement, and deduplicate by stable event and beneficiary. No competing per-mode base XP. Deny incompatible, unfunded or over-limit starts before locking the roster. Reassess Proxy expiry and shared cooldown tests, replay tests, Solo parity and small-group simulation in M36 before publishing any policy.

## Public release integrity

At every cohort size pin a policy version at challenge start, settle under that version and retain an independently replayable explanation of capped credits. Operator edits apply prospectively after preview and review. Pauses stop new unsafe work without destroying existing entitlements. An adjudication must append a linked correction and player-visible receipt under [administration](ADMINISTRATION.md). Test simultaneous raids, individual and team caps, secure rolls and exactly-once grant effects before enabling competition.
