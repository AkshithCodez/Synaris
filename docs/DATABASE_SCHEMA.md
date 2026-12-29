# Logical relational schema · 151 relations across all phases

Design for review, no migrations applied. Implement incrementally. Each text block line declares a relation with implicit UUID primary key id. A field named for a relation references its id. role:relation names a distinct FK. ? means nullable, ! means unique, /a,b declares composite uniqueness. account.auth_uid is a unique FK to auth.users. Logical names such as session and character will be schema-qualified and renamed where reserved. Diagrams show foreign keys, including cross-module anchors. A unique child reference limits the parent to one such child. 

Use timestamptz for instants, date plus IANA zone for local days, bigint for balances, XP and budget units, integers for ordinal, counts, seconds and basis points, numeric for measurements and portions, booleans for flags, checked enums for states and text for descriptions. JSONB only for validated versioned payloads, rule parameters, receipts, model drafts and audit snapshots. Immutable catalog versions preserve history. Adding a food or exercise is a data import. Never overwrite referenced nutrient values. 

## Identity and operations

```text
account auth_uid! status created_at
profile account! handle! display_name avatar:asset? 
preferences account! age height_cm weight_kg target_kg? experience duration_min units timezone diet
goal account kind effective_at end_at? /account,kind,effective_at
restriction account kind value
available_equipment account equipment /account,equipment
visibility account field audience /account,field
consent account purpose version granted_at revoked_at?
commitment account week zone days effective_at /account,week
asset owner:account? object_key! kind source:source? review_state checksum
source provider version uri terms permission_ref? attribution reviewed_at
rules version! body_hash! effective_at status
parameter rules namespace key value_json /rules,namespace,key
flag key! audience enabled
receipt actor:account route key request_hash result_ref /actor,route,key
sync_op account device op_key session base_rev result_rev /account,op_key
outbox topic aggregate_key revision payload_json occurred_at /topic,aggregate_key,revision
delivery outbox consumer leased_until? attempts acknowledged_at? /outbox,consumer
audit actor:account? action resource_key reason trace occurred_at
notification account topic dedupe_key read_at? /account,dedupe_key
subscription account topic channel enabled quiet_hours /account,topic,channel
report reporter:account subject_key reason status reviewer:account?
```

```mermaid
erDiagram
  flag
  auth_users ||--o| account : "auth_uid"
  account ||--o| profile : "account"
  asset |o--o{ profile : "avatar"
  account ||--o| preferences : "account"
  account ||--o{ goal : "account"
  account ||--o{ restriction : "account"
  account ||--o{ available_equipment : "account"
  equipment ||--o{ available_equipment : "equipment"
  account ||--o{ visibility : "account"
  account ||--o{ consent : "account"
  account ||--o{ commitment : "account"
  account |o--o{ asset : "owner"
  source |o--o{ asset : "source"
  rules ||--o{ parameter : "rules"
  account ||--o{ receipt : "actor"
  account ||--o{ sync_op : "account"
  session ||--o{ sync_op : "session"
  outbox ||--o{ delivery : "outbox"
  account |o--o{ audit : "actor"
  account ||--o{ notification : "account"
  account ||--o{ subscription : "account"
  account ||--o{ report : "reporter"
  account |o--o{ report : "reviewer"
```

## Training and recovery

```text
muscle name! region front_path? back_path?
equipment name!
exercise owner:account? source? external_key? name category difficulty kind movement description start_position breathing posture tension mistakes safety rest_min_s rest_max_s
alias exercise name locale /exercise,name,locale
instruction exercise ordinal text /exercise,ordinal
target exercise muscle role /exercise,muscle
requires exercise equipment /exercise,equipment
alternative exercise other:exercise /exercise,other
demo exercise asset kind locale /exercise,asset
favorite account exercise /account,exercise
plan account title split archived_at? imported_from:template?
plan_version plan revision created_at /plan,revision
plan_day plan_version weekday category notes /plan_version,weekday
planned_move plan_day exercise ordinal superset? notes /plan_day,ordinal
planned_set planned_move ordinal kind reps? load_kg? seconds? rest_s /planned_move,ordinal
template plan_version audience recipient:account? published_at
slot commitment plan_day scheduled_date original_date state
session account slot? started_at ended_at? state revision notes
pause_interval session started_at ended_at?
performed_move session exercise planned_move? ordinal notes /session,ordinal
performed_set performed_move ordinal kind load_mode kg? reps? seconds? metres? rpe? rir? rest_s? original_unit /performed_move,ordinal
record account exercise performed_set metric value validated_at? /performed_set,metric
measurement account kind value unit observed_at
progress_photo account asset! observed_at
checkin account local_day sleep_minutes? energy? soreness? fatigue? stress? notes? /account,local_day
recovery_window account start_at end_at? type
eligibility account slot? session? event_key revision kind units effective_at status /event_key,revision
```

```mermaid
erDiagram
  account |o--o{ exercise : "owner"
  source |o--o{ exercise : "source"
  exercise ||--o{ alias : "exercise"
  exercise ||--o{ instruction : "exercise"
  exercise ||--o{ target : "exercise"
  muscle ||--o{ target : "muscle"
  exercise ||--o{ requires : "exercise"
  equipment ||--o{ requires : "equipment"
  exercise ||--o{ alternative : "exercise"
  exercise ||--o{ alternative : "other"
  exercise ||--o{ demo : "exercise"
  asset ||--o{ demo : "asset"
  account ||--o{ favorite : "account"
  exercise ||--o{ favorite : "exercise"
  account ||--o{ plan : "account"
  template |o--o{ plan : "imported_from"
  plan ||--o{ plan_version : "plan"
  plan_version ||--o{ plan_day : "plan_version"
  plan_day ||--o{ planned_move : "plan_day"
  exercise ||--o{ planned_move : "exercise"
  planned_move ||--o{ planned_set : "planned_move"
  plan_version ||--o{ template : "plan_version"
  account |o--o{ template : "recipient"
  commitment ||--o{ slot : "commitment"
  plan_day ||--o{ slot : "plan_day"
  account ||--o{ session : "account"
  slot |o--o{ session : "slot"
  session ||--o{ pause_interval : "session"
  session ||--o{ performed_move : "session"
  exercise ||--o{ performed_move : "exercise"
  planned_move |o--o{ performed_move : "planned_move"
  performed_move ||--o{ performed_set : "performed_move"
  account ||--o{ record : "account"
  exercise ||--o{ record : "exercise"
  performed_set ||--o{ record : "performed_set"
  account ||--o{ measurement : "account"
  account ||--o{ progress_photo : "account"
  asset ||--o| progress_photo : "asset"
  account ||--o{ checkin : "account"
  account ||--o{ recovery_window : "account"
  account ||--o{ eligibility : "account"
  slot |o--o{ eligibility : "slot"
  session |o--o{ eligibility : "session"
```

## Nutrition

```text
food owner:account? source? name region kind preparation basis_g
food_tag food kind value /food,kind,value
portion food owner:account? unit grams approximate
nutrient name! unit
composition food nutrient amount /food,nutrient
recipe account output:food! servings cooked_g revision
ingredient recipe food grams portion? quantity
nutrition_goal account start_date kcal protein_g carbs_g fat_g water_ml method
meal_plan account start_date budget region
meal_entry meal_plan day meal food portion quantity
grocery meal_plan food grams checked
meal_log account eaten_at meal
food_log meal_log food portion? quantity grams estimate
water account at_time ml
reminder account kind local_time enabled
recommendation account kind consent? model_version input_revision explanation draft_json status
```

```mermaid
erDiagram
  account |o--o{ food : "owner"
  source |o--o{ food : "source"
  food ||--o{ food_tag : "food"
  food ||--o{ portion : "food"
  account |o--o{ portion : "owner"
  food ||--o{ composition : "food"
  nutrient ||--o{ composition : "nutrient"
  account ||--o{ recipe : "account"
  food ||--o| recipe : "output"
  recipe ||--o{ ingredient : "recipe"
  food ||--o{ ingredient : "food"
  portion |o--o{ ingredient : "portion"
  account ||--o{ nutrition_goal : "account"
  account ||--o{ meal_plan : "account"
  meal_plan ||--o{ meal_entry : "meal_plan"
  food ||--o{ meal_entry : "food"
  portion ||--o{ meal_entry : "portion"
  meal_plan ||--o{ grocery : "meal_plan"
  food ||--o{ grocery : "food"
  account ||--o{ meal_log : "account"
  meal_log ||--o{ food_log : "meal_log"
  food ||--o{ food_log : "food"
  portion |o--o{ food_log : "portion"
  account ||--o{ water : "account"
  account ||--o{ reminder : "account"
  account ||--o{ recommendation : "account"
  consent |o--o{ recommendation : "consent"
```

## Friends and guilds

```text
friend_request sender:account recipient:account status sent_at
friendship low:account high:account since /low,high
block actor:account target_user:account /actor,target_user
partnership first:account second:account kind status
room host:account starts_at status
room_member room account presence /room,account
guild name description emblem:asset? banner:asset? capacity
guild_role guild name permissions /guild,name
membership guild account guild_role joined_at left_at?
guild_invite guild inviter:account invitee:account status expires_at
post author:account guild? kind audience safe_content created_at
reaction post account kind /post,account,kind
guild_upgrade guild cosmetic cost:journal acquired_at
```

```mermaid
erDiagram
  account ||--o{ friend_request : "sender"
  account ||--o{ friend_request : "recipient"
  account ||--o{ friendship : "low"
  account ||--o{ friendship : "high"
  account ||--o{ block : "actor"
  account ||--o{ block : "target_user"
  account ||--o{ partnership : "first"
  account ||--o{ partnership : "second"
  account ||--o{ room : "host"
  room ||--o{ room_member : "room"
  account ||--o{ room_member : "account"
  asset |o--o{ guild : "emblem"
  asset |o--o{ guild : "banner"
  guild ||--o{ guild_role : "guild"
  guild ||--o{ membership : "guild"
  account ||--o{ membership : "account"
  guild_role ||--o{ membership : "guild_role"
  guild ||--o{ guild_invite : "guild"
  account ||--o{ guild_invite : "inviter"
  account ||--o{ guild_invite : "invitee"
  account ||--o{ post : "author"
  guild |o--o{ post : "guild"
  post ||--o{ reaction : "post"
  account ||--o{ reaction : "account"
  guild ||--o{ guild_upgrade : "guild"
  cosmetic ||--o{ guild_upgrade : "cosmetic"
  journal ||--o{ guild_upgrade : "cost"
```

## Character and quests

```text
season rules name start_at end_at theme
rank rules name minimum_level /rules,minimum_level
level_threshold rules level xp /rules,level
character account! lifetime_xp rank level prestige
xp_entry character rules source_key kind delta at_time /character,source_key,kind
streak_day character slot state activation? /character,slot
quest rules kind objective_kind target_units reward season?
quest_run quest account? guild? instance? period_key progress state
achievement rules name criteria reward
earned account achievement at_time /account,achievement
skill rules branch name requires_skill:skill? unlock_condition
unlock account skill at_time /account,skill
season_score season account points /season,account
cosmetic item_def! slot_kind serial_required visual:asset
collection rules name bonus:reward
collection_member collection cosmetic /collection,cosmetic
collected account cosmetic acquired_at /account,cosmetic
equipped character slot_name item /character,slot_name
```

```mermaid
erDiagram
  rules ||--o{ season : "rules"
  rules ||--o{ rank : "rules"
  rules ||--o{ level_threshold : "rules"
  account ||--o| character : "account"
  rank ||--o{ character : "rank"
  character ||--o{ xp_entry : "character"
  rules ||--o{ xp_entry : "rules"
  character ||--o{ streak_day : "character"
  slot ||--o{ streak_day : "slot"
  activation |o--o{ streak_day : "activation"
  rules ||--o{ quest : "rules"
  reward ||--o{ quest : "reward"
  season |o--o{ quest : "season"
  quest ||--o{ quest_run : "quest"
  account |o--o{ quest_run : "account"
  guild |o--o{ quest_run : "guild"
  instance |o--o{ quest_run : "instance"
  rules ||--o{ achievement : "rules"
  reward ||--o{ achievement : "reward"
  account ||--o{ earned : "account"
  achievement ||--o{ earned : "achievement"
  rules ||--o{ skill : "rules"
  skill |o--o{ skill : "requires_skill"
  account ||--o{ unlock : "account"
  skill ||--o{ unlock : "skill"
  season ||--o{ season_score : "season"
  account ||--o{ season_score : "account"
  item_def ||--o| cosmetic : "item_def"
  asset ||--o{ cosmetic : "visual"
  rules ||--o{ collection : "rules"
  reward ||--o{ collection : "bonus"
  collection ||--o{ collection_member : "collection"
  cosmetic ||--o{ collection_member : "cosmetic"
  account ||--o{ collected : "account"
  cosmetic ||--o{ collected : "cosmetic"
  character ||--o{ equipped : "character"
  item ||--o{ equipped : "item"
```

## Shared challenge engine

```text
mode rules name min_size max_size concurrent_limit /rules,name
challenge_type rules name reducer /rules,name
challenge_def rules mode challenge_type difficulty duration_s season? theme
objective challenge_def kind weight_bp metric applicability
instance challenge_def host:account guild? state roster_rev starts_at? ends_at? finalize_at? team_target
invite instance sender:account recipient:account status expires_at /instance,recipient
participant instance account state confirmed_rev budget joined_at left_at? /instance,account
snapshot participant commitment window_start window_end frozen_days zone plan_version? /participant,window_start
assignment participant objective snapshot? target_units cap weight_bp /participant,objective,snapshot
adjustment participant effective_at kind previous_end? new_end? audit
contribution assignment eligibility delta recorded_at /assignment,eligibility
milestone challenge_def threshold_bp minimum_bp reward /challenge_def,threshold_bp
settlement instance! outcome team_units finalized_at rules
entitlement account settlement? participant? milestone? reward source_key! kind amount claimed_at?
reward rules kind chest_def? item_def? currency? quantity
reward_budget account period_key family limit_units used reserved /account,period_key,family
```

```mermaid
erDiagram
  rules ||--o{ mode : "rules"
  rules ||--o{ challenge_type : "rules"
  rules ||--o{ challenge_def : "rules"
  mode ||--o{ challenge_def : "mode"
  challenge_type ||--o{ challenge_def : "challenge_type"
  season |o--o{ challenge_def : "season"
  challenge_def ||--o{ objective : "challenge_def"
  challenge_def ||--o{ instance : "challenge_def"
  account ||--o{ instance : "host"
  guild |o--o{ instance : "guild"
  instance ||--o{ invite : "instance"
  account ||--o{ invite : "sender"
  account ||--o{ invite : "recipient"
  instance ||--o{ participant : "instance"
  account ||--o{ participant : "account"
  participant ||--o{ snapshot : "participant"
  commitment ||--o{ snapshot : "commitment"
  plan_version |o--o{ snapshot : "plan_version"
  participant ||--o{ assignment : "participant"
  objective ||--o{ assignment : "objective"
  snapshot |o--o{ assignment : "snapshot"
  participant ||--o{ adjustment : "participant"
  audit ||--o{ adjustment : "audit"
  assignment ||--o{ contribution : "assignment"
  eligibility ||--o{ contribution : "eligibility"
  challenge_def ||--o{ milestone : "challenge_def"
  reward ||--o{ milestone : "reward"
  instance ||--o| settlement : "instance"
  rules ||--o{ settlement : "rules"
  account ||--o{ entitlement : "account"
  settlement |o--o{ entitlement : "settlement"
  participant |o--o{ entitlement : "participant"
  milestone |o--o{ entitlement : "milestone"
  reward ||--o{ entitlement : "reward"
  rules ||--o{ reward : "rules"
  chest_def |o--o{ reward : "chest_def"
  item_def |o--o{ reward : "item_def"
  currency |o--o{ reward : "currency"
  account ||--o{ reward_budget : "account"
```

## Loot and inventory

```text
effect rules kind parameters_json cooldown_family? cooldown_s
item_def rules code name description rarity category icon:asset animation:asset? effect? stack_limit lifetime_s? tradable giftable craftable bound season? /rules,code
inventory account! capacity
item inventory item_def acquired_at expires_at? source_key quantity state consumed_at? serial?
ownership item previous:account? recipient:account at_time source_key
activation account item slot? activated_at ends_at? consumed_at?
cooldown account family available_at /account,family
loot_table rules pool version /rules,pool,version
loot_entry loot_table item_def weight /loot_table,item_def
chest_def rules tier loot_table pity_family?
chest account chest_def entitlement! opened_at?
roll chest ordinal rules effective_weights_json draw item_def pity_before pity_after /chest,ordinal
pity account family floor_rarity misses /account,family,floor_rarity
forge_recipe rules action fee output:item_def output_quantity
forge_input forge_recipe item_def quantity /forge_recipe,item_def
craft account forge_recipe journal? source_key! result:item
craft_input craft item quantity /craft,item
```

```mermaid
erDiagram
  rules ||--o{ effect : "rules"
  rules ||--o{ item_def : "rules"
  asset ||--o{ item_def : "icon"
  asset |o--o{ item_def : "animation"
  effect |o--o{ item_def : "effect"
  season |o--o{ item_def : "season"
  account ||--o| inventory : "account"
  inventory ||--o{ item : "inventory"
  item_def ||--o{ item : "item_def"
  item ||--o{ ownership : "item"
  account |o--o{ ownership : "previous"
  account ||--o{ ownership : "recipient"
  account ||--o{ activation : "account"
  item ||--o{ activation : "item"
  slot |o--o{ activation : "slot"
  account ||--o{ cooldown : "account"
  rules ||--o{ loot_table : "rules"
  loot_table ||--o{ loot_entry : "loot_table"
  item_def ||--o{ loot_entry : "item_def"
  rules ||--o{ chest_def : "rules"
  loot_table ||--o{ chest_def : "loot_table"
  account ||--o{ chest : "account"
  chest_def ||--o{ chest : "chest_def"
  entitlement ||--o| chest : "entitlement"
  chest ||--o{ roll : "chest"
  rules ||--o{ roll : "rules"
  item_def ||--o{ roll : "item_def"
  account ||--o{ pity : "account"
  rules ||--o{ forge_recipe : "rules"
  item_def ||--o{ forge_recipe : "output"
  forge_recipe ||--o{ forge_input : "forge_recipe"
  item_def ||--o{ forge_input : "item_def"
  account ||--o{ craft : "account"
  forge_recipe ||--o{ craft : "forge_recipe"
  journal |o--o{ craft : "journal"
  item ||--o{ craft : "result"
  craft ||--o{ craft_input : "craft"
  item ||--o{ craft_input : "item"
```

## Exchange and market

```text
currency code! transferable
wallet account? guild? system_code? currency available reserved
journal source_key! kind rules posted_at
posting journal wallet available_delta reserved_delta
hold wallet auction amount state expires_at
trade initiator:account counterparty:account guild? listing? kind state current_version expires_at
offer trade version author:account created_at /trade,version
offer_item offer giver:account item quantity /offer,item
offer_money offer giver:account currency amount /offer,giver,currency
acceptance offer account accepted_at /offer,account
message trade author:account body sent_at
exchange trade! offer! journal? completed_at
reputation exchange reviewer:account rating /exchange,reviewer
listing seller:account item? wanted:item_def? guild? recipient:account? kind ask_gold? expires_at state
wishlist account item_def max_gold? /account,item_def
auction listing! start_gold increment ends_at state journal?
bid auction bidder:account amount placed_at hold_ref:hold!
escrow item trade? listing? released_at?
sale listing! buyer:account exchange? journal? gold? remaining_s? completed_at
rotation rules starts_at ends_at kind
stock rotation item_def price remaining buyer_limit /rotation,item_def
purchase account stock quantity journal! acquired:item
```

```mermaid
erDiagram
  account |o--o{ wallet : "account"
  guild |o--o{ wallet : "guild"
  currency ||--o{ wallet : "currency"
  rules ||--o{ journal : "rules"
  journal ||--o{ posting : "journal"
  wallet ||--o{ posting : "wallet"
  wallet ||--o{ hold : "wallet"
  auction ||--o{ hold : "auction"
  account ||--o{ trade : "initiator"
  account ||--o{ trade : "counterparty"
  guild |o--o{ trade : "guild"
  listing |o--o{ trade : "listing"
  trade ||--o{ offer : "trade"
  account ||--o{ offer : "author"
  offer ||--o{ offer_item : "offer"
  account ||--o{ offer_item : "giver"
  item ||--o{ offer_item : "item"
  offer ||--o{ offer_money : "offer"
  account ||--o{ offer_money : "giver"
  currency ||--o{ offer_money : "currency"
  offer ||--o{ acceptance : "offer"
  account ||--o{ acceptance : "account"
  trade ||--o{ message : "trade"
  account ||--o{ message : "author"
  trade ||--o| exchange : "trade"
  offer ||--o| exchange : "offer"
  journal |o--o{ exchange : "journal"
  exchange ||--o{ reputation : "exchange"
  account ||--o{ reputation : "reviewer"
  account ||--o{ listing : "seller"
  item |o--o{ listing : "item"
  item_def |o--o{ listing : "wanted"
  guild |o--o{ listing : "guild"
  account |o--o{ listing : "recipient"
  account ||--o{ wishlist : "account"
  item_def ||--o{ wishlist : "item_def"
  listing ||--o| auction : "listing"
  journal |o--o{ auction : "journal"
  auction ||--o{ bid : "auction"
  account ||--o{ bid : "bidder"
  hold ||--o| bid : "hold_ref"
  item ||--o{ escrow : "item"
  trade |o--o{ escrow : "trade"
  listing |o--o{ escrow : "listing"
  listing ||--o| sale : "listing"
  account ||--o{ sale : "buyer"
  exchange |o--o{ sale : "exchange"
  journal |o--o{ sale : "journal"
  rules ||--o{ rotation : "rules"
  rotation ||--o{ stock : "rotation"
  item_def ||--o{ stock : "item_def"
  account ||--o{ purchase : "account"
  stock ||--o{ purchase : "stock"
  journal ||--o| purchase : "journal"
  item ||--o{ purchase : "acquired"
```

## Constraints and read paths

- Enforce same-owner references by composite parent keys and foreign keys or locked command checks across slot, plan, session, eligibility, media and account. Recipient and sender differ. Canonical ordered friendship pair. One pending request per pair, one active membership per guild/account, exactly one active owner per guild. Role must belong to guild. Use partial unique indexes for active rows and serialize capacity checks on parent.
- Commitment days 3–7, weekday 1–7, time ranges increasing, no overlapping effective windows per scope. One approved attendance credit per account/local day and slot. Many real sessions allowed. Revisions monotone. Sets require metric combination for movement, nonnegative magnitudes and explicit assisted mode. Recipe dependencies acyclic, portions tied to food, grams positive.
- Frozen definitions share rules version. Weight sums checked at publish. Guild optional except Guild mode. Assignment and milestone must match instance definition. Use NULLS NOT DISTINCT for nullable assignment keys. Quest owner exactly one of player or guild, unique by owner/quest/period/context. Index active participants by account, contributions by assignment and event, due instances by state/finalize_at. Effective damage and boards derive from accepted deltas with caps. History derives from participants, adjustments and settlements. Never cascade-delete locked rosters.
- Reward payload selects one grant type. Bundle via separate keyed grant lines. Unique source includes beneficiary, reason, origin and line. One active escrow per item, exactly one of trade or listing, auction uses listing escrow. Status and ownership derived from open escrow and current inventory. Immutable acquisition and expiry. Unique non-null serial per definition. Enforce live quantities across stacks under inventory lock. Bound flags override trading. Distinguish historical collection from current ownership.
- Exactly one wallet owner (account, guild or system), unique per owner and currency. Nonnegative player and guild buckets. Each journal sums available plus reserved deltas to zero per currency including system issuance and sink accounts. Deferred checks reconcile holds. One active high hold per auction. Ensure winning bid and auction share hold. Check offer parties and exchange version belong to same trade. Wanted listing has wanted definition only, sale listing has item only. One settlement per auction via locked terminal state and unique journal origin.
- Index all referencing columns used in joins. Compound indexes on (account,started_at desc), (exercise,session), (account,observed_at), (account,eaten_at), (inventory,state,expires_at), (wallet,journal), (state,expires_at), (auction,amount desc), (listing,completed_at), (consumer,leased_until). Search aliases and regional foods with normalized text indexes. Derive inventory history, guild raids, trade inbox, guild treasury and charts from these relations. Cache only rebuildable authorized projections.
- Restrict deletes on versioned facts and audit dependencies. Cascade disposable draft children only. Separate auth mapping from pseudonymous account on erasure by making auth_uid nullable for tombstones only. Purge private children and detach source pointers after finalization under a reviewed retention procedure.

## Phase 0B physical slice

The diagram above remains the future model. Only public.profiles exists in the first [migration](../supabase/migrations/20261228000100_private_profiles.sql). The auth UUID serves as both primary key and cascading foreign key. A trigger provisions the row, with a backfill for existing users. Nullable display_name is the sole editable field. No game, health or sharing tables yet.

```mermaid
erDiagram
  auth_users ||--o| profiles : "id"
  profiles {
    uuid id PK,FK
    text display_name
    timestamptz created_at
  }
```

## Production extensions · logical deltas to the original 151 relations

No schema changes applied in this planning revision. Retain the original diagram as the domain baseline. Extend the existing audit, report, flag, rules, receipt, outbox and delivery records when their phase arrives. The original count is not a schema limit. Add new relations only where existing aggregates cannot capture the following independent histories.

```mermaid
erDiagram
  account ||--o{ operator_grant : receives
  account ||--o{ change_request : proposes
  change_request ||--o{ review_vote : requires
  account ||--o{ review_vote : casts
  change_request |o--o{ audit : records
  report ||--o{ case_transition : tracks
  account ||--o{ privacy_request : submits
  change_request |o--o{ correction : authorizes
  correction |o--o{ journal : compensates
```

- Scope operator_grant to permission, environment and validity period with granting actor, expiry and revocation. Enforce uniqueness of live grants. change_request holds proposer, target key, immutable revision hash, effective time, reason and state. review_vote unique per request/revision/reviewer, enforce reviewer ≠ proposer in a locked procedure. Unique execution receipt per approved revision. Corrections reference original journal or adjudicated result, require approved request, and create new compensating events. Preserve redacted audit after identity erasure under approved retention.
- Append ordered case transitions with assignee, actor, decision, expiry and appeal linkage. Queue index (state, severity, created_at, id). Protect reported material independently of ordinary profile views. Index audit by actor/time and resource/time. Restrict privacy_request to subject and authorized jobs with status, purpose, expiry, tombstone and short-lived object reference.
- Add partial indexes for due jobs, live offers and pending requests, owner/time/id for private pages and (scope, period, score, id) for board projection. Explain plans under actual roles with representative skew. Check foreign-key deletes and RLS predicates. Avoid redundant indexes and hot counters. Aggregate issuance and rarity by period and policy from immutable facts with freshness watermarks. Bound report queries and make projections rebuildable.
- Use forward-compatible migrations in [operations](OPERATIONS.md). Resolve existing Auth cascade before long-lived settlements reference an account. No health details in audit, approvals or monitoring tables.

## Phase 1A physical slice

[Migration](../supabase/migrations/20261228000200_fitness_profiles.sql) adds unique normalized usernames and default-off visibility to profiles. It replaces direct updates with one version-checked transaction. Private measurements and preferences live in fitness_profiles. The presence of a completed row is the onboarding gate. Read weekly_commitments by latest starts_on ≤ local Monday for the effective goal. Replacing or cancelling a pending change leaves earlier rows intact.

```mermaid
erDiagram
  profiles ||--o| fitness_profiles : id
  fitness_profiles ||--o{ weekly_commitments : owner_id
```

## Phase 1B physical slice

[Exercise migration](../supabase/migrations/20261228000300_exercise_library.sql) adds exercise_terms, exercises and exercise_activity. Stable catalog keys and personal UUID-based keys share a definition table. A trigger checks controlled arrays and rebuilds searchable text. Variation references are validated during import. Retire keys by archiving. A future logger must preserve definition revisions for historical interpretation. Activity uses a composite owner/exercise key. The conceptual inventory above remains a planning model.

## Phase 1C physical slice

[Training migration](../supabase/migrations/20261228000400_training_plans.sql) adds two owner-scoped relations. training_versions holds immutable one-day workout templates and seven-day plans, including archive revisions. The entity UUID follows edits, while (owner_id,seq) identifies an exact snapshot. training_assignments references that composite key and stores local effective dates and an ordered weekday permutation. The selected local date, assignment sequence, plan sequence and weekday index resolve an occurrence without generating unbounded rows. A completed session remains a separate future entity.

## Phase 1D physical slice

[Workout migration](../supabase/migrations/20261228000500_workout_sessions.sql) adds workout_sessions for fixed source and lifecycle, workout_revisions for ordered validated actuals, and workout_events for a private transactional outbox. The composite owner/session key scopes every reference. A repeat pins a particular earlier revision. Assignment and plan references point to immutable 1C rows. One owner can have only one open session. A dated partial index supports history. A GIN index on performed movement IDs helps candidate selection for comparisons.

Ordered JSONB fits atomic session writes and varying tracking schemas. Read authorization and optimistic revision control operate on the whole session. No second mutable copy of set data, awards or record totals is maintained. Profile query plans as personal histories grow, then consider a derived set index or record projection if measured latency warrants it.

## Phase 1E physical slice

[006 progress](../supabase/migrations/20261228000600_progress.sql) adds body_logs and personal_targets. Sparse JSONB measurements store kg, cm and self-reported percent under an allowlist. Timestamps are absolute, displayed and aggregated in the saved profile zone. Index by owner, measured time and ID. Separate target rows use owner, exercise, exercise revision, side and metric as their natural key. Body weight targets remain in fitness_profiles. The optional photo bucket uses object names as its date/view index, with no public photo relation.

The read function projects current confirmed sessions, completed sets, planned prescriptions, assignment overrides and commitments. It omits workout notes and unfinished sets. Previous marks compare only earlier start timestamps. Latest revisions replace obsolete results, including after soft deletion. No materialized analytics tables were added.

## Phase 1F physical slice

[007](../supabase/migrations/20261228000700_device_sync.sql) adds recovery_entries with owner/date primary key, unique owner/ID and optimistic revision. sync_receipts is internal, keyed by owner and command with SHA-256 of the immutable serialized packet and a server reception timestamp. Both reference fitness_profiles with cascade. No receipt body or duplicate workout table. workout_sessions gains nullable client_started and received_at. Earlier rows have unknown reception times. Revisions and events retain independent server timestamps. Never infer competitive timeliness from the client. [Rollback](../supabase/rollback/20261228000700_device_sync.sql) destroys recovery and replay evidence.
