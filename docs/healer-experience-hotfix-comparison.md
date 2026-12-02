# Four-healer Legendary experience before and after the Stamina hotfix

Tested gameplay source: `45b64b8cb0152bd9f84d672b319d20cfb8e7dbda`. **1,872 runs**, all using each healer class’s exact **Level 60 dungeon** preset. No Tier 2/Tier 4 gear was used. No gameplay mechanics or production AI were changed for this audit.

The hotfix makes individual damage spikes more recoverable and healing less likely to be wasted, but it does not make healing uniformly relaxed. At this gear level, the extra sustained damage still pushes the team into mana/throughput failures. Paladin gains the clearest breathing room; Druid and Shaman generally work harder; both Priest specs remain mana-constrained. The current AI does not demonstrate a broad shift toward a richer spell rotation or more useful cancellation.

## Test design

- Legendary 20-player encounters, four computer-controlled healers, two modeled tanks and fourteen DPS. Default raid buffs, flask, Mageblood and automated mana consumables remain enabled, as in the game’s raid defaults. Dungeon equipment does not mean an unbuffed fresh character.
- Nine healer compositions × three bosses × two hotfix states × 24 seeds = **1,296 normal-policy runs**. Every composition/boss has 24 attempts before and 24 after.
- Two balanced compositions also receive cancellation-aware and spread-group experiments: **576 additional runs**. These variants remain separate from the main result tables.
- Stamina, equipment, talents, buffs, boss difficulty/HP, and AI are held constant except for the requested patch rules: 10 versus 15 HP above the first 20 Stamina, and the additional 10% enemy damage. The pre-hotfix mode uses today’s corrected first-20 calculation, not historical calculator bugs or older AI.
- Each class is forced to its own named dungeon loadout rather than approximate item-level matching. Average item levels: Druid 59.38, Shaman 58.47, Paladin 58.29, Priest 59.69. NPC tank/DPS equipment remains the current fixed preset snapshot in both states.
- The designated player slot rotates through the four healers across the 24 seeds, preserving the same rotation within each before/after pair. All four use the same production decision policy. This reduces ordering bias, but retains the game’s end condition: boss dead with the designated player alive is a win; other members may have died.
- Simulation steps are 0.1s, healer decisions approximately 0.2s. Identical initial seeds are reproducible, but changed decisions consume RNG differently, so post-hotfix hits are not a replay of every identical random roll.
- Primary runs use the default groups: all four healers in group 4. The group-layout sensitivity swaps three healers with DPS so there is one healer per group. Group-only spells stay group-only.
- Instruments only observe the game in standard runs. Tests verify identical outcomes, spell counts and healing with observation enabled/disabled. The cancellation experiment changes only its in-memory audit policy; the playable AI is untouched.

## What the health boost actually buys

Total raid maximum HP rises about **32.15%**, not 50%, because class base health, flat gear health and the first 20 Stamina are not boosted. A simple health/damage reserve ratio is therefore about 1.3215 / 1.10 = 1.20: roughly 20% more reserve against a comparable stream of damage, before healing, avoidance or shields. This is not a guaranteed extra cast or time-to-live.

In a representative balanced team, Cairne goes from **6,351 to 8,525 HP**, Gavinrad from **5,551 to 7,526**; the dungeon-geared Paladin from **3,911 to 5,166**, Holy Priest **3,557 to 4,627**, Druid **3,753 to 4,878**, and Shaman **3,940 to 5,260**. Mana pools and healing strength do not increase.

## Boss experience: normal policy, all nine compositions

| Boss | Before wins | After wins | Deathless wins, before → after | Team overhealing, before → after |
|---|---:|---:|---:|---:|
| Rend | 216/216 | 216/216 | 215 → 216 | 14.06% → 12.08% |
| Patchwerk | 0/216 | 0/216 | 0 → 0 | 8.53% → 5.68% |
| Sapphiron | 16/216 | 13/216 | 1 → 0 | 7.25% → 5.27% |

**Rend:** clearly forgiving with four AI healers even in dungeon gear. Median kills stay near 201 seconds. Tank time below 40% health falls from **0.34% to 0.06%**; healing actions started on a target below 40% fall from **0.92% to 0.10%**. There is more safety around individual spikes, and HoTs/late crits have more room to land. However, average healer mana remaining falls **21.0% → 17.8%**, and free-to-act time falls **42.45% → 41.17%**. Safer does not mean everyone gets more downtime.

**Patchwerk:** the buffer helps substantially, but does not solve the fight. Median first tank death moves **12.1s → 25.5s**, and median full attempt length **50.0s → 76.1s**. The sampled fraction of Hateful windows where the off-tank could not survive an unblocked hit with current shields falls **21.84% → 11.52%**. Nevertheless, all normal-policy runs fail. This feels more like a longer recovery struggle than an instant collapse, while retaining a serious recovery/targeting/throughput problem. High remaining mana in these failed pulls is not evidence of low mana requirements: the tanks die before the healers can spend it.

**Sapphiron:** still an endurance wall. Team overhealing falls, but time spent below 40% HP rises **13.18% → 15.80%** of living raid-member time, and healer time below 10% mana rises **30.40% → 31.44%**. Larger reserves delay individual emergencies, but cannot pay the extra recurring healing bill. Only one pre-hotfix win was deathless; none after was. The 16-versus-13 win difference is not strong evidence that the patch lowers win probability: 4 paired seeds won both ways, 12 won only before, and 9 only after. The reliable finding is that the patch does not rescue the sustained-damage check at this gear level.

## Compositions

Abbreviations: P = Holy Paladin, S = Restoration Shaman, D = Restoration Druid, H = Holy Priest, Disc = Discipline Priest. The first listed healer has tank priority, except the secondary duplicates explicitly marked as raid in the runner. All other healers raid-heal while still responding to endangered tanks. Every row has 24 seeds per boss per patch. All rows won 24/24 Rend and 0/24 Patchwerk in both states; Sapphiron differentiates the teams.

| Composition | Team | Sapphiron before | Sapphiron after |
|---|---|---:|---:|
| balanced holy | P / S / D / H | 0/24 | 1/24 |
| balanced disc | P / S / D / Disc | 1/24 | 1/24 |
| paladin priests | P / S / H / Disc | 0/24 | 5/24 |
| no shaman | P / D / H / Disc | 0/24 | 0/24 |
| no paladin | Disc / S / D / H | 2/24 | 1/24 |
| paladin heavy | P / P / S / Disc | 1/24 | 0/24 |
| hot heavy | P / D / D / H | 0/24 | 0/24 |
| shaman heavy | P / S / S / H | 9/24 | 5/24 |
| priest heavy | Disc / H / H / S | 3/24 | 0/24 |

Two Shamans produced the most pre-hotfix Sapphiron wins; after the hotfix, that team and P/S/H/Disc tied at five wins. Neither no-Shaman composition won. This supports the importance of sustain and group healing under the current AI, not a universal class ranking. Twenty-four attempts per composition, fixed groups, fixed tank/DPS profiles, and differing spell policies limit broad balance claims.

## How each healer plays

The table below uses **Rend only**, where all teams survive to comparable lengths; mixing fast Patchwerk wipes with long Sapphiron attempts would distort final mana and spell-usage comparisons. Values are pooled over every occurrence of that spec, including duplicates. “Idle” is time alive without a cast or active GCD; it can include deliberate conservation or insufficient mana, not just time to think.

| Spec | Overhealing before → after | Mana left before → after | Idle before → after |
|---|---:|---:|---:|
| Druid | 21.02% → 19.87% | 46.7% → 31.7% | 62.8% → 57.0% |
| Shaman | 9.57% → 6.92% | 44.9% → 25.8% | 42.4% → 38.2% |
| Paladin | 4.49% → 1.96% | 8.2% → 24.7% | 21.8% → 28.7% |
| Discipline | 15.36% → 13.19% | 2.9% → 3.7% | 45.6% → 42.6% |
| Holy | 18.21% → 14.94% | 4.2% → 3.1% | 45.5% → 43.6% |

**Druid — HoTs become less wasteful, but more proactive coverage costs mana.** Rejuvenation rises **6.95 → 9.21 casts/min** on Rend; its share of effective output grows **43.8% → 49.9%**. Periodic overhealing improves **20.59% → 17.83%**. That should make maintaining coverage feel more rewarding and less like HoTs are being erased by other healers. It is not a free efficiency buff: mana reserve and downtime both shrink. Direct-heal overhealing actually rises **22.79% → 31.05%**, alongside a sharp drop in Swiftmend use (486 → 98 casts across the Rend samples) and more Regrowth. The AI still rarely chooses Healing Touch. Larger health pools improve the HoT experience more clearly than the direct-heal rotation.

**Shaman — fewer wasted heals, but a worse spell mix under the current thresholds.** On Rend, Lesser Healing Wave rises **6.59 → 10.54 casts/min**, while Chain Heal falls **3.51 → 1.89**. Healing per mana falls **4.677 → 4.364**, despite less overhealing. The AI requires multiple group members to exceed a percentage-of-max-HP deficit before choosing Chain Heal; larger maximum HP makes that threshold harder to reach even while absolute healing demand rises. The result is more small single-target filling and less efficient group healing. On Sapphiron, Chain Heal still contributes about half its healing, but mana pressure grows. Riptide remains a regular part of the rotation. A human could make better absolute-deficit/forecast decisions than this policy; these runs do not establish a Shaman mechanical nerf.

**Paladin — the clearest gain in breathing room on recoverable damage.** Rend Flash of Light falls **23.38 → 20.20 casts/min**, Holy Shock stays near five per minute, final mana rises substantially, and idle time increases. Fewer healing races and more buffer support measured tank upkeep rather than repeatedly topping small deficits. But the AI does not start using Holy Light in those Rend samples; Flash of Light still provides roughly three quarters of output. On Sapphiron, it ends near **9.4% mana** after the patch, so this calmer feeling does not extend to unlimited raid-wide pressure.

**Discipline Priest — safer recovery, still constrained by sustained mana.** Direct overhealing on Rend improves **8.07% → 4.19%**. Heal rises **2.38 → 3.37 casts/min**; Penance stays near 3.3 per minute. Renew still supplies most of its output. The AI does not broadly graduate to Greater Heal, and its fixed-size shields are a smaller fraction of the enlarged health pool. Mana reserve remains around 3–4% on Rend; on Sapphiron it spends about half its living time below 10% mana in both states. There is more room to plan a recovery, but no evidence that Disc becomes mana-comfortable or solves Hateful tank healing.

**Holy Priest — less race-driven direct filling, more Renew/Heal.** Rend Flash Heal falls **5.52 → 4.33 casts/min**, Renew rises **4.93 → 6.92**, and Heal rises **1.78 → 2.28**. Prayer of Mending remains important but is not automatically cast more often by the policy. Overhealing improves, yet final mana remains near empty and drops slightly. On Sapphiron, Holy also spends roughly half of living time below 10% mana. The larger buffer supports more setup-oriented healing, but the present rotation still needs sustain/priority work. Cancellation metrics exclude Holy Binding Flash Heal because its self-heal can remain useful even when the selected ally has been filled.

## Heal sniping and cancellation

For this audit, a **race-waste proxy** is a completed eligible single-target hardcast with at least 50% direct overhealing, while another healer supplied observed net healing of at least max(50 HP, 25% of the initial deficit) during that cast. It separates obvious heal overlap from a large crit alone, but is not proof that the other heal was a bad decision. Other-caster step boundaries can hide healing simultaneous with damage; this proxy can undercount. It excludes channels, party/bounce spells, pure HoTs, and self-copy spells. All actual overhealing is still counted in the main metrics.

On Rend, race-waste falls **1.05% → 0.44%** of eligible completed hardcasts; all severely overhealed eligible landings fall **1.09% → 0.46%**. On Sapphiron, race-waste falls **1.24% → 0.88%**. The current AI already considers incoming heals, so human teams with less perfect coordination could have more overlap.

A **cancellation opportunity** is observed when an eligible cast still has at least 0.35s remaining, its target is at least 60% healthy, and the remaining deficit is no more than 15% of its expected direct heal. The cancellation experiment cancels only those casts and avoids doing so immediately before a known tank swing/Hateful window. It does not cancel channels or assume a future heal will definitely land.

Across the two balanced compositions, the cancellation-aware arm made **26 cancels in 144 pre-hotfix runs**, versus **6 in 144 post-hotfix runs**. Wins were 49/144 in both cancellation arms; their ordinary policies won 49/144 before and 50/144 after. This is no convincing win-rate gain. Only 0.23% of eligible starts offered the measured opportunity in the baseline before, and 0.08% after. The larger health pool mostly makes casts useful when they land, reducing the need to cancel; it does not create more cancellation gameplay by itself. Late reactions, channels and self-copy heals are outside that metric.

For a human, the plausible improvement is more time to choose a target or tolerate a slower recovery after a spike. The data do **not** show more overall downtime or a broader long-cast toolkit under the current AI. Good pre-cast selection and reading incoming heals appear more valuable than adding aggressive cancellation.

## Layout sensitivity and next experiments

Spreading one healer into each group did not rescue Patchwerk. In the two balanced teams it changed Sapphiron wins from 1/48 → 4/48 before the patch and from 2/48 → 1/48 after. This small mixed result does not establish a universal group-placement advantage; assignments and group-only totems still matter.

Prioritized follow-ups, without changing gameplay in this audit:

1. **Patchwerk recovery:** measure planned healing arrival against Hateful timing and tank deficit. Require a material improvement in clean-kill rate without making Rend trivial or relying on higher healer gear.
2. **Shaman spell selection:** compare absolute useful group deficit and upcoming damage with the existing percentage-only Chain Heal gate. Keep it only if HPM/mana reserve improve without delaying necessary tank heals.
3. **Priest sustain/rotation:** inspect Renew refresh/target choices, Prayer of Mending availability, and the balance of Heal, Flash Heal and larger casts. Require lower low-mana exposure and better Sapphiron survival across matched compositions.
4. **Druid direct-heal decisions:** investigate the direct-overheal increase and the large Swiftmend-use drop after the patch. Preserve improved HoT usefulness while reducing unnecessary expensive direct casts.
5. **Forecast-aware cancellation:** consider only after better pre-cast choices; the tested simple cancellation rule had too few opportunities and no clear win-rate benefit.

## Reproduce and inspect

Run `node scripts/healer-experience-audit.mjs --out=/tmp/healer-experience-hotfix.json` for the full matrix. `--quick --seeds=2` runs a small smoke check. The output records the gameplay commit, gear, composition, seed, primary-slot rotation, every healer’s spell counts, mana, output, health exposure, and overlap/cancellation measures. Tests live in `tests/healer-experience-audit.mjs`.

- [Scenario summaries](healer-experience-hotfix-summary.json)
- [Per-run CSV](healer-experience-hotfix-runs.csv)
- [Full run/healer/spell data, gzip JSON](healer-experience-hotfix-runs.json.gz)

All results describe this simulator’s current model and AI. Armor-buff strongest-only stacking remains provisional, tanks/DPS use existing fixed equipment/avoidance models, and the experiment does not validate encounter damage or healing rotations against live Forever logs. It measures performance and decision proxies; subjective tactile feel still needs human playtesting.
