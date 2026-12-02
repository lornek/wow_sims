import test from 'node:test';import assert from 'node:assert/strict';
import {bearProfile,patchwerkRaidParty,hatefulStrikeTarget} from '../public/healing/bear.mjs';
import {bearData} from '../public/healing/bear-data.mjs';
import {defenseFor,resolveMelee} from '../public/healing/defenses.mjs';
import {createPull} from '../public/healing/engine.mjs';
import {companionBuild,raidRoster,raidSettings,createRaidPull} from '../public/healing/raid.mjs';
import druid from '../public/healing/druid.mjs';
import {encounters,encounterTuning} from '../public/healing/party-combat.mjs';
const buffs=new Set(['mark','fortitude','kings']);
test('Hateful chooses highest current HP living melee, excluding MT and ranged; shields do not count',()=>{
 const units=[{name:'MT',role:'Tank',hp:20000,melee:true},{name:'Paladin',hp:5000,max:12000,melee:true},{name:'Bear',hp:6000,max:11000,melee:true},{name:'Mage',hp:25000,melee:false}];
 assert.equal(hatefulStrikeTarget(units),units[2]);units[2].hp=4000;units[2].shield={amount:9000};assert.equal(hatefulStrikeTarget(units),units[1]);
 units[1].hp=0;assert.equal(hatefulStrikeTarget(units),units[2]);units[2].hp=0;assert.equal(hatefulStrikeTarget(units),null);
 units.push({name:'Rogue',hp:3500,melee:true});assert.equal(hatefulStrikeTarget(units).name,'Rogue');
});
test('Bear profile derives stats, form HP and talent stamina with hotfix; cannot parry or block',()=>{
 assert.equal(bearData.items.length,16);assert.equal(bearData.stats[2],275);
 const p=bearProfile(buffs),old=bearProfile(buffs,{preHotfix:true});assert.equal(p.stamina,571);assert.equal(p.armor,7911);
 assert.equal(p.health,11558);assert.equal(old.health,8666);assert.equal(p.defenses.parry,0);assert.equal(p.defenses.block,0);
 assert.equal(defenseFor({role:'Tank',spec:'feralBear',armor:p.armor,defenses:p.defenses}).dodge,p.defenses.dodge);
 const unit={role:'Tank',spec:'feralBear',armor:p.armor,defenses:p.defenses};assert.ok(resolveMelee(unit,1000,()=>.99).amount<resolveMelee({...unit,armor:0},1000,()=>.99).amount);
});
test('Patchwerk roster replaces one DPS, preserves groups and healer slots, and marks melee',()=>{
 const party=raidRoster(raidSettings(),{name:'Player',role:'Healer',className:'druid',max:5000});const result=patchwerkRaidParty(party,buffs);
 assert.equal(result.length,20);assert.equal(result.filter(u=>u.role==='Tank').length,3);assert.equal(result[2].name,'Hamuul');assert.deepEqual(result.map(u=>u.group),party.map(u=>u.group));assert.equal(party[2].name,'Sylvanas');assert.equal(result[3].melee,false);assert.equal(result[5].melee,true);
});
test('raid target selection runs at each strike while five-player off-tank targeting stays unchanged',()=>{
 for(const raid of [false,true]){
  const party=[{name:'MT',role:'Tank',max:10000,melee:true},{name:'OT',max:5000,melee:true},{name:'Bear',max:8000,melee:true},{name:'Mage',max:20000,melee:false},{name:'You',max:5000}];
  const p=createPull({mana:1000,regen:0,mp5:0,crit:0},{},{id:'patchwerk',raid,party,health:1e9,strike:100,swing:0,limit:30},()=>.99);p.start();p.step(3);assert.equal(p.state.lastHatefulTarget,raid?'Bear':'OT');
  if(raid){p.state.party[2].hp=1000;p.step(3);assert.equal(p.state.lastHatefulTarget,'OT');}
 }
});
test('real raid Bear retains combat stats, earns rage, attacks and appears only on Patchwerk',()=>{
 const build=companionBuild(druid,60,buffs),party=raidRoster(raidSettings({healers:[{className:'druid'},{className:'druid'},{className:'druid'}]}),{name:'Player',role:'Healer',className:'druid',max:build.profile.health});
 for(const boss of ['patchwerk','sapphiron']){
  const encounter={...encounterTuning(encounters[boss],0,20),id:boss,party,mitigation:true};const p=createRaidPull(build.profile,build.spells,encounter,()=>.5,()=>{},()=>{},()=>{},{druid},60,buffs);
  p.start();if(boss==='patchwerk'){const b=p.state.party[2];assert.equal(b.max,bearProfile(buffs).health);assert.equal(b.resource.type,'Rage');for(let i=0;i<100;i++)p.step(.1);assert.ok(b.damage['Bear melee']?.total>0);assert.ok(b.damage['Lacerate']||b.damage['Primal Bite']);}else assert.equal(p.state.party[2].name,'Sylvanas');
 }
});

test('Hateful excludes the replacement main-tank swing target after the original MT dies',()=>{const party=[{role:'Tank',hp:0,melee:true},{role:'Tank',hp:9000,melee:true},{role:'Tank',hp:8000,melee:true}];assert.equal(hatefulStrikeTarget(party),party[2]);});
