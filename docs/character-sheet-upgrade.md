# Character sheet, item tooltips and pre-raid presets

Gear and enchants have separate adjacent controls on the paper doll; weapon enchants sit below their items. Gear titles retain quality colors. Item levels are yellow, equip/use effects green, and enchant bonuses use compact green text such as “Healing and Spell Damage +8”. Item effects come from Wowhead Forever tooltip data, with source IDs recorded in `item-tooltip-sources.json`; tooltip text describes the item and is not a claim that every item proc is modeled.

Desktop enchant clicks open the enchant picker directly. Mobile taps show enchant details and holds open its picker, without focusing a text field. Both controls lock during a fight. The current enchant stays selectable even if the healer filter would normally hide it. Same-ID enchant variants resolve against the actual equipment type. Unchanged images retain their loaded source to prevent reload flicker.

Missing/question-mark artwork is repaired using verified Wowhead item metadata, including an ID-based fallback for old browser-saved snapshots. All current preset item images are bundled locally. Existing custom enchant effect icons continue using their semantic purpose assignments. Build-generated icon manifests and inventories are refreshed by the normal build.

## Preset changes

- **Fresh 60** is the former **Level 60 dungeon** loadout, with identical item IDs and stats. The old preset name is removed from the menu; saved selections migrate to Fresh 60. Saved custom equipment and sets are preserved.
- **Pre-raid BiS** follows Wowhead's pre-raid planner for each healer. Holy and Discipline have separate variants. Druid uses “Pre-Raid Best Options”; Discipline uses “Spendy Pre-raid BiS.” Sources and selections are recorded in `pre-raid-preset-review.json`.
- Holy Paladin's current guide has no separate pre-raid planner. Its preset uses the highest-ranked compatible non-raid choices from the slot lists, excluding raid drops and raid-material crafts. The two-handed weapon leaves the offhand empty. Enchants are compatible guide choices, with Insight/Wisdom/Chromatic Mantle fallbacks where appropriate; the Paladin two-hander uses Mighty Healing Power.
- Raid loadouts, including the custom Priest T4 selection, retain their items, stats and enchants; only artwork and tooltip metadata change.

## Validation

322 passing Node tests, production build, 16 character-sheet browser flows (desktop/phone, four classes, five-player/raid), and ten additional pre-raid/tooltip flows (five specs, desktop/phone). Checks cover real local artwork, enchant editing/tap/hold, keyboard focus, layout overflow, preset migration, tooltip colors, legal equipment/enchant restoration and separate enchant stats. Visual screenshots were checked at both sizes. Item procs/set effects retain the existing modeling limitations documented in the patch audit.
