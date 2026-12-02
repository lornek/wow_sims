// Forever stamina hotfix, observed Dec 1 2026. Pets keep their existing scaling.
export const hotfixPreferenceKey='wow-forever-sims.hotfix-comparison.v1';
export function staminaHealth(stamina,{preHotfix=false}={}){
 const points=Math.max(0,stamina??0);
 return Math.min(points,20)+Math.max(0,points-20)*(preHotfix?10:15);
}
export function characterHealth(baseHealth,stamina,flatHealth=0,multiplier=1,rules={}){
 return Math.round((baseHealth+staminaHealth(stamina,rules)+flatHealth)*multiplier);
}
export function preHotfixFromSearch(search,fallback=false){
 const value=new URLSearchParams(search).get('preHotfix');
 return value==='1'?true:value==='0'?false:fallback===true;
}
export const encounterDamageMultiplier=({preHotfix=false}={})=>preHotfix?1:1.1;
