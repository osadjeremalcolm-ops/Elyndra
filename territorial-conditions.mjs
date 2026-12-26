import {courtGuardsSite} from './beast-courts.mjs';
// A political survey does not grant passage through another creature's
// territory. A personal welcome cannot be lent to a workforce or a courier.
import {regionAt,terrainCondition,annihilatedLocation,habitatMaximum} from './world-scope.mjs';
import {riftWindow,riftStability} from './rift-window.mjs';
import {passageActive} from './creature-territory.mjs';

const day=86400;
const enabled=s=>s?.diplomacy?.version===1;
function presentHolder(s,id,location){
 const a=s.actors?.[id];
 return a?.location===location&&a.living?.health.hp>0&&!s.lifecycles?.[id]?.death;
}
export function guardedSite(s,location){
 if(!enabled(s)||!location)return false;
 if(courtGuardsSite(s,location))return true;
 for(const id in s.creatureTerritories){
  const p=s.creatureTerritories[id];
  if(p.location===location&&!p.peaceful&&presentHolder(s,id,location))return true;
 }
 return false;
}

// A nearby connection is a planning concern only to a resident who has
// discovered it. Nothing here reveals a destination or authorises crossing.
function localInstability(s,location,observer){
 const a=s.actors?.[observer];
 if(!a||a.location!==location)return false;
 // As in the rift atlas, charting a connection and locating one of its
 // endpoints are separate discoveries. The far shore may still be unknown.
 const knownHere=k=>{
  const endpoint=s.dimensionalAnchors?.[k];
  return endpoint?.location===location&&a.knowledge?.includes(endpoint.fact);
 };
 for(const key in s.dimensionalRifts){
  const r=s.dimensionalRifts[key];
  if(!a.knowledge?.includes(r.fact)||!knownHere(r.from)&&!knownHere(r.to))continue;
  const w=riftWindow(r,s.time);
  if(w.schedule==='open'&&(riftStability(r,s.time)<=50||w.windowClosesAt-s.time<=day))return true;
 }
 return false;
}
export function territorialConditions(s,location,observer){
 if(!enabled(s)||!location||annihilatedLocation(s,location))return {hazard:false,guarded:false,damaged:false,unstable:false,watch:false};
 const region=regionAt(s,location),b=s.biospheres?.[region];
 const damaged=terrainCondition(s,region)<60||!!b&&b.capacity<=Math.floor(habitatMaximum(b)/2);
 const guarded=guardedSite(s,location),unstable=localInstability(s,location,observer);
 const watch=Object.values(s.civilianSettlements??{}).some(c=>c.location===location&&
  c.governance?.serviceDays?.['public-safety']===Math.floor(s.time/day));
 return {hazard:guarded||damaged||unstable,guarded,damaged,unstable,watch};
}
// Civic service can secure the market for a day. It does not rebuild
// damaged land, change civilian yields or grant group passage.
export function marketInterrupted(s,location){
 const {guarded,damaged,watch}=territorialConditions(s,location);
 return guarded||damaged&&!watch;
}
export function territorialNotice(s,id){
 const a=s.actors?.[id],location=a?.location;
 const {guarded,damaged,unstable,watch}=territorialConditions(s,location,id);
 const notes=[];
 if(guarded){
  if(courtGuardsSite(s,location))notes.push('A wild court guards this range. Personal passage does not admit district crews.');
  for(const holder in s.creatureTerritories){
   const p=s.creatureTerritories[holder];
   if(holder===id||p.location!==location||p.peaceful||!presentHolder(s,holder,location)||!a.knowledge?.includes(p.warning))continue;
   notes.push(passageActive(s,holder,id)?'Your safe conduct does not cover district crews.':'Territorial warnings restrict district crews.');
   break;
  }
 }
 if(damaged)notes.push('The surrounding land is badly damaged.');
 if(unstable)notes.push('A known local rift is weakening or nearing closure.');
 if(watch)notes.push('The district watch is on duty today.');
 return notes.length?notes:undefined;
}
