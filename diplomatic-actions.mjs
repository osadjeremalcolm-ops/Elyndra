import {aidPlan,settleAid,openAppeal,emergency} from './protection.mjs';
import {knownLocalDanger,localInterests} from './political-interests.mjs';
import {politicalSignal} from './political-annals.mjs';
import {isDeepStrictEqual} from 'node:util';
import {own,key,only,courtAt,binding} from './court-government.mjs';
import {localDesk} from './family-support.mjs';
import {estateFunds} from './estate-charters.mjs';
import {diplomaticNativePressure} from './military-strategy.mjs';
import {territorialConditions} from './territorial-conditions.mjs';
import {houseCounsel} from './house-counsel.mjs';
import {negotiatingParty as party,permittedLetter,parleyView} from './war-parley.mjs';
import {day,articles,authorisedSigner,acquainted,neighbours,extract,channel,missions,
 accords,label,live,arrived,pair,consent,compatible,enact,freshMission} from './sovereign-diplomacy.mjs';

const actions=['invoke-protection','honour-protection','support-accord','oppose-accord','send-accord','carry-accord','deliver-accord',
 'counter-accord','accept-accord','decline-accord','withdraw-accord','end-accord','claim-allowance'];
const terms=()=>Object.keys(articles);
const deliberation=3600,window=14*86400;
const courses=['martial','arcane','souls','runic','dimensional','transmutation','covenant','mysticism','divineFirmaments'];
const certified=(s,id)=>courses.some(k=>own(s[k],id));
const vote=x=>x==='support-accord'||x==='oppose-accord';
const actorIsMember=(s,id,org)=>own(s.organisations[org].members,id);
const openDate=m=>(m.status==='draft'?m.opened:m.arrives)+deliberation;
const speaking=(s,m)=>m.status==='draft'?m.from:arrived(s,m)?m.to:undefined;
const voters=m=>m.status==='draft'?m.proposal:m.response;
const title=(s,org,term)=>articles[term].name+' · '+label(s,org);
const exact=(x,fields)=>only(x,fields)&&Object.keys(x).length===fields.length;
export function validDiplomaticInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!x)return false;
 if(x.kind==='introduce-court')return exact(x,['kind','other'])&&key(x.other);
 if(x.kind==='draft-accord')return exact(x,['kind','other','term'])&&key(x.other)&&terms().includes(x.term);
 const counter=x.kind==='counter-accord';
 return actions.includes(x.kind)&&key(x.mission)&&Number.isSafeInteger(x.round)&&x.round>=1&&x.round<=3&&
  (!counter||terms().includes(x.term))&&exact(x,['kind','mission','round',...(counter?['term']:[])]);
}
function studyOrRefuge(s,h,m,other){
 const id=h.id,b=s.economy.balances;
 if(!['exchange','refuge'].includes(m.term)||h.sign||actorIsMember(s,id,h.org)||actorIsMember(s,id,other)||
    !extract(s,id,other)||missions(s).some(([,prior])=>prior.term===m.term&&pair(prior,h.org,other)&&
     s.time-(prior.claims?.[id]??-Infinity)<90*day)||
    !Number.isSafeInteger(b[id]+2)||estateFunds(s,h.org)<2)return false;
 return m.term==='exchange'?certified(s,id):b[id]<2&&(s.economy.circulation.enterprises.mobility?.people?.[id]?.saved??0)===0;
}
function plan(s,h,x,complete=false,borders){
 if(!h)return;
 const {kind,mission:k}=x,{id,org}=h,seconds=vote(kind)?180:300;
 const end=s.time+(complete?0:seconds);
 if(!Number.isSafeInteger(end+2*window))return;
 if(h.parley){
  if(kind==='draft-accord'){
   if(x.term!=='truce'||x.other!==h.parley)return;
  }else if(!permittedLetter(s,h,s.diplomacy.missions[k])||kind==='counter-accord')return;
 }
 const base={...x,org,coinDelta:0,action:{seconds,cost:0,dc:0}};
 if(kind==='introduce-court'){
  if(x.other!==org&&own(s.diplomacy.capitals,x.other)&&!s.diplomacy.introductions?.[org]?.[x.other]&&extract(s,id,x.other))
   return {...base,summary:'Present public civil extract · '+label(s,x.other)};
  return;
 }
 if(kind==='draft-accord'){
  if(!h.sign||!compatible(s,org,x.other,x.term)||actorIsMember(s,id,x.other)||
   !acquainted(s,h,x.other,borders??neighbours(s,org)))return;
  return {...base,summary:'Draft · '+title(s,x.other,x.term)};
 }
 const m=s.diplomacy.missions[k];
 if(!own(s.diplomacy.missions,k)||m.round!==x.round||![m.from,m.to].includes(org))return;
 const ballots=[...m.proposal,...m.response];
 const other=m.from===org?m.to:m.from,name=title(s,other,m.term);
 if(m.status==='signed'){
  if(s.politics?.treaties?.[k]?.status!=='active')return;
  if(kind==='invoke-protection'||kind==='honour-protection'){
   const aid=aidPlan(s,h,m,x,end);
   if(aid)return {...base,...aid};
   return;
  }
  if(kind==='claim-allowance'&&studyOrRefuge(s,h,m,other))
   return {...base,coinDelta:2,summary:'Claim '+(m.term==='exchange'?'study':'sanctuary')+' allowance · 2 copper'};
  if(kind==='end-accord'&&h.sign&&!actorIsMember(s,id,other))return {...base,summary:'End · '+name};
  return;
 }
 if(!live(s,m)||end>=m.expires)return;
 if(kind==='carry-accord'||kind==='deliver-accord'){
  if(m.status!=='sealed'||m.arrives!==undefined||h.sign||h.body||id===m.signedBy||id===m.by||ballots.some(v=>v.by===id))return;
  if(kind==='carry-accord'&&org===m.from&&!m.carrier&&extract(s,id,m.to))
   return {...base,summary:'Carry sealed dispatch to '+label(s,m.to)};
  if(kind==='deliver-accord'&&org===m.to&&m.carrier===id)
   return {...base,summary:'Deliver sealed dispatch from '+label(s,m.from)};
  return;
 }
 if(actorIsMember(s,id,other))return;
 if(kind==='withdraw-accord'&&h.sign&&org===m.from)return {...base,summary:'Withdraw · '+name};
 if(speaking(s,m)!==org)return;
 if(vote(kind)){
  if(!h.body||h.sign||id===m.carrier||ballots.some(v=>v.by===id||v.org===h.body)||id===m.by||id===m.signedBy)return;
  return {...base,body:h.body,summary:(kind==='support-accord'?'Support':'Oppose')+' · '+name};
 }
 if(!h.sign||ballots.some(v=>v.by===id)||s.time<openDate(m))return;
 if(m.status==='sealed'){
  if(id===m.signedBy||id===m.by||id===m.carrier)return;
  if(kind==='decline-accord')return {...base,summary:'Decline · '+name};
  if(kind==='counter-accord'&&m.round<3&&x.term!==m.term&&compatible(s,org,other,x.term,k))
   return {...base,summary:'Counteroffer · '+title(s,other,x.term)};
 }
 const letter=m.term==='truce'?parleyView(s,org,other):s;
 if(!consent(letter,h,m).approved||!compatible(s,org,other,m.term,k,m.from))return;
 if(kind==='send-accord'&&m.status==='draft'){
  const route=channel(complete?letter:{...letter,time:end},org,other);
  if(route&&!Number.isSafeInteger(end+route.seconds+window))return;
  return {...base,delay:route?.seconds??0,summary:'Seal · '+name+(route?'':' · personal delivery required')};
 }
 if(kind==='accept-accord'&&m.status==='sealed'&&authorisedSigner(letter,m.signedBy,m.from,m.to))
  return {...base,summary:'Ratify · '+name};
}
export function prepareDiplomacy(s,q,t){
 if(validDiplomaticInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const p=plan(s,party(s,q.actorId),q.inputs);
  if(p)return p;
 }
 return {reason:'diplomacy-unavailable'};
}
export function applyDiplomacy(n,q,p){
 const {actorId:id,inputs:x}=q,h=party(n,id);
 if(!validDiplomaticInputs(q)||q.targetId!==localDesk(n,id)||!isDeepStrictEqual(plan(n,h,x,true),p))throw Error('stale negotiation');
 const {kind,org,coinDelta}=p,d=n.diplomacy;
 const r={kind,name:p.summary,coinDelta};
 if(kind==='introduce-court'){
  const book=d.introductions??={};
  (book[org]??={})[x.other]=n.revision;
  return r;
 }
 const k=x.mission??freshMission(n),m=d.missions[k];
 r.mission=k;
 if(kind==='draft-accord'||kind==='counter-accord'){
  if(own(n.politics?.treaties,k)||kind==='draft-accord'&&m)throw Error('duplicate diplomatic record');
  // An amendment is a new text. Neither side's votes or signature
  // transfer. The old decision remains in the original receipt.
  const round=(m?.round??0)+1;
  d.missions[k]={from:org,to:x.other??m.from,term:x.term,by:id,round,opened:n.time,changed:n.time,
   expires:n.time+window,status:'draft',proposal:[],response:[]};
  return {...r,round,term:x.term};
 }
 if(kind==='claim-allowance'){
  const b=n.economy.balances;b[org]-=2;b[id]+=2;(m.claims??={})[id]=n.time;
  return r;
 }
 if(kind==='invoke-protection'||kind==='honour-protection')
  return {...r,...settleAid(n,m,p,id)};
 m.changed=n.time;
 if(vote(kind)){
  voters(m).push({by:id,org:p.body,at:n.time,support:kind==='support-accord'});
 }else if(kind==='send-accord'){
  Object.assign(m,{status:'sealed',sent:n.time,signedBy:id,expires:n.time+p.delay+window});
  if(p.delay)m.arrives=n.time+p.delay;
  r.delivery=p.delay;
 }else if(kind==='carry-accord')m.carrier=id;
 else if(kind==='deliver-accord'){m.arrives=n.time;m.expires=n.time+window;}
 else if(kind==='accept-accord'){
  enact(n,k,m,id);m.status='signed';m.ratifier=id;m.ratified=n.time;r.treaty=k;
 }else{
  if(kind==='end-accord')enact(n,k,m,id,true);
  m.status=kind==='end-accord'?'ended':kind==='withdraw-accord'?'withdrawn':'declined';
  m.closedBy=id;
 }
 if(m.term==='protection'&&(kind==='accept-accord'||kind==='end-accord'))
  r.statusChange={province:d.capitals[m.from],from:m.from,to:m.to,kind:kind==='accept-accord'?'protection':'release'};
 return {...r,round:m.round,status:m.status};
}

// Work only from this court's obligations, its public institutions and
// intelligence the decision maker actually possesses.
function interests(s,h,other,requester=h.org){
 const t=s.actors[h.id].agency.personality;
 const danger=diplomaticNativePressure(s,h.id,h.org,other);
 const hazard=s.geopolitics?knownLocalDanger(s,h.id):territorialConditions(s,h.location,h.id).hazard;
 const standing=houseCounsel(s,h.id,h.body??h.org).standing;
 const trade=accords(s,h.org,other).some(x=>x.kind==='trade');
 const distressed=Object.values(s.civilianSettlements??{}).some(x=>h.p.locations.includes(x.location)&&(x.shortageDays||x.displaced));
 const reserve=estateFunds(s,h.org)>=10;
 const suspicion=Math.min(30,danger);
 const trust=s.geopolitics?politicalSignal(s,h.id,other).score:0;
 const cooperation=t.sociability+t.diligence-t.caution-35+trust;
 const defence=trust+(trade?30:0)+(hazard?30:0)+standing+t.diligence-t.caution-suspicion-58;
 return {
  trade:cooperation+(distressed?18:0)-suspicion,
  exchange:cooperation+standing+(reserve?0:-40)+(t.ambition-60)/2-suspicion,
  alliance:defence,
  protection:!s.geopolitics?-Infinity:requester===h.org?
   defence+localInterests(s,h.id,h.province,other).score+(emergency(s,h)?50:-55):
   trust+(reserve?0:-50)+(trade?12:0)+(t.compassion+t.ambition)/2-t.caution-suspicion,
  refuge:defence+(t.compassion-65)/2+(distressed?15:0)-(reserve?0:40),
  truce:t.caution+t.compassion+suspicion-t.ambition-30
 };
}
function preferred(s,h,other,k){
 const scores=interests(s,h,other);
 return terms().filter(term=>compatible(s,h.org,other,term,k)&&scores[term]>=0)
  .sort((a,b)=>scores[b]-scores[a]).map(term=>({term,score:scores[term]}))[0];
}
export function diplomaticChoices(s,id,auto=false){
 const h=party(s,id);
 if(!h)return [];
 const {org,body,sign}=h,choices=[],entries=missions(s),traits=s.actors[id].agency?.personality;
 if(auto&&(!traits||s.actors[id].controller!=='world'))return [];
 const add=x=>{if(plan(s,h,x))choices.push(x);};
 let negotiating=false,recent=false;
 for(const [mission,m] of entries){
  if(![m.from,m.to].includes(org)||!permittedLetter(s,h,m))continue;
  const other=m.from===org?m.to:m.from;
  const push=(kind,term)=>add({kind,mission,round:m.round,...(term?{term}:{})});
  if(m.from===org&&s.time-m.opened<30*day)recent=true;
  if(m.status==='signed'){
   if(m.term==='protection'&&sign){
    if(m.from===org)push('invoke-protection');
    else if(!auto||traits.compassion+traits.diligence+politicalSignal(s,id,other).score>=traits.caution+40)
     push('honour-protection');
    if(auto&&m.from===org&&m.appeal&&m.appeal.paid===undefined&&s.time>=m.appeal.arrives+14*day&&
      traits.ambition>traits.caution&&politicalSignal(s,id,other).score<=0)push('end-accord');
   }
   if(!auto&&sign)push('end-accord');
   if(!sign)push('claim-allowance');
   continue;
  }
  if(!live(s,m)||m.from!==org&&!arrived(s,m)&&m.carrier!==id)continue;
  negotiating=true;
  if(!sign&&!body){
   // A sealed dispatch can accompany a journey an NPC already chose.
   // It never creates a travel goal or supplies access to a restricted path.
   if(!auto||traits.diligence>=50&&s.actors[id].agency.goals.some(g=>{
    const t=s.targets[g.targetId];
    return g.intent==='move'&&!g.done&&t?.location===h.location&&t.travel?.to===s.politicalGeography.provinces[s.diplomacy.capitals[m.to]].seat;
   }))push('carry-accord');
   if(id===m.carrier)push('deliver-accord');
   continue;
  }
  if(!auto&&sign)push('withdraw-accord');
  if(speaking(s,m)!==org)continue;
  if(!auto){
   if(sign){
    for(const kind of ['send-accord','accept-accord','decline-accord'])push(kind);
    for(const term of terms())push('counter-accord',term);
   }else{push('support-accord');push('oppose-accord');}
   continue;
  }
  const count=consent(h.parley?parleyView(s,org,other):s,h,m),score=interests(s,h,other,m.from)[m.term]+10*(count.yes-count.no);
  if(!sign){push(score>=0?'support-accord':'oppose-accord');continue;}
  if(s.time<openDate(m))continue;
  if(binding(h.c)&&!count.approved&&s.time<openDate(m)+day)continue;
  if(count.approved&&score>=0){
   if(m.status==='draft')push('send-accord');
   else push('accept-accord');
  }else if(m.status==='draft')push('withdraw-accord');
  else{
   const alt=preferred(s,h,other,mission);
   if(m.round<3&&alt&&alt.term!==m.term)push('counter-accord',alt.term);
   else push('decline-accord');
  }
 }
 if(auto&&choices.length)return choices.slice(0,1);
 // No draft can be considered during this office's voluntary pause.
 // An introduction remains possible, but only through an actual extract.
 const drafting=sign&&(!auto||!negotiating&&!recent);
 const introducing=!auto||traits.sociability+traits.diligence>=120;
 if(!drafting&&!introducing)return [];
 const borders=drafting?neighbours(s,org):undefined,offers=[];
 for(const other of Object.keys(s.diplomacy.capitals)){
  if(other===org||h.parley&&other!==h.parley)continue;
  if(introducing&&extract(s,id,other))add({kind:'introduce-court',other});
  if(!drafting||!acquainted(s,h,other,borders)||actorIsMember(s,id,other))continue;
  if(auto){
   const best=preferred(s,h,other);
   if(best&&best.score>=15&&channel(best.term==='truce'?parleyView(s,org,other):s,org,other))offers.push({other,...best});
  }else for(const term of terms()){
   const x={kind:'draft-accord',other,term};
   if(plan(s,h,x,false,borders))choices.push(x);
  }
 }
 if(auto&&offers.length&&!choices.length){
  const {other,term}=offers.sort((a,b)=>b.score-a.score||a.other.localeCompare(b.other))[0];
  add({kind:'draft-accord',other,term});
 }
 return auto?choices.slice(0,1):choices;
}
export const diplomaticGoals=(s,id)=>diplomaticChoices(s,id,true);
export function diplomacyView(s,id){
 if(!s.diplomacy)return;
 const local=courtAt(s,id)?.p.sovereign;
 if(!local)return;
 const h=party(s,id),rows=[];
 for(const [,m] of missions(s)){
  if(![m.from,m.to].includes(local))continue;
  const other=m.from===local?m.to:m.from;
  if(m.status==='signed'){
   if(m.term==='protection'){
    rows.push({label:local===m.from?'Under protection of':'Protecting',value:label(s,other)});
    if(h?.sign&&m.appeal&&(local===m.from||s.time>=m.appeal.arrives))
     rows.push({label:'Defence aid',value:m.appeal.paid!==undefined?'6 copper funded':
      s.time<m.appeal.arrives?'Request in transit':openAppeal(s,m)?'Awaiting a decision':'Appeal lapsed'});
   }else rows.push({label:title(s,other,m.term),value:articles[m.term].terms});
   continue;
  }
  if(!live(s,m)||!h||!permittedLetter(s,h,m))continue;
  if(m.carrier===id&&!m.arrives){
   rows.push({label:'Sealed dispatch',value:'For '+label(s,m.to)});continue;
  }
  if(!(h.sign||h.body)||local!==m.from&&!arrived(s,m))continue;
  let note='Sealed · '+(m.arrives?'dispatched':'awaiting courier');
  if(speaking(s,m)===local){
   const {yes,no}=consent(h.parley?parleyView(s,local,other):s,h,m);
   note=(m.status==='draft'?'Draft':'Received')+' · '+yes+' for · '+no+' against';
  }
  rows.push({label:title(s,other,m.term),value:note+' · round '+m.round});
 }
 return rows.length?rows:undefined;
}
export function nextDiplomaticBoundary(s,id){
 const h=party(s,id);
 if(!h)return Infinity;
 let next=Infinity;
 for(const [,m] of missions(s)){
  if(m.status==='signed'&&m.appeal&&h.sign&&[m.from,m.to].includes(h.org)){
   const a=m.appeal;
   if(h.org===m.to&&a.arrives>s.time&&s.actors[id].controller==='world')next=Math.min(next,a.arrives);
   if(h.org===m.from&&a.sent+90*day>s.time)next=Math.min(next,a.sent+90*day);
   if(a.paid===undefined&&(h.org===m.from||s.time>=a.arrives)&&a.arrives+14*day>s.time)next=Math.min(next,a.arrives+14*day);
  }
  if(!live(s,m)||![m.from,m.to].includes(h.org)||!permittedLetter(s,h,m))continue;
  if(id===m.carrier)next=Math.min(next,m.expires);
  if(!h.body&&!h.sign)continue;
  if(m.to===h.org&&!arrived(s,m)){
   if(m.arrives&&s.actors[id].controller==='world')next=Math.min(next,m.arrives);
   continue;
  }
  next=Math.min(next,m.expires);
  if(speaking(s,m)===h.org){
   const at=openDate(m);
   if(at>s.time)next=Math.min(next,at);
   else if(binding(h.c)&&at+day>s.time)next=Math.min(next,at+day);
  }
 }
 return next;
}
export function diplomaticNotice(s,x,id){
 const h=party(s,id);
 if(!h||!h.sign&&!h.body)return Infinity;
 if(!h.parley&&x.kind==='introduce-court'&&s.diplomacy.introductions?.[h.org]?.[x.other]===s.revision)return s.time;
 const m=x.kind==='draft-accord'?Object.values(s.diplomacy.missions).find(m=>m.opened===s.time&&m.to===x.other):s.diplomacy.missions[x.mission];
 if(x.kind==='invoke-protection'&&m?.to===h.org&&h.sign)return m.appeal.arrives;
 if(!m||!live(s,m)||!permittedLetter(s,h,m))return Infinity;
 if(m.to===h.org&&m.arrives>s.time)return m.arrives;
 return speaking(s,m)===h.org?s.time:Infinity;
}
