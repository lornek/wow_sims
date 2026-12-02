# Legendary Patchwerk: balanced healing-team playtest

Gameplay revision: `49d5a71bd4f07834aa8b42be95710ce7606c4b39`. **480 complete seeded engine runs**, current hotfix, Legendary 20-player Patchwerk, three tanks and current reconciled tank gear. Every healer uses the exact **Level 60 dungeon** preset. No gameplay or AI changes were made for this audit.

**Assessment:** the revised encounter is usually killable, but balanced teams rarely keep the raid intact. Baseline teams won 218/240 attempts (90.8%), yet only 13/240 attempts (5.4%) were deathless. Of the 218 wins, 205 had already lost at least one tank. A boss kill often represents a recovery collapse followed by a successful damage race, not stable tank management. The earlier four-Druid result should not be generalized to a balanced team.

## Method

- Five four-spec compositions, 48 paired seeds each: **240 baseline pulls**. Seeds `17 + i × 7919`, i = 0…47. The designated player slot rotates through all four healers, twelve times per spec/team; all four are AI-controlled.
- Each baseline team uses one tank-priority healer (Paladin, or Disc when Paladin is absent) and three raid-priority healers. These are priorities, not target exclusions. All use production `chooseHeal`, including incoming-heal awareness and standard consumables.
- **120 tank-group pulls:** first 24 seeds per team, moving two healers into the three tanks’ group. Preference is Shaman then Druid, otherwise another healer. Two DPS swap groups, preserving five players per group. This changes access to group-only heals and mana support.
- **120 all-tank-priority pulls:** first 24 seeds per team, default groups, with all four healers set to tank priority. No custom spell rotation, cancellation rule or preloaded HoT is added.
- Full default raid buffs, mana flask, Mageblood, Windfury and automated mana consumables remain enabled. Dungeon gear does not mean unbuffed. Tank and DPS loadouts are unchanged throughout.
- Encounter time advances by 0.1s and decision checks by about 0.2s. Matching seeds reproduce a configuration, but changed decisions can consume RNG differently; they are not identical damage-roll replays.
- Win uses the current game rule: boss dead with the designated player healer alive. It does not require every tank or healer alive. Deathless wins are reported separately.
- Tank danger is living tank-time below 40% HP. Low-mana exposure is living healer-time below 10% mana. Team overhealing is wasted/(effective + wasted), including the engine’s spell/absorb accounting.
- Final mana is recorded in the evidence, but a dead healer’s last mana value is not treated as proof of comfortable sustain. Primary-slot death also ends the pull, which can affect failure durations.

## Baseline results

| Team | Wins | Deathless | Median winning time | Median survivors in wins | Overhealing | Low-mana healer-time |
|---|---:|---:|---:|---:|---:|---:|
| Paladin / Shaman / Druid / Holy | 47/48 | 4/48 | 247.3s | 13/20 | 6.5% | 24.7% |
| Paladin / Shaman / Druid / Disc | 46/48 | 1/48 | 269.9s | 13/20 | 6.3% | 26.1% |
| Paladin / Shaman / Holy / Disc | 43/48 | 0/48 | 281.9s | 13/20 | 4.4% | 28.7% |
| Paladin / Druid / Holy / Disc | 37/48 | 0/48 | 263.9s | 13/20 | 6.6% | 27.0% |
| Disc / Shaman / Druid / Holy | 45/48 | 8/48 | 230.5s | 13/20 | 8.2% | 26.9% |

### What the teams feel like in the model

**Paladin / Shaman / Druid / Holy:** highest baseline clear count, 47/48. The toolkit covers small direct filling, HoT setup, Chain Heal access and bouncing Prayer of Mending. However, only four kills are deathless, and the median successful pull ends with 13 survivors. The conditional median first tank death is 177.1s, well before the 247.3s median kill. This is a good default test team, not a comfortably solved encounter.

**Paladin / Shaman / Druid / Disc:** 46/48 clears, but only one deathless. Its median successful fight is 269.9s; the conditional median first tank death is 156.1s. Penance, shields and armor procs add valuable recovery tools, but this AI does not convert them into sustained clean tank survival. The small clear-count difference from Holy is insufficient for a class-strength conclusion.

**Paladin / Shaman / Holy / Disc:** 43/48 clears and no deathless kills. Median kills take 281.9s, the slowest team here. Without the Restoration Druid’s separate HoTs, more recovery falls on direct casts, Renew and PoM. That is a plausible explanation for the different rhythm, not a controlled proof that a Druid is mandatory.

**Paladin / Druid / Holy / Disc:** least reliable baseline, 37/48 clears and no deathless kills. Missing the Shaman removes one source of group mana support and Ancestral Healing, but Priests still provide Inspiration. The engine’s proc uptime and spell policies also differ, so the result cannot be attributed to Mana Tide or armor alone. This is the clearest composition to inspect for sustain and priority failures.

**Disc / Shaman / Druid / Holy:** 45/48 clears and eight deathless kills, the most clean kills in this baseline. Median winning time is 230.5s. It also has the lowest mean final-state mana (11.8%, versus 17.8–22.6% in the other teams), so its better clean-kill count does not mean relaxed mana use. Disc has tank priority here, changing both the toolkit and the assigned role; do not infer that removing a Paladin is inherently beneficial.

## What is killing the tanks?

Across the 240 baseline pulls, Hateful selected Hamuul **12,354 times (80.60%)**, Gavinrad **1,742 times (11.36%)**, and melee DPS for the remaining **8.04%**. Cairne received zero Hateful Strikes. The remaining targets were Krag’jin, Illidan, Grom, Maiev and Turalyon, consistent with the highest-current-HP melee rule after recovery breaks down.

The Bear is usually not the tank that dies first. In successful baseline pulls, Cairne was dead at the end in 205/218 wins, Gavinrad in 194/218, and Hamuul in only 2/218. These are final states, not first-death ordering. Once Cairne dies, normal swings transfer to the next living roster member and Hateful excludes that new main target. Tank loss then cascades into lost DPS and longer kills, which adds more healing pressure.

That suggests the next useful experiment is coordinated main-tank recovery while retaining enough health on both Hateful tanks. Simply maximizing the Bear’s HP is not sufficient. Current-HP targeting creates the intended interaction, but the larger Bear reserve also makes him a frequent Hateful sink while the original main tank remains vulnerable.

## Healer rhythm and mana

Pooled over baseline occurrences of each spec, under the current AI:

| Spec | Overhealing | Living time below 10% mana | Main effective output sources |
|---|---:|---:|---|
| Paladin | 1.6% | 9.8% | flash 78%, shock 22%, oath 0% |
| Shaman | 5.5% | 44.2% | lesser 45%, wave 36%, riptide 18% |
| Druid | 9.0% | 24.0% | rejuvenation 31%, regrowth 27%, touch 23% |
| Holy | 7.1% | 26.5% | heal 33%, mending 29%, renew 28% |
| Discipline | 6.4% | 29.3% | heal 36%, renew 27%, penance 25% |

- **Paladin:** low waste, but almost all output is Flash of Light and Holy Shock. Holy Light is absent from these baseline casts. A serious tank encounter should test larger direct recovery as well as cheap filling; high efficiency alone is not enough if a tank dies waiting for enough throughput.
- **Shaman:** the most severe low-mana exposure, 44.2% of living time. Lesser Healing Wave and Healing Wave supply about 81% of output; Riptide adds 18%. Chain Heal supplies under 1% in the default groups. The current party placement and useful-deficit gates leave much of the group-healing toolkit unused.
- **Druid:** the broadest observed mix—Rejuvenation, Regrowth, Healing Touch and Swiftmend all contribute. Healing Touch accounts for about 23%, Swiftmend 13%, so this is not just passive HoT stacking. It still spends about a quarter of living time below 10% mana.
- **Holy:** Heal, Prayer of Mending and Renew dominate. PoM supplies about 29%, fitting the rotating damage recipients. Its performance depends on having time and mana for repeated recovery rather than only reacting with Flash Heal.
- **Disc:** Heal, Renew and Penance dominate, with shields/Aegis adding protection. It still has roughly 29% low-mana exposure. The presence of shields does not automatically prevent the late tank collapse.

Team overhealing is only 4.4–8.2%, while tank deaths remain common. This looks more like inadequate recovery/coordination or sustain than a broad heal-sniping problem. It does not prove sniping never matters: the AI already sees incoming heals more reliably than a human team, and the report does not isolate every overwritten cast.

## Do groups or tank-priority settings fix it?

The following comparisons use the same **first 24 seeds** for every cell. Numbers are wins, followed by deathless wins in parentheses.

| Team | Default | Two healers with tanks | All four tank priority |
|---|---:|---:|---:|
| Paladin / Shaman / Druid / Holy | 24 (4) | 23 (2) | 24 (3) |
| Paladin / Shaman / Druid / Disc | 23 (0) | 24 (0) | 22 (0) |
| Paladin / Shaman / Holy / Disc | 21 (0) | 23 (0) | 21 (0) |
| Paladin / Druid / Holy / Disc | 21 (0) | 21 (1) | 19 (0) |
| Disc / Shaman / Druid / Holy | 23 (4) | 23 (0) | 22 (3) |

Neither change consistently improves clean survival. Moving healers changes both healing access and mana distribution: a Shaman in the tank group can help that group, while some other healers lose access to the same group-only mana support. More access is not a free net gain.

All-tank priority is also not a real assignment plan: it still lets all four independently choose targets. It cannot specify “this healer covers Cairne’s next swing while those two prepare the next Hateful recovery.” The weak result makes explicit lanes/arrival coordination a more useful next experiment than a stronger tank-priority checkbox.

The earlier all-Druid control used all-tank priority; this sensitivity reduces that assignment confound, but still does not compare optimized rotations across classes. Do not use these samples as a complete class ranking.

## Browser checks

Four short automated real-time casting flows accompany the complete engine runs: desktop Druid and Paladin, phone-width Shaman and Discipline Priest. They use the actual DOM party frames and default mouse/modifier bindings, responding to visible tank deficits. Each flow checks roughly the opening 18–20 seconds; they are control/feedback smoke checks, not complete manual clears or subjective human playtests. See the browser-check artifact for actions and JavaScript errors. Mobile width uses automated pointer clicks, not a physical touchscreen, and audio quality is not judged.

## Thoughts and next experiments

1. **Use clean tank survival as the success criterion.** Track deathless rate, first tank death, and main-tank near-death time alongside boss kills. Current win rate substantially overstates control of the encounter.
2. **Prototype explicit tank lanes and healing-arrival coordination.** Assign main-tank coverage and Hateful recovery separately, retaining rescue/fallback logic. Require a meaningful increase in deathless kills across all five compositions on new seeds.
3. **Review Paladin throughput and Shaman sustain.** Test whether Holy Light is rejected too often, and whether Shaman spell fit/group placement leads to unnecessary expensive single-target filling. Change one policy at a time and measure clean survival plus mana exposure.
4. **Expose the next Hateful recipient clearly.** A predicted marker based on current HP would let players see how a heal changes targeting. It should be visibly provisional until the strike resolves. This is a proposed UI experiment, not a feature added by this audit.
5. **Retune timing/damage only after those checks.** The retained 3-second Hateful practice interval and simplified tank defenses remain model assumptions. Raising damage immediately could conceal coordination problems and punish the already frequent tank failures.

## Reproduce and evidence

Run `node scripts/patchwerk-balanced-audit.mjs` for all 480 pulls. It writes `/tmp/patchwerk-balanced-results.json`. The exported `run` accepts `composition`, `seed`, `rotation`, `grouped` and `allTankFocus`. Tests verify determinism, primary-slot rotation, group assignment and unchanged profiles between group modes.

- [Scenario summaries](patchwerk-balanced-summary.json)
- [Per-run CSV](patchwerk-balanced-runs.csv)
- [All healer/spell/target data, compressed JSON](patchwerk-balanced-runs.json.gz)
- [Browser flow checks](patchwerk-balanced-browser.json)

All findings describe this simulator at the pinned gameplay revision. They do not establish live Forever tuning, perfect healer rotations, exact tank avoidance, or human win probability. No gameplay changes or production AI modifications were made.
