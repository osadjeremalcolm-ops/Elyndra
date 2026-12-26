// Three offices, three separate decisions. A negotiated frontier change
// cannot be made by signing for another house, or by winning a battle.
import {isDeepStrictEqual} from 'node:util';
import {own,only,key,adult,courtAt,officer,delegation,tally,binding,usable} from './court-government.mjs';
import {localDesk,present} from './family-support.mjs';
import {transferArea,applyTransfer} from './territorial-transfer.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {diplomaticRoute} from './diplomatic-routes.mjs';
import {day,label,accords} from './sovereign-diplomacy.mjs';
import {opposingSides} from './military-territory.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {localInterests} from './political-interests.mjs';
import {politicalSignal} from './political-annals.mjs';
import {receiptAtRevision} from './validation-targets.mjs';

const records=s=>Object.entries(s.geopolitics?.settlements??{});
const seats=(s,w)=>[w.province,s.diplomacy.capitals[w.from],s.diplomacy.capitals[w.to]];
const orgs=w=>[w.administration,w.from,w.to];
const floor=(s,w)=>seats(s,w)[w.hearings.length-1];
const live=(s,w)=>w.enacted===undefined&&w.rejected===undefined&&s.time<w.expires;
const opens=w=>w.hearings.at(-1).arrives+(w.hearings.length===1?day:3600);
const vote=k=>k==='support-transfer'||k==='oppose-transfer';
const sign=k=>k==='seal-transfer';
const exact=(x,fields)=>only(x,fields)&&Object.keys(x).length===fields.length;
export function validSettlementInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!x)return false;
 if(x.kind==='request-transfer')return exact(x,['kind','province','to'])&&key(x.province)&&key(x.to);
 return (vote(x.kind)||sign(x.kind)||x.kind==='reject-transfer')&&
  exact(x,['kind','settlement','round'])&&key(x.settlement)&&[1,2,3].includes(x.round);
}
function bench(s,id){
 if(!s.geopolitics||!present(s,id)||!localDesk(s,id)||!adult(s,id))return;
 const h=courtAt(s,id);
 if(!h?.atSeat||!usable(s,h.location))return;
 return {...h,id,sign:officer(s,id,h),body:delegation(s,id,h)};
}
function impartial(s,w,h){
 return h&&orgs(w).every(k=>k===h.org||!own(s.organisations[k].members,h.id));
}
function area(s,w){
 if(Object.values(s.militaryCampaigns??{}).some(c=>c.status==='active'&&opposingSides(c,w.from,w.to)))return;
 return transferArea(s,w.province,w.from,w.to,w.by);
}
function ready(s,w,i,h){
 if(!h?.sign||h.province!==seats(s,w)[i]||!impartial(s,w,h))return false;
 const voices=w.hearings[i].voices.filter(v=>!v.org||impartial(s,w,bench(s,v.by)));
 return tally(s,h,{voices}).approved;
}
function commitment(s,w,h){
 const round=w.hearings.length;
 for(let i=0;i<round;i++){
  const signer=i===round-1?h:bench(s,w.hearings[i].by);
  if(!ready(s,w,i,signer))return;
 }
 const a=area(s,w);
 if(!a||a.administration!==w.administration)return;
 // Negotiating different obligations requires a fresh hearing.
 if(!isDeepStrictEqual(terms(s,w.province),w.terms))return;
 if(round===3)return {delay:0};
 const delay=diplomaticRoute(s,h.province,seats(s,w)[round])?.seconds;
 if(delay&&Number.isSafeInteger(s.time+delay+14*day))return {delay};
}
function terms(s,province){
 const g=s.estateCharters?.grants[province];
 return g?{liege:g.liege,amount:g.amount,termDays:g.termDays,firstDays:g.firstDays}:null;
}
function canFile(s,h,to){
 if(!h?.sign||h.p.administration!==h.org||h.p.sovereign===h.org||!own(s.diplomacy.capitals,to))return;
 const w={province:h.province,from:h.p.sovereign,to,by:h.id,administration:h.org};
 if(!impartial(s,w,h)||records(s).some(([,m])=>m.province===w.province&&(live(s,m)||
    s.time-(m.enacted??m.rejected??m.expires)<(m.enacted===undefined?30:365)*day)))return;
 const a=area(s,w);
 if(!a||!diplomaticRoute(s,w.province,s.diplomacy.capitals[w.from])||
    !diplomaticRoute(s,s.diplomacy.capitals[w.from],s.diplomacy.capitals[w.to]))return;
 return {...w,terms:terms(s,h.province)};
}
function quote(s,h,x,complete){
 if(!h)return;
 const {kind}=x,seconds=vote(kind)?180:300,end=s.time+(complete?0:seconds),start=end-seconds;
 if(!Number.isSafeInteger(end+14*day))return;
 const offer=(summary,fields={})=>({...x,summary,action:{seconds,dc:0,cost:0},coinDelta:0,...fields});
 if(kind==='request-transfer'){
  if(x.province!==h.province)return;
  const proposal=canFile(s,h,x.to);
  if(proposal)return offer('Open a hearing on joining '+label(s,x.to),{proposal});
  return;
 }
 const w=s.geopolitics.settlements[x.settlement];
 if(!w||w.hearings.length!==x.round||!live(s,w)||end>=w.expires||floor(s,w)!==h.province||
    !impartial(s,w,h)||start<w.hearings.at(-1).arrives)return;
 const name=s.politicalGeography.provinces[w.province].name;
 if(vote(kind)){
  if(h.sign||h.id===w.by||!h.body&&x.round!==1||w.hearings.some(r=>r.by===h.id||
     r.voices.some(v=>v.by===h.id||h.body&&v.org===h.body)))return;
  // Residents and visitors can speak. Only a recognised delegate can bind
  // a voting body. The public voices carry advice to the next two courts.
  return offer((kind==='support-transfer'?'Support':'Oppose')+' the transfer of '+name,h.body?{body:h.body}:{});
 }
 if(!h.sign||(x.round>1&&h.id===w.by)||w.hearings.some(r=>r.by===h.id||r.voices.some(v=>v.by===h.id)))return;
 if(kind==='reject-transfer')return offer('Refuse the transfer of '+name);
 if(start<opens(w))return;
 const plan=commitment(complete?s:projectedMilitary(s,seconds),w,h);
 if(plan)return offer((x.round===3?'Ratify':'Seal')+' the transfer of '+name+' to '+label(s,w.to),plan);
}
export function prepareSettlement(s,q,t){
 if(validSettlementInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const p=quote(s,bench(s,q.actorId),q.inputs,false);
  if(p)return p;
 }
 return {reason:'settlement-unavailable'};
}
export function applySettlement(n,q,p){
 const id=q.actorId,x=q.inputs;
 if(!validSettlementInputs(q)||!p||q.targetId!==localDesk(n,id)||!isDeepStrictEqual(p,quote(n,bench(n,id),x,true)))
  throw Error('stale territorial settlement');
 const k=x.settlement??'settlement-'+n.revision,b=n.geopolitics.settlements,at=n.time;
 const result={kind:x.kind,settlement:k,name:p.summary,coinDelta:0};
 if(x.kind==='request-transfer'){
  if(own(b,k))throw Error('duplicate petition');
  b[k]={...p.proposal,kind:'transfer',opened:at,expires:at+14*day,hearings:[{arrives:at,voices:[]}]};
 }else{
  const w=b[k],r=w.hearings.at(-1);
  if(vote(x.kind))r.voices.push({by:id,at,support:x.kind==='support-transfer',...(p.body?{org:p.body}:{})});
  else if(x.kind==='reject-transfer'){w.rejected=at;w.rejectedBy=id;}
  else{
   r.by=id;r.signed=at;
   if(p.delay){
    w.hearings.push({arrives:at+p.delay,voices:[]});w.expires=at+p.delay+14*day;result.delivery=p.delay;
   }else{
    const a=applyTransfer(n,w.province,w.from,w.to);
    Object.assign(w,{enacted:at,revision:n.revision,handovers:a.handovers,retiredOrders:a.retiredOrders});
    if(a.priorLiege)Object.assign(w,{priorLiege:a.priorLiege,nextLiege:a.nextLiege});
    result.transfer={province:w.province,district:jurisdictionAt(n,a.seat).district,from:w.from,to:w.to};
   }
  }
 }
 return {...result,round:b[k].hearings.length};
}

// Personal testimony stays advisory. Later courts receive only the
// submitted balance of opinion and their own institutional hearing.
function sentiment(w){
 return Math.max(-3,Math.min(3,w.hearings[0].voices.reduce((n,v)=>n+(v.support?1:-1),0)));
}
function inclination(s,h,w){
 const t=s.actors[h.id].agency.personality;
 const memory=o=>politicalSignal(s,h.id,o).score;
 const opinion=4*sentiment(w);
 const bond=accords(s,w.from,w.to).some(t=>t.kind==='alliance')?10:0;
 if(h.province===w.province){
  const evidence=localInterests(s,h.id,h.province,w.to).score;
  return evidence+memory(w.to)-memory(w.from)+opinion+(t.ambition-t.caution)/4-12;
 }
 if(h.org===w.from)return opinion+bond+memory(w.to)+(t.compassion-t.ambition)/3-12;
 return opinion+bond+memory(w.from)+(t.ambition+t.diligence-2*t.caution)/4;
}
export function settlementChoices(s,id,auto=false){
 const h=bench(s,id),a=s.actors[id];
 if(!h||auto&&(a.controller!=='world'||!a.agency?.personality))return [];
 const choices=[];
 const add=x=>{if(quote(s,h,x,false))choices.push(x);};
 for(const [settlement,w] of records(s)){
  if(!live(s,w)||floor(s,w)!==h.province||s.time<w.hearings.at(-1).arrives)continue;
  const round=w.hearings.length;
  const push=kind=>add({kind,settlement,round});
  if(!auto){
   for(const kind of ['support-transfer','oppose-transfer','seal-transfer','reject-transfer'])push(kind);
  }else if(!h.sign){
   const t=a.agency.personality;
   if(h.body||t.diligence+t.sociability>=115)push(inclination(s,h,w)>=0?'support-transfer':'oppose-transfer');
  }else if(s.time>=opens(w)){
   if(inclination(s,h,w)>=0)push('seal-transfer');
   if(!choices.length&&s.time>=opens(w)+day)push('reject-transfer');
  }
  if(auto&&choices.length)return choices;
 }
 if(!h.sign||h.p.administration!==h.org||h.p.sovereign===h.org)return choices;
 const candidates=[];
 for(const to of Object.keys(s.diplomacy.capitals)){
  if(to===h.p.sovereign)continue;
  const x={kind:'request-transfer',province:h.province,to};
  if(!auto){add(x);continue;}
  // An ambitious personality alone cannot volunteer a flourishing province.
  const local=localInterests(s,id,h.province,to).score;
  if(local+politicalSignal(s,id,to).score-politicalSignal(s,id,h.p.sovereign).score<10)continue;
  const w={...x,from:h.p.sovereign,hearings:[{voices:[]}]};
  const score=inclination(s,h,w);
  if(score>=5&&quote(s,h,x,false))candidates.push({score,x});
 }
 if(candidates.length)choices.push(candidates.sort((a,b)=>b.score-a.score)[0].x);
 return choices;
}
export function settlementView(s,id){
 const h=bench(s,id),out=[];
 if(!h)return out;
 for(const [,w] of records(s)){
  const r=w.hearings.at(-1);
  if(!live(s,w)||h.province!==floor(s,w)||s.time<r.arrives||!impartial(s,w,h)||
     w.province!==h.province&&!h.sign&&!h.body)continue;
  const {yes,no,forwards,against}=tally(s,h,r);
  const subject=s.politicalGeography.provinces[w.province].name;
  out.push({label:subject,value:label(s,w.from)+' → '+label(s,w.to)});
  if(h.sign||h.body)out.push({label:'Delegations',value:yes+' for · '+no+' against'});
  if(forwards||against)out.push({label:'Public testimony',value:forwards+' for · '+against+' against'});
  if(h.province===w.province){
   const interest=localInterests(s,id,w.province,w.to);
   for(const value of interest.reasons.slice(0,2))out.push({label:'Local evidence',value});
  }
 }
 return out;
}
function interested(s,h,w){
 return h&&live(s,w)&&floor(s,w)===h.province&&(h.sign||h.body||w.province===h.province)&&impartial(s,w,h);
}
export function nextSettlementBoundary(s,id){
 if(!s.geopolitics||!Object.keys(s.geopolitics.settlements).length)return Infinity;
 const h=bench(s,id),npc=s.actors[id]?.controller==='world';
 let next=Infinity;
 for(const [,w] of records(s)){
  if(!interested(s,h,w))continue;
  const at=w.hearings.at(-1).arrives;
  if(at>s.time){if(npc)next=Math.min(next,at);continue;}
  for(const t of [opens(w),opens(w)+day,w.expires])if(t>s.time)next=Math.min(next,t);
 }
 return next;
}
export function settlementNotice(s,x,id){
 const w=s.geopolitics.settlements[x.settlement??'settlement-'+s.revision];
 if(!w||!interested(s,bench(s,id),w))return Infinity;
 return Math.max(s.time,w.hearings.at(-1).arrives);
}

export function validateSettlements(s){
 const fail=()=>{throw Error('invalid territorial settlement');};
 const actor=id=>key(id)&&own(s.actors,id),int=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
 const latest=new Map(),pending=new Set();
 for(const [k,w] of records(s)){
  if(!/^settlement-[1-9][0-9]*$/.test(k)||!only(w,['province','from','to','by','administration','terms','kind','opened',
     'expires','hearings','rejected','rejectedBy','enacted','revision','handovers','retiredOrders','priorLiege','nextLiege'])||
     w.kind!=='transfer'||!actor(w.by)||!key(w.province)||!int(w.opened,0,s.time)||!Array.isArray(w.hearings)||
     !int(w.hearings.length,1,3)||new Set(orgs(w)).size!==3||!orgs(w).every(o=>key(o)&&own(s.organisations,o)))fail();
  const p=s.politicalGeography.provinces[w.province],places=seats(s,w),people=new Set(),bodies=new Set();
  if(!p||p.administration!==w.administration||!places.every(j=>own(s.courtGovernment.seats,j))||
     w.expires!==w.hearings.at(-1).arrives+14*day||!Number.isSafeInteger(w.expires))fail();
  const start=receiptAtRevision(s,Number(k.slice(11)))?.finance;
  if(start?.kind!=='request-transfer'||start.settlement!==k)fail();
  if(w.terms!==null&&(!exact(w.terms,['liege','amount','termDays','firstDays'])||
     w.terms.liege!==places[1]||!int(w.terms.amount,1,1000000)||!int(w.terms.termDays,30,730)||
     !int(w.terms.firstDays,1,w.terms.termDays)))fail();
  const done=own(w,'enacted'),refused=own(w,'rejected');
  if(refused!==own(w,'rejectedBy')||refused&&(done||!actor(w.rejectedBy)||
    !int(w.rejected,w.hearings.at(-1).arrives+300,Math.min(s.time,w.expires-1))))fail();
  for(let i=0;i<w.hearings.length;i++){
   const r=w.hearings[i],before=w.hearings[i-1],c=s.courtGovernment.seats[places[i]],signed=own(r,'signed');
   if(!only(r,['arrives','voices','by','signed'])||!Array.isArray(r.voices)||!Number.isSafeInteger(r.arrives)||
      (i===0?r.arrives!==w.opened:r.arrives<=before.signed)||signed!==own(r,'by')||
      signed!==(i<w.hearings.length-1||done)||signed&&(!actor(r.by)||people.has(r.by)||i>0&&r.by===w.by||
       !int(r.signed,r.arrives+(i===0?day:3600)+300,Math.min(s.time,r.arrives+14*day-1))))fail();
   if(signed)people.add(r.by);
   for(const v of r.voices){
    if(!only(v,['by','org','at','support'])||!actor(v.by)||v.by===w.by||people.has(v.by)||
       typeof v.support!=='boolean'||!int(v.at,r.arrives+180,Math.min(s.time,r.signed??w.rejected??r.arrives+14*day-1))||
       !v.org&&(i>0||own(v,'org'))||v.org&&(![orgs(w)[i],...(c.delegations??[])].includes(v.org)||bodies.has(v.org)))fail();
    people.add(v.by);if(v.org)bodies.add(v.org);
   }
   if(signed&&binding(c)&&r.voices.filter(v=>v.support&&v.org).length<2)fail();
  }
  if(done){
   if(w.hearings.length!==3||w.enacted!==w.hearings[2].signed||!int(w.revision,1,s.revision)||
      !int(w.retiredOrders,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(w.handovers)||
      new Set(w.handovers).size!==w.handovers.length||w.handovers.some(id=>!key(id)||!p.locations.includes(s.militaryFronts?.[id]?.location))||
      (w.terms?(w.priorLiege!==places[1]||w.nextLiege!==places[2]):own(w,'priorLiege')||own(w,'nextLiege')))fail();
   const r=receiptAtRevision(s,w.revision)?.finance;
   if(r?.kind!=='seal-transfer'||r.settlement!==k||r.transfer?.province!==w.province||
      r.transfer.from!==w.from||r.transfer.to!==w.to)fail();
   const prior=latest.get(w.province);
   if(prior&&(w.from!==prior.to||w.revision<=prior.revision||w.opened<prior.enacted+365*day))fail();
   latest.set(w.province,w);
  }else{
   if(['revision','handovers','retiredOrders','priorLiege','nextLiege'].some(field=>own(w,field)))fail();
   if(live(s,w)){
    if(p.sovereign!==w.from||pending.has(w.province))fail();
    pending.add(w.province);
   }
  }
 }
 for(const w of latest.values())if(s.politicalGeography.provinces[w.province].sovereign!==w.to)fail();
}
