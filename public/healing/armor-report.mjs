import {defenseFor} from './defenses.mjs';
const panels=new WeakMap();
export function armorReportSummary(state){
 const actors=state.raidActors??[{pull:{state}}],rows=[],healers=new Map();
 let armorPrevented=0,healthDamagePrevented=0;
 for(const actor of actors)for(const effect of Object.values(actor.pull.state.armorMitigation??{}))for(const [target,metrics]of Object.entries(effect.targets)){
  rows.push({owner:effect.owner,name:effect.name,target,metrics});
  armorPrevented+=metrics.armorPrevented;healthDamagePrevented+=metrics.healthDamagePrevented;
  const key=effect.owner+'\0'+effect.name,entry=healers.get(key)??{owner:effect.owner,name:effect.name,armorPrevented:0,healthDamagePrevented:0};
  entry.armorPrevented+=metrics.armorPrevented;entry.healthDamagePrevented+=metrics.healthDamagePrevented;healers.set(key,entry);
 }
 return {rows,healers:[...healers.values()].sort((a,b)=>b.healthDamagePrevented-a.healthDamagePrevented),armorPrevented,healthDamagePrevented};
}
export function renderArmorReport(root,state){
 let panel=panels.get(root);
 if(panel&&!root.contains(panel))panel=null;
 if(!panel){
  panel=document.createElement('details');panel.className='armor-report';
  panel.append(document.createElement('summary'));
  const text=document.createElement('p');text.textContent='Compares each physical hit with and without the active armor buff, using the same avoidance and block result. Effective damage prevented accounts for absorbs and overkill. Magic damage is excluded. Inspiration and Ancestral Healing share one armor bonus; only the strongest active buff receives credit. Uptime uses total fight duration.';panel.append(text);
  const totals=document.createElement('div');totals.className='armor-report-totals';panel.append(totals);
  const wrap=document.createElement('div');wrap.className='armor-report-scroll';panel.append(wrap);root.querySelector('.healing-score').append(panel);panels.set(root,panel);
 }
 const {rows,healers,armorPrevented,healthDamagePrevented}=armorReportSummary(state),duration=state.endedAt??state.time;
 panel.hidden=!rows.length;
 const key=JSON.stringify([Math.floor(duration*2),state.phase,rows.map(r=>[r.owner,r.name,r.target,r.metrics.procs,Math.round(r.metrics.armorPrevented),Math.round(r.metrics.healthDamagePrevented)])]);
 if(panel.dataset.signature===key)return;panel.dataset.signature=key;
 const whole=n=>Math.round(n).toLocaleString();
 panel.querySelector('summary').textContent='Armor mitigation · '+whole(healthDamagePrevented)+' effective damage prevented';
 const totals=panel.querySelector('.armor-report-totals');totals.replaceChildren();
 for(const row of healers){const line=document.createElement('p');line.textContent=row.owner+' · '+row.name+': '+whole(row.healthDamagePrevented)+' effective damage prevented ('+whole(row.armorPrevented)+' before absorbs / overkill)';totals.append(line);}
 const total=document.createElement('p');total.textContent='Total: '+whole(healthDamagePrevented)+' effective damage prevented · '+whole(armorPrevented)+' before absorbs / overkill';totals.append(total);
 const table=document.createElement('table'),head=document.createElement('tr');
 for(const label of ['Healer','Buff','Target','Base armor','Procs','Uptime','Active','Before absorbs / overkill','Effective damage prevented']){const th=document.createElement('th');th.textContent=label;head.append(th);}table.append(head);
 for(const {owner,name,target,metrics:m}of rows){
  const unit=state.party.find(u=>u.name===target),tr=document.createElement('tr'),time=n=>n.toFixed(1)+'s ('+(100*n/Math.max(.001,duration)).toFixed(1)+'%)';
  for(const value of [owner,name,target,unit?whole(defenseFor(unit).armor):'—',m.procs,time(m.uptime),time(m.effectiveUptime),whole(m.armorPrevented),whole(m.healthDamagePrevented)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}table.append(tr);
 }
 panel.querySelector('.armor-report-scroll').replaceChildren(table);
}
