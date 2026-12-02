import {tankGearData} from './tank-gear-data.mjs';
import {tankDefenses} from './defenses.mjs';
// These gear-derived inputs replace the unrelated generic damage profiles.
// Existing practice avoidance tables are retained; this is not a full talent/APL port.
export function equippedTankCombat(unit,buffs,combatStats){
 const kit=tankGearData.profiles[unit.combatantKey??unit.name];if(!kit)return {combatStats};
 const g=kit.stats,warrior=kit.className==='warrior',mark=buffs.has('mark')?16:0,kings=buffs.has('kings')?1.1:1;
 const strength=Math.floor(((warrior?125:105)+(g[0]??0)+mark)*kings),agility=Math.floor(((warrior?75:65)+(g[1]??0)+mark)*kings),weapon=kit.items.find(i=>i.slot==='main_hand');
 const blockValue=(g[24]??0)+strength*.05;
 const stats={...combatStats,ap:160+2*strength+(g[14]??0),power:(g[5]??0)+(g[9]??0),crit:(warrior?0:.007)+agility*(warrior?.0005:.000506)+(g[18]??0)/1400,hit:Math.min(.99,.94+(g[17]??0)/1000),weapon:((weapon.weaponMin??0)+(weapon.weaponMax??0))/2,weaponMin:weapon.weaponMin,weaponMax:weapon.weaponMax,speed:weapon.weaponSpeed,swingInterval:weapon.weaponSpeed/(1+(g[19]??0)/1000),blockValue,expertise:(g[21]??0)/1000};
 if(!warrior){const intellect=Math.floor((70+(g[3]??0)+mark+(buffs.has('intellect')?31:0))*kings);stats.max=1512+15*intellect-280+(buffs.has('flask')?2000:0);}
 return {combatStats:stats,defenses:{...tankDefenses[kit.className],armor:unit.armor,blockValue}};
}
