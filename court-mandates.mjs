// A court delegate can hear or advise. The mandate never edits a role,
// grants a title, authorises an expenditure or decides a petition.
import {localDesk,present} from './family-support.mjs';
import {disclosedPeople} from './character-presentation.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {regionAt,terrainCondition} from './world-scope.mjs';
import {populationAdult} from './population.mjs';
import {racialAdultYears} from './species.mjs';

const day=86400,reply=3*day,term=30*day,seconds=300;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const key=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const choices=['accept-mandate','decline-mandate','resign-mandate','recall-mandate'];
const role=(o,id)=>o.roles[o.members[id]?.role];
const appoint=(o,id)=>role(o,id)?.permissions.includes('appoint');
const pending=(s,seat)=>Object.values(seat.docket??{}).filter(x=>!x.closed&&x.arrives<=s.time&&s.time<x.expires);
const until=m=>m.accepted===undefined?m.offered+reply:m.accepted+term;
function office(s,province){
 const seats=s.courtGovernment?.seats;
 if(!own(seats,province))return;
 const p=s.politicalGeography.provinces[province],org=p.administration??p.sovereign;
 return {seat:seats[province],location:p.seat,org,o:s.organisations[org]};
}
function adult(s,id){
 const a=s.actors[id],l=s.lifecycles?.[id];
 return !!a?.living&&!l?.death&&!s.reincarnations?.[id]&&populationAdult(s,id)&&
  (!l||l.ageSeconds+(s.time-l.registeredAt)>=racialAdultYears(a.living,s)*365*day);
}
function here(s,id,c){
 return !!c&&s.actors[id]?.location===c.location&&present(s,id)&&!!localDesk(s,id)&&adult(s,id)&&
  !jurisdictionAt(s,c.location)?.occupied&&terrainCondition(s,regionAt(s,c.location))>0;
}
// An existing reciprocal NPC relationship establishes acquaintance but
// cannot disclose the other's true name in a menu or in a public record.
function acquainted(s,by,id){
 const x=s.actors[by],y=s.actors[id];
 return x.controller==='world'&&y.controller==='world'&&own(x.agency?.relationships,id)&&own(y.agency?.relationships,by)||
  disclosedPeople(s,by).has(id)&&disclosedPeople(s,id).has(by);
}
function eligible(s,c,by,id){
 const o=c.o;
 if(by===id||!appoint(o,by)||!role(o,id)||role(o,id).permissions.length||
    role(o,id).rank>=role(o,by).rank||!adult(s,by)||!adult(s,id))return false;
 // A delegate cannot simultaneously speak for a recognised council
 // institution or hold membership in a different government.
 if(c.seat.delegations?.some(org=>appoint(s.organisations[org],id)))return false;
 for(const k in s.courtGovernment.seats){
  const p=s.politicalGeography.provinces[k],other=p.administration??p.sovereign;
  if(other!==c.org&&own(s.organisations[other].members,id))return false;
 }
 return true;
}
function active(s,c){
 const m=c.seat.mandate;
 if(m&&m.closed===undefined&&until(m)>s.time&&eligible(s,c,m.by,m.recipient)&&
    [m.by,m.recipient].every(a=>c.o.members[a].joinedAt<=m.revision))return m;
}
export function commissioned(s,id,province){
 const c=office(s,province);
 if(!c||c.seat.mandate?.recipient!==id)return false;
 return active(s,c)?.accepted!==undefined&&here(s,id,c);
}
export function validMandate(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!key(x?.province))return false;
 if(x.kind==='offer-mandate')return exact(x,['kind','province','recipient'])&&key(x.recipient);
 return choices.includes(x.kind)&&exact(x,['kind','province']);
}
function plan(s,id,x,duration=seconds){
 const {kind,province}=x,c=office(s,province);
 if(!here(s,id,c)||s.time>Number.MAX_SAFE_INTEGER-duration)return;
 const {o,seat}=c,m=active(s,c);
 const base={kind,province,action:{cost:0,dc:0,seconds},coinDelta:0};
 if(kind==='offer-mandate'){
  const r=x.recipient;
  if(m||!eligible(s,c,id,r)||!here(s,r,c)||!acquainted(s,id,r)||
     s.time>Number.MAX_SAFE_INTEGER-duration-reply-term||
     seat.mandate?.closed!==undefined&&s.time<seat.mandate.closed+reply)return;
  const name=disclosedPeople(s,id).get(r)??role(o,r).title;
  return {...base,recipient:r,summary:'Invite '+name+' to hear petitions for 30 days'};
 }
 if(!m||until(m)<=s.time+duration)return;
 base.invitation=m.revision;
 if(kind==='recall-mandate'&&id===m.by)
  return {...base,summary:m.accepted===undefined?'Withdraw the invitation':'Recall the court delegate'};
 if(id!==m.recipient)return;
 if(m.accepted!==undefined)return kind==='resign-mandate'?{...base,summary:'Resign the court mandate'}:undefined;
 if(kind==='decline-mandate')return {...base,summary:'Decline the court mandate'};
 if(kind==='accept-mandate'&&here(s,m.by,c)&&acquainted(s,m.by,id))
  return {...base,summary:'Accept 30 days of petition hearings'};
}
export function prepareMandate(s,q){
 return validMandate(q)&&q.targetId&&q.targetId===localDesk(s,q.actorId)&&plan(s,q.actorId,q.inputs)||
  {reason:'court-mandate-unavailable'};
}
export function applyMandate(n,q,p){
 const a=validMandate(q)&&q.targetId&&q.targetId===localDesk(n,q.actorId)&&plan(n,q.actorId,q.inputs,0);
 if(!a||['kind','province','recipient','invitation'].some(k=>a[k]!==p[k]))throw Error('stale court mandate');
 const {province,kind,recipient}=a,seat=n.courtGovernment.seats[province];
 if(kind==='offer-mandate')seat.mandate={by:q.actorId,recipient,offered:n.time,revision:n.revision};
 else if(kind==='accept-mandate')seat.mandate.accepted=n.time;
 else seat.mandate.closed=n.time;
 return {kind,province,name:a.summary,coinDelta:0};
}
function disposition(actor,id){
 const r=actor.agency.relationships[id];
 return (r?.trust??0)+(r?.respect??0)-(r?.resentment??0);
}
export function mandateChoices(s,id,province,auto=false){
 const c=office(s,province),a=s.actors[id];
 if(!c||!own(c.o.members,id)||!here(s,id,c)||auto&&(a.controller!=='world'||!a.agency))return [];
 const m=active(s,c),t=a.agency?.personality;
 if(m){
  const options=choices.map(kind=>({kind,province})).filter(x=>plan(s,id,x));
  if(!auto)return options;
  const trust=disposition(a,id===m.by?m.recipient:m.by);
  if(id===m.by||m.accepted!==undefined)return trust< -20?options:[];
  const willing=t.diligence+t.ambition+Math.min(20,trust/6)>=t.caution+50&&trust>=0;
  return options.filter(x=>x.kind===(willing?'accept-mandate':'decline-mandate'));
 }
 if(!appoint(c.o,id))return [];
 const docket=auto?pending(s,c.seat):[];
 if(auto&&(!docket.length||t.diligence+t.sociability<t.caution))return [];
 const out=Object.keys(c.o.members).map(recipient=>({kind:'offer-mandate',province,recipient}))
  .filter(x=>plan(s,id,x)&&(!auto||docket.some(d=>d.by!==x.recipient)&&disposition(a,x.recipient)>=0));
 if(auto)return out.sort((x,y)=>disposition(a,y.recipient)-disposition(a,x.recipient)).slice(0,1);
 return out;
}
export function mandateBoundary(s,id,province){
 const c=office(s,province),m=c?.seat.mandate;
 if(!m||![m.by,m.recipient].includes(id)||!here(s,id,c))return Infinity;
 const expiry=m.closed===undefined?until(m):m.closed+reply;
 return expiry>s.time?expiry:Infinity;
}
export function mandateView(s,id,province){
 const c=office(s,province),m=c&&active(s,c);
 if(!m||s.actors[id]?.location!==c.location)return;
 if(!here(s,m.recipient,c))return;
 const accepted=m.accepted!==undefined,participant=id===m.by||id===m.recipient;
 if(!accepted&&!participant)return;
 return {status:accepted?'accepted':'offered',until:until(m),...(participant?{own:id===m.recipient}:{})};
}
export function validateMandate(s,province){
 const seat=s.courtGovernment.seats[province];
 if(!own(seat,'mandate'))return;
 const m=seat.mandate,at=(v,start,end=s.time)=>Number.isSafeInteger(v)&&v>=start&&v<=end;
 if(!exact(m,['by','recipient','offered','revision',...['accepted','closed'].filter(k=>own(m,k))])||
    ![m.by,m.recipient].every(id=>key(id)&&own(s.actors,id))||m.by===m.recipient||
    !at(m.revision,1,s.revision)||!at(m.offered,seconds)||m.offered>Number.MAX_SAFE_INTEGER-reply-term||
    own(m,'accepted')&&!at(m.accepted,m.offered+seconds,Math.min(s.time,m.offered+reply-1))||
    own(m,'closed')&&!at(m.closed,(m.accepted??m.offered)+seconds,Math.min(s.time,until(m)-1)))
  throw Error('invalid court mandate');
}
