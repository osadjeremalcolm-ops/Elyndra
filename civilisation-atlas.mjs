import {housingCapacity} from './architecture-district.mjs';
import {communityBreakdown,aggregateCommunity,communityTies} from './community-rolls.mjs';
import {districtBalance} from './population-cohorts.mjs';
import {homelandSites} from './homeland-registry.mjs';
// A GM read over existing registers. A district is one anonymous cohort,
// a named presence is a person in the scene, and a habitat counts wildlife
// (including represented animals). Never add the three to get a city total.
import {jurisdictionAt} from './political-geography.mjs';
import {ownerAt} from './military-territory.mjs';
import {regionAt,scopeLeaves,scopeTotals,worldAnnihilated,annihilatedLocation} from './world-scope.mjs';
import {isPersonified,residentOrigins} from './species.mjs';
import {personalPaths} from './people-origins.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';

function count(tally,key){
 if(!key)return;
 if(Object.hasOwn(tally,key))tally[key]++;
 else Object.defineProperty(tally,key,{value:1,writable:true,enumerable:true,configurable:true});
}
function people(){
 return {total:0,origins:{},ancestries:{},secondary:{},careers:{},personified:0,unrecorded:0,
  paths:Object.fromEntries(personalPaths.map(k=>[k,{enrolled:0,attained:0,highest:0}]))};
}
function classify(s,id,a){
 // Some early spirits use a mortal body record. Neither that record nor
 // a missing ancestry entry is evidence that a settlement is human.
 const origin=s.spirits?.[id]?'spirit':a.living.origin;
 const changed=isPersonified(a);
 const mortal=origin==='mortal'||changed;
 return {origin,changed,mortal,race:mortal?a.living.race:undefined,
  secondary:mortal?a.living.mixedHeritage?.race:undefined,careers:Object.keys(a.career??{}),
  practice:nativeAttainments(s,id)};
}
function addPerson(out,p){
 out.total++;
 count(out.origins,p.origin);
 if(p.changed)out.personified++;
 if(p.mortal&&!p.race)out.unrecorded++;
 count(out.ancestries,p.race);
 count(out.secondary,p.secondary);
 for(const name of p.careers)count(out.careers,name);
 // Enrolments may overlap. Stage zero is never a proof of attainment.
 for(const {path,stage} of p.practice){
  const row=out.paths[path];
  row.enrolled++;
  if(stage>0){row.attained++;row.highest=Math.max(row.highest,stage);}
 }
}
function scope(s,id,locations,leaves){
 const sites=new Set(locations);
 const out={id,sites:sites.size,coverage:{districts:0,registeredSites:0,unregisteredSites:sites.size},present:people()};
 if(s.civilHomes?.homes)out.namedHomes={registered:0,away:0,newcomers:0,visitors:0};
 const name=s.world?.entities?.[id]?.name;
 if(name)out.name=name;
 if(leaves?.length&&leaves.every(k=>s.biospheres?.[k])){
  const {capacity,population}=scopeTotals(s,id,leaves);
  out.habitat={capacity,population};
 }
 return {out,sites};
}
function district(out,c,first){
 const v=out.coverage;
 v.districts++;
 if(first){v.registeredSites++;v.unregisteredSites--;}
 // Allocations may be deployed, deceased, captive or in reserve. They
 // stay on their source roll until released. Only residents and displaced
 // civilians are accounted for locally, never imports from a nearby unit.
 const x=out.cohorts??={resident:0,displaced:0,allocated:0,accounted:0};
 x.resident+=c.resident;x.displaced+=c.displaced;x.allocated+=c.allocated;
 x.accounted+=c.resident+c.displaced;
 if(c.generations){
  const b=districtBalance(c),v=out.movement??={arrivals:0,departures:0,netChange:0,supported:0,grown:0};
  v.arrivals+=b.change.arrived;v.departures+=b.change.departed;v.netChange+=b.change.net;
  v.supported+=b.supported;v.grown+=b.change.grown;
 }
 if(c.development||c.deceased){
  const h=out.history??={};
  if(c.development){
   const d=h.development??={districts:0,initial:0,born:0,uprooted:0};
   d.districts++;
   for(const k of ['initial','born','uprooted'])d[k]+=c.development[k];
  }
  if(c.deceased)h.civilianDeaths=(h.civilianDeaths??0)+c.deceased;
 }
}
function institutions(s,location,j,districts){
 const rows=[];
 for(const id of Object.keys(s.organisations??{}).sort()){
  const e=s.world?.entities?.[id];
  if(!e)continue;
  const grounds=[];
  if(id===location||e.links?.some(l=>l.kind==='entity'&&l.id===location))grounds.push('site');
  if(j?.seat===location&&j.administration===id)grounds.push('seat');
  if(j?.civic===id||districts.some(d=>d.controller===id))grounds.push('civic');
  if(!grounds.length)continue;
  // Even a visiting sovereign or guild master cannot move an institution
  // by travelling. A catalogue link is distinct from current authority.
  rows.push({id,name:e.name,kind:e.kind,grounds});
 }
 for(const [id,branch] of Object.entries(s.civilHomes?.houses??{})){
  if(branch.site!==location)continue;
  const e=s.world.entities[id];
  rows.push({id,name:e.name,kind:e.kind,grounds:['visiting-table'],from:branch.from,founded:branch.at});
 }
 return rows;
}
function markCommunities(s,location){
 // Authored settlement weights can establish a community in the absence
 // of an individually simulated resident. They are never census counts.
 const counted=residentOrigins(s,location);
 if(counted.length){
  const unique=new Map();
  for(const {race,subtype} of counted)
   unique.set(race+'/'+(subtype??''),{race,...(subtype?{subtype}:{})});
  return [...unique.values()];
 }
 const list=[];
 for(const [race,v] of Object.entries(s.mortalSpecies??{}))
  if(v.settlements?.[location]>0)list.push({race});
 for(const [subtype,v] of Object.entries(s.mortalSubtypes??{}))
  if(v.settlements?.[location]>0)list.push({race:v.race,subtype});
 return list;
}
export function civilisationAt(s,location){
 if(!location||location.startsWith('absent-'))return;
 const e=s.world?.entities?.[location],j=jurisdictionAt(s,location),r=regionAt(s,location);
 const w=s.worldScopes?.[r]?.parent,realm=s.worldScopes?.[w]?.parent;
 const destroyed=annihilatedLocation(s,location);
 const result={location,...(e?{name:e.name,kind:e.kind}:{}),...(destroyed?{annihilated:true}:{}),
  ...(j&&!destroyed?{jurisdiction:j}:{})};
 const scopes=[];
 function add(level,id,sites,leaves){
  const item=scope(s,id,sites,leaves);
  result[level]=item.out;scopes.push(item);
 }
 add('local',location,destroyed?[]:[location]);
 const local=result.local;
 const homelands=homelandSites(s,location);
 if(homelands.length)local.homelands=homelands;
 local.districts=[];
 local.communities=destroyed?[]:markCommunities(s,location);
 if(j){
  const p=s.politicalGeography.provinces[j.province];
  add('province',j.province,p.locations.filter(x=>!annihilatedLocation(s,x)));
  result.province.name=p.name;
  // One polity may hold several provinces, including a capital without
  // a mapped ecological region. Occupation changes local control, not law.
  const civil=Object.values(s.politicalGeography.provinces).filter(x=>x.sovereign===j.sovereign);
  add('polity',j.sovereign,civil.flatMap(x=>x.locations).filter(x=>!annihilatedLocation(s,x)));
  result.polity.provinces=civil.length;
 }
 for(const [level,id] of [['region',r],['world',w],['realm',realm]])if(id){
  const leaves=scopeLeaves(s,id).filter(k=>!worldAnnihilated(s,k));
  add(level,id,leaves.flatMap(k=>s.worldScopes[k].locations),leaves);
 }
 // A named standalone divine realm may have no mapped world. Keep it
 // separate from any other unscoped place, including another divine realm.
 if(!realm&&['realm','divine-realm'].includes(e?.kind))add('realm',location,[location]);
 const counted=new Set(),partial=Object.values(s.civilianSettlements??{}).some(c=>c.communities);
 for(const [id,c] of Object.entries(s.civilianSettlements??{})){
  const report=communityBreakdown(s,c,partial);
  for(const {out,sites} of scopes)if(sites.has(c.location)){
   district(out,c,!counted.has(c.location));
   if(report)aggregateCommunity(out.coverage,report);
  }
  counted.add(c.location);
  if(c.location===location&&!destroyed)local.districts.push({id,...(report?{communities:report}:{}),name:c.name,founder:c.founder,
    controller:ownerAt(s,location)??c.founder,resident:c.resident,displaced:c.displaced,allocated:c.allocated,
    ...(c.generations?{balance:districtBalance(c,false,s)}:{}),
    ...(c.development?{capacity:housingCapacity(s,c),prosperity:c.development.prosperity}:{})});
 }
 result.institutions=destroyed?[]:institutions(s,location,j,local.districts);
 for(const [id,a] of Object.entries(s.actors??{})){
  if(!a.living?.health?.hp||s.lifecycles?.[id]?.death||s.reincarnations?.[id]||s.otherworld?.[id]?.released)continue;
  const homes=s.civilHomes?.homes,home=homes&&Object.hasOwn(homes,id)?homes[id]:undefined;
  let person;
  for(const {out,sites} of scopes){
   const here=sites.has(a.location)&&!a.location.startsWith('absent-');
   if(here)addPerson(out.present,person??=classify(s,id,a));
   // A traveller can be away from home yet within their home province.
   // A missing entry proves neither local residence nor visitor status.
   if(!home)continue;
   if(sites.has(home.site)){
    out.namedHomes.registered++;
    if(!here)out.namedHomes.away++;
    if(home.first!==home.site)out.namedHomes.newcomers++;
   }else if(here)out.namedHomes.visitors++;
  }
 }
 // Annals describe actual events at the point of origin, not every
 // place where a copy arrived. A historical occupation grants no office.
 for(const event of Object.values(s.geopolitics?.annals??{})){
  for(const {out,sites} of scopes)if(sites.has(event.location)){
   const h=out.history??={};
   count(h.events??={},event.kind);
   if(!h.latest||event.revision>h.latest.revision)h.latest={kind:event.kind,at:event.at,revision:event.revision};
  }
 }
 return result;
}
export function civilisationAtlas(s,actorId){
 if(!Object.hasOwn(s.actors,actorId))return;
 const atlas=civilisationAt(s,s.actors[actorId].location);
 if(atlas&&Object.values(s.civilianSettlements??{}).some(c=>c.communities))
  atlas.ties=communityTies(s,actorId,atlas);
 return atlas;
}
