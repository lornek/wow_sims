import {mountTalentTree} from './talent-tree.mjs';
import {mountTabs} from './tabs.mjs';
import {mountGearEditor} from './gear-editor.mjs';
import {setEquipmentImage} from './gear-images.mjs';
import {setGameTooltip} from './game-ui.mjs';
import {warriorTrees} from './warrior-talents.mjs';
import {warriorLoadouts,warriorGearSources} from './warrior-loadouts.mjs';
import {warriorTalentPresets} from './warrior-talent-presets.mjs';
import {buildWarriorProfile, rankAbilities} from './warrior-model.mjs';

const root = document.querySelector('#warrior-sim');
const find = selector => root.querySelector(selector);
const settingsKey = 'wow-forever-sims.warrior.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(settingsKey)) ?? {}; } catch {}
const numeric = input => Number.isFinite(input.valueAsNumber) ? Math.max(Number(input.min) || 0, Math.min(Number(input.max) || 1e6, input.valueAsNumber)) : 0;
const format = value => new Intl.NumberFormat(undefined, {maximumFractionDigits:2}).format(value);
const enabled = new Set(Array.isArray(saved.buffs) ? saved.buffs : []);
const buffList = [
  ['shout','Battle Shout','+139 attack power','ability_warrior_battleshout'],
  ['might','Blessing of Might','+133 attack power','spell_holy_sealofmight'],
  ['earth','Strength of Earth Totem','+53 Strength','spell_nature_strengthofearthtotem02'],
  ['grace','Grace of Air Totem','+89 Agility','spell_nature_invisibilitytotem'],
  ['mark','Mark of the Wild','+16 all attributes','spell_nature_regeneration'],
  ['kings','Blessing of Kings','+10% attributes','spell_magic_magearmor'],
  ['giants','Elixir of Giants','+25 Strength','inv_potion_61'],
  ['mongoose','Elixir of the Mongoose','+25 Agility and +2% crit','inv_potion_54'],
  ['dragonslayer','Rallying Cry of the Dragonslayer','+140 attack power, +5% melee crit and +10% spell crit','inv_misc_head_dragon_01'],
  ['windfury','Windfury Totem','20% chance of an extra attack with +246 AP; assumes ready','spell_nature_windfury']
];
for (const [key,name,description,icon] of buffList) {
  const label = document.createElement('label');
  const input = document.createElement('input'); input.type = 'checkbox'; input.checked = enabled.has(key);
  const image = document.createElement('img'); image.src = '../healing/icons/'+icon+'.jpg'; image.alt = ''; image.width = image.height = 28;
  label.append(input,image,document.createTextNode(name)); setGameTooltip(label,name,[description]);
  input.onchange = () => { if(input.checked) enabled.add(key); else enabled.delete(key); render(); };
  find('[data-war-buffs]').append(label);
}
for (const input of root.querySelectorAll('.warrior-options input,.warrior-options select,.warrior-meter input')) {
  const value = saved.options?.[input.name];
  if (value !== undefined) { if(input.type==='checkbox') input.checked=!!value; else input.value=value; }
  input.addEventListener('input',()=>render());
}
for (const [key,label,step] of [['strength','Strength',1],['agility','Agility',1],['attackPower','Attack power',1],['crit','Crit %',.1],['hit','Hit %',.1],['blockValue','Block value',1],['haste','Haste %',.1],['armorPen','Armor penetration',1]]) {
  const field = document.createElement('label');field.textContent=label;
  const input=document.createElement('input');input.type='number';input.min='0';input.max='100000';input.step=step;input.value=saved.extra?.[key]??0;input.dataset.extra=key;
  input.oninput=()=>render();field.append(input);find('[data-war-extra]').append(field);
}
const gearSelect=find('[data-loadout]');
for(const name of Object.keys(warriorLoadouts)) gearSelect.add(new Option(name,name));
gearSelect.add(new Option('Custom','Custom'));gearSelect.value=warriorLoadouts[saved.loadout]?saved.loadout:'2H · Arms pre-BiS';
find('[data-character-icon]').src='../assets/warrior.jpg';
const groups={left:['Head','Neck','Shoulders','Back','Chest','Wrists'],right:['Hands','Waist','Legs','Feet','Finger 1','Finger 2','Trinket 1','Trinket 2'],weapons:['Main hand','Off hand','Relic']};
const slots={};
for(const [group,names] of Object.entries(groups)) for(const name of names) {
  const image=document.createElement('img');image.alt='';image.width=image.height=36;
  const slotButton=document.createElement('button');slotButton.type='button';slotButton.className='equipment-slot';slotButton.append(image);
  const file={Back:'empty',Chest:'empty',Relic:'relic'}[name]??name.toLowerCase().replace(/ [12]$/,'').replaceAll(' ','');
  slots[name]={image,slotButton,file,tip:document.createElement('span')};find('[data-equipment="'+group+'"]').append(slotButton);
}
let gearEditor;
let talentPresetSelect;
const gearSource=document.createElement('p');gearSource.className='heal-credit';find('.character-sheet').append(gearSource);
const talentTree=mountTalentTree(find('[data-talents]'),saved.talents??{},()=>render(),warriorTrees);
const talentPresetLabel=document.createElement('label');
talentPresetLabel.className='warrior-talent-preset';
talentPresetLabel.append(document.createTextNode('WoWSims talent preset '));
talentPresetSelect=document.createElement('select');
talentPresetSelect.setAttribute('aria-label','WoWSims talent preset');
talentPresetSelect.add(new Option('Custom build',''));
for(const [name,build] of Object.entries(warriorTalentPresets)) {
  const counts=warriorTrees.map(tree=>tree.nodes.reduce((sum,node)=>sum+(build[node.name]??0),0));
  talentPresetSelect.add(new Option(name+' · '+counts.join('/'),name));
}
talentPresetSelect.onchange=()=>{const preset=warriorTalentPresets[talentPresetSelect.value];if(preset)talentTree.load(preset);};
talentPresetLabel.append(talentPresetSelect);find('#panel-talents').prepend(talentPresetLabel);
gearEditor=mountGearEditor({container:find('.character-sheet'),slots,className:'warrior',loadouts:warriorLoadouts,select:gearSelect,onchange:()=>render(),isActive:()=>false});
mountTabs(find('.heal-menu'));
const statFields={};
for(const [heading,stats] of Object.entries({Attributes:{Strength:'strength',Agility:'agility',Stamina:'stamina'},Combat:{'Attack power':'attackPower','Melee crit':'crit','Spell crit':'spellCrit','Hit bonus':'hit','Block value':'blockValue'}})) {
  const h=document.createElement('h3');h.textContent=heading;const dl=document.createElement('dl');
  for(const [label,key] of Object.entries(stats)){const dt=document.createElement('dt');dt.textContent=label;const dd=document.createElement('dd');statFields[key]=dd;dl.append(dt,dd);}
  find('[data-profile]').append(h,dl);
}
find('[data-reset-character]').onclick=()=>{localStorage.removeItem(settingsKey);localStorage.removeItem('wow-forever-sims.gear.warrior.v1');location.reload();};
function render() {
  if(!gearEditor)return;
  const options={};
  for(const input of root.querySelectorAll('[name]')) options[input.name]=input.type==='checkbox'?input.checked:input.type==='number'?numeric(input):input.value;
  const extra=Object.fromEntries([...root.querySelectorAll('[data-extra]')].map(input=>[input.dataset.extra,numeric(input)]));
  const profile=buildWarriorProfile(gearEditor.kit,extra,enabled,talentTree.build);
  const displayCrit=profile.crit+(options.stance==='berserker'?.03:0);
  for(const [key,element] of Object.entries(statFields)) element.textContent=['crit','spellCrit','hit'].includes(key)?format(100*(key==='crit'?displayCrit:profile[key]))+'%':format(profile[key]);
  find('[data-loadout-label]').textContent=gearSelect.value;
  talentPresetSelect.value=Object.keys(warriorTalentPresets).find(name=>warriorTrees.every(tree=>tree.nodes.every(node=>(talentTree.build[node.name]??0)===(warriorTalentPresets[name][node.name]??0))))??'';
  gearSource.replaceChildren();
  if(warriorGearSources[gearSelect.value]) {
    const link=document.createElement('a');link.href=warriorGearSources[gearSelect.value];link.textContent='WoWSims gear selection';
    gearSource.append(link,document.createTextNode(' · Includes the selected enchants. Crusader and shield-spike procs are retained with the set; the rankings use passive stats.'));
  }
  for(const [name,slot] of Object.entries(slots)) {
    const item=gearEditor.baseKit[name];setEquipmentImage(slot.image,item,slot.file);
    slot.slotButton.dataset.quality=item?.quality??'';
    slot.slotButton.setAttribute('aria-label',(name==='Relic'?'Ranged':name)+' · '+(item?.name??'Empty'));
    slot.tooltip?.destroy?.();slot.tooltip=setGameTooltip(slot.slotButton,item?.name??name,[...Object.entries(item?.stats??{}).map(([key,value])=>format(value)+' '+key),...(item?.speed?[item.weaponMin+'–'+item.weaponMax+' weapon damage · '+item.speed+' speed']:[])]);
  }
  const rows=rankAbilities(profile,options);const lead=Math.max(1,...rows.filter(r=>!r.requirement).map(r=>r.dpr??0));
  const meter=find('[data-war-meter]');const open=new Set([...meter.querySelectorAll('details[open]')].map(el=>el.dataset.key));meter.replaceChildren();
  for(const row of rows) {
    const entry=document.createElement('details');entry.className='meter-row';entry.dataset.key=row.key+row.targets;entry.open=open.has(entry.dataset.key);
    entry.style.setProperty('--share',row.requirement?'0%':Math.min(100,100*(row.dpr??0)/lead)+'%');
    const summary=document.createElement('summary');const label=document.createElement('span');const img=document.createElement('img');img.src='../healing/icons/'+row.icon+'.jpg';img.alt='';label.append(img,document.createTextNode(row.name));
    const value=document.createElement('strong');value.textContent=row.requirement|| (row.dpr===null?'Free · '+format(row.damage)+' damage':format(row.dpr)+' damage / rage');summary.append(label,value);
    const breakdown=document.createElement('div');breakdown.className='warrior-breakdown';
    const lines=[['Expected damage',row.damage],['Direct damage',row.direct],['Rend damage',row.bleed],['Deep Wounds',row.deepWounds],['Extra attack damage',row.procs],['Sweeping Strikes',row.sweeping],['Total damage',row.total],['Replaced auto attack',row.baseline],['Base rage cost',row.cost],['Expected rage refund',row.refund],['Unbridled Wrath rage',row.rageReturn],['Reckless Swings rage',row.recklessRage],['Expected net rage',row.rage],['Crit chance',format(row.crit*100)+'%'],['Chance to land',format(row.landed*100)+'%']];
    const dl=document.createElement('dl');for(const [name,value] of lines){const dt=document.createElement('dt');dt.textContent=name;const dd=document.createElement('dd');dd.textContent=typeof value==='number'?format(value):value;dl.append(dt,dd);}breakdown.append(dl);
    for(const text of row.notes){const p=document.createElement('p');p.textContent=text;breakdown.append(p);}entry.append(summary,breakdown);meter.append(entry);
  }
  find('[data-war-summary]').textContent='Level 60 · '+format(profile.attackPower)+' AP · '+format(displayCrit*100)+'% melee crit · '+format(options.armor)+' target armor'+(gearEditor.loading?' · Equipment loading…':'');
  const effects=find('[data-war-talent-effects]');effects.replaceChildren();
  for(const tree of warriorTrees)for(const node of tree.nodes){const rank=talentTree.build[node.name]??0;if(!rank)continue;const p=document.createElement('p');const name=document.createElement('strong');name.textContent=node.name+' '+rank+'/'+node.max+' · ';p.append(name,document.createTextNode(node.description[rank-1]));effects.append(p);}
  if(!effects.childElementCount)effects.textContent='Select talents in the Talents tab.';
  try{localStorage.setItem(settingsKey,JSON.stringify({options,extra,buffs:[...enabled],talents:talentTree.build,loadout:gearSelect.value}));}catch{}
}
render();
