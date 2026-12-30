// A directional, time-limited inspection. Customs charges remain in the
// goods ledger. Ordinary passage is still possible for every traveller.
import {provinceAt,jurisdictionAt,borderNeighbours,publicBorderRoad} from './political-geography.mjs';
import {localDesk,present} from './family-support.mjs';
import {militaryHostile,militaryRivalry,militaryTreaty} from './military-territory.mjs';
import {regionAt,terrainCondition,worldAnnihilated} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';

const day=86400,term=3*day,delay=300,issueTime=300;
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,fields)=>record(x)&&Object.keys(x).every(k=>fields.includes(k));
const protectedPassage=(s,a,b)=>['trade','alliance','truce'].some(kind=>militaryTreaty(s,a,b,kind));
const current=(s,order)=>order&&order.issued<=s.time&&s.time-order.issued<term;

// A lost crossing suspends enforcement without invalidating an order on file.
function operative(s,loc,authority=jurisdictionAt(s,loc)){
 const region=regionAt(s,loc);
 return authority&&!authority.occupied&&!worldAnnihilated(s,region)&&terrainCondition(s,region)>0;
}
function hasCrossing(s,from,to){
 const p=s.politicalGeography.provinces;
 return targetValues(s,'travel').some(t=>publicBorderRoad(s,t)&&p[from].locations.includes(t.location)&&
  p[to].locations.includes(t.travel.to)&&operative(s,t.location)&&operative(s,t.travel.to));
}

function officerSeat(s,id){
 if(!s.politicalGeography||!s.economy?.balances||!own(s.actors,id))return;
 const location=s.actors[id].location,seat=jurisdictionAt(s,location);
 if(!seat||seat.seat!==location||!operative(s,location,seat))return;
 const o=s.organisations[seat.sovereign],m=o?.members[id];
 if(!m||!o.roles[m.role].permissions.some(x=>x==='appoint'||x==='command')||
    !present(s,id)||!localDesk(s,id))return;
 return seat;
}

// Evaluate at departure against the effective border and the issuing seat.
// No authority over military occupation, concealed paths or native traversal.
export function inspectionSeconds(s,fromLocation,toLocation){
 const g=s?.politicalGeography;
 if(!g)return 0;
 const to=provinceAt(s,toLocation),orders=g.orders[to];
 if(!to||!own(g.orders,to))return 0;
 const from=provinceAt(s,fromLocation),order=orders[from];
 if(!from||!own(orders,from)||!current(s,order))return 0;
 const a=jurisdictionAt(s,fromLocation),b=jurisdictionAt(s,toLocation);
 if(!operative(s,fromLocation,a)||!operative(s,toLocation,b)||!operative(s,b.seat)||
    b.sovereign!==order.by||a.sovereign===b.sovereign||protectedPassage(s,a.sovereign,b.sovereign))return 0;
 for(const t of targetValues(s,'travel')){
  if(t.location===fromLocation&&t.travel?.to===toLocation&&publicBorderRoad(s,t))return delay;
 }
 return 0;
}

export function validBorderInputs(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&only(x,['kind','province','from'])&&
  ['inspect-border','restore-passage'].includes(x.kind)&&key(x.province)&&key(x.from)&&x.province!==x.from;
}
function decision(s,seat,x){
 const {kind,province,from}=x,g=s.politicalGeography,origin=g.provinces[from],order=g.orders[province]?.[from];
 if(!origin||seat.province!==province||origin.sovereign===seat.sovereign)return;
 if(kind==='restore-passage'){
  if(current(s,order)&&order.by===seat.sovereign&&order.issued+term>s.time+issueTime)
   return 'End inspections on arrivals from '+origin.name;
  return;
 }
 if(current(s,order)||protectedPassage(s,seat.sovereign,origin.sovereign)||
    s.time>Number.MAX_SAFE_INTEGER-term-issueTime||!hasCrossing(s,from,province))return;
 return 'Inspect arrivals from '+origin.name+' for three days · five minutes per crossing';
}
export function prepareBorder(s,q,t){
 const fail={reason:'border-authority-unavailable'};
 if(!validBorderInputs(q)||t?.enterprise?.personal!==true||t!==s.targets[q.targetId]||localDesk(s,q.actorId)!==q.targetId)return fail;
 const seat=officerSeat(s,q.actorId),x=q.inputs;
 if(!seat||seat.province!==x.province||!borderNeighbours(s,seat.province).includes(x.from))return fail;
 const summary=decision(s,seat,x);
 return summary?{...x,by:seat.sovereign,summary,coinDelta:0,action:{seconds:issueTime,cost:0,dc:0}}:fail;
}
export function applyBorder(n,q,p){
 const {kind,province,from,by,summary:name}=p,book=n.politicalGeography.orders;
 const result={kind,province,from,name,coinDelta:0};
 if(kind==='restore-passage'){
  delete book[province][from];
  if(!Object.keys(book[province]).length)delete book[province];
  return result;
 }
 if(!own(book,province))book[province]={};
 book[province][from]={issued:n.time,by,officer:q.actorId};
 return {...result,inspectionSeconds:delay,expires:n.time+term};
}
export function borderChoices(s,id){
 const seat=officerSeat(s,id);if(!seat)return [];
 const province=seat.province,out=[];
 for(const from of borderNeighbours(s,province)){
  const order=s.politicalGeography.orders[province]?.[from];
  const x={kind:current(s,order)?'restore-passage':'inspect-border',province,from};
  if(decision(s,seat,x))out.push(x);
 }
 return out;
}
export function borderGoals(s,id){
 const a=s.actors[id];
 if(a?.controller!=='world'||!a.agency||!s.politicalGeography)return [];
 const g=s.politicalGeography,traits=a.agency.personality;
 if(!Object.keys(g.orders).length&&!s.politics?.rivalries?.length)return [];
 // Only use bilateral decisions and campaigns involving the officer's own
 // sovereign. A foreign army's location, stores or plans are never consulted.
 return borderChoices(s,id).filter(x=>{
  const here=g.provinces[x.province].sovereign,there=g.provinces[x.from].sovereign;
  if(x.kind==='restore-passage'){
   const order=g.orders[x.province][x.from];
   return protectedPassage(s,here,there)||!militaryRivalry(s,here,there)&&s.time-order.issued>=day;
  }
  return Object.values(s.militaryCampaigns??{}).some(w=>militaryHostile(s,w,here,there))||
   militaryRivalry(s,here,there)&&traits.caution+traits.diligence>=110;
 });
}
export function validateBorderPolicy(s){
 const g=s.politicalGeography;if(!g)return;
 const fail=()=>{throw Error('invalid border order');};
 if(!record(g.orders))fail();
 for(const [to,orders] of Object.entries(g.orders)){
  if(!own(g.provinces,to)||!record(orders)||!Object.keys(orders).length)fail();
  const neighbours=borderNeighbours(s,to),authority=g.provinces[to].sovereign;
  for(const [from,x] of Object.entries(orders)){
   if(!neighbours.includes(from)||g.provinces[from].sovereign===authority||
      !only(x,['by','officer','issued'])||x.by!==authority||!key(x.officer)||!own(s.actors,x.officer)||
      !Number.isSafeInteger(x.issued)||x.issued<0||x.issued>s.time||x.issued>Number.MAX_SAFE_INTEGER-term)fail();
  }
 }
}
