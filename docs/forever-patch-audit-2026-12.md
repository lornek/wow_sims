# Live healer patch audit — December 18, 2026

Published Pages baseline: `49d5a71bd4f07834aa8b42be95710ce7606c4b39` (main, December 2). Implementation starts from main `50a02ca388db7cef6076e0d38acc04f2e8d4edf2`, preserving its newer changes.

## Sources and scope

- [Current live patch notes](https://wowforevertalents.com/patch-notes/), checked December 18.
- [December 15 live hotfix confirmation](https://foreverdb.net/article/december-15-hotfixes-healer-warrior-changes-live-barrow-deeps-hyjal-summit-nerfs).
- [Earlier tuning announcement](https://foreverdb.net/article/class-tuning-december-15-holy-paladin-restoration-shaman-priest-healing-warrior) is secondary to live spell data where numbers differ.
- [Pinned WoWSims Forever source](https://github.com/wowsims/forever/tree/1be32127573d5e0514a99e8b3a34007c991aafdd), client data build **1.60.1.71542**.
- Current talent descriptions and spellbook text from WoW Forever Talents; rank costs, durations, effects and coefficients from the pinned native spell store. Character-level healer logic remains local code and is tested separately.

The visible build label identifies the healer/equipment data snapshot. It does not claim every companion DPS rotation or scripted practice encounter exactly reproduces that client build. PTR 1.60.2 changes are excluded. Hyjal/Barrow boss tuning is outside the existing practice encounters.

## Implemented live changes

| Healer | Changes |
| --- | --- |
| Restoration Shaman | Riptide cooldown 8 sec, .20 healing coefficient per tick, an immediate periodic tick plus five scheduled ticks, 50% Chain Heal bonus without consuming Riptide. Purification reduces Healing Wave/Chain Heal cast times by .5 sec at full rank. Tidal Focus reduces costs by 10% at full rank. Mana Tide uses the native top-rank 363 mana per tick. |
| Holy Paladin | Updated Holy Shock ranks (top healing 738–798), free Oath of Light and bonuses of 600 Holy Light / 350 Flash of Light / 600 Holy Shock. Infusion reduces Holy Light casts throughout its 15-second duration. Illumination refunds 70% of base cost on eligible crits; tooltips and AI efficiency use the same refund fraction. Light's Vigil top-rank cost is 1070 from native data. |
| Discipline Priest | Penance 850 base healing per bolt, Soul Warding reduces shield cost by 60% before other cost talents. Power Infusion benefits caster and recipient, including caster shields; another priest's PI is no longer globally cleared. |
| Holy Priest / Restoration Druid | Refreshed current spell ranks and talent descriptions. No invented December 15 throughput buff. Existing Druid coefficient/talent behavior is retained in this patch batch. |

Riptide's immediate tick is the new live periodic tick, **not** a restoration of its former separate large direct heal. Reporting classifies all six ticks as periodic. Penance remains a direct-healing channel in reports.

Oath's native record retains an obsolete 8%-base-mana field despite live text declaring it free; the adapter explicitly sets its cost to zero. This is covered by regression tests.

Light's Vigil's triggered group heal has no mana cost in the native simulator. Its Illumination base cost therefore remains zero; this avoids manufacturing multiple refunds of the parent mark cost. The talent names Vigil as eligible, but actual in-game refund behavior needs a combat-log check before changing this assumption.

## Current T1 gear

The user explicitly defines T1 as **Hyjal Summit / The Barrow Deeps progression**, replacing the old Molten Core ceiling. Other tier loadout choices and the custom Priest T4 preset are preserved.

Recommendations: [Druid](https://foreverdb.net/bis/druid/restoration), [Shaman](https://foreverdb.net/bis/shaman/restoration), [Paladin](https://foreverdb.net/bis/paladin/holy), [Holy Priest](https://foreverdb.net/bis/priest/holy), [Discipline Priest](https://foreverdb.net/bis/priest/discipline).

`current-t1-review.json` records every chosen item, enchant, verified zone where known, fallback and unresolved acquisition. Known later Classic raid items, legendary weapons and rank-PvP weapons are excluded. Some current recommended items have client-confirmed stats but no recorded acquisition: these are explicitly **unverified**, not claimed as confirmed Hyjal/Barrow drops. This prevents claiming an unqualified, fully verified BiS set. Relevant set/active-item effects are not automatically inferred from raw stats. Crafted healer relics are explicitly modeled: Idol of Swiftness reduces Swiftmend cooldown by 3 seconds, Totem of Urgency gives Lesser Healing Wave 4% crit, and Libram of Infusion gives Holy Shock 6% crit, from native effect records 1306488/1306448/1306429.

Holy and Discipline receive distinct Priest T1 choices. The saved `Tier 1 raid` identifier remains stable; the dropdown displays the new progression name. Enchants remain separate from raw gear stats. All five presets pass equipment/enchants restoration checks. The old progression tests continue to protect unchanged T2–T4 presets; current T1 has its own coverage.

The item catalog is refreshed from the pinned database while retaining existing modeled enchant procs and combat-specific fields. Native catalog omissions must not strip enchants from saved gear: the first refresh did so for a tank enchant and a shield crit enchant; regression checks caught this and compatibility entries are retained.

## Validation

See `tests/forever-december-patch.mjs` for current live spellbook, tick/report, Infusion/refund, PI/shield and five-preset restoration checks. Run the full Node suite, production build and desktop/phone browser flows before deployment. Seeded automated play is a smoke test, not evidence of human enjoyment or a new balance claim.

Completed validation: 307/307 Node tests, production build, 16 headless Chromium flows (four classes, five-player/20-player, 1280px/390px), and 90 seeded Legendary runs covering five specs, three bosses and both sizes. The automated smoke policy won 61 and lost 29; no balance retuning was based on these results. `current-t1-smoke-results.json` records the grouped counts. All non-T1 preset objects were compared against the starting main commit and were unchanged, including Priest T4.

### Healing Stream regression correction

The refresh incorrectly replaced Healing Stream's combined summon + child-aura effects with only the native parent summon record. The summon itself has no periodic healing; the totem emits child spell 5672/6371/6372/10460/10461 by rank. Restored the child auras from the same pinned live store (5/6/7/9/11 base healing, .022 coefficient, two-second period). Future refreshes must resolve summoned/triggered spell children instead of replacing flattened effects with the parent alone. Regression tests cover all ranks and real engine ticks/reporting in five-player and raid mode, including caster-group-only targeting. Mana Spring and Mana Tide retain their separately configured periods and mana ticks.

### Primary T1 source changed to Wowhead Forever

At the user's request, Wowhead's current Phase 1 BiS planners and enchant tables replace the earlier ForeverDB stat-ranked recommendations. `scripts/presets/wowhead-t1.json` records the five guide URLs, item IDs, enchant names and deliberate exceptions; `current-t1-review.json` now describes these selections. Discipline follows its current BiS planner, not the contradictory older per-slot prose, and uses its separate enchants/consumables guide. Paladin uses Alliance gloves to match the Human character. Other tiers and saved custom sets are untouched.

Exceptions are explicit: Druid uses the guide's non-legendary one-hand option with the reputation offhand, avoiding an invented Taldramir proc model. Paladin's guide recommends a two-hand-only enchant alongside a one-hand weapon; the preset uses legal Insight and a shield crit enchant. The prior Scourge/ZG enchant assumptions are replaced by the actual Phase 1 guide choices, including head/leg arcanums, armor kits and Insight.

Added previously omitted Chromatic Mantle/Greater Resistance catalog entries with five resistance points per school. Their stats are retained separately on equipment; scripted encounter magic resistance and movement positioning are not simulated. Polished Driftwood Icon's 8% casting Spirit regeneration is explicitly modeled. Existing active trinket, set-bonus and conditional item effects are not automatically implemented by choosing a new preset; these presets are guide-based gear selections, not proof that every item proc has been fully simulated. Blue Dragon has since been implemented (see `blue-dragon.md`); this limitation still applies to Serenity Field and class set effects and must be considered in subsequent balance analysis.

Wowhead preset validation: 311/311 tests passed; all non-T1 preset objects remain unchanged. Repeated 90 seeded runs with these revised presets; grouped results replace the previous source-based smoke results. Item-proc limitations above mean these are stability tests, not a WoW BiS performance ranking.
