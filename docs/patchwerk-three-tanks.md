# Raid Patchwerk: health-based Hateful targeting and three tanks

Raid Patchwerk (10 and 20 players) now replaces roster slot 3, one ranged DPS, with Hamuul, a Tauren Dire Bear tank. Raid size, group slots, player settings and healer slots remain intact. Other encounters restore the ordinary roster. The five-player Hateful off-tank rule is unchanged.

Every Hateful Strike selects the living melee character with the highest **current HP**, excluding the main tank. This includes melee DPS when they outrank the surviving off-tanks. Maximum HP, HP percentage, incoming heals and absorb shields do not affect selection. No eligible melee target means no target; ranged characters and the main tank are not fallback targets. Ties retain roster order. If the original main tank dies, the replacement main-tank swing target is excluded instead (the first living roster member in the existing boss swing model). Existing 3-second strike timing and encounter damage/HP tuning are preserved; this is the requested targeting model, not a complete live encounter reconstruction (no threat shortlist or measured melee movement).

## Sources and confidence

Source repository: https://github.com/wowsims/forever, pinned revision **eaf385d96a62657790529a5002896c7fba9604ca**. Native item/enchant data and the Bear spell snapshot are recorded in `public/healing/bear-data.mjs`; current Warrior/Paladin preset gear in `public/healing/tank-gear-data.mjs`.

Useful upstream files:

- `ui/specs/druid/feralbear/gear_sets/bear.gear.siml`
- `ui/specs/druid/feralbear/presets.ts` (Bear talents `050022-5023030212310112501-055`)
- `ui/specs/druid/feralbear/apls/adaptive.apl.siml`
- `sim/druid/forms.go`, `talents_feral_combat.go`, `talents_restoration.go`
- `sim/druid/maul.go`, `primal_bite.go`, `lacerate.go`
- `sim/core/base_stats.go`, `base_stats_auto_gen.go`
- `assets/database/db.json`, `assets/db_inputs/spell_store_inputs.json`

This is enough to source a useful level-60 Bear gear/attribute/form model and a recognizable native damage priority. It is **not** enough to call our reduced engine an exact port or a live-log-validated Bear simulator. Upstream itself notes an unresolved form aura and paw-weapon quality behavior. Random-suffix rounding, special item procs, temporary defenses, full melee attack tables, and rage/APL fidelity remain limits.

## Bear loadout

| Slot | Item | Enchant |
|---|---|---|
| Head | Feralheart Faceguard | Lesser Arcane Amalgamation: +8 Stamina |
| Neck | Horn of Ve'han | +5 Strength |
| Shoulders | Feralheart Pauldrons | Chromatic Mantle of the Dawn |
| Back | Stalwart Cloak | Superior Defense |
| Chest | Feralheart Armor | Rugged Armor Kit |
| Wrist | Feralheart Wristguards | Superior Stamina |
| Hands | Slaghide Gauntlets of the Bear | Rugged Armor Kit |
| Waist | Dinosaur Hide Belt | — |
| Legs | Feralheart Legguards | Rugged Armor Kit |
| Feet | Feralheart Treads | Minor Speed |
| Rings | Ring of Protection; Ouroboros Ring | — |
| Trinkets | Glimmering Mithril Insignia; The Lion Horn of Stormwind | — |
| Weapon | Unyielding Maul | Recovery |
| Relic | Idol of Brutality | — |

`horn_of_veho` in the upstream SIML resolves to Horn of Ve'han, item 275736. The gloves use suffix 13015, scaled from the item's random-property points; each allocated stat is floored. Every item and enchant has its separate stat contribution in the snapshot. Recovery and on-use/proc item effects are retained as gear metadata but are not newly implemented as active effects here.

## Bear stats and mitigation

With the site's +70 Fortitude, +16 Mark, and Kings:

- Base Tauren Stamina: 72. Equipment plus enchants: 275 (243 item + 32 enchant).
- Final Stamina: `floor((72 + 275 + 70 + 16) × 1.10 × 1.20) = 571`, including Heart of the Wild.
- Agility: `floor((55 + 64 + 16) × 1.10) = 148`.
- Strength: `floor((70 + 110 + 16) × 1.10) = 215`.
- Dire Bear flat health: `600 + 32 × (60 − 40) = 1,240`.
- Legacy HP: `round((1,483 + 1,240 + 20 + 551 × 10) × 1.05) = 8,666`.
- Hotfix HP: `round((1,483 + 1,240 + 20 + 551 × 15) × 1.05) = 11,558`.
- Armor: `floor((1,087 + 180 + 2 × 53) × 4.60 + 1,300 + 2 × 148) = 7,911`. Thick Hide contributes 180 base armor plus 2 per added defense; Dire Bear scales base armor, while bonus armor and Agility armor remain separate.
- Level-63 dodge: `0.9% + 148 × 0.05% + 4% + (53 − 15) × 0.04% = 13.82%`.
- Miss: 6.52%; parry/block: **zero**. This preset has **zero Natural Reaction points**, so it receives no invented 5% dodge bonus.
- Armor alone reduces modeled physical damage by about 57.9% before temporary armor buffs. No claim of crit/crush immunity: the existing encounter attack table does not model those incoming outcomes.

HP does not change with difficulty. The pre-hotfix toggle applies to Bear Stamina as well. The form's flat health is not boosted by the Stamina hotfix.

## Damage model

The Bear uses a 2.5-second paw swing built from Unyielding Maul's native DPS, gear/talent/buff-derived AP, native costs and base damage. Priority: Primal Bite, Lacerate stacking/refresh, and Maul replacing affordable white swings while retaining rage for specials. Lacerate keeps its original tick grid when refreshed, stacks to five, and its bleed ignores armor. Rage from damage taken uses the existing encounter engine. Maul is a swing replacement, not an additional free hit. Bear form receives no weapon Windfury attacks.

The reduced policy approximates auto-attack rage and the front-facing hit table. It does not execute the upstream APL, item swapping/MCP opener, all defensive cooldowns, trinket activations, every talent proc, or a full boss-debuff rotation. Physical/spell mitigation and the existing boss armor model remain shared with the simulator. Treat DPS as a practice result rather than a verified live benchmark.

## Warrior and Paladin gear reconciliation

The current WoWSims Warrior spec explicitly defaults to **PreBiS Balanced**, the same item IDs we already had for NPC health. Its offensive alternatives and P1 file are not the selected default. The Paladin uses `ui/specs/paladin/protection/gear_sets/default.gear.siml`; it also retains the same intended item choices. We follow these defaults rather than silently substituting later raid gear.

Corrections:

- Resolved the Paladin's missing Horn of Ve'han: +10 Stamina, +13 hit rating, +5 defense rating.
- Included all equipped enchant Agility/Strength in armor and damage inputs.
- Replaced the Warrior's unrelated later-game damage gear with the same Ironfoe/shield setup used for his health and armor.
- Replaced the Paladin's generic 600 AP/300 spell-power weapon profile with his actual equipped stats and Dark Iron Destroyer.
- Block values now use equipped block-value stats plus Strength rather than a generic constant.
- Preserved upstream Warrior enchants exactly. The Paladin default SIML is unenchanted: local tank enchants are explicitly labeled additions, using the existing Stamina/health enchant family plus slot Agility/Strength enchants, not presented as upstream recommendations.

| Fully buffed tank | Stamina | Legacy HP | Hotfix HP | Armor | Modeled block value |
|---|---:|---:|---:|---:|---:|
| Cairne | 434 | 6,351 | 8,525 | 6,574 | 111.25 |
| Gavinrad | 426 | 5,661 | 7,691 | 6,932 | 57.60 |
| Hamuul | 571 | 8,666 | 11,558 | 7,911 | 0 |

Warrior health remains unchanged because his intended loadout was already selected. Paladin hotfix health rises from 7,526 to 7,691. Warrior/Paladin avoidance remains the existing representative practice table (Warrior: 4.5% miss/12% dodge/10% parry/20% block; Paladin: 4.5%/9%/10%/15%, before Holy Shield). Their full talent/defense-derived avoidance and armor modifiers are **not** newly reconstructed by this gear pass. Likewise, item procs and temporary consumables are not all imported. This is a reconciliation of equipped gear, not a claim of complete tank-sim equivalence.

## Verification and balance implications

- 299 unit/regression tests passed, including dynamic Hateful selection, dead/ranged/MT exclusions, current-vs-max HP, shield exclusion, five-player behavior, Bear defense restrictions, stats, raid size/group preservation, real Bear rage/damage, and shared tank gear inputs.
- Browser checks at 1440px and 390px verify Hamuul's tank frame, HP, emblem and resource bar, then restoration of Sylvanas when switching to Sapphiron. No page errors.
- `node scripts/patchwerk-three-tank-audit.mjs` writes the 24 seeded current-hotfix Legendary-20 replays in `docs/patchwerk-three-tank-replays.json`. Four dungeon-geared AI Druids, ordinary production policy, full default raid buffs.
- After the gear reconciliation: **24/24 wins, 23 deathless**, median 219.2s. Hateful targets: Hamuul 1,584; Gavinrad 158; Cairne zero. Mean modeled Bear DPS: **332.8**.

The encounter is now much easier than the previous fixed-off-tank version at the retained 3-second timing/damage. Hamuul has both a larger health reserve and receives most Hatefuls; healing changes which off-tank takes the next strike. These runs verify behavior and expose the balance change. They are not evidence that live Legendary Patchwerk has this difficulty, and no additional damage/interval retuning was applied without measuring the new baseline.
