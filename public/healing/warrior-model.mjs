import {characterHealth} from './hotfix-rules.mjs';
import {warriorRanks} from './warrior-ranks.mjs';

export const abilityInfo = {
  Rend: ['Rend', 'ability_gouge'], Cleave: ['Cleave', 'ability_warrior_cleave'],
  HeroicStrike: ['Heroic Strike', 'ability_rogue_ambush'], Whirlwind: ['Whirlwind', 'ability_whirlwind'],
  ThunderClap: ['Thunder Clap', 'spell_nature_thunderclap'], ShieldSlam: ['Shield Slam', 'inv_shield_05'],
  Bloodthirst: ['Bloodthirst', 'spell_nature_bloodlust'], MortalStrike: ['Mortal Strike', 'ability_warrior_savageblow'],
  Execute: ['Execute', 'inv_sword_48'], Overpower: ['Overpower', 'ability_meleedamage'],
  Revenge: ['Revenge', 'ability_warrior_revenge'], Slam: ['Slam', 'ability_warrior_decisivestrike'],
  Hamstring: ['Hamstring', 'ability_shockwave'], ShieldBash: ['Shield Bash', 'ability_warrior_shieldbash'],
  Pummel: ['Pummel', 'inv_gauntlets_04'], MockingBlow: ['Mocking Blow', 'ability_warrior_punishingblow'],
  SpearingStrike: ['Spearing Strike', 'ability_warrior_savageblow'], VictoryRush: ['Victory Rush', 'ability_warrior_devastate'],
  Intercept: ['Intercept', 'ability_rogue_sprint'],
  ConcussionBlow: ['Concussion Blow', 'ability_thunderbolt']
};
const talentAbilities = {Bloodthirst:'Bloodthirst', MortalStrike:'Mortal Strike', ShieldSlam:'Shield Slam', SpearingStrike:'Spearing Strike', ConcussionBlow:'Concussion Blow'};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const talentRank = (talents, name) => talents[name] ?? 0;
const effectValue = (effect, level = 60) => (effect?.BasePoints ?? 0) + (effect?.PPL ?? 0) * Math.max(0, Math.min(level, effect?.MaxLevel || level) - (effect?.BaseLevel ?? level));

export function buildWarriorProfile(kit, extra, buffs, talents, rules={}) {
  const gear = {};
  for (const item of Object.values(kit)) for (const [key, value] of Object.entries(item.stats ?? {})) gear[key] = (gear[key] ?? 0) + value;
  for (const [key, value] of Object.entries(extra)) gear[key] = (gear[key] ?? 0) + value;
  const stat = (base, key, buff = 0) => Math.floor((base + (gear[key] ?? 0) + buff + (buffs.has('mark') ? 16 : 0)) * (buffs.has('kings') ? 1.1 : 1));
  const strength = stat(122, 'strength', (buffs.has('earth') ? 53 : 0) + (buffs.has('giants') ? 25 : 0));
  const agility = stat(76, 'agility', (buffs.has('grace') ? 89 : 0) + (buffs.has('mongoose') ? 25 : 0));
  const stamina = stat(113, 'stamina');
  const mh = kit['Main hand'];
  const oh = kit['Off hand'];
  const weapon = item => ({min:(item?.weaponMin ?? 1)+(item?.stats?.weaponDamage??0), max:(item?.weaponMax ?? 2)+(item?.stats?.weaponDamage??0), speed:item?.speed || 2, type:item?.weaponType ?? 0, twoHand:!!item?.twoHand});
  const main = weapon(mh);
  const off = oh?.speed ? weapon(oh) : null;
  const shield = oh?.weaponType === 7;
  const masteryCrit = [1,6].includes(main.type) ? talentRank(talents, 'Weaponmaster') : 0;
  return {strength, agility, stamina, health:characterHealth(1689,stamina,gear.health??0,1,rules),
    attackPower:160 + strength * 2 + (gear.attackPower ?? 0) + (buffs.has('shout') ? 139 : 0) + (buffs.has('might') ? 133 : 0) + (buffs.has('dragonslayer') ? 140 : 0),
    crit:clamp((agility / 20 + (gear.crit ?? 0) + talentRank(talents,'Cruelty') + masteryCrit + (buffs.has('mongoose') ? 2 : 0) + (buffs.has('dragonslayer') ? 5 : 0)) / 100, 0, 1),
    spellCrit:clamp(( (gear.crit ?? 0) + (buffs.has('mongoose') ? 2 : 0) + (buffs.has('dragonslayer') ? 10 : 0)) / 100, 0, 1),
    hit:(gear.hit ?? 0) / 100, armorPen:gear.armorPen ?? 0,
    blockValue:shield ? (gear.blockValue ?? 0) + Math.max(0, strength / 20 - 1) : 0,
    main, off, shield, weaponEquipped:!!mh, talents, buffs,
    damageMultiplier:(main.twoHand ? 1 + .02 * talentRank(talents,'Two-Handed Weapon Specialization') : 1) *
      (shield ? 1 + .02 * talentRank(talents,'Bastion') : 1),
    offMultiplier:.5 * (1 + .05 * talentRank(talents,'Dual Wield Specialization')),
    armorIgnore:[4,8].includes(main.type) || [4,8].includes(off?.type) ? .03 * talentRank(talents,'Weaponmaster') : 0,
    haste:(gear.haste ?? 0) / 100
  };
}

export function rankAbilities(profile, options) {
  const {talents, main, off, buffs} = profile;
  const t = name => talentRank(talents, name);
  const armor = Math.max(0, options.armor * (1 - profile.armorIgnore) - profile.armorPen);
  const mitigation = 1 - Math.min(.75, armor / (armor + 5500));
  const multiplier = profile.damageMultiplier * (options.stance === 'defensive' ? .9 : 1) *
    (options.enrage && t('Enrage') ? 1.1 : 1) * (options.deathWish && t('Death Wish') ? 1.2 : 1);
  const crit = clamp(profile.crit + (options.stance === 'berserker' ? .03 : 0) - options.critSuppression / 100, 0, 1);
  const critBonus = 1 + .1 * t('Impale');
  const weaponAverage = weapon => (weapon.min + weapon.max) / 2;
  const weaponDamage = (weapon, normalized) => weaponAverage(weapon) + profile.attackPower / 14 * (normalized ? weapon.twoHand ? 3.3 : weapon.type === 2 ? 1.7 : 2.4 : weapon.speed);
  const miss = Math.max(0, options.miss / 100 - profile.hit);
  const dodge = options.dodge / 100;
  const parry = options.parry / 100;
  const rows = [];
  for (const [key, info] of Object.entries(abilityInfo)) {
    const rank = warriorRanks[key]?.at(-1);
    if (!rank) continue;
    const talent = talentAbilities[key];
    const requirement = talent && !t(talent) ? 'Requires ' + talent :
      ['ShieldSlam','ShieldBash'].includes(key) && !profile.shield ? 'Requires shield' :
      !profile.weaponEquipped && ['Cleave','HeroicStrike','Whirlwind','MortalStrike','Slam','Overpower','SpearingStrike'].includes(key) ? 'Equip a weapon' : '';
    const targetsList = ['ThunderClap','Whirlwind'].includes(key) ? [1,2,3,4] : [key === 'Cleave' ? 2 : 1];
    for (const targets of targetsList) {
      const notes = [];
      const damageEffect = rank.effects.find(e => ['E_SCHOOL_DAMAGE','E_WEAPON_DAMAGE_NOSCHOOL','E_NORMALIZED_WEAPON_DMG','E_DUMMY'].includes(e.type));
      const flat = effectValue(damageEffect);
      let cost = Math.max(0, rank.cost - t('Focused Rage') - (key === 'HeroicStrike' ? t('Improved Heroic Strike') : 0) -
        (key === 'ThunderClap' ? 2 * t('Improved Thunder Clap') : 0) - (key === 'Execute' ? [0,3,5][t('Improved Execute')] : 0));
      let raw = flat + (damageEffect?.APCoef ?? 0) * profile.attackPower;
      let periodic = 0;
      let chance = crit;
      let offRaw = 0;
      const queued = ['HeroicStrike','Cleave'].includes(key);
      const thunder = key === 'ThunderClap';
      const noAvoid = ['Overpower'].includes(key);
      const landed = thunder ? 1 - Math.max(0, options.spellMiss / 100 - profile.hit) : clamp(1 - miss - (noAvoid ? 0 : dodge + parry), 0, 1);
      if (['HeroicStrike','Cleave','Slam'].includes(key)) raw = weaponDamage(main, false) + flat;
      if (['MortalStrike','Overpower'].includes(key)) raw = weaponDamage(main, true) + flat;
      if (key === 'Overpower') { chance = Math.min(1, chance + .25 * t('Improved Overpower')); notes.push('Requires an Overpower activation.'); }
      if (key === 'Whirlwind') { raw = weaponDamage(main,true); offRaw = off ? weaponDamage(off,true) * profile.offMultiplier : 0; }
      if (key === 'Bloodthirst') raw = .45 * profile.attackPower + flat;
      if (key === 'ShieldSlam') raw += 2 * profile.blockValue;
      if (key === 'SpearingStrike') raw = weaponDamage(main,true) * (options.spearingBonus ? 1.5 : .75);
      if (key === 'Execute') { raw = flat + 3 * rank.rank * options.executeRage; cost += options.executeRage; notes.push('Requires target below 20% health. Extra rage is spent on landed casts.'); }
      if (key === 'Intercept') { raw = 65; notes.push('Requires Berserker Stance and 8–25 yard range.'); }
      if (key === 'VictoryRush') { raw = .15 * profile.attackPower; notes.push('Requires a recent killing blow.'); }
      if (key === 'ConcussionBlow') { raw = 0; notes.push('Stun utility.'); }
      if (key === 'Rend') {
        const effect = rank.effects[0];
        const ticks = Math.min(rank.durationMs / effect.PeriodMs, Math.floor(options.bleedSeconds / (effect.PeriodMs / 1000)));
        periodic = ticks * (effectValue(effect) + effect.APCoef * profile.attackPower) * [1,1.12,1.23,1.35][t('Improved Rend')];
        raw = 0;
        notes.push(ticks + ' ticks over ' + ticks * 3 + ' seconds; bleed bypasses armor.');
      }
      if (key === 'Whirlwind' && off && t('Furious Precision')) notes.push('Furious Precision applies to off-hand hit chance.');
      if (key === 'ThunderClap') chance = Math.max(0, profile.spellCrit - options.critSuppression / 100);
      if (key === 'Revenge') { raw *= 1 + .2 * t('Improved Revenge'); notes.push('Requires a block, dodge or parry activation.'); }
      if (key === 'MockingBlow') notes.push('Requires Battle Stance.');
      if (key === 'Slam') notes.push('Cast time ' + (1.5 - .25*t('Improved Slam')).toFixed(2) + ' s; swing delay depends on cast timing.');
      const critMultiplier = thunder ? .5 + .05 * t('Impale') : critBonus;
      let direct = landed * raw * (1 + chance * critMultiplier) * multiplier * mitigation * targets;
      let deepWounds = !thunder && raw > 0 ? landed * chance * weaponAverage(main) * .2 * t('Deep Wounds') * targets * Math.min(1, Math.floor(options.bleedSeconds / 3) / 4) : 0;
      if (key === 'Whirlwind') {
        const primaryBonus = 1 + .15*t('Improved Whirlwind');
        const offCrit = clamp(chance + (([1,6].includes(off?.type)?1:0)-([1,6].includes(main.type)?1:0))*t('Weaponmaster')/100,0,1);
        const offLanded = clamp(1 - Math.max(0, miss - [0,.03,.06,.10][t('Furious Precision')]) - dodge - parry,0,1);
        direct = (landed * raw * (1 + chance * critBonus) + offLanded * offRaw * (1 + offCrit * critBonus)) * multiplier * mitigation * (targets - 1 + primaryBonus);
        deepWounds += off ? offLanded * offCrit * weaponAverage(off) * .2 * t('Deep Wounds') * targets * Math.min(1,Math.floor(options.bleedSeconds/3)/4) : 0;
      }
      const bleed = landed * periodic * (1 + chance * critBonus) * multiplier;
      let procs = 0;
      const eligibleWeapon = !thunder && key !== 'Rend' && raw > 0 && !['Bloodthirst','VictoryRush'].includes(key);
      if (eligibleWeapon && main.type === 9 && t('Weaponmaster')) {
        procs += (key === 'Cleave' ? (1 - (1-landed)**targets) * .01*t('Weaponmaster') : 1 - (1 - landed*.01*t('Weaponmaster'))**targets) * (landed * weaponDamage(main,false) * (1 + crit) * multiplier * mitigation + landed * crit * weaponAverage(main) * .2 * t('Deep Wounds') * Math.min(1,Math.floor(options.bleedSeconds/3)/4)) / (1 - landed*.01*t('Weaponmaster'));
        notes.push('Includes recursive Weaponmaster sword extra attacks with the current hit chance.');
      }
      if (eligibleWeapon && buffs.has('windfury')) {
        procs += landed * .2 * (weaponDamage(main,false) + 246*main.speed/14) * (1 + crit) * multiplier * mitigation;
        notes.push('Windfury expected extra attack included; assumes its cooldown is ready.');
      }
      let baseline = 0;
      if (queued) {
        baseline = landed * weaponDamage(main,false) * (1 + crit) * multiplier * mitigation + landed * crit * weaponAverage(main) * .2 * t('Deep Wounds') * Math.min(1,Math.floor(options.bleedSeconds/3)/4);
        notes.push('Replaces one main-hand auto attack. Total and added damage are shown separately.');
      }
      const refund = thunder || key === 'Execute' || key === 'VictoryRush' || key === 'ConcussionBlow' ? 0 : cost * .8 * (1 - landed);
      const rageReturn = queued ? landed * targets * .12 * t('Unbridled Wrath') : 0;
      const recklessRage = options.reckless && t('Reckless Swings') && !thunder && key !== 'Rend' && raw > 0 ? 5 * landed * Math.min(4, targets * (key==='Whirlwind' && off ? 2 : 1)) : 0;
      const rage = Math.max(0, (options.sweeping && t('Sweeping Strikes') && !thunder && raw > 0 ? options.sweepingRage : 0) + cost - recklessRage - (key === 'Execute' ? options.executeRage * (1 - landed) : 0) - refund - rageReturn + (queued && options.includeLostRage ? options.lostRage : 0));
      let sweeping = 0;
      if (options.sweeping && t('Sweeping Strikes') && !thunder && raw > 0) {
        sweeping = key === 'Whirlwind' || key === 'Execute' ? landed * weaponDamage(main,true) * (1+chance*critBonus) * multiplier * mitigation : direct * multiplier / (main.twoHand ? 1+.02*t('Two-Handed Weapon Specialization') : 1);
        notes.push('Sweeping Strikes active with a second target in range. Damage credited to this use; activation rage is entered below.');
      }
      const total = direct + bleed + deepWounds + procs + sweeping;
      const damage = Math.max(0, total - (options.incremental && queued ? baseline : 0));
      if (key === 'Rend' && t('Bloodthrill')) notes.push('Bloodthrill enables future Overpower uses; no future cast is credited to this Rend.');
      if (t('Flurry')) notes.push('Flurry affects auto-attack speed; this row measures one ability use.');
      rows.push({key, name:info[0]+(targetsList.length>1 ? ' · '+targets+' target'+(targets>1?'s':'') : key==='Cleave' ? ' · 2 targets' : ''), icon:info[1],rank:rank.rank,targets,requirement,cost,rage,refund,rageReturn,recklessRage,sweeping,direct,bleed,deepWounds,procs,total,baseline,damage,dpr:rage>0?damage/rage:null,crit:chance,landed,notes});
    }
  }
  return rows.sort((a,b)=>!!a.requirement-!!b.requirement || (b.dpr??-1)-(a.dpr??-1));
}
