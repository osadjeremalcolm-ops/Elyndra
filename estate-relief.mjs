// A petition belongs to the holding. Changing office does not reset its
// deadline, and no issuer can grant an award on their own application.
// Filing, expiry and the interval between requests share the charter clock.
import {estateLedger,estateOfficer,estateFunds} from './estate-charters.mjs';
import {unusedDistinction,verifiedFiling} from './house-counsel.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {serviceOpen} from './estate-service.mjs';
import {localDesk} from './family-support.mjs';
const day=86400,window=14*day,seconds=300;
const kinds=['petition-estate','remit-estate','aid-estate','decline-estate'];
const grounds=['funds','displacement','provisions','arrears'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const exact=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>own(x,k));
export function validRelief(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&exact(x,['kind','province'])&&kinds.includes(x.kind)&&key(x.province);
}
function distress(s,l){
 // The local civilian account remains separate from the house treasury.
 // A fellowship running an independent district cannot finance its lord.
 for(const [k,c] of Object.entries(s.civilianSettlements??{})){
  if(c.location!==l.seat||c.founder!==l.house)continue;
  if(c.displaced)return 'displacement';
  if((s.goods.stocks[k][c.food]??0)<3*dailyCivilian(c).need)return 'provisions';
 }
 if(estateFunds(s,l.house)<l.grant.amount)return 'funds';
}
export function reliefView(s,l){
 if(!l?.active||!l.grant.petition)return;
 // Clearing the arrears closes a claim based only on those arrears. A
 // new term cannot itself be late within the fourteen-day reply window.
 if(l.grant.petition.reason==='distinction'&&(!l.due||l.grant.petition.term!==l.settled+1))return;
 if(l.grant.petition.reason==='arrears'&&!l.overdue)return;
 const remainingSeconds=window-(l.elapsed-l.grant.lastPetition);
 if(remainingSeconds>0)return {reason:l.grant.petition.reason,remainingSeconds};
}
function plan(s,id,l,kind,remaining=seconds){
 if(!l?.active||s.time>Number.MAX_SAFE_INTEGER-remaining)return;
 const {province,house,liege,grant:g}=l,name=s.world.entities[house].name;
 const base={kind,province,coinDelta:0,action:{seconds,cost:0,dc:0}};
 if(kind==='petition-estate'){
  if(!estateOfficer(s,id,l,'house')||
    own(g,'lastPetition')&&l.elapsed-g.lastPetition<Math.max(30,g.termDays)*day)return;
  const reason=distress(s,l)??(l.overdue>0?'arrears':undefined);
  if(reason)return {...base,grounds:reason,summary:'Petition for relief for '+name};
  // Present one completed distinction against a current, unpaid term.
  // Ordinary hardship petitions never spend a student's award.
  const proof=l.due>0&&!serviceOpen(s,l)&&unusedDistinction(s,id,house);
  if(proof)return {...base,grounds:'distinction',distinction:proof,term:l.settled+1,
   summary:'Present an academy distinction for one term of dues for '+name};
  return;
 }
 const petition=reliefView(s,l);
 if(!petition||petition.remainingSeconds<=remaining||g.petition.by===id||!estateOfficer(s,id,l,'liege'))return;
 // Preserve the identity of the request across split waits and re-quotes.
 base.filed=g.lastPetition;
 if(kind==='decline-estate')return {...base,summary:'Decline the petition from '+name};
 if(kind==='remit-estate'){
  if(l.due>0&&!serviceOpen(s,l))return {...base,term:l.settled+1,summary:'Remit one term of dues for '+name};
  return;
 }
 const amount=g.amount*2;
 if(kind==='aid-estate'&&petition.reason!=='distinction'&&petition.reason!=='arrears'&&distress(s,l)&&Number.isSafeInteger(amount)&&
    estateFunds(s,liege)>=amount&&Number.isSafeInteger(s.economy.balances[house]+amount))
  return {...base,amount,summary:'Send '+amount+' copper in aid to '+name};
}
export function prepareRelief(s,q){
 const x=q.inputs;
 return validRelief(q)&&q.targetId&&q.targetId===localDesk(s,q.actorId)&&
  plan(s,q.actorId,estateLedger(s,x.province),x.kind)||{reason:'estate-relief-unavailable'};
}
export function applyRelief(n,q,quote){
 // By settlement time another steward may have used a shared balance
 // or answered this request. Never settle a substituted or stale award.
 const {kind,province}=q.inputs,l=estateLedger(n,province);
 const p=plan(n,q.actorId,l,kind,0);
 if(!p||!validRelief(q)||q.targetId!==localDesk(n,q.actorId)||
    ['kind','province','grounds','distinction','filed','term','amount'].some(k=>p[k]!==quote[k]))
  throw Error('stale estate petition');
 const g=l.grant;
 const r={kind,province,name:p.summary,coinDelta:0};
 if(kind==='petition-estate'){
  const proof=p.distinction?{distinction:p.distinction,term:p.term}:{};
  delete g.amendment;g.lastPetition=l.elapsed;g.petition={by:q.actorId,reason:p.grounds,...proof};
  return {...r,grounds:p.grounds,...proof};
 }
 delete g.petition;
 if(kind==='remit-estate'){
  g.remitted++;
  return {...r,term:p.term,remitted:1};
 }
 if(kind==='aid-estate'){
  const b=n.economy.balances;
  b[l.liege]-=p.amount;b[l.house]+=p.amount;
  return {...r,amount:p.amount};
 }
 return r;
}
export function reliefChoices(s,id,l){
 if(!l?.active)return [];
 const options=reliefView(s,l)?kinds.slice(1):[kinds[0]];
 return options.filter(k=>plan(s,id,l,k)).map(kind=>({kind,province:l.province}));
}
export function reliefGoals(s,id,l){
 const a=s.actors[id];
 if(a?.controller!=='world'||!a.agency||!l?.active)return [];
 const traits=a.agency.personality,petition=reliefView(s,l);
 const choices=reliefChoices(s,id,l);
 if(!choices.length)return [];
 if(!petition){
  if(l.due>0&&estateFunds(s,l.house)>=l.grant.amount&&
     plan(s,id,l,'petition-estate')?.grounds!=='distinction')return [];
  return traits.diligence+traits.caution>=60||traits.compassion>=55?choices:[];
 }
 // A court considers the expressed need, its own capacity and the public
 // obligations. It cannot consult the petitioner's private plans.
 if(petition.reason==='distinction'){
  const approve=traits.diligence+traits.compassion>=traits.caution+45;
  return choices.filter(x=>x.kind===(approve?'remit-estate':'decline-estate'));
 }
 const preferred=[];
 if(petition.reason!=='arrears'&&traits.compassion>=60&&estateFunds(s,l.liege)>=4*l.grant.amount)
  preferred.push('aid-estate');
 if(traits.compassion>=45&&traits.compassion+traits.diligence>=95)preferred.push('remit-estate');
 if(traits.compassion>=75)preferred.push('aid-estate');
 preferred.push('decline-estate');
 for(const kind of preferred){
  const input=choices.find(x=>x.kind===kind);
  if(input)return [input];
 }
 return [];
}
export function validateRelief(s,l){
 const g=l.grant;
 if(own(g,'lastPetition')&&(!Number.isSafeInteger(g.lastPetition)||g.lastPetition<seconds||g.lastPetition>l.elapsed))
  throw Error('invalid estate petition date');
 if(!own(g,'petition'))return;
 const p=g.petition;
 if(!own(g,'lastPetition')||!key(p?.by)||!own(s.actors,p.by))throw Error('invalid estate petition');
 if(p.reason==='distinction'){
  if(!exact(p,['by','reason','distinction','term'])||!Number.isSafeInteger(p.term)||p.term<1||p.term>l.accrued||
    !verifiedFiling(s,l,p))throw Error('invalid estate distinction');
  return;
 }
 if(!exact(p,['by','reason'])||!grounds.includes(p.reason))
  throw Error('invalid estate petition');
}
