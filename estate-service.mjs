// Two hours of paid public road work can discharge one outstanding term.
// Public travel uses only the maintained pair of actual walking targets.
import {estateLedger,estateOfficer,estateFunds} from './estate-charters.mjs';
import {publicBorderRoad,jurisdictionAt} from './political-geography.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {localDesk,present} from './family-support.mjs';
import {lightWorkAvailable} from './subsistence-work.mjs';
import {prepareShiftEffort} from './physical-health.mjs';
import {targetEntries} from './validation-targets.mjs';

const day=86400,hour=3600,week=7*day,benefit=30*day,commission=300,max=Number.MAX_SAFE_INTEGER;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const range=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const target=(s,k)=>key(k)&&own(s.targets,k)?s.targets[k]:undefined;
const walk=(s,t)=>publicBorderRoad(s,t)&&!t.travel.journey&&!t.affiliation&&!t.travel.cost&&
 (!t.travel.requires?.length||t.travel.requires.every(r=>r==='walk'));
const accessible=(s,loc)=>!annihilatedLocation(s,loc)&&terrainCondition(s,regionAt(s,loc))>0&&!jurisdictionAt(s,loc)?.occupied;
function pair(s,r,seat){
 const t=target(s,r.route),b=target(s,r.reverse);
 return walk(s,t)&&walk(s,b)&&t.location===seat&&t.travel.to===b.location&&b.travel.to===seat;
}
const usable=(s,w,seat)=>pair(s,w,seat)&&accessible(s,seat)&&accessible(s,s.targets[w.route].travel.to);
const title=(s,w)=>'Public road to '+(s.world.entities[s.targets[w.route].travel.to]?.name??'the neighbouring district');
const maintained=(s,r)=>!!r&&r.completed<=s.time&&s.time-r.completed<benefit;
export function maintainedRoad(s,t){
 if(!s?.estateCharters||!walk(s,t))return false;
 for(const province in s.estateCharters.grants){
  const r=s.estateCharters.grants[province].road;
  if(!maintained(s,r)||s.targets[r.route]!==t&&s.targets[r.reverse]!==t)continue;
  if(usable(s,r,s.politicalGeography.provinces[province].seat))return true;
 }
 return false;
}
export function serviceOpen(s,l){
 const w=l?.grant.service;
 return !!w&&w.opened<=s.time&&s.time-w.opened<week;
}
const working=(s,l)=>l.active&&l.due>0&&serviceOpen(s,l)&&l.grant.service.term===l.settled+1&&
 s.time+(l.grant.service.first?1:2)*hour<=l.grant.service.opened+week&&usable(s,l.grant.service,l.seat)&&estateFunds(s,l.house)>=1;
export function serviceView(s,l){
 if(!l)return;
 const {service:w,road:r}=l.grant;
 if(serviceOpen(s,l)&&pair(s,w,l.seat))return {name:title(s,w),remaining:w.first?1:2,wage:1,expires:w.opened+week,paused:!working(s,l)};
 if(maintained(s,r)&&usable(s,r,l.seat))return {name:title(s,r),maintainedUntil:r.completed+benefit};
}

export function validService(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!key(x?.province))return false;
 if(x.kind==='commission-service')return exact(x,['kind','province','route'])&&key(x.route);
 return x.kind==='estate-service'&&exact(x,['kind','province']);
}
function worker(s,id,l){
 const o=s.organisations[l.house],m=o.members[id];
 return s.actors[id]?.location===l.seat&&present(s,id)&&localDesk(s,id)&&lightWorkAvailable(s,id)&&
  (!m||!o.roles[m.role].permissions.some(x=>x==='appoint'||x==='treasury'))&&
  Number.isSafeInteger(s.economy.balances[id]+1)&&!prepareShiftEffort(s,id,{effort:'light'},{seconds:hour,cost:0}).reason;
}
function canCommission(s,id,l){
 // An expired project leaves the term payable. Its lost shift cannot be
 // repeatedly sold by tendering the same term to a fresh crew.
 return l.active&&l.due>0&&!serviceOpen(s,l)&&l.grant.service?.term!==l.settled+1&&
  !maintained(s,l.grant.road)&&s.time<=max-commission-week-benefit&&
  estateOfficer(s,id,l)&&estateFunds(s,l.house)>=2;
}
function routeOffer(s,l,route,roads){
 const t=target(s,route);
 if(!walk(s,t)||t.location!==l.seat)return;
 const reverse=roads.find(([k,b])=>key(k)&&b.location===t.travel.to&&b.travel?.to===l.seat&&walk(s,b))?.[0];
 if(!reverse||!usable(s,{route,reverse},l.seat))return;
 // Adjoining estates cannot tender the same crossing from opposite ends.
 for(const g of Object.values(s.estateCharters.grants)){
  const r=serviceOpen(s,{grant:g})?g.service:maintained(s,g.road)?g.road:undefined;
  if(r&&[r.route,r.reverse].some(k=>k===route||k===reverse))return;
 }
 return {kind:'commission-service',province:l.province,route,reverse,term:l.settled+1,
  summary:'Commission two paid shifts · '+title(s,{route}),coinDelta:0,action:{seconds:commission,cost:0,dc:0}};
}
function shift(s,id,l){
 const w=l.grant.service;
 if(!working(s,l)||id===w.officer||!worker(s,id,l))return;
 // The opening and shift count make re-quoting safe for tied workers.
 return {kind:'estate-service',province:l.province,opened:w.opened,term:w.term,shift:w.first?2:1,
  summary:'Maintain the road for one hour · 1 copper',coinDelta:1,effort:'light',action:{seconds:hour,cost:0,dc:0}};
}
export function prepareService(s,q){
 const fail={reason:'estate-service-unavailable'};
 if(!validService(q))return fail;
 const id=q.actorId,x=q.inputs,l=estateLedger(s,x.province);
 if(!l||!q.targetId||q.targetId!==localDesk(s,id))return fail;
 if(x.kind==='estate-service')return shift(s,id,l)??fail;
 return canCommission(s,id,l)&&routeOffer(s,l,x.route,targetEntries(s))||fail;
}
export function applyService(n,q,p){
 const {province,kind,coinDelta,term}=p,l=estateLedger(n,province),g=l.grant,id=q.actorId;
 const result={kind,province,coinDelta,wage:1,completed:false};
 if(!l.active||!l.due||term!==l.settled+1)throw Error('stale estate service');
 if(kind==='commission-service'){
  if(g.service?.term===term||maintained(n,g.road)||estateFunds(n,l.house)<2)throw Error('stale estate commission');
  const w=g.service={route:p.route,reverse:p.reverse,officer:id,opened:n.time,term};
  return {...result,name:title(n,w),remaining:2,expires:n.time+week};
 }
 const w=g.service,b=n.economy.balances;
 if(!w||w.opened!==p.opened||w.term!==term||p.shift!==(w.first?2:1)||n.time-hour<(w.first?.at??w.opened))
  throw Error('overlapping estate service');
 if(n.time>w.opened+week||id===w.officer||estateFunds(n,l.house)<1||!Number.isSafeInteger(b[id]+1))
  throw Error('stale estate shift');
 b[l.house]--;b[id]++;
 const name=title(n,w);
 if(!w.first){
  w.first={actor:id,at:n.time};
  return {...result,name,remaining:1,expires:w.opened+week};
 }
 g.road={route:w.route,reverse:w.reverse,completed:n.time};
 delete g.service;g.served++;
 return {...result,name,remaining:0,completed:true,maintainedUntil:n.time+benefit};
}
export function serviceChoices(s,id,l){
 if(!l?.active||!l.due||s.actors[id]?.location!==l.seat)return [];
 if(serviceOpen(s,l))return shift(s,id,l)?[{kind:'estate-service',province:l.province}]:[];
 if(!canCommission(s,id,l))return [];
 const roads=targetEntries(s).filter(([,t])=>t.travel&&(t.location===l.seat||t.travel.to===l.seat));
 return roads.filter(([k])=>routeOffer(s,l,k,roads)).map(([route])=>({kind:'commission-service',province:l.province,route}));
}
function willing(s,id,l){
 const a=s.actors[id],h=a.living?.health;
 return a.controller==='world'&&a.agency?.personality.diligence>=35&&!!h&&h.hp*2>=h.maxHp&&
  (h.stamina===undefined||h.stamina>=h.maxStamina/3)&&worker(s,id,l);
}
export function serviceGoals(s,id,l){
 const a=s.actors[id];
 if(!l?.active||!l.due||a?.controller!=='world'||!a.agency||a.location!==l.seat)return [];
 const {diligence,compassion}=a.agency.personality;
 if(serviceOpen(s,l))return willing(s,id,l)?serviceChoices(s,id,l):[];
 if(l.overdue||l.grant.amount<2||diligence+compassion<100||!canCommission(s,id,l))return [];
 // A willing candidate still needs to choose and complete each shift.
 if(!Object.keys(s.actors).some(k=>s.actors[k].location===l.seat&&willing(s,k,l)))return [];
 return serviceChoices(s,id,l).slice(0,1);
}
export function validateService(s,l){
 const g=l.grant,w=g.service,r=g.road;
 const fail=()=>{throw Error('invalid estate service');};
 const earliest=term=>g.since+(g.firstDays+(term-1)*g.termDays)*day+commission;
 if(own(g,'road')!==(g.served>0))fail();
 if(own(g,'road')&&(!exact(r,['route','reverse','completed'])||!pair(s,r,l.seat)||
  !range(r.completed,earliest(g.served)+2*hour,Math.min(s.time,max-benefit))))fail();
 if(!own(g,'service'))return;
 const fields=['route','reverse','officer','opened','term'];
 if(!exact(w,own(w,'first')?[...fields,'first']:fields)||!pair(s,w,l.seat)||
  !key(w.officer)||!own(s.actors,w.officer)||!range(w.term,g.served+1,l.settled+1)||
  !range(w.opened,Math.max(earliest(w.term),r?r.completed+benefit+commission:0),Math.min(s.time,max-week-benefit))||
  serviceOpen(s,l)&&(w.term!==l.settled+1||!l.due))fail();
 if(own(w,'first')){
  const x=w.first;
  if(!exact(x,['actor','at'])||!key(x.actor)||!own(s.actors,x.actor)||x.actor===w.officer||
     !range(x.at,w.opened+hour,Math.min(s.time,w.opened+week)))fail();
 }
}
