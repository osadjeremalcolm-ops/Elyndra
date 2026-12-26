// Couriers have no personal passwords, powers, invitations or private maps.
// Only ordinary public walking targets carry official correspondence.
import {jurisdictionAt,publicBorderRoad} from './political-geography.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {guardedSite} from './territorial-conditions.mjs';
import {inspectionSeconds} from './border-policy.mjs';
import {maintainedRoad} from './estate-service.mjs';
import {targetValues} from './validation-targets.mjs';

export function publicWalk(s,t){
 if(!publicBorderRoad(s,t))return false;
 const r=t.travel;
 return Object.keys(t).every(k=>['location','progress','travel'].includes(k))&&
  Object.keys(r).every(k=>['to','seconds','requires','cost'].includes(k))&&
  !r.cost&&Number.isSafeInteger(r.seconds)&&r.seconds>0&&
  (!r.requires||r.requires.every(k=>k==='walk'));
}
const better=(a,b)=>!b||a.seconds<b.seconds||a.seconds===b.seconds&&a.legs<b.legs;

// One local snapshot for simultaneous inquiries. Rebuild for a new dispatch
// or world tick. No route, target or intermediate site enters a receipt.
export function diplomaticNetwork(s){
 const provinces=s.politicalGeography?.provinces??{},time=s.time??0;
 const seats=new Map(Object.entries(provinces).map(([k,p])=>[k,p.seat]));
 const sites=new Map(),edges=new Map();
 function site(location){
  if(!sites.has(location)){
   const j=jurisdictionAt(s,location),region=regionAt(s,location);
   sites.set(location,j&&!j.occupied&&!annihilatedLocation(s,location)&&
    terrainCondition(s,region)>0&&!guardedSite(s,location)?{world:s.worldScopes?.[region]?.parent}:null);
  }
  return sites.get(location);
 }
 if(seats.size&&s.targets)for(const t of targetValues(s)){
  if(!publicWalk(s,t))continue;
  const from=t.location,{to,seconds}=t.travel,a=site(from),b=site(to);
  if(!a||!b||a.world&&b.world&&a.world!==b.world)continue;
  const saved=maintainedRoad(s,t)?Math.floor(seconds/10):0;
  const delay=s.politicalGeography.orders?inspectionSeconds(s,from,to):0;
  if(!edges.has(from))edges.set(from,[]);
  edges.get(from).push({to,seconds:seconds-saved+delay});
 }
 return function routesFrom(k){
  const start=seats.get(k),result=new Map();
  if(!edges.has(start))return result;
  const best=new Map([[start,{seconds:0,legs:0}]]),pending=new Set([start]);
  while(pending.size){
   let from;
   for(const location of pending)if(better(best.get(location),best.get(from)))from=location;
   pending.delete(from);
   const distance=best.get(from);
   for(const edge of edges.get(from)??[]){
    const next={seconds:distance.seconds+edge.seconds,legs:distance.legs+1};
    if(!Number.isSafeInteger(time+next.seconds)||!better(next,best.get(edge.to)))continue;
    best.set(edge.to,next);
    pending.add(edge.to);
   }
  }
  for(const [j,seat] of seats)if(seat!==start&&best.has(seat))result.set(j,best.get(seat));
  return result;
 };
}
export const diplomaticRoutes=(s,k)=>diplomaticNetwork(s)(k);
export const diplomaticRoute=(s,k,j)=>diplomaticRoutes(s,k).get(j);
