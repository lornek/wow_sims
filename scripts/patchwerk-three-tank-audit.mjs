import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import druid from '../public/healing/druid.mjs';
import {buffs} from '../public/healing/profile.mjs';
import {companionBuild,raidSettings,raidRoster,createRaidPull,chooseHeal} from '../public/healing/raid.mjs';
import {encounters,encounterTuning} from '../public/healing/party-combat.mjs';
export function audit(seed=17){
 const a={...druid,loadouts:{'Level 60 dungeon':druid.loadouts['Level 60 dungeon']}},enabled=new Set(buffs.map(([k])=>k)),build=companionBuild(a,60,enabled),party=raidRoster(raidSettings({healers:Array.from({length:3},()=>({className:'druid',focus:'tanks'}))}),{name:'Player',role:'Healer',className:'druid',max:build.profile.health});
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},p=createRaidPull(build.profile,build.spells,{...encounterTuning(encounters.patchwerk,3,20),id:'patchwerk',party,mitigation:true,windfuryTotem:true},rng,()=>{},()=>{},()=>{},{druid:a},60,enabled),initialSeed=seed;p.state.raidActors[0].focus='tanks';p.start();
 for(let i=0;i<10000&&p.state.phase==='active';i++){if(i%2===0){const actor=p.state.raidActors[0],c=chooseHeal(actor,p.state.party,p.incomingHealing());if(c)actor.pull.cast(c.key,c.index);}p.step(.1);}
 const b=p.state.party[2];return{seed:initialSeed,result:p.state.phase,seconds:p.state.time,survivors:p.state.party.filter(u=>u.hp).length,hatefulTargets:p.state.hatefulTargets,bear:{maxHealth:b.max,armor:b.armor,defenses:b.defenses,damage:b.damage,total:Object.values(b.damage).reduce((n,m)=>n+m.total,0),dps:Object.values(b.damage).reduce((n,m)=>n+m.total,0)/p.state.time}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const results=Array.from({length:24},(_,i)=>audit(17+i*7919));writeFileSync('docs/patchwerk-three-tank-replays.json',JSON.stringify({gear:'Level 60 dungeon, four AI Druids',difficulty:'Legendary 20',preHotfix:false,results},null,2)+'\n');console.log('wins',results.filter(r=>r.result==='won').length,'mean Bear DPS',results.reduce((n,r)=>n+r.bear.dps,0)/24);}
