import {enchantIconPath} from './enchant-icons.mjs';
import {bundledIconFiles} from './bundled-icon-files.mjs';
// Verified Wowhead Forever item artwork plus curated legacy metadata.
// Repairs missing/question-mark icons in catalog and browser-saved item snapshots.
// See docs/equipment-icon-repairs.json for the current guide metadata sources.
export const equipmentIconOverrides = {
  "252561": "inv_helmet_32",
  "250600": "inv_pants_plate_21",
  "275609": "inv_boots_cloth_05",
  "250601": "inv_chest_plate09",
  "252551": "inv_gauntlets_29",
  "252587": "inv_gauntlets_25",
  "254077": "inv_belt_39c",
  "254095": "inv_gauntlets_11",
  "254131": "inv_bracer_13",
  "254137": "inv_crown_02",
  "266151": "7957679",
  "266152": "7957679",
  "266153": "7957679",
  "278268": "inv_belt_plate_raidpaladinhyjalc60_d_01",
  "278272": "inv_belt_cloth_raidpriesthyjalc60_d_01",
  "278317": "inv_cape_leather_raiddruidhyjalc60_d_01",
  "278434": "inv_bracer_cloth_raidpriesthyjalc60_d_01",
  "278551": "inv_mace_08",
  "278664": "inv_staff_2h_raidbarrowc60_d_01",
  "278667": "inv_wand_1h_raidbarrowc60_d_01",
  "278929": "inv_helm_leather_skybornec60_b_01",
  "279252": "inv_belt_leather_raiddruidhyjalc60_d_01",
  "280013": "inv_chest_chain_07",
  "280027": "inv_chest_plate09",
  "280028": "inv_gauntlets_30",
  "280077": "inv_gauntlets_13",
  "280912": "inv_robe_cloth_raidpriesthyjalc60_d_01",
  "280913": "inv_glove_cloth_raidpriesthyjalc60_d_01",
  "280914": "inv_boot_cloth_raidpriesthyjalc60_d_01",
  "280915": "inv_pant_cloth_raidpriesthyjalc60_d_01",
  "280917": "inv_shoulder_r_cloth_raidpriesthyjalc60_d_01",
  "280918": "inv_helm_cloth_raidpriesthyjalc60_d_01",
  "280931": "inv_glove_plate_raidpaladinhyjalc60_d_01",
  "280932": "inv_boot_plate_raidpaladinhyjalc60_d_01",
  "280933": "inv_pant_plate_raidpaladinhyjalc60_d_01",
  "280934": "inv_chest_plate_raidpaladinhyjalc60_d_01",
  "280935": "inv_shoulder_plate_raidpaladinhyjalc60_d_01",
  "280936": "inv_helm_plate_raidpaladinhyjalc60_d_01",
  "280965": "inv_glove_leather_raiddruidhyjalc60_d_01",
  "280967": "inv_boot_leather_raiddruidhyjalc60_d_01",
  "280971": "inv_pant_leather_raiddruidhyjalc60_d_01",
  "280974": "inv_robe_leather_raiddruidhyjalc60_d_01",
  "280976": "inv_shoulder_leather_raiddruidhyjalc60_d_01",
  "280977": "inv_helm_leather_raiddruidhyjalc60_d_01"
};
export function equipmentIconName(item) {
  const name=(!item?.icon || /questionmark/i.test(item.icon)) ? equipmentIconOverrides[item?.id] : item.icon;
  if(typeof name!=='string')return null;
  const normalized=name.toLowerCase().replace(/\.(jpg|png|webp)$/,'');
  return /^[a-z0-9_]+$/.test(normalized)?normalized:null;
}
const placeholder='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="4" fill="#21180f"/><path d="M14 10h20v9l5 7-8 14H17L9 26l5-7z" fill="#64583e" stroke="#b49a57" stroke-width="2"/></svg>');
export function equipmentImageSources(item,slot='empty') {
  const assigned = enchantIconPath(item);
  if (assigned) return [new URL('./'+assigned,import.meta.url).href];
  const name=equipmentIconName(item),sources=[];
  if(name&&bundledIconFiles[name])sources.push(new URL('./'+bundledIconFiles[name],import.meta.url).href);
  if(name)sources.push('https://wow.zamimg.com/images/wow/icons/medium/'+name+'.jpg');
  const file=/^[a-z]+$/.test(slot)?slot:'empty';
  sources.push(new URL('./slots/'+file+'.jpg',import.meta.url).href,placeholder);
  return [...new Set(sources)];
}
export const gearIcon=item=>equipmentImageSources(item)[0];
const requests=new WeakMap();
export function setEquipmentImage(image,item,slot='empty') {
  const sources=equipmentImageSources(item,slot),signature=sources.join('\n');
  if(requests.get(image)?.signature===signature)return;
  const request={signature};let index=0;
  requests.set(image,request);
  const show=()=>{
    image.dataset.iconFallback=String(sources[index].startsWith('data:')||sources[index].includes('/slots/'));
    image.src=sources[index];
  };
  image.onerror=()=>{
    if(requests.get(image)!==request)return;
    if(index<sources.length-1){index++;show()}
    if(index===sources.length-1)image.onerror=null;
  };
  show();
}
