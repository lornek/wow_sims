// Forever item 19288: pinned native item proc metadata (3%, 150 Spirit, 15 sec).
export const blueDragon = Object.freeze({id:'blueDragon',name:'Darkmoon Card: Blue Dragon',icon:'inv_misc_ticket_tarot_bluedragon_01',chance:.03,spirit:150,duration:15,description:'3% chance on a successful spellcast to gain 150 Spirit for 15 sec. Refreshes without stacking.'});
export function hasBlueDragon(kit){return Object.values(kit??{}).some(item=>item?.id===19288&&item.source==='Forever');}
export function spiritBuffBreakdown(profile,state,time){
 const raw=profile.unroundedSpirit??profile.spirit??0;
 const baseline=profile.spirit??Math.floor(raw);
 const insight=Object.values(state.enchantAuras??{}).some(a=>a.kind==='spirit'&&a.expires>time);
 const multiplier=insight?2:1;
 const insightSpirit=Math.floor(raw*multiplier)-baseline;
 const cardSpirit=state.blueDragon?.expires>time?Math.floor((raw+blueDragon.spirit*(profile.spiritPerRawPoint??1))*multiplier)-Math.floor(raw*multiplier):0;
 return {insight:insightSpirit,blueDragon:cardSpirit,total:insightSpirit+cardSpirit};
}
