# Stamina and encounter damage hotfix comparison

Implemented December 2, 2026. The current rules are the default. The checkbox **Use pre-hotfix stamina and damage**, next to Encounter/Difficulty, selects the previous rules together and resets the pull. It is disabled during combat.

## Evidence and scope

WoWSims Forever [EV-0245](https://github.com/wowsims/forever/blob/403367c88847b972dfa4363b963f72fcf77c04e7/docs/evidence/EV-0245-stamina-health-pet-health-and-base-health-costs.md) reports the switch around **December 1, 2026, 21:40 UTC / 4:40 p.m. Toronto** in client build 1.60.1.71139, including a Warrior changing from 7,128 to 9,638 HP with no relog. Its post-change sample has 199 of 302 level-60 players fitting 15 HP per Stamina above 20 and none fitting 10; players with other modifiers need not fit either simple rate. The first 20 points still grant 1 HP each. It finds pets unchanged, and base-health costs still reading class base health rather than Stamina-adjusted maximum health.

The corresponding [character code](https://github.com/wowsims/forever/blob/403367c88847b972dfa4363b963f72fcf77c04e7/sim/core/character.go) uses player `HealthPerStamina = 15`, pet `PetHealthPerStamina = 10`, and the `20 - HealthPerStamina * 20` offset.

The additional **10% high-level dungeon/raid damage** rule comes from the user's patch report. The accessible evidence above independently confirms the health rule, not an official announcement or the precise dungeon-level cutoff for the damage change. All three modeled Healbot encounters are high-level content, so all receive it. No lower-level encounter or pet system is invented.

## Rules

| Rule | Current (unchecked) | Pre-hotfix (checked) |
|---|---|---|
| First 20 Stamina | 1 HP each | 1 HP each |
| Stamina above 20 | 15 HP each | 10 HP each |
| Additional enemy damage multiplier | 1.10 | 1.00 |

`characterHealth` computes `(classBaseHealth + min(Stamina,20) + max(Stamina-20,0) × rate + flatHealth) × healthMultiplier`, rounded once. It uses final Stamina after gear, talents and selected buffs. Flat gear health and class base health are not multiplied by 1.5. Racial health modifiers remain separate. The standalone Warrior profile also uses this shared current-rule formula; its optional profile API accepts the legacy rules.

This corrects older simulator inconsistencies: Priest/Paladin/NPC/Warrior formulas omitted the first 20 HP, while Shaman/Druid counted the first 20 Stamina at 10 HP each. The pre-hotfix comparison reproduces the previous game's **Stamina conversion rule**, not those historical calculator errors.

The rules cover the player, every co-healer, tanks, and DPS in Healbot 5/10/20. NPC metadata retains class base health, flat health and Stamina so buff changes or repeated toggles recompute from base inputs without accumulating bonuses. Co-healers use the same patch as the player; gear matching is unchanged. Health never depends on difficulty.

The new encounter multiplier is separate from existing difficulty and raid scaling. It scales raw enemy melee before armor and flat block, and enemy physical/magic effects before mitigation/absorbs. Avoidance, armor buffs and shield attribution still use one attack outcome. Self-inflicted damage—including Dark Rune and modeled DPS self-damage—is excluded. Boss health, DPS output, mana, and spell costs are unchanged by the toggle. Existing practice-tuning coefficients are not removed or reinterpreted as the new hotfix.

## Persistence and testing

The shared browser preference is `wow-forever-sims.hotfix-comparison.v1`. Links use `preHotfix=1` for the previous rules and `preHotfix=0` for current; an explicit valid link overrides the saved preference. Healer class links retain it, and existing gear, keybindings, talents, and other settings remain intact. The toggle changes neither the selected encounter nor its difficulty.

Tests cover the 20-point boundary, base/flat health, racial modifiers, every healer and NPC, buffed Stamina, standalone Warrior, both enemy damage schools, raw melee scaling, Dark Rune exclusion, co-healer patch propagation, boss HP invariance and URL parsing. Browser checks cover all five healer specs in 5/10/20-player modes at phone and desktop widths: 30 combinations, both regimes, reload persistence, class links, no horizontal overflow, unchanged mana/boss HP, no accumulated HP changes, and combat locking.

Reproduce seeded comparisons with `node scripts/healer-audit.mjs --legendary` and `node scripts/healer-audit.mjs --legendary --pre-hotfix`. Both ran 90 pulls. In this small policy sample, current rules won 34/45 five-player and 26/45 twenty-player pulls; previous rules won 31/45 and 27/45. These are model/AI outcomes, not human win rates or a balance guarantee. The damage and health changes can change cast choices and RNG consumption, so an individual paired seed need not become easier.

The full test suite passes (284 tests). No boss balancing or AI priorities were changed for this feature.
