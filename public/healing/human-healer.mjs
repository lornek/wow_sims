import {hasBlueDragon} from './blue-dragon.mjs';
import {characterHealth} from './hotfix-rules.mjs';
import {greaterMageblood} from './consumable-buffs.mjs';
import {equippedEnchantEffects,enchantPassiveModifiers} from './enchant-effects.mjs';
import {addAdditionalStats, spellCritPercentPerIntellect} from './additional-stats.mjs';
import {manaSourceProfile} from './mana-sources.mjs';
import {buffs} from './profile.mjs';
export {buffs};

const base = {
  paladin: {strength:105, agility:65, intellect:70, spirit:75, stamina:100, health:1381, mana:1512, crit:3.5},
  priest: {strength:35, agility:40, intellect:120, spirit:125, stamina:50, health:1397, mana:1376, crit:.8}
};

export function humanProfile(className, loadouts) {
  const naked = base[className];
  return (loadout, buffs, customHealing, talents = {}, rules = {}) => {
    const rank = name => talents[name] ?? 0;
    const gear = {};
    for (const item of Object.values(typeof loadout === 'object' ? loadout : loadouts[loadout])) {
      for (const [stat, value] of Object.entries(item.stats)) gear[stat] = (gear[stat] ?? 0) + value;
    }
    addAdditionalStats(gear, customHealing);
    const kings = buffs.has('kings') ? 1.1 : 1;
    const stat = (key, extra = 0, multiplier = 1) => Math.floor((naked[key] + (gear[key] ?? 0) + extra + (buffs.has('mark') ? 16 : 0)) * multiplier * kings);
    const intellect = stat('intellect', buffs.has('intellect') ? 31 : 0, 1 + .02 * (rank('Mental Strength') + rank('Divine Intellect')));
    const spirit = stat('spirit', buffs.has('spirit') ? 40 : 0, 1.1);
    const stamina = stat('stamina',buffs.has('fortitude')?70:0);
    const gearPower = gear.power ?? 0;
    const talentPower = spirit * .05 * rank('Spiritual Guidance');
    const spiritRegenCoefficient = .125;
    return {blueDragon:hasBlueDragon(typeof loadout === 'object' ? loadout : loadouts[loadout]),relicId:(typeof loadout === 'object' ? loadout : loadouts[loadout])?.Relic?.id,armor:(gear.armor??0)+2*stat('agility'),className, enchantEffects:equippedEnchantEffects(typeof loadout === 'object' ? loadout : loadouts[loadout]), ...enchantPassiveModifiers(typeof loadout === 'object' ? loadout : loadouts[loadout]), ...manaSourceProfile(naked.spirit, gear, buffs, spirit, {human: 1.1}), strength: stat('strength', 0, 1 + .02 * rank('Divine Strength')), agility: stat('agility'), intellect, spirit, stamina,
      health: characterHealth(naked.health,stamina,gear.health??0,1,rules), baseMana: naked.mana,
      mana: (gear.mana ?? 0) + naked.mana + 15 * intellect - 280 + (buffs.has('flask') ? 2000 : 0),
      haste: (gear.haste ?? 0) / 100,
    crit: (naked.crit + 1 + intellect * spellCritPercentPerIntellect[className] + (gear.crit ?? 0) + rank('Holy Specialization') + 2 * rank('Conviction') + (buffs.has('moonkin') ? 3 : 0)) / 100,
      spiritHealingRatio:.05 * rank('Spiritual Guidance'),
      critHealingBonus: .05 * rank('Holy Power'),
      unroundedSpirit:(naked.spirit+(gear.spirit??0)+(buffs.has('spirit')?40:0)+(buffs.has('mark')?16:0))*1.1*kings,
      spiritPerRawPoint: 1.1 * kings, spiritRegenCoefficient,
      regen: 6.25 + spirit * spiritRegenCoefficient,
      castingRegen: className === 'priest' ? [0, .17, .33, .50][rank('Meditation')] : .15 * rank('Reverence'),
      pushbackResist: className === 'priest' ? [0, .23, .46, .70][rank('Twilight Focus')] : .14 * rank('Spiritual Focus'),
      aegis: .05 * rank('Divine Aegis'),
      inspiration: [0,.08,.16,.25][rank('Inspiration')],
      gearPower, talentPower, power: gearPower + talentPower,
      mp5: (gear.mp5 ?? 0) + (buffs.has('wisdom') ? 40 : 0) + (buffs.has('mageblood') ? greaterMageblood.mp5 : 0)};
  };
}

export function describeTalentSpells(catalog, trees, schools) {
  const groups = {};
  for (const tree of trees) {
    for (const node of tree.nodes) {
      groups[node.name] = [tree.slug];
      if (!catalog[node.name]) catalog[node.name] = {icon: node.icon + '.jpg', ranks: [{
        rank:'', level: 10 + (node.row - 1) * 5, details: tree.name + ' talent', description: node.description[0] ?? node.name
      }]};
    }
  }
  for (const [school, names] of Object.entries(schools)) {
    for (const name of names) groups[name] = [school];
  }
  for (const name of Object.keys(catalog)) groups[name] ??= [Object.keys(schools)[0]];
  return groups;
}
