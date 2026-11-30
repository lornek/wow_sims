import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWarriorProfile,rankAbilities} from '../public/healing/warrior-model.mjs';

const weapon={weaponMin:100,weaponMax:200,speed:3.6,weaponType:9,twoHand:true,stats:{}};
const kit={'Main hand':weapon};
const options={armor:0,miss:0,dodge:0,parry:0,spellMiss:0,critSuppression:0,bleedSeconds:21,executeRage:0,lostRage:0,stance:'battle',includeLostRage:false,incremental:false,sweepingRage:6};
const profile=(talents={})=>({...buildWarriorProfile(kit,{},new Set(),talents),attackPower:1000,crit:.25,spellCrit:.25});
const row=(key,talents={},config={})=>rankAbilities(profile(talents),{...options,...config}).find(row=>row.key===key);
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test('25% crit, Impale and Deep Wounds contribute separately',()=>{
 const result=row('Bloodthirst',{'Bloodthirst':1,'Impale':2,'Deep Wounds':3});
 close(result.direct,(48+.45*1000)*1.3);
 close(result.deepWounds,.25*150*.6);
 close(result.rage,30);
});
test('Rend AP scaling, crit and improved Rend bypass armor without triggering Deep Wounds',()=>{
 const result=row('Rend',{'Improved Rend':3,'Impale':2,'Deep Wounds':3},{armor:10000});
 close(result.bleed,7*(21+.02*1000)*1.35*1.3);close(result.deepWounds,0);
});
test('Thunder Clap uses spell crit and Impale for all four target counts',()=>{
 const results=rankAbilities(profile({'Impale':2,'Improved Thunder Clap':3,'Focused Rage':3}),options).filter(row=>row.key==='ThunderClap');
 assert.deepEqual(results.map(r=>r.targets).sort(),[1,2,3,4]);
 for(const result of results){close(result.direct,(103+70)*1.15*result.targets);close(result.rage,11);close(result.deepWounds,0);}
});
test('Whirlwind bonus applies to closest target only',()=>{
 const results=rankAbilities(profile({'Improved Whirlwind':2}),options).filter(row=>row.key==='Whirlwind');
 for(const result of results)close(result.direct,(150+1000/14*3.3)*1.25*(result.targets+.3));
});
test('Shield Slam adds twice block value and requires a shield',()=>{
 const p={...profile({'Shield Slam':1}),shield:true,blockValue:100};
 const result=rankAbilities(p,options).find(row=>row.key==='ShieldSlam');close(result.direct,855*1.25);assert.equal(result.requirement,'');
 assert.match(row('ShieldSlam',{'Shield Slam':1}).requirement,/shield/);
});
test('queued comparisons subtract one ordinary swing and count lost rage',()=>{
 const total=row('Cleave');const added=row('Cleave',{}, {incremental:true,includeLostRage:true,lostRage:5});
 close(total.total-added.damage,added.baseline);close(added.rage,25);
});
test('miss refunds and Execute spending use separate rules',()=>{
 close(row('HeroicStrike',{}, {miss:10}).rage,15*(1-.8*.1));
 close(row('Cleave',{}, {miss:10}).rage,20*(1-.8*.1));
 const execute=row('Execute',{'Improved Execute':2},{miss:10,executeRage:20});close(execute.rage,10+.9*20);close(execute.direct,.9*(600+15*20)*1.25);
});
test('Unbridled Wrath is restricted to qualifying queued attacks',()=>{
 close(row('Cleave',{'Unbridled Wrath':5}).rageReturn,1.2);close(row('MortalStrike',{'Mortal Strike':1,'Unbridled Wrath':5}).rageReturn,0);
});
test('armor caps at 75 percent and free attacks remain finite',()=>{
 const result=row('Bloodthirst',{'Bloodthirst':1},{armor:1e9});close(result.direct,(48+450)*1.25*.25);
 const free=row('VictoryRush');assert.equal(free.dpr,null);assert.ok(Number.isFinite(free.damage));
});

test('offhand Whirlwind includes dual wield damage and its own Deep Wounds',()=>{
 const off={...weapon,twoHand:false,speed:2.6,weaponMin:50,weaponMax:100};
 const p={...profile({'Dual Wield Specialization':5,'Deep Wounds':3}),off:{min:50,max:100,speed:2.6,type:9,twoHand:false},offMultiplier:.625};
 const result=rankAbilities(p,options).find(row=>row.key==='Whirlwind'&&row.targets===1);
 close(result.direct,((150+1000/14*3.3)+(75+1000/14*2.4)*.625)*1.25);
 close(result.deepWounds,.25*(150+75)*.6);
});
test('active damage talents change direct damage while Deep Wounds remains weapon-only',()=>{
 const points={'Mortal Strike':1,'Enrage':5,'Death Wish':1,'Deep Wounds':3};
 const normal=row('MortalStrike',points);const active=row('MortalStrike',points,{enrage:true,deathWish:true});
 close(active.direct,normal.direct*1.1*1.2);close(active.deepWounds,normal.deepWounds);
});
test('saved Warrior gear accepts an offhand weapon and rejects main-hand-only offhands',async()=>{
 const {canEquip}=await import('../public/healing/equipment.mjs');
 assert.equal(canEquip({type:13,weaponType:9,handType:2},'Off hand','warrior'),true);
 assert.equal(canEquip({type:13,weaponType:9,handType:1},'Off hand','warrior'),false);
 assert.equal(canEquip({type:1,armorType:4,classAllowlist:[1]},'Head','warrior'),true);
 assert.equal(canEquip({type:1,armorType:4,classAllowlist:[2]},'Head','warrior'),false);
});

test('Forever Warrior base crit, hit rating and Dragonslayer AP match pinned tables',()=>{
 const base=buildWarriorProfile(kit,{},new Set(),{});
 close(base.crit,76/20/100);close(base.spellCrit,0);
 const buffed=buildWarriorProfile(kit,{},new Set(['dragonslayer']),{});
 close(buffed.attackPower-base.attackPower,140);close(buffed.crit-base.crit,.05);close(buffed.spellCrit-base.spellCrit,.10);
});
