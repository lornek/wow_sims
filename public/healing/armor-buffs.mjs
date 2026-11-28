export function applyArmorBuff(unit,{key,name,bonus,time,owner,report}){
 if(!(bonus>0))return;
 const id=key+':'+owner,metrics=report[id]??={name,owner,targets:{}};
 const target=metrics.targets[unit.name]??={uptime:0,effectiveUptime:0,armorPrevented:0,healthDamagePrevented:0,procs:0};target.procs++;
 (unit.armorBuffs??={})[id]={key,name,bonus,expires:time+15,applied:time,metrics:target};
 unit[key]={expires:time+15,bonus};
}
export function strongestArmorBuff(unit,time){return Object.values(unit.armorBuffs??{}).filter(b=>b.expires>time).sort((a,b)=>b.bonus-a.bonus||b.applied-a.applied)[0];}
export function advanceArmorUptime(party,from,to){
 for(const unit of party){if(!unit.hp)continue;const buffs=Object.values(unit.armorBuffs??{}).filter(b=>b.expires>from);const cuts=[from,...new Set(buffs.map(b=>b.expires).filter(t=>t>from&&t<to)),to].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const start=cuts[i-1],dt=cuts[i]-start,active=buffs.filter(b=>b.expires>start);for(const b of active)b.metrics.uptime+=dt;const best=strongestArmorBuff(unit,start);if(best)best.metrics.effectiveUptime+=dt;}
 }
}
export function creditArmorReduction(buff,unbuffed,buffed,hp,absorbs=0){if(!buff)return;buff.metrics.armorPrevented+=Math.max(0,unbuffed-buffed);buff.metrics.healthDamagePrevented+=Math.max(0,Math.min(hp,Math.max(0,unbuffed-absorbs))-Math.min(hp,Math.max(0,buffed-absorbs)));}
