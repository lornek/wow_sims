# Equipment armor and healer armor procs

This batch implements equipment-derived armor and per-source mitigation reporting in Healbot 5/10/20. It does not retune boss damage or claim complete WoWSims character-stat parity.

## Armor inputs

NPC equipment IDs and armor/Agility stats come from the same pinned WoWSims Forever database as `raid-vitals.json`: revision `6fdf2180b86b67b2589b43294308e90194240f5c`, database SHA-256 `f99e3e06a1bd0927527268bc906d35e532d815092a0508471c694f5948ace09c`. `scripts/import-raid-armor.py --database PATH` checks that hash before extending the vitals snapshot. Run it after regenerating vitals. NPC armor is item armor (including bonus armor) + 2 × Agility; base Agility assumptions are separately recorded. Mark/Kings attribute bonuses affect the NPC Agility contribution in the browser. Flat Mark armor is not yet included. Unbuffed Warrior armor is 6,490 (6,212 equipment + 278 Agility armor); Protection Paladin is 6,862 (6,722 + 140). The Paladin's unresolved `horn_of_veho` contributes no invented stats.

Player/co-healer armor uses the current selected gear's armor plus buffed Agility. Armor enchants represented in item stats are included; full NPC enchant/talent armor reconstruction remains future work. Avoidance and block are still representative profiles, not equipment-derived combat ratings. The five-player Patchwerk off-tank retains its legacy avoidance assignment, while using its actual equipment armor.

Physical reduction uses the existing level-63 formula `5755 / (5755 + armor)`, capped at 75% reduction. Boss swings and Hateful Strike retain their existing raw-damage normalization and attack-table rolls. Other physical effects, including Blade Flurry, now use armor too; they do not gain melee dodge/parry rolls. Frost Aura and other magical damage bypass armor. This changes encounter balance, particularly Rend, without compensating boss damage upward.

## Proc rules and ownership

Inspiration uses 8/16/25% armor for 15 seconds, with direct healing crits refreshing the healer's own proc. Ancestral Healing uses 8/17/25% and the same direct-crit trigger in this model. Effects can proc on overhealing. Neither periodic healing nor noncritical healing triggers these armor procs.

Reference: pinned [`sim/priest/talents_holy.go`](https://github.com/wowsims/forever/blob/6fdf2180b86b67b2589b43294308e90194240f5c/sim/priest/talents_holy.go) documents Inspiration's non-periodic trigger. Pinned [`sim/shaman/talents_restoration.go`](https://github.com/wowsims/forever/blob/6fdf2180b86b67b2589b43294308e90194240f5c/sim/shaman/talents_restoration.go) specifies Ancestral Healing's 8/17/25% values but leaves its receiver buff TODO. The local Shaman talent tooltip supplies the 15-second duration. Its direct-only trigger and shared strongest-only stacking policy are explicit simulator rules pending independent Forever-log validation, especially for critical HoT ticks.

The buff stores its own strength and attribution on the recipient. The main damage engine no longer reads the player's Inspiration rank for another healer's proc. Overlapping armor multipliers do not stack: strongest wins; the most recently applied proc receives credit on ties. Weaker effects remain available until their own expiry. This avoids counting the same damage reduction for several healers.

Default co-healer Priest presets now include 3/3 Inspiration: Discipline exchanges Improved Renew's three points; Holy exchanges three Spiritual Guidance points. Shaman defaults include 3/3 Ancestral Healing. These are explicit preset choices; custom Priest talent selections remain configurable.

## Report

An expandable **Armor mitigation** report below the mana report lists healer, buff, target, base armor, procs, uptime, active uptime, armor prevented, and HP prevented. Both 5-player and raid pulls expose it when a proc occurs. It does not add mitigation to healing meters.

- Uptime: this source's buff duration while its target is alive, clipped at expiry and fight end; percentage uses total fight duration.
- Active: the subset in which this was the winning armor multiplier.
- Armor prevented: per-hit damage difference with/without the winning multiplier, holding the actual hit/block outcome fixed. Misses/dodges/parries give no credit.
- HP prevented: the difference after the same shield capacity and HP/overkill cap. An attack fully covered by shields, or lethal in both cases, does not claim HP saved.

This is local per-hit attribution, not a claim that an alternate full fight without the buff would have identical shields, healing, or deaths. Uptime precision follows simulation time steps. Buff badges use their named talent icons.

## Verification

The suite covers gear armor, source ownership, overlapping strengths and expiry, uptime clipping, physical versus magical damage, shields, and overkill. A desktop/mobile browser fixture verifies the report's numeric values and horizontal containment. Existing gameplay tests pass.

`node scripts/armor-audit.mjs --legendary` reproduces 90 policy runs: five healer specs, 5/20-player modes, three bosses, three seeds. Tank-only evidence is in `armor-mitigation-audit.json`. These runs completed with 32/45 wins in five-player and 26/45 in twenty-player; they are AI benchmarks, not human win rates.

Example: 20-player Rend, Holy player, seed 17, 201.7-second deathless win. On Cairne, the player supplied 56.9 seconds of Inspiration uptime and 2,853 HP damage prevented; Tyrande supplied 114.9 seconds and 9,050 HP prevented; Rehgar supplied 29.8 seconds of Ancestral Healing and 1,640 HP prevented. Their individual uptimes overlap, while active uptime and prevented damage are credited once per hit.


## Patchwerk follow-up and aura icons

A 480-run Legendary follow-up (30 seeds per size/gear/policy scenario) is summarized in `patchwerk-disc-audit.json`; reproduce with `node scripts/patchwerk-disc-audit.mjs`. A dedicated player Discipline Priest won 0/30 Tier 2 and 2/30 Tier 4 twenty-player pulls. The same policy won 1/30 Tier 2 and 26/30 Tier 4 ten-player pulls. Default raid triage won 0/30 and 2/30 in twenty-player, versus 13/30 and 29/30 in ten-player. These are scripted priorities, not proof of impossibility or optimal player strategies. Only healer gear changes; tank gear stays fixed. General tank focus is available in the UI; the Hateful-only policy is an audit experiment, not a new UI assignment.

The buffed Hateful tank has 6,910 armor in these runs. Legendary twenty-player unblocked Hateful damage is about 4,884 without an armor proc and 4,297 with a 25% proc, before shields. The buff helps, but healer recovery/targeting and melee bursts remain limiting factors.

Inspiration uses the Priest talent icon `spell_holy_layonhands`; Ancestral Healing uses the Shaman talent icon `spell_nature_undyingstrength`. Weakened Soul (debuff 6788) uses `spell_holy_ashestoashes`, replacing the incorrect Power Word: Shield artwork. Its bundled PNG is the original named texture from `NSO73/WoW-Vanilla-Addon-Resources`, commit `42bbe067f2d0054477927e156c2342ddc73f2f60`, `Interface/Icons/Spell_Holy_AshesToAshes.png`. All three are named spell/talent art, not generic purpose icons. Build-generated inventories include the new asset.
