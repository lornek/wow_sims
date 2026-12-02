// Four-AI-healer, matched-seed hotfix comparison. No changes to gameplay policies are persisted.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {buffs} from '../public/healing/profile.mjs';
import {companionBuild,raidSettings,raidRoster,createRaidPull,chooseHeal,averageItemLevel} from '../public/healing/raid.mjs';
import {encounters,encounterTuning} from '../public/healing/party-combat.mjs';
import {resolveMelee} from '../public/healing/defenses.mjs';
import {strongestArmorBuff} from '../public/healing/armor-buffs.mjs';
const adapters={};for(const cls of ['druid','shaman','paladin','priest']){const a=(await import('../public/healing/'+cls+'.mjs')).default;adapters[cls]={...a,loadouts:{'Level 60 dungeon':a.loadouts['Level 60 dungeon']}};}
const classFor=spec=>['holy','discipline'].includes(spec)?'priest':spec;
const healer=(spec,focus='raid')=>({spec,className:classFor(spec),focus});
export const compositions={
 balanced_holy:[healer('paladin','tanks'),healer('shaman'),healer('druid'),healer('holy')],
 balanced_disc:[healer('paladin','tanks'),healer('shaman'),healer('druid'),healer('discipline')],
 paladin_priests:[healer('paladin','tanks'),healer('shaman'),healer('holy'),healer('discipline')],
 no_shaman:[healer('paladin','tanks'),healer('druid'),healer('holy'),healer('discipline')],
 no_paladin:[healer('discipline','tanks'),healer('shaman'),healer('druid'),healer('holy')],
 paladin_heavy:[healer('paladin','tanks'),healer('paladin'),healer('shaman'),healer('discipline')],
 hot_heavy:[healer('paladin','tanks'),healer('druid'),healer('druid'),healer('holy')],
 shaman_heavy:[healer('paladin','tanks'),healer('shaman'),healer('shaman'),healer('holy')],
 priest_heavy:[healer('discipline','tanks'),healer('holy'),healer('holy'),healer('shaman')]
};
const utility=new Set(['potion','darkRune','innervate','focus','pi','waterShield','spring','tide','swiftness','favor','poison','oath','vigil']);
const enabled=new Set(buffs.map(([key])=>key));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const direct=m=>{const a=m?.events?.d_hits,b=m?.events?.d_crits;return{count:(a?.count??0)+(b?.count??0),effective:(a?.effective??0)+(b?.effective??0),overheal:(a?.overheal??0)+(b?.overheal??0)}};
const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]??0),0);
const round=n=>Math.round(n*1000)/1000;
export function instrumentHealers(actors,main){
 const tracks=actors.map(actor=>({actor,pending:null,stats:{healingActions:0,instantActions:0,emergencyActions:0,startMissingPctSum:0,castDurationSum:0,hardcastStarts:0,eligibleStarts:0,landed:0,wastedLandings:0,racedWaste:0,cancelOpportunities:0,cancels:0,aborted:0,aliveSeconds:0,freeSeconds:0,lowManaSeconds:0,firstLowMana:null,minManaPct:100,externalHealing:0}}));
 for(const track of tracks){const {actor}=track,s=actor.pull.state,originalCast=actor.pull.cast,originalStep=actor.pull.step;
  actor.pull.cast=(key,index)=>{const previous=s.lastAbility?.id;const target=s.party[index];const missing=target?target.max-target.hp:0,hpPct=target?target.hp/target.max:1;const others=tracks.filter(t=>t!==track&&t.pending).map(t=>[t,t.pending.target.hp]);originalCast(key,index);for(const [other,hp]of others)if(other.pending)other.pending.external+=Math.max(0,other.pending.target.hp-hp);if(s.lastAbility?.id===previous)return;
   const spell=actor.spells[key];if(utility.has(key)||!((spell.low??0)>0||spell.shield||spell.hot))return;
   const m=track.stats;m.healingActions++;m.startMissingPctSum+=1-hpPct;if(hpPct<.4)m.emergencyActions++;
   if(s.cast){m.hardcastStarts++;m.castDurationSum+=s.cast.duration;}else m.instantActions++;
   if(s.cast&&!s.cast.channel&&!spell.party&&!(spell.chain>1)&&!spell.selfCopy&&(!spell.period||spell.hot)&&(spell.low??0)>0){
    const expected=((spell.low+spell.high)/2+(spell.coefficient??0)*actor.pull.healingPower())*(spell.multiplier??1)*(1+.5*((actor.profile.crit??0)+(spell.bonusCrit??0)));
    track.pending={cast:s.cast,key,target:s.cast.unit,startDeficit:missing,external:0,expected,opportunity:false};m.eligibleStarts++;
   }
  };
  actor.pull.step=dt=>{const others=tracks.filter(t=>t!==track&&t.pending).map(t=>[t,t.pending.target.hp]);const pending=track.pending,prior=pending?direct(s.meters[pending.key]):null;
   originalStep(dt);
   for(const [other,hp]of others)if(other.pending)other.pending.external+=Math.max(0,other.pending.target.hp-hp);
   if(pending&&s.cast!==pending.cast){const landed=direct(s.meters[pending.key]);const count=landed.count-prior.count,effective=landed.effective-prior.effective,overheal=landed.overheal-prior.overheal;
    if(count>0){const m=track.stats;m.landed++;m.externalHealing+=pending.external;if(overheal>=.5*(effective+overheal)){m.wastedLandings++;if(pending.external>=Math.max(50,.25*pending.startDeficit))m.racedWaste++;}}
    else track.stats.aborted++;
    track.pending=null;
   }
  };
 }
 return{tracks,monitor(cancel){for(const track of tracks){const p=track.pending,s=track.actor.pull.state;if(!p||!p.target.hp||s.cast!==p.cast||p.cast.end-s.time<.35||p.target.hp/p.target.max<.6)continue;
   const deficit=p.target.max-p.target.hp;if(deficit>.15*p.expected)continue;
   if(!p.opportunity){p.opportunity=true;track.stats.cancelOpportunities++;}
   const targetIndex=main.state.party.indexOf(p.target),horizon=Math.min(.8,p.cast.end-s.time);
   const imminent=(targetIndex===0&&main.state.nextSwing-main.state.time<=horizon)||(main.state.encounterId==='patchwerk'&&targetIndex===1&&main.state.nextSpecial-main.state.time<=horizon);
   if(cancel&&!imminent&&track.actor.pull.cancelCast()){track.stats.cancels++;track.pending=null;}
  }},sample(dt){for(const t of tracks){const s=t.actor.pull.state,m=t.stats;if(!t.actor.unit.hp)continue;m.aliveSeconds+=dt;const manaPct=100*s.mana/t.actor.profile.mana;m.minManaPct=Math.min(m.minManaPct,manaPct);if(manaPct<10){m.lowManaSeconds+=dt;m.firstLowMana??=s.time;}if(!s.cast&&s.gcd<=s.time)m.freeSeconds+=dt;}}};
}
export function runScenario({boss='rend',composition='balanced_holy',preHotfix=false,seed=17,rotation=0,variant='standard',observe=true}){
 const rules={preHotfix},original=compositions[composition],team=original.map((_,i)=>original[(i+rotation)%4]),primary=team[0],build=companionBuild(adapters[primary.className],60,enabled,primary.spec,rules);
 const groups=Array.from({length:20},(_,i)=>Math.floor(i/5));if(variant==='spread')for(const [a,b]of [[16,2],[17,5],[18,10]])[groups[a],groups[b]]=[groups[b],groups[a]];
 const settings=raidSettings({size:20,groups,healers:team.slice(1)}),party=raidRoster(settings,{name:'Player',className:primary.className,spec:primary.spec,role:'Healer',max:build.profile.health});
 const encounter={...encounterTuning(encounters[boss],3,20,rules),id:boss,party,mitigation:true,windfuryTotem:true,startWaterShield:true,hazard:adapters[primary.className].hazard??'poison'};
 const p=createRaidPull(build.profile,build.spells,encounter,rng(seed),()=>{},()=>{},()=>{},adapters,60,enabled),actors=p.state.raidActors;
 actors[0].focus=primary.focus;const audit=observe?instrumentHealers(actors,p):null;let firstDeath=null,firstTankDeath=null,memberSeconds=0,dangerSeconds=0,tankSeconds=0,tankDangerSeconds=0,hatefulSamples=0,hatefulUnsafe=0;const startingHealth=p.state.party.map(u=>({name:u.name,role:u.role,max:u.max}));
 p.start();
 for(let i=0;i<Math.ceil(encounter.limit*10)+2&&p.state.phase==='active';i++){
  if(i%2===0){audit?.monitor(variant==='cancel');const choice=chooseHeal(actors[0],p.state.party,p.incomingHealing());if(choice)actors[0].pull.cast(choice.key,choice.index);}
  audit?.sample(.1);
  for(const u of p.state.party)if(u.hp){memberSeconds+=.1;if(u.hp/u.max<.4)dangerSeconds+=.1;if(u.role==='Tank'){tankSeconds+=.1;if(u.hp/u.max<.4)tankDangerSeconds+=.1;}}
  if(boss==='patchwerk'&&p.state.time+.1>=p.state.nextSpecial){const tank=p.state.party[1];if(tank.hp){hatefulSamples++;const hit=resolveMelee(tank,encounter.strike,()=>.99,{armorBonus:strongestArmorBuff(tank,p.state.time)?.bonus??0,damageMultiplier:encounter.enemyDamageMultiplier}).amount;const shield=['shield','aegis','enchantAbsorb'].reduce((n,key)=>n+(tank[key]?.expires>p.state.time?tank[key].amount??0:0),0);if(tank.hp+shield<hit)hatefulUnsafe++;}}
  p.step(.1);
  if(firstDeath===null&&p.state.party.some(u=>!u.hp))firstDeath=p.state.time;
  if(firstTankDeath===null&&p.state.party.some(u=>u.role==='Tank'&&!u.hp))firstTankDeath=p.state.time;
 }
 const healers=actors.map((actor,index)=>{const s=actor.pull.state,metrics=audit?.tracks[index].stats??{},meters=Object.entries(s.meters);const directEffective=meters.reduce((n,[,m])=>n+direct(m).effective,0),directOverheal=meters.reduce((n,[,m])=>n+direct(m).overheal,0),periodicEffective=meters.reduce((n,[,m])=>n+(m.events?.p_hits?.effective??0)+(m.events?.p_crits?.effective??0),0),periodicOverheal=meters.reduce((n,[,m])=>n+(m.events?.p_hits?.overheal??0)+(m.events?.p_crits?.overheal??0),0);
  return{spec:actor.unit.spec,focus:actor.focus,playerSlot:index===0,health:actor.unit.max,manaMax:actor.profile.mana,manaRemaining:round(s.mana),manaSpent:round(s.manaSpent),healing:round(s.healing),overheal:round(s.overheal),directEffective:round(directEffective),directOverheal:round(directOverheal),periodicEffective:round(periodicEffective),periodicOverheal:round(periodicOverheal),...Object.fromEntries(Object.entries(metrics).map(([key,value])=>[key,typeof value==='number'?round(value):value])),spells:Object.fromEntries(meters.filter(([,m])=>m.casts||m.effective||m.overheal).map(([key,m])=>[key,{casts:m.casts??0,effective:round(m.effective),overheal:round(m.overheal)}]))};
 });
 return{boss,composition,patch:preHotfix?'before':'after',variant,seed,rotation,result:p.state.phase,seconds:round(p.state.time),survivors:p.state.party.filter(u=>u.hp).length,bossLeftPct:round(100*p.state.boss/p.state.bossMax),firstDeath:firstDeath===null?null:round(firstDeath),firstTankDeath:firstTankDeath===null?null:round(firstTankDeath),memberSeconds:round(memberSeconds),dangerSeconds:round(dangerSeconds),tankSeconds:round(tankSeconds),tankDangerSeconds:round(tankDangerSeconds),hatefulSamples,hatefulUnsafe,startingHealth,healing:sum(healers,'healing'),overheal:sum(healers,'overheal'),healers};
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)){
 const seeds=Number(process.argv.find(a=>a.startsWith('--seeds='))?.split('=')[1]??24),quick=process.argv.includes('--quick'),out=process.argv.find(a=>a.startsWith('--out='))?.slice(6),scenarios=[];
 for(const composition of quick?['balanced_holy']:Object.keys(compositions))for(const boss of quick?['rend']:Object.keys(encounters))for(const preHotfix of [true,false])scenarios.push({composition,boss,preHotfix,variant:'standard'});
 if(!quick)for(const composition of ['balanced_holy','balanced_disc'])for(const boss of Object.keys(encounters))for(const preHotfix of [true,false])for(const variant of ['cancel','spread'])scenarios.push({composition,boss,preHotfix,variant});
 const results=[],start=Date.now();let done=0;
 for(const scenario of scenarios){for(let i=0;i<seeds;i++)results.push(runScenario({...scenario,seed:17+i*7919,rotation:i%4}));console.error(JSON.stringify({done:++done,total:scenarios.length,seconds:Math.round((Date.now()-start)/1000),...scenario}));}
 const data={commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),seeds,runs:results.length,elapsedSeconds:(Date.now()-start)/1000,gear:Object.fromEntries(Object.entries(adapters).map(([cls,a])=>[cls,{name:'Level 60 dungeon',averageItemLevel:averageItemLevel(a.loadouts['Level 60 dungeon'])}])),compositions,results};
 if(out){writeFileSync(out,JSON.stringify(data));console.log(out);}else console.log(JSON.stringify(data));
}
