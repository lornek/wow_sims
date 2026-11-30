import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {warriorLoadouts,warriorGearSources} from '../public/healing/warrior-loadouts.mjs';
import {warriorTalentPresets} from '../public/healing/warrior-talent-presets.mjs';
import {warriorTrees} from '../public/healing/warrior-talents.mjs';
import {canEquip,canEnchant,sanitizeEquipment} from '../public/healing/equipment.mjs';
globalThis.window ??= {addEventListener(){}};
const {restoreBuild,totalPoints}=await import('../public/healing/talent-tree.mjs');
const catalog=JSON.parse(fs.readFileSync(new URL('../public/healing/catalog/items.json',import.meta.url)));

test('all five WoWSims sets survive equipment restoration with their enchants',()=>{
 assert.equal(Object.keys(warriorGearSources).length,5);
 for(const name of Object.keys(warriorGearSources)) {
  const kit=warriorLoadouts[name];const restored=sanitizeEquipment(kit,'warrior',catalog);
  assert.ok(Object.keys(kit).length>=16,name);
  assert.deepEqual(Object.keys(restored).sort(),Object.keys(kit).sort(),name);
  for(const [slot,item] of Object.entries(kit)) {
   assert.ok(canEquip(item,slot,'warrior'),name+' '+slot);
   assert.equal(restored[slot].id,item.id);
   assert.equal(restored[slot].enchantId,item.enchantId,name+' '+slot+' enchant');
   if(item.enchantId)assert.ok(catalog.enchants.some(e=>e.id===item.enchantId&&canEnchant(e,item,'warrior')));
  }
  if(name.startsWith('2H'))assert.equal(kit['Main hand'].twoHand,true);
  if(name.startsWith('DW'))assert.ok(kit['Off hand'].speed>0);
  if(name.startsWith('1H'))assert.equal(kit['Off hand'].weaponType,7);
 }
});
test('WoWSims talent presets allocate all 51 points and unlock their defining abilities',()=>{
 for(const [name,preset] of Object.entries(warriorTalentPresets)) {
  const build=restoreBuild(preset,warriorTrees);
  assert.equal(totalPoints(build,warriorTrees.flatMap(t=>t.nodes)),51,name);
  for(const [talent,rank] of Object.entries(preset))assert.equal(build[talent],rank,name+' '+talent);
 }
 assert.equal(warriorTalentPresets.Arms['Mortal Strike'],1);
 assert.equal(warriorTalentPresets.Fury['Bloodthirst'],1);
 assert.equal(warriorTalentPresets.Protection['Shield Slam'],1);
});
