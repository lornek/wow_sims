import test from 'node:test';import assert from 'node:assert/strict';
import {createPull} from '../public/healing/engine.mjs';
import {blueDragon,hasBlueDragon,spiritBuffBreakdown} from '../public/healing/blue-dragon.mjs';
import {reportManaVisual} from '../public/healing/report-style.mjs';
import priest from '../public/healing/priest.mjs';import druid from '../public/healing/druid.mjs';import shaman from '../public/healing/shaman.mjs';import paladin from '../public/healing/paladin.mjs';
import {companionBuild,averageItemLevel} from '../public/healing/raid.mjs';
const card={id:19288,source:'Forever',stats:{}};
const heal={key:'heal',name:'Heal',level:60,cast:0,cost:0,gcd:0,cooldown:0,low:100,high:100,coefficient:1,multiplier:1};
function make({spells={heal},profile={},roll=.02}={}){
 const p=createPull({mana:10000,regen:18.75,spirit:100,power:0,mp5:0,castingRegen:.5,crit:0,blueDragon:true,...profile},spells,{party:Array.from({length:5},(_,i)=>({name:String(i),max:100000,dps:0})),health:1e12,swing:0,limit:1000},()=>roll);
 p.start();p.state.mana=1000;p.state.nextSwing=p.state.nextPoison=Infinity;p.state.party.forEach(u=>u.hp=10000);return p;
}
test('Blue Dragon only comes from the equipped Forever card, and duplicate snapshots do not multiply it',()=>{
 assert.equal(hasBlueDragon({}),false);assert.equal(hasBlueDragon({a:{...card,source:'Season of Discovery'}}),false);assert.equal(hasBlueDragon({a:card,b:card}),true);
 for(const a of [druid,priest,shaman,paladin]){const p=a.buildProfile({'Trinket 1':card},new Set(),0,{});assert.equal(p.blueDragon,true,a.className);assert.equal(a.buildProfile({},new Set(),0,{}).blueDragon,false);}
});
test('chance is 3% per completed cast; refreshing keeps one 150-Spirit buff',()=>{
 assert.equal(blueDragon.chance,.03);assert.equal(blueDragon.duration,15);
 const p=make();p.cast('heal',0);assert.equal(p.currentSpirit(),250);assert.equal(p.state.blueDragon.expires,15);assert.equal(p.state.blueDragonProcs,1);p.step(4);p.cast('heal',0);assert.equal(p.currentSpirit(),250);assert.equal(p.state.blueDragonProcs,2);assert.equal(p.state.blueDragon.expires,19);
 const no=make({roll:.03});no.cast('heal',0);assert.equal(no.state.blueDragonProcs,0);assert.equal(no.currentSpirit(),100);
 const unequipped=make({profile:{blueDragon:false}});unequipped.cast('heal',0);assert.equal(unequipped.state.blueDragonProcs,0);
});
test('HoTs and channels roll once per cast; their ticks never refresh the card',()=>{
 for(const channel of [false,true]){const spell={...heal,key:'hot',period:1,duration:4,coefficient:0,...(channel?{channel:true,immediateTick:true}:{})};const p=make({spells:{hot:spell}});p.cast('hot',0);for(let i=0;i<51;i++)p.step(.1);assert.equal(p.state.blueDragonProcs,1);assert.equal(p.state.blueDragon.expires,15);}
});
test('failed, cancelled casts and consumables cannot proc the card',()=>{
 const p=make({spells:{heal:{...heal,cast:2,cost:100},expensive:{...heal,key:'expensive',cost:50000},potion:{key:'potion',name:'Potion',self:true,offGcd:true,cost:0,cast:0,gcd:0,cooldown:120,manaRange:[100,100]}}});
 p.cast('expensive',0);assert.equal(p.state.blueDragonProcs,0);p.cast('heal',0);p.cancelCast();p.step(3);assert.equal(p.state.blueDragonProcs,0);p.cast('potion',0);assert.equal(p.state.blueDragonProcs,0);
});
test('mana attribution respects the five-second rule, expiration boundaries and the mana cap',()=>{
 const p=make();p.cast('heal',0);p.state.lastSpend=0;p.step(20);
 // Card: 150 * .125 * (5 sec at 50% + 10 sec at full regen).
 assert.equal(p.state.manaSources[blueDragon.name],234.375);assert.equal(p.currentSpirit(),100);assert.equal(p.manaRegenRate(),18.75);
 const reported=Object.values(p.state.manaSources).reduce((a,b)=>a+b,0);assert.ok(Math.abs(reported-(p.state.mana-1000))<1e-8);
 const capped=make();capped.state.mana=9990;capped.cast('heal',0);capped.step(1);assert.equal(capped.state.mana,10000);assert.ok(Math.abs(capped.state.manaGained-10)<1e-8);
});
test('multipliers and Insight compound the Spirit buff with exactly one mana credit',()=>{
 const profile={spirit:200,unroundedSpirit:200.4,spiritPerRawPoint:1.265};const state={blueDragon:{expires:15},enchantAuras:{insight:{kind:'spirit',expires:10}}};
 const b=spiritBuffBreakdown(profile,state,0);assert.equal(200+b.total,Math.floor((200.4+150*1.265)*2));assert.equal(spiritBuffBreakdown(profile,state,10).total,Math.floor(200.4+150*1.265)-200);assert.equal(spiritBuffBreakdown(profile,state,15).total,0);
 const p=make({profile:{enchantEffects:[{id:'8216',name:'Insight',kind:'spirit',chance:1,icd:45,duration:10}]}});p.cast('heal',0);assert.equal(p.currentSpirit(),500);p.step(15);assert.equal(p.state.manaSources['Enchant Weapon - Insight'],125);assert.equal(p.state.manaSources[blueDragon.name],468.75);assert.ok(Math.abs(p.state.manaGained-(p.state.mana-1000))<1e-8);
});
test('Spiritual Guidance and Bloom read the proc Spirit while the triggering heal uses pre-proc power',()=>{
 const p=make({profile:{spiritHealingRatio:.25}});p.cast('heal',0);assert.equal(p.state.meters.heal.effective,100);assert.equal(p.healingPower(),37.5);p.cast('heal',0);assert.equal(p.state.meters.heal.effective,238);
 const hot={...heal,key:'hot',low:0,high:0,coefficient:0,period:1,duration:1,swiftmendable:true};const q=make({spells:{hot},profile:{bloom:100,bloomPerSpirit:1}});q.cast('hot',0);q.step(1);assert.equal(q.state.meters.bloom.effective,250);
});
test('predefined raid companion builds equip the card and report it with its own item icon',()=>{
 const build=companionBuild(druid,averageItemLevel(druid.loadouts['Tier 1 raid']));assert.equal(build.profile.blueDragon,true);assert.equal(reportManaVisual(blueDragon.name)[0],'icons/inv_misc_ticket_tarot_bluedragon_01.jpg');
});

test('Innervate multiplies proc regeneration and expires without double counting mana sources',()=>{
 const p=make();p.cast('heal',0);p.state.innervateUntil=5;p.state.lastSpend=0;p.step(20);
 const expected=150*.125*(5*5+10);assert.equal(p.state.manaSources[blueDragon.name],expected);assert.ok(Math.abs(Object.values(p.state.manaSources).reduce((a,b)=>a+b,0)-(p.state.mana-1000))<1e-8);
});
