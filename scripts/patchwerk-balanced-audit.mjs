import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {buffs} from '../public/healing/profile.mjs';
import {companionBuild,raidSettings,raidRoster,createRaidPull,chooseHeal} from '../public/healing/raid.mjs';
import {encounters,encounterTuning} from '../public/healing/party-combat.mjs';
import {compositions,instrumentHealers} from './healer-experience-audit.mjs';
const adapters={};for(const cls of ['druid','shaman','paladin','priest']){const a=(await import('../public/healing/'+cls+'.mjs')).default;adapters[cls]={...a,loadouts:{'Level 60 dungeon':a.loadouts['Level 60 dungeon']}};}
const enabled=new Set(buffs.map(([key])=>key));
export function run({composition='balanced_holy',seed=17,rotation=0,grouped=false,allTankFocus=false}={}){
 const original=compositions[composition],team=original.map((_,i)=>({...original[(i+rotation)%4],...(allTankFocus?{focus:'tanks'}:{})})),primary=team[0],build=companionBuild(adapters[primary.className],60,enabled,primary.spec),groups=Array.from({length:20},(_,i)=>Math.floor(i/5));
 if(grouped){const indices=team.map((h,i)=>({h,index:i===0?19:19-i}));const chosen=[...indices].sort((a,b)=>(a.h.className==='shaman'?0:a.h.className==='druid'?1:2)-(b.h.className==='shaman'?0:b.h.className==='druid'?1:2)).slice(0,2);chosen.forEach(({index},i)=>{[groups[index],groups[3+i]]=[groups[3+i],groups[index]];});}
 const settings=raidSettings({size:20,groups,healers:team.slice(1)}),party=raidRoster(settings,{name:'Player',className:primary.className,spec:primary.spec,role:'Healer',max:build.profile.health});
 let rngSeed=seed;const random=()=>{rngSeed=(Math.imul(rngSeed,1664525)+1013904223)>>>0;return rngSeed/4294967296;};
 const encounter={...encounterTuning(encounters.patchwerk,3,20),id:'patchwerk',party,mitigation:true,windfuryTotem:true,startWaterShield:true,hazard:'poison'},p=createRaidPull(build.profile,build.spells,encounter,random,()=>{},()=>{},()=>{},adapters,60,enabled),actors=p.state.raidActors;actors[0].focus=primary.focus;
 const audit=instrumentHealers(actors,p);let firstDeath=null,firstTankDeath=null,tankSeconds=0,tankDangerSeconds=0;const tankSamples={};p.start();
 for(let i=0;i<Math.ceil(encounter.limit*10)+2&&p.state.phase==='active';i++){
  if(i%2===0){const c=chooseHeal(actors[0],p.state.party,p.incomingHealing());if(c)actors[0].pull.cast(c.key,c.index);}
  audit.sample(.1);
  for(const u of p.state.party.filter(u=>u.role==='Tank'&&u.hp)){tankSeconds+=.1;const m=tankSamples[u.name]??={aliveSeconds:0,dangerSeconds:0,minHpPct:100};m.aliveSeconds+=.1;m.minHpPct=Math.min(m.minHpPct,100*u.hp/u.max);if(u.hp/u.max<.4){tankDangerSeconds+=.1;m.dangerSeconds+=.1;}}
  p.step(.1);if(firstDeath===null&&p.state.party.some(u=>!u.hp))firstDeath=p.state.time;if(firstTankDeath===null&&p.state.party.some(u=>u.role==='Tank'&&!u.hp))firstTankDeath=p.state.time;
 }
 return{composition,seed,rotation,grouped,allTankFocus,result:p.state.phase,seconds:p.state.time,survivors:p.state.party.filter(u=>u.hp).length,bossLeftPct:100*p.state.boss/p.state.bossMax,firstDeath,firstTankDeath,tankSeconds,tankDangerSeconds,tankSamples,hatefulTargets:p.state.hatefulTargets,tanks:p.state.party.filter(u=>u.role==='Tank').map(u=>({name:u.name,hp:u.hp,max:u.max,armor:u.armor,defenseEvents:u.defenseEvents})),healers:actors.map((a,i)=>({className:a.unit.className,spec:a.unit.spec,focus:a.focus,group:a.unit.group,playerSlot:i===0,manaRemaining:a.pull.state.mana,manaMax:a.profile.mana,manaSpent:a.pull.state.manaSpent,healing:a.pull.state.healing,overheal:a.pull.state.overheal,...audit.tracks[i].stats,spells:Object.fromEntries(Object.entries(a.pull.state.meters).filter(([,m])=>m.casts||m.effective||m.overheal).map(([key,m])=>[key,{casts:m.casts,effective:m.effective,overheal:m.overheal}]))}))};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const results=[];for(const composition of ['balanced_holy','balanced_disc','paladin_priests','no_shaman','no_paladin'])for(const mode of ['default','tank_group','all_tanks']){for(let i=0;i<(mode==='default'?48:24);i++)results.push(run({composition,grouped:mode==='tank_group',allTankFocus:mode==='all_tanks',rotation:i%4,seed:17+i*7919}));console.error(composition,mode,'complete');}
 writeFileSync('/tmp/patchwerk-balanced-results.json',JSON.stringify({commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),gear:'All healers: exact Level 60 dungeon',hotfix:true,difficulty:'Legendary 20',runs:results.length,results}));
}
