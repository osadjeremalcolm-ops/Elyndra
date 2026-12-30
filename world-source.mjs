// Aether is an environmental condition. The native owner converts it through
// its own vessel, living body, inscription, compact or rite. A reading can
// never create a reserve or reveal the identities of local practitioners.
import {goldenLand,validateFlourishing} from './golden-age.mjs';
import {regionAt,terrainCondition,worldAnnihilated,habitatMaximum} from './world-scope.mjs';
import {withPractitionerHistory} from './campaign-history.mjs';

const day=86400;
const bound=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const valid=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const neutral={name:'Aether',density:100,potential:120,equilibrium:100,trend:'steady'};
const band={sparse:65,ordinary:100,rich:135,extreme:165};

function natural(s,location,record,time=s.time){
 const region=regionAt(s,location),scope=s.worldScopes?.[region];
 if(!scope&&!record?.nature)return;
 if(scope&&worldAnnihilated(s,region))return {lost:true};
 const realm=s.worldScopes?.[s.worldScopes?.[scope?.parent]?.parent]?.realmProfile;
 const land=s.biospheres?.[region];
 const damage=100-(scope?terrainCondition(s,region):100);
 const loss=land&&habitatMaximum(land)>0?Math.floor(20*(1-land.capacity/habitatMaximum(land))):0;
 const kind=s.world?.entities?.[location]?.kind;
 const wild=kind==='wilderness'||kind==='wilds';
 const shelter=kind==='shrine'||kind==='sanctuary';
 const base=record?.nature?.equilibrium??((band[realm?.aether]??100)+(wild?8:shelter?5:0));
 const ceiling=record?.nature?.potential??(base+20+(wild?6:0));
 const penalty=Math.floor(damage/2)+Math.max(0,loss);
 // An explicitly surveyed site has its own conditions, including any older
 // abundance or blight. A regional tide must never stack on that reading.
 const tide=!record?.nature&&s.flourishing&&goldenLand(s,region,location,wild,shelter,time);
 return {base:base+(tide?.supply??0),ceiling:ceiling+(tide?.reach??0),
  forming:tide?tide.balance-tide.supply:0,penalty};
}

function reading(s,location,time){
 const x=s.aether?.[location],land=natural(s,location,x,time);
 if(!land)return {...neutral};
 if(land.lost)return {name:'Aether',density:0,potential:0,equilibrium:0,trend:'steady'};
 const roots=x?.roots??0,legacy=x?.legacy??0,art=x?.conduit??0,weave=x?.weave??0;
 const potential=bound(land.ceiling+roots+legacy+art+Math.floor(weave/2)-land.penalty,20,200);
 const available=land.base+roots+legacy+art+weave-land.penalty;
 const supply=bound(available,20,potential);
 const equilibrium=bound(available+(land.forming??0),20,potential);
 const density=bound(x?.density??supply,20,potential);
 return {supply,name:'Aether',density,potential,equilibrium,trend:density===equilibrium?'steady':density<equilibrium?'rising':'falling'};
}

export function sourceAt(s,location){
 const {supply,...view}=reading(s,location,s.time);
 return view;
}

export function localSource(s,location){
 return regionAt(s,location)||Object.hasOwn(s.aether??{},location)?{worldSource:sourceAt(s,location)}:{};
}

const validNature=x=>plain(x)&&Object.keys(x).length===2&&integer(x.equilibrium,20,200)&&integer(x.potential,x.equilibrium,200);
const limits={density:[20,200],roots:[1,20],legacy:[1,20],conduit:[1,24],weave:[1,20],draw:[1,160]};
function knownLocation(s,k){
 return valid(k)&&(regionAt(s,k)!==undefined||!!s.world?.entities?.[k]&&
  (Object.values(s.actors).some(a=>a.location===k)||Object.values(s.targets).some(t=>t.location===k)));
}
// A GM may establish a natural site once. Later changes must follow paid
// work, actual residence or the geographical and ecological owners.
export function registerSources(s,entries){
 if(!plain(entries)||!Object.keys(entries).length)throw Error('invalid Aether sites');
 const next={...s.aether};
 for(const [location,x] of Object.entries(entries)){
  if(!knownLocation(s,location)||Object.hasOwn(next,location)||!plain(x)||
     Object.keys(x).some(k=>!['density','potential','equilibrium'].includes(k))||
     !validNature({potential:x.potential,equilibrium:x.equilibrium})||!integer(x.density,20,x.potential)||
     !sourceAt(s,location).potential)throw Error('unavailable Aether site');
  next[location]={nature:{potential:x.potential,equilibrium:x.equilibrium},density:x.density};
 }
 s.aether=next;
 return {registered:{targets:[]},aetherSites:Object.keys(entries)};
}
export function validateSources(s){
 validateFlourishing(s);
 if(Object.hasOwn(s,'aether')){
  if(!plain(s.aether))throw Error('invalid Aether');
  for(const [location,x] of Object.entries(s.aether)){
   if(!valid(location)||!plain(x)||!Object.keys(x).length||
      Object.entries(x).some(([k,v])=>k==='nature'?!validNature(v):!Object.hasOwn(limits,k)||!integer(v,...limits[k])))
    throw Error('invalid Aether site');
  }
 }
 if(Object.hasOwn(s,'aetherResidents')){
  if(!plain(s.aetherResidents))throw Error('invalid residence');
  for(const [actor,x] of Object.entries(s.aetherResidents)){
   if(!valid(actor)||!s.actors[actor]||!plain(x)||Object.keys(x).length!==2||!valid(x.location)||
      !integer(x.since,0,s.time))throw Error('invalid residence');
  }
 }
}

const recovery={martial:['circulate','cultivation','vitalDelta'],arcane:['circulate',null,'manaDelta'],
 soul:['meditate','soulCultivation','suDelta'],runic:['charge-core','runicCultivation','chargeDelta'],
 dimensional:['recover','dimensional','sruDelta'],transmutation:['generate-charge','transmutation','gcuDelta'],
 covenant:['resonate','covenant','cruDelta'],mysticism:['prepare-rite','mysticism','chargeDelta']};
const owners=Object.keys(recovery).map(k=>[k,k==='soul'?'souls':k]);
function strong(s,id,profile){
 const a=s.actors[id];
 if(!a?.living?.health?.hp||s.lifecycles?.[id]?.death||s.reincarnations?.[id])return false;
 // One imprint per resident, including hybrids. Neither their reserves
 // nor their spirit's independent strength are drained by residence.
 return owners.some(([k,owner])=>{
  if(!s[owner]?.[id])return false;
  const p=profile(s,id,k),q=p?.quality;
  return q&&q.density>=140&&q.stability>=60&&(q.potency>=104||p.foundation.density>=40);
 });
}
function edit(n,location){
 const x={...n.aether?.[location]};
 n.aether={...n.aether,[location]:x};
 return x;
}
// Recovery draws on a day's local supply. Attribute payments at completion,
// including concurrent NPC settlements. We never drain an attempted request.
export function recordDraw(n,q,t,r){
 if(!r.success||r.combat?.interrupted||r.nativeExchange?.interrupted||!q.intent.startsWith('cultivate-'))return;
 const system=q.intent.slice(10),spec=recovery[system];
 if(!spec||spec[0]!==t?.[system]?.kind||!((spec[1]?r[spec[1]]:r)?.[spec[2]]>0)||
    !natural(n,t.location,n.aether?.[t.location])||!sourceAt(n,t.location).potential)return;
 const x=edit(n,t.location);
 x.draw=Math.min(160,(x.draw??0)+(r.sustained?.sessions??1));
}
// Settlement is at the existing world day boundary. A technique slowly fades,
// arrays must be fed again and living roots and resident traces persist.
function settleDay(s,location,x,marks,time){
 const {potential,density,equilibrium,supply=equilibrium}=reading(s,location,time);
 if(!potential){delete x.draw;if(!Object.keys(x).length)delete s.aether[location];return;}
 const pressure=Math.floor((x.draw??0)/16);
 delete x.draw;
 x.density=bound(density+bound(supply-density,-2,2)-pressure,20,potential);
 for(const k of ['conduit','weave'])if(x[k]&&!--x[k])delete x[k];
 if(marks)x.legacy=Math.min(20,(x.legacy??0)+marks);
 const next=reading(s,location,time);
 x.density=next.density;
 if(Object.keys(x).length===1&&next.density===(next.supply??next.equilibrium))delete s.aether[location];
}

export function advanceSources(s,n,profile){
 const first=Math.floor(s.time/day)+1,last=Math.floor(n.time/day);
 if(last<first||!s.worldScopes&&!s.aether)return;
 const residents={},places=new Map();
 // This is a single scan at dawn. Do not add an actor loop to each
 // second, short exchange, repeated preparation or calendar preview.
 withPractitionerHistory(s,()=>{
 for(const id of Object.keys(s.actors).sort()){
  const location=s.actors[id].location;
  if(!strong(s,id,profile)||!natural(s,location,s.aether?.[location])||!sourceAt(s,location).potential)continue;
  const old=s.aetherResidents?.[id];
  const since=old?.location===location?old.since:first*day;
  residents[id]={location,since};
  if(!places.has(location))places.set(location,[]);
  places.get(location).push(since/day);
 }
 });
 if(Object.keys(residents).length)n.aetherResidents=residents;
 else delete n.aetherResidents;
 if(!s.aether&&!places.size)return;
 n.aether=structuredClone(s.aether??{});
 // Even an uninterrupted century reaches a fixed point. At most 140
 // days of legacy, 24 of array decay and 90 of catch-up can matter.
 for(let d=first;d<=Math.min(last,first+365);d++){
  const marks=new Map();
  for(const [k,starts] of places){
   if(n.aether[k]?.legacy===20)continue;
   const count=starts.filter(start=>d>start&&(d-start)%7===0).length;
   if(count){marks.set(k,Math.min(2,count));n.aether[k]??={density:reading(n,k,d*day).density};}
  }
  for(const [k,x] of Object.entries(n.aether))settleDay(n,k,x,marks.get(k),d*day);
 }
 // Over a longer passage the draw, temporary works and residence
 // have settled. Only the calendar may still change the natural supply.
 // The last 180 days cover even the full 20–200 recovery distance.
 if(n.flourishing&&last>first+365){
  for(let d=Math.max(first+366,last-179);d<=last;d++)
   for(const [k,x] of Object.entries(n.aether))settleDay(n,k,x,0,d*day);
 }
 if(!Object.keys(n.aether).length)delete n.aether;
}
export function endResidences(n){
 if(!n.aetherResidents)return;
 for(const [id,r] of Object.entries(n.aetherResidents)){
  const a=n.actors[id];
  if(a?.location===r.location&&a.living?.health?.hp&&!n.lifecycles?.[id]?.death&&!n.reincarnations?.[id])continue;
  n.aetherResidents={...n.aetherResidents};delete n.aetherResidents[id];
  if(!Object.keys(n.aetherResidents).length)delete n.aetherResidents;
 }
}

export function improveSource(s,location,plan){
 const x=edit(s,location),before=sourceAt(s,location);
 const {kind,amount}=plan,key=kind==='plant'?'roots':kind==='array'?'conduit':'weave';
 x[key]=Math.min(limits[key][1],(x[key]??0)+amount);
 const potential=sourceAt(s,location).potential;
 // A planting establishes habitat. Allow time for the land to fill.
 x.density=Math.min(potential,before.density+(kind==='plant'?0:amount));
 const after=sourceAt(s,location);
 return {kind,densityBefore:before.density,density:after.density,potentialBefore:before.potential,potential,trend:after.trend};
}
