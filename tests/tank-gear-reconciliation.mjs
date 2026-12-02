import test from 'node:test';import assert from 'node:assert/strict';
import {tankGearData} from '../public/healing/tank-gear-data.mjs';
import {raidVitals} from '../public/healing/raid-vitals.mjs';
import {equippedTankCombat} from '../public/healing/tank-gear.mjs';
import {raidMemberArmor,raidMemberMax} from '../public/healing/raid.mjs';
test('current upstream tank presets resolve every slot, including the Paladin necklace',()=>{
 for(const key of ['Cairne','protectionPaladin']){const p=tankGearData.profiles[key];assert.equal(p.items.length,17);assert.deepEqual(raidVitals[key].items,p.items.map(i=>i.id));assert.equal(raidVitals[key].unresolved.length,0);}
 assert.equal(tankGearData.profiles.protectionPaladin.items.find(i=>i.slot==='neck').id,275736);
});
test('raid tank damage, armor and block use the same equipped gear as health',()=>{
 const buffs=new Set(['mark','fortitude','kings']);
 const warrior={...raidVitals.Cairne,name:'Cairne',combatantKey:'Cairne'};warrior.armor=raidMemberArmor(warrior,buffs);
 const w=equippedTankCombat(warrior,buffs,{max:100,resource:'Rage'});
 assert.equal(warrior.armor,6574);assert.equal(w.combatStats.weaponMin,73);assert.equal(w.combatStats.weaponMax,136);assert.equal(w.combatStats.speed,2.4);assert.equal(w.combatStats.ap,788);assert.equal(w.defenses.blockValue,111.25);
 const paladin={...raidVitals.protectionPaladin,name:'Gavinrad',combatantKey:'protectionPaladin'};paladin.armor=raidMemberArmor(paladin,buffs);
 const p=equippedTankCombat(paladin,buffs,{resource:'Mana'});assert.equal(p.combatStats.power,80);assert.equal(p.defenses.blockValue,57.6);assert.equal(raidMemberMax(paladin,buffs),7691);
});
