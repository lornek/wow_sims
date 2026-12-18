import test from 'node:test';import assert from 'node:assert/strict';
import {applyArmorBuff,strongestArmorBuff,advanceArmorUptime,creditArmorReduction} from '../public/healing/armor-buffs.mjs';
import {resolveMelee,armorTaken,defenseFor} from '../public/healing/defenses.mjs';
import {createPull} from '../public/healing/engine.mjs';
import {combatantVitals} from '../public/healing/raid-vitals.mjs';
import {companionBuild} from '../public/healing/raid.mjs';import shaman from '../public/healing/shaman.mjs';
test('equipment armor is used by tank attacks and includes equipment plus Agility',()=>{
 const warrior=combatantVitals('Cairne'),paladin=combatantVitals('protectionPaladin');assert.equal(warrior.armor,6510);assert.equal(paladin.armor,6882);
 assert.equal(defenseFor({...paladin,role:'Tank',spec:'protectionPaladin'}).armor,6882);
 assert.ok(resolveMelee({role:'Tank',armor:9000},1000,()=>.99).amount<resolveMelee({role:'Tank',armor:5000},1000,()=>.99).amount);
 assert.equal(companionBuild(shaman,75).profile.ancestralHealing,.25);
});
test('different healer armor procs retain ownership, do not stack, and split overlap uptime',()=>{
 const unit={name:'Tank',hp:100},report={};
 applyArmorBuff(unit,{key:'inspiration',name:'Inspiration',bonus:.25,time:0,owner:'Priest',report});
 applyArmorBuff(unit,{key:'ancestralHealing',name:'Ancestral Healing',bonus:.16,time:5,owner:'Shaman',report});
 advanceArmorUptime([unit],5,20);
 assert.equal(report['inspiration:Priest'].targets.Tank.uptime,10);
 assert.equal(report['ancestralHealing:Shaman'].targets.Tank.uptime,15);
 assert.equal(report['ancestralHealing:Shaman'].targets.Tank.effectiveUptime,5);
 assert.equal(strongestArmorBuff(unit,6).bonus,.25);assert.equal(strongestArmorBuff(unit,16).bonus,.16);
});
test('armor prevention does not claim absorbed damage or overkill as HP saved',()=>{
 const metrics={armorPrevented:0,healthDamagePrevented:0},buff={metrics};
 creditArmorReduction(buff,1000,800,3000,1100);assert.equal(metrics.armorPrevented,200);assert.equal(metrics.healthDamagePrevented,0);
 creditArmorReduction(buff,1000,800,500,0);assert.equal(metrics.healthDamagePrevented,0);
 creditArmorReduction(buff,1000,800,3000,900);assert.equal(metrics.healthDamagePrevented,100);
});
function pull(physical=true){
 const party=[{name:'Tank',role:'Tank',armor:6000,max:100000},{name:'Healer',max:100000}];
 return createPull({mana:10000,power:0,crit:1,inspiration:.25,armor:800,regen:0,mp5:0},{heal:{key:'heal',name:'Heal',cast:0,cost:0,low:10,high:10,multiplier:1,coefficient:0}},{party,id:physical?'rend':'sapphiron',mitigation:true,health:1e9,limit:100,swing:0,firstFlurry:physical?2:Infinity,flurry:1000,frost:1000},()=>.99);
}
test('Inspiration applies its stored strength to physical encounter damage and excludes Frost Aura',()=>{
 for(const physical of [true,false]){const p=pull(physical);p.start();p.cast('heal',0);p.step(2.1);const unit=p.state.party[0];const metrics=Object.values(p.state.armorMitigation)[0].targets.Tank;
 if(physical){assert.ok(metrics.armorPrevented>0);assert.ok(metrics.healthDamagePrevented>0);assert.ok(Math.abs(100000-unit.hp-1000*armorTaken(7500))<1e-6);}
 else {assert.equal(metrics.armorPrevented,0);assert.equal(unit.hp,99000);}
 }
});
test('crit proc uptime stops at expiration and dead targets accrue none',()=>{
 const unit={name:'Tank',hp:100},report={};applyArmorBuff(unit,{key:'inspiration',name:'Inspiration',bonus:.25,time:0,owner:'Priest',report});advanceArmorUptime([unit],0,30);assert.equal(report['inspiration:Priest'].targets.Tank.uptime,15);unit.hp=0;advanceArmorUptime([unit],0,10);assert.equal(report['inspiration:Priest'].targets.Tank.uptime,15);
});

test('Shaman default restores all 51 points including Ancestral Healing, Purification and Riptide',async()=>{
 globalThis.window??={addEventListener(){}};
 const {restoreBuild,totalPoints}=await import('../public/healing/talent-tree.mjs');
 const build=restoreBuild(shaman.defaultTalents,shaman.trees);
 assert.equal(Object.values(shaman.defaultTalents).reduce((a,b)=>a+b,0),51);
 assert.equal(totalPoints(build,shaman.trees.flatMap(t=>t.nodes)),51);
 assert.equal(build['Ancestral Healing'],3);assert.equal(build['Natural Grace']??0,0);assert.equal(build.Purification,5);assert.equal(build.Riptide,1);
});
test('report totals attribute mitigation to the contributing healer and exclude overlap duplicates',async()=>{
 const {armorReportSummary}=await import('../public/healing/armor-report.mjs');
 const state={armorMitigation:{a:{owner:'You',name:'Ancestral Healing',targets:{Tank:{armorPrevented:200,healthDamagePrevented:100},Mage:{armorPrevented:30,healthDamagePrevented:30}}}}};
 const raid={raidActors:[{pull:{state}},{pull:{state:{armorMitigation:{b:{owner:'Priest',name:'Inspiration',targets:{Tank:{armorPrevented:70,healthDamagePrevented:50}}}}}}}]};
 const result=armorReportSummary(raid);assert.equal(result.armorPrevented,300);assert.equal(result.healthDamagePrevented,180);assert.equal(result.healers.length,2);assert.equal(result.healers[0].healthDamagePrevented,130);
});
test('Ancestral Healing credits the exact physical hit difference for 25% armor',()=>{
 const p=createPull({mana:10000,power:0,crit:1,ancestralHealing:.25,regen:0,mp5:0},{heal:{key:'heal',name:'Heal',cast:0,cost:0,low:10,high:10,multiplier:1,coefficient:0}},{party:[{name:'Tank',role:'Tank',armor:6000,max:100000},{name:'Healer',max:100000}],id:'rend',mitigation:true,health:1e9,limit:100,swing:1000,firstFlurry:Infinity},()=>.99);
 p.start();p.cast('heal',0);p.step(2.1);
 const m=Object.values(p.state.armorMitigation)[0].targets.Tank;
 const hit=resolveMelee(p.state.party[0],1000,()=>.99,{armorBonus:.25});
 assert.ok(Math.abs(m.armorPrevented-(hit.unbuffedAmount-hit.amount))<1e-8);assert.equal(m.healthDamagePrevented,m.armorPrevented);
 assert.equal(p.state.healing,0);assert.deepEqual(Object.keys(p.state.meters),['heal']);
});

test('prior Shaman default migrates without replacing custom saved builds',async()=>{
 const {migrateShamanTalents}=await import('../public/healing/shaman.mjs');
 const legacy={...shaman.defaultTalents,'Natural Grace':3};
 for(const old of [legacy,{...legacy,Purification:3,Riptide:0}])assert.deepEqual(migrateShamanTalents(old),shaman.defaultTalents);
 const custom={...shaman.defaultTalents,'Ancestral Healing':0,'Natural Grace':3};assert.equal(migrateShamanTalents(custom),custom);
});

test('armor receives prevention credit when it lets block remove the entire hit',()=>{
 const p=createPull({mana:10000,power:0,crit:1,ancestralHealing:.25,regen:0,mp5:0},{heal:{key:'heal',name:'Heal',cast:0,cost:0,low:10,high:10,multiplier:1,coefficient:0}},{party:[{name:'Tank',role:'Tank',armor:6000,max:100000},{name:'Healer',max:100000}],id:'rend',mitigation:true,health:1e9,limit:100,swing:80,firstFlurry:Infinity},()=>.3);
 p.start();p.cast('heal',0);p.step(2.1);const m=Object.values(p.state.armorMitigation)[0].targets.Tank;
 const hit=resolveMelee(p.state.party[0],80,()=>.3,{armorBonus:.25});assert.equal(hit.amount,0);assert.ok(hit.unbuffedAmount>0);assert.equal(m.armorPrevented,hit.unbuffedAmount);assert.equal(m.healthDamagePrevented,hit.unbuffedAmount);
});
