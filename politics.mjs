import {racialAdultYears} from './species.mjs';
import {targetEntries,targetValues} from './validation-targets.mjs';
import {contractIntents,validContractTarget,validateInstitutionalContracts,prepareContract,applyContract,contractView,institutionalContractGoals} from './institutional-contracts.mjs';
export {institutionalContractGoals};
import {recognitionIntents,validRecognitionTarget,validateRecognitions,recognised,prepareRecognition,applyRecognition,recognitionView,recognitionGoals,validatePrestigeEditions,recognitionPetitionReady} from './institutional-recognition.mjs';
export {recognitionGoals,recognitionPetitionReady};
import {createHash} from 'node:crypto';
import {deceased} from './lifecycle.mjs';
import {familyEligible,familyVacancyOrder,personalBonds} from './families.mjs';
import {populationAdult} from './population.mjs';
import {estateLedger} from './estate-charters.mjs';
// Political actions use existing institutional authority, actor decisions and chronology.
import {hasCredential} from './professions.mjs';
import {diplomaticNativePressure} from './military-strategy.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const text=x=>typeof x==='string'&&x.trim().length>0;
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
// Resolve the combined catalogue at call time: native/lifecycle imports may load politics before recognition or contracts have initialised.
export const politicalIntents=()=>['propose-treaty','ratify-treaty','reject-treaty','end-treaty','declare-rivalry','end-rivalry','set-objective','nominate-successor','accept-succession','reject-succession','cancel-succession',...recognitionIntents,...contractIntents];
const treatyKinds=['alliance','trade','truce'];
const role=(o,a)=>o.roles[o.members[a]?.role];
const authority=(o,a)=>role(o,a)?.permissions.includes('appoint')??false;
const org=(s,k)=>id(k)&&own(s.organisations,k);
const pair=(a,b)=>JSON.stringify([a,b]);
const parties=(r,a,b)=>r.from===a&&r.to===b||r.from===b&&r.to===a;
const empty=()=>({treaties:{},rivalries:[],nominations:{}});
const stamp=(s,r)=>uint(r)&&r>0&&r<=s.revision;
const credential=(s,a,r)=>!r.credential||hasCredential(s.actors[a],r.credential);
const successionActions=['nominate-successor','accept-succession','reject-succession','cancel-succession'];
// A private house has no recruitment board. Its seat and the house fact
// supply the venue and disclosure, without opening membership to visitors.
function houseSeat(s,province){
 if(s.estateCharters?.version!==1||!own(s.estateCharters.grants,province))return;
 const row=s.politicalGeography?.provinces[province],org=row?.administration,o=s.organisations?.[org],family=s.families?.[org];
 if(!o||s.world?.entities[org]?.kind!=='noble-house'||family?.organisation!==org||!family.succession)return;
 const knowledge=o.entryFact??'fact-'+org,f=s.world.facts[knowledge];
 if(f?.kind==='fact'&&f.entityId===org)return {org,location:row.seat,knowledge,estateProvince:province};
}
function entitledOfficer(s,org,a){
 const o=s.organisations[org],lead=role(o,a);
 return authority(o,a)&&familyEligible(s,org,a)&&!Object.values(o.roles).some(r=>r.permissions.includes('appoint')&&r.rank>lead.rank);
}
export function livingAdult(s,a){
 const actor=s.actors[a],l=s.lifecycles?.[a];
 return !!actor?.living?.health.hp&&!deceased(s,a)&&populationAdult(s,a)&&
  (!l||l.ageSeconds+s.time-l.registeredAt>=racialAdultYears(actor.living,s)*365*86400);
}
export function installEstateSuccession(s){
 if(s.estateCharters?.version!==1)return;
 const authored=new Set(targetValues(s).flatMap(({political:p})=>p?.kind==='nominate-successor'&&!p.estateProvince?[p.org]:[]));
 for(const province of Object.keys(s.estateCharters?.grants??{})){
  const seat=houseSeat(s,province);
  if(!seat||authored.has(seat.org))continue;
  const {org,location,knowledge}=seat,o=s.organisations[org],members=Object.keys(o.members);
  const heads=members.filter(a=>livingAdult(s,a)&&entitledOfficer(s,org,a));
  if(!heads.length)continue;
  // Keep potential heirs available when they mature. Eligibility to
  // nominate or answer is always checked again at the time of the act.
  const eligible=members.filter(a=>!deceased(s,a)&&familyEligible(s,org,a)&&heads.some(h=>{
   const lead=role(o,h),fallback=o.roles[o.entryRole];
   return lead.rank>Math.max(role(o,a).rank,fallback.rank)&&credential(s,a,lead)&&credential(s,h,fallback);
  }));
  if(!eligible.length)continue;
  function add(kind,incoming){
   const id='estate-succession-'+createHash('sha256').update(JSON.stringify([province,org,kind,incoming])).digest('hex').slice(0,32);
   if(own(s.targets,id))return;
   s.targets[id]={location,progress:0,political:{org,kind,estateProvince:province,knowledge,seconds:3,cost:0,uses:Number.MAX_SAFE_INTEGER,
    ...(incoming?{incoming,fallback:o.entryRole}:{})}};
  }
  for(const a of eligible)add('nominate-successor',a);
  // One shared response set regardless of the number of heirs or claimants.
  for(const kind of successionActions.slice(1))add(kind);
 }
}
// An optional dynastic treaty is a political act, never a consequence
// automatically granted by a personal union. Its declared basis is explicit.
const dynasticHouse=(s,org,person)=>Object.entries(s.families??{}).some(([h,f])=>f.organisation===org&&s.kinship?.[person]?.houses.includes(h));
const marriageBasis=(s,a,b)=>personalBonds(s,a).find(x=>x.partner===b&&x.kind==='confirmed'&&x.status==='active'&&x.marriage);
function validTreaty(s,r){return rec(r)&&org(s,r.from)&&org(s,r.to)&&r.from!==r.to&&treatyKinds.includes(r.kind)&&text(r.terms);}
export function validatePolitics(s){
 const d=s.politics;
 if(d!==undefined){
  if(!only(d,['treaties','rivalries','nominations','recognitions','prestigeEditions','contracts'])||!rec(d.treaties)||!Array.isArray(d.rivalries)||!rec(d.nominations))throw Error('invalid politics');
  for(const [k,r] of Object.entries(d.treaties))if(!id(k)||!validTreaty(s,r)||!only(r,['from','to','kind','terms','status','revision','changed','proposedBy','dynasticPartner','household'])||!own(s.actors,r.proposedBy)||own(r,'dynasticPartner')!==own(r,'household')||own(r,'dynasticPartner')&&(!own(s.actors,r.dynasticPartner)||r.dynasticPartner===r.proposedBy||!id(r.household))||!['offered','active','rejected','ended'].includes(r.status)||!stamp(s,r.revision)||!stamp(s,r.changed)||r.changed<r.revision)throw Error('invalid treaty');
  validateRecognitions(s,d);validatePrestigeEditions(s,d);validateInstitutionalContracts(s,d);
  const seen=new Set();for(const r of d.rivalries){if(!only(r,['from','to','revision'])||!org(s,r.from)||!org(s,r.to)||r.from===r.to||!stamp(s,r.revision)||seen.has(pair(r.from,r.to)))throw Error('invalid rivalry');seen.add(pair(r.from,r.to));}
  for(const [k,n] of Object.entries(d.nominations)){const o=s.organisations?.[k];if(!org(s,k)||!only(n,['outgoing','incoming','leadRole','oldRole','fallback','revision'])||!own(s.actors,n.outgoing)||!own(s.actors,n.incoming)||n.outgoing===n.incoming||![n.leadRole,n.oldRole,n.fallback].every(r=>own(o.roles,r))||!stamp(s,n.revision))throw Error('invalid nomination');}
 }
 for(const t of targetValues(s)){
  if(own(t,'political')){
   const p=t.political;if(!rec(p)||!org(s,p.org)||!politicalIntents().includes(p.kind)||!positive(p.seconds)||!uint(p.cost)||!uint(p.uses)||['organisation','goods','context','profession','travel','social','healthCare','nativePractice','nativeChallenge','affiliation','treatyAccess'].some(k=>own(t,k)))throw Error('invalid political target');
   let fields=[];
   if(p.kind==='propose-treaty'){fields=['treaty','other','type','terms','dynasticPartner','requiresRecognition'];if(p.requiresRecognition!==undefined&&!id(p.requiresRecognition))throw Error('invalid recognition requirement');if(own(p,'dynasticPartner')&&(!own(s.actors,p.dynasticPartner)||p.type!=='alliance')||!id(p.treaty)||!validTreaty(s,{from:p.org,to:p.other,kind:p.type,terms:p.terms}))throw Error('invalid treaty proposal');}
   else if(contractIntents.includes(p.kind)){fields=p.kind==='open-institutional-contract'?['contract','type','title','reward','opensAt','closesAt','knowledge','entries']:['contract'];if(!validContractTarget(s,p,t))throw Error('invalid institutional contract target');}
   else if(recognitionIntents.includes(p.kind)){fields=p.kind==='publish-prestige'?['category','knowledge']:p.kind==='petition-recognition'?['recognition','issuer','objective','minimumStanding','title','knowledge']:['recognition'];if(!validRecognitionTarget(s,p,t))throw Error('invalid recognition target');}
   else if(['ratify-treaty','reject-treaty','end-treaty'].includes(p.kind)){fields=['treaty'];if(!id(p.treaty))throw Error('invalid treaty reference');}
   else if(['declare-rivalry','end-rivalry'].includes(p.kind)){fields=['other'];if(!org(s,p.other)||p.org===p.other)throw Error('invalid rivalry target');}
   else if(p.kind==='set-objective'){fields=['objective','description','required'];if(!id(p.objective)||!text(p.description)||!positive(p.required))throw Error('invalid objective proposal');}
   else if(p.kind==='nominate-successor'){fields=['incoming','fallback'];if(!own(s.actors,p.incoming)||!own(s.organisations[p.org].roles,p.fallback))throw Error('invalid succession target');}
   else if(['accept-succession','reject-succession'].includes(p.kind)&&own(p,'vacancy')){fields=['vacancy','knowledge'];if(!own(s.actors,p.vacancy)||!own(s.lifecycles,p.vacancy)||s.world?.facts[p.knowledge]?.entityId!==p.org||s.world.facts[p.knowledge].kind!=='fact'||!Object.values(s.families??{}).some(f=>f.organisation===p.org&&f.succession?.vacancy==='seniority'))throw Error('invalid hereditary vacancy');}
   if(own(p,'estateProvince')){
    const seat=houseSeat(s,p.estateProvince);
    if(!id(p.estateProvince)||!successionActions.includes(p.kind)||seat?.org!==p.org||seat.location!==t.location||seat.knowledge!==p.knowledge||
       p.kind==='nominate-successor'&&p.fallback!==s.organisations[p.org].entryRole)throw Error('invalid estate succession');
    fields.push('estateProvince','knowledge');
   }
   if(!only(p,['org','kind','seconds','cost','uses',...fields]))throw Error('unexpected political fields');
  }
  if(own(t,'treatyAccess')){const a=t.treatyAccess;if(!only(a,['treaty','org'])||!id(a.treaty)||!org(s,a.org))throw Error('invalid treaty access');}
 }
}
export function prepareTreatyAccess(s,t,a){
 if(!t.treatyAccess)return null;
 const {treaty,org}=t.treatyAccess,r=s.politics?.treaties[treaty];
 if(r?.status!=='active'||![r.from,r.to].includes(org)||!own(s.organisations[org].members,a))return {reason:'treaty-access'};
 return null;
}
function successionValid(s,o,n){const lead=role(o,n.outgoing),old=role(o,n.incoming),fallback=o.roles[n.fallback];return lead&&old&&o.members[n.outgoing].role===n.leadRole&&o.members[n.incoming].role===n.oldRole&&authority(o,n.outgoing)&&lead.rank>old.rank&&lead.rank>fallback.rank&&credential(s,n.incoming,lead)&&credential(s,n.outgoing,fallback);}
function vacancySuccessor(s,p){
 const o=s.organisations[p.org],prior=p.vacancy,lead=role(o,prior),n=s.politics?.nominations[p.org];
 if(p.estateProvince&&(!entitledOfficer(s,p.org,prior)||!estateLedger(s,p.estateProvince)?.active))return null;
 if(!lead||!authority(o,prior)||!deceased(s,prior)||lead.rank<=o.roles[o.entryRole].rank||n&&!deceased(s,n.incoming)&&successionValid(s,o,n)&&familyEligible(s,p.org,n.incoming))return null;
 const live=a=>s.actors[a]?.living?.health.hp>0&&!deceased(s,a);
 if(Object.keys(o.members).some(a=>live(a)&&authority(o,a)&&role(o,a).rank>=lead.rank))return null;
 // A refusal is scoped to this institution and this deceased predecessor.
 // The committed political receipt is already durable; no second ledger.
 const declined=new Set(Object.values(s.history??{}).flatMap(h=>{
  const r=h.result,x=r?.political;
  return r?.status==='committed'&&r.success===true&&r.revision>s.lifecycles[prior].death.revision&&x?.kind==='reject-succession'&&x.org===p.org&&x.predecessor===prior?[x.declined]:[];
 }));
 return familyVacancyOrder(s,p.org,Object.keys(o.members).filter(a=>!declined.has(a)&&live(a)&&(p.estateProvince?livingAdult(s,a):populationAdult(s,a))&&role(o,a).rank<lead.rank&&credential(s,a,lead)));
}
// Publish ordinary political response targets after a real death. The
// vacancy planner still decides the eligible heir; no office is awarded
// merely because a death occurred.
export function publishHouseVacancies(s,previousRevision){
 for(const [prior,l] of Object.entries(s.lifecycles??{})){
  if(!l.death||l.death.revision<=previousRevision)continue;
  for(const [org,o] of Object.entries(s.organisations??{})){
   if(s.world?.entities[org]?.kind!=='noble-house'||s.families?.[org]?.succession?.vacancy!=='seniority'||!authority(o,prior))continue;
   const lead=role(o,prior);
   if(Object.values(o.roles).some(r=>r.permissions.includes('appoint')&&r.rank>lead.rank))continue;
   const base=s.targets[org+'-join'];
   const closed=!o.entryFact||base?.organisation?.id!==org;
   const seat=closed&&Object.keys(s.estateCharters?.grants??{}).map(k=>houseSeat(s,k)).find(x=>x?.org===org);
   if(closed&&(!seat||!entitledOfficer(s,org,prior)))continue;
   const headquarters=Object.values(o.offices??{}).find(x=>x.office==='headquarters');
   const location=seat?.location??headquarters?.location??base.location;
   const key='house-vacancy-'+createHash('sha256').update(JSON.stringify([org,prior,l.death.revision])).digest('hex').slice(0,32);
   for(const kind of ['accept-succession','reject-succession']){
    const id=key+'-'+kind;
    if(!own(s.targets,id))s.targets[id]={location,progress:0,political:{org,kind,vacancy:prior,knowledge:seat?.knowledge??o.entryFact,
     ...(seat?{estateProvince:seat.estateProvince}:{}),seconds:3,cost:0,uses:1}};
   }
  }
 }
}
export function houseSuccessionGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n||!actor.living?.health.hp||deceased(s,a))return [];
 const willing=n.personality.ambition+n.personality.diligence>=n.personality.caution+40,intent=willing?'accept-succession':'reject-succession';
 const out=targetEntries(s).filter(([id,t])=>{
  const p=t.political;
  if(!id.startsWith('house-vacancy-')||t.secret||t.location!==actor.location||p?.kind!==intent||!p.uses||
     !actor.knowledge.includes(p.knowledge)||vacancySuccessor(s,p)!==a)return false;
  return !n.goals.some(g=>{
   const q=s.targets[g.targetId]?.political;
   return !g.done&&(g.targetId===id||p.estateProvince&&q?.org===p.org&&q.vacancy===p.vacancy);
  });
 }).map(([targetId])=>({id:targetId,targetId,intent,source:'house-succession',motive:'duty',priority:75,repeat:false,done:false}));
 // A nominated person decides separately. The same disposition and
 // transfer checks apply to chartered estates and spirit handovers.
 const independent=id=>!!s.spirits?.[id]?.lineage&&!s.spirits[id].artifact;
 for(const [org,nomination] of Object.entries(s.politics?.nominations??{})){
  const o=s.organisations[org];
  if(nomination.incoming!==a)continue;
  const kind=s.world.entities[org]?.kind,estate=kind==='noble-house'&&!!s.estateCharters;
  if(!estate&&(n.politicalStrategy!==true||!['guild','company','sect','clan'].includes(kind)||!independent(a)&&!independent(nomination.outgoing)))continue;
  if(!actor.knowledge.includes(o.entryFact??'fact-'+org)||!o.members[a]||!successionValid(s,o,nomination)||!familyEligible(s,org,a))continue;
  // Preserve any explicitly authored response, including an authored refusal.
  if(n.goals.some(g=>!g.done&&['accept-succession','reject-succession'].includes(g.intent)&&s.targets[g.targetId]?.political?.org===org))continue;
  for(const [targetId,t] of targetEntries(s)){
   const p=t.political;
   if(p?.org!==org||p.vacancy!==undefined||!['accept-succession','reject-succession'].includes(p.kind)||!p.uses||t.secret||t.opportunity||t.location!==actor.location||estate&&!p.estateProvince||!politicalOpportunityAllowed(s,actor,t))continue;
   const plan=preparePolitics(s,actor,t,{actorId:a,intent:p.kind,targetId});
   if(plan.reason)continue;
   out.push({id:targetId,targetId,intent:p.kind,source:'institutional-succession',motive:'duty',priority:75,repeat:false,done:false});
   break;
  }
 }
 return out;
}
export function preparePolitics(s,a,t,q){
 const p=t.political;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 const o=s.organisations[p.org],d=s.politics??empty(),actor=q.actorId,r=own(d.treaties,p.treaty)?d.treaties[p.treaty]:null,n=d.nominations[p.org];
 if(!a.living||!p.uses)return {reason:'political-unavailable'};
 if(p.estateProvince!==undefined){
  const seat=houseSeat(s,p.estateProvince);
  if(seat?.org!==p.org||seat.location!==t.location||a.location!==seat.location||seat.knowledge!==p.knowledge||
     !a.knowledge.includes(p.knowledge)||!own(o.members,actor)||!livingAdult(s,actor)||!estateLedger(s,p.estateProvince)?.active)
   return {reason:'succession-unavailable'};
  if(p.kind==='nominate-successor'&&(!entitledOfficer(s,p.org,actor)||!livingAdult(s,p.incoming))||
     p.kind==='accept-succession'&&p.vacancy===undefined&&(!n||!entitledOfficer(s,p.org,n.outgoing)))
   return {reason:'succession-unavailable'};
 }
 if(contractIntents.includes(p.kind))return prepareContract(s,a,t,q,p);
 if(recognitionIntents.includes(p.kind))return prepareRecognition(s,a,t,q,p);
 if(p.kind==='accept-succession'){
  if(p.vacancy!==undefined){if(!a.knowledge.includes(p.knowledge)||vacancySuccessor(s,p)!==actor)return {reason:'succession-unavailable'};}
  else if(!n||n.incoming!==actor||!successionValid(s,o,n)||!familyEligible(s,p.org,actor))return {reason:'succession-unavailable'};
 }else if(p.kind==='reject-succession'){
  if(p.vacancy!==undefined){if(!a.knowledge.includes(p.knowledge)||vacancySuccessor(s,p)!==actor)return {reason:'succession-unavailable'};}
  else if(!n||n.incoming!==actor)return {reason:'succession-unavailable'};
 }else if(!authority(o,actor))return {reason:'organisation-authority'};
 let dynastic;
 const rival=(x,y)=>d.rivalries.some(v=>parties(v,x,y));
 const active=(x,y)=>Object.values(d.treaties).some(v=>v.status==='active'&&parties(v,x,y));
 switch(p.kind){
 case 'propose-treaty':
  if(p.requiresRecognition&&!recognised(s,p.requiresRecognition,p.org,p.other))return {reason:'recognition-required'};
  if(p.dynasticPartner!==undefined){
   const partner=p.dynasticPartner,bond=marriageBasis(s,actor,partner);
   if(!bond||!dynasticHouse(s,p.org,actor)||!dynasticHouse(s,p.other,partner)||!authority(s.organisations[p.other],partner)||deceased(s,partner)||!s.actors[partner].living?.health.hp)return {reason:'dynastic-basis'};
   dynastic={dynasticPartner:partner,household:bond.id};
  }
  if(r||p.type!=='truce'&&rival(p.org,p.other)||Object.values(d.treaties).some(v=>['offered','active'].includes(v.status)&&v.kind===p.type&&parties(v,p.org,p.other)))return {reason:'treaty-unavailable'};break;
 case 'ratify-treaty':case 'reject-treaty':
  if(!r||r.status!=='offered'||r.to!==p.org||r.proposedBy===actor||own(s.organisations[r.from].members,actor))return {reason:'treaty-unavailable'};
  if(r.dynasticPartner!==undefined&&actor!==r.dynasticPartner)return {reason:'dynastic-basis'};
  if(p.kind==='ratify-treaty'&&r.dynasticPartner!==undefined&&(!dynasticHouse(s,r.from,r.proposedBy)||!authority(s.organisations[r.from],r.proposedBy)||!dynasticHouse(s,r.to,actor)||marriageBasis(s,r.proposedBy,actor)?.id!==r.household||deceased(s,r.proposedBy)))return {reason:'dynastic-basis'};
  if(p.kind==='ratify-treaty'&&r.kind!=='truce'&&rival(r.from,r.to))return {reason:'treaty-unavailable'};break;
 case 'end-treaty':if(!r||!['offered','active'].includes(r.status)||r.status==='offered'&&r.from!==p.org||![r.from,r.to].includes(p.org))return {reason:'treaty-unavailable'};break;
 case 'declare-rivalry':if(active(p.org,p.other)||d.rivalries.some(v=>v.from===p.org&&v.to===p.other))return {reason:'rivalry-unavailable'};break;
 case 'end-rivalry':if(!d.rivalries.some(v=>v.from===p.org&&v.to===p.other))return {reason:'rivalry-unavailable'};break;
 case 'set-objective':if(own(o.objectives,p.objective))return {reason:'objective-exists'};break;
 case 'nominate-successor':{
  const lead=role(o,actor),old=role(o,p.incoming),fallback=o.roles[p.fallback];if(n||!old||deceased(s,p.incoming)||!familyEligible(s,p.org,p.incoming)||actor===p.incoming||lead.rank<=Math.max(old.rank,fallback.rank)||!credential(s,p.incoming,lead)||!credential(s,actor,fallback))return {reason:'succession-unavailable'};break;
 }
 case 'cancel-succession':if(!n||n.outgoing!==actor&&successionValid(s,o,n))return {reason:'succession-unavailable'};break;
 }
 return {p,...(dynastic?{dynastic}:{}),action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
export function applyPolitics(s,q,{p,dynastic}){
 const d=s.politics??=empty(),o=s.organisations[p.org],actor=q.actorId;
 // The shared hereditary response remains available to the next heir.
 // Eligibility and the durable refusal receipt prevent repeated rejection.
 if(!(p.kind==='reject-succession'&&p.vacancy!==undefined))s.targets[q.targetId].political.uses--;
 if(contractIntents.includes(p.kind))return applyContract(s,q,p);
 if(recognitionIntents.includes(p.kind))return applyRecognition(s,q,p);
 const result={kind:p.kind,org:p.org};
 if(p.kind==='propose-treaty')d.treaties[p.treaty]={from:p.org,to:p.other,kind:p.type,terms:p.terms,proposedBy:actor,status:'offered',revision:s.revision,changed:s.revision,...(dynastic??{})};
 else if(['ratify-treaty','reject-treaty','end-treaty'].includes(p.kind)){
  const r=d.treaties[p.treaty];r.status=p.kind==='ratify-treaty'?'active':p.kind==='reject-treaty'?'rejected':'ended';r.changed=s.revision;
  if(r.status==='active'&&r.kind==='truce')d.rivalries=d.rivalries.filter(v=>!parties(v,r.from,r.to));
 }else if(p.kind==='declare-rivalry')d.rivalries.push({from:p.org,to:p.other,revision:s.revision});
 else if(p.kind==='end-rivalry')d.rivalries=d.rivalries.filter(v=>v.from!==p.org||v.to!==p.other);
 else if(p.kind==='set-objective'){o.objectives[p.objective]={description:p.description,required:p.required,progress:0};result.objective=p.objective;}
 else if(p.kind==='nominate-successor'){d.nominations[p.org]={outgoing:actor,incoming:p.incoming,leadRole:o.members[actor].role,oldRole:o.members[p.incoming].role,fallback:p.fallback,revision:s.revision};result.incoming=p.incoming;}
 else if(p.kind==='accept-succession'){const n=p.vacancy!==undefined?{outgoing:p.vacancy,leadRole:o.members[p.vacancy].role,fallback:o.entryRole}:d.nominations[p.org];o.members[n.outgoing].role=n.fallback;o.members[actor].role=n.leadRole;
  // Like an ordinary appointment, a succession ends any accepted job
  // whose agreed role no longer matches. Other contracts are unaffected.
  for(const x of Object.values(o.recruitment??{}))if(x.status==='accepted'&&x.work&&[n.outgoing,actor].includes(x.subject)&&o.members[x.subject]?.role!==x.role)x.status='ended';
  delete d.nominations[p.org];
  Object.assign(result,{successor:actor,predecessor:n.outgoing,role:n.leadRole,at:s.time});
  if(p.vacancy!==undefined)result.vacancy=true;}
 else if(p.kind==='reject-succession'){result.declined=actor;if(p.vacancy!==undefined)result.predecessor=p.vacancy;else delete d.nominations[p.org];}
 else delete d.nominations[p.org];
 if(p.treaty){result.treaty=p.treaty;result.status=d.treaties[p.treaty].status;}if(p.other)result.other=p.other;
 return result;
}
// Opt-in leadership decisions over disclosed local opportunities. Explicit authored
// goals are not rewritten. The ordinary political planner remains the authority.
export function wantsOffice(n,prior){
 const r=n.relationships[prior],traits=n.personality;
 return traits.ambition+(r?.loyalty??0)+(r?.trust??0)+(r?.respect??0)-(r?.resentment??0)>=traits.caution+20;
}
export function politicalOpportunityAllowed(s,a,t){
 const p=t.political,n=a.agency;
 if(!p||n?.politicalStrategy!==true&&!(p.estateProvince&&n))return true;
 const actor=Object.keys(s.actors).find(k=>s.actors[k]===a),o=s.organisations[p.org],traits=n.personality;
 if(p.kind==='petition-recognition')return recognitionPetitionReady(s,actor,t);
 if(t.location!==a.location)return false;
 const disposition=other=>{const r=n.relationships[other];return (r?.trust??0)+(r?.respect??0)-(r?.resentment??0);};
 if(['ratify-treaty','reject-treaty'].includes(p.kind)){
  const r=s.politics?.treaties[p.treaty];
  if(!r||r.to!==p.org||r.status!=='offered'||!authority(o,actor))return false;
  const d=disposition(r.proposedBy);
  // An uneasy peace can be worthwhile even with an enemy. Alliance and
  // commerce require a less hostile counterpart; no access before ratification.
  const pressure=r.kind==='truce'?diplomaticNativePressure(s,actor,p.org,r.from):0;
  const willing=r.kind==='truce'?traits.caution+traits.compassion+d+Math.floor(pressure*(50+traits.caution)/150)>=traits.ambition:traits.diligence+traits.sociability+d>=traits.caution+20&&d>=-20;
  return (p.kind==='ratify-treaty')===willing;
 }
 if(['accept-succession','reject-succession'].includes(p.kind)){
  if(p.vacancy!==undefined){const willing=traits.ambition+traits.diligence>=traits.caution+40;return a.knowledge.includes(p.knowledge)&&vacancySuccessor(s,p)===actor&&(p.kind==='accept-succession')===willing;}
  const nomination=s.politics?.nominations[p.org];
  if(nomination?.incoming!==actor)return false;
  const willing=wantsOffice(n,nomination.outgoing);
  return (p.kind==='accept-succession')===willing;
 }
 return true;
}
// Preference only. Existing treaty authority, consent, and feasibility are
// unchanged; no report automatically starts or ends a conflict.
export function politicalGoalAdjustment(s,a,g){
 const actor=s.actors[a],n=actor?.agency,p=s.targets[g.targetId]?.political;
 if(!p||n?.politicalStrategy!==true||!s.organisations[p.org]||!authority(s.organisations[p.org],a))return 0;
 const treaty=s.politics?.treaties?.[p.treaty],other=p.other??(treaty&&(treaty.from===p.org?treaty.to:treaty.to===p.org?treaty.from:undefined));
 const pressure=diplomaticNativePressure(s,a,p.org,other);
 const caution=n.personality.caution,weight=Math.floor(pressure*(50+caution)/150);
 if(!weight)return 0;
 if(p.kind==='propose-treaty'&&p.type==='truce'||p.kind==='ratify-treaty'&&treaty?.kind==='truce'||p.kind==='end-rivalry')return weight;
 if(p.kind==='reject-treaty'&&treaty?.kind==='truce'||p.kind==='declare-rivalry')return -weight;
 return 0;
}
// Treaties remain private to their parties unless the GM reveals a world fact.
// A new rivalry proclaimed in a sealed demand is known to its author
// immediately. Any pre-existing public rivalry keeps its own revision.
export function knownRivalry(s,r,org){
 return org!==r.to||!s.conquest||!Object.values(s.conquest.wars).some(w=>
  w.rivalRevision===r.revision&&w.from===r.from&&w.to===r.to&&s.time<w.arrives);
}
export function politicsView(s,a){if(!s.politics)return {};const belongs=o=>own(s.organisations[o].members,a);return {...recognitionView(s,a),...contractView(s,a),treaties:Object.entries(s.politics.treaties).filter(([,r])=>belongs(r.from)||belongs(r.to)).map(([id,r])=>({id,...r})),rivalries:s.politics.rivalries.filter(r=>belongs(r.from)||belongs(r.to)&&knownRivalry(s,r,r.to)).map(r=>({...r})),nominations:Object.entries(s.politics.nominations).filter(([,n])=>[n.outgoing,n.incoming].includes(a)).map(([org,n])=>({org,...n}))};}
