// The action cost belongs to the one offering shelter. Each tradition
// protects differently. A visitor never acquires the giver's ability.
import {otherworldOrigin} from './otherworld-origins.mjs';
import {otherworldAccord} from './otherworld-society.mjs';
const wounded=h=>h.injuries.length>0||h.hp*2<=h.maxHp;
const gifts={
 djinn:['Still Air','Blunt physical blows and weather the crossing.',
  c=>c==='environment'?35:c==='kinetic'?15:0],
 ifrit:['Travelling Hearth','Stand against exposure while the kiln still burns.',
  (c,h,a)=>c==='environment'?40:c==='magical'&&a.mana>=10?20:0],
 angel:['Last Petition','Shield a wounded petitioner more strongly against spiritual harm.',
  (c,h)=>c==='spiritual'?(wounded(h)?40:20):0],
 devil:['Countersign','Turn spells aside while the agreement has at least a minute left.',
  (c,h,a,left)=>c==='magical'&&left>=60?35:0],
 demon:['Borrowed Hide','Catch a blow while the donor is still strong.',
  (c,h,a)=>c==='kinetic'&&!wounded(a.living.health)?30:0],
 ghost:['Empty Ferry','Let a blow pass through while the guest travels unguarded.',
  (c,h,a,left,guard)=>c==='kinetic'&&!guard?35:0],
 undead:['Oathshield','Stand beside a guest against blows and hostile wills.',
  c=>c==='kinetic'||c==='spiritual'?20:0],
 monster:['Borrowed Carapace','Close the shell around a wounded guest.',
  (c,h)=>c==='kinetic'?(wounded(h)?35:15):0],
 elemental:['Mantle of Ash','Keep out magical harm and exposure.',
  c=>c==='environment'||c==='magical'?20:0],
 spirit:['Answering Current','Resist interference with the spirit of a guest.',
  c=>c==='spiritual'?25:0]
};
export function shelterGift(kind){
 const [name,effect]=gifts[kind];
 return {name,effect};
}
export function offeredShelter(s,id,channel){
 if(!s.otherworld)return 0;
 let best=0;
 const b=s.actors[id];
 for(const [who,row] of Object.entries(s.otherworld)){
  const a=s.actors[who],grant=row.shelters?.[id];
  if(!grant||grant.until<=s.time||!otherworldAccord(s,who,id)||a.possession||a.location!==b.location)continue;
  const kind=otherworldOrigin(s,who)?.kind;
  if(kind)best=Math.max(best,gifts[kind][2](channel,b.living.health,a,row.accords[id].until-s.time,
   b.combatGuard?.until>s.time));
 }
 return best;
}
// Legacy creatures retain their authored body. These resistances apply to
// a newly registered manifestation only, never to a mortal or a donor.
const structures={
 djinn:[{kinetic:40},{spiritual:20}],ifrit:[{environment:55},{spiritual:20}],
 angel:[{spiritual:40},{kinetic:15}],devil:[{magical:30},{spiritual:20}],
 demon:[{kinetic:30},{magical:20}],ghost:[{kinetic:70},{spiritual:50}],
 undead:[{environment:50,kinetic:25},{spiritual:40}],monster:[{kinetic:25},{magical:25}],
 elemental:[{environment:60,kinetic:35},{magical:30}],spirit:[{kinetic:50},{spiritual:40}]
};
export function otherworldBody(s,species){
 const p=s.wildSpecies?.[species]?.otherworld;
 if(!p)return;
 const [resistances,vulnerabilities]=structures[p.kind];
 return {existence:p.name,anchor:p.anchor,resistances:{...resistances},vulnerabilities:{...vulnerabilities}};
}
