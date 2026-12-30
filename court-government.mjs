// Public business belongs to the civil seat. A seat is neither a new
// organisation nor a criminal court. Succession changes who can sign.
import {jurisdictionAt,provinceAt,publicBorderRoad} from './political-geography.mjs';
import {localDesk,present} from './family-support.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';
import {populationAdult} from './population.mjs';
import {racialAdultYears} from './species.mjs';
import {orderSubjects,petitionGround,orderByKind} from './court-orders.mjs';
import {recordsGround,validateRecords} from './court-records.mjs';
import {commissioned,validateMandate} from './court-mandates.mjs';

export const week=7*86400;
export const subjects=[...orderSubjects,'records'];
export const forms={crown:'Royal court',house:'House court',assembly:'Commons assembly',confederacy:'Confederate council',council:'Town council'};
export const own=(x,k)=>!!x&&Object.hasOwn(x,k);
export const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','prototype','constructor'].includes(x);
const map=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export const only=(x,fields)=>map(x)&&Object.keys(x).every(k=>fields.includes(k));
const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const permissions=(s,org,id)=>{
 const o=s.organisations[org],m=o.members[id];
 return m?o.roles[m.role]?.permissions??[]:[];
};
export const binding=c=>c.form==='assembly'||c.form==='confederacy';
export const cases=c=>Object.values(c?.docket??{});
export const recordKey=(subject,loc)=>subject+'@'+loc;
export const pending=(s,d)=>!!d&&!own(d,'closed')&&s.time>=d.arrives&&s.time<d.expires;
export const openAt=d=>d.heardAt+(d.urgent?600:3600);
export const ground=(s,k,loc,subject)=>subject==='records'?recordsGround(s,k,loc):petitionGround(s,k,loc,subject);
export function registerGovernment(s,x){
 if(!only(x,['version','seats'])||x.version!==1||!map(x.seats)||!Object.keys(x.seats).length)
  throw Error('invalid court registration');
 const {seats}=s.courtGovernment??={version:1,seats:{}};
 for(const [k,v] of Object.entries(x.seats)){
  if(!key(k)||own(seats,k)||!only(v,['form','delegations']))throw Error('invalid court seat');
  seats[k]=structuredClone(v);
 }
 validateGovernment(s);
 // Recognition requires a real, local representative at enactment.
 // Absence later never silently erases that body's place at council.
 for(const k in x.seats){
  const p=s.politicalGeography.provinces[k];
  for(const org of seats[k].delegations??[]){
   if(!Object.keys(s.organisations[org].members).some(id=>s.actors[id]?.location===p.seat&&
      permissions(s,org,id).includes('appoint')&&present(s,id)))throw Error('unrepresented institution');
  }
 }
 return {seats:Object.keys(x.seats).length};
}
export function usable(s,location){
 return !jurisdictionAt(s,location)?.occupied&&!annihilatedLocation(s,location)&&terrainCondition(s,regionAt(s,location))>0;
}
export function courtAt(s,id){
 if(!s.courtGovernment||!own(s.actors,id))return;
 const location=s.actors[id].location,province=provinceAt(s,location),seats=s.courtGovernment.seats;
 if(!own(seats,province))return;
 const p=s.politicalGeography.provinces[province];
 return {location,province,org:p.administration??p.sovereign,atSeat:location===p.seat,p,c:seats[province]};
}
export function officer(s,id,h){
 if(!h?.atSeat||!permissions(s,h.org,id).includes('appoint'))return false;
 return adult(s,id)&&present(s,id)&&!!localDesk(s,id)&&usable(s,h.location);
}
export function adult(s,id){
 const a=s.actors[id],l=s.lifecycles?.[id];
 return !!a?.living&&populationAdult(s,id)&&(!l||l.ageSeconds+s.time-l.registeredAt>=racialAdultYears(a.living,s)*365*86400);
}
export function delegation(s,id,h){
 if(!h.atSeat||!adult(s,id)||!present(s,id)||officer(s,id,h))return;
 if(commissioned(s,id,h.province))return h.org;
 return h.c.delegations?.find(org=>permissions(s,org,id).includes('appoint'));
}
// An individual cannot acquire extra votes by holding several offices.
// Count each institution once and recheck authority at the decision.
export function tally(s,h,d){
 let yes=0,no=0,forwards=0,against=0;
 for(const v of d.voices){
  if(v.org){
   const seat=courtAt(s,v.by);
   if(seat?.province!==h.province||delegation(s,v.by,seat)!==v.org)continue;
   if(v.support)yes++;else no++;
  }else if(v.support)forwards++;else against++;
 }
 const approved=!binding(h.c)||yes+no>=2&&yes>no;
 return {yes,no,forwards,against,approved};
}
// A courier needs public walking legs in both directions. Never infer a
// link from proximity, a private gate or a route known only to one actor.
export function dispatchDelay(s,h){
 if(h.atSeat)return {out:0,back:0};
 let out=Infinity,back=Infinity;
 for(const t of targetValues(s,'travel')){
  const r=t.travel;
  if(!r||!publicBorderRoad(s,t)||r.journey||t.affiliation||r.cost||r.requires?.some(k=>k!=='walk'))continue;
  if(t.location===h.location&&r.to===h.p.seat)out=Math.min(out,r.seconds);
  if(t.location===h.p.seat&&r.to===h.location)back=Math.min(back,r.seconds);
 }
 if(Number.isSafeInteger(out+back))return {out,back};
}
export function reservedByCourt(s,x){
 if(!s.courtGovernment||!own(orderByKind,x?.kind))return false;
 const subject=orderByKind[x.kind],loc=s.civilianSettlements?.[x.district??x.settlement]?.location;
 const k=subject==='passage'?x.province:provinceAt(s,loc),c=s.courtGovernment.seats[k];
 if(!c||subject==='grant'&&x.org!==jurisdictionAt(s,loc)?.administration)return false;
 return cases(c).some(d=>{
  if(d.subject!==subject)return false;
  if(subject==='passage'){
   if(x.from!==d.inspection.from||d.inspection.issued!==s.politicalGeography.orders[k]?.[x.from]?.issued)return false;
  }else if(d.location!==loc)return false;
  // A binding refusal cannot be bypassed through a second menu in
  // the same session. Ordinary individual claims never need a hearing.
  return pending(s,d)||binding(c)&&d.outcome==='declined'&&s.time<d.expires;
 });
}
function validateCase(s,k,c,name,d,refs){
 const p=s.politicalGeography.provinces[k],actor=id=>key(id)&&own(s.actors,id);
 const fail=()=>{throw Error('invalid court petition');};
 if(!only(d,['ref','by','subject','location','opened','arrives','back','expires','urgent','voices','heard','heardAt','closed','outcome','decidedBy','inspection'])||
    !subjects.includes(d.subject)||!p.locations.includes(d.location)||name!==recordKey(d.subject,d.location)||
    !actor(d.by)||!int(d.ref,1,s.revision)||refs.has(d.ref)||!int(d.opened,0,s.time)||
    !int(d.arrives,d.opened,Number.MAX_SAFE_INTEGER-week)||!int(d.back,0,Number.MAX_SAFE_INTEGER-d.expires)||
    d.expires!==d.arrives+week||typeof d.urgent!=='boolean'||!Array.isArray(d.voices)||
    (d.location===p.seat?d.arrives!==d.opened||d.back!==0:d.arrives<=d.opened||!d.back))fail();
 if((d.subject==='passage')!==own(d,'inspection')||own(d,'inspection')&&
   (!only(d.inspection,['from','issued'])||!key(d.inspection.from)||!own(s.politicalGeography.provinces,d.inspection.from)||
    d.inspection.from===k||!int(d.inspection.issued,0,d.opened)))fail();
 refs.add(d.ref);
 const closed=own(d,'closed'),heard=own(d,'heard');
 if(heard!==own(d,'heardAt')||heard&&(!actor(d.heard)||d.by===d.heard||!int(d.heardAt,d.arrives,Math.min(s.time,d.expires-1))))fail();
 if(closed!==own(d,'outcome')||closed!==own(d,'decidedBy')||closed&&(!actor(d.decidedBy)||
    !int(d.closed,d.arrives,Math.min(s.time,d.expires-1))||
    (d.outcome==='withdrawn'?d.decidedBy!==d.by:!['granted','declined'].includes(d.outcome)||!heard||d.closed<openAt(d)||d.decidedBy===d.by)))fail();
 const bodies=new Set(),voters=new Set();
 for(const v of d.voices){
  if(!heard||!only(v,['by','org','at','support'])||!actor(v.by)||v.by===d.by||v.by===d.decidedBy||voters.has(v.by)||
     !int(v.at,d.heardAt,Math.min(s.time,d.expires-1,d.closed??Infinity))||typeof v.support!=='boolean')fail();
  voters.add(v.by);
  if(own(v,'org')){
   if(!key(v.org)||![p.administration??p.sovereign,...(c.delegations??[])].includes(v.org)||bodies.has(v.org))fail();
   bodies.add(v.org);
  }
 }
}
export function validateGovernment(s){
 if(!own(s,'courtGovernment'))return;
 const x=s.courtGovernment,refs=new Set();
 if(!only(x,['version','seats'])||x.version!==1||!map(x.seats)||!Object.keys(x.seats).length||
    !s.politicalGeography||!s.economy?.circulation?.enterprises?.political||s.economy.currencyUnit!=='copper')
  throw Error('invalid court government');
 for(const [k,c] of Object.entries(x.seats)){
  const p=s.politicalGeography.provinces[k],org=p?.administration??p?.sovereign;
  if(!key(k)||!p||!own(s.economy.balances,org)||!only(c,['form','delegations','docket','records','mandate'])||
   !key(c.form)||!own(forms,c.form)||c.form==='house'&&!p.administration||
   own(c,'delegations')&&(!Array.isArray(c.delegations)||c.delegations.length>8||new Set(c.delegations).size!==c.delegations.length||
    c.delegations.some(o=>!key(o)||org===o||!own(s.organisations,o)||!own(s.world.entities,o)))||
   binding(c)&&!(c.delegations?.length>=2)||own(c,'docket')&&!map(c.docket))throw Error('invalid court constitution');
  for(const [name,d] of Object.entries(c.docket??{}))validateCase(s,k,c,name,d,refs);
  validateMandate(s,k);validateRecords(s,k);
 }
}
