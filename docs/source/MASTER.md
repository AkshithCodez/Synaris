# MASTER PROJECT PROMPT — GAMIFIED SOCIAL FITNESS RPG APPLICATION

## 1. Project vision

I want to build a comprehensive, mobile-first, gamified social fitness application for myself and my friends, with the potential to scale to a larger user base in the future.

This should NOT be a conventional gym tracking application with a few achievements and badges added to it.

The application should function as a genuine fitness-based multiplayer RPG, where real-world fitness activities drive virtual character progression, experience points, ranks, guild activities, boss battles, loot drops, item collection, crafting, trading, bargaining and a complete virtual economy.

The core philosophy is:

**Real-life fitness progression drives virtual character progression.**

The application should combine:

- Personalized workout management
- Comprehensive exercise library
- Animated exercise demonstrations
- Interactive muscle anatomy
- Live workout tracking
- Fitness progress analytics
- Indian-centric nutrition management
- AI-powered fitness recommendations
- Social fitness features
- Multiplayer RPG mechanics
- Guilds and cooperative boss battles
- Contribution-based rewards
- Probability-based loot distribution
- Item inventory and crafting
- Player-to-player trading and bargaining
- Virtual marketplace and economy
- Character customization and progression

The working name can be Ascend, IronQuest, IronGuild, GymForge or Titan Protocol. The final name has not yet been decided. Keep branding configurable.

---

# 2. Instructions before development

Do not immediately begin implementing random features.

First:

1. Inspect the existing repository, if one exists.
2. Understand the complete requirements in this prompt.
3. Identify dependencies between different modules.
4. Prepare a comprehensive Product Requirements Document.
5. Prepare a system architecture document.
6. Prepare the complete database schema and entity relationships.
7. Prepare a screen-by-screen UI/UX specification.
8. Prepare a game mechanics and economy specification.
9. Prepare an API and backend architecture specification.
10. Prepare a phased implementation roadmap.
11. Identify technical challenges, licensing requirements, security concerns and unresolved product decisions.
12. Create a master implementation checklist.

Maintain documentation inside the repository so that future Codex sessions can recover the complete project context.

Suggested documentation structure:

- AGENTS.md
- docs/PROJECT_CONTEXT.md
- docs/PRODUCT_REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/DATABASE_SCHEMA.md
- docs/API_SPECIFICATION.md
- docs/UI_UX_SPECIFICATION.md
- docs/GAME_MECHANICS.md
- docs/ECONOMY_AND_TRADING.md
- docs/AI_FEATURES.md
- docs/SECURITY.md
- docs/IMPLEMENTATION_ROADMAP.md
- docs/MASTER_CHECKLIST.md
- docs/DECISIONS.md

The AGENTS.md file should provide persistent instructions for future coding agents and reference the relevant documentation.

Do not treat proposed numerical values in this prompt as permanently finalized. They are initial balancing assumptions and should be configurable.

Do not silently remove features because they are difficult. Place them in an appropriate future implementation phase.

Clearly distinguish confirmed requirements, proposed features, implementation assumptions and unresolved decisions.

Do not begin major implementation until the initial planning and architecture have been presented for review.

---

# 3. User authentication and onboarding

Implement secure authentication and user profiles.

Collect the following information during onboarding:

- Username
- Display name
- Profile picture
- Age
- Height
- Current body weight
- Optional target weight
- Fitness experience
- Fitness goals
- Weekly gym commitment
- Preferred workout duration
- Available equipment
- Dietary preferences
- Food allergies
- Food restrictions
- Exercise restrictions
- Injury-related limitations
- Preferred measurement units

Fitness goals:

- Fat loss
- Muscle gain
- Body recomposition
- Strength improvement
- Endurance improvement
- General fitness
- Maintenance

Experience levels:

- Beginner
- Intermediate
- Advanced

Users should be able to set their weekly gym commitment anywhere between 3 and 7 days.

Users must be able to modify their fitness goals and preferences later.

Weekly commitment changes should not retroactively manipulate competitive scores. Changes can take effect from the next weekly cycle, with appropriate exceptions for illness, injury or recovery.

The application must not encourage users to train seven days simply to earn more rewards.

---

# 4. Main dashboard

The home dashboard should function as the user's daily mission control centre.

Display:

- Character avatar
- Current level
- Current rank
- XP progress bar
- Weekly workout goal
- Completed workout count
- Actual workout consistency
- In-game streak
- Today's scheduled workout
- Daily quests
- Weekly quests
- Current guild raid
- Recent achievements
- Unclaimed rewards
- Inventory notifications
- Expiring items
- Pending trade offers
- Nutrition summary
- Calories consumed
- Protein consumed
- Water intake
- Recovery status
- Recent personal records
- Friend activity

The dashboard should prioritize starting and completing workouts rather than overwhelming users with game information.

---

# 5. Custom workout scheduling

Users must have complete freedom to create their own weekly workout schedules.

Allow users to assign each day a workout category.

Examples:

- Push
- Pull
- Legs
- Chest
- Back
- Arms
- Shoulders
- Upper body
- Lower body
- Full body
- Core
- Cardio
- Mobility
- Recovery
- Rest
- Custom workout category

Support predefined workout splits:

- Push Pull Legs
- Upper Lower
- Arnold Split
- Bro Split
- Full Body
- Custom Split

Users should be able to:

- Create multiple workout schedules.
- Assign workouts to specific days.
- Add and remove exercises.
- Reorder exercises.
- Specify sets and repetitions.
- Specify target weights.
- Configure rest periods.
- Create supersets.
- Configure warm-up sets.
- Add drop sets.
- Add exercise notes.
- Duplicate workouts.
- Duplicate entire schedules.
- Reschedule workouts.
- Replace exercises.
- Share workout templates with friends.
- Import workout templates from friends.
- Archive previous schedules.
- View historical schedules.
- Generate schedules using AI.

A user selecting Push Day should be shown relevant exercises for chest, shoulders and triceps.

However, users must still be allowed to manually add exercises from any category.

Workout plans should remain fully customizable.

---

# 6. Comprehensive exercise library

Build an extensive exercise database covering all major muscle groups and equipment categories.

Equipment categories:

- Barbell
- Dumbbell
- Cable
- Machine
- Smith machine
- Kettlebell
- Resistance band
- Bodyweight
- Mat
- Pull-up bar
- Cardio equipment
- Other equipment

Muscle groups:

- Chest
- Upper chest
- Lower chest
- Lats
- Upper back
- Middle back
- Lower back
- Trapezius
- Front deltoids
- Side deltoids
- Rear deltoids
- Biceps
- Triceps
- Forearms
- Quadriceps
- Hamstrings
- Glutes
- Calves
- Hip abductors
- Hip adductors
- Abdominals
- Obliques
- Core
- Other relevant muscle groups

Every exercise should contain:

- Exercise name
- Alternative names
- Description
- Exercise category
- Primary muscles
- Secondary muscles
- Stabilizing muscles where appropriate
- Required equipment
- Difficulty level
- Compound or isolation classification
- Starting position
- Step-by-step execution instructions
- Breathing technique
- Common mistakes
- Correct posture guidance
- Expected muscular tension
- Safety precautions
- Exercise alternatives
- Recommended rest ranges
- Animated exercise demonstration
- Muscle activation illustration
- Personal performance history

Users should be able to search, filter and sort exercises.

Filters should include muscle group, equipment, difficulty, workout category and exercise type.

Allow users to favorite exercises and create custom exercises.

Do not use copyrighted exercise animations or datasets without appropriate permission or licensing.

Investigate legally usable exercise datasets, animation assets and anatomical models before selecting a provider.

Design the exercise database so additional exercises can be imported without requiring code changes.

---

# 7. Animated exercise demonstrations and muscle anatomy

Exercise animations are a major requirement.

Each exercise should have a looping animation showing correct movement execution.

Possible implementation approaches:

- Lottie animations
- WebM videos
- GIF animations
- 2D illustrations
- Skeletal animations
- Three.js-based 3D models
- GLB or GLTF models

The exercise screen should highlight:

- Primary muscles in one color
- Secondary muscles in another color
- Stabilizing muscles where appropriate

The application should explain where muscular tension is normally expected.

Do not imply that pain or joint pressure is desirable.

Add an interactive human anatomy model with front and back views.

Users should be able to select a muscle group directly from the body model and discover exercises targeting that muscle.

Potential advanced functionality:

- Rotate the 3D anatomy model.
- Zoom into muscle groups.
- Toggle muscle layers.
- Highlight muscles during an exercise animation.
- Display weekly muscle training coverage.
- Visualize neglected muscle groups.

Use lightweight 2D alternatives where 3D models would negatively affect mobile performance.

---

# 8. Live workout tracking

Implement a complete workout session logger.

Users should be able to record:

- Exercise performed
- Set number
- Weight
- Repetitions
- Duration
- Distance where applicable
- RPE
- Repetitions in reserve
- Rest duration
- Set type
- Exercise notes
- Workout notes

Set types:

- Warm-up
- Working set
- Drop set
- Superset
- Other custom types

Features:

- Start workout.
- Pause workout.
- Resume workout.
- Finish workout.
- Add or remove exercises during a session.
- Add or remove sets.
- Automatically load previous workout values.
- Display previous personal bests.
- Detect new personal records.
- Calculate workout volume.
- Display total workout duration.
- Automatically start rest timers.
- Provide rest timer notifications.
- Allow exercise substitutions.
- Support assisted and bodyweight exercises.
- Support timed exercises and cardio exercises.
- Save incomplete sessions.
- Support offline workout logging.
- Synchronize sessions after reconnecting.

The workout logger must be extremely fast and easy to use while exercising.

Avoid unnecessary animations, excessive taps and complicated navigation during active workouts.

---

# 9. Fitness progress analytics

Maintain accurate historical fitness records.

Track:

- Body weight
- Height
- Body measurements
- Workout attendance
- Weekly workout commitment
- Workout duration
- Total sets
- Total repetitions
- Training volume
- Personal records
- Strength progression
- Estimated one-repetition maximum
- Muscle group training volume
- Exercise-specific progression
- Cardio progression
- Nutrition consistency
- Protein intake
- Calorie intake
- Hydration
- Recovery trends
- Optional progress photographs

Provide daily, weekly, monthly, yearly and custom date-range dashboards.

Visualizations should include:

- Body weight trend charts
- Weekly weight averages
- Strength progression charts
- Exercise-specific history
- Training volume charts
- Muscle group distribution
- Workout attendance heatmaps
- Calendar-based activity history
- Personal record timelines
- Weekly consistency charts
- Nutrition trend charts
- Body measurement comparisons
- Muscle coverage heatmaps

Users should be able to compare progress over different periods.

Progress photographs and body measurements must be private by default.

Users must explicitly choose what fitness information they share with friends.

Do not rank users based on body weight, body appearance or rapid weight loss.

---

# 10. Indian-centric nutrition system

Nutrition should be specifically designed around Indian foods and dietary habits rather than relying entirely on Western food databases.

Support:

- North Indian food
- South Indian food
- Regional Indian cuisines
- Homemade meals
- Restaurant meals
- Vegetarian diets
- Vegan diets
- Eggetarian diets
- Non-vegetarian diets
- Dairy-free diets
- Soya-free diets
- Custom dietary restrictions

Example food categories:

- Rice
- Roti
- Chapati
- Paratha
- Idli
- Dosa
- Pesarattu
- Upma
- Poha
- Dal
- Sambar
- Rasam
- Sabzi
- Curries
- Chicken
- Fish
- Eggs
- Paneer
- Curd
- Chickpeas
- Rajma
- Sprouts
- Peanuts
- Roasted chana
- Fruits
- Oats
- Whey protein
- Other regional foods

Implement:

- BMR estimation
- TDEE estimation
- Goal-based calorie recommendations
- Protein targets
- Carbohydrate targets
- Fat targets
- Meal planning
- Meal logging
- Custom food creation
- Custom recipes
- Ingredient-level nutrition calculations
- Food substitution recommendations
- Budget-friendly meal plans
- Weekly grocery lists
- Water tracking
- Meal reminders
- Nutrition progress analytics

Support Indian household measurement units:

- Katori
- Cup
- Glass
- Spoon
- Teaspoon
- Tablespoon
- Roti
- Piece
- Serving
- Grams
- Millilitres

Household measurements should have configurable approximate gram conversions.

Homemade Indian food nutritional values should be treated as estimates because ingredients, cooking methods, oil and serving sizes vary.

Users should be able to customize generated meal plans based on budget, food availability, preferences and restrictions.

Avoid unsafe calorie recommendations and excessive dietary restrictions.

Nutrition tracking must remain optional and must not be used to shame users or penalize eating behavior.

---

# 11. Recovery and fatigue management

Add an optional daily recovery check-in.

Collect:

- Sleep duration
- Energy level
- Muscle soreness
- Perceived fatigue
- Stress level
- Optional recovery notes

Provide suggestions such as:

- Continue planned workout.
- Reduce workout intensity.
- Substitute exercises.
- Consider additional recovery.
- Consider a deload week.

Recovery recommendations should be conservative and should not be presented as medical diagnoses.

Support illness, injury and planned recovery periods.

Users should not lose game progression simply because they need medically necessary rest.

Recovery activities should not require exercising through pain or fatigue.

---

# 12. RPG character progression

Every user should have a virtual RPG character representing their fitness journey.

Character progression should include:

- Character level
- Experience points
- Rank
- Profile titles
- Achievements
- Equipment
- Avatar cosmetics
- Animated profile frames
- Character auras
- Entrance animations
- Skill trees
- Prestige levels
- Collection progress

Possible rank progression:

- Bronze: Levels 1–10
- Silver: Levels 11–20
- Gold: Levels 21–35
- Platinum: Levels 36–50
- Diamond: Levels 51–70
- Master: Levels 71–90
- Titan: Levels 91–100
- Legend: Level 100+

These are proposed values.

Design a configurable XP progression curve.

Do not hardcode progression thresholds throughout the frontend.

The user should receive meaningful visual feedback when:

- Levelling up
- Unlocking a rank
- Achieving a personal record
- Completing a weekly goal
- Receiving rare loot
- Unlocking a cosmetic
- Defeating a guild boss

Animations should be skippable and should respect reduced-motion accessibility settings.

---

# 13. XP reward system

Proposed starting XP values:

- Complete scheduled workout: 100 XP
- Complete planned exercises: 30 bonus XP
- Achieve personal record: 50 XP
- Complete weekly commitment: 200 XP
- Log weekly progress: 20 XP
- Complete eligible recovery activity: 20 XP
- Complete group quest: 100 XP

These values must be configurable and balanced.

Important rules:

- Do not reward unlimited extra workouts.
- Do not encourage excessive training.
- Do not reward unsafe increases in weight.
- Personal records must have validation and reasonable reward limits.
- Duplicate workout logs must not generate duplicate rewards.
- Editing a workout must not repeatedly generate XP.
- XP must be calculated and awarded server-side.
- Reward operations must be idempotent.
- XP bonuses from consumables should not inflate competitive contribution scores.

Maintain an XP transaction ledger.

---

# 14. Quests and achievements

Implement:

- Daily quests
- Weekly quests
- Monthly quests
- Personal quests
- Guild quests
- Secret quests
- Seasonal quests
- Milestone achievements
- Optional bounty board

Example quests:

- Complete your scheduled workout.
- Complete your weekly workout commitment.
- Log your weekly progress.
- Complete an appropriate recovery activity.
- Participate in a guild quest.
- Achieve a validated personal milestone.

Example achievements:

- Unstoppable: Four consistent weeks
- Iron Warrior: 100 workouts
- Locked In: Complete weekly goal
- Limit Breaker: Ten personal records
- Brotherhood: Complete a group quest
- The Veteran: One year of training

Additional achievement categories:

- Strength
- Endurance
- Consistency
- Recovery
- Social participation
- Guild contribution
- Item collection
- Crafting
- Trading
- Seasonal participation

Quests must adapt to individual workout plans and experience levels.

Do not create quests that require users to exceed their safe training schedule.

---

# 15. Friends and social system

Users should be able to:

- Search for friends.
- Send friend requests.
- Accept or reject requests.
- View friend profiles.
- View shared achievements.
- View shared workout activity.
- React to personal records.
- Share workout templates.
- Import workout templates.
- Challenge friends.
- Create private competitions.
- Work out together.
- Synchronize workout sessions.
- Create accountability partnerships.
- Gift eligible items.
- Trade items.
- Bargain through counteroffers.

Add privacy settings for:

- Profile visibility
- Workout visibility
- Inventory visibility
- Achievement visibility
- Nutrition visibility
- Body measurement visibility
- Friend requests
- Trade requests
- Activity feed visibility

Include blocking, reporting and notification controls.

---

# 16. Fair leaderboards

Leaderboards must be based on normalized goal completion rather than absolute workout attendance or weight lifted.

Example:

- User A commits to three days and completes three days: 100%.
- User B commits to five days and completes four days: 80%.
- User C commits to seven days and completes four days: approximately 57%.

User A should be ranked above the other users.

Support:

- Weekly friend leaderboard
- Guild leaderboard
- Seasonal leaderboard
- Personal consistency leaderboard
- Contribution leaderboard

Leaderboard scoring must be transparent.

Do not allow users to manipulate their weekly commitment retroactively.

Proxy tokens must not increase actual fitness attendance or competitive contribution.

---

# 17. Guild system

Users should be able to create and join private fitness guilds.

Guild features:

- Guild name
- Guild description
- Guild emblem
- Guild banner
- Guild owner
- Guild administrators
- Guild members
- Guild activity feed
- Guild announcements
- Guild quests
- Guild leaderboard
- Guild contribution history
- Guild raids
- Guild treasury
- Guild upgrades
- Guild trading post
- Guild cosmetics
- Guild invitation system

Guilds should have configurable member limits.

Guild treasury rewards can unlock:

- Banners
- Backgrounds
- Raid themes
- Guild emblems
- Other shared cosmetics

Guild participation must not require sharing private body measurements or nutrition records.

---

# 18. Cooperative boss battles and raids

Introduce cooperative multiplayer boss battles.

Example boss:

The Iron Golem

- Total HP: 10,000
- Raid duration: One week
- Guild members deal damage by completing eligible fitness activities.
- Every member contributes toward defeating the boss.
- Boss defeat unlocks contribution-based rewards.

Other possible raid themes:

- Inferno Raid
- Frozen Citadel
- Shadow Dungeon
- Titan Awakening

Boss HP should scale appropriately with guild size and expected participation.

Boss damage should be calculated using normalized contribution, not absolute weight lifted.

Avoid allowing unlimited damage through excessive exercise.

Support:

- Weekly raids
- Monthly raids
- Seasonal bosses
- Boss phases
- Raid milestones
- Contribution tracking
- Shared progress bars
- Individual rewards
- Guild-wide rewards
- Exclusive raid cosmetics

Boss battle progress should update in real time.

Provide a participation reward or milestone reward even when the guild fails to defeat the boss, where appropriate.

---

# 19. Contribution-based reward system

This is one of the most important game mechanics.

Rewards should depend on individual contribution rather than giving every guild member identical loot.

Proposed contribution formula:

Contribution Score =
50% × Personal workout goal completion
+ 20% × Planned workout completion
+ 20% × Guild quest contribution
+ 10% × Recovery and consistency activities

Normalize every component to a value between 0 and 100.

The final contribution score should range from 0 to 100.

Personal workout goal completion must be capped at 100%.

Example:

Weekly commitment: 5 days
Completed workouts: 4 days
Planned workout completion: 90%
Guild contribution: 80%
Recovery completion: 100%

Contribution score:

40 + 18 + 16 + 10 = 84

This qualifies for a Gold Chest.

The formula is a proposed starting point.

Avoid double-counting the same activity across contribution components without intentional balancing.

Users should be able to earn maximum contribution without performing unsafe additional workouts or disclosing sensitive health information.

---

# 20. Loot rarity system

Introduce the following item rarities:

1. Common — Grey
2. Uncommon — Green
3. Rare — Blue
4. Epic — Purple
5. Legendary — Gold
6. Mythical — Red or cosmic animated styling

Proposed general drop probabilities:

- Common: 45%
- Uncommon: 28%
- Rare: 15%
- Epic: 8%
- Legendary: 3.5%
- Mythical: 0.5%

Higher rarity should generally correspond to higher cosmetic value, scarcity or utility.

However, mythical and legendary rewards should predominantly be cosmetic or collection-based to prevent unfair competitive advantages.

The application must have a configurable loot table system.

Loot rolls must be generated server-side.

Record loot generation events for auditing.

Do not allow clients to determine their own rewards.

---

# 21. Contribution-based loot chests

Chest tiers:

- Participation: Below 30 contribution points
- Bronze: 30 to below 60
- Silver: 60 to below 80
- Gold: 80 to below 95
- Diamond: 95 to 100

Proposed probability distribution:

| Rarity | Bronze | Silver | Gold | Diamond |
|---|---:|---:|---:|---:|
| Common | 65% | 40% | 20% | 5% |
| Uncommon | 25% | 35% | 30% | 15% |
| Rare | 8% | 17% | 30% | 35% |
| Epic | 1.8% | 6% | 14% | 30% |
| Legendary | 0.2% | 1.8% | 5% | 12% |
| Mythical | 0% | 0.2% | 1% | 3% |

Every probability distribution must total exactly 100%.

Participation reward contents remain to be finalized.

Support different loot tables for:

- Standard rewards
- Weekly rewards
- Guild raids
- Seasonal events
- Special chests
- Golden Key chests
- Milestone rewards

Display reward probabilities transparently.

Do not allow loot chests to be purchased using real money.

Avoid manipulative near-miss animations or mechanics that encourage compulsive reward opening.

---

# 22. Functional item system

Items must have actual utility rather than being entirely cosmetic.

## Common items

XP Potion:
- Grants 10% additional game XP for the next eligible scheduled workout.
- Expires after seven days.
- Single use.

Coin Pouch:
- Grants a configurable amount of earned virtual currency.

## Uncommon items

Time Warp:
- Allows rescheduling a missed workout within the current week while protecting an eligible scheduling-related game bonus.
- Expires after seven days.
- Single use.
- Does not fabricate workout completion.

Quest Reroll:
- Replaces an optional quest with another appropriate quest.
- Expires after 14 days.

## Rare items

Proxy Token:
- Protects the in-game streak for one missed scheduled workout.
- Expires exactly 14 days after acquisition.
- Maximum inventory quantity: One.

Lucky Charm:
- Slightly increases higher-rarity probabilities for the next eligible chest.
- Expires after seven days.
- Non-stackable.
- Modified probabilities must remain transparent and total 100%.

Forge Stone:
- Crafting material used to create or upgrade eligible items.

## Epic items

XP Overdrive:
- Grants 1.5 times game XP for the next eligible scheduled workout.
- Expires after seven days.
- Single use.

Loot Duplicator:
- Grants one additional reward roll when opening an eligible chest.
- Expires after 14 days.
- Cannot recursively duplicate itself.

Phoenix Feather:
- Restores a recently broken game streak within 48 hours.
- Expires after 14 days.
- Maximum inventory quantity: One.

## Legendary items

Guardian's Blessing:
- Protects an eligible game streak against one missed scheduled workout.
- Grants a temporary cosmetic guardian aura.
- Expires after 14 days.
- Non-stackable.

Golden Key:
- Unlocks a special chest containing a guaranteed rare-or-higher reward.
- Expires after 14 days.

## Mythical items

Relic of Ascension:
- Unlocks a permanent exclusive animated avatar aura.
- Unlocks a mythical profile title.

Monarch's Crown:
- Unlocks an exclusive animated profile frame.
- Unlocks a guild entrance animation.

The system must support additional items through configurable item definitions.

---

# 23. Proxy token rules

This is a specifically requested core mechanic.

A Proxy Token should allow a user to protect their in-game streak when they miss a scheduled gym day.

Rules:

1. The token expires exactly 14 days after acquisition.
2. A user can hold a maximum of one Proxy Token.
3. Receiving another token must not reset the existing token's expiry.
4. The token can only be used for an eligible previously scheduled workout.
5. The token must not grant workout XP.
6. The token must not generate exercise records.
7. The token must not increase actual attendance.
8. The token must not increase guild contribution.
9. The token must not increase boss damage.
10. The token must not increase competitive leaderboard scores.
11. Proposed maximum usage is once per rolling seven days.
12. Trading or gifting must not reset the original expiration date.
13. Inventory limits must still apply when acquiring a token through trading.
14. Expired tokens cannot be converted into new streak-protection items.

All equivalent streak-protection items should share an appropriate cooldown or usage limit so that users cannot bypass restrictions using different item types.

Planned rest days must not require proxy tokens.

Illness and medically necessary recovery should have a separate fair pause or recovery mechanism.

Clearly distinguish actual workout attendance from protected game streaks.

---

# 24. Inventory management

Create an RPG-style inventory interface.

Proposed initial inventory size: 12 slots, subject to balancing.

Every item definition should contain:

- Item ID
- Name
- Description
- Rarity
- Item category
- Icon
- Animation asset where applicable
- Effect definition
- Maximum stack size
- Default lifetime
- Activation conditions
- Cooldown
- Tradable status
- Giftable status
- Craftable status
- Account-bound status
- Seasonal status

Every owned item instance should contain:

- Unique instance ID
- Item definition ID
- Current owner
- Original acquisition timestamp
- Expiration timestamp
- Acquisition source
- Quantity where stackable
- Activation status
- Trade lock status
- Listing status
- Consumption timestamp
- Ownership history where appropriate

Inventory features:

- Sort by rarity.
- Sort by expiry.
- Filter by category.
- Inspect item.
- Activate item.
- Equip cosmetic.
- Unequip cosmetic.
- Gift item.
- Trade item.
- List item on marketplace.
- Dismantle item.
- Craft item.
- View remaining lifetime.
- View item history.

Expired items must be unusable even if the scheduled cleanup process has not yet removed them.

Item expiration must be enforced by the backend using authoritative server time.

---

# 25. Item crafting, fusion and dismantling

Create a crafting system called The Forge.

Proposed example recipes:

- Five Common materials → One Uncommon material or eligible item.
- Four Uncommon materials → One Rare material or eligible item.
- Forge Stones plus virtual currency → Eligible item upgrade.
- Duplicate cosmetics → Cosmetic fusion or collection materials.

Crafting recipes must be configurable.

Allow users to dismantle unwanted eligible items into crafting materials.

Do not allow crafting to bypass:

- Item expiration
- Inventory limits
- Account-bound restrictions
- Streak-protection limits
- Seasonal restrictions

Expired protection items must not be renewable through crafting.

Mythical items should generally remain exclusive to major milestones, special events or rare reward drops.

Crafting transactions must be atomic.

---

# 26. Pity system

Implement a configurable pity system to prevent long-term contributors from being unfairly disadvantaged by poor luck.

Proposed rules:

- Guaranteed epic-or-higher reward after eight eligible chest openings without an epic-or-higher reward.
- Guaranteed legendary-or-higher reward after 20 eligible chest openings without a legendary-or-higher reward.

Maintain separate counters where necessary.

Define precisely:

- Which chest types qualify.
- Whether counters are shared across loot pools.
- When counters reset.
- How guaranteed rewards interact with Lucky Charms.
- How additional reward rolls interact with pity.
- How seasonal changes affect counters.

Pity counters should be visible to users.

All pity operations must be calculated server-side.

---

# 27. Virtual currency system

Introduce two initial currencies.

## Gold Coins

Tradable virtual currency earned through:

- Eligible workouts
- Weekly goals
- Quests
- Guild contributions
- Raid rewards
- Item sales
- Other approved game activities

Used for:

- Player-to-player trading
- Marketplace purchases
- Auctions
- Crafting
- Merchant purchases
- Cosmetic purchases

## Ascension Crystals

Non-tradable virtual currency earned through personal milestones and significant achievements.

Used for:

- Exclusive cosmetics
- Prestige rewards
- Account-bound character customization

Neither currency should be purchasable with real money.

Neither currency should be redeemable for real money.

Maintain an authoritative currency transaction ledger.

Support available balances and reserved balances.

Do not trust client-provided balances.

Prevent negative balances, duplicate rewards and unauthorized transfers.

---

# 28. Player-to-player trading

Trading is a specifically requested major feature.

Users must be able to trade items directly with friends and other eligible users.

Supported trade types:

- Item for item
- Item for coins
- Multiple items for one item
- Multiple items for multiple items
- Items plus coins
- Private trades
- Guild trades
- Gifts

Users should be able to inspect another user's publicly visible inventory and request an eligible item.

Example:

User A wants User B's Proxy Token.

User A offers:
- 150 Gold Coins

User B counteroffers:
- 200 Gold Coins
- One XP Potion

User A counteroffers:
- 175 Gold Coins
- One XP Potion

Both users accept the final offer.

The trade is executed atomically.

---

# 29. Bargaining and negotiation

Do not restrict trading to fixed-price purchases.

Implement a complete asynchronous bargaining system.

Features:

- Initiate trade request.
- Select offered items.
- Select requested items.
- Add offered currency.
- Request currency.
- Send offer.
- Receive offer.
- Accept offer.
- Reject offer.
- Counteroffer.
- Withdraw offer.
- Add negotiation messages.
- View complete negotiation history.
- Receive trade notifications.
- View trade expiration time.

Every counteroffer creates a new immutable offer version.

Changing an offer must invalidate previous acceptances.

Both participants must explicitly approve the same final offer version.

Suggested trade states:

- Draft
- Pending
- Countered
- Awaiting confirmation
- Accepted
- Completed
- Rejected
- Cancelled
- Expired
- Failed

The interface should show both sides of the proposed exchange.

Users should be able to inspect item rarity, remaining lifetime, effect, restrictions and recent market prices before accepting.

---

# 30. Trading security and transaction integrity

All trade execution must be server-side and atomic.

Before executing a trade, validate:

- Both users are authorized participants.
- Both users accepted the same offer version.
- All items still exist.
- All items are still owned by the expected users.
- All items are tradable.
- All items are unexpired.
- No item is already consumed.
- No item is locked by another trade or listing.
- Both users have sufficient available currency.
- Resulting inventories comply with capacity limits.
- Resulting inventories comply with per-item stack limits.
- Account-bound restrictions are respected.
- Trade restrictions and cooldowns are respected.

Use database transactions, appropriate row locking or equivalent concurrency control.

If any validation fails, the entire transaction must fail without partial transfers.

Preserve original item acquisition and expiration timestamps after ownership changes.

Maintain a complete trade audit history.

Implement:

- Idempotency keys
- Replay protection
- Duplicate request protection
- Concurrency protection
- Rate limiting
- Authorization checks
- Server-side validation

Prevent item duplication, double spending and trade manipulation.

---

# 31. Item gifting

Users should be able to gift eligible items to friends.

Example:

A friend has an upcoming examination and may miss a scheduled workout.

Another user can gift an unused Proxy Token.

Rules:

- Preserve original expiration date.
- Respect recipient inventory limits.
- Respect recipient stack limits.
- Apply gifting cooldowns or weekly limits where appropriate.
- Account-bound items cannot be gifted.
- Expired items cannot be gifted.
- Gift transactions must be atomic.
- Maintain gifting history.

Gifting must not provide a loophole for proxy stacking or continuous streak protection.

---

# 32. Marketplace — The Bazaar

Create a player-driven marketplace called The Bazaar.

Marketplace functionality:

- Browse listed items.
- Search items.
- Filter by rarity.
- Filter by category.
- Filter by remaining lifetime.
- Filter by price.
- Sort by price.
- Sort by listing time.
- Sort by expiry.
- Inspect item details.
- Purchase fixed-price listings.
- Submit negotiable offers.
- Submit barter offers.
- Submit mixed item-and-currency offers.
- Create wanted listings.
- Create private listings.
- Create guild-only listings.
- Maintain a wishlist.
- Receive relevant listing notifications.
- View transaction history.
- View recent market prices.

Example listings:

Proxy Token:
- Rare
- 11 days remaining
- 250 Gold Coins
- Negotiable

XP Overdrive:
- Epic
- Five days remaining
- 400 Gold Coins
- Fixed price

Golden Key:
- Legendary
- 12 days remaining
- 850 Gold Coins
- Accepting offers

All prices are illustrative.

Listings must automatically become unavailable when the underlying item expires.

Listed items must be locked against incompatible simultaneous operations.

---

# 33. Dynamic item economy

Item prices should emerge from player supply and demand rather than being permanently fixed.

Factors affecting value:

- Item rarity
- Item utility
- Remaining lifetime
- Supply
- Demand
- Seasonal availability
- Tradability
- Collection value
- Cosmetic exclusivity

Example proposed Proxy Token valuations:

- 14 days remaining: 300 coins
- 10 days remaining: 240 coins
- Seven days remaining: 180 coins
- Three days remaining: 90 coins
- One day remaining: 30 coins

These are example valuations, not mandatory fixed prices.

Provide market analytics:

- Recent average sale price
- Median sale price
- Lowest recent sale
- Highest recent sale
- Number of completed trades
- Price history
- Comparable listings
- Remaining lifetime comparisons

Distinguish actual completed sale prices from asking prices.

Do not present unreliable market estimates when there is insufficient transaction history.

Prevent or detect artificial price manipulation, self-trading and coordinated currency farming.

---

# 34. Auction house

Introduce timed auctions for eligible valuable items and cosmetics.

Features:

- Create auction.
- Set starting price.
- Set minimum bid increment.
- Set auction duration.
- Place bid.
- View current highest bid.
- View remaining time.
- View bid history.
- Notify users when outbid.
- Automatically settle completed auctions.
- Return reserved funds when outbid.
- Transfer the item to the winner.
- Transfer payment to the seller.

Auction items must be locked in escrow.

Bid currency must be reserved.

Auction expiration and item expiration must be compatible.

An item should not be auctionable if it will expire before safe auction settlement.

Auction settlement must be atomic and idempotent.

Consider anti-sniping extensions and cancellation rules during economy design.

This is a later-phase feature, not an MVP requirement.

---

# 35. NPC merchant

Create an NPC shop called The Wandering Merchant.

The merchant should provide a rotating selection of items and cosmetics.

Example inventory:

- XP Potion: 50 coins
- Forge Stone: 120 coins
- Quest Reroll: 80 coins
- Cosmetic reward: 500 coins

The merchant inventory can refresh weekly.

The merchant should provide baseline availability for common items when the player marketplace has insufficient activity.

Support configurable stock limits and purchase limits.

Merchant pricing should be balanced against player trading and crafting.

Do not allow merchant purchases to bypass item limits or create profitable infinite currency loops.

---

# 36. Economy balancing

Design a sustainable virtual economy.

Currency sources:

- Workout rewards
- Weekly goal rewards
- Quest rewards
- Raid rewards
- Milestone rewards
- Other controlled rewards

Currency sinks:

- Crafting fees
- Marketplace transaction fees
- Merchant purchases
- Cosmetic purchases
- Guild cosmetic upgrades
- Prestige cosmetics

Player-to-player transfers redistribute existing currency rather than creating new currency.

Monitor:

- Total currency generated
- Total currency removed
- Average user balance
- Currency concentration
- Item supply
- Item consumption
- Item expiration
- Item rarity distribution
- Average market prices
- Trading activity
- Potential inflation
- Potential exploits

Build an internal economy simulation before finalizing numerical values.

Simulate different user populations, workout commitments, participation levels and reward frequencies.

Do not assume a large marketplace will be viable immediately when the initial user base consists of a small group of friends.

Prioritize direct trading and bargaining before implementing advanced marketplace functionality.

---

# 37. Character equipment and cosmetics

Users should be able to equip virtual character items.

Equipment categories:

- Helmet
- Chestplate
- Gloves
- Boots
- Weapon
- Cape
- Aura
- Profile frame
- Character title
- Entrance animation
- Other cosmetic slots

Example equipment:

- Crown of Discipline
- Iron Guardian Armour
- Titan's Blade
- Shadow Ascension Aura
- The Unbreakable Title
- Dragon King's Armour

Equipment should primarily provide cosmetic customization.

Do not allow tradable equipment to create unfair real-fitness competitive advantages.

Support:

- Equipment preview
- Character customization
- Cosmetic inventory
- Animated effects
- Cosmetic collections
- Limited-edition cosmetics
- Seasonal cosmetics
- Account-bound milestone cosmetics
- Tradable cosmetics where appropriate
- Unique serial numbers for selected limited-edition items

---

# 38. Skill trees

Implement character skill trees based on different fitness progression categories.

Initial branches:

## Strength

- Power
- Strength milestones
- Titan-themed cosmetics

## Endurance

- Stamina
- Cardio milestones
- Runner-themed cosmetics

## Discipline

- Consistency
- Weekly goal milestones
- Monarch-themed cosmetics

Additional branches may include recovery, mobility and teamwork.

Skill trees should unlock cosmetics, titles and appropriate game progression.

Do not require users to pursue all branches or perform exercises unsuitable for their fitness goals.

---

# 39. Seasonal events and prestige

Introduce optional monthly or seasonal game content.

Each season can contain:

- New raid boss
- Seasonal quests
- Exclusive loot pool
- Exclusive cosmetics
- Seasonal titles
- Seasonal rankings
- Guild rewards
- Collection challenges

Example themes:

- Inferno
- Frozen Citadel
- Shadow Dungeon
- Titan Awakening

Permanent progression should include:

- Lifetime XP
- Character level
- Permanent achievements
- Owned cosmetics
- Collection progress
- Real fitness history

Seasonal rankings may reset.

Prestige should unlock special cosmetic recognition after reaching major progression milestones.

Do not delete real fitness history or previously earned permanent achievements when a season ends.

---

# 40. Additional RPG and social mechanics

Include the following as future expansion features:

- Secret quests
- Item collection book
- Collection completion bonuses
- Guild treasury
- Guild upgrades
- Rival system
- Friendly competitions
- Bounty board
- Item fusion
- Prestige system
- Legacy achievements
- Dungeon exploration
- Mystery merchant
- Guild trading post
- Wishlist notifications
- Trade reputation
- Trade inbox
- Item inspection
- Item ownership history
- Limited-edition item serial numbers
- Price comparison
- Accountability partners
- Synchronized group workouts

These features should remain modular and should not complicate the core workout tracking experience.

---

# 41. AI and machine learning features

This project should also demonstrate meaningful AI/ML engineering capabilities.

Do not add AI purely as a marketing feature.

Potential AI modules:

## Personalized workout generator

Generate schedules based on:

- Fitness goal
- Experience
- Available equipment
- Weekly commitment
- Workout duration
- Exercise preferences
- Exercise restrictions
- Historical performance
- Recovery information

Generated schedules must be editable.

## Progressive overload engine

Analyze:

- Previous weights
- Repetitions
- RPE
- Repetitions in reserve
- Training history
- Recovery information
- Performance trends

Suggest appropriate changes to weights, repetitions or sets.

Recommendations must be conservative and explainable.

## Plateau detection

Detect when an exercise's performance has stopped improving over an appropriate period.

Avoid classifying short-term normal fluctuations as plateaus.

## AI nutrition planner

Generate customizable Indian-centric meal plans based on:

- Estimated calorie requirements
- Protein requirements
- Fitness goals
- Food restrictions
- Dietary preferences
- Budget
- Regional food preferences

## Food image recognition

Allow users to photograph meals.

Potential pipeline:

- Food detection
- Food classification
- Portion estimation
- Nutrition estimation
- User confirmation and correction

Indian mixed dishes and homemade portions are difficult to estimate accurately.

Do not present image-based calorie estimates as exact measurements.

## AI exercise form correction

Use computer vision to analyze exercise movements.

Potential technologies:

- MediaPipe Pose
- MoveNet
- OpenCV
- TensorFlow Lite
- ONNX Runtime

Analyze:

- Body landmarks
- Joint angles
- Movement phases
- Range of motion
- Repetition consistency
- Repetition count

Initial supported exercises:

- Squats
- Push-ups
- Bicep curls
- Lunges

Expand only after validating initial exercise-specific logic.

Camera-based feedback must not be presented as a guarantee of safe exercise technique.

Prefer on-device processing where feasible.

Camera footage must not be uploaded or stored without explicit consent.

## Natural language workout logging

Allow users to log workouts using natural language or voice.

Example:

"I completed three sets of bench press at 50 kilograms for eight reps each."

Convert this into structured workout records.

Require user confirmation before saving uncertain interpretations.

## Recovery recommendations

Analyze optional sleep, soreness, fatigue and training history to suggest appropriate adjustments.

Start with explainable rule-based systems before introducing ML where it provides measurable value.

---

# 42. Separation of real fitness and game progression

This is a non-negotiable architectural requirement.

Real fitness progression and game progression must remain separate.

Real fitness data includes:

- Actual workouts completed
- Actual attendance
- Actual exercises performed
- Actual sets and repetitions
- Actual weights lifted
- Actual body measurements
- Actual strength progression
- Actual nutrition records

Game progression includes:

- XP
- Levels
- Ranks
- Protected streaks
- Loot
- Inventory
- Cosmetics
- Virtual currencies
- Seasonal rankings
- Character equipment

A Proxy Token can protect an in-game streak but must never create a fake workout.

A game item must never modify historical real fitness measurements.

An XP multiplier must not increase actual training volume or normalized competitive contribution.

Maintain separate data models and appropriate boundaries between these systems.

---

# 43. User interface and design direction

The application should have a premium, modern, dark-mode fitness RPG aesthetic.

Design inspiration:

- RPG system interfaces
- Solo Leveling-inspired progression concepts
- Modern gaming achievement interfaces
- Premium fitness dashboards
- Character inventory screens
- Fantasy raid interfaces

Do not directly copy copyrighted characters, artwork, logos or proprietary UI assets.

Visual direction:

- Dark backgrounds
- Purple accent colors
- Rarity-specific colors
- High-quality typography
- Animated XP progress bars
- Character rank emblems
- Inventory item cards
- Animated loot reveals
- Clean charts
- Interactive muscle anatomy
- Premium exercise illustrations
- Smooth microinteractions
- Responsive layouts

Avoid excessive glassmorphism, unnecessary visual clutter and distracting animations.

Maintain a clear distinction between practical fitness screens and immersive game screens.

The workout logger should prioritize usability and speed.

The inventory, guild, raid and character screens can have stronger RPG styling.

Support accessibility:

- Sufficient contrast
- Reduced-motion settings
- Screen-reader labels
- Large touch targets
- Rarity labels in addition to colors
- Responsive typography

---

# 44. Application navigation

Proposed primary bottom navigation:

1. Home
2. Train
3. Progress
4. Nutrition
5. Guild

Additional sections accessible through appropriate secondary navigation:

- Character
- Profile
- Inventory
- Quests
- Achievements
- Friends
- Marketplace
- Trading
- The Forge
- Auction House
- Merchant
- Settings
- Notifications

Determine the best information architecture during UI/UX planning.

Do not place every feature in the bottom navigation.

---

# 45. Required application screens

Prepare a complete screen inventory covering at least:

- Splash screen
- Login
- Registration
- Onboarding
- Home dashboard
- Workout calendar
- Schedule builder
- Workout template library
- Exercise library
- Exercise details
- Interactive muscle anatomy
- Active workout session
- Workout summary
- Workout history
- Personal records
- Progress dashboard
- Body measurement logger
- Progress photographs
- Nutrition dashboard
- Food search
- Meal logger
- Recipe builder
- Diet planner
- Grocery list
- Recovery check-in
- Character profile
- Equipment screen
- Skill tree
- Quest board
- Achievements
- Inventory
- Item details
- Loot chest opening
- Reward history
- Crafting screen
- Friend list
- Friend profile
- Activity feed
- Guild discovery
- Guild dashboard
- Guild leaderboard
- Guild raid
- Contribution breakdown
- Direct trade screen
- Trade negotiation screen
- Trade inbox
- Marketplace
- Marketplace listing details
- Create listing
- Wanted listings
- Auction house
- Auction details
- Merchant
- Wishlist
- Seasonal event screen
- Notifications
- Privacy settings
- Account settings

Include empty states, loading states, offline states, validation states and error states.

---

# 46. Proposed technology stack

Preferred stack based on existing development experience:

Frontend:
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui where appropriate

Mobile:
- Capacitor
- Mobile-first responsive design
- Progressive Web App capabilities where useful

Database:
- Supabase PostgreSQL

Authentication:
- Supabase Auth

Real-time functionality:
- Supabase Realtime

Backend:
- Next.js server-side APIs or appropriate backend services
- FastAPI for AI/ML inference and specialized Python functionality

Exercise animations:
- Lottie
- WebM
- GIF
- Licensed animation assets

3D anatomy:
- Three.js
- GLB/GLTF models

Charts:
- Recharts or another suitable accessible charting library

Computer vision:
- MediaPipe
- MoveNet
- OpenCV
- ONNX Runtime where appropriate

Storage:
- Supabase Storage

Offline support:
- IndexedDB
- Appropriate local persistence
- Synchronization queue

Deployment:
- Vercel for frontend/backend where appropriate
- Supabase for database, authentication and storage
- Render or another suitable provider for Python inference services

These are preferred technologies, not mandatory architectural decisions.

Evaluate whether the selected stack is suitable before committing to it.

Avoid unnecessary microservices during the initial implementation.

---

# 47. Database architecture

Design a normalized database schema covering all required modules.

Potential entity groups:

## User and fitness

- Users
- User profiles
- Fitness goals
- User preferences
- Weekly commitments
- Body measurements
- Progress photographs
- Recovery logs

## Exercise and workouts

- Exercises
- Muscle groups
- Exercise muscle mappings
- Equipment
- Exercise equipment mappings
- Exercise media
- Workout plans
- Workout plan days
- Workout plan exercises
- Workout sessions
- Workout session exercises
- Workout sets
- Personal records
- Shared workout templates

## Nutrition

- Foods
- Food portions
- Nutritional values
- Recipes
- Recipe ingredients
- Meal plans
- Meal plan entries
- Meal logs
- Meal log entries
- Nutrition goals
- Water logs

## Social and guilds

- Friendships
- Friend requests
- User blocks
- Activity feed entries
- Reactions
- Guilds
- Guild members
- Guild roles
- Guild invitations
- Guild quests
- Guild raids
- Raid contributions
- Guild treasury transactions

## RPG progression

- Character profiles
- Rank definitions
- XP transactions
- Quest definitions
- User quests
- Achievement definitions
- User achievements
- Skill tree definitions
- User skill unlocks
- Seasonal events
- Seasonal progression
- Cosmetic definitions
- Owned cosmetics
- Equipped cosmetics

## Items and loot

- Item definitions
- Item instances
- Inventory
- Item effect definitions
- Item activations
- Item cooldowns
- Item ownership history
- Loot tables
- Loot table entries
- Chest definitions
- Chest instances
- Loot roll events
- Pity counters
- Crafting recipes
- Crafting ingredients
- Crafting transactions

## Economy and trading

- Currency definitions
- Wallets
- Currency transactions
- Currency reservations
- Trades
- Trade offer versions
- Trade offer items
- Trade offer currency
- Trade acceptances
- Trade messages
- Trade transaction records
- Marketplace listings
- Marketplace offers
- Wanted listings
- Auctions
- Auction bids
- Escrow records
- Merchant inventories
- Merchant purchases
- Wishlists

## Infrastructure

- Notifications
- Audit logs
- Idempotency records
- Synchronization records
- Moderation reports
- Feature flags
- Configurable game balancing parameters

This list is a starting point.

Do not create unnecessary tables blindly. Evaluate relationships, normalization, constraints and query patterns.

Prepare an entity relationship diagram.

---

# 48. Security and privacy

Implement security from the beginning.

Requirements:

- Supabase Row Level Security.
- Strict user ownership checks.
- Role-based guild authorization.
- Server-side reward calculations.
- Server-side currency calculations.
- Server-side loot generation.
- Server-side item expiration validation.
- Secure transaction execution.
- Atomic trading.
- Atomic crafting.
- Atomic auction settlement.
- Input validation.
- Rate limiting.
- Audit logging.
- Idempotency.
- Replay protection.
- Concurrency protection.
- Secure file uploads.
- Private storage for sensitive photographs.
- Signed URLs where appropriate.
- Account deletion.
- Personal data export.
- User-controlled sharing.
- Blocking and reporting.
- Notification preferences.

Do not expose private fitness or health-related information through public profiles, activity feeds or database queries.

Do not place privileged Supabase service-role keys in frontend code.

Treat all client-generated fitness logs as user-provided records rather than independently verified physical activity.

Implement reasonable duplicate and anomaly detection without claiming perfect cheating prevention.

---

# 49. Offline functionality

Users should be able to log workouts in gyms with poor internet connectivity.

Offline capabilities:

- Access cached workout schedules.
- Access cached exercise information.
- Start workout session.
- Record sets and repetitions.
- Edit local workout records.
- Finish workout.
- Queue synchronization.

After reconnecting:

- Synchronize workout records.
- Resolve conflicts.
- Prevent duplicate sessions.
- Calculate eligible rewards server-side.
- Update progression.
- Update guild contribution.

Trading, marketplace purchases, loot opening and currency transfers should require authoritative online validation.

Do not allow offline manipulation of game economy state.

---

# 50. Testing requirements

Create a comprehensive testing strategy.

Include:

- Unit tests
- Integration tests
- API tests
- Database tests
- Row Level Security tests
- End-to-end tests
- Mobile responsiveness tests
- Accessibility tests
- Offline synchronization tests
- Concurrency tests
- Economy simulation tests
- Loot probability tests

Critical scenarios:

- A three-day user can fairly compete with a seven-day user.
- Duplicate workout submissions do not award duplicate XP.
- Proxy tokens expire after exactly 14 days.
- Proxy tokens cannot stack beyond their configured limit.
- Trading does not reset item expiration.
- Gifting does not reset item expiration.
- Proxy activation does not create a workout record.
- Equivalent protection items cannot bypass shared cooldowns.
- Expired items cannot be activated.
- Expired items cannot be traded.
- Expired items cannot be purchased.
- Two simultaneous trades cannot transfer the same item twice.
- Currency cannot be spent twice.
- Trade counteroffers invalidate previous acceptances.
- Both users must accept the same offer version.
- Failed trades do not partially transfer assets.
- Crafting cannot duplicate items.
- Auction bids reserve currency correctly.
- Outbid users receive their reserved currency back.
- Auction settlement cannot execute twice.
- Loot probabilities match configured distributions within appropriate statistical tolerances.
- Pity counters operate correctly.
- Loot Duplicators cannot create recursive reward loops.
- Private body measurements remain private.
- Progress photographs cannot be accessed by unauthorized users.
- Offline synchronization does not duplicate rewards.
- Nutrition estimates are clearly distinguished from exact measurements.
- Rest days do not break eligible streaks.
- Illness and recovery mechanisms do not require lucky loot drops.

---

# 51. Implementation roadmap

Implement the project in manageable phases.

## Phase 0 — Planning and foundation

- Product documentation
- Architecture
- Database design
- UI/UX specification
- Repository structure
- Development environment
- Authentication foundation
- Security policies
- Testing foundation
- Game configuration model

## Phase 1 — Core fitness tracker

- Authentication
- Onboarding
- User profiles
- Weekly commitments
- Exercise library
- Exercise animations
- Custom workout scheduling
- Live workout logger
- Workout history
- Progress dashboards
- Basic recovery functionality
- Offline workout logging

## Phase 2 — Core RPG and multiplayer

- XP
- Levels
- Ranks
- Quests
- Achievements
- Friends
- Guilds
- Leaderboards
- Guild raids
- Contribution scoring
- Reward chests
- Loot rarity
- Inventory
- Proxy tokens
- Item expiration
- Basic character cosmetics

## Phase 3 — Core virtual economy

- Gold Coins
- Ascension Crystals
- Currency ledger
- Direct player-to-player trading
- Bargaining
- Counteroffers
- Trade confirmations
- Gifting
- Trade history
- Crafting
- Pity system
- Basic merchant

## Phase 4 — Indian nutrition

- Indian food database
- Nutrition targets
- Food logging
- Custom recipes
- Diet planning
- Food substitutions
- Household measurements
- Budget-friendly meal plans
- Grocery lists
- Nutrition analytics

## Phase 5 — Advanced RPG economy

- The Bazaar
- Marketplace listings
- Wanted listings
- Market analytics
- Auction house
- Escrow
- Guild treasury
- Guild upgrades
- Seasonal events
- Prestige
- Skill trees
- Advanced character customization
- Collection system

## Phase 6 — Intelligent recommendations

- AI workout generation
- Progressive overload engine
- Plateau detection
- Recovery recommendations
- AI Indian nutrition planner
- Natural language workout logging

## Phase 7 — Advanced AI and visualization

- Computer vision exercise analysis
- Pose estimation
- Automatic repetition counting
- Food image recognition
- Portion estimation
- Interactive 3D anatomy
- Advanced muscle activation visualization

The phase ordering is proposed and may be adjusted based on technical dependencies and user priorities.

Do not attempt to implement all phases simultaneously.

---

# 52. Development principles

Follow these principles throughout the project:

- Mobile-first.
- Modular architecture.
- Maintainable code.
- Strong TypeScript typing.
- Reusable UI components.
- Configurable game mechanics.
- Server-authoritative economy.
- Secure database transactions.
- Privacy by default.
- Offline-friendly workout tracking.
- Accessible interface.
- Explainable recommendations.
- Transparent loot probabilities.
- Fair competition.
- No real-money gambling mechanics.
- No pay-to-win systems.
- No fabricated fitness records.
- No rewards for excessive exercise.
- No punishment for medically necessary recovery.
- No unnecessary infrastructure complexity.
- No copyrighted assets without permission.
- No fake production data presented as real data.
- No unfinished placeholder functionality represented as complete.

Use feature flags for unfinished or experimental modules.

Maintain clear documentation of architectural decisions.

Update the master checklist whenever a feature is completed.

Run appropriate tests before marking a feature complete.

---

# 53. Final expected product

The completed application should provide the following gameplay loop:

Real-world workout completion
→ Earn XP and contribution points
→ Complete personal and guild quests
→ Participate in cooperative boss battles
→ Unlock contribution-based reward chests
→ Receive probability-based loot
→ Collect functional and cosmetic items
→ Activate, equip, craft, gift or trade items
→ Bargain with other players
→ Participate in the virtual marketplace
→ Unlock character progression and new challenges
→ Continue sustainable real-world fitness progression

The application must remain useful even for users who do not participate in the RPG economy.

The fitness tracker should be independently functional, and the RPG systems should enhance motivation and social interaction rather than replace the actual fitness experience.

---

# 54. Your immediate task

Your first task is NOT to implement the complete application.

Your immediate task is to:

1. Inspect the repository and existing development environment.
2. Analyze every requirement in this master prompt.
3. Produce a complete feature inventory without omitting any discussed functionality.
4. Separate core requirements from optional expansion features.
5. Identify all architectural dependencies.
6. Identify unresolved design decisions.
7. Recommend the most suitable architecture.
8. Design the database and security model.
9. Design the game mechanics and economy configuration system.
10. Produce a screen inventory and navigation architecture.
11. Identify exercise animation and nutrition data sourcing requirements.
12. Prepare a realistic phased development roadmap.
13. Create the persistent project documentation files.
14. Create a master implementation checklist.
15. Present your findings and proposed architecture for review before beginning major development.

Treat this document as the master source of project context.

Preserve all the discussed ideas in project documentation so that future development sessions do not lose requirements.

Whenever new decisions are made, update the relevant documentation and decision log.

Do not silently replace my product vision with a simpler conventional fitness tracker.

The intended product is a complete, social, AI-enhanced fitness RPG with real-world workout tracking, Indian nutrition, cooperative gameplay, contribution-based loot and a player-driven virtual economy.
