const labels={strength:'Strength',agility:'Agility',stamina:'Stamina',intellect:'Intellect',spirit:'Spirit',power:'Healing',spellDamage:'Spell Damage',mp5:'Mana per 5 sec',crit:'Critical Strike',haste:'Haste',armor:'Armor',health:'Health',mana:'Mana',arcaneResistance:'Arcane Resistance',fireResistance:'Fire Resistance',frostResistance:'Frost Resistance',natureResistance:'Nature Resistance',shadowResistance:'Shadow Resistance'};
const number=value=>Number(value.toFixed(2)).toLocaleString();
const bonus=(key,value)=>(labels[key]??key)+' +'+number(value)+(['crit','haste'].includes(key)?'%':'');
export function enchantSummary(enchant){
 const stats={...(enchant?.stats??{})},parts=[];
 if(stats.power&&stats.power===stats.spellDamage){parts.push('Healing and Spell Damage +'+number(stats.power));delete stats.power;delete stats.spellDamage;}
 const resistances=['arcaneResistance','fireResistance','frostResistance','natureResistance','shadowResistance'];
 if(resistances.every(key=>stats[key]>0&&stats[key]===stats.arcaneResistance)){parts.push('All Resistances +'+number(stats.arcaneResistance));for(const key of resistances)delete stats[key];}
 for(const [key,value]of Object.entries(stats))if(value)parts.push(bonus(key,value));
 return parts.join(', ')||enchant?.effect?.description||enchant?.description||enchant?.name||'';
}
export function itemTooltip(item,slot,enchant){
 const lines=[];const add=(text,style)=>{if(text)lines.push({text,style});};
 if(!item)return {title:slot,lines:[{text:'Empty equipment slot',style:'game-tooltip-description'}]};
 if(item.ilvl)add('Item Level '+item.ilvl,'game-tooltip-itemlevel');
 add(slot,'game-tooltip-itemstat');
 for(const [key,value]of Object.entries(item.stats??{})){
  if(!value)continue;
  if(['power','spellDamage','mp5','crit','haste'].includes(key)){
   if(!item.equipEffects?.length)add('Equip: '+bonus(key,value),'game-tooltip-equip');
  }else add(key==='armor'?number(value)+' Armor':'+'+number(value)+(['crit','haste'].includes(key)?'% ':' ')+(labels[key]??key),'game-tooltip-itemstat');
 }
 if(enchant){add(enchantSummary(enchant),'game-tooltip-enchant');const effect=enchant.effect?.description??enchant.description;if(effect&&effect!==enchantSummary(enchant))add(effect,'game-tooltip-enchant');}
 else if(item.enchantId)add('Loading enchant…','game-tooltip-enchant');
 if(item.reqLvl)add('Requires Level '+item.reqLvl,'game-tooltip-itemstat');
 for(const effect of item.equipEffects??[])add(effect,'game-tooltip-equip');
 add(item.source+' · Item '+item.id,'game-tooltip-reference');
 return {title:item.name,quality:item.quality,lines};
}
