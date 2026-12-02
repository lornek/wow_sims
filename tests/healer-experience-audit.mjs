import test from 'node:test';import assert from 'node:assert/strict';
import {runScenario,instrumentHealers} from '../scripts/healer-experience-audit.mjs';
import {createPull} from '../public/healing/engine.mjs';
for(const preHotfix of [true,false])test(`experience observation preserves actual gameplay (${preHotfix?'before':'after'})`,()=>{
 const observed=runScenario({preHotfix}),plain=runScenario({preHotfix,observe:false});
 for(const key of ['result','seconds','survivors','healing','overheal'])assert.equal(observed[key],plain[key]);
 assert.deepEqual(observed.healers.map(h=>h.spells),plain.healers.map(h=>h.spells));
 assert.equal(observed.healers.length,4);
});
function fixture(channel=false){
 const party=[{name:'Target',hp:600,max:1000},{name:'A',hp:1000,max:1000},{name:'B',hp:1000,max:1000}],profile={mana:1000,power:0,crit:0,regen:0,mp5:0};
 const spell={key:'heal',name:'Heal',low:600,high:600,coefficient:0,multiplier:1,cast:channel?0:2,cost:100,channel,duration:2,period:channel?1:undefined};
 const make=(index,spells)=>({unit:party[index],profile,spells,pull:createPull(profile,spells,{party,sharedParty:party,supportMode:true,healerIndex:index,health:1e8,limit:100},()=>.5)});
 const a=make(1,{heal:spell}),b=make(2,{heal:{...spell,cast:0,channel:false,period:undefined}});a.pull.start();b.pull.start();const audit=instrumentHealers([a,b],a.pull);a.pull.cast('heal',0);b.pull.cast('heal',0);return{audit,a,b};
}
test('cast overlap proxy observes competing instant healing and actual wasted landing',()=>{
 const {audit,a}=fixture();audit.monitor(false);a.pull.step(2);const m=audit.tracks[0].stats;
 assert.equal(m.cancelOpportunities,1);assert.equal(m.landed,1);assert.equal(m.wastedLandings,1);assert.equal(m.racedWaste,1);assert.equal(m.cancels,0);
});
test('experimental cancellation cancels a healed target but does not touch channels',()=>{
 const {audit,a}=fixture();audit.monitor(true);assert.equal(a.pull.state.cast,null);assert.equal(audit.tracks[0].stats.cancels,1);assert.equal(a.pull.state.manaSpent,0);
 const channel=fixture(true);channel.audit.monitor(true);assert.ok(channel.a.pull.state.cast?.channel);assert.equal(channel.audit.tracks[0].stats.cancels,0);
});
