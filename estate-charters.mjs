// A holding is an obligation between offices on the existing map. It
// neither creates a personal title nor grants a claim on a civilian till.
import {nobleHouse} from './families.mjs';
import {present,localDesk} from './family-support.mjs';
import {regionAt,terrainCondition,worldAnnihilated} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';

const day=86400,grace=14*day;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const map=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const only=(x,keys)=>map(x)&&Object.keys(x).every(k=>keys.includes(k));
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const clauses=['liege','amount','termDays','firstDays'];
const fields=[...clauses,'since','paused','paid','served','remitted','petition','lastPetition','road','service','amendment','lastOffer'];
const terms=x=>key(x.liege)&&integer(x.amount,1,1000000)&&integer(x.termDays,30,730)&&integer(x.firstDays,1,x.termDays);
const governs=p=>p.administration??p.sovereign;
function operative(s,p,fronts=true){
 if(fronts&&jurisdictionAt(s,p.seat)?.occupied)return false;
 const region=regionAt(s,p.seat);
 return !worldAnnihilated(s,region)&&terrainCondition(s,region)>0;
}
function holding(s,k){
 const p=s.politicalGeography?.provinces;
 return own(p,k)?p[k]:undefined;
}
export function registerEstates(s,x){
 if(!only(x,['version','grants'])||x.version!==1||!map(x.grants)||!Object.keys(x.grants).length||
    !s.politicalGeography||s.economy?.currencyUnit!=='copper'||!s.economy.circulation?.enterprises?.mobility)
  throw Error('invalid estate registration');
 const {grants}=s.estateCharters??={version:1,grants:{}};
 for(const [province,v] of Object.entries(x.grants)){
  if(!key(province)||own(grants,province)||!only(v,clauses)||!terms(v))throw Error('invalid charter terms');
  grants[province]={...v,since:s.time,paused:0,paid:0,served:0,remitted:0};
 }
 validateEstates(s);
 return {holdings:Object.keys(x.grants).length};
}
// Accrual is derived in constant time. A quiet century never schedules
// a century of transfers. Only a committed action can clear an instalment.
export function estateLedger(s,province){
 const g=s.estateCharters?.grants;
 if(!own(g,province))return;
 const grant=g[province],p=holding(s,province),court=holding(s,grant.liege);
 if(!p||!court)return;
 const active=operative(s,p)&&operative(s,court),elapsed=s.time-grant.since-grant.paused;
 const settled=grant.paid+grant.served+grant.remitted,period=grant.termDays*day,first=grant.firstDays*day;
 const termsAt=t=>t<first?0:1+Math.floor((t-first)/period);
 const accrued=termsAt(elapsed),due=accrued-settled,overdue=Math.max(0,termsAt(elapsed-grace)-settled);
 return {province,grant,active,house:governs(p),liege:governs(court),seat:p.seat,court:court.seat,
  settled,elapsed,accrued,due,overdue,next:first+period*accrued-elapsed,
  standing:!active?'suspended':overdue?'in arrears':due?'due':settled?'in good standing':'current'};
}
export function pauseEstates(s,n){
 if(!s.estateCharters||s.time===n.time)return;
 // Occupation requires a territorial front. Check this once per cut,
 // still consulting both physical seats even in peacetime.
 const fronts=Object.keys(s.militaryFronts??{}).length>0;
 for(const [k,g] of Object.entries(s.estateCharters.grants)){
  if(operative(s,holding(s,k),fronts)&&operative(s,holding(s,g.liege),fronts))continue;
  // The engine may share an unchanged book with the source snapshot.
  if(n.estateCharters===s.estateCharters)n.estateCharters=structuredClone(s.estateCharters);
  n.estateCharters.grants[k].paused+=n.time-s.time;
 }
}
export function estateOfficer(s,id,l,side='house',permission='treasury'){
 if(!l?.active||!own(s.actors,id)||s.actors[id].location!==(side==='house'?l.seat:l.court))return false;
 const org=s.organisations[l[side]],member=org?.members[id];
 return !!member&&org.roles[member.role]?.permissions.includes(permission)&&
  !own(s.organisations[side==='house'?l.liege:l.house].members,id)&&present(s,id)&&!!localDesk(s,id);
}
export function estateFunds(s,org){
 const amount=s.economy?.balances?.[org]??0;
 return Math.max(0,amount-(s.organisations[org]?.livelihood?.coinReserve??0));
}
export function validateEstates(s){
 if(!own(s,'estateCharters'))return;
 const x=s.estateCharters;
 if(!only(x,['version','grants'])||x.version!==1||!map(x.grants)||!Object.keys(x.grants).length||
    !s.politicalGeography||s.economy?.currencyUnit!=='copper'||!s.economy.circulation?.enterprises?.mobility)
  throw Error('invalid estate register');
 const links=new Map();
 for(const [k,g] of Object.entries(x.grants)){
  if(!key(k)||!only(g,fields)||!terms(g)||!integer(g.since,0,s.time)||!integer(g.paused,0,s.time-g.since)||
     ![g.paid,g.served,g.remitted].every(v=>integer(v)))throw Error('invalid charter account');
  const p=holding(s,k),court=holding(s,g.liege);
  if(!p||!court||p.sovereign!==court.sovereign||!p.administration||p.administration===p.sovereign||
     !['estate','district','province','frontier'].includes(p.kind??'province')||
     !Object.entries(s.families??{}).some(([family,f])=>f.organisation===p.administration&&nobleHouse(s,family))||
     governs(court)!==court.sovereign&&!own(x.grants,g.liege)||
     !own(s.economy.balances,p.administration)||!own(s.economy.balances,governs(court)))
   throw Error('invalid charter authority');
  const l=estateLedger(s,k);
  if(!integer(l.settled)||l.due<0)throw Error('unearned estate credit');
  const parents=links.get(l.house)??new Set();
  parents.add(l.liege);links.set(l.house,parents);
 }
 // Check organisations, not just seats. Two manors of the same family
 // cannot be used to route an obligation back to that family.
 const finished=new Set(),open=new Set();
 function visit(org){
  if(open.has(org))throw Error('circular vassalage');
  if(finished.has(org))return;
  open.add(org);
  for(const to of links.get(org)??[])visit(to);
  open.delete(org);finished.add(org);
 }
 for(const org of links.keys())visit(org);
}
