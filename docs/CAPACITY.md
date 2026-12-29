# Capacity plan and provider decision

D13 supersedes a friends-only deployment assumption. Planning estimates as of 2026-12-28. No load test, vendor purchase, deployment or capacity certification has taken place. Recheck the selected region, account limits, current prices and spend caps at each gate. Use [testing](TESTING.md) to validate this model and [operations](OPERATIONS.md) to act on it.

## Workload hypotheses

| Stage | Registered | Test concurrency | Evidence before expansion |
|---|---:|---:|---|
| Private alpha | 5–10 | 10 | OTP delivery, two-account isolation, offline replay and restore |
| Closed beta | 25–50 | 50 | simultaneous boss progress, blocking and failed-team settlement |
| Expanded beta | 100–250 | 100 then 200 | synchronized reconnect, economy races, incident drill and cost sample |
| Public V1 | up to 1,000 | 100–200 | 300–500 DAU, 200 sustained and 300 burst test, public launch gates |
| Future | 10,000+ | remeasure | 10× data volume first, separate traffic sensitivity test |

Registrations, active devices, WebSockets, HTTP concurrency and database connections are distinct. Only V1 DAU and the 100–200 peak are owner estimates. Other loads and thresholds are proposed. Keep observed medians, p95, busiest five minutes and cohort sizes in the release record. Small beta samples cannot establish V1 behavior.

### Testable V1 baseline

- 300–500 daily users × 2 sessions × 40 dynamic requests × 30 days = 720,000–1,200,000 client requests/month. Add static delivery, retries, jobs, prefetch, proxy, Auth and internal reads separately. 200 active users making one request every 5 seconds gives 40 requests/s. At 400 ms mean response time expect roughly 16 requests in flight. Model 300 users at one request every 2.5 seconds separately as 120 requests/s.
- Illustrative database occupancy at 40 requests/s × 2 DB operations × 50 ms held per operation = 4 busy connections on average. The same assumptions at 120 requests/s give 12 before background work. This is a sensitivity calculation, not a sizing guarantee. Queueing, row contention, RLS cost and slow plans change it. Measure actual pool wait per client path.
- Budget 1.5 sockets per concurrent user including multiple tabs. At 200 users this gives 300 sockets. Five updates/s with 20 listeners each produce 105 billable Broadcast messages/s. At 30 minutes/day for 30 days that is 5.67 million/month before presence or other traffic. Coalescing to two updates/s gives 2.268 million. Measure recipient counts, joins and reconnects per room. Restrict large broadcasts and replace hot room refreshes with bounded snapshots.
- 500 DAU × 20 MB of uncached demonstrations/day × 30 days = 300 GB/month, above a 250 GB allowance. Test a 10 MB/day target (150 GB) using lazy loading, approved offline reuse and immutable CDN variants. Count cached and uncached transfer separately. Two 2 MB photos per registered user per month add 4 GB/month before derivatives, backups and deletion. Do not put media in Postgres.
- 500 daily lifters × 6 movements × 4 sets × 365 days = 4.38 million set rows/year as a high-volume scenario. Generate representative history with correction revisions, grants, index overhead and long-tail accounts. Measure table plus index bytes and monthly growth. Reforecast before disk exhaustion. No blanket partitioning.

## Candidate services and limits

| Resource | Published baseline and implications |
|---|---|
| Supabase Auth | Built-in email allowance is two sends/hour across the project. Configure custom SMTP, verified sender, quota, OTP limits and bounce alerts before even the alpha. Simulate a launch with 200 sign-ins plus retries in staging using a mail sink. Size actual sender limits separately. [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) |
| Supabase Pro | Published inclusions include 100,000 MAU, 8 GB DB disk per project, 100 GB file storage, 250 GB uncached and 250 GB cached egress. MAU headroom is ample even at 10,000 registered users. Check media, growth and other projects sharing the organization first. [Pricing](https://supabase.com/pricing) |
| PostgreSQL | Micro lists 60 database connections, 200 pooler clients and 15 default pool size. Small lists 90, 400 and 15 respectively. Reserve capacity for Auth, API, jobs and operators. Upgrading compute alone need not change the pool. Benchmark Micro first and compare Small if waits or CPU remain high after tuning. [Compute limits](https://supabase.com/docs/guides/platform/compute-and-disk) |
| Realtime | Free lists 200 connections and 100 messages/s. Pro lists 10,000 connections and 2,500 messages/s as service limits. Pro includes 500 peak connections and 5 million messages/month in billing. 300 modeled sockets fit the inclusion but the uncoalesced monthly scenario exceeds it. Confirm actual project limits and overage settings. [Limits](https://supabase.com/docs/guides/realtime/limits) · [Peak billing](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-peak-connections) · [Message accounting](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages) |
| Vercel Pro | Candidate Node host for the single Next.js deployment. The standard 4.5 MB function body limit makes direct authorized storage uploads and signed export downloads preferable. Short handlers only. Do not depend on extended runtime options or hold subscriptions in functions. Validate actual concurrency ramp, cold starts, throttles, CPU, memory duration and regional transfer under load. [Function limits](https://vercel.com/docs/functions/limitations) |
| Vercel usage | At the high case, if each dynamic request invokes one function consuming 20 ms active CPU, estimate 1.2M invocations and 6.67 active CPU hours/month. At 1 GB provisioned per active request for 400 ms, a simple unshared model gives 133.3 GB-hours. Check billed concurrency and routing separately. Published starting rates of $0.128/CPU-hour, $0.0106/GB-hour and $0.60/M invocations give roughly $2.99 for those three meters before credits. This excludes other products, region changes and request amplification. [Vercel pricing](https://vercel.com/pricing) |

## Budget and scaling triggers

Illustrative USD monthly base for one operator, local development and two continuously running Micro projects in one paid organization. Supabase Pro $25 + 2 × approximately $10 compute − $10 compute credit + Vercel Pro $20 ≈ **$55/month** before variable charges. Seven-day production PITR at $100 adds approximately **$155/month total**. Confirm actual compute, retention, team seats, transfer, SMTP, object backup, observability, domain and taxes separately. Never add metered estimates twice where usage credits cover them. [Supabase pricing](https://supabase.com/pricing) · [Vercel pricing](https://vercel.com/pricing)

Propose alerts at 60%, 80% and 95% of monthly budget or projected allowance. Track usage by environment and per active user. Watch connection and CPU saturation independently of monthly cost. Sustained >70% of measured safe pool/CPU or p95 acquisition >100 ms for 10 minutes triggers investigation. Fix query plans, fan-out, media or queue concurrency before buying capacity. Shed optional presence and recommendations before affecting workout sync. Require approval for spend changes.

For 10,000+ users, replay both the same load over ten times the data and a separate linear sensitivity case (5,000 DAU, 2,000 concurrent, 400 requests/s, 3,000 sockets). These are stress scenarios. At unchanged holding times that implies 40 busy DB connections and far more billable traffic. Recheck actual ratios, address hot locks and upgrade the primary before considering replicas for stale-tolerant reads. Scale stateless web replicas within DB budgets. Isolate workers only if measured backlog persists. Revisit partitioning, read replicas or service boundaries with a recorded bottleneck and cost comparison.
