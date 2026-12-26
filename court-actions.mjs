import {isDeepStrictEqual} from 'node:util';
import {courtInterest} from './house-counsel.mjs';
import {courtGrievance} from './civilian-economy.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {localDesk,present} from './family-support.mjs';
import {consultChoices,validConsult,prepareConsult,applyConsult,recordsView,prepareRecords,applyRecords} from './court-records.mjs';
import {mandateChoices,validMandate,prepareMandate,applyMandate,mandateBoundary,mandateView,commissioned} from './court-mandates.mjs';
import {prepareOrder,applyOrder,contestedInspection} from './court-orders.mjs';
import {week,subjects,forms,only,key,own,courtAt,officer,delegation,usable,cases,recordKey,pending,ground,tally,openAt,binding,dispatchDelay} from './court-government.mjs';
const kinds=['hear-petition','support-petition','oppose-petition','grant-petition','deny-petition','withdraw-petition'];
const fail={reason:'court-unavailable'};
export function validCourtInputs(q){
 if(validMandate(q)||validConsult(q))return true;
 const x=q.inputs;
 return q.intent==='enterprise'&&key(x?.province)&&subjects.includes(x.subject)&&
 (x.kind==='file-petition'?only(x,['kind','province','subject']):
  kinds.includes(x.kind)&&only(x,['kind','province','subject','ref'])&&Number.isSafeInteger(x.ref)&&x.ref>0);
}
function available(s,id,h){
 return !!h&&present(s,id)&&!!localDesk(s,id)&&usable(s,h.location)&&
  (h.atSeat||usable(s,h.p.seat));
}
export function prepareCourt(s,q,t){
 if(!validCourtInputs(q)||t?.enterprise?.personal!==true||t!==s.targets[q.targetId]||localDesk(s,q.actorId)!==q.targetId)return fail;
 const h=courtAt(s,q.actorId);
 if(h?.province!==q.inputs.province||!available(s,q.actorId,h))return fail;
 if(validMandate(q))return prepareMandate(s,q);
 if(validConsult(q))return prepareConsult(s,q);
 return petitionPlan(s,q.actorId,h,q.inputs)??fail;
}
export function applyCourt(n,q,p){
 if(validMandate(q))return applyMandate(n,q,p);
 if(validConsult(q))return applyConsult(n,q,p);
 return settle(n,q,p);
}
export function courtChoices(s,id,auto=false){
 const h=courtAt(s,id),a=s.actors[id];
 if(!available(s,id,h)||auto&&(a.controller!=='world'||!a.agency))return [];
 return [...mandateChoices(s,id,h.province,auto),...consultChoices(s,id,h.province,auto),...petitions(s,id,h,auto)];
}
export const courtGoals=(s,id)=>courtChoices(s,id,true);
export function nextCourtBoundary(s,id){
 const h=courtAt(s,id);
 if(!available(s,id,h))return Infinity;
 let next=mandateBoundary(s,id,h.province);
 for(const d of cases(h.c)){
  if(d.closed!==undefined||s.time>=d.expires)continue;
  if(h.atSeat&&(officer(s,id,h)||commissioned(s,id,h.province)||delegation(s,id,h))){
   for(const at of [d.arrives,openAt(d),binding(h.c)?d.heardAt+86400:undefined,d.expires])if(at>s.time)next=Math.min(next,at);
  }else if(d.by===id)next=Math.min(next,d.expires);
 }
 return next;
}

const titles={records:'Public register',duty:'Stall duty reduction',works:'Paid public works',
 relief:'Household relief',passage:'End inspection',grant:'District funding'};
const comment=k=>k==='support-petition'||k==='oppose-petition';
const action=(seconds=300)=>({seconds,cost:0,dc:0});
const tooSoon=(s,d)=>d&&(d.closed===undefined?s.time<d.expires+d.back:s.time<Math.max(d.opened+week,d.closed+d.back));
const find=(h,x)=>cases(h.c).find(d=>d.ref===x.ref&&d.subject===x.subject);
function issue(s,id,h,d){
 if(d.subject==='records')return prepareRecords(s,id,h.province,d.location,d.back);
 if(d.subject==='passage'&&!isDeepStrictEqual(d.inspection,contestedInspection(s,h.province,d.location)))return;
 return prepareOrder(s,id,h.province,d.location,d.subject);
}
function petitionPlan(s,id,h,x,completing=false){
 const {kind,province,subject}=x,{c,location}=h;
 const base={...x,action:action(comment(kind)?180:300),coinDelta:0};
 const end=s.time+(completing?0:base.action.seconds);
 if(!Number.isSafeInteger(end))return;
 const sign=officer(s,id,h);
 if(kind==='file-petition'){
  if(sign||tooSoon(s,c.docket?.[recordKey(subject,location)]))return;
  const reason=ground(s,province,location,subject);
  if(!reason)return;
  const delay=dispatchDelay(s,h);
  if(!delay||!Number.isSafeInteger(end+delay.out+week+delay.back))return;
  const inspection=subject==='passage'?contestedInspection(s,province,location):undefined;
  if(inspection&&end+delay.out+1200>=inspection.issued+3*86400)return;
  return {...base,...delay,location,urgent:reason.urgent,...(inspection?{inspection}:{}),summary:'Petition · '+reason.title};
 }
 const d=find(h,x);
 if(!d||!pending(s,d)||end>=d.expires||!usable(s,d.location))return;
 const title=titles[subject]+' · '+(s.world.entities[d.location]?.name??h.p.name);
 if(kind==='withdraw-petition'){
  if(d.by===id&&h.atSeat)return {...base,summary:'Withdraw · '+title};
  return;
 }
 if(!h.atSeat||d.by===id)return;
 if(kind==='hear-petition'){
  if(!d.heard&&(sign||commissioned(s,id,province)))return {...base,summary:'Open hearing · '+title};
  return;
 }
 if(!d.heard||d.voices.some(v=>v.by===id))return;
 if(comment(kind)){
  if(sign)return;
  const org=delegation(s,id,h);
  if(org&&d.voices.some(v=>v.org===org))return;
  return {...base,...(org?{org}:{}),summary:(kind==='support-petition'?'Support':'Oppose')+' · '+title};
 }
 if(!sign||s.time<openAt(d))return;
 const vote=tally(s,h,d);
 if(kind==='deny-petition')return {...base,summary:'Decline · '+title};
 if(kind!=='grant-petition'||!vote.approved)return;
 const order=issue(s,id,h,d);
 if(order)return {...base,order,summary:'Approve · '+order.summary};
}
function settle(n,q,p){
 const id=q.actorId,x=q.inputs,h=courtAt(n,id);
 if(h?.province!==x.province||!available(n,id,h)||q.targetId!==localDesk(n,id)||
    !isDeepStrictEqual(petitionPlan(n,id,h,x,true),p))throw Error('stale court decision');
 const {kind,province,subject}=x;
 const r={kind,province,subject,coinDelta:0,name:p.summary,ref:x.ref??n.revision};
 if(kind==='file-petition'){
  const arrives=n.time+p.out;
  const docket=h.c.docket??={};
  docket[recordKey(subject,h.location)]={ref:r.ref,by:id,subject,location:h.location,opened:n.time,arrives,
   expires:arrives+week,back:p.back,urgent:p.urgent,voices:[],...(p.inspection?{inspection:p.inspection}:{})};
  return {...r,arrives,delivery:p.out,expires:arrives+week};
 }
 const d=find(h,x);
 if(kind==='hear-petition'){
  d.heard=id;d.heardAt=n.time;
  return {...r,decisionFrom:openAt(d)};
 }
 if(comment(kind)){
  d.voices.push({by:id,at:n.time,support:kind==='support-petition',...(p.org?{org:p.org}:{})});
  return {...r,representative:!!p.org};
 }
 const grant=kind==='grant-petition',byOrder=kind!=='withdraw-petition';
 if(grant){
  r.order=subject==='records'?applyRecords(n,id,province,d.location,p.order):
    applyOrder(n,id,province,d.location,subject,p.order);
 }else if(byOrder&&d.urgent&&subject!=='passage'){
  const count=tally(n,h,d);
  // No unrest when a crisis has passed or the court cannot lawfully help.
  if(count.forwards+count.yes>=2&&count.forwards+count.yes>count.against+count.no&&issue(n,id,h,d)){
   const impact=courtGrievance(n,jurisdictionAt(n,d.location)?.district,h.org);
   if(impact)r.impact=impact;
  }
 }
 d.closed=n.time;d.decidedBy=id;d.outcome=grant?'granted':byOrder?'declined':'withdrawn';
 return {...r,outcome:d.outcome};
}
// Personality, local testimony, and a publicly represented institution's
// position can influence disposition. Never inspect another person's goals.
function favours(a,d,count,interest){
 const t=a.agency.personality;
 const need=d.urgent?30:0;
 const appetite=d.subject==='records'?t.sociability:d.subject==='passage'?100-t.caution:t.compassion;
 return appetite+t.diligence+need+interest+12*(count.yes-count.no)+
   Math.max(-15,Math.min(15,3*(count.forwards-count.against)))>=t.caution+35;
}
function petitions(s,id,h,auto){
 const result=[],a=s.actors[id],traits=a.agency?.personality,{c,province}=h;
 const add=x=>{if(petitionPlan(s,id,h,x))result.push(x);};
 const sign=officer(s,id,h),rep=delegation(s,id,h),clerk=commissioned(s,id,province);
 if(h.atSeat)for(const d of cases(c)){
  if(!pending(s,d))continue;
  const push=kind=>add({kind,province,subject:d.subject,ref:d.ref});
  if(d.by===id){if(!auto)push('withdraw-petition');continue;}
  if(!d.heard){if(sign||clerk)push('hear-petition');continue;}
  if(d.voices.some(v=>v.by===id))continue;
  if(!auto){
   for(const k of sign?['grant-petition','deny-petition']:['support-petition','oppose-petition'])push(k);
   continue;
  }
  if(!sign&&!rep&&(!d.urgent||traits.compassion+traits.sociability<135))continue;
  const vote=tally(s,h,d),support=favours(a,d,vote,courtInterest(s,id,sign?h.org:rep,d.subject));
  if(!sign){push(support?'support-petition':'oppose-petition');continue;}
  if(s.time<openAt(d))continue;
  // Give a delayed delegation time to reach the hearing. Silence never
  // counts as an affirmative vote.
  if(binding(c)&&!vote.approved&&vote.yes+vote.no<2&&s.time<d.heardAt+86400)continue;
  push(vote.approved&&support&&issue(s,id,h,d)?'grant-petition':'deny-petition');
 }
 if(sign||auto&&(rep||result.length))return result;
 for(const subject of subjects){
  if(auto){
   if(subject==='records'&&(traits.sociability<75||traits.diligence<65)||
      subject==='duty'&&traits.ambition+traits.sociability<145||
      subject==='works'&&traits.diligence+traits.compassion<130)continue;
   if(traits.compassion+traits.diligence<85)continue;
  }
  add({kind:'file-petition',province,subject});
  if(auto&&result.length)break;
 }
 return result;
}
export function courtView(s,id){
 const h=courtAt(s,id);
 if(!h||!present(s,id))return;
 const {p,c,org,province,atSeat,location}=h;
 const active=usable(s,p.seat)&&usable(s,location);
 const view={name:p.name,government:s.world.entities[org].name,form:forms[c.form],active,atSeat,
  binding:binding(c),petitions:[]};
 if(!active)return view;
 const mandate=mandateView(s,id,province),records=recordsView(s,id,province);
 if(mandate)view.mandate=mandate;
 if(records)view.records=records;
 if(atSeat)view.delegations=(c.delegations??[]).map(k=>s.world.entities[k].name);
 for(const d of cases(c)){
  const ownRequest=d.by===id,returned=d.closed!==undefined&&s.time>=d.closed+d.back;
  if(!atSeat&&(!ownRequest||d.location!==location))continue;
  if(atSeat&&s.time<d.arrives&&!ownRequest)continue;
  const closed=atSeat?d.closed!==undefined:returned;
  if(s.time>(d.closed??d.expires)+d.back+week)continue;
  const status=closed?d.outcome:s.time>=d.expires+(atSeat?0:d.back)?'expired':
    s.time<d.arrives?'in transit':!atSeat?'awaiting reply':d.heard?'hearing':'filed';
  const x={subject:d.subject,title:titles[d.subject],status,own:ownRequest};
  if(atSeat&&d.location!==p.seat)x.district=s.world.entities[d.location].name;
  if(!closed&&atSeat&&pending(s,d))x.remaining=d.expires-s.time;
  if(atSeat&&pending(s,d)&&d.heard){
   const count=tally(s,h,d);
   Object.assign(x,{decisionIn:Math.max(0,openAt(d)-s.time),support:count.forwards,opposition:count.against,yes:count.yes,no:count.no,decisionFrom:openAt(d)});
  }
  view.petitions.push(x);
 }
 return view;
}

// Only idle actors can be reconsidered. Reaching a hearing does not
// pre-empt another person's work or commit them to an answer.
export function courtNotice(s,x,id){
 const h=courtAt(s,id);
 if(h?.province!==x.province)return Infinity;
 const shortly=s.time;
 if(x.kind==='grant-petition'&&x.subject==='records'){
  const book=h.c.records;
  if(h.atSeat)return shortly;
  if(book?.location===h.location)return book.opened+book.back;
 }
 if(!h.atSeat)return Infinity;
 if(x.kind==='offer-mandate'&&x.recipient===id)return shortly;
 if(x.kind==='accept-mandate'&&commissioned(s,id,h.province))return shortly;
 if(x.kind==='file-petition'){
  const arrival=cases(h.c).find(d=>d.ref===s.revision)?.arrives;
  if(arrival&&(officer(s,id,h)||commissioned(s,id,h.province)))return arrival;
 }
 if(x.kind==='hear-petition'&&find(h,x)?.by!==id)return shortly;
 if(comment(x.kind)&&officer(s,id,h))return Math.max(shortly,openAt(find(h,x)));
 return Infinity;
}
