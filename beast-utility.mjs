// Native utility powers reuse existing action planners and the shared natural
// recovery receipt. No timed ecology, second health owner or status engine.
import {beastScale,beastBranch} from './native-durability.mjs';
import {beastBand} from './beast-ranks.mjs';
import {isPersonified} from './species.mjs';
import {beastified} from './ancestral-gifts.mjs';
import {createHash} from 'node:crypto';
import {supernaturalUtilities} from './supernatural-creatures.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {speciesDefinitionOwner,speciesDefinitionKey,heritageDefinition} from './beast-heritage.mjs';
import {biologicalForm,innateBeastAbility} from './biological-evolution.mjs';
// An attained body can use its own anatomy away from its home. These are
// minimum stages, never an inference that a given species has ascended.
// Each technique still resolves as ordinary guard, displacement or care.
const anatomy={};
for(const [part,guard,renew,hp] of [
 ['heartwood','Heartwood Anchor','Cambium Renewal',32],
 ['carapace','Shell Lock','Knit Carapace',24],
 ['scales','Interlock Scales','Seal Scales',28],
 ['antlers','Antler Catch','Velvet Renewal',20],
 ['torso','Gather Haunches','Mend Sinew',18],
 ['trunk','Bark Brace','Bark Renewal',24]
]){
 anatomy['anchor-'+part]={band:1,name:guard,kind:'guard',part,cost:6,seconds:4,recovery:35,mode:'brace'};
 anatomy['renew-'+part]={band:1,name:renew,kind:'rest',part,cost:8,seconds:20,recovery:80,hp};
}
for(const [part,name,distance] of [
 ['wings','Banking Dive',12],['fins','Undertow Turn',9],['legs','Bounding Retreat',6],
 ['roots','Rootvault',3],['tail','Tail Spring',4]
]){
 anatomy['slip-'+part]={band:1,name,kind:'reposition',part,cost:4,seconds:4,recovery:20,distance};
 anatomy['feint-'+part]={band:2,branch:'pursuit',name:name+' Feint',kind:'guard',part,cost:5,seconds:2,recovery:25,mode:'evade'};
}
for(const [part,name,channel] of [
 ['breath-organ','Furnace Heart','magical'],['fins','Trench Resonance','magical'],
 ['branches','Chorus of the Grove','spiritual'],['antlers','Crown of Thorns','magical'],
 ['wings','Tempest Pinions','magical'],['jaws','Rime Echo','magical'],
 ['eyes','Glassfire Trance','magical'],['scales','Shard Halo','magical'],
 ['claws','Saltwake','magical'],['tail','Venom Surge','kinetic']
]){
 anatomy['surge-'+part]={band:2,name,kind:'manifest',part,channel,cost:12,seconds:5,recovery:5,duration:75,attackBonus:14,resistance:15};
}
const catalog={
 ...supernaturalUtilities,
 'ashglass-hide':{species:'species-ashglass-basilisk',name:'Ashglass Hide',kind:'guard',part:'scales',cost:5,seconds:5,recovery:45,mode:'brace'},
 'manticore-windguard':{species:'species-redspire-manticore',name:'Manticore Windguard',kind:'guard',part:'wings',cost:6,seconds:5,recovery:35,mode:'evade'},
 'heartwood-mending':{species:'species-elderwood-treant',name:'Heartwood Mending',kind:'rest',part:'roots',cost:9,seconds:30,recovery:90,hp:35},
 'abyssal-pressure-shield':{species:'species-tidevault-leviathan',name:'Abyssal Pressure Shield',kind:'guard',part:'scales',cost:10,seconds:5,recovery:60,mode:'brace'},
 'reedveil-renewal':{species:'species-reedhart',name:'Reedveil Renewal',kind:'rest',part:'antlers',cost:5,seconds:20,recovery:60,hp:16},
 'prism-barrier':{species:'species-glasswing',name:'Prism Barrier',kind:'guard',part:'scales',cost:6,seconds:5,recovery:45,mode:'brace'},
 'whitefang-scent':{species:'species-frostmaw',name:'Whitefang Scent',kind:'sense',part:'head',cost:3,seconds:15,recovery:30,fact:'fact-frostmaw-scent-trail'},
 'shell-fortification':{species:'species-tideclaw',name:'Shell Fortification',kind:'guard',part:'carapace',cost:4,seconds:5,recovery:40,mode:'brace'},
 'moonleaf-renewal':{species:'species-thornstag',name:'Moonleaf Renewal',kind:'rest',part:'antlers',cost:7,seconds:25,recovery:75,hp:24},
 'skyward-flight':{species:'species-crownwind-griffin',name:'Skyward Flight',kind:'move',part:'wings',cost:5,seconds:15,recovery:30,from:'crownwind-trail',to:'crownwind-eerie'},
 'windward-descent':{species:'species-crownwind-griffin',name:'Windward Descent',kind:'move',part:'wings',cost:3,seconds:10,recovery:30,from:'crownwind-eerie',to:'crownwind-trail'},
 // Attained morphs and exceptional ancestry use the same recovery clock.
 // Primordial releases are temporary, creature-owned expressions, not
 // permanent morphs. The existing natural ability receipt owns activation.
 'prismatic-radiance':{species:'species-glasswing',form:'prismatic-glasswing',name:'Prismatic Radiance',kind:'manifest',part:'scales',cost:10,seconds:5,recovery:5,duration:90,channel:'magical',attackBonus:12,resistance:20},
 'aurora-radiance':{species:'species-glasswing',form:'aurora-glasswing',name:'Aurora Radiance',kind:'manifest',part:'scales',cost:8,seconds:5,recovery:5,duration:140,channel:'magical',attackBonus:18,resistance:30},
 'astral-sovereignty':{species:'species-glasswing',form:'prismatic-glasswing',heritage:'starblood-glasswing',name:'Astral Sovereignty',kind:'manifest',part:'scales',cost:16,seconds:5,recovery:5,duration:120,channel:'magical',attackBonus:25,resistance:50},
 'astral-aurora':{species:'species-glasswing',form:'aurora-glasswing',heritage:'starblood-glasswing',name:'Astral Aurora',kind:'manifest',part:'scales',cost:13,seconds:5,recovery:5,duration:180,channel:'magical',attackBonus:35,resistance:60},
 'rime-mantle':{species:'species-frostmaw',form:'rimefang',name:'Rime Mantle',kind:'manifest',part:'jaws',cost:9,seconds:5,recovery:5,duration:75,channel:'magical',attackBonus:10,resistance:0,environment:40},
 'winterheart-mantle':{species:'species-frostmaw',form:'winterheart-wolf',name:'Winterheart Mantle',kind:'manifest',part:'jaws',cost:7,seconds:5,recovery:5,duration:120,channel:'magical',attackBonus:16,resistance:0,environment:50},
 'eternal-winter':{species:'species-frostmaw',form:'rimefang',heritage:'winterblood-frostmaw',name:'Eternal Winter',kind:'manifest',part:'jaws',cost:15,seconds:5,recovery:5,duration:110,channel:'magical',attackBonus:20,resistance:0,environment:60},
 'everlasting-winter':{species:'species-frostmaw',form:'winterheart-wolf',heritage:'winterblood-frostmaw',name:'Everlasting Winter',kind:'manifest',part:'jaws',cost:12,seconds:5,recovery:5,duration:165,channel:'magical',attackBonus:30,resistance:0,environment:75},
 'prismatic-reconstitution':{species:'species-glasswing',form:'prismatic-glasswing',name:'Prismatic Reconstitution',kind:'rest',part:'scales',cost:9,seconds:30,recovery:75,hp:24},
 'basalt-reconstitution':{species:'species-glasswing',form:'basalt-glasswing',name:'Basalt Reconstitution',kind:'rest',part:'scales',cost:6,seconds:45,recovery:95,hp:18},
 'starblood-refraction':{species:'species-glasswing',heritage:'starblood-glasswing',name:'Starblood Refraction',kind:'guard',part:'scales',cost:9,seconds:5,recovery:55,mode:'evade'},
 'moonroot-ward':{species:'species-thornstag',heritage:'moonroot-thornstag',name:'Moonroot Ward',kind:'guard',part:'antlers',cost:8,seconds:5,recovery:50,mode:'brace'},
 'heartwood-deep-renewal':{species:'species-elderwood-treant',form:'heartwood-warden',name:'Deep Heartwood Renewal',kind:'rest',part:'roots',cost:13,seconds:40,recovery:120,hp:55}
};
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validSpeciesManifestations(species,d,s){
 if(!own(d,'manifestations'))return true;
 return rec(d.manifestations)&&Object.keys(d.manifestations).length<=24&&!!d.naturalAbility&&!['plant','frontier-producer'].includes(d.family)&&Object.entries(d.manifestations).every(([key,p])=>
  speciesDefinitionKey(key,species)&&!own(catalog,key)&&!own(d.heritages,key)&&!own(d.evolutionForms,key)&&!own(d.potentialGroups,key)&&only(p,['species','kind','name','part','proof','form','heritage','cost','seconds','recovery','duration','channel','attackBonus','resistance','environment'])&&p.species===species&&p.kind==='manifest'&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=160&&typeof p.part==='string'&&/^[a-zA-Z0-9_-]{1,70}$/.test(p.part)&&typeof p.proof==='string'&&/^[a-zA-Z0-9_-]{1,70}$/.test(p.proof)&&(!own(p,'form')||own(d.evolutionForms,p.form))&&(!own(p,'heritage')||heritageDefinition(p.heritage,s)?.species===species)&&['kinetic','magical','spiritual'].includes(p.channel)&&int(p.cost,1,1000000)&&int(p.seconds,1,3600)&&int(p.recovery,1,86400)&&int(p.duration,p.recovery+1,86400)&&int(p.attackBonus,1,1000000)&&int(p.resistance,0,90)&&(!own(p,'environment')||int(p.environment,0,90)));
}
export function utilitySpec(k,s){
 const generated=s?.wildSpecies?.[speciesDefinitionOwner(k)]?.manifestations,p=own(catalog,k)?catalog[k]:own(anatomy,k)?anatomy[k]:own(generated,k)?generated[k]:undefined;
 return p?structuredClone(p):undefined;
}
export const repeatableBeastManifestation=(t,s)=>utilitySpec(t.beastUtility?.key,s)?.kind==='manifest';
const samePart=(a,p)=>Array.isArray(a)&&a.length===1&&a[0]===p.part;
const matching=(s,a,p)=>!!p&&!!s.actors[a]?.wildlife&&(p.band||s.actors[a].wildlife.species===p.species)&&s.actors[a]?.living?.origin==='wildlife'&&s.actors[a].wildlife.anatomy.includes(p.part)&&(!p.heritage||s.actors[a].wildlife.heritage===p.heritage);
// Actual attained lineage, not potential or a sibling branch, grants access.
function attained(s,a,p,revision=s.revision){
 if(p.band)return beastScale(s,a)>1&&beastBand(s,a)>=p.band&&(!p.branch||beastBranch(s,a)===p.branch);
 if(p.proof&&!s.actors[a]?.living?.evidence?.some(e=>e.kind==='demonstrate'&&e.law==='guided-practice-v1'&&e.discipline==='biology-'+p.species&&e.capability===p.proof&&e.revision<=revision&&s.targets[e.targetId]?.nativeChallenge?.capability===p.proof))return false;
 if(!p.form)return true;
 for(let f=s.biologicalForms?.[a];f;f=f.prior)if(f.form===p.form&&f.revision<=revision)return true;
 return false;
}
export function validateBeastUtility(s,t){
 if(!own(t,'beastUtility'))return;
 const z=t.beastUtility,p=utilitySpec(z?.key,s),a=z?.actor;
 const base=['location','progress','beastUtility'];
 if(!only(z,['actor','key'])||!p||!matching(s,a,p)||!Object.values(s.worldScopes??{}).some(r=>r.kind==='region'&&r.locations.includes(t.location)))throw Error('invalid beast utility');
 const c=t.context,h=t.healthCare,r=t.travel,b=t.combat;
 if(p.kind==='rest'){
  if(!only(t,[...base,'healthCare'])||!only(h,['kind','hp','cost','seconds','uses','requires'])||h.kind!=='rest'||h.hp!==p.hp||h.cost!==p.cost||h.seconds!==p.seconds||h.uses>1000||!samePart(h.requires,p))throw Error('invalid beast utility recovery');
 }else if(p.kind==='move'){
  if(!only(t,[...base,'travel'])||!only(r,['to','cost','seconds','requires'])||t.location!==p.from||r.to!==p.to||r.cost!==p.cost||r.seconds!==p.seconds||!samePart(r.requires,p)||!Object.values(s.worldScopes??{}).some(x=>x.kind==='region'&&x.locations.includes(t.location)&&x.locations.includes(r.to)))throw Error('invalid beast utility flight');
 }else{
  if(!c||!only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'])||c.actorId!==a||c.cost!==p.cost||c.seconds!==p.seconds||c.dc!==1||c.requiresKnowledge.length||c.uses>1)throw Error('invalid beast utility context');
  if(p.kind==='guard'){
   if(!only(t,[...base,'context','combat'])||!only(b,['kind','mode','requires','repeatable'])||b.kind!=='guard'||b.mode!==p.mode||b.repeatable!==true||!samePart(b.requires,p)||c.uses!==1||c.successFacts.length)throw Error('invalid beast utility guard');
  }else if(p.kind==='reposition'){
   if(!only(t,[...base,'context','combat'])||!only(b,['kind','from','to','requires','repeatable'])||b.kind!=='reposition'||b.repeatable!==true||!samePart(b.requires,p)||c.uses!==1||c.successFacts.length||Math.abs(b.to.x-b.from.x)+Math.abs(b.to.y-b.from.y)!==p.distance)throw Error('invalid beast displacement');
  }else if(p.kind==='manifest'){
   if(!only(t,[...base,'context'])||c.uses!==1||c.successFacts.length)throw Error('invalid beast manifestation');
  }else if(!only(t,[...base,'context'])||c.successFacts.length!==1||c.successFacts[0]!==p.fact||s.world?.facts[p.fact]?.discovery!=='resolved'||!s.worldScopes?.[s.world.facts[p.fact].entityId]?.locations?.includes(t.location))throw Error('invalid beast utility sense');
 }
}
// Encounter-local presence, not the campaign's player ID or an authored
// opponent list. Animals sharing their habitat are not automatically intruders.
// An observed assailant remains relevant regardless of species or controller.
// A pointer to the actual activation receipt lives in the existing natural
// ability recovery record. Subsequent natural abilities preserve that pointer.
export function manifestationReceipt(s,a,receipt){
 const r=s.history?.[receipt]?.result,e=r?.evolvedAbility,p=utilitySpec(e?.form,s);
 if(p?.kind!=='manifest'||e.actor!==a||!utilityReceipt(s,a,e.form,r)||!Number.isSafeInteger(e.readyAt)||!Number.isSafeInteger(e.until)||e.until!==e.readyAt-p.recovery+p.duration||e.readyAt-p.recovery>s.time)return null;
 return {...p,key:e.form,receipt,until:e.until};
}
export function activeBeastManifestation(s,a){
 const m=manifestationReceipt(s,a,s.evolvedAbilities?.[a]?.manifestationReceipt),actor=s.actors[a];
 return m&&s.time<m.until&&actor.living.health.hp&&!s.lifecycles?.[a]?.death&&!actor.living.health.injuries.some(i=>i.blocks?.includes(m.part))&&attained(s,a,m)&&(!m.band||!isPersonified(actor)||beastified(s,a))?effectivePower(s,a,m):null;
}
function encounterVisitors(s,actorId,location){
 const a=s.actors[actorId],attacked=new Set(a.agency.memory.filter(m=>['attacked-hit','attacked-miss'].includes(m.outcome)).map(m=>m.actorId));
 return Object.entries(s.actors).filter(([id,b])=>id!==actorId&&b.location===location&&b.living?.health.hp>0&&!s.lifecycles?.[id]?.death&&(!b.wildlife||attacked.has(id))).map(([id])=>id);
}
export function prepareBeastUtility(s,q,t){
 const z=t.beastUtility;if(!z)return null;const p=utilitySpec(z.key,s),a=s.actors[q.actorId];
 if(!p||z.actor!==q.actorId||!matching(s,q.actorId,p))return {reason:'beast-utility-owner'};
 if(!attained(s,q.actorId,p)||p.band&&isPersonified(a)&&!beastified(s,q.actorId,p.seconds))return {reason:'biological-capability'};
 if(!a.living.health.hp||s.lifecycles?.[q.actorId]?.death||a.living.health.injuries.some(i=>i.blocks?.includes(p.part)))return {reason:'physical-capability'};
 if(p.kind==='rest'&&a.living.health.injuries.some(i=>i.blocks?.includes('recovery')))return {reason:'physical-capability'};
 if(p.kind==='reposition'){
  const v=displacement(s,q.actorId,p);
  if(!v||v.from.x!==t.combat.from.x||v.from.y!==t.combat.from.y||v.to.x!==t.combat.to.x||v.to.y!==t.combat.to.y)return {reason:'beast-displacement-unavailable'};
 }
 if(p.band&&p.kind==='manifest'&&!delivers(s,q.actorId,p))return {reason:'biological-capability'};
 if((s.evolvedAbilities?.[q.actorId]?.readyAt??0)>s.time)return {reason:'natural-recovery'};
 if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-p.recovery)return {reason:'overflow'};
 const intent=p.kind==='rest'?'rest':p.kind==='move'?'move':'attempt';
 if(q.intent!==intent)return {reason:'beast-utility-capability'};
 if(p.kind==='sense'&&a.knowledge.includes(p.fact))return {reason:'beast-sense-known'};
 if(p.kind==='manifest'){
  if(activeBeastManifestation(s,q.actorId))return {reason:'beast-manifestation-active'};
  if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-p.duration)return {reason:'overflow'};
  // A real observed local opponent, not mere proximity or trainer command.
  if(!encounterVisitors(s,q.actorId,a.location).some(id=>a.agency.memory.some(m=>m.actorId===id&&['attacked-hit','attacked-miss'].includes(m.outcome)&&m.time+90>=s.time)))return {reason:'beast-manifestation-unneeded'};
 }
 // Autonomous retreat only when wounded in an active encounter. The return
 // becomes possible when the visitor has left. No hunger or routine patrol.
 if(p.kind==='move'){
  const visitors=encounterVisitors(s,q.actorId,z.key==='skyward-flight'?p.from:p.to);
  if(z.key==='skyward-flight'&&(!visitors.length||BigInt(a.living.health.hp)*100n>BigInt(a.living.health.maxHp)*35n))return {reason:'beast-flight-unneeded'};
  if(z.key==='windward-descent'&&visitors.length)return {reason:'beast-flight-unsafe'};
 }
 // Guarding must be relevant to an active encounter, not an idle loop.
 if(p.kind==='guard'){
  const visitors=encounterVisitors(s,q.actorId,a.location),observed=combatAwareness(s,q.actorId).threats;
  if(!observed.size&&(p.band||!visitors.some(id=>a.wildlife.aggressive||a.agency.memory.some(m=>m.actorId===id&&['attacked-hit','attacked-miss'].includes(m.outcome)))))return {reason:'beast-guard-unneeded'};
 }
 return null;
}
export function utilityOutcome(p,r){if(r?.success!==true)return false;if(p.kind==='reposition')return r.combat?.kind==='reposition'&&r.combat.moved===true;if(p.kind==='rest')return r.health?.hpDelta>0;if(p.kind==='guard')return r.combat?.kind==='guard'&&r.combat.established===true;if(p.kind==='move')return r.movement?.from===p.from&&r.movement?.to===p.to;if(p.kind==='manifest')return true;return r.discovery?.learned?.includes(p.fact)===true;}
export function utilityReceipt(s,a,key,r){
 const p=utilitySpec(key,s),t=s.targets[r?.npcAction?.targetId];return !!p&&matching(s,a,p)&&attained(s,a,p,r?.revision)&&t?.beastUtility?.actor===a&&t.beastUtility.key===key&&utilityOutcome(p,r);
}
// Interpret a real locally discovered sensory fact, never arbitrary private
// knowledge or a fabricated shared perception. The ordinary dialogue owner
// decides whether the bonded creature will communicate it.
export function beastSenseSignal(s,a,listener){
 const beast=s.actors[a],person=s.actors[listener];
 if(!beast?.wildlife||!person?.living?.health.hp||beast.location!==person.location)return null;
 const injuries=beast.living.health.injuries;
 if(injuries.some(i=>i.blocks?.includes('perception')))return null;
 let latest=null;
 for(const h of Object.values(s.history??{})){
  const r=h.result,e=r?.evolvedAbility,p=utilitySpec(e?.form,s),t=s.targets[r?.npcAction?.targetId];
  if(e?.actor!==a||p?.kind!=='sense'||t?.location!==beast.location||!utilityReceipt(s,a,e.form,r)||!beast.knowledge.includes(p.fact)||person.knowledge.includes(p.fact)||injuries.some(i=>i.blocks?.includes(p.part)))continue;
  if(!latest||r.revision>latest.revision)latest={topic:p.fact,revision:r.revision};
 }
 return latest?.topic??null;
}
export function utilityView(s,a){
 const local=beastUtilityChoices(s,a,true),actions=new Map(local.map(x=>[x.target.beastUtility.key,x]));
 // Retain authored options in other habitats (e.g. the return flight).
 const keys=new Set([...Object.values(s.targets).filter(t=>t.beastUtility?.actor===a&&!anatomy[t.beastUtility.key]).map(t=>t.beastUtility.key),...actions.keys()]);
 return [...keys].flatMap(key=>{
  const p=utilitySpec(key,s),action=actions.get(key);
  return matching(s,a,p)&&attained(s,a,p)?[{key,...effectivePower(s,a,p),...(action?{targetId:action.targetId,intent:action.intent}:{}),readyAt:s.evolvedAbilities?.[a]?.readyAt??0}]:[];
 });
}
export function installBeastUtility(b,actor,prefix,place){
 const a=b.actors[actor];
 for(const [key,p] of Object.entries({...catalog,...b.wildSpecies?.[a.wildlife.species]?.manifestations})){
  if(p.species!==a.wildlife.species||!a.wildlife.anatomy.includes(p.part)||p.heritage&&p.heritage!==a.wildlife.heritage)continue;
  const id=prefix+'-utility-'+key,tag={actor,key};
  const t={location:p.from??place,progress:0,beastUtility:tag};let intent='attempt',priority=89,repeat=true;
  if(p.kind==='rest'){intent='rest';priority=p.form?95:94;t.healthCare={kind:'rest',hp:p.hp,cost:p.cost,seconds:p.seconds,uses:1000,requires:[p.part]};}
  else if(p.kind==='move'){intent='move';priority=100;t.travel={to:p.to,cost:p.cost,seconds:p.seconds,requires:[p.part]};}
  else{t.context={actorId:actor,description:p.name,dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:p.kind==='sense'?[p.fact]:[]};if(p.kind==='guard'){if(p.heritage)priority=90;t.combat={kind:'guard',mode:p.mode,requires:[p.part],repeatable:true};}else{priority=40;repeat=false;}}
  b.targets[id]=t;
  // Manifestation opportunities are available to the GM for independent
  // creature decisions; do not force a new automatic combat priority.
  if(p.kind==='manifest')continue;
  a.agency.goals.push({id:'utility-'+key,intent,targetId:id,motive:p.kind==='sense'?'growth':'survival',priority,repeat,done:false,cooldown:p.recovery});
 }
}

export function beastCareTarget(s,t){
 const z=t?.beastUtility,p=z&&utilitySpec(z.key,s);
 return p?.kind==='rest'&&t.healthCare?{...t,healthCare:{...t.healthCare,hp:effectivePower(s,z.actor,p).hp}}:t;
}
function delivers(s,id,p){
 const breath=s.targets[s.creatureTerritories?.[id]?.breath]?.combat;
 const natural=biologicalForm(s.biologicalForms?.[id]?.form,s)?.ability??innateBeastAbility(s.actors[id].wildlife.species,s);
 return natural?.channel===p.channel&&natural.part===p.part||breath?.damageKind===p.channel&&breath.requires?.includes(p.part);
}
// Prefer a route that clears as many observed attacks as possible. Judge
// the distance to every local assailant, including one on the far side.
// Only consider the reach of the attack actually observed. A hidden
// technique, an unseen trap or a rival's reserve cannot influence this.
function dangers(s,id,alert){
 const a=s.actors[id],out=[];
 for(const b of alert.threats.keys()){
  const opponent=s.actors[b],point=opponent?.combatCoordinates;
  if(!point||!opponent.living?.health.hp||point.location!==a.location)continue;
  const revision=alert.incoming?.get(b)?.[0]?.revision;
  const observed=a.agency.memory.findLast(x=>x.revision===revision&&x.actorId===b);
  const c=s.targets[observed?.targetId]?.combat;
  const reach=c?.kind==='strike'?c.reach??(c.imbue||c.damageKind==='kinetic'?2:30):null;
  out.push({point,reach});
 }
 return out;
}
function safety(hazards,{from,to}){
 if(!hazards.length)return 0;
 let exits=0,approach=0,clearance=Infinity;
 for(const {point,reach} of hazards){
  const gap=x=>Math.hypot(x.x-point.x,x.y-point.y);
  const before=gap(from),after=gap(to);
  // A flight must not cut directly through an attacker.
  if(before>0&&before+after===Math.hypot(from.x-to.x,from.y-to.y))return -Infinity;
  if(after<before)approach++;
  if(reach!==null&&before<=reach&&after>reach)exits++;
  clearance=Math.min(clearance,after-(reach??0));
 }
 return (exits?22+Math.min(10,(exits-1)*6):0)-28*approach+6*clearance/(6+Math.abs(clearance));
}
export function retreatValue(s,id,motion,alert){
 return safety(dangers(s,id,alert),motion);
}
// The combat planner still owns movement, travel time, exertion, control
// and any threshold interception on the chosen path.
function displacement(s,id,p){
 const a=s.actors[id],pos=a.combatCoordinates;
 if(!pos||pos.location!==a.location)return null;
 const hazards=dangers(s,id,combatAwareness(s,id));
 if(!hazards.length)return null;
 const from={x:pos.x,y:pos.y};
 let best,score=-Infinity;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const to={x:from.x+dx*p.distance,y:from.y+dy*p.distance};
  if(Math.abs(to.x)>1000000||Math.abs(to.y)>1000000)continue;
  const value=safety(hazards,{from,to});
  if(value>score){score=value;best={from,to};}
 }
 return best;
}
const intentOf=p=>p.kind==='rest'?'rest':p.kind==='move'?'move':'attempt';
// Peaceful suggestions retain one ordinary action per role. A threatened
// animal may compare all viable organs, including a second one when the
// usual limb is damaged. The GM can inspect the same alternatives.
export function beastUtilityChoices(s,id,mode=false){
 const a=s.actors[id],out=[],known=new Set(),defence=mode==='combat',gm=mode===true;
 if(!a?.wildlife||!a.agency||!mode&&beastScale(s,id)===1)return out;
 const slot=p=>p.kind==='guard'?p.mode:p.kind;
 for(const [targetId,target] of Object.entries(s.targets)){
  if(target.beastUtility?.actor!==id||target.location!==a.location||own(anatomy,target.beastUtility.key))continue;
  const p=utilitySpec(target.beastUtility.key,s);
  if(!p||!attained(s,id,p))continue;
  known.add(slot(p));
  if(gm||defence&&p.kind==='manifest'&&!a.agency.goals.some(g=>g.targetId===targetId))out.push({targetId,target:structuredClone(target),name:p.name,intent:intentOf(p),priority:89});
 }
 if(beastScale(s,id)===1||!Object.values(s.worldScopes??{}).some(r=>r.kind==='region'&&r.locations.includes(a.location)))return out;
 for(const [key,p] of Object.entries(anatomy)){
  if(!mode&&known.has(slot(p))||!matching(s,id,p)||!attained(s,id,p)||p.kind==='manifest'&&!delivers(s,id,p))continue;
  const motion=p.kind==='reposition'?displacement(s,id,p):null;
  if(p.kind==='reposition'&&!motion)continue;
  const targetId='beast-skill-'+createHash('sha256').update(JSON.stringify([id,a.location,key,motion])).digest('hex').slice(0,32);
  const target={location:a.location,progress:0,beastUtility:{actor:id,key}},intent=intentOf(p);
  if(p.kind==='rest')target.healthCare={kind:'rest',hp:p.hp,cost:p.cost,seconds:p.seconds,uses:1000,requires:[p.part]};
  else{
   target.context={actorId:id,description:p.name,dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:[]};
   if(p.kind==='guard')target.combat={kind:'guard',mode:p.mode,requires:[p.part],repeatable:true};
   if(motion)target.combat={kind:'reposition',...motion,requires:[p.part],repeatable:true};
  }
  const old=s.targets[targetId];
  if(old&&(old.beastUtility?.actor!==id||old.beastUtility.key!==key||old.location!==a.location))continue;
  known.add(slot(p));
  const choice={targetId,target:old?structuredClone(old):target,name:p.name,intent,priority:p.kind==='rest'?94:motion?96:p.mode==='evade'?90:89};
  // A manifestation is an independent decision. Retreat only once wounded.
  const h=a.living.health;
  // A raised maximum after evolution is not itself a wound. Do not spend
  // the creature's reserves topping off superficial damage after practice.
  const urgent=p.kind!=='rest'||h.hp<h.maxHp/2&&h.maxHp-h.hp>=Math.min(h.maxHp/4,effectivePower(s,id,p).hp/2);
  const affordable=p.kind==='rest'||p.kind==='manifest'||!Object.hasOwn(h,'stamina')?a.mana>=p.cost:h.stamina>=p.cost;
  if(gm||(defence||p.kind!=='manifest')&&affordable&&urgent&&(!motion||h.hp<=h.maxHp/3)&&!prepareBeastUtility(s,{actorId:id,intent},choice.target))out.push(choice);
 }
 return out;
}
function effectivePower(s,id,p){
 const scale=beastScale(s,id);
 if(p.kind==='rest')return {...p,hp:Math.floor(p.hp*scale*(beastBranch(s,id)==='shelter'?120:100)/100)};
 if(p.kind==='manifest')return {...p,attackBonus:p.attackBonus*scale};
 return p;
}
