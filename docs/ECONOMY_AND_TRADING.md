# Economy and trading specification

M20–40 contain the full item catalog, recipes, trade examples and market controls. No real-money purchase, cash-out, paid chest or competitive item advantage. Figures here are candidate policy.

## Loot contract

Integer basis points in Common, Uncommon, Rare, Epic, Legendary, Mythical order. Each row sums to 10,000.

| Pool | C | U | R | E | L | M |
|---|---:|---:|---:|---:|---:|---:|
| Standard |4500|2800|1500|800|350|50|
| Bronze |6500|2500|800|180|20|0|
| Silver |4000|3500|1700|600|180|20|
| Gold |2000|3000|3000|1400|500|100|
| Diamond |500|1500|3500|3000|1200|300|

Validate both rarity and within-rarity weights. Weekly, raid, seasonal, special, Golden Key and milestone pools reference explicit versions. Solo has the same standard tables. High rarity prioritizes cosmetics. Participation grants fixed materials outside pity.

Proposed pity shares eligible earned Bronze–Diamond primary openings across modes and seasons. After eight consecutive misses guarantee Epic+ on ninth. After twenty Legendary misses guarantee Legendary+ on 21st. Higher floor wins. Reset each counter only on meeting its tier, otherwise increment. Special, Key and bonus rolls neither advance nor reset. Keep separate promotional pools only with published terms.

Lock chest, inventory, active modifiers and pity. Apply Key Rare+ or pity floor, then proposed Lucky Charm ×1.1 weight for Rare+ among allowed outcomes. Normalize using largest remainders, stable ID tie-break. Reject empty pools. Show exact effective distribution and counters before confirmation. On stale preview refresh before consumption. Server CSPRNG uniform integer [0,10000) selects cumulative interval. Record draw, odds, rule version, modifiers, pity before/after and grant. Duplicator adds at most one unmodified extra eligible roll excluding itself and other recursive triggers. Prevalidate alternate drops for capacity-limited items, publish substitutions and grant bound material on duplicate Proxy. Preserve unopened chest if space insufficient. No reroll by retry. No near misses.

## Inventory and effects

Propose 12 slots. Stack only identical definitions with identical restrictions and expiry. Enforce total owned quantity across equipped and escrowed units. Server requires valid ownership, unconsumed, unlocked and now < expires_at on every operation including settlement, regardless of cleanup. Splits inherit source and timestamps. Record every owner transition. Activation consumes or reserves one effect atomically.

| Items | Effect |
|---|---|
| XP Potion, XP Overdrive | next scheduled base XP ×1.10 or ×1.50, exclusive, 7 days |
| Coin Pouch, Forge Stone | bounded ledger grant or crafting material |
| Time Warp, Quest Reroll | same-week reschedule preserving game scheduling bonus only, 7 days. Replace optional quest, 14 days. |
| Proxy Token, Phoenix Feather, Guardian's Blessing | protect one eligible missed slot, restore broken streak within 48 hours, or protect plus aura respectively. 14 days, max one each, shared rolling seven-day use gate proposed. |
| Lucky Charm, Loot Duplicator, Golden Key | next eligible modified odds within 7 days, one extra roll within 14 days, special Rare+ pool within 14 days respectively |
| Relic of Ascension, Monarch's Crown | permanent aura/title or frame/entrance unlock |

Proxy expires exactly original acquisition + 336 hours UTC, maximum one. No refresh via duplicates, transfers, craft or escrow. Lock account cooldown family across all equivalent items. Check prior scheduled miss, exclude rest, recovery and already protected slots. No writes to attendance, fitness, XP, quest evidence, scores or damage. Apply identical constraints at recipient. Medical pauses never need an item.

## Money and exchanges

Gold is earned and transferable. Ascension Crystals are milestone-only and account-bound. Journal issuance against system source, spend against sinks, transfers net zero including fees. Available → reserved for holds. Never accept client balances. Reconcile bucket sums and outstanding holds per currency daily.

1. Draft → pending → countered or awaiting confirmation → accepted → completed. Rejected, cancelled, expired or failed are terminal. Only two eligible parties, including private or guild scope. Offer lines can include multiple items and Gold both ways. Keep messages and immutable versions. Each counter advances current version, invalidating earlier acceptances. Sending is not accepting.
2. Proposed soft offers until final acceptance. Lock linked listing, trade, parties, inventories, items and wallets in consistent order. Require both explicit accepts on current version. Recheck blocks, membership, expiration, ownership, transfer flags, escrow scope, gift and trade cooldowns, available balances and resulting capacity and stack limits. Reject self-trades.
3. Transfer both sides, journal, ownership, sale, receipt, inbox outbox and final state in one transaction. Any error rolls back all transfers. Mark terminal failure separately only if still current. Gifts use a one-sided exchange with friend consent and recipient checks. Preserve original expiry. Release incompatible offers on sale.
4. Forge validates locked inputs, quantities, binding, season, fees and output space before consuming. Proposed 5 Common → Uncommon, 4 Uncommon → Rare, stone plus fee for upgrade, duplicate cosmetic fusion or dismantle. Never refresh protection, launder binding or recursively generate sellable gains.

## Market phases

Wandering Merchant rotates limited stock weekly with account limits. Lock stock and purchase counters. Simulate merchant, craft and resale cycles before publishing. Bazaar supports public, private, guild and wanted listings. Lock offered item until cancellation, expiry or sale. Wanted posts grant no ownership. Fixed buy uses settlement checks. Negotiable, barter and mixed proposals reference one listing via trades. Filter expired items at read and execution.

Auction escrow requires item lifetime beyond end plus settlement buffer and maximum extension. Propose no extension initially and cancellation only before first bid. Lock auction and wallets, check increment and deadline, reserve new bid and release previous hold atomically. Notify after commit. At close settle once, transfer reserved Gold and item or unwind on invalidity, no bids or unsafe expiry. Check recipient capacity again. Monitor deliberate invalidation.

Show asking prices separately from completed Gold sales. Exclude barter, gifts, related suspicious accounts and thin samples (proposed fewer than ten comparable sales). Bucket by remaining life and rarity, show count, mean, median, range, history and comparable offers. Flag circular flows, wash sales and concentrated issuance for review. Monitor balances, concentration, sources, sinks, supply, consumption, expiry, rarity, turnover and inflation. Gate fees, prestige sinks, guild upgrades and expansion on simulation and observed demand.

## Growth and operator controls

Before expanding each cohort, simulate 10, 50, 250, 1,000 and 10,000 registered users with realistic activity fractions. Stress thin markets and concentrated guilds as well as high volume. Report issuance minus sinks separately from transfers, holds, compensation and burn. Reconcile every currency and owned item daily and after recovery. Compare rarity outcomes conditional on pity, modifiers and policy version. Investigate deviations with sample-size thresholds before retuning. Disable transfers or claims on unexplained discrepancies. Keep safe personal entitlements pending. Follow [independent correction controls](ADMINISTRATION.md) and preserve ledger history.
