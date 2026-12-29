# Review brief

Two audiences share the same record. A lifter can leave the phone offline between sets, finish and read history without ever opening the RPG. A friend group can fight a shared boss on different schedules, earn individual chests even on defeat and negotiate a trade. A solo player can earn every standard rarity without joining a guild.

## Baseline inspected

At 3143baf main tracked only a blank two-byte README. Working tree was clean, tracking origin/main. No existing agent instructions, manifests, migrations, tests, assets or deployment configuration. Windows PowerShell environment reported Git 2.53.0.3, Node 24.15.0, npm 11.12.1, pnpm 11.25.0 and Python 3.13.9. Docker, psql, Supabase CLI, bun and global tsc were absent from command discovery. This does not establish machine-wide absence. No installs, cloud provisioning or credential checks performed.

## Recommendation

Build a mobile web tracker first with a durable local queue. A committed fitness revision emits a minimal eligibility event. One backend evaluates it against frozen objectives across all active modes. Keep money, rolls and transfers online in the same transactional database. Stage real-time views after correct replay and reconciliation. Defer native packaging, Python and a public market until evidence warrants each.

The highest risks are content rights, reconnecting across settlement, recovery fairness, concurrent transfers and thin markets. Resolve scope and privacy before collecting real data. Review D01–D08 in [decisions](DECISIONS.md). The first engineering milestone after approval is a two-account privacy and offline replay test with one rights-cleared exercise.

The owner approved the architecture, navigation and Phase 0B scope. See D09 onwards for superseding decisions. M and C plus section number reference the two original briefs. C refines M for all challenges including guild raids. Examples in either brief remain tunable unless expressly required.

## Current direction · D13–D15

A small invited group tests the first release. Plan for a production public V1 of up to 1,000 registered accounts and further growth. Read [capacity and costs](CAPACITY.md), [administration](ADMINISTRATION.md), [operations](OPERATIONS.md) and [active effort by release](IMPLEMENTATION_ROADMAP.md). These are specifications. [Phase 0B](PHASE_0B.md) was approved. [Phase 1A](PHASE_1A.md) is locally verified. Hosted setup is owner-managed. 1A approved. [Phase 1B](PHASE_1B.md) adds the exercise library. 1B approved with content expansion pending. [Phase 1C](PHASE_1C.md) adds planning. 1C approved. [Phase 1D](PHASE_1D.md) adds live workout tracking. 1D approved. [Phase 1E](PHASE_1E.md) adds personal analytics. 1E approved. [Phase 1F](PHASE_1F.md) adds offline operation and private daily check-ins. [Phase 1G](PHASE_1G.md) upgrades authentication to email/password and Google Sign-In (with OTP as optional fallback) ahead of hosted verification. Stop for review before Phase 2A.

