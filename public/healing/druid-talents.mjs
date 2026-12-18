// Current live talent layout and text; WFT 2026-12-17 hotfix cache.
export const trees = [
  {
    "name": "Balance",
    "slug": "balance",
    "nodes": [
      {
        "name": "Starlight Wrath",
        "row": 1,
        "column": 2,
        "max": 5,
        "icon": "spell_nature_abolishmagic",
        "requires": null,
        "description": [
          "Rank 1 Reduces the cast time of your Wrath and Starfire spells by 0.1 sec and the Mana cost of your Wrath spell by 10%.",
          "Rank 5 Reduces the cast time of your Wrath and Starfire spells by 0.5 sec and the Mana cost of your Wrath spell by 50%."
        ]
      },
      {
        "name": "Genesis",
        "row": 1,
        "column": 3,
        "max": 5,
        "icon": "spell_arcane_arcane03",
        "requires": null,
        "description": [
          "Rank 1 Increases the periodic damage and healing done by your spells and abilities by 2%.",
          "Rank 5 Increases the periodic damage and healing done by your spells and abilities by 10%."
        ]
      },
      {
        "name": "Moonglow",
        "row": 2,
        "column": 1,
        "max": 3,
        "icon": "spell_nature_sentinal",
        "requires": null,
        "description": [
          "Rank 1 Reduces the Mana cost of your damaging spells by 8%.",
          "Rank 3 Reduces the Mana cost of your damaging spells by 25%."
        ]
      },
      {
        "name": "Moon and Stars",
        "row": 2,
        "column": 2,
        "max": 2,
        "icon": "spell_nature_starfall",
        "requires": null,
        "description": [
          "Rank 1 Increases the damage and critical strike chance of your Moonfire spell by 5% and gives your Starfire spell a 50% chance not to lose casting time from taking damage.",
          "Rank 2 Increases the damage and critical strike chance of your Moonfire spell by 10% and gives your Starfire spell a 100% chance not to lose casting time from taking damage."
        ]
      },
      {
        "name": "Nature's Majesty",
        "row": 2,
        "column": 3,
        "max": 2,
        "icon": "inv_staff_01",
        "requires": null,
        "description": [
          "Rank 1 Increases your critical strike chance with spells and melee attacks by 2%.",
          "Rank 2 Increases your critical strike chance with spells and melee attacks by 4%."
        ]
      },
      {
        "name": "Nature's Reach",
        "row": 2,
        "column": 4,
        "max": 2,
        "icon": "spell_nature_naturetouchgrow",
        "requires": null,
        "description": [
          "Rank 1 Increases the range of your offensive Balance spells by 10% and improves your chance to hit by 2%.",
          "Rank 2 Increases the range of your offensive Balance spells by 20% and improves your chance to hit by 4%."
        ]
      },
      {
        "name": "Improved Entangling Roots",
        "row": 3,
        "column": 1,
        "max": 3,
        "icon": "spell_nature_stranglevines",
        "requires": null,
        "description": [
          "Rank 1 Increases the damage done by your Entangling Roots spell by 25%, and its victims can take up to 25% more damage without interrupting the effect.",
          "Rank 3 Increases the damage done by your Entangling Roots spell by 75%, and its victims can take up to 75% more damage without interrupting the effect."
        ]
      },
      {
        "name": "Nature's Splendor",
        "row": 3,
        "column": 3,
        "max": 1,
        "icon": "spell_nature_natureresistancetotem",
        "requires": null,
        "description": [
          "Increases the duration of your Moonfire and Rejuvenation spells by 3 sec, your Regrowth spell by 6 sec, and your Insect Swarm spell by 2 sec."
        ]
      },
      {
        "name": "Insect Swarm",
        "row": 4,
        "column": 1,
        "max": 1,
        "icon": "spell_nature_insectswarm",
        "requires": null,
        "description": [
          "The enemy target is swarmed by insects, decreasing their chance to hit with attacks by 2% and causing 48 Nature damage over 12 sec."
        ]
      },
      {
        "name": "Vengeance",
        "row": 4,
        "column": 2,
        "max": 5,
        "icon": "spell_nature_purge",
        "requires": "Moon and Stars",
        "description": [
          "Rank 1 Increases the critical strike damage bonus of your Arcane and Nature spells by 20%.",
          "Rank 5 Increases the critical strike damage bonus of your Arcane and Nature spells by 100%."
        ]
      },
      {
        "name": "Improved Starfire",
        "row": 4,
        "column": 3,
        "max": 2,
        "icon": "spell_arcane_starfire",
        "requires": null,
        "description": [
          "Rank 1 Your Starfire spell has a 8% chance to stun its target for 3 sec.",
          "Rank 2 Your Starfire spell has a 15% chance to stun its target for 3 sec."
        ]
      },
      {
        "name": "Overgrowth",
        "row": 5,
        "column": 1,
        "max": 2,
        "icon": "inv_misc_herb_15",
        "requires": null,
        "description": [
          "Rank 1 Increases the maximum number of targets you may have affected by Entangling Roots by 1.",
          "Rank 2 Increases the maximum number of targets you may have affected by Entangling Roots by 2."
        ]
      },
      {
        "name": "Nature's Grace",
        "row": 5,
        "column": 2,
        "max": 1,
        "icon": "spell_nature_naturesblessing",
        "requires": null,
        "description": [
          "All non-periodic spell criticals grace you with a blessing of nature, increasing your spellcasting speed and reducing your global cooldown by 10% for 3 sec."
        ]
      },
      {
        "name": "Eclipse",
        "row": 5,
        "column": 3,
        "max": 3,
        "icon": "ability_druid_eclipse",
        "requires": null,
        "description": [
          "Rank 1 Increases the critical strike chance of your Wrath spell by 7%, and your Wrath spell reduces the cast time of your next 2 Starfire spells by 0.17 sec. Stores up to 4 charges. Lasts 15 sec.",
          "Rank 3 Increases the critical strike chance of your Wrath spell by 20%, and your Wrath spell reduces the cast time of your next 2 Starfire spells by 0.5 sec. Stores up to 4 charges. Lasts 15 sec."
        ]
      },
      {
        "name": "Dreamstate",
        "row": 6,
        "column": 2,
        "max": 5,
        "icon": "ability_druid_dreamstate",
        "requires": null,
        "description": [
          "Rank 1 When you cast Innervate on a target other than yourself, you gain 20% of the effect as well.",
          "Rank 5 When you cast Innervate on a target other than yourself, you gain 100% of the effect as well."
        ]
      },
      {
        "name": "Moonkin Form",
        "row": 7,
        "column": 2,
        "max": 1,
        "icon": "spell_nature_forceofnature",
        "requires": null,
        "description": [
          "Shapeshift into Moonkin Form, increasing Arcane and Nature damage done by 10%, Omen of Clarity's chance to trigger by 100%, Armor contribution from items by 360%, and all party or raid members within 45 yards have their Critical Strike chance increased by 3%. Also protects the caster from Polymorph effects and prevents the use of healing spells.\n\nThe act of shapeshifting frees the caster of Polymorph and Movement Impairing effects."
        ]
      }
    ]
  },
  {
    "name": "Feral Combat",
    "slug": "feral-combat",
    "nodes": [
      {
        "name": "Ferocity",
        "row": 1,
        "column": 2,
        "max": 5,
        "icon": "ability_hunter_pet_hyena",
        "requires": null,
        "description": [
          "Rank 1 Reduces the cost of your Maul, Primal Bite, Swipe, Claw, and Rake abilities by 1 Rage or Energy.",
          "Rank 5 Reduces the cost of your Maul, Primal Bite, Swipe, Claw, and Rake abilities by 5 Rage or Energy."
        ]
      },
      {
        "name": "Furor",
        "row": 1,
        "column": 3,
        "max": 5,
        "icon": "spell_holy_blessingofstamina",
        "requires": null,
        "description": [
          "Rank 1 Gives you a 20% chance to gain 10 Rage when shapeshifting into Bear Form or Dire Bear Form. Shapeshifting into Cat Form restores 20% of the Energy you had when last in Cat Form, plus 2 Energy per second spent outside Bear Form or Dire Bear Form, up to 20 Energy.",
          "Rank 5 Gives you a 100% chance to gain 10 Rage when shapeshifting into Bear Form or Dire Bear Form. Shapeshifting into Cat Form restores 100% of the Energy you had when last in Cat Form, plus 10 Energy per second spent outside Bear Form or Dire Bear Form, up to 100 Energy."
        ]
      },
      {
        "name": "Feral Swiftness",
        "row": 2,
        "column": 1,
        "max": 2,
        "icon": "spell_nature_spiritwolf",
        "requires": null,
        "description": [
          "Rank 1 Increases your movement speed while in Cat Form by 15%, and increases your chance to Dodge by 2%.",
          "Rank 2 Increases your movement speed while in Cat Form by 30%, and increases your chance to Dodge by 4%."
        ]
      },
      {
        "name": "Feral Instinct",
        "row": 2,
        "column": 2,
        "max": 3,
        "icon": "ability_ambush",
        "requires": null,
        "description": [
          "Rank 1 Increases damage done by your Swipe ability by 10% and reduces the chance enemies have to detect you while Prowling as if you were 1 level higher.",
          "Rank 3 Increases damage done by your Swipe ability by 30% and reduces the chance enemies have to detect you while Prowling as if you were 3 levels higher."
        ]
      },
      {
        "name": "Brutal Impact",
        "row": 2,
        "column": 3,
        "max": 2,
        "icon": "ability_druid_bash",
        "requires": null,
        "description": [
          "Rank 1 Increases the stun duration of your Bash and Pounce abilities by 0.5 sec and reduces the cooldown of Bash by 15 sec.",
          "Rank 2 Increases the stun duration of your Bash and Pounce abilities by 1 sec and reduces the cooldown of Bash by 30 sec."
        ]
      },
      {
        "name": "Thick Hide",
        "row": 2,
        "column": 4,
        "max": 3,
        "icon": "inv_misc_pelt_bear_03",
        "requires": null,
        "description": [
          "Rank 1 While in Bear Form, Cat Form, Dire Bear Form, or Moonkin Form, you gain 1 additional base Armor per level and another 1 base Armor for each point of defense skill beyond five times your level. This amount can be further increased by multipliers from those forms.",
          "Rank 3 While in Bear Form, Cat Form, Dire Bear Form, or Moonkin Form, you gain 3 additional base Armor per level and another 3 base Armor for each point of defense skill beyond five times your level. This amount can be further increased by multipliers from those forms."
        ]
      },
      {
        "name": "Shredding Attacks",
        "row": 3,
        "column": 1,
        "max": 3,
        "icon": "spell_shadow_vampiricaura",
        "requires": null,
        "description": [
          "Rank 1 Reduces the Energy cost of your Shred ability by 6 and reduces the Rage cost of your Lacerate ability by 1.",
          "Rank 3 Reduces the Energy cost of your Shred ability by 18 and reduces the Rage cost of your Lacerate ability by 3."
        ]
      },
      {
        "name": "Savage Fury",
        "row": 3,
        "column": 2,
        "max": 2,
        "icon": "ability_druid_ravage",
        "requires": null,
        "description": [
          "Rank 1 Increases the damage caused by your Claw, Rake, Shred, Maul, and Swipe abilities by 5%.",
          "Rank 2 Increases the damage caused by your Claw, Rake, Shred, Maul, and Swipe abilities by 10%."
        ]
      },
      {
        "name": "Feral Charge",
        "row": 3,
        "column": 3,
        "max": 1,
        "icon": "ability_hunter_pet_bear",
        "requires": null,
        "description": [
          "Requires Bear Form, Dire Bear Form.\nCharge an enemy, immobilizing them and interrupting any spell they are casting for 4 sec.\n\nLeap behind an enemy."
        ]
      },
      {
        "name": "Sharpened Claws",
        "row": 3,
        "column": 4,
        "max": 2,
        "icon": "inv_misc_monsterclaw_04",
        "requires": null,
        "description": [
          "Rank 1 Increases your critical strike chance while in Bear Form, Dire Bear Form, or Cat Form by 3%.",
          "Rank 2 Increases your critical strike chance while in Bear Form, Dire Bear Form, or Cat Form by 6%."
        ]
      },
      {
        "name": "Predatory Strikes",
        "row": 4,
        "column": 1,
        "max": 3,
        "icon": "ability_hunter_pet_cat",
        "requires": null,
        "description": [
          "Rank 1 Increases your melee Attack Power in Cat Form, Bear Form, and Dire Bear Form by 50% of your level.",
          "Rank 3 Increases your melee Attack Power in Cat Form, Bear Form, and Dire Bear Form by 150% of your level."
        ]
      },
      {
        "name": "Lacerate",
        "row": 4,
        "column": 2,
        "max": 1,
        "icon": "ability_druid_lacerate",
        "requires": "Savage Fury",
        "description": [
          "Lacerates the enemy target, making them bleed for 20 damage over 15 sec plus 20% weapon damage per existing application of Lacerate on the target. Causes a high amount of threat. This effect stacks up to 5 times on the same target."
        ]
      },
      {
        "name": "Predatory Discipline",
        "row": 4,
        "column": 3,
        "max": 1,
        "icon": "spell_druid_savagery",
        "requires": null,
        "description": [
          "Your Ferocious Bite ability no longer converts extra Energy into damage, but still deals extra damage based on your excess Energy."
        ]
      },
      {
        "name": "Blood Frenzy",
        "row": 4,
        "column": 4,
        "max": 2,
        "icon": "ability_ghoulfrenzy",
        "requires": "Sharpened Claws",
        "description": [
          "Rank 1 Gives you a 50% chance to gain an additional 5 Rage any time you get a critical strike while in Bear Form or Dire Bear Form. In addition, your non-periodic critical strikes from Cat Form abilities that generate Combo Points have a 50% chance to add an additional Combo Point.",
          "Rank 2 Gives you a 100% chance to gain an additional 5 Rage any time you get a critical strike while in Bear Form or Dire Bear Form. In addition, your non-periodic critical strikes from Cat Form abilities that generate Combo Points have a 100% chance to add an additional Combo Point."
        ]
      },
      {
        "name": "Leader of the Pack",
        "row": 5,
        "column": 2,
        "max": 1,
        "icon": "spell_nature_unyeildingstamina",
        "requires": null,
        "description": [
          "While in Cat Form, Bear Form, or Dire Bear Form, the Leader of the Pack increases the Critical Strike chance of all party or raid members within 45 yards by 3%."
        ]
      },
      {
        "name": "Natural Instinct",
        "row": 5,
        "column": 4,
        "max": 2,
        "icon": "ability_druid_predatoryinstincts",
        "requires": null,
        "description": [
          "Rank 1 Increases the critical strike damage bonus of your melee abilities by 10% and increases your spell healing by 12% of your Intellect.",
          "Rank 2 Increases the critical strike damage bonus of your melee abilities by 20% and increases your spell healing by 25% of your Intellect."
        ]
      },
      {
        "name": "Rend and Tear",
        "row": 6,
        "column": 1,
        "max": 5,
        "icon": "ability_druid_primalagression",
        "requires": "Predatory Strikes",
        "description": [
          "Rank 1 Increases damage done by your melee abilities on Bleeding targets by 3%.",
          "Rank 5 Increases damage done by your melee abilities on Bleeding targets by 15%."
        ]
      },
      {
        "name": "Natural Reaction",
        "row": 6,
        "column": 4,
        "max": 5,
        "icon": "ability_bullrush",
        "requires": null,
        "description": [
          "Rank 1 Increases your dodge chance by 2%, and gives you a 20% chance to gain 5 Rage each time you dodge.",
          "Rank 5 Increases your dodge chance by 10%, and gives you a 100% chance to gain 5 Rage each time you dodge."
        ]
      },
      {
        "name": "Primal Bite",
        "row": 7,
        "column": 2,
        "max": 1,
        "icon": "ability_racial_cannibalize",
        "requires": "Leader of the Pack",
        "description": [
          "Bite the target, dealing 100% normal damage plus 42 and generating a high amount of threat."
        ]
      },
      {
        "name": "Shifting Power",
        "row": 7,
        "column": 3,
        "max": 1,
        "icon": "spell_druid_displacement",
        "requires": "Predatory Discipline",
        "description": [
          "Instantly convert 55% of Base Mana into 40 Energy. Shifting Power's cost is reduced by effects that reduce the cost of Shapeshifting."
        ]
      }
    ]
  },
  {
    "name": "Restoration",
    "slug": "restoration",
    "nodes": [
      {
        "name": "Nature's Focus",
        "row": 1,
        "column": 2,
        "max": 5,
        "icon": "spell_nature_healingwavegreater",
        "requires": null,
        "description": [
          "Rank 1 Gives your Arcane and Nature spells a 14% chance to not lose casting time when you take damage.",
          "Rank 5 Gives your Arcane and Nature spells a 70% chance to not lose casting time when you take damage."
        ]
      },
      {
        "name": "Heart of the Wild",
        "row": 1,
        "column": 3,
        "max": 5,
        "icon": "spell_holy_blessingofagility",
        "requires": null,
        "description": [
          "Rank 1 Increases your Intellect by 2%. In addition, while in Bear Form or Dire Bear Form your Stamina is increased by 4% and while in Cat Form your Strength is increased by 2%.",
          "Rank 5 Increases your Intellect by 10%. In addition, while in Bear Form or Dire Bear Form your Stamina is increased by 20% and while in Cat Form your Strength is increased by 10%."
        ]
      },
      {
        "name": "Naturalist",
        "row": 2,
        "column": 1,
        "max": 5,
        "icon": "spell_nature_healingtouch",
        "requires": null,
        "description": [
          "Rank 1 Reduces the cast time of your Healing Touch and Wild Growth spells by 0.1 sec and increases all damage you deal by 2%.",
          "Rank 5 Reduces the cast time of your Healing Touch and Wild Growth spells by 0.5 sec and increases all damage you deal by 10%."
        ]
      },
      {
        "name": "Reflection",
        "row": 2,
        "column": 2,
        "max": 3,
        "icon": "spell_frost_windwalkon",
        "requires": null,
        "description": [
          "Rank 1 Allows 17% of your Mana regeneration to continue while casting.",
          "Rank 3 Allows 50% of your Mana regeneration to continue while casting."
        ]
      },
      {
        "name": "Natural Shapeshifter",
        "row": 2,
        "column": 3,
        "max": 3,
        "icon": "spell_nature_wispsplode",
        "requires": null,
        "description": [
          "Rank 1 Reduces the mana cost of all shapeshifting by 10%.",
          "Rank 3 Reduces the mana cost of all shapeshifting by 30%."
        ]
      },
      {
        "name": "Subtlety",
        "row": 3,
        "column": 2,
        "max": 3,
        "icon": "ability_eyeoftheowl",
        "requires": null,
        "description": [
          "Rank 1 Reduces the threat generated by your Nature and Arcane spells by 10%.",
          "Rank 3 Reduces the threat generated by your Nature and Arcane spells by 30%."
        ]
      },
      {
        "name": "Gift of Nature",
        "row": 3,
        "column": 3,
        "max": 5,
        "icon": "spell_nature_protectionformnature",
        "requires": null,
        "description": [
          "Rank 1 Increases the effect of all your healing spells by 2%.",
          "Rank 5 Increases the effect of all your healing spells by 10%."
        ]
      },
      {
        "name": "Bloom",
        "row": 3,
        "column": 4,
        "max": 1,
        "icon": "inv_misc_herb_felblossom",
        "requires": null,
        "description": [
          "When your Rejuvenation or Regrowth spell expires due to its duration, the target is instantly healed for an amount equal to 100% of your Spirit. If either spell expires due to being dispelled, the target is healed for 50% of your Spirit instead."
        ]
      },
      {
        "name": "Tranquil Spirit",
        "row": 4,
        "column": 2,
        "max": 5,
        "icon": "spell_holy_elunesgrace",
        "requires": null,
        "description": [
          "Rank 1 Reduces the mana cost of your Healing Touch and Tranquility spells by 2%.",
          "Rank 5 Reduces the mana cost of your Healing Touch and Tranquility spells by 10%."
        ]
      },
      {
        "name": "Improved Rejuvenation",
        "row": 4,
        "column": 3,
        "max": 3,
        "icon": "spell_nature_rejuvenation",
        "requires": null,
        "description": [
          "Rank 1 Increases the effect of your Rejuvenation spell by 5%.",
          "Rank 3 Increases the effect of your Rejuvenation spell by 15%."
        ]
      },
      {
        "name": "Swiftmend",
        "row": 4,
        "column": 4,
        "max": 1,
        "icon": "inv_relics_idolofrejuvenation",
        "requires": null,
        "description": [
          "Instantly heals a target with your active Rejuvenation or Regrowth effect for an amount equal to the full duration of the periodic effect."
        ]
      },
      {
        "name": "Nature's Swiftness",
        "row": 5,
        "column": 1,
        "max": 1,
        "icon": "spell_nature_ravenform",
        "requires": "Naturalist",
        "description": [
          "When activated, your next Nature spell becomes an instant cast spell."
        ]
      },
      {
        "name": "Living Spirit",
        "row": 5,
        "column": 2,
        "max": 3,
        "icon": "spell_nature_giftofthewaterspirit",
        "requires": null,
        "description": [
          "Rank 1 Increases your Spirit by 5%.",
          "Rank 3 Increases your Spirit by 15%."
        ]
      },
      {
        "name": "Improved Tranquility",
        "row": 5,
        "column": 4,
        "max": 2,
        "icon": "spell_nature_tranquility",
        "requires": null,
        "description": [
          "Rank 1 Reduces threat caused by Tranquility by 50% and its cooldown by 30%.",
          "Rank 2 Reduces threat caused by Tranquility by 100% and its cooldown by 60%."
        ]
      },
      {
        "name": "Improved Regrowth",
        "row": 6,
        "column": 3,
        "max": 5,
        "icon": "spell_nature_resistnature",
        "requires": "Improved Rejuvenation",
        "description": [
          "Rank 1 Increases the critical effect chance of your Regrowth spell by 10%.",
          "Rank 5 Increases the critical effect chance of your Regrowth spell by 50%."
        ]
      },
      {
        "name": "Wild Growth",
        "row": 7,
        "column": 2,
        "max": 1,
        "icon": "ability_druid_flourish",
        "requires": "Living Spirit",
        "description": [
          "Heals the target and their party for 336 over 7 sec. Party members must be within 43.5 yards of target. The amount healed is applied quickly at first, and slows down as Wild Growth reaches its full duration."
        ]
      }
    ]
  }
];
