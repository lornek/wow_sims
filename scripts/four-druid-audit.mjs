// Isolated policy experiments: source injection only changes the in-memory audit module.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import druid from '../public/healing/druid.mjs';
import {buffs} from '../public/healing/profile.mjs';
import {encounters,encounterTuning} from '../public/healing/party-combat.mjs';
const raidURL=new URL('../public/healing/raid.mjs',import.meta.url);
let source=readFileSync(raidURL,'utf8');
const needle='const choice=chooseHeal(a,party,totals());';
if(!source.includes(needle))throw Error('Audit policy injection point changed');
source=source.replace(needle,'const choice=(a.auditPolicy??chooseHeal)(a,party,totals());').replace(/from '(\.\/[^']+)'/g,(_,p)=>`from '${new URL(p,raidURL).href}'`);
const {companionBuild,raidSettings,raidRoster,createRaidPull,chooseHeal}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const adapter={...druid,loadouts:{'Level 60 dungeon':druid.loadouts['Level 60 dungeon']}},adapters={druid:adapter},enabled=new Set(buffs.map(([key])=>key));
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function assignedPolicy(actor,party,incoming){
 const s=actor.pull.state,sp=actor.spells,t=s.time;
 if(!actor.unit.hp||s.cast||s.gcd>t)return null;
 const can=k=>sp[k]&&(s.cooldowns[k]??0)<=t&&(s.mana>=sp[k].cost||sp[k].omenEligible&&s.clearcastingUntil>t);
 const cast=(key,u=actor.unit)=>can(key)?{key,index:party.indexOf(u)}:null;
 if(s.mana<actor.profile.mana*.3)for(const k of ['innervate','potion',...(actor.unit.hp>1000?['darkRune']:[])]){const c=cast(k);if(c)return c;}
 const hot=(key,u)=>s.effects.find(e=>e.key===key&&e.target===u&&e.left>0&&e.expires>t);
 const tanks=party.filter(u=>u.hp&&u.role==='Tank'),own=tanks.find(u=>party.indexOf(u)===actor.assignment)??tanks[0];
 const expected=k=>{const x=sp[k];return ((x.low+x.high)/2+(x.coefficient??0)*actor.pull.healingPower())*(x.multiplier??1);};
 const swiftAmount=u=>{const e=s.effects.filter(e=>e.target===u&&e.swiftmendable&&e.left>0).sort((a,b)=>a.expires-b.expires)[0];return e?e.amount*e.ticks:0;};
 const raid=party.filter(u=>u.hp),need=u=>Math.max(0,u.max-u.hp-(incoming[party.indexOf(u)]??0));
 const ordered=[...raid].sort((a,b)=>(need(b)/b.max+(b===own?.3:0))-(need(a)/a.max+(a===own?.3:0)));
 if(can('swiftmend')){const recipient=ordered.find(u=>swiftAmount(u)>0&&need(u)>swiftAmount(u)*actor.swiftFit);if(recipient)return cast('swiftmend',recipient);}
 if(own&&own.hp/own.max<.35&&can('swiftness')&&s.swiftness<=t&&can('touch'))return cast('swiftness');
 if(own&&s.swiftness>t&&can('touch'))return cast('touch',own);
 const targets=actor.mode==='both_tanks'? [own,...tanks.filter(u=>u!==own)].filter(Boolean):own?[own]:[];
 // Regrowth before Rejuvenation establishes an immediate heal and a strong Swiftmend source.
 for(const u of targets)if(!hot('regrowth',u)&&can('regrowth'))return cast('regrowth',u);
 for(const u of targets)if(!hot('rejuvenation',u)&&can('rejuvenation'))return cast('rejuvenation',u);
 // Spread-group strategies use one Druid per party; Wild Growth is self-group only.
 const group=raid.filter(u=>u.group===actor.unit.group),missing=group.reduce((n,u)=>n+need(u),0);
 if(can('tranquility')&&group.length>=3&&group.filter(u=>u.hp/u.max<.5).length>=3&&missing>expected('tranquility')*group.length*2)return cast('tranquility');
 if(can('growth')&&group.filter(u=>need(u)>300).length>=3&&missing>expected('growth')*7*group.length*.55)return cast('growth');
 const u=ordered[0];if(!u)return null;
 if(need(u)>expected('regrowth')*.7&&!hot('regrowth',u))return cast('regrowth',u);
 if(need(u)>expected('rejuvenation')*5*.45&&!hot('rejuvenation',u))return cast('rejuvenation',u);
 if(need(u)>expected('touch')*.8)return cast('touch',u);
 // Emergencies may need a direct heal even with a Regrowth HoT already present.
 if(u.hp/u.max<.35&&need(u)>expected('regrowth')*.8)return cast('regrowth',u);
 return null;
}
export function run({boss,variant='standard',seed=17,preHotfix=false,swiftFit=.65}){
 const rules={preHotfix},build=companionBuild(adapter,60,enabled,'druid',rules),groups=Array.from({length:20},(_,i)=>Math.floor(i/5));
 if(variant==='spread')for(const [a,b]of [[16,2],[17,5],[18,10]])[groups[a],groups[b]]=[groups[b],groups[a]];
 const settings=raidSettings({size:20,groups,healers:Array.from({length:3},()=>({className:'druid',spec:'druid',focus:'tanks'}))});
 const party=raidRoster(settings,{name:'Player',className:'druid',spec:'druid',role:'Healer',max:build.profile.health});
 const encounter={...encounterTuning(encounters[boss],3,20,rules),id:boss,party,mitigation:true,windfuryTotem:true,hazard:'poison'};
 const p=createRaidPull(build.profile,build.spells,encounter,random(seed),()=>{},()=>{},()=>{},adapters,60,enabled),actors=p.state.raidActors;
 actors.forEach((a,i)=>{a.focus='tanks';a.assignment=i%2;a.mode=variant==='both_tanks'?'both_tanks':'assigned';a.swiftFit=swiftFit;if(variant!=='standard')a.auditPolicy=assignedPolicy;});
 let firstTankDeath=null,firstDeath=null,samples=0,coverage=0,fullCoverage=0;
 p.start();
 for(let i=0;i<Math.ceil(encounter.limit*10)+2&&p.state.phase==='active';i++){
  if(i%2===0){const c=(actors[0].auditPolicy??chooseHeal)(actors[0],p.state.party,p.incomingHealing());if(c)actors[0].pull.cast(c.key,c.index);}
  for(const tank of p.state.party.filter(u=>u.role==='Tank'&&u.hp)){samples++;let n=0;for(const a of actors)for(const key of ['regrowth','rejuvenation'])if(a.pull.state.effects.some(e=>e.key===key&&e.target===tank&&e.left>0&&e.expires>a.pull.state.time))n++;coverage+=n;if(n===8)fullCoverage++;}
  p.step(.1);if(firstDeath===null&&p.state.party.some(u=>!u.hp))firstDeath=p.state.time;if(firstTankDeath===null&&p.state.party.some(u=>u.role==='Tank'&&!u.hp))firstTankDeath=p.state.time;
 }
 return{boss,variant,seed,preHotfix,swiftFit,result:p.state.phase,time:p.state.time,bossLeft:100*p.state.boss/p.state.bossMax,survivors:p.state.party.filter(u=>u.hp).length,firstDeath,firstTankDeath,hotCoverage:coverage/Math.max(1,samples*8),eightHotUptime:fullCoverage/Math.max(1,samples),healers:actors.map(a=>({mana:a.pull.state.mana,manaMax:a.profile.mana,healing:a.pull.state.healing,overheal:a.pull.state.overheal,spells:Object.fromEntries(Object.entries(a.pull.state.meters).map(([k,m])=>[k,{casts:m.casts,effective:m.effective,overheal:m.overheal}]))}))};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const n=Number(process.argv.find(x=>x.startsWith('--seeds='))?.split('=')[1]??24),results=[];
 for(const boss of ['patchwerk','sapphiron'])for(const preHotfix of [true,false])for(const variant of ['standard','both_tanks','assigned','spread']){for(let i=0;i<n;i++)results.push(run({boss,preHotfix,variant,seed:17+i*7919}));console.error(boss,preHotfix,variant,'done');}
 writeFileSync('/tmp/four-druid-results.json',JSON.stringify({commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),gear:'Level 60 dungeon',seeds:n,results}));
}
