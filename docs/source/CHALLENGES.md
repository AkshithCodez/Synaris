# ADDITIONAL REQUIREMENTS — SOLO, DUO, TRIO AND SQUAD CHALLENGE SYSTEM

Extend the previously defined fitness RPG architecture to support independent and cooperative challenge modes.

Guild membership must not be required to participate in challenges, earn loot, fight bosses or progress through the RPG system.

## 1. Challenge modes

Implement:

- Solo: One player
- Duo: Two players
- Trio: Three players
- Squad: Initially four to six players, configurable
- Guild: Larger guild-based cooperative challenges

Users should be able to create, join, invite friends to and participate in appropriate challenge modes.

Challenge participation should be independent of guild membership.

Solo players must have access to meaningful progression, quests, bosses, loot, cosmetics and every item rarity tier.

Multiplayer modes should provide cooperative experiences and exclusive team-themed cosmetics rather than making solo progression inferior.

## 2. Challenge types

Support a configurable challenge framework capable of implementing:

- Personal boss battles
- Cooperative boss raids
- Dungeon exploration
- Expeditions
- Treasure hunts
- Tower progression
- Territory conquest
- Rival competitions
- Weekly consistency challenges
- Long-term consistency challenges
- Recovery challenges
- Seasonal challenges

Challenge types should be reusable across different participation modes where appropriate.

Do not hardcode every challenge as a guild raid.

## 3. Individual contribution budgets

Every participant must receive an individual contribution budget based on their own fitness commitments and eligible objectives.

Normalize contribution so users with different weekly workout commitments can participate fairly.

Example:

Player A commits to five workouts.
Player B commits to three workouts.
Player C commits to four workouts.
Player D commits to six workouts.

Each player receives a maximum contribution budget of 1,000 boss damage.

The total available squad damage is 4,000.

A player completing five out of five workouts receives the same maximum personal contribution as a player completing three out of three workouts.

A single player must never be able to contribute the entire team's required contribution.

Additional workouts beyond a player's configured commitment must not bypass their contribution cap.

Use the previously defined weighted contribution formula where appropriate:

- Personal workout goal completion: 50%
- Planned workout completion: 20%
- Challenge or guild quest contribution: 20%
- Recovery and consistency activities: 10%

All component values must be normalized and capped.

Adapt the formula appropriately for solo challenges where guild contribution is not applicable.

## 4. Boss scaling

Boss difficulty should scale according to:

- Challenge mode
- Number of participants
- Individual contribution budgets
- Challenge duration
- Challenge difficulty
- Eligible objectives

Proposed starting example:

- Solo: 1,000 HP
- Duo: 2,000 HP
- Trio: 3,000 HP
- Four-player squad: 4,000 HP
- Six-player squad: 6,000 HP

These values are illustrative and configurable.

Difficulty must not require users to perform unsafe additional exercise.

Use challenge complexity, consistency, duration and game mechanics rather than excessive physical workload.

## 5. Separate personal and team progression

Maintain two separate progression calculations:

Personal contribution:
The percentage of an individual's assigned objectives that they have completed.

Team contribution:
The combined eligible contribution of all challenge participants divided by the total team objective.

Do not distribute rewards equally simply because the team defeated a boss.

Individual reward chest quality must depend on personal contribution.

Team completion should unlock additional cooperative milestone rewards.

## 6. Individual reward distribution

Use the previously defined chest thresholds as initial values:

- Zero eligible contribution: No individual raid chest
- Above zero but below 30%: Participation reward
- 30% to below 60%: Bronze Chest
- 60% to below 80%: Silver Chest
- 80% to below 95%: Gold Chest
- 95% to 100%: Diamond Chest

Individual rewards should remain claimable when a multiplayer challenge fails, provided the player completed their own eligible objectives.

Example:

Player A completes 100% of personal objectives.
Player B completes 100%.
Player C completes 100%.
Player D completes 0%.

The team achieves 75% completion.

Players A, B and C receive their earned Diamond Chests.

Player D receives no individual raid chest.

The team does not receive the final boss victory bonus.

This ensures active players are not punished entirely for inactive teammates and prevents inactive players from receiving equal rewards.

## 7. Cooperative milestone rewards

Introduce shared milestone thresholds.

Proposed thresholds:

- 25% team completion: Minor milestone reward
- 50% team completion: Coin bonus
- 75% team completion: Crafting material bonus
- 100% team completion: Boss victory reward and exclusive cooperative reward opportunity

Team bonuses must have minimum personal participation requirements.

Scale team bonuses according to personal contribution where appropriate.

Do not award meaningful cooperative loot to players who made no eligible contribution.

## 8. Challenge participation lifecycle

Support:

- Create challenge
- Select challenge mode
- Select challenge type
- Select difficulty
- Invite participants
- Accept invitation
- Reject invitation
- Configure duration
- Confirm participant roster
- Start challenge
- Track individual progression
- Track team progression
- Complete challenge
- Fail or expire challenge
- Calculate rewards
- Claim rewards
- View challenge history

Snapshot relevant commitments and contribution budgets when a challenge begins.

Prevent users from retroactively changing commitments to manipulate rewards.

Define appropriate rules for:

- Leaving before a challenge starts
- Leaving after a challenge starts
- Inactive participants
- Participant replacement
- Illness or injury
- Recovery pauses
- Challenge cancellation
- Challenge expiration
- Reward settlement

Do not allow users to remove inactive participants at the end of a challenge simply to manipulate completion percentages.

Recovery-related adjustments must be handled fairly without requiring users to exercise through illness or injury.

## 9. Concurrent challenge participation

Users should be able to participate in solo, duo, trio, squad and guild challenges concurrently, subject to configurable limits.

A single eligible workout may advance multiple compatible active challenges.

Users must not be required to repeat the same physical activity separately for each game mode.

Prevent reward farming through excessive concurrent challenge participation.

Proposed starting rule:

- One active Solo challenge
- One active Duo challenge
- One active Trio challenge
- One active Squad challenge
- One active Guild challenge

These limits must be configurable.

Implement appropriate global reward budgets, challenge eligibility rules and duplicate event protection.

Do not repeatedly award base workout XP for the same workout merely because it contributes to multiple challenges.

## 10. Proxy token interaction

Proxy Tokens, Phoenix Feathers, Guardian's Blessings and equivalent protection items must not:

- Deal boss damage
- Increase actual workout attendance
- Increase personal contribution
- Increase team contribution
- Complete challenge objectives
- Increase competitive leaderboard scores

They may only protect their explicitly defined game streak or scheduling-related benefits.

XP multipliers must not multiply challenge contribution.

## 11. Challenge UI requirements

Add the following screens and components:

- Challenge discovery
- Challenge mode selection
- Challenge creation
- Challenge invitation
- Active challenges dashboard
- Solo dungeon screen
- Duo challenge screen
- Trio challenge screen
- Squad challenge screen
- Challenge participant roster
- Individual contribution breakdown
- Team contribution breakdown
- Boss battle progress
- Milestone reward preview
- Personal reward preview
- Challenge result summary
- Challenge history

Every multiplayer challenge should clearly show:

- Each participant's assigned objectives
- Each participant's completed objectives
- Personal contribution percentage
- Maximum allowed contribution
- Damage dealt where applicable
- Team completion percentage
- Remaining challenge duration
- Individual reward eligibility
- Team reward eligibility

Avoid publicly displaying sensitive personal fitness or health information without permission.

## 12. Database and architecture updates

Extend the existing database design with appropriate reusable challenge entities.

Potential entities:

- Challenge mode definitions
- Challenge type definitions
- Challenge definitions
- Challenge instances
- Challenge participants
- Challenge invitations
- Challenge objective definitions
- Participant objective assignments
- Participant commitment snapshots
- Contribution budgets
- Contribution events
- Challenge milestones
- Milestone rewards
- Personal reward entitlements
- Team reward entitlements
- Challenge settlement records
- Challenge participation history

Reuse existing workout, guild, quest, loot and currency systems rather than duplicating their functionality.

All contribution calculations and reward settlements must be server-authoritative, transactional and idempotent.

## 13. Additional testing requirements

Test that:

- Solo players can earn every standard rarity tier.
- Users with different weekly commitments receive fair contribution budgets.
- One squad member cannot complete the entire team's contribution.
- Additional workouts cannot bypass personal contribution caps.
- Inactive participants do not receive equal rewards.
- Active participants retain earned personal rewards when a team challenge fails.
- Team rewards require appropriate participation.
- Proxy Tokens cannot contribute boss damage.
- XP multipliers cannot inflate contribution.
- A single workout does not generate duplicate base XP.
- Concurrent challenges cannot create unlimited rewards.
- Mid-challenge commitment changes cannot manipulate contribution.
- Participant removal cannot retroactively inflate completion.
- Challenge rewards cannot be claimed twice.
- Challenge settlement cannot execute twice.

Update all relevant project documentation, database diagrams, architecture specifications, game mechanics documents, UI specifications and implementation checklists to incorporate these requirements.

Preserve the original project vision and all previously discussed functionality.

The central principle is:

Players should benefit from cooperation without becoming entirely dependent on other players for their individual fitness and RPG progression.
