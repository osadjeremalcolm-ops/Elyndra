// An occupied court can still exchange cessation terms with its occupier.
// This view is for a single pair's letter. Ownership and occupation history
// on the campaign remain authoritative for all ordinary travel and politics.
import {currentFront,militaryHostile} from './military-territory.mjs';
import {courtAt} from './court-government.mjs';
import {party,pair,live} from './sovereign-diplomacy.mjs';

export function parleyView(s,a,b){
 if(!s.conquest||!s.diplomacy||a===b)return s;
 for(const [k,w] of Object.entries(s.conquest.wars)){
  if(!pair(w,a,b)||!militaryHostile(s,s.militaryCampaigns?.[k],a,b))continue;
  const seats={};
  for(const [org,foe,front,district] of [[w.from,w.to,w.origin,w.home],[w.to,w.from,w.objective,w.target]]){
   const location=s.politicalGeography.provinces[s.diplomacy.capitals[org]]?.seat;
   if(!location||s.civilianSettlements[district]?.location!==location)continue;
   const [id,f]=currentFront(s,location)??[];
   if(f&&id===front&&f.campaign===k&&f.owner===foe)seats[id]={...f,owner:org};
  }
  if(Object.keys(seats).length)return {...s,militaryFronts:{...s.militaryFronts,...seats}};
 }
 return s;
}

// Reuse the actual court, officers, delegates, health and desk checks.
// Only actions concerning this particular live truce get the exception.
export function negotiatingParty(s,id){
 const normal=party(s,id);
 if(normal||!s.conquest||!s.diplomacy)return normal;
 const h=courtAt(s,id);
 if(!h?.atSeat||s.diplomacy.capitals[h.org]!==h.province)return;
 const foe=currentFront(s,h.location)?.[1].owner;
 if(!foe)return;
 const view=parleyView(s,h.org,foe);
 if(view===s)return;
 const p=party(view,id);
 if(p)return {...p,parley:foe};
}
export function permittedLetter(s,h,m){
 return !h.parley||!!m&&m.term==='truce'&&pair(m,h.org,h.parley)&&live(s,m);
}
