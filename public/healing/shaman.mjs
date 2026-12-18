import {spellGroups} from './book-groups.mjs';
import {catalog, ranks} from './shaman-data.mjs';
import {loadouts, buffs, talents, applyTalents, buildProfile} from './profile.mjs';
import {trees} from './talent-data.mjs';

catalog['Ancestral Healing']={icon:'spell_nature_undyingstrength.jpg',ranks:[]};

catalog['Water Shield'] = {icon:'ability_shaman_watershield.jpg', ranks:[{rank:'', level:20, details:'Instant',
  description:'Three charges. A hit or critical heal restores 2% maximum mana, at most once every 3.5 seconds.'}]};
spellGroups['Water Shield'] = ['restoration'];

const slots = [
  ['lesser', 'Lesser Healing Wave', 'Left click'],
  ['wave', 'Healing Wave', 'Right click'],
  ['riptide', 'Riptide', 'Shift + Left'],
  ['poison', 'Cure Poison', 'Shift + Right'],
  ['chain', 'Chain Heal', 'Ctrl + Left'],
  ['stream', 'Healing Stream Totem', 'Alt + Left'],
  ['swiftness', "Nature's Swiftness", 'Activate'],
  ['tide', 'Mana Tide Totem', 'Activate'],
  ['waterShield', 'Water Shield', 'Activate'],
  ['potion', 'Major Mana Potion', 'Activate'],
  ['spring', 'Mana Spring Totem', 'Activate']
];
const utility = {
  stream: {self:true},
  spring: {party:true, waterTotem:true, period:2},
  waterShield: {waterShield:true},
  swiftness: {offGcd: true, swiftness: true},
  tide: {party: true, waterTotem: true, period: 3, duration: 12, manaTick: 363},
  potion: {offGcd: true, manaRange: [1350, 2250]}
};

const defaultTalents = {
  'Ancestral Healing': 3, 'Thundering Strikes': 5, 'Ancestral Knowledge': 5,
  'Improved Healing Wave': 5, 'Tidal Focus': 5, Mindfulness: 3,
  'Healing Focus': 3, 'Water Shield': 1, 'Tidal Mastery': 5, 'Restorative Totems': 5,
  'Mana Tide Totem': 1, 'Healing Way': 3, "Nature's Swiftness": 1, Purification: 5, Riptide: 1
};

// Repair only the prior default (54-point declaration or its UI-trimmed 51-point form).
// Other saved talent builds remain the player's choices.
export function migrateShamanTalents(saved) {
  if (!saved) return saved;
  const nonzero = build => Object.entries(build).filter(([,rank])=>rank>0).sort(([a],[b])=>a.localeCompare(b));
  const legacy = {...defaultTalents, 'Natural Grace':3};
  const trimmed = {...legacy, Purification:3, Riptide:0};
  return [legacy,trimmed].some(build=>JSON.stringify(nonzero(build))===JSON.stringify(nonzero(saved))) ? {...defaultTalents} : saved;
}

export default {
  className: 'shaman', healer: 'Thrall', healerColor: '#2868cc', catalog, ranks: ranks.filter(row => row.name !== 'Water Shield' || row.id === 408510), spellGroups,
  loadouts, buffs, talents, applyTalents, buildProfile, trees, slots, utility, defaultTalents, migrateTalents:migrateShamanTalents,
  schools: ['Enhancement', 'Restoration', 'Elemental Combat'],
  schoolIcons: ['Lightning Shield', 'Healing Wave', 'Lightning Bolt'],
  unlocks: ['riptide', 'swiftness', 'tide', 'waterShield'],
  configureSpell: (spell,row,tip,profile={}) => spell.key==='lesser' ? {...spell,bonusCrit:(spell.bonusCrit??0)+(profile.relicId===279249?.04:0)} : ['riptide', 'stream'].includes(spell.key) ? {...spell, periodicCrit: true,...(spell.key==='riptide'?{immediateTick:true,directChainBonus:.5}:{})} : spell,
  auras: [['ancestralHealing','Ancestral Healing'], ['riptide', 'Riptide'], ['stream', 'Healing Stream Totem'], ['tide', 'Mana Tide Totem'], ['spring', 'Mana Spring Totem']],
  healingKeys: ['wave', 'lesser', 'chain', 'riptide', 'stream']
};
