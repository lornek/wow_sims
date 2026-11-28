"""Extend the pinned NPC vitals snapshot with reproducible equipment armor inputs."""
import json,pathlib,argparse,hashlib
p=argparse.ArgumentParser();p.add_argument('--database',required=True);a=p.parse_args()
r=pathlib.Path(__file__).resolve().parents[1];path=r/'public/healing/raid-vitals.json';data=json.loads(path.read_text());raw=pathlib.Path(a.database).read_bytes()
assert hashlib.sha256(raw).hexdigest()==data['databaseSha256'],'Use the pinned vitals database'
by={i['id']:i for i in json.loads(raw)['items']}
# Level-60 base Agility assumptions, separately recorded from item-derived values.
base={'warrior':75,'paladin':65,'hunter':90,'mage':45,'rogue':130,'shaman':55,'priest':40,'druid':65,'warlock':50}
for profile in data['profiles'].values():
 stats=[by[i].get('scalingOptions',{}).get('0',{}).get('stats',{}) for i in profile['items']]
 profile['equipmentArmor']=sum(s.get('27',0)+s.get('28',0) for s in stats)
 profile['baseAgility']=base[profile['className']];profile['gearAgility']=sum(s.get('1',0) for s in stats)
 profile['armor']=profile['equipmentArmor']+2*(profile['baseAgility']+profile['gearAgility'])
path.write_text(json.dumps(data,indent=2)+'\n')
m=r/'public/healing/raid-vitals.mjs';text=m.read_text();start=text.index('export const raidVitals=');end=text.index(';\nexport function',start);text=text[:start]+'export const raidVitals='+json.dumps(data['profiles'],separators=(',',':'))+text[end:];text=text.replace('stamina:p.stamina,','armor:p.armor,equipmentArmor:p.equipmentArmor,baseAgility:p.baseAgility,gearAgility:p.gearAgility,stamina:p.stamina,');m.write_text(text)
