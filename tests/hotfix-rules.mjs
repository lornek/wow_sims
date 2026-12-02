import test from 'node:test';import assert from 'node:assert/strict';
import {staminaHealth,characterHealth,preHotfixFromSearch} from '../public/healing/hotfix-rules.mjs';
import {companionBuild,raidMemberMax,raidSettings,raidRoster,createRaidPull} from '../public/healing/raid.mjs';
import {combatantVitals,raidVitals} from '../public/healing/raid-vitals.mjs';
import {encounterTuning,encounters} from '../public/healing/party-combat.mjs';
import {createPull} from '../public/healing/engine.mjs';
import {buildWarriorProfile} from '../public/healing/warrior-model.mjs';
import {resolveMelee} from '../public/healing/defenses.mjs';
const adapters={};for(const cls of ['druid','shaman','paladin','priest'])adapters[cls]=(await import('../public/healing/'+cls+'.mjs')).default;
test('hotfix changes only Stamina above 20, never base or flat health',()=>{
 for(const stamina of [0,1,19,20])assert.equal(staminaHealth(stamina),staminaHealth(stamina,{preHotfix:true}));
 assert.equal(staminaHealth(21),35);assert.equal(staminaHealth(21,{preHotfix:true}),30);
 assert.equal(characterHealth(1000,100,200),2420);assert.equal(characterHealth(1000,100,200,1,{preHotfix:true}),2020);
 assert.equal(characterHealth(1000,100,200,1.05),2541);
});
test('every healer profile and NPC scales final Stamina consistently in both modes',()=>{
 for(const cls of Object.keys(adapters))for(const spec of cls==='priest'?['holy','discipline']:[cls]){
  const current=companionBuild(adapters[cls],75,new Set(['fortitude','kings']),spec).profile;
  const prior=companionBuild(adapters[cls],75,new Set(['fortitude','kings']),spec,{preHotfix:true}).profile;
  assert.equal(current.health-prior.health,5*(current.stamina-20));assert.equal(current.mana,prior.mana);
 }
 for(const [spec,data]of Object.entries(raidVitals)){
  const unit=combatantVitals(spec),buffs=new Set(['fortitude','mark','kings']);const stamina=Math.floor((data.stamina+86)*1.1);
  for(const preHotfix of [false,true])assert.equal(raidMemberMax(unit,buffs,{preHotfix}),characterHealth(data.baseHealth,stamina,data.gearHealth,data.healthMultiplier??1,{preHotfix}));
 }
});
test('legacy encounter option preserves tuning and boss health; damage bonus is separate',()=>{
 for(const size of [5,10,20])for(let difficulty=0;difficulty<4;difficulty++)for(const boss of Object.values(encounters)){
  const current=encounterTuning(boss,difficulty,size),prior=encounterTuning(boss,difficulty,size,{preHotfix:true});assert.equal(current.enemyDamageMultiplier,1.1);assert.equal(prior.enemyDamageMultiplier,1);
  for(const key of ['health','limit','swing','strike','flurry','poisonTick','frost'])assert.equal(current[key],prior[key]);
 }
});
test('damage bonus applies to physical and magical enemy damage but not Dark Rune',()=>{
 const spell={key:'darkRune',name:'Dark Rune',cast:0,gcd:0,offGcd:true,cost:0,manaRange:[900,900],healthCost:[600,600]};
 function fixture(multiplier,boss='rend'){return createPull({mana:10000,power:0,crit:0,regen:0,mp5:0},{darkRune:spell},{party:[{name:'Tank',role:'Tank',armor:6000,max:10000},{name:'Player',max:10000}],id:boss,health:1e8,limit:100,swing:0,firstFlurry:2,flurry:1000,frost:1000,enemyDamageMultiplier:multiplier},()=>.99);}
 for(const boss of ['rend','sapphiron']){const a=fixture(1,boss),b=fixture(1.1,boss);a.start();b.start();a.step(2.1);b.step(2.1);assert.ok(Math.abs((10000-b.state.party[0].hp)/(10000-a.state.party[0].hp)-1.1)<1e-9);}
 const rune=fixture(1.1);rune.start();rune.cast('darkRune',1);assert.equal(rune.state.party[1].hp,9400);
 const unit={role:'Tank',armor:6000};const a=resolveMelee(unit,1000,()=>.99),b=resolveMelee(unit,1000,()=>.99,{damageMultiplier:1.1});assert.ok(Math.abs(b.amount/a.amount-1.1)<1e-9);
});
test('raid co-healers use the selected patch while staying matched to the player gear',()=>{
 for(const preHotfix of [false,true]){const profile=companionBuild(adapters.priest,75,new Set(),'discipline',{preHotfix}),party=raidRoster(raidSettings(),{name:'Player',className:'priest',role:'Healer',max:profile.profile.health});
  const p=createRaidPull(profile.profile,profile.spells,{...encounterTuning(encounters.rend,0,20,{preHotfix}),id:'rend',party},()=>.5,()=>{},()=>{},()=>{},adapters,75,new Set());
  assert.equal(p.state.party[0].max,raidMemberMax(combatantVitals('Cairne'),new Set(),{preHotfix}));
  for(const actor of p.state.raidActors.slice(1)){const expected=companionBuild(adapters[actor.unit.className],75,new Set(),actor.unit.spec,{preHotfix}).profile.health;assert.equal(actor.unit.max,expected);}
 }
});
test('shared links choose an explicit patch without losing the saved fallback',()=>{
 assert.equal(preHotfixFromSearch('?preHotfix=1'),true);assert.equal(preHotfixFromSearch('?preHotfix=0',true),false);assert.equal(preHotfixFromSearch('',true),true);assert.equal(preHotfixFromSearch('?preHotfix=garbage'),false);
});

test('the standalone Warrior profile uses the same Stamina rule',()=>{const current=buildWarriorProfile({}, {},new Set(),{}),prior=buildWarriorProfile({}, {},new Set(),{},{preHotfix:true});assert.equal(current.health,characterHealth(1689,current.stamina));assert.equal(current.health-prior.health,5*(current.stamina-20));});
