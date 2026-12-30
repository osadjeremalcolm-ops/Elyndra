import {calendarPlaces} from './campaign-history.mjs';
import {targetValues,targetsAt} from './validation-targets.mjs';
// A finite event is an actual condition and a response, not a separate quest inventory.
import {riftDisrupted,riftWindow} from './rift-window.mjs';
import {dailyCivilian,grievanceWindows,displacementDay,civilianReserveAfter} from './civilian-economy.mjs';
import {ownerAt} from './military-territory.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,MAX=Number.MAX_SAFE_INTEGER;
// A relief order can depend on the loss of a particular charted route.
// It does not confiscate stock, fabricate demand or alter the rift itself.
function disrupted(s,l,time=s.time){return !own(l,'disruptionRift')||riftDisrupted(s.dimensionalRifts[l.disruptionRift],time);}
const civic=l=>own(l,'settlement');
const diplomatic=l=>own(l,'treaty');
const aperture=l=>own(l,'surveyRift');
const surveyWindow=(s,l,time=s.time)=>riftWindow(s.dimensionalRifts[l.surveyRift],time);
const surveyComplete=(l,q,result)=>result.success===true&&q.targetId===l.response&&result.discovery?.survey?.target===l.response&&result.discovery.survey.actor===q.actorId;
function validateApertureEvent(s,l,e){
 const w=surveyWindow(s,l,e.openedAt),r=s.dimensionalRifts[l.surveyRift];
 if(!only(e,['status','openedAt','closesAt','openedRevision','windowOpenedAt','closedAt','closedRevision','actor','receipt'])||!['open','expired','resolved'].includes(e.status)||!int(e.openedAt,0,s.time)||!int(e.openedRevision,1,s.revision)||w.schedule!=='open'||e.windowOpenedAt!==w.windowOpensAt||e.closesAt!==Math.min(w.windowClosesAt,e.openedAt+l.duration))throw Error('invalid aperture event');
 if(e.status==='open'){if(Object.keys(e).length!==5)throw Error('invalid open aperture event');return;}
 if(!int(e.closedAt,e.openedAt,s.time)||!int(e.closedRevision,e.openedRevision+1,s.revision))throw Error('invalid aperture closure');
 if(e.status==='expired'){if(e.closedAt<Math.min(e.closesAt,r.severedAt??MAX)||own(e,'actor')||own(e,'receipt'))throw Error('invalid aperture expiry');return;}
 const result=s.history?.[e.receipt]?.result;
 if(e.closedAt>e.closesAt||!own(s.actors,e.actor)||!id(e.receipt)||result?.revision!==e.closedRevision||!surveyComplete(l,{actorId:e.actor,targetId:l.response},result))throw Error('invalid aperture survey receipt');
}
const offer=(s,l)=>s.politics?.treaties?.[l.treaty];
const decisionKinds=['ratify-treaty','reject-treaty','end-treaty'];
function treatyDecision(l,result){
 const p=result.political;
 return result.success===true&&p?.treaty===l.treaty&&decisionKinds.includes(p.kind)&&p.status===({'ratify-treaty':'active','reject-treaty':'rejected','end-treaty':'ended'}[p.kind]);
}
function validateDiplomaticEvent(s,l,e,key){
 const t=offer(s,l);
 if(!t||!only(e,['status','openedAt','closesAt','openedRevision','openingOfferRevision','closedAt','closedRevision','actor','receipt'])||!['open','expired','resolved'].includes(e.status)||!int(e.openedAt,0,s.time)||!int(e.openedRevision,t.revision,s.revision)||e.openingOfferRevision!==t.revision||e.closesAt!==e.openedAt+l.duration||!int(e.closesAt,1,MAX))throw Error('invalid diplomatic event');
 if(e.status==='open'){if(Object.keys(e).length!==5||t.status!=='offered')throw Error('invalid open diplomatic event');return;}
 if(!int(e.closedAt,e.openedAt,s.time)||!int(e.closedRevision,e.openedRevision+1,s.revision))throw Error('invalid diplomatic closure');
 if(e.status==='expired'){if(e.closedAt<e.closesAt||own(e,'actor')||own(e,'receipt'))throw Error('invalid diplomatic expiry');return;}
 const receipt=s.history?.[e.receipt]?.result;
 if(e.closedAt>e.closesAt||!own(s.actors,e.actor)||!id(e.receipt)||receipt?.revision!==e.closedRevision||!treatyDecision(l,receipt))throw Error('invalid diplomatic decision receipt');
}

// Situational prerequisites belong to existing history, not a random
// event director. A GM may combine a dated opening, a real social or
// political outcome and an actual local material need.
function validTrigger(s,x){
 return only(x,['kind','subject','afterRevision'])&&id(x.subject)&&int(x.afterRevision,0,s.revision)&&(
  x.kind==='marriage'&&own(s.families,x.subject)||
  x.kind==='judgment'&&own(s.justiceLaws,x.subject)||
  x.kind==='migration'&&own(s.civilianSettlements,x.subject)||
  x.kind==='discovery'&&s.targets[x.subject]?.context?.sharedSurvey===true||
  x.kind==='arena-result'&&own(s.arenaMatches,x.subject)||
  x.kind==='circle-result'&&own(s.circleContests,x.subject)||
  x.kind==='treaty'&&targetValues(s).some(t=>t.political?.kind==='propose-treaty'&&t.political.treaty===x.subject));
}
function triggerMatches(x,r){
 if(r?.success!==true||!int(r.revision,x.afterRevision+1,MAX))return false;
 if(x.kind==='marriage')return r.social?.marriage?.house===x.subject;
 if(x.kind==='judgment')return r.justice?.kind==='adjudicate'&&r.justice.status==='assessed';
 if(x.kind==='migration'){
  const m=r.military??(r.civic?.kind==='migration-dispatch'?r.civic.transfer:undefined);
  return ['relocate-residents','relocate-displaced'].includes(m?.kind)&&m.destination===x.subject&&int(m.relocated,1,MAX);
 }
 if(x.kind==='discovery')return r.discovery?.survey?.target===x.subject;
 if(x.kind==='arena-result')return r.arena?.match===x.subject&&r.arena.status==='complete';
 if(x.kind==='circle-result')return r.circleContest?.id===x.subject&&r.circleContest.kind==='finish';
 return r.political?.kind==='ratify-treaty'&&r.political.treaty===x.subject&&r.political.status==='active';
}
function matches(s,x,r){
 if(!triggerMatches(x,r))return false;
 if(x.kind!=='judgment')return true;
 const c=s.justiceCases?.[r.justice.caseId],a=s.justiceActions?.[c?.offenseTarget??r.justice.caseId];
 return a?.law===x.subject;
}
function triggerReceipt(s,l,q,result){
 if(!l.trigger)return undefined;
 if(q&&matches(s,l.trigger,result))return q.requestId;
 for(const [key,h] of Object.entries(s.history??{}))if(matches(s,l.trigger,h.result))return key;
}
const responseKind=l=>civic(l)?'attempt':'sell';
// Recovery notices describe one finite contribution, not a promise to
// erase every consequence of a conflict. The civilian owner resolves it.
const condition=l=>l.condition??'grievances';
const provisions=l=>civic(l)&&condition(l)==='provisions';
const provisioningKinds=['relief','purchase-provisions'];
const provisionCount=(s,l)=>s.goods.stocks[l.settlement][s.civilianSettlements[l.settlement].food]??0;
const measure=(s,l)=>{const c=s.civilianSettlements[l.settlement];return l.condition==='provisions'?provisionCount(s,l):l.condition==='infrastructure'?c.infrastructure:l.condition==='displacement'?c.displaced:c.governance.grievances;};
const openingField=l=>provisions(l)?'openingProvisions':condition(l)==='infrastructure'?'openingInfrastructure':condition(l)==='displacement'?'openingDisplaced':'openingGrievances';
const serviceKind=l=>condition(l)==='infrastructure'?'rebuild':condition(l)==='displacement'?'resettle':'civic-service';
// A civilian need belongs to the settlement, not its former administration.
// After an actual change of control, a disclosed equivalent order may answer
// the existing call; never transfer an office, credential, treasury or order.
function civicResponses(s,l){
 const original=s.targets[l.response],p=original.warfare,c=s.civilianSettlements[l.settlement],authority=ownerAt(s,c.location)??c.founder;
 if(!authority||!p.org||authority===p.org)return [l.response];
 return targetsAt(s,l.location,'warfare').filter(([,t])=>{const x=t.warfare;return t.location===l.location&&!t.secret&&x?.settlement===l.settlement&&x.org===authority&&(provisions(l)?provisioningKinds.includes(x.kind):x.kind===p.kind&&(x.kind!=='civic-service'||x.service===p.service))&&t.context?.requiresKnowledge.includes(l.fact);}).map(([key])=>key);
}
const qualifies=(l,level)=>l.condition==='provisions'||l.condition==='infrastructure'?level<=l.threshold:level>=l.threshold;
const validOpening=(l,e)=>{const field=openingField(l),value=e[field];return !own(e,'openingStock')&&['openingGrievances','openingInfrastructure','openingDisplaced','openingProvisions'].every(k=>k===field||!own(e,k))&&int(value,0,provisions(l)?1000000000:condition(l)==='displacement'?1000000:100)&&qualifies(l,value);};
const responseSeconds=(s,l)=>civic(l)?s.targets[l.response].context.seconds:s.targets[l.response].goods.seconds;
function delivered(l,result,actor){
 if(result.success!==true)return false;
 if(!civic(l))return result.inventory?.kind==='sell';
 const m=result.military;
 if(provisions(l))return !!m&&int(m.transferred,1,1000000000)&&(provisioningKinds.includes(m.kind)&&m.settlement===l.settlement||m.kind==='civilian-convoy'&&m.destination===l.settlement);
 if(m?.kind!==serviceKind(l)||m.settlement!==l.settlement)return false;
 if(condition(l)==='infrastructure')return int(m.rebuilt,1,100);
 if(condition(l)==='displacement')return int(m.resettled,1,1000000);
 return m.worker===actor;
}
// Definitions are append-only during a wait. Group addresses once, in
// registry order. Always read the live event record, knowledge, response
// availability, stock, population and political ownership at each cut.
function noticeIndex(s){
 const places=calendarPlaces(s),registry=s.worldEventLaws;
 if(!places||!registry)return;
 if(places.notices?.registry===registry)return places.notices;
 const keys=Object.keys(registry),local=new Map(),order=new Map();
 for(const key of keys){
  const location=registry[key].location;
  let list=local.get(location);
  if(!list)local.set(location,list=[]);
  list.push(key);
  order.set(key,order.size);
 }
 return places.notices={registry,keys,local,order};
}
function goalKeys(s){
 const index=noticeIndex(s);
 if(!index)return Object.keys(s.worldEventLaws??{});
 const events=Object.keys(s.worldEvents??{});
 if(events.length*4>index.keys.length)return index.keys;
 return events.filter(k=>index.order.has(k)).sort((a,b)=>index.order.get(a)-index.order.get(b));
}
// Exclude an unopened civic call only when the present condition is
// insufficient. This guard is valid for a single instant or before the
// next daily tick. Projections spanning midnight still use civilian law.
const unmetNeed=(s,l)=>l.settlement!==undefined&&!qualifies(l,measure(s,l));
export function registerEvents(s,inputs){
 if(inputs.worldEventLaws){
  const places=calendarPlaces(s);
  if(places)places.notices=undefined;
 }
 for(const [key,v] of Object.entries(inputs.worldEventLaws??{})){const m=s.worldEventLaws??={};if(!id(key)||own(m,key)||!rec(v)||(!diplomatic(v)&&!aperture(v)&&(s.targets[v.response]?.progress!==0||(civic(v)?s.targets[v.response]?.context?.uses!==1:s.targets[v.response]?.goods?.uses!==1))))throw Error('invalid event registration');m[key]=structuredClone(v);}
}
export function validateEvents(s){
 for(const k of ['worldEventLaws','worldEvents'])if(own(s,k)&&!rec(s[k]))throw Error('invalid event registry');
 const targets=new Set(),treaties=new Set();
 for(const [key,l] of Object.entries(s.worldEventLaws??{})){
  if(diplomatic(l)){
   if(!id(key)||!only(l,['name','location','fact','duration','treaty'])||typeof l.name!=='string'||!l.name.trim()||!id(l.location)||!id(l.treaty)||!own(s.world?.facts,l.fact)||!int(l.duration,60,30*86400)||treaties.has(l.treaty)||!targetValues(s).some(t=>t.political?.kind==='propose-treaty'&&t.political.treaty===l.treaty)||!targetValues(s).some(t=>t.location===l.location&&t.political?.treaty===l.treaty&&['ratify-treaty','reject-treaty'].includes(t.political.kind)))throw Error('invalid diplomatic event law');
   treaties.add(l.treaty);continue;
  }
  const t=s.targets[l?.response],g=t?.goods;
  if(aperture(l)){
   if(!id(key)||!only(l,['name','location','fact','duration','surveyRift','response'])||typeof l.name!=='string'||!l.name.trim()||!id(l.location)||!own(s.world?.facts,l.fact)||!int(l.duration,60,30*86400)||!own(s.dimensionalRifts,l.surveyRift)||t?.location!==l.location||t.context?.riftSurvey!==l.surveyRift||t.context.sharedSurvey!==true||targets.has(l.response))throw Error('invalid aperture event law');
   targets.add(l.response);continue;
  }
  if(!id(key)||!rec(l)||typeof l.name!=='string'||!l.name.trim()||!id(l.location)||!own(s.world?.facts,l.fact)||!int(l.duration,60,30*86400)||t?.location!==l.location||targets.has(l.response))throw Error('invalid world event law');
  const base=['name','location','fact','threshold','duration','response','notBefore','trigger'];
  if(own(l,'notBefore')&&!int(l.notBefore,0,MAX-l.duration)||own(l,'trigger')&&!validTrigger(s,l.trigger))throw Error('invalid situational event prerequisite');
  if(civic(l)){
   const c=s.civilianSettlements?.[l.settlement],p=t.warfare;
   if(!only(l,[...base,'settlement','condition','disruptionRift','regionalCall'])||own(l,'regionalCall')&&l.regionalCall!==true||!c?.governance||c.location!==l.location||!['grievances','infrastructure','displacement','provisions'].includes(condition(l))||!int(l.threshold,provisions(l)||condition(l)==='infrastructure'?0:1,provisions(l)?c.storage-1:condition(l)==='displacement'?1000000:condition(l)==='infrastructure'?99:100)||(provisions(l)?!provisioningKinds.includes(p?.kind):p?.kind!==serviceKind(l))||p.settlement!==l.settlement||!t.context?.requiresKnowledge.includes(l.fact))throw Error('invalid civic event law');
  }else if(!only(l,[...base,'stockOwner','item','disruptionRift'])||!own(s.goods?.stocks,l.stockOwner)||!own(s.goods?.items,l.item)||!int(l.threshold,0,1000000)||!g||g.kind!=='sell'||g.vendor!==l.stockOwner||g.item!==l.item||!g.requiresKnowledge?.includes(l.fact)||g.uses>1)throw Error('invalid world event law');
  if(own(l,'disruptionRift')&&(!id(l.disruptionRift)||!own(s.dimensionalRifts,l.disruptionRift)))throw Error('invalid event rift dependency');
  targets.add(l.response);
 }
 for(const [key,e] of Object.entries(s.worldEvents??{})){
  const l=s.worldEventLaws?.[key];if(l&&diplomatic(l)){validateDiplomaticEvent(s,l,e,key);continue;}if(l&&aperture(l)){validateApertureEvent(s,l,e);continue;}if(!l||!only(e,['status','openedAt','closesAt','openedRevision','openingStock','openingGrievances','openingInfrastructure','openingDisplaced','openingProvisions','closingProvisions','openingTrigger','closedAt','closedRevision','actor','receipt'])||!['open','resolved','expired','recovered'].includes(e.status)||own(e,'closingProvisions')!==(e.status==='recovered')||!int(e.openedAt,0,s.time)||!int(e.openedRevision,1,s.revision)||(civic(l)?!validOpening(l,e):['openingGrievances','openingInfrastructure','openingDisplaced','openingProvisions'].some(k=>own(e,k))||!int(e.openingStock,0,l.threshold))||e.closesAt!==e.openedAt+l.duration||!int(e.closesAt,1,MAX)||!disrupted(s,l,e.openedAt)||e.openedAt<(l.notBefore??0)||own(e,'openingTrigger')!==own(l,'trigger')||l.trigger&&(!id(e.openingTrigger)||!matches(s,l.trigger,s.history?.[e.openingTrigger]?.result)||s.history[e.openingTrigger].result.revision>e.openedRevision))throw Error('invalid world event');
  if(e.status==='open'){if(Object.keys(e).length!==5+Number(own(l,'trigger'))||(!civic(l)&&s.targets[l.response].goods.uses!==1))throw Error('invalid open event');continue;}
  if(!int(e.closedAt,e.openedAt,s.time)||!int(e.closedRevision,e.openedRevision+1,s.revision))throw Error('invalid event closure');
  if(e.status==='recovered'){if(!provisions(l)||e.closedAt>=e.closesAt||!int(e.closingProvisions,l.threshold+1,1000000000)||own(e,'actor')||own(e,'receipt'))throw Error('invalid event recovery');continue;}
  if(e.status==='expired'){if(e.closedAt<e.closesAt||own(e,'actor')||own(e,'receipt'))throw Error('invalid event expiration');continue;}
  const receipt=s.history?.[e.receipt]?.result;
  if(e.closedAt>e.closesAt||!own(s.actors,e.actor)||!id(e.receipt)||receipt?.revision!==e.closedRevision||!delivered(l,receipt,e.actor)||!receipt.worldEvents?.some(x=>x.id===key&&x.status==='resolved'&&x.actor===e.actor)||(!civic(l)&&s.targets[l.response].goods.uses!==0))throw Error('invalid event delivery receipt');
 }
}
export function prepareEvent(s,q){
 // Validated civic calls and surveys never reserve their actions.
 // Only a sale listing can be exclusive, whatever the requested intent.
 if(q.targetId!==undefined&&s.targets[q.targetId]?.goods?.kind!=='sell')return null;
 const entry=Object.entries(s.worldEventLaws??{}).find(([,l])=>l.response===q.targetId);if(!entry)return null;
 const [key,l]=entry,e=s.worldEvents?.[key];
 // A civic call is a public situation, not an exclusive job reservation.
 // Ordinary services remain legal before opening and after expiration.
 if(civic(l)||aperture(l))return null;
 return q.intent==='sell'&&e?.status==='open'&&s.time<e.closesAt&&s.time+s.targets[q.targetId].goods.seconds<=e.closesAt&&s.actors[q.actorId].knowledge.includes(l.fact)?null:{reason:'event-unavailable'};
}
export function advanceEvents(s,q,result){
 const changed=[];
 for(const key of noticeIndex(s)?.keys??Object.keys(s.worldEventLaws??{})){
  const e=s.worldEvents?.[key];
  // Closed calls are final. Do not poll their rifts or stocks again.
  if(e&&e.status!=='open')continue;
  const l=s.worldEventLaws[key];
  if(!e&&unmetNeed(s,l))continue;
  if(diplomatic(l)){
   const t=offer(s,l);
   if(e?.status==='open'){
    if(s.time<=e.closesAt&&treatyDecision(l,result)){
     Object.assign(e,{status:'resolved',closedAt:s.time,closedRevision:s.revision,actor:q.actorId,receipt:q.requestId});changed.push({id:key,status:'resolved',actor:q.actorId});
    }else if(s.time>=e.closesAt){Object.assign(e,{status:'expired',closedAt:s.time,closedRevision:s.revision});changed.push({id:key,status:'expired'});}
   }else if(!e&&t?.status==='offered'&&s.time<=MAX-l.duration){
    (s.worldEvents??={})[key]={status:'open',openedAt:s.time,closesAt:s.time+l.duration,openedRevision:s.revision,openingOfferRevision:t.revision};changed.push({id:key,status:'open'});
   }
   continue;
  }
  if(aperture(l)){
   const r=s.dimensionalRifts[l.surveyRift],w=surveyWindow(s,l);
   if(e?.status==='open'){
    if(s.time<=e.closesAt&&surveyComplete(l,q,result)){
     Object.assign(e,{status:'resolved',closedAt:s.time,closedRevision:s.revision,actor:q.actorId,receipt:q.requestId});changed.push({id:key,status:'resolved',actor:q.actorId});
    }else if(s.time>=Math.min(e.closesAt,r.severedAt??MAX)){Object.assign(e,{status:'expired',closedAt:s.time,closedRevision:s.revision});changed.push({id:key,status:'expired'});}
   }else if(!e&&w.schedule==='open'&&w.windowClosesAt-s.time>=s.targets[l.response].context.seconds&&s.time<=MAX-l.duration){
    (s.worldEvents??={})[key]={status:'open',openedAt:s.time,closesAt:Math.min(s.time+l.duration,w.windowClosesAt),openedRevision:s.revision,windowOpenedAt:w.windowOpensAt};changed.push({id:key,status:'open'});
   }
   continue;
  }
  const level=civic(l)?measure(s,l):s.goods.stocks[l.stockOwner][l.item]??0;
  if(e?.status==='open'){
   if((provisions(l)?s.actors[q.actorId]?.knowledge.includes(l.fact):q.targetId===l.response||civic(l)&&s.actors[q.actorId]?.knowledge.includes(l.fact)&&civicResponses(s,l).includes(q.targetId))&&s.time<=e.closesAt&&delivered(l,result,q.actorId)){Object.assign(e,{status:'resolved',closedAt:s.time,closedRevision:s.revision,actor:q.actorId,receipt:q.requestId});changed.push({id:key,status:'resolved',actor:q.actorId});}
   else if(s.time>=e.closesAt){Object.assign(e,{status:'expired',closedAt:s.time,closedRevision:s.revision});changed.push({id:key,status:'expired'});}
   else if(provisions(l)&&!qualifies(l,level)){Object.assign(e,{status:'recovered',closedAt:s.time,closedRevision:s.revision,closingProvisions:level});changed.push({id:key,status:'recovered'});}
  }else if(!e&&s.time>=(l.notBefore??0)&&(!l.trigger||triggerReceipt(s,l,q,result))&&(civic(l)?qualifies(l,level)&&s.targets[l.response].context.uses===1&&(!provisions(l)||s.civilianSettlements[l.settlement].resident+s.civilianSettlements[l.settlement].displaced>0):level<=l.threshold)&&disrupted(s,l)&&s.time<=MAX-l.duration){(s.worldEvents??={})[key]={status:'open',openedAt:s.time,closesAt:s.time+l.duration,openedRevision:s.revision,...(l.trigger?{openingTrigger:triggerReceipt(s,l,q,result)}:{}),...(civic(l)?{[openingField(l)]:level}:{openingStock:level})};changed.push({id:key,status:'open'});}
 }
 return changed;
}
export function eventGoals(s,a){
 let who;
 const goals=[];
 // Keep law order even when the order in which events opened differs.
 for(const key of goalKeys(s)){
  const e=s.worldEvents?.[key];
  if(e?.status!=='open'||s.time>=e.closesAt)continue;
  const l=s.worldEventLaws[key];
  if(diplomatic(l)||aperture(l)||!a.knowledge.includes(l.fact))continue;
  const goal=(targetId,id)=>({id,source:'event',targetId,intent:responseKind(l),motive:civic(l)?'aid':'growth',priority:85,repeat:true,done:false,deadline:e.closesAt});
  who??=Object.keys(s.actors).find(k=>s.actors[k]===a);
  if(!civic(l)){
   const t=s.targets[l.response];
   if(s.time+t.goods.seconds<=e.closesAt&&(s.goods.stocks[who]?.[l.item]??0)>=t.goods.quantity)goals.push(goal(l.response,'event-'+key));
   continue;
  }
  if(a.location!==l.location&&!l.regionalCall)continue;
  // The civilian action planner still owns authority, credentials, supplies,
  // compensation and daily limits. A notice cannot confer those rights.
  for(const [i,targetId] of civicResponses(s,l).entries()){
   const c=s.targets[targetId].context;
   if(s.time+c.seconds<=e.closesAt&&c.uses===1&&(!own(c,'actorId')||c.actorId===who)&&c.requiresKnowledge.every(k=>a.knowledge.includes(k)))
    goals.push(goal(targetId,'event-'+key+(i?'-'+i:'')));
  }
 }
 return goals;
}
// Find the first actual disrupted instant at or after a candidate. This
// uses the existing aperture law, including instability and severance.
function firstDisruption(s,l,at){
 if(!own(l,'disruptionRift')||disrupted(s,l,at))return at;
 const r=s.dimensionalRifts[l.disruptionRift],w=riftWindow(r,at);
 const close=w.schedule==='not-yet-open'?riftWindow(r,r.opensAt).windowClosesAt:w.windowClosesAt;
 return Math.min(close??Infinity,r.severedAt??Infinity);
}
// Only a known local change interrupts the player. The world scheduler
// still processes distant or undiscovered changes at their actual times.
export function localEventBoundary(s,a,end){
 const actor=s.actors[a];
 return actor?eventBoundary(s,end,actor):Infinity;
}
export function nextWorldEventBoundary(s,end){
 return eventBoundary(s,end);
}
// Read-only. Only advanceEvents opens, expires or resolves an event.
function eventBoundary(s,end,actor){
 const day=86400,base=Math.floor(s.time/day),next=s.time+1;let earliest=Infinity;
 if(next>end||next>MAX)return Infinity;
 const index=noticeIndex(s),today=Math.floor(end/day)===base;
 const keys=index?(actor?index.local.get(actor.location)??[]:index.keys):Object.keys(s.worldEventLaws??{});
 for(const key of keys){
  if(earliest===next)break;
  const e=s.worldEvents?.[key];if(e&&e.status!=='open')continue;
  const l=s.worldEventLaws[key];
  if(actor&&(l.location!==actor.location||!actor.knowledge.includes(l.fact)))continue;
  if(today&&!e&&unmetNeed(s,l))continue;
  if(e){
   const expires=aperture(l)?Math.min(e.closesAt,s.dimensionalRifts[l.surveyRift].severedAt??MAX):e.closesAt;
   if(expires<=end)earliest=Math.min(earliest,Math.max(next,expires));
   if(!provisions(l))continue;
  }
  const limit=Math.min(end,earliest,e?e.closesAt:MAX-l.duration);
  if(limit<next)continue;
  if(diplomatic(l)){if(offer(s,l)?.status==='offered')return next;continue;}
  if(aperture(l)){
   const w=surveyWindow(s,l,next),seconds=s.targets[l.response].context.seconds;
   if(w.schedule==='open'&&w.windowClosesAt-next>=seconds)return next;
   const at=w.nextOpensAt;
   if(Number.isSafeInteger(at)&&at<=limit){
    const window=surveyWindow(s,l,at);
    if(window.schedule==='open'&&window.windowClosesAt-at>=seconds)earliest=at;
   }
   continue;
  }
  const t=s.targets[l.response];
  if(!e&&(civic(l)?t.context.uses!==1:t.goods.uses!==1))continue;
  if(!e&&l.trigger&&!triggerReceipt(s,l))continue;
  const eligibleAt=Math.max(next,l.notBefore??0);
  if(eligibleAt>limit)continue;
  let at=Infinity;
  // Population, supply and grievance projections first change at a
  // day boundary. Until then use current conditions, still considering
  // the exact disruption time, disclosed trigger, expiry and recovery.
  if(civic(l)&&Math.floor(limit/day)===base){
   const c=s.civilianSettlements[l.settlement];
   if(e){
    if(provisionCount(s,l)>l.threshold)return next;
   }else if((!provisions(l)||c.resident||c.displaced)&&qualifies(l,measure(s,l))){
    at=firstDisruption(s,l,eligibleAt);
   }
  }else if(provisions(l)){
   const c=s.civilianSettlements[l.settlement];
   if(!e&&!c.resident&&!c.displaced)continue;
   const stock=provisionCount(s,l),{production,need}=dailyCivilian(c,s),delta=production-need;
   if(!e){
    if(stock<=l.threshold)at=eligibleAt;
    else if(delta<0)at=(base+Math.ceil((stock-l.threshold)/-delta))*day;
    if(Number.isSafeInteger(at)&&at<=limit){
     at=firstDisruption(s,l,Math.max(at,eligibleAt));
     // An improving settlement may have recovered before the rift closes.
     if(Number.isSafeInteger(at)&&at<=limit){
      const days=Math.floor(at/day)-base;
      const projected=c.development?BigInt(civilianReserveAfter(s,l.settlement,days)):BigInt(stock)+BigInt(delta)*BigInt(days);
      if(projected>BigInt(l.threshold))at=Infinity;
     }
    }
   }else if(stock>l.threshold)at=next;
   else if(c.development&&delta>=0&&c.storage>l.threshold){
    // Growth may improve the net harvest during the call. Its reserve
    // cannot shrink in this phase, so find the first day above threshold.
    let low=1,high=Math.floor(limit/day)-base;
    if(high>0&&civilianReserveAfter(s,l.settlement,high)>l.threshold){
     while(low<high){
      const mid=Math.floor((low+high)/2);
      if(civilianReserveAfter(s,l.settlement,mid)>l.threshold)high=mid;else low=mid+1;
     }
     at=(base+low)*day;
    }
   }else if(delta>0&&c.storage>l.threshold)at=(base+Math.ceil((l.threshold+1-stock)/delta))*day;
  }else if(civic(l)&&condition(l)==='displacement'){
   const start=Math.max(eligibleAt,(base+displacementDay(s,l.settlement,l.threshold))*day);
   if(start<=limit)at=firstDisruption(s,l,start);
  }else if(civic(l)&&condition(l)==='grievances'){
   for(const [first,last] of grievanceWindows(s,l.settlement,l.threshold)){
    const start=Math.max(eligibleAt,(base+first)*day);
    if(start>limit)break;
    const candidate=firstDisruption(s,l,start);
    if(candidate<=limit&&Math.floor(candidate/day)-base<=last){at=candidate;break;}
   }
  }else if(!e){
   const level=civic(l)?measure(s,l):s.goods.stocks[l.stockOwner][l.item]??0;
   if(civic(l)?qualifies(l,level):level<=l.threshold)at=firstDisruption(s,l,eligibleAt);
  }
  if(Number.isSafeInteger(at)&&at<=limit)earliest=at;
 }
 return earliest;
}
export function eventView(s,a){
 const actor=s.actors[a],items=Object.entries(s.worldEventLaws??{}).filter(([key,l])=>s.worldEvents?.[key]&&actor.knowledge.includes(l.fact)&&(!provisions(l)||actor.location===l.location)).map(([id,l])=>{const e=s.worldEvents[id];if(aperture(l))return {id,name:l.name,location:l.location,status:e.status==='open'&&s.time>=e.closesAt?'expired':e.status,closesAt:e.closesAt,...(e.status==='open'&&actor.location===l.location?{response:l.response,intent:'attempt',survey:true}:{}),...(e.actor===a?{completedByYou:true}:{})};if(diplomatic(l))return {id,name:l.name,location:l.location,status:e.status==='open'&&s.time>=e.closesAt?'expired':e.status,closesAt:e.closesAt,...(e.status==='resolved'?{decision:s.history[e.receipt].result.political.status}:{}),...(e.actor===a?{completedByYou:true}:{})};const response=civic(l)?civicResponses(s,l).find(k=>k===l.response||actor.location===l.location&&s.targets[k].context.requiresKnowledge.every(f=>actor.knowledge.includes(f))):l.response,order=s.targets[response??l.response];return {id,name:l.name,location:l.location,status:e.status==='open'&&s.time>=e.closesAt?'expired':e.status,closesAt:e.closesAt,...(e.status==='open'&&s.time<e.closesAt?{...(response?{response,intent:responseKind(l)}:{}),...(civic(l)?{settlement:l.settlement,...(condition(l)==='grievances'?{service:order.warfare.service,...(response?{wage:order.warfare.wage}:{})}:provisions(l)?{recovery:order.warfare.kind,condition:condition(l)}:{recovery:serviceKind(l),condition:condition(l),opening:e[openingField(l)],current:measure(s,l)})}:{quantity:order.goods.quantity,price:order.goods.price})}:{}),...(e.actor===a?{completedByYou:true}:{})};});return items.length?{worldEvents:items}:{};
}
