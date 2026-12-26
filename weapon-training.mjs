// Identification only. Equipment, range, contact and learned proficiency
// remain with their existing owners. No grade or power is a weapon skill.
import {functionalProperties} from './item-functions.mjs';

export const newPhysicalSkills=Object.freeze({
 unarmed:'dexterity',polearms:'dexterity',axes:'strength',
 'blunt-weapons':'strength','short-blades':'dexterity','close-weapons':'dexterity'
});

const fallback='close-weapons';
const families=[
 ['swordsmanship',['sword','longsword','shortsword','greatsword','broadsword','sabre','saber','rapier','scimitar','cutlass','falchion','katana']],
 ['polearms',['polearm','spear','pike','lance','halberd','glaive','poleaxe','poleax','trident','staff','quarterstaff','staves','naginata']],
 ['axes',['axe','ax','battleaxe','greataxe','handaxe','hatchet']],
 ['blunt-weapons',['blunt','club','cudgel','hammer','warhammer','maul','mace','flail','baton','truncheon']],
 ['short-blades',['shortblade','dagger','dirk','knife','knives','stiletto','tanto']],
 [null,['ranged','archery','projectile','bow','longbow','shortbow','greatbow','crossbow','handbow','bowgun','arbalest','arrow','sling','slingshot','blowgun','javelin','thrown','throwing','shuriken','ballista','gun','pistol','rifle','musket','firearm']]
];
const words=new Map(),markers=new Map([['weapon-non-contact',null],['weapon-close-weapons',fallback]]);
for(const [skill,nouns] of families){
 if(skill)markers.set('weapon-'+skill,skill);
 for(const word of nouns){
  markers.set('weapon-'+word,skill);
  // A blunt sword is still a sword.
  if(word==='blunt')continue;
  words.set(word,skill);
  if(!word.endsWith('s'))words.set(word+'s',skill);
 }
}
markers.set('weapon-short-blade','short-blades');
function common(skills){
 if(skills.has(null))return null;
 return skills.size===1?skills.values().next().value:fallback;
}
function named(name){
 // Whole words only, including across hyphens and other punctuation.
 // An opaque name, an unusually long inscription or "blade" alone is
 // insufficient to choose a specialised skill.
 if(typeof name!=='string'||name.length>256)return fallback;
 const tokens=name.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)??[];
 const skills=new Set();
 for(let i=0;i<tokens.length;i++){
  const word=tokens[i],pair=word+(tokens[i+1]??'');
  if(pair==='poleaxe'||pair==='poleax'||pair==='shortblade'){
   skills.add(words.get(pair));i++;
  }else if(words.has(word))skills.add(words.get(word));
 }
 return common(skills);
}
function single(items,id){
 const item=items[id];
 if(item?.kind!=='weapon'||Object.hasOwn(item,'fusedFrom'))return null;
 // Reuse finished functional properties on ordinary and crafted goods.
 // Only explicit positive family markers count, never the magnitude,
 // material inputs, recipe identifier or a technique's activation name.
 const skills=new Set();
 for(const [property,value] of Object.entries(functionalProperties(item,id))){
  if(markers.has(property)&&Number.isSafeInteger(value)&&value>0)skills.add(markers.get(property));
 }
 return skills.size?common(skills):named(item.name);
}
export function weaponSkill(s,itemID){
 const items=s?.goods?.items;
 if(!items||typeof itemID!=='string'||!Object.hasOwn(items,itemID)||items[itemID]?.kind!=='weapon')return null;
 const item=items[itemID];
 if(!Object.hasOwn(item,'fusedFrom'))return single(items,itemID);
 // Fusion accepts individual sources only. Its freely chosen display
 // name cannot erase a ranged component or reclassify a mixed fitting.
 const parts=item.fusedFrom;
 if(!Array.isArray(parts)||parts.length<2||new Set(parts).size!==parts.length)return null;
 const skills=new Set();
 for(const id of parts){
  if(typeof id!=='string'||!Object.hasOwn(items,id))return null;
  const skill=single(items,id);
  if(!skill)return null;
  skills.add(skill);
 }
 return common(skills);
}
