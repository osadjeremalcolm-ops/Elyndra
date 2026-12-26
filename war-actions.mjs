import {protector} from './protection.mjs';
import {politicalSignal} from './political-annals.mjs';
import {isDeepStrictEqual} from 'node:util';
import {own,key,only,tally} from './court-government.mjs';
import {rival,label,acquainted,neighbours} from './sovereign-diplomacy.mjs';
import {localDesk,present} from './family-support.mjs';
import {wars,stage,day,warSeat,approval,corridor,notice,rivalry,freshKey,activate,enlist,
 ready,committed,held,holdingForce,secured} from './conquest.mjs';
import {defencePost} from './territorial-defence.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {isCurrentFront} from './military-territory.mjs';
import {archiveOccupation,recordOccupation} from './military-settlement.mjs';
import {projectedMilitary,dailyNeed} from './military-logistics.mjs';
import {diplomaticNativePressure} from './military-strategy.mjs';
import {endCampaign} from './warfare.mjs';
import {validReliefInputs,prepareRelief,applyRelief,reliefChoices,reliefView} from './occupation-relief.mjs';

const kinds=['support-claim','oppose-claim','issue-ultimatum','cancel-claim','commit-company',
 'recall-pledge','declare-war','secure-hold','concede-front','abandon-offensive','restore-control'];
const vote=k=>k==='support-claim'||k==='oppose-claim';
const duration=k=>vote(k)?180:k==='secure-hold'?1800:300;
export function validWarInputs(q){
 if(q.intent!=='enterprise'||!q.inputs)return false;
 const x=q.inputs;
 if(validReliefInputs(q))return true;
 if(x.kind==='press-claim')return only(x,['kind','home','target'])&&key(x.home)&&key(x.target)&&x.home!==x.target;
 return kinds.includes(x.kind)&&only(x,['kind','war'])&&key(x.war);
}
const opposingMember=(s,id,org)=>own(s.organisations[org].members,id);
function review(s,id,h,x,elapsed){
 const k=x.war,kind=x.kind,seconds=duration(kind),end=s.time+(elapsed?0:seconds);
 if(!s.conquest||!Number.isSafeInteger(end+28*day)||!present(s,id)||!localDesk(s,id))return;
 const quote=(summary,extras={})=>({...x,summary,coinDelta:0,action:{seconds,dc:0,cost:0},...extras});
 if(kind==='press-claim'){
  if(!h?.sign||h.occupied)return;
  const site=corridor(s,x.home,x.target);
  if(site?.from!==h.org||opposingMember(s,id,site.to)||!acquainted(s,h,site.to,neighbours(s,h.org))||!notice(s,site))return;
  return quote('Bring a frontier claim · '+site.a.name+' to '+site.b.name,{from:h.org,to:site.to});
 }
 if(!own(s.conquest.wars,k))return;
 const w=s.conquest.wars[k],status=stage(s,k,w),target=s.civilianSettlements[w.target];
 const first=h?.org===w.from,sign=h?.sign&&first&&!h.occupied&&!opposingMember(s,id,w.to);
 if(status==='filed'||status==='warning'){
  if(end>=w.expires)return;
  if(kind==='cancel-claim'&&sign)return quote('Withdraw the claim on '+target.name);
  if(status==='filed'){
   if(!first||h.occupied||opposingMember(s,id,w.to)||w.votes.some(v=>v.by===id))return;
   if(vote(kind)&&h.body&&!h.sign&&id!==w.by&&!w.votes.some(v=>v.org===h.body))
    return quote((kind==='support-claim'?'Support':'Oppose')+' the claim on '+target.name,{body:h.body});
   if(kind==='issue-ultimatum'&&sign&&(elapsed?s.time-seconds:s.time)>=w.filed+3600&&
     approval(s,h,w)&&corridor(s,w.home,w.target,k)){
    const delay=notice(elapsed?s:{...s,time:end},w);
    if(delay&&Number.isSafeInteger(end+delay+14*day))return quote('Send a formal demand to '+label(s,w.to),{delay});
   }
   return;
  }
  if(kind==='declare-war'&&sign&&rival(s,w.from,w.to)&&!w.votes.some(v=>v.by===id)&&
     (elapsed?s.time-seconds:s.time)>=w.arrives+day&&approval(s,h,w)&&corridor(s,w.home,w.target,k)){
   const final=elapsed?s:projectedMilitary(s,seconds);
   if(committed(final,w,w.home))return quote('Declare war over '+target.name);
  }
 }
 if(['warning','active'].includes(status)&&['commit-company','recall-pledge'].includes(kind)){
  const post=defencePost(s,id),unit=post?.d.unit;
  if(!post?.officer||!unit||post.unit.commander!==id||![w.home,w.target].includes(post.key)||
    post.key===w.target&&(elapsed?s.time-seconds:s.time)<w.arrives||
    opposingMember(s,id,post.key===w.target?w.from:w.to))return;
  if(kind==='recall-pledge'){
   if(status==='warning'&&own(w.pledges,unit))return quote('Recall the company pledge',{unit});
  }else if(!own(w.pledges,unit)&&ready(elapsed?s:projectedMilitary(s,seconds),unit,id))
   return quote('Commit '+post.unit.name+' to local operations',{unit});
  return;
 }
 if(status!=='active'&&status!=='ended')return;
 const hold=held(s,w);
 if(kind==='abandon-offensive'&&status==='active'&&sign&&!hold&&s.militaryFronts[w.origin].owner===w.from)
  return quote('End the offensive with the original frontier intact');
 if(!hold||!isCurrentFront(s,hold.front))return;
 const f=s.militaryFronts[hold.front];
 if(kind==='restore-control'&&status==='ended'&&h?.sign&&h.org===hold.owner&&!h.occupied&&
   !opposingMember(s,id,hold.loser)&&!w.returned)
  return quote('Restore control to '+label(s,hold.loser),{front:hold.front});
 if(status!=='active')return;
 const final=elapsed?s:projectedMilitary(s,seconds),force=holdingForce(final,k,w,hold);
 if(!force)return;
 if(kind==='secure-hold'&&w.hold?.capture!==hold.event.revision&&
    (elapsed?s.time-seconds:s.time)>=hold.event.time+day){
  const u=final.militaryUnits[force],cost=dailyNeed(u);
  if(u.commander===id&&u.supplies>=2*cost&&u.location===f.location)
   return quote('Establish a garrison at '+s.world.entities[f.location].name,{unit:force,front:hold.front,capture:hold.event.revision,cost});
 }
 if(kind==='concede-front'&&h?.sign&&h.org===hold.loser&&!opposingMember(s,id,hold.owner)&&secured(final,k,w,hold))
  return quote('Concede control of '+s.world.entities[f.location].name+' and end the campaign',{front:hold.front});
}
export function prepareWar(s,q,t){
 if(validReliefInputs(q))return prepareRelief(s,q,t);
 if(validWarInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const plan=review(s,q.actorId,warSeat(s,q.actorId),q.inputs,false);
  if(plan)return plan;
 }
 return {reason:'war-order-unavailable'};
}
export function applyWar(n,q,p){
 if(validReliefInputs(q))return applyRelief(n,q,p);
 const id=q.actorId,x=q.inputs,kind=x.kind;
 if(!validWarInputs(q)||q.targetId!==localDesk(n,id)||!isDeepStrictEqual(p,review(n,id,warSeat(n,id),x,true)))
  throw Error('stale war decision');
 const k=x.war??freshKey(n),book=n.conquest.wars,w=book[k],time=n.time;
 const r={kind,war:k,name:p.summary,coinDelta:0};
 if(kind==='press-claim'){
  book[k]={home:x.home,target:x.target,from:p.from,to:p.to,by:id,filed:time,expires:time+14*day,votes:[],pledges:{}};
 }else if(vote(kind))w.votes.push({by:id,org:p.body,at:time,support:kind==='support-claim'});
 else if(kind==='issue-ultimatum'){
  rivalry(n,w,id);w.issuer=id;w.sent=time;w.arrives=time+p.delay;w.expires=w.arrives+14*day;r.delivery=p.delay;
 }else if(kind==='cancel-claim')w.cancelled=time;
 else if(kind==='commit-company'){
  w.pledges[p.unit]={by:id,at:time};
  if(w.declared!==undefined)enlist(n,k,p.unit);
 }else if(kind==='recall-pledge')delete w.pledges[p.unit];
 else if(kind==='declare-war')activate(n,k,w,id);
 else if(kind==='secure-hold'){
  const u=n.militaryUnits[p.unit];u.supplies-=p.cost;u.revision=n.revision;r.suppliesSpent=p.cost;
  w.hold={front:p.front,capture:p.capture,at:time,by:id};
 }else if(kind==='restore-control'){
  const f=n.militaryFronts[p.front],loser=held(n,w).loser;
  const restored=recordOccupation(n,f,loser);
  archiveOccupation(n,q,p.front,restored);w.returned=time;
 }else{
  endCampaign(n,k);w.closed=time;w.outcome=kind==='concede-front'?'conceded':'withdrawn';w.decidedBy=id;
  r.endedWars=[k];
 }
 return {...r,status:stage(n,k,book[k])};
}

// Temperament, institutional interest, observed native achievements and
// local burdens shape escalation. No use of a rival's private roster.
function resolve(s,id,w){
 const t=s.actors[id].agency.personality,c=s.civilianSettlements[w.home];
 const local=c.location===s.actors[id].location;
 const strain=local&&(c.shortageDays||c.displaced||c.stability<50)?55:0;
 const pressure=diplomaticNativePressure(s,id,w.from,w.to);
 // Only known history can shape the speaker's willingness. A public
 // defence guarantee deters aggression but never conscripts its sponsor.
 const memory=s.geopolitics?politicalSignal(s,id,w.to).score:0;
 const alliance=protector(s,w.to);
 const guarantee=alliance&&s.actors[id].knowledge.some(k=>{
  const e=s.geopolitics.annals[k];
  return e?.kind==='protection'&&e.from===w.to&&e.to===alliance;
 })?alliance:undefined;
 const restraint=guarantee&&guarantee!==w.from?15:0;
 const ambition=s.actors[id].agency.militaryStrategy?.objective==='conquer'?30:0;
 return t.ambition+t.diligence/2+ambition-t.caution-t.compassion/2-strain-pressure-restraint-memory;
}
export function warChoices(s,id,auto=false){
 const actor=s.actors?.[id],traits=actor?.agency?.personality;
 if(!s.conquest||!actor||!present(s,id)||!localDesk(s,id)||auto&&(!traits||actor.controller!=='world'))return [];
 const h=warSeat(s,id),post=defencePost(s,id),list=[];
 const add=x=>{if(review(s,id,h,x,false))list.push(x);};
 for(const [war,w] of wars(s)){
  const state=stage(s,war,w);
  if(state==='expired'||state==='cancelled')continue;
  const push=kind=>add({kind,war});
  if(!auto){
   for(const kind of kinds)push(kind);
   continue;
  }
  if(state==='filed'&&h?.org===w.from){
   const will=resolve(s,id,w);
   if(h.body)push(will>=10?'support-claim':'oppose-claim');
   else if(h.sign&&s.time-w.filed>=3600){
    if(will>=10&&approval(s,h,w))push('issue-ultimatum');
    else if(s.time-w.filed>=2*day)push('cancel-claim');
   }
  }
  if(['warning','active'].includes(state)&&post?.unit?.commander===id){
   const defending=post.key===w.target;
   if((defending?traits.diligence+traits.compassion:traits.diligence+traits.ambition)>=traits.caution+25)
    push('commit-company');
  }
  if(state==='warning'&&h?.org===w.from&&h.sign){
   if(!rival(s,w.from,w.to)||resolve(s,id,w)<0)push('cancel-claim');
   else if(s.time>=w.arrives+day)push('declare-war');
  }
  if(state==='active'){
   push('secure-hold');
   const hold=held(s,w);
   if(h?.sign&&hold?.loser===h.org&&secured(s,war,w,hold)&&s.time-w.hold.at>=day&&
      traits.caution+traits.compassion>traits.ambition+65)push('concede-front');
   if(h?.org===w.from&&s.time-w.declared>=7*day&&resolve(s,id,w)<10)push('abandon-offensive');
  }
 }
 if(auto&&list.length)return list.slice(0,1);
 if(h?.sign&&!h.occupied&&(!auto||s.politics?.rivalries?.some(r=>[r.from,r.to].includes(h.org)))){
  const places=Object.entries(s.civilianSettlements??{}).map(([k,c])=>[k,jurisdictionAt(s,c.location)?.sovereign]);
  for(const [home,org] of places)if(h.org===org)for(const [target,to] of places){
   if(!to||to===org||auto&&(!rival(s,org,to)||resolve(s,id,{home,from:org,to})<35))continue;
   add({kind:'press-claim',home,target});
   if(auto&&list.length)return list;
  }
 }
 return [...list,...reliefChoices(s,id,auto)];
}
export const warGoals=(s,id)=>warChoices(s,id,true);
export const warPriority=x=>x.kind==='shelter-work'?63:x.kind==='press-claim'?64:
 ['commit-company','secure-hold','share-provisions'].includes(x.kind)?88:81;
function local(s,id,w){
 const loc=s.actors[id]?.location;
 if(loc===s.civilianSettlements[w.home].location)return w.from;
 if(loc===s.civilianSettlements[w.target].location)return w.to;
}
export function warView(s,id){
 if(!s.conquest||!s.actors[id])return;
 const h=warSeat(s,id),rows=[];
 for(const [k,w] of wars(s)){
  const site=local(s,id,w),state=stage(s,k,w);
  const official=(h?.sign||h?.body)&&[w.from,w.to].includes(h.org);
  if(!site&&!official||['cancelled','expired'].includes(state))continue;
  const name=s.civilianSettlements[w.target].name;
  if(state==='filed'){
   if(official&&h.org===w.from){
    const {yes,no}=tally(s,h,{voices:w.votes});
    rows.push({label:'Claim · '+name,value:yes+' for · '+no+' against'});
   }
  }else if(state==='warning'){
   if((site??h.org)===w.to&&s.time<w.arrives)continue;
   rows.push({label:name,value:'Formal demand · open to negotiation'});
  }else{
   const front=site===w.from?w.origin:w.objective;
   if(!isCurrentFront(s,front))continue;
   const f=s.militaryFronts[front],home=front===w.origin?w.from:w.to;
   if(f.owner!==home)rows.push({label:s.world.entities[f.location].name,value:'Held by '+label(s,f.owner)});
   if(state==='active')rows.push({label:name,value:'At war · '+label(s,w.from)+' and '+label(s,w.to)});
   else if(official)rows.push({label:name,value:w.returned?'Control restored':w.outcome==='conceded'?'Control conceded':
    w.outcome==='withdrawn'?'Offensive ended':'Truce'});
  }
 }
 rows.push(...reliefView(s,id));
 return rows.length?rows:undefined;
}
export function nextWarBoundary(s,id){
 if(!s.conquest||!Object.keys(s.conquest.wars).length)return Infinity;
 const h=warSeat(s,id),npc=s.actors[id]?.controller==='world',at=[];
 for(const [k,w] of wars(s)){
  const state=stage(s,k,w),who=local(s,id,w)??h?.org,official=h?.sign||h?.body;
  if(state==='filed'&&official&&h.org===w.from)at.push(w.filed+3600,w.filed+2*day,w.expires);
  if(state==='warning'){
   if(who===w.from)at.push(w.arrives+day,w.expires);
   if(who===w.to&&(npc||s.time>=w.arrives))at.push(w.arrives,w.expires);
  }
  if(state==='active'&&[w.from,w.to].includes(who)){
   const hold=held(s,w);
   if(hold?.location===s.actors[id].location)at.push(hold.event.time+day);
   if(npc&&official)at.push(w.declared+7*day,w.hold?.at+day);
  }
 }
 return Math.min(Infinity,...at.filter(x=>Number.isSafeInteger(x)&&x>s.time));
}
export function warNotice(s,x,id){
 if(!s.conquest||!s.actors[id])return Infinity;
 const w=x.kind==='press-claim'?Object.values(s.conquest.wars).find(w=>w.filed===s.time&&w.target===x.target):
  s.conquest.wars[x.war];
 if(!w)return Infinity;
 const h=warSeat(s,id),side=local(s,id,w)??h?.org;
 if(side===w.to)return w.arrives===undefined?Infinity:Math.max(w.arrives,s.time);
 if(side!==w.from||!h?.sign&&!h?.body&&!defencePost(s,id)?.officer)return Infinity;
 return s.time;
}
