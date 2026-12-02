# Four dungeon-geared Druids on Legendary 20-player encounters

Gameplay source: `967260a7bb98ddcadd46860f5c20618920de3201`. **576 runs**, four AI Restoration Druids, exact **Level 60 dungeon** gear for every healer. Production gameplay and AI were not changed.

## Controlled setup

Current tank/DPS profiles, all default raid buffs, mana flask, Mageblood, Windfury and normal automated consumables remain enabled. This uses the same tank equipment limitations documented in the preceding hotfix audit; it does not replace them with optimized raid gear. All healers have the normal default Restoration talents. No precasts, preloaded HoTs, free mana, damage reductions, adjusted cooldowns or improved equipment were granted.

The standard group layout puts all four Druids in group 4. The spread experiment swaps three healers with DPS to give one Druid per group. Wild Growth and Tranquility remain caster-group only. Each Druid tracks its own HoTs; they stack independently in the current engine. Swiftmend uses that caster’s earliest-expiring eligible HoT, heals for its original full-duration amount, can crit, and does not remove the HoT in this simulator.

## Strategies

- **Standard:** existing production decision policy, all four with tank priority.
- **Both tanks:** every Druid maintains its own Regrowth and Rejuvenation on both living tanks. Two Druids favor each tank when choosing their first target. Regrowth establishes direct healing and a Swiftmend source before Rejuvenation. HoTs are reapplied after expiry, preserving Bloom. Swiftmend and emergency Nature’s Swiftness + Healing Touch can interrupt maintenance priorities.
- **Assigned:** two Druids prioritize each tank, maintaining both HoTs on their assigned tank and spending the remaining actions on raid healing. The assignment is a priority, not a ban on other targets.
- **Spread:** assigned policy, with one Druid per group. Wild Growth is used for useful group deficits; Tranquility requires at least three group members below half health and sufficient deficit.
- Every custom strategy uses Innervate, potions and safe-health Dark Runes below 30% mana, and checks incoming healing before direct recovery. It does not consume another Druid’s cooldown or HoTs.

The initial custom strategies require a useful deficit of at least 65% of Swiftmend’s noncritical amount. Additional current-hotfix experiments compare 30%, 45%, and 85%. This is a **deficit/heal-size threshold**, not a target-health-percentage threshold. Only choose an instant when its normal cooldown, GCD and mana rules allow it. Emergency Nature’s Swiftness is used on an assigned tank below 35% HP, followed by Healing Touch.

## Strategy comparison: 24 seeds per row, per patch

Win means the boss dies with the designated player Druid alive; it does not require every raid member alive. Deathless kills are stated separately. All four are computer-controlled; the player scheduling slot is fixed in this audit. Seeds are `17 + i × 7919`, i = 0…23, matched between scenarios. Different actions change subsequent RNG consumption.

| Boss | Policy | Before wins | After wins | After deathless | After median first tank death* |
|---|---|---:|---:|---:|---:|
| Patchwerk | standard | 0/24 | 0/24 | 0 | 7.6s |
| Patchwerk | both_tanks | 1/24 | 0/24 | 0 | 72.0s |
| Patchwerk | assigned | 0/24 | 0/24 | 0 | 18.1s |
| Patchwerk | spread | 0/24 | 0/24 | 0 | 18.1s |
| Sapphiron | standard | 12/24 | 15/24 | 0 | 211.1s |
| Sapphiron | both_tanks | 0/24 | 0/24 | 0 | 150.1s |
| Sapphiron | assigned | 21/24 | 16/24 | 0 | 213.1s |
| Sapphiron | spread | 24/24 | 8/24 | 0 | 203.1s |

*When no tank dies, attempt-end time is used for this descriptive median. It is not a survival-analysis estimate.

**Patchwerk:** the requested coverage meaningfully improves recovery. With the hotfix active, median first tank death moves from 7.6s to 72.0s at the 65% Swiftmend threshold. Median boss health remaining falls from 85.3% to 52.1%. All eight own-caster HoTs are simultaneously active about 66.2% of living tank observation time; “at all times” is not literally achieved because opening casts, expiry/reapplication, GCDs and emergencies interrupt it. The 65% strategy produces no post-hotfix clears, but one deathless pre-hotfix clear.

**Sapphiron:** putting every Druid on both tanks fails all 24 attempts in both patch states. Under the current hotfix its team overhealing reaches 39.2%, and average final mana is only 3.4%. The policy spends too many actions maintaining redundant tank coverage while the rest of the raid needs healing. Two Druids per tank with remaining time used for raid recovery works much better. Spreading one healer per group is excellent before the hotfix but less successful after; group access by itself is not enough to overcome the increased sustained damage.

## Swiftmend tuning: current hotfix, 24 matched seeds per row

| Boss | Strategy | Useful-heal threshold | Wins | Deathless |
|---|---|---:|---:|---:|
| Patchwerk | both_tanks | 30% | 0/24 | 0 |
| Patchwerk | both_tanks | 45% | 0/24 | 0 |
| Patchwerk | both_tanks | 65% | 0/24 | 0 |
| Patchwerk | both_tanks | 85% | 2/24 | 2 |
| Sapphiron | assigned | 30% | 10/24 | 0 |
| Sapphiron | assigned | 45% | 11/24 | 0 |
| Sapphiron | assigned | 65% | 16/24 | 0 |
| Sapphiron | assigned | 85% | 17/24 | 0 |

Waiting for 85% useful noncritical healing found **two deathless Patchwerk kills**, seeds 87126 and 182154, in 214.1s and 216.6s. Across the four Druids they used 34 and 35 Swiftmends respectively. These demonstrate that the modeled fight is possible with this equipment and composition; they do not make it reliably beatable.

On Sapphiron, 85% produced 17/24 wins, versus 15/24 under the standard policy, but none of the tuning-cohort wins were deathless. This is a small improvement, not proof of superiority. More eager Swiftmend use (30%/45%) lowered wins, despite more casts. Spending the cooldown on a small deficit was less useful than preserving it for meaningful recovery.

## Fresh-seed validation

The 85% policy was fixed, then tested on 24 previously unused seeds per boss (`1000003 + i × 7919`). No further policy tuning followed these results.

| Boss | Wins | Deathless |
|---|---:|---:|
| Patchwerk | 0/24 | 0 |
| Sapphiron | 13/24 | 2 |

Patchwerk’s zero fresh-seed clears show that the two discovered wins are fragile. Sapphiron repeats at 13/24 wins, including two deathless kills. Across the tuning and fresh cohorts the fixed 85% strategy totals 2/48 Patchwerk kills (both deathless) and 30/48 Sapphiron kills (two deathless). These pooled totals include the tuning cohort and are not independent validation estimates.

## Interpretation and limits

Your eight-HoT tank strategy is the strongest Patchwerk approach tested here. It changes the fight from an early collapse into a real, occasionally successful tank-recovery attempt. Remaining failures are predominantly tank survival/recovery rather than every healer exhausting mana. Druids do not supply Inspiration/Ancestral Healing armor buffs, so these tank profiles remain exposed between heals. This identifies a limitation; it is not a controlled test of how much those buffs would help.

Sapphiron rewards distributed attention, useful HoT coverage, selective Swiftmends and group recovery. “More tank HoTs” is not a universal answer. Many wins still involve casualties, so boss kills alone overstate how polished or comfortable the experience is.

These policies are not an exhaustive optimization, use perfect engine incoming-heal visibility, and remain constrained by the current spell, tank and encounter models. They do not verify live Forever multi-Druid stacking or establish a human success rate. Holding four healer slots, gear and buffs fixed isolates strategy changes within the simulator. No live AI behavior was altered.

## Reproduce and inspect

Run `node scripts/four-druid-audit.mjs --seeds=24` for the 384-run main matrix; it writes `/tmp/four-druid-results.json`. The exported `run({boss, variant, seed, preHotfix, swiftFit})` function supports the documented threshold and validation experiments. Each result records every healer’s spell counts, output, overhealing, final mana, deaths, boss health and tank HoT coverage. The custom policy is injected into a separate in-memory module, leaving the playable files untouched.

- [Scenario summaries](four-druid-legendary-summary.json)
- [All 576 run results and healer spell data](four-druid-legendary-runs.json.gz)
- Tests: `tests/four-druid-audit.mjs`. Full suite: 291 passed.
