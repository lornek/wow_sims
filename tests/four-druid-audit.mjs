import test from 'node:test';
import assert from 'node:assert/strict';
import {assignedPolicy,run} from '../scripts/four-druid-audit.mjs';
function fixture(){
 const party=[{role:'Tank',hp:7000,max:8000,group:0},{role:'Tank',hp:7000,max:8000,group:0},{role:'Healer',hp:5000,max:5000,group:3}];
 const spell={low:500,high:500,cost:100,multiplier:1,coefficient:0};
 const state={time:10,mana:5000,gcd:0,cooldowns:{},effects:[],swiftness:0};
 return{party,actor:{unit:party[2],assignment:0,mode:'both_tanks',swiftFit:.65,profile:{mana:5000},spells:{regrowth:spell,rejuvenation:spell,swiftmend:spell},pull:{state,healingPower:()=>0}}};
}
test('four-Druid coverage strategy establishes both own tank HoTs before duplicate maintenance',()=>{
 const {party,actor}=fixture();const effect=(key,target)=>({key,target,left:3,expires:20});
 assert.deepEqual(assignedPolicy(actor,party,[0,0,0]),{key:'regrowth',index:0});
 actor.pull.state.effects.push(effect('regrowth',party[0]));
 assert.deepEqual(assignedPolicy(actor,party,[0,0,0]),{key:'regrowth',index:1});
 actor.pull.state.effects.push(effect('regrowth',party[1]));
 assert.deepEqual(assignedPolicy(actor,party,[0,0,0]),{key:'rejuvenation',index:0});
});
test('Swiftmend uses its actual earliest-expiring HoT and subtracts incoming healing',()=>{
 const {party,actor}=fixture();actor.pull.state.effects=[{key:'rejuvenation',target:party[0],left:3,expires:15,swiftmendable:true,amount:200,ticks:5}];
 assert.deepEqual(assignedPolicy(actor,party,[0,0,0]),{key:'swiftmend',index:0});
 assert.notEqual(assignedPolicy(actor,party,[900,0,0])?.key,'swiftmend');
});
test('four-Druid seeded experimental run is repeatable',()=>{
 const config={boss:'patchwerk',variant:'both_tanks',seed:17};assert.deepEqual(run(config),run(config));
});
