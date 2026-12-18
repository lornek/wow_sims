import test from 'node:test';import assert from 'node:assert/strict';
import {itemTooltip,enchantSummary} from '../public/healing/item-tooltip.mjs';
test('item tooltips keep item level yellow, effects green, and enchants separate from gear stats',()=>{
 const item={name:'Test',id:1,source:'Forever',quality:4,ilvl:70,reqLvl:60,stats:{intellect:20,power:40},equipEffects:['Equip: Increases healing done by up to 40.']};const enchant={name:'Arcanum of Focus',stats:{power:8,spellDamage:8}};
 const tip=itemTooltip(item,'Head',enchant);assert.equal(tip.quality,4);assert.deepEqual(tip.lines.find(l=>l.text==='Item Level 70'),{text:'Item Level 70',style:'game-tooltip-itemlevel'});assert.equal(tip.lines.filter(l=>l.style==='game-tooltip-equip').length,1);assert.equal(tip.lines.find(l=>l.style==='game-tooltip-enchant').text,'Healing and Spell Damage +8');assert.equal(item.stats.power,40);
});
test('enchant labels collapse shared healing/damage and resistances without hiding different values',()=>{
 assert.equal(enchantSummary({stats:{power:24,spellDamage:8}}),'Healing +24, Spell Damage +8');assert.equal(enchantSummary({stats:{arcaneResistance:5,fireResistance:5,frostResistance:5,natureResistance:5,shadowResistance:5}}),'All Resistances +5');assert.equal(enchantSummary({stats:{haste:1}}),'Haste +1%');
});
