import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import shaman from '../public/healing/shaman.mjs';
import paladin from '../public/healing/paladin.mjs';
import priest from '../public/healing/priest.mjs';
import druid from '../public/healing/druid.mjs';
import {companionBuild,averageItemLevel} from '../public/healing/raid.mjs';
import {createPull} from '../public/healing/engine.mjs';
import {canEquip,canEnchant,sanitizeEquipment} from '../public/healing/equipment.mjs';
import {gameVersion} from '../public/healing/game-version.mjs';
const adapters={shaman,paladin,priest,druid};
const build=(a,spec)=>companionBuild(a,averageItemLevel(a.loadouts[spec==='holy'&&a===priest?'Tier 1 raid · Holy':'Tier 1 raid']),new Set(),spec);
const encounter={party:Array.from({length:5},(_,i)=>({name:String(i),max:100000,dps:0})),health:1e9,swing:0,limit:100};
function pullFor(spells,crit=0){const events=[];const p=createPull({mana:50000,regen:0,mp5:0,power:100,crit},spells,encounter,()=>.5,e=>events.push(e));p.start();p.state.party.forEach(u=>u.hp=1000);return {p,events};}
test('current Shaman talents and Riptide are applied to the actual companion spellbook',()=>{
 const {spells:s}=build(shaman);assert.equal(s.riptide.cooldown,8);assert.equal(s.riptide.coefficient,.2);assert.equal(s.riptide.directChainBonus,.5);assert.equal(s.wave.cast,2);assert.equal(s.chain.cast,2);assert.equal(s.tide.manaTick,363);assert.equal(shaman.configureSpell({key:'lesser'},null,null,{relicId:279249}).bonusCrit,.04);
 const {p,events}=pullFor({riptide:{...s.riptide,cost:0}});p.cast('riptide',0);assert.equal(events.length,1);for(let t=0;t<151;t++)p.step(.1);assert.equal(events.length,6);assert.ok(events.every(e=>e.periodic));
});
test('Paladin Oath bonuses, persistent Infusion and 70% Illumination use current rules',()=>{
 const {spells:s}=build(paladin);assert.equal(s.shock.low,738);assert.equal(s.shock.high,798);assert.equal(s.oath.cost,0);assert.equal(s.vigil.cost,1070);assert.equal(s.flash.illuminationRefund,.7);assert.equal(s.flash.oathBonus,350);assert.equal(s.shock.bonusCrit,.06);assert.equal(s.holyLight.oathBonus,600);
 const {p}=pullFor({flash:{...s.flash,cast:0,gcd:0},holyLight:{...s.holyLight,gcd:0}},1);p.state.mana=10000;p.cast('flash',0);assert.equal(p.state.mana,10000-s.flash.cost+Math.round(.7*s.flash.baseCost));p.cast('holyLight',0);assert.equal(p.state.cast.duration,1.5);p.step(1.5);p.cast('holyLight',0);assert.equal(p.state.cast.duration,1.5);
});
test('Priest current Penance and Soul Warding values reach the spellbook',()=>{const {spells:s}=build(priest,'discipline');assert.equal(s.penance.low,850);assert.equal(s.shield.cost,180);});
test('Power Infusion boosts the caster and ally, including caster shielding',()=>{
 const spells={pi:{key:'pi',powerInfusion:true,cast:0,gcd:0,cost:0,cooldown:0,duration:15},shield:{key:'shield',shield:100,coefficient:0,multiplier:1,duration:30,cast:0,gcd:0,cost:0,cooldown:0}};
 const {p}=pullFor(spells);p.cast('pi',0);assert.ok(p.state.party[0].powerInfusion);assert.ok(p.state.party[4].powerInfusion);p.cast('shield',1);assert.equal(p.state.party[1].shield.amount,120);
});
test('all current T1 presets restore legally, keep enchants separate and record provenance',()=>{
 const cat=JSON.parse(fs.readFileSync(new URL('../public/healing/catalog/items.json',import.meta.url)));const report=JSON.parse(fs.readFileSync(new URL('../docs/current-t1-review.json',import.meta.url)));assert.equal(report.presets.length,5);assert.equal(gameVersion.wowBuild,report.build);
 for(const preset of report.presets){const kit=adapters[preset.className].loadouts[preset.name];assert.ok(Object.keys(kit).length>=16);const restored=sanitizeEquipment(kit,preset.className,cat);assert.equal(Object.keys(restored).length,Object.keys(kit).length);
 for(const row of preset.items){const item=kit[row.slot];assert.equal(item.key,row.key);assert.ok(canEquip(item,row.slot,preset.className));assert.equal(restored[row.slot].enchantId,item.enchantId);if(item.enchantId)assert.ok(cat.enchants.some(e=>e.id===item.enchantId&&canEnchant(e,item,preset.className)));assert.ok(row.source.label);assert.ok(![2677,3456,3428,3429,16074,16236].includes(row.source.zoneId));}
 }
});

test('current crafted Druid relic reduces Swiftmend cooldown by three seconds',()=>{const {spells:s}=build(druid);assert.equal(s.swiftmend.cooldown,12);});

test('T1 selections and enchants match the recorded Wowhead guide choices and explicit exceptions',()=>{
 const ref=JSON.parse(fs.readFileSync(new URL('../scripts/presets/wowhead-t1.json',import.meta.url)));
 const cat=JSON.parse(fs.readFileSync(new URL('../public/healing/catalog/items.json',import.meta.url)));
 for(const p of ref.presets){const kit=adapters[p.className].loadouts[p.name];for(const [slot,id]of Object.entries(p.items)){assert.equal(kit[slot].id,id);if(p.enchantNames[slot])assert.equal(cat.enchants.find(e=>e.id===kit[slot].enchantId&&canEnchant(e,kit[slot],p.className)).name,p.enchantNames[slot]);}}
 const a=shaman.buildProfile({Relic:{id:249398,stats:{}}},new Set(),0,{}),b=shaman.buildProfile({Relic:{id:279249,stats:{}}},new Set(),0,{});assert.equal(a.castingRegen-b.castingRegen,.08);
});
