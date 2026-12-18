import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {canEquip,canEnchant,sanitizeEquipment} from '../public/healing/equipment.mjs';
const catalog=JSON.parse(fs.readFileSync(new URL('../public/healing/catalog/items.json',import.meta.url)));
test('all healer presets offer Fresh 60 and guide-based Pre-raid BiS without the old dungeon entry',async()=>{
 const report=JSON.parse(fs.readFileSync(new URL('../docs/pre-raid-preset-review.json',import.meta.url)));assert.equal(report.presets.length,5);
 for(const preset of report.presets){const a=(await import('../public/healing/'+preset.className+'.mjs')).default;assert.ok(a.loadouts['Fresh 60']);assert.equal(a.loadouts['Level 60 dungeon'],undefined);const kit=a.loadouts[preset.name];assert.ok(Object.keys(kit).length>=16);const clean=sanitizeEquipment(kit,preset.className,catalog);assert.equal(Object.keys(clean).length,Object.keys(kit).length);
  for(const row of preset.items){const i=kit[row.slot];assert.equal(i.id,row.id);assert.ok(!(row.sources??[]).some(s=>[16597,16871,2159,2717,2677,3456,3428,3429,1977,16074,16236].includes(s.drop?.zoneId)),i.name+' has a raid drop');assert.ok(canEquip(i,row.slot,preset.className));if(i.enchantId)assert.ok(catalog.enchants.some(e=>e.id===i.enchantId&&canEnchant(e,i,preset.className)));}
 }
});
