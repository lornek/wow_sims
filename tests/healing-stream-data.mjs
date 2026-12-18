import test from 'node:test';
import assert from 'node:assert/strict';
import shaman from '../public/healing/shaman.mjs';
import {companionBuild} from '../public/healing/raid.mjs';
import {createPull} from '../public/healing/engine.mjs';

test('every Healing Stream summon includes its native healing aura',()=>{
 const rows=shaman.ranks.filter(r=>r.name==='Healing Stream Totem');assert.equal(rows.length,5);
 assert.deepEqual(rows.map(r=>r.effects.find(e=>e.aura==='A_PERIODIC_HEAL')?.base),[5,6,7,9,11]);
 for(const row of rows){const effect=row.effects.find(e=>e.aura==='A_PERIODIC_HEAL');assert.equal(effect.period,2);assert.equal(effect.coefficient,.022);}
});
for(const raid of [false,true])test(`Healing Stream ticks on the caster group and reports healing (${raid?'raid':'5 player'})`,()=>{
 const {profile,spells}=companionBuild(shaman,70);const events=[];
 const party=Array.from({length:raid?10:5},(_,i)=>({name:String(i),max:10000,dps:0,group:raid?Math.floor(i/5):0}));
 const p=createPull({...profile,power:100,crit:0},{stream:spells.stream},{party,healerIndex:party.length-1,raid,health:1e9,swing:0,limit:100},()=>.9,e=>events.push(e));
 p.start();p.state.party.forEach(u=>u.hp=1000);p.cast('stream',0);assert.equal(p.state.effects[0]?.key,'stream');assert.equal(events.length,0);
 for(let i=0;i<21;i++)p.step(.1);
 assert.equal(events.length,5);assert.ok(events.every(e=>e.amount>0&&e.periodic));assert.equal(p.state.meters.stream.hits,5);
 if(raid){assert.ok(p.state.party.slice(0,5).every(u=>u.hp===1000));assert.ok(p.state.party.slice(5).every(u=>u.hp>1000));}
});
