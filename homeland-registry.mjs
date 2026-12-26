// A homeland is a network of places where a practice is kept. A seat
// may be shared with other traditions, even under a different sovereign.
import {createHash} from 'node:crypto';
import {homelandPlaces,reservedHomelands} from './homeland-places.mjs';
import {peopleProfile} from './species.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {guardedSite} from './territorial-conditions.mjs';
import {jurisdictionAt} from './political-geography.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const text=(x,max)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=max;
const invalid=()=>{throw Error('invalid cultural homeland')};
const roles=['heartland','shared','frontier','diaspora','lost-seat'];
const key=x=>/^[a-z][a-z0-9-]{0,47}$/.test(x)&&!['constructor','prototype'].includes(x);
export const homelandFact=(site,id)=>'fact-culture-homeland-'+createHash('sha256')
 .update(JSON.stringify([site,id])).digest('hex').slice(0,32);
export const knowsHomeland=(s,id,site,k)=>!!s.actors[id]?.knowledge?.includes(homelandFact(site,k));

export function validateHomelands(s){
 if(!own(s,'culturalHomelands'))return;
 const rows=s.culturalHomelands;
 if(!record(rows)||!Object.keys(rows).length)invalid();
 for(const [id,t] of Object.entries(rows)){
  if(!key(id)||reservedHomelands.includes(id)||/^(seeded-frontier-\d+|place-[a-f0-9]{24})$/.test(id)||!exact(t,['name','peoples','seats'])||
     !text(t.name,100)||!Array.isArray(t.peoples)||t.peoples.length>32||
     t.peoples.some(r=>typeof r!=='string'||!peopleProfile(r,s))||new Set(t.peoples).size!==t.peoples.length||
     !record(t.seats)||!Object.keys(t.seats).length)invalid();
  for(const [site,x] of Object.entries(t.seats)){
   const a=s.world?.entities;
   if(!own(a,site)||['person','actor'].includes(a[site].kind)||own(s.actors,site)||
      s.civilianSettlements?.[site]?.location&&s.civilianSettlements[site].location!==site||!exact(x,['role','institution','custom','tension','anchor'])||
      !roles.includes(x.role)||!text(x.institution,120)||!text(x.custom,480)||!text(x.tension,300)||
      typeof x.anchor!=='string'||!own(a,x.anchor)||
      x.anchor!==site&&![a[x.anchor],a[site]].some((e,i)=>e.links.some(l=>
       l.kind==='entity'&&l.id===(i?x.anchor:site))))invalid();
  }
 }
}
export function registerHomelands(s,input){
 if(!record(input)||!Object.keys(input).length||Object.keys(input).length>32||
    Object.keys(input).some(k=>own(s.culturalHomelands,k)))invalid();
 const culturalHomelands={...s.culturalHomelands,...structuredClone(input)};
 validateHomelands({...s,culturalHomelands});
 s.culturalHomelands=culturalHomelands;
 return Object.keys(input);
}
function cityOf(s,site){
 const e=s.world?.entities?.[site];
 if(e?.kind==='community')return e.links?.find(l=>l.kind==='entity'&&s.world.entities[l.id]?.kind==='city')?.id;
}
export function openTerritory(s,site){
 site=s.civilianSettlements?.[site]?.location??site;
 const city=cityOf(s,site);
 return !!site&&own(s.world?.entities,site)&&[site,city].filter(Boolean).every(k=>
  !annihilatedLocation(s,k)&&terrainCondition(s,regionAt(s,k))>0&&!guardedSite(s,k)&&!jurisdictionAt(s,k)?.occupied);
}
export function fixedSeats(s,site){
 if(!own(s.world?.entities,site))return [];
 site=s.civilianSettlements?.[site]?.location??site;
 const out=homelandPlaces(s,site);
 for(const [id,t] of Object.entries(s.culturalHomelands??{})){
  if(own(t.seats,site))out.push({id,name:t.name,peoples:[...t.peoples],site,...t.seats[site]});
 }
 return out;
}
export function homelandSites(s,site){
 if(!own(s.world?.entities,site))return [];
 site=s.civilianSettlements?.[site]?.location??site;
 const rows=fixedSeats(s,site);
 for(const [id,entry] of Object.entries(s.culturalTerritories?.seats?.[site]??{})){
  const {from,until,tradition}=entry;
  if(rows.some(x=>x.id===id))continue;
  const expired=until!==undefined&&until<=s.time;
  rows.push({...structuredClone(tradition),id,site,from,anchor:site,
   role:expired?'lost-seat':'diaspora',...(until!==undefined?{until}:{}),
   ...(expired?{dormant:true}:{})});
 }
 if(rows.length&&!openTerritory(s,site))return rows.map(x=>({...x,role:'lost-seat',suspended:true}));
 return rows;
}

// This optional GM survey groups the different local versions, including
// the ones across a border. District aliases never add a second town.
// The only headcounts here are individually accepted memberships.
export function homelandMap(s){
 const places=new Map(),traditions=new Map(),polities=new Map();
 for(const site of Object.keys(s.world.entities)){
  if(s.civilianSettlements?.[site]?.location&&s.civilianSettlements[site].location!==site)continue;
  const seats=homelandSites(s,site);
  if(!seats.length)continue;
  const city=cityOf(s,site);
  const j=jurisdictionAt(s,site)??(city&&jurisdictionAt(s,city));
  const region=regionAt(s,site)??(city&&regionAt(s,city)),world=s.worldScopes?.[region]?.parent;
  const place={site,name:s.world.entities[site].name,traditions:seats.map(t=>t.id)};
  if(region)Object.assign(place,{region,world,realm:s.worldScopes[world]?.parent});
  if(city)place.neighbourhoodOf=city;
  if(j){
   const {province,sovereign,controller,administration,occupied}=j;
   Object.assign(place,{province,sovereign,controller,administration,occupied});
   const government=s.world.entities[sovereign];
   if(!polities.has(sovereign))polities.set(sovereign,{id:sovereign,name:government?.name,
    background:government?.summary,provinces:[],traditions:[],places:[]});
   const p=polities.get(sovereign);
   p.places.push(site);
   p.traditions=[...new Set([...p.traditions,...place.traditions])];
   if(!p.provinces.some(x=>x.id===province)){
    const court=s.courtGovernment?.seats[province];
    p.provinces.push({id:province,seat:j.seat,administration,...(court?
     {form:court.form,delegations:[...(court.delegations??[])]}:{})});
   }
  }
  places.set(site,place);
  for(const {id,name,peoples,...seat} of seats){
   if(!traditions.has(id))traditions.set(id,{id,name,peoples:[],seats:[],recognised:0,dissenting:0});
   const t=traditions.get(id);
   t.peoples=[...new Set([...t.peoples,...peoples])];
   const entry=s.culturalTerritories?.seats?.[site]?.[id];
   if(entry)Object.assign(seat,{opened:entry.at,...(entry.established?{established:entry.established.at}:{})});
   t.seats.push(seat);
  }
 }
 for(const [who,list] of Object.entries(s.homelandBelonging?.members??{})){
  if(!s.actors[who]?.living?.health?.hp||s.lifecycles?.[who]?.death||s.reincarnations?.[who]||s.otherworld?.[who]?.released)continue;
  for(const [key,m] of Object.entries(list)){
   const t=traditions.get(key);
   if(t){t.recognised++;if(m.dissent)t.dissenting++;}
  }
 }
 for(const t of traditions.values()){
  t.sovereigns=[...new Set(t.seats.filter(x=>x.role!=='lost-seat').map(x=>places.get(x.site)?.sovereign).filter(Boolean))];
 }
 return {places:[...places.values()],traditions:[...traditions.values()],polities:[...polities.values()]};
}
