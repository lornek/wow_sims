import {classColors} from './class-colors.mjs';
import {bearData} from './bear-data.mjs';
import {characterHealth} from './hotfix-rules.mjs';
// The pinned Bear talent preset has HotW 5, Thick Hide 3, Feral Swiftness 2,
// Sharpened Claws 2, Predatory Strikes 3, Natural Reaction 0 and Ferocity 5.
export function bearProfile(buffs=new Set(),rules={}){
 const g=bearData.stats,mark=buffs.has('mark')?16:0,kings=buffs.has('kings')?1.1:1;
 const stamina=Math.floor((72+(g[2]??0)+mark+(buffs.has('fortitude')?70:0))*kings*1.2);
 const agility=Math.floor((55+(g[1]??0)+mark)*kings),strength=Math.floor((70+(g[0]??0)+mark)*kings);
 const defense=g[22]??0,armor=Math.floor(((g[27]??0)+180+2*defense)*4.6+(g[28]??0)+2*agility);
 const dodge=Math.max(0,.009+agility*.0005+.04+(defense-15)*.0004+(g[25]??0)/1200);
 const health=characterHealth(1483,stamina,1240+(g[29]??0),1.05,rules);
 const ap=-20+2*strength+180+90+(g[14]??0)+(g[16]??0);
 return {stamina,agility,strength,armor,health,defenses:{armor,miss:.05+(defense-15)*.0004,dodge,parry:0,block:0,blockValue:0},
  combatStats:{className:'druid',resource:'Rage',max:100,regen:0,ap,power:0,crit:.009+agility*.0005+.04+.03,hit:Math.min(.99,.94+(g[17]??0)/1000),weapon:bearData.weaponDps*2.5,speed:2.5,melee:true}};
}
export function patchwerkRaidParty(party,buffs=new Set(),rules={}){
 // Preserve roster size, group assignments and healer slots. Replace one ranged DPS.
 return party.map((unit,index)=>{if(index!==2)return {...unit,melee:unit.melee??(unit.role==='Tank'||['warrior','rogue'].includes(unit.className)||['enhancement','retribution'].includes(unit.spec))};
  const p=bearProfile(buffs,rules);return {name:'Hamuul',className:'druid',spec:'feralBear',combatantKey:'feralBear',role:'Tank',group:unit.group,color:classColors.druid,dps:0,melee:true,max:p.health,armor:p.armor,defenses:p.defenses,combatStats:p.combatStats};});
}
export function hatefulStrikeTarget(party){
 // The shared boss swing model attacks the first living roster member.
 const mainTank=party.find(u=>u.hp>0);
 return party.reduce((best,u)=>u!==mainTank&&u.hp>0&&u.melee===true&&(!best||u.hp>best.hp)?u:best,null);
}
// Reduced native-spell Bear priority, not an execution of the upstream APL.
export function advanceBearCombat(state,unit,dt,random,onDamage,armor){
 const r=unit.rotation,s=unit.combatStats,now=state.time,weapon=()=>s.weapon*(.8+.4*random())+s.ap*2.5/14;
 r.nextBearSwing??=2.5;r.lacerateStacks??=0;
 const hit=(name,amount,bleed=false,multiplier=1)=>{
  const m=unit.damage[name]??={attempts:0,hits:0,crits:0,total:0};m.attempts++;
  if(!bleed&&random()>s.hit)return false;
  const crit=random()<s.crit,raw=amount*multiplier*(bleed?1:5500/(5500+armor))*(crit?(name==='Bear melee'?2:2.2):1),n=Math.max(0,Math.min(state.boss,Math.round(raw)));
  m.hits++;m.crits+=Number(crit);m.total+=n;state.boss-=n;
  if(crit&&random()<.5)unit.resource.value=Math.min(100,unit.resource.value+5);
  if(n)onDamage({source:unit.name,sourceIndex:state.party.indexOf(unit),color:unit.color,spell:name,amount:n,crit,time:now});return true;
 };
 if(r.lacerateUntil>now&&r.nextLacerate<=now){hit('Lacerate (bleed)',15*r.lacerateStacks,true,1.2);r.nextLacerate+=3;}
 if(now>=r.nextBearSwing){r.nextBearSwing=now+2.5;const maul=unit.resource.value>=22;if(maul)unit.resource.value-=7;
  if(hit(maul?'Maul':'Bear melee',weapon()+(maul?128:0),false,maul?1.44:1))unit.resource.value=Math.min(100,unit.resource.value+(maul?0:10));}
 if(r.action>now||state.boss<=0)return;
 if((r.cooldowns['Primal Bite']??0)<=now&&unit.resource.value>=15){unit.resource.value-=15;r.cooldowns['Primal Bite']=now+6;r.action=now+1.5;hit('Primal Bite',weapon()+77,false,1.2);return;}
 if(unit.resource.value>=15){unit.resource.value-=15;r.action=now+1.5;const stacks=r.lacerateUntil>now?Math.min(5,r.lacerateStacks+1):1;
  if(hit('Lacerate',weapon()*.10*stacks,false,1.2)){if(!(r.lacerateUntil>now))r.nextLacerate=now+3;r.lacerateStacks=stacks;r.lacerateUntil=now+15;}}
}
