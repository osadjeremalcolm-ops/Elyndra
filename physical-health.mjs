import {provisionableInstitutionalStorage} from './institutional-freight.mjs';
import {practiceLoad} from './practice-recovery.mjs';
import {facilitiesAt,effectiveFacilityProperty} from './material-creation.mjs';
import {facilityOwner} from './facility-title.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {beastScale,earlyEmbodiment,embodiedDevelopment,embodiedEnabled,embodiedVitality,embodiedCapability,embodiedScale,embodiedEndurance,steepEmbodiedLaw} from './native-durability.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {fieldMedicines,consumableProfile,fieldRemedy,craftedMedicine,validMedicineSupply,selectMedicineDose} from './field-items.mjs';
import {deceased} from './lifecycle.mjs';
import {hasCredential,advanceMastery} from './professions.mjs';
import {naturalAccess,validNaturalRequirement,needsFood} from './species.mjs';
import {hasCareConsent,completeCare} from './npc-agency.mjs';
import {rescueHistory} from './campaign-history.mjs';
// Trusted scenario definitions supply consequences; players cannot choose damage or recovery.
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const label=x=>typeof x==='string'&&x.trim().length>0;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const tags=x=>Array.isArray(x)&&x.every(label)&&new Set(x).size===x.length;
const optionalTags=x=>x===undefined||tags(x);
// Tenths of a light second. Round only the combined work on a body,
// so splitting a drill into shorter exchanges cannot change its price.
// Two active minutes cost 1 / 2 / 4 before conditioning. Heavy work
// matches the standard 120-second Martial drill at effort 12.
const effortRates={none:0,light:1,moderate:2,heavy:4};
export const effortUnit=1200;
export const validEffort=x=>typeof x==='string'&&Object.hasOwn(effortRates,x);
export const bodilyAttribute=x=>['strength','dexterity','constitution'].includes(x);
export function conditioning(s,id){
 const m=s.martial?.[id],goal=s.martialLaws?.[m?.law]?.benchmarks?.flesh;
 if(!goal)return 0;
 return m.training.flesh>=goal?2:m.training.flesh>=goal/4?1:0;
}
// A hazard alone says nothing about how hard the participant worked.
// Dedicated feats, combat, travel and native actions retain their own costs.
export function ordinaryTask(t){
 return t.context&&!t.context.manifestation&&!t.context.manifestationLink&&!t.physical?.feat&&
  Object.keys(t).every(k=>['location','context','progress','physical','secret','opportunity','affiliation'].includes(k));
}
// Ordinary activity is explicitly priced by effort, with neither a test nor a DC.
// validateRoutine restricts this form to local, actor-bound work.
export function routineTask(t){
 return !!t?.context&&!Object.hasOwn(t.context,'dc')&&!Object.hasOwn(t.context,'check')&&validEffort(t.physical?.effort);
}
export function taskEffort(side,attribute,physical){
 const level=side?.effort??physical?.effort;
 if(level)return level;
 if(bodilyAttribute(attribute)||physical?.natural?.some(k=>['swim-current','climb-rock'].includes(k)))return 'moderate';
 return physical?.requires?.some(k=>['walk','movement','grip','exertion'].includes(k))?'light':'none';
}
function prepareEffort(s,id,effort,seconds){
 const h=s.actors[id].living?.health;
 if(!effortRates[effort]||h?.stamina===undefined)return {cost:0};
 if(!h.stamina||blocked(s.actors[id].living,['exertion']))return {reason:'physical-capability'};
 const work=BigInt(seconds)*BigInt(effortRates[effort]*(10-conditioning(s,id)))+BigInt(h.effortRemainder??0);
 const unit=BigInt(effortUnit);
 if(work>BigInt(h.stamina)*unit)return {reason:'stamina'};
 return {cost:Number(work/unit),remainder:Number(work%unit)};
}
export function prepareShiftEffort(s,id,p,action){
 return {...prepareEffort(s,id,p.effort,action.seconds),mana:action.cost};
}
export function prepareTaskEffort(s,id,t,action,check){
 const plan=prepareEffort(s,id,taskEffort(t.context.check,check?.actor.attribute,t.physical),action.seconds);
 if(plan.reason)return plan;
 const side=t.context.check?.opponent??t.context.check?.partner??t.physical?.partner;
 if(side){
  if(t.physical?.partner&&physicalBarrier(s.actors[side.actorId],t.physical,s))return {reason:'partner-unavailable'};
  const level=taskEffort(side,check?.opponent?.attribute);
  const other=prepareEffort(s,side.actorId,level,action.seconds);
  if(other.reason)return {reason:check?.opponent?'opponent-unavailable':'partner-unavailable'};
  plan.other={actorId:side.actorId,...other};
 }
 return {...plan,mana:action.cost};
}
export function spendExertion(a,plan){
 if(plan.cost)a.living.health.stamina-=plan.cost;
 if(plan.remainder===undefined)return;
 if(plan.remainder)a.living.health.effortRemainder=plan.remainder;
 else delete a.living.health.effortRemainder;
}
export function restoreStamina(h,amount){
 h.stamina+=amount;
 if(h.stamina===h.maxStamina)delete h.effortRemainder;
}
export function validateInjuryEffects(i){
 if(!optionalTags(i.blocks))throw Error('invalid injury functions');
}
export function validatePhysical(t){
 const p=t.physical;
 if(p&&Object.hasOwn(p,'partner')&&!routineTask(t))throw Error('invalid physical partner');
 if(p&&Object.hasOwn(p,'effort')&&(!ordinaryTask(t)||t.context.check||!validEffort(p.effort)))throw Error('invalid physical effort');
 if(!record(p)||!optionalTags(p.requires)||p.natural!==undefined&&(!tags(p.natural)||!p.natural.length||!p.natural.every(validNaturalRequirement)||!t.context||t.healthCare||t.social||t.travel||t.combat))throw Error('invalid physical action');
 if(p.feat!==undefined){
  const f=p.feat,keys=['loadKg','speed','reflexes','perception','stamina'];
  if(!record(f)||Object.keys(f).some(k=>!keys.includes(k))||!keys.slice(0,4).some(k=>Object.hasOwn(f,k))||Object.values(f).some(x=>!uint(x)||x===0)||!uint(f.stamina)||!f.stamina||t.combat||(!t.context&&t.martial?.kind!=='reinforce')||(t.martial&&t.martial.kind!=='reinforce')||['arcaneUse','martialUse','martialIntentUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse','goods','healthCare','travel','social','nativePractice','nativeChallenge'].some(k=>Object.hasOwn(t,k)))throw Error('invalid embodied feat');
 }
 for(const effect of [p.onSuccess,p.onFailure]){
  if(effect===undefined)continue;
  if(!record(effect)||!uint(effect.damage)||effect.damageKind!==undefined&&!['kinetic','environment','magical','spiritual','backlash'].includes(effect.damageKind)||effect.fatal!==undefined&&(typeof effect.fatal!=='boolean'||effect.fatal&&!effect.damage))throw Error('invalid physical damage');
  if(effect.injury!==undefined){const i=effect.injury;if(!record(i)||!label(i.site)||!label(i.description))throw Error('invalid physical injury');validateInjuryEffects(i);}
 }
}
// Institutional staff share one physical ward. Private practices do not
// share beds simply because two healers chose the same name.
function wardKey(t){
 const c=t.healthCare;
 return JSON.stringify([t.location,c.medicine.institution??null,c.medicine.institution?null:c.clinic.healer,c.clinic.ward]);
}
export function validateCare(t,s,wards){
 const c=t.healthCare;
 if(!record(c)||!['rest','treat','eat'].includes(c.kind)||!uint(c.hp)||!uint(c.cost)||!uint(c.seconds)||!c.seconds||!uint(c.uses)||!optionalTags(c.requires))throw Error('invalid health care');
 if(c.stockBacked!==undefined&&(c.stockBacked!==true||t.portableItem!==true||!['eat','treat'].includes(c.kind)))throw Error('invalid stock-backed care');
 if(c.kind==='eat'||c.food!==undefined){if(c.kind!=='eat'||c.stockBacked!==true||!c.food||c.hp!==0||c.cost!==0||c.uses!==1||!uint(c.food.stamina)||c.food.amount!==1||s?.goods?.items[c.food.item]?.kind!=='food'||Object.keys(c).some(k=>!['kind','hp','cost','seconds','uses','stockBacked','food'].includes(k)))throw Error('invalid food use');return;}
 if(c.manaRecovery!==undefined){
  const m=c.manaRecovery;
  if(c.kind!=='rest'||c.hp!==0||c.cost!==0||c.uses!==1||!record(m)||Object.keys(m).length!==2||!uint(m.amount)||!m.amount||m.amount>25||c.seconds<Math.max(360,72*m.amount)||m.ceiling!==100||Object.keys(c).some(k=>!['kind','hp','cost','seconds','uses','requires','manaRecovery'].includes(k))||Object.keys(t).some(k=>!['location','progress','healthCare'].includes(k)))throw Error('invalid ordinary mana rest');
 } 
 if(c.remedy!==undefined&&(c.remedy!==true||t.portableItem!==true||!c.medicine||c.patient!==undefined||c.injuryId!==undefined||c.kind!=='treat'))throw Error('invalid field remedy');
 if(c.kind==='rest'&&(Object.hasOwn(c,'patient')||Object.hasOwn(c,'injuryId')))throw Error('rest is self-only HP recovery');
 if(c.patient!==undefined&&!label(c.patient)||c.injuryId!==undefined&&!label(c.injuryId)||!c.hp&&!c.injuryId&&!c.remedy&&!c.manaRecovery)throw Error('invalid treatment');
 if(Object.hasOwn(c,'consentWindow')||Object.hasOwn(c,'consentSeconds'))if(c.kind!=='treat'||!label(c.patient)||!uint(c.consentWindow)||!c.consentWindow||!uint(c.consentSeconds)||!c.consentSeconds)throw Error('invalid consent conditions');
 if(c.knowledge!==undefined&&!label(c.knowledge))throw Error('invalid care knowledge');
 if(c.medicine!==undefined){const m=c.medicine;if(!record(m)||Object.keys(m).some(k=>!['item','amount','design','minimumPotency','institution'].includes(k))||!label(m.item)||!uint(m.amount)||!m.amount||c.kind!=='treat'||s&&(!Object.hasOwn(s.goods?.items??{},m.item)||s.goods.items[m.item].kind!=='medicine'))throw Error('invalid medicinal treatment');
  if(m.design!==undefined){if(m.amount!==1||t.portableItem||c.injuryId||c.remedy||!c.credential||!c.hp||s&&(!validMedicineSupply(s,m.item,m.design,m.minimumPotency)||c.seconds<s.goods.recipes[m.design].creation.medicine.seconds))throw Error('invalid crafted medicinal treatment');}
  else if(m.minimumPotency!==undefined||m.institution!==undefined&&!c.clinic)throw Error('invalid medicinal treatment');
  if(m.institution!==undefined&&(!label(m.institution)||t.affiliation?.id!==m.institution||s&&(!Object.hasOwn(s.organisations??{},m.institution)||!Object.hasOwn(s.goods?.stocks??{},m.institution))))throw Error('invalid clinical stock owner');
 }
 // A receiving ward is an ordinary local, credentialed treatment.
 // Its named worker and dose are part of the patient's decision.
 if(c.clinic!==undefined){
  const x=c.clinic,m=c.medicine;
  if(!record(x)||!label(x.healer)||x.healer===c.patient||
     !label(c.patient)||!c.credential||!c.hp||!m||m.amount!==1||c.kind!=='treat'||
     !c.consentSeconds||!(c.consentWindow>=c.seconds)||
     Object.keys(t).some(k=>!['location','progress','healthCare','affiliation'].includes(k))||
     s&&(!s.actors[x.healer]?.living||!s.actors[c.patient]?.living))throw Error('invalid receiving clinic');
  if(Object.keys(x).length!==1){
   if(Object.keys(x).length!==4||typeof x.ward!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(x.ward)||
      ['__proto__','constructor','prototype'].includes(x.ward)||!uint(x.beds)||!x.beds||!uint(x.observation)||!x.observation||
      !uint(c.seconds+x.observation))throw Error('invalid clinical ward');
   if(wards){
    const key=wardKey(t),prior=wards.get(key);
    if(prior&&(prior.beds!==x.beds||prior.observation!==x.observation))throw Error('inconsistent clinical ward');
    wards.set(key,x);
   }
  }
  if(s&&!m.design){
   const dose=fieldMedicines[m.item]??craftedMedicine(s,m.item)??consumableProfile(s,m.item);
   if(!dose||dose.site||!(dose.hp>=c.hp)||!(c.seconds>=dose.seconds))throw Error('invalid clinical dose');
  }
 }
 if(c.study!==undefined){
  const x=c.study,d=s?.economy?.professions?.[c.credential?.profession];
  if(!record(x)||Object.keys(x).some(k=>!['skill','challenge'].includes(k))||c.kind!=='treat'||t.portableItem||!c.patient||!c.credential||!c.medicine||!label(x.skill)||!uint(x.challenge)||x.challenge<10||x.challenge>100||s&&!d?.skills.includes(x.skill))throw Error('invalid clinical study');
 }
 if(t.physical||t.nativePractice||t.nativeChallenge)throw Error('care target cannot be a training target');
}
function blocked(l,requires=[]){return l.health.injuries.some(i=>i.blocks?.some(k=>requires.includes(k)));}
// A trusted local obstacle/observation defines requirements, never the
// player. Native reinforcement is a funded Martial action, not a new pool
// or a standing buff. A failed attempt still spends its prepared costs.
export function prepareEmbodiedFeat(s,q,t,martial){
 const f=t.physical?.feat;if(!f)return null;
 const a=q.actorId,h=s.actors[a].living?.health;
 if(s.embodiedAscension!==true||!h?.hp)return {reason:'embodied-capability'};
 const b=embodiedCapability(s,a);
 if(h.injuries.some(i=>i.blocks?.some(k=>f.loadKg&&['grip','movement','exertion'].includes(k)||f.speed&&['movement','exertion'].includes(k)||f.reflexes&&['movement','reflexes'].includes(k)||f.perception&&['sight','vision','perception'].includes(k))))return {reason:'physical-capability'};
 let load=b.loadKg??50,reinforcement=0;
 if(martial?.p.kind==='reinforce'){
  const depth=embodiedDevelopment(s,a).find(([k])=>k==='martial')?.[1]??0;
  if(!depth||!f.loadKg)return {reason:'martial-capability'};
  // Existing native owner has already validated and reserved vitalCost.
  // Bounded, local load support only; no damage/HP/rank multiplication.
  reinforcement=50*Math.min(martial.p.vitalCost,2**depth);
  load+=reinforcement;
 }
 if((f.loadKg??0)>load||(f.speed??0)>(b.speed??1)||(f.reflexes??0)>(b.reflexes??0)||(f.perception??0)>(b.perception??0))return {reason:'embodied-capability'};
 if(!Object.hasOwn(h,'stamina')||h.stamina<f.stamina)return {reason:'stamina'};
 return {requirements:{...f},...(reinforcement?{reinforcement:{system:'martial',vitalCost:martial.p.vitalCost,addedLoadKg:reinforcement}}:{})};
}
function physicalBarrier(a,p,s){
 if(!a.living||blocked(a.living,p.requires))return 'physical-capability';
 if(p.natural?.length&&!naturalAccess(a.living,p.natural,s))return 'racial-capability';
}
export function preparePhysical(a,t,revision,targetId,s){
 const p=t.physical;if(!p)return null;
 const reason=physicalBarrier(a,p,s);if(reason)return {reason};
 // There is no wound to reserve for safe work. A revision-based ID would
 // also invalidate the NPC calendar quote every time the shared clock moves.
 if(routineTask(t))return null;
 const id=`wound-${revision+1}-${targetId}`;
 if([p.onSuccess,p.onFailure].some(e=>e?.injury)&&a.living.health.injuries.some(i=>i.id===id))return {reason:'injury-conflict'};
 return {id,onSuccess:p.onSuccess,onFailure:p.onFailure};
}
export function applyPhysical(a,plan,success){
 const e=success?plan.onSuccess:plan.onFailure;if(!e)return null;
 const h=a.living.health,before=h.hp;h.hp=Math.max(0,h.hp-e.damage);
 if(e.injury)h.injuries.push({id:plan.id,site:e.injury.site,description:e.injury.description,...(e.injury.blocks?{blocks:[...e.injury.blocks]}:{})});
 return {hpDelta:h.hp-before,hp:h.hp,...(e.injury?{injuryId:plan.id}:{}),incapacitated:h.hp===0,...(e.fatal&&h.hp===0?{fatal:true}:{})};
}
// A legacy institution without offices has one stock account. Once
// offices exist, a ward can draw only from its own usable local depot.
// A branch's first delivery creates the account, never this lookup.
export function clinicalStockOwner(s,t){
 const id=t?.healthCare?.medicine?.institution;
 if(id&&t.affiliation?.id===id)return provisionableInstitutionalStorage(s,id,t.location);
}
// A treatment receipt is the admission record. A preview, an evacuation
// agreement or an arrival alone cannot reserve a bed.
export function validateWardReceipt(s,h){
 const r=h.result,a=h.encounterAction,c=s.targets[a?.targetId]?.healthCare,x=c?.clinic,b=r.health?.clinic;
 if(!x?.ward||a.intent!=='treat'||!r.success||a.actorId!==x.healer||b?.healer!==x.healer||
    r.health.patientId!==c.patient||r.health.medicineConsumed?.amount!==1||b.ward!==x.ward||
    !uint(b.bed)||!b.bed||b.bed>x.beds||!uint(b.admittedAt)||!uint(b.until)||r.elapsed!==c.seconds||
    b.until!==b.admittedAt+c.seconds+x.observation||b.admittedAt+c.seconds>s.time)
  throw Error('invalid ward admission');
}
function wardState(s,t){
 const c=t?.healthCare,x=c?.clinic;
 if(!x?.ward)return;
 const key=wardKey(t),departed=new Map(),active=[];
 for(const h of rescueHistory(s)){
  const r=h.result,m=r.movement,b=r.health?.clinic;
  if(m?.from===t.location&&m.to!==t.location){
   for(const id of [r.departure?.actorId??h.traveller,m.mount?.beast,m.evacuation?.patient])
    if(id)departed.set(id,Math.max(departed.get(id)??0,r.revision));
  }
  if(!b?.ward||b.until<=s.time)continue;
  const patient=r.health.patientId,site=s.targets[h.encounterAction?.targetId];
  if(site?.location===t.location&&s.actors[patient]?.location===t.location&&!deceased(s,patient))
   active.push({patient,site,b,revision:r.revision});
 }
 const used=new Set();
 let nextFreeAt,patientAdmitted=false;
 for(const {patient,site,b,revision} of active){
  if(departed.get(patient)>revision)continue;
  if(patient===c.patient)patientAdmitted=true;
  if(wardKey(site)!==key)continue;
  used.add(b.bed);
  nextFreeAt=Math.min(nextFreeAt??b.until,b.until);
 }
 const occupied=used.size;
 const report={ward:x.ward,beds:x.beds,occupied,available:x.beds-occupied,patientAdmitted,...(occupied?{nextFreeAt}:{})};
 let bed=1;
 while(used.has(bed))bed++;
 return {report,bed};
}
export function wardCapacity(s,t){return wardState(s,t)?.report;}
export function careMedicine(s,actorId,t){
 const c=t.healthCare,m=c?.medicine;if(!m)return null;
 const owner=m.institution?clinicalStockOwner(s,t):actorId;
 if(!owner||m.institution&&!t.affiliation?.roles.includes(s.organisations[m.institution].members[actorId]?.role))return null;
 const item=m.design?selectMedicineDose(s,owner,m.design,m.minimumPotency):m.item;
 if(!item||s.goods?.items[item]?.kind!=='medicine'||(s.goods?.stocks?.[owner]?.[item]??0)<m.amount)return null;
 return {item,amount:m.amount,...(owner!==actorId?{owner}:{}),...(m.design?{potency:craftedMedicine(s,item).hp}:{})};
}
// One ordinary rest uses the best accessible room. Workmanship and the
// load-bearing material limit its benefit, then wear reduces it further.
// Only stamina already earned through rest can attract this bonus.
function restQuarters(s,id,t,base){
 const a=s.actors[id],h=a.living.health;
 if(!s.architecture||!base||base>=h.maxStamina-h.stamina||!h.hp||a.location!==t.location||
    a.wildlife||a.combatCoordinates||a.combatGuard?.until>s.time||a.combatHold?.until>s.time||blocked(a.living,['recovery'])||
    annihilatedLocation(s,a.location)||Object.values(s.actors).some(x=>x.combatHold?.holder===id&&x.combatHold.until>s.time))return;
 let best;
 for(const [item,v] of facilitiesAt(s,a.location)){
  const x=v.creationRecord,f=s.goods.recipes[x.design].creation.facility;
  if(f.architecture?.service!=='quarters')continue;
  const owner=facilityOwner(v);
  if(f.access!=='public'&&owner!==id&&!Object.hasOwn(s.organisations?.[owner]?.members??{},id))continue;
  const key=f.durability.property,raw=x.properties[key],effective=effectiveFacilityProperty(s,item,key);
  if(!effective)continue;
  const gain=BigInt(base)*BigInt(Math.min(x.quality,raw))*BigInt(effective)/(400n*BigInt(raw));
  const stamina=Math.min(h.maxStamina-h.stamina-base,Number(gain));
  if(stamina>(best?.stamina??0))best={item,name:v.name,stamina};
 }
 return best;
}
export function prepareCare(s,a,t,q,principal,fieldAid,handover){
 const c=t.healthCare;if(!c||c.kind!==q.intent)return {reason:'unsupported'};
 const patientId=fieldAid?.patient??c.patient??q.actorId;
 if(!Object.hasOwn(s.actors,patientId))return {reason:'patient-unauthorized'};
 const patient=s.actors[patientId];
 if(deceased(s,patientId))return {reason:'patient-deceased'};
 if(c.clinic){
  if(q.actorId!==c.clinic.healer)return {reason:'clinic-healer'};
  if(!handover){
   const grant=patient.agency?.consents.find(x=>x.actorId===q.actorId&&x.targetId===q.targetId);
   if(!grant||grant.expiresAt-s.time<c.seconds)return {reason:'patient-consent-required'};
  }
  if(!a.living?.health.hp||blocked(a.living,['grip','exertion','perception'])||patient.possession)
   return {reason:'physical-capability'};
  if(c.injuryId&&!patient.living.health.injuries.some(i=>i.id===c.injuryId))return {reason:'injury-absent'};
  if(!c.injuryId&&patient.living.health.hp===patient.living.health.maxHp)return {reason:'no-recovery-needed'};
 }
 if(!handover&&!fieldAid&&patientId!==q.actorId&&(patient.agency?!hasCareConsent(s,patientId,q.actorId,q.targetId):patient.controller!==principal))return {reason:patient.agency?'patient-consent-required':'patient-unauthorized'};
 if(patient.location!==a.location)return {reason:'access'};
 if(!a.living||!patient.living||blocked(a.living,c.requires))return {reason:'physical-capability'};
 if(c.knowledge&&!a.knowledge.includes(c.knowledge))return {reason:'care-unknown'};
 if(c.credential&&!hasCredential(a,c.credential))return {reason:'professional-capability'};
 if(c.study&&(!a.career?.[c.credential.profession]?.skills.includes(c.study.skill)||patientId===q.actorId))return {reason:'professional-capability'};
 if(!c.uses)return {reason:'supplies'};
 const ward=wardState(s,t);
 if(ward?.report.patientAdmitted)return {reason:'ward-observation'};
 if(ward&&!ward.report.available)return {reason:'ward-full'};
 const until=ward&&s.time+c.seconds+c.clinic.observation;
 if(ward&&!uint(until))return {reason:'time-overflow'};
 const medicine=careMedicine(s,q.actorId,t);if(c.medicine&&!medicine)return {reason:'medicine-stock'};
 const h=patient.living.health;
 if(c.kind==='eat'){
  if(!needsFood(patient.living,s))return {reason:'incompatible-sustenance'};
  if(!h.hp||!(s.goods.stocks[q.actorId]?.[c.food.item]>=c.food.amount))return {reason:'food-stock'};
  const staminaGain=Object.hasOwn(h,'stamina')?Math.min(c.food.stamina,h.maxStamina-h.stamina):0;
  return {patientId,actorId:q.actorId,hp:0,staminaGain,food:{item:c.food.item,amount:c.food.amount},action:{cost:0,seconds:c.seconds,dc:0}};
 }
 if(c.manaRecovery){
  if(a.combatRecovery?.until>s.time)return {reason:'combat-recovery'};
  const manaGain=Math.max(0,Math.min(c.manaRecovery.amount,c.manaRecovery.ceiling-a.mana));
  const base=Object.hasOwn(h,'stamina')?staminaRecovery(h,c.manaRecovery.amount,s.embodiedAscension===true,functionalStaminaCapacity(s,patientId)):0;
  const quarters=restQuarters(s,patientId,t,base),staminaGain=base+(quarters?.stamina??0);
  // Settlement rest is a real time-consuming action. It can restore HP
  // from attained physiology, but not structural injuries or native charge.
  const hp=naturalRecovery(s,patientId,c.seconds);
  const rested=h.effortRemainder&&h.stamina===h.maxStamina&&!(s.embodiedAscension===true&&blocked(patient.living,['recovery']));
  return manaGain||staminaGain||hp||rested||practiceLoad(a,s.time)?{patientId,actorId:q.actorId,hp,manaGain,staminaGain,ordinaryRest:true,...(quarters?{quarters}:{}),...(rested?{rested:true}:{}),action:{cost:0,seconds:c.seconds,dc:0}}:{reason:'no-recovery-needed'};
 }
 if(c.injuryId&&!h.injuries.some(i=>i.id===c.injuryId))return {reason:'injury-absent'};
 const injuryId=c.remedy?fieldRemedy(c,h):c.injuryId;if(c.remedy&&!injuryId)return {reason:'injury-absent'};
 const hp=Math.min(c.hp,h.maxHp-h.hp,medicine?.potency??Number.MAX_SAFE_INTEGER);if(!hp&&!injuryId)return {reason:'no-recovery-needed'};
 return {patientId,actorId:q.actorId,hp,injuryId,
  ...(c.clinic?{clinic:{healer:q.actorId,...(ward?{ward:c.clinic.ward,bed:ward.bed,admittedAt:s.time,until}:{}),
   ...(handover?{arrival:handover.arrival,agreement:handover.agreement}:{})}}:{}),...(fieldAid?{fieldAid}:{}),...(medicine?{medicine}:{}),action:{cost:c.cost,seconds:c.seconds,dc:0}};
}
// All restoration updates the existing living health owner. Native recovery
// cannot exceed the patient's actual deficit or create an absent injury.
export function applyHealthRecovery(h,{hp=0,stamina=0,injuryId}){
 const hpDelta=Math.min(hp,h.maxHp-h.hp);h.hp+=hpDelta;
 const staminaDelta=Number.isSafeInteger(h.stamina)?Math.min(stamina,h.maxStamina-h.stamina):0;if(staminaDelta)restoreStamina(h,staminaDelta);
 const treated=injuryId&&h.injuries.some(i=>i.id===injuryId);if(treated)h.injuries=h.injuries.filter(i=>i.id!==injuryId);
 return {hpDelta,hp:h.hp,...(staminaDelta?{staminaDelta,stamina:h.stamina}:{}),...(treated?{treatedInjury:injuryId}:{}),incapacitated:h.hp===0};
}
export function applyCare(s,targetId,p){
 const h=s.actors[p.patientId].living.health;
 // The wound ID can contain the original target. Preserve the actual
 // treatment site for the patient's report before removing the wound.
 const treatedSite=p.injuryId&&h.injuries.find(i=>i.id===p.injuryId)?.site;
 const recovery=applyHealthRecovery(h,{hp:p.hp,injuryId:p.injuryId});
 if(p.food){const stock=s.goods.stocks[p.actorId],{item,amount}=p.food;stock[item]-=amount;if(!stock[item])delete stock[item];if(p.staminaGain)restoreStamina(h,p.staminaGain);return {patientId:p.patientId,hpDelta:0,hp:h.hp,foodConsumed:{...p.food},staminaDelta:p.staminaGain,...(Object.hasOwn(h,'stamina')?{stamina:h.stamina}:{}),incapacitated:false};}
 if(p.ordinaryRest||p.manaGain||p.staminaGain){s.actors[p.actorId].mana+=p.manaGain;if(p.staminaGain||p.rested)restoreStamina(h,p.staminaGain);return {patientId:p.patientId,hpDelta:p.hp,hp:h.hp,manaDelta:p.manaGain,...(p.staminaGain?{staminaDelta:p.staminaGain,stamina:h.stamina}:{}),...(p.quarters?{quarters:p.quarters}:{}),incapacitated:h.hp===0};}
 if(p.medicine){const stock=s.goods.stocks[p.medicine.owner??p.actorId],{item,amount}=p.medicine;stock[item]-=amount;if(!stock[item])delete stock[item];}
 if(!s.targets[targetId].healthCare.stockBacked)s.targets[targetId].healthCare.uses--;
 completeCare(s,p.patientId,p.actorId,targetId);
 const c=s.targets[targetId].healthCare,a=s.actors[p.actorId],study=c.study;
 const mastery=study?advanceMastery(a.career[c.credential.profession],[study.skill],study.challenge,a,s.economy.professions[c.credential.profession],s,{seconds:c.seconds,application:'work:clinical-'+(c.medicine.design??c.medicine.item)}):null;
 const aid=p.fieldAid;
 return {patientId:p.patientId,hpDelta:recovery.hpDelta,hp:h.hp,
  ...(p.clinic?{clinic:{...p.clinic,stabilised:recovery.hpDelta>0&&h.hp===recovery.hpDelta}}:{}),
  ...(aid?{fieldAid:{agreement:aid.agreement,medicine:aid.medicine,route:aid.route,
   stabilised:recovery.hpDelta>0&&h.hp===recovery.hpDelta}}:{}),...(mastery&&Object.keys(mastery).length?{mastery}:{}),...(recovery.treatedInjury?{treatedInjury:recovery.treatedInjury,treatedSite}:{}),...(p.medicine?{medicineConsumed:{...p.medicine}}:{}),incapacitated:h.hp===0};
}

// Physical endurance belongs to living health. Existing snapshots without
// stamina retain their previous costs. No implied conversion of native units.
export function preparePhysicalExertion(a,t,combat,action,technique,martialLaw){
 const h=a.living?.health,c=t.combat;
 if(technique?.geography)return h?.stamina>=technique.geography.stamina?{cost:technique.geography.stamina,mana:action.cost}:{reason:'stamina'};
 if(t.physical?.feat)return h?.stamina>=t.physical.feat.stamina?{cost:t.physical.feat.stamina,mana:t.martial?action.cost:0}:{reason:'stamina'};
 // High-workload physical cultivation consumes the same endurance as
 // ordinary bodily feats. Internal circulation/refinement already uses
 // native reserves; do not charge bodily effort for silent meditation.
 const practice=t.martial;
 if(h&&Object.hasOwn(h,'stamina')&&martialLaw?.benchmarks?.flesh>=14400&&['condition','prove','study-technique','prove-technique'].includes(practice?.kind)){
  const cost=practice.kind==='condition'?Math.max(1,Math.ceil(practice.effort/3)):practice.kind==='study-technique'?Math.max(1,Math.ceil(practice.effort/6)):practice.kind==='prove'?12:8;
  return h.stamina>=cost?{cost,mana:action.cost,repeatablePractice:['condition','study-technique'].includes(practice.kind)}:{reason:'stamina'};
 }
 if(!h||!Object.hasOwn(h,'stamina')||!combat||!c)return {cost:0,mana:action.cost};
 if(c.kind==='control'&&['release','surrender','spare'].includes(c.mode))return {cost:0,mana:0};
 // Kinetic area delivery is one bodily action, not free exertion or a
 // separate stamina debit for each recipient. Native kinetic counters
 // expressed through Martial or Genesis anatomy also require bodily effort.
 const bodilyCounter=c.kind==='guard'&&c.mode==='counter'&&c.against==='kinetic'&&['martial','transmutation'].includes(combat.counter?.system);
 const bodily=c.kind==='battlefield'&&combat.bodilyForce>1||c.kind==='control'||['strike','area'].includes(c.kind)&&(c.damageKind==='kinetic'||!!c.imbue)||c.kind==='guard'&&(c.mode!=='counter'||combat.bodilyForce>1||bodilyCounter)||['team','position','reposition','reinforce'].includes(c.kind);
 if(!bodily)return {cost:0,mana:action.cost};
 const native=!!c.scaling||!!t.martialUse||!!t.martialIntentUse||!!t.arcaneUse||!!t.runicUse||!!t.soulAccess||!!t.dimensionalUse||!!t.transmutationUse||!!t.covenantUse||!!t.mysticismUse||!!t.godhoodUse||!!c.weaponPower||!!combat.weapon?.activation;
 const tempo=c.tempo==='heavy'?8:c.tempo==='quick'||c.mode==='feint'?2:5;
 const base=c.kind==='reposition'?Math.max(action.cost,combat.staminaCost):native?tempo:Math.max(1,action.cost,tempo);
 // An unarmed blow expressing attained force should not cost a mortal
 // amount of effort against an exponentially enlarged stamina reserve.
 // Candidate curve: a tenth of the excess force scales the base effort.
 // Existing mortal actions and all separately funded native/weapon
 // deliveries retain their current expenditure. No refill or rank change.
 const scaled=BigInt(base+(c.imbue?1:0)+(combat.style?.effort??0))*BigInt((combat.bodilyForce??1)+9);
 const required=(scaled+9n)/10n+BigInt(combat.combination?.effort??0);
 if(required>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 const cost=Number(required);
 if(h.stamina<cost)return {reason:'stamina'};
 return {cost,mana:native?action.cost:0};
}

// Only earned bodily capabilities extend endurance. Aptitude affects the
// route to attainment, not an arbitrary second stamina grade.
export function enduranceDevelopment(s,id,functional=false,beast){
 const m=s.martial?.[id],g=s.transmutation?.[id];
 const realm=m?.mc01?mcRealm(m):m?.proofs?.length??0;
 const integrated=['heart','lung'].every(k=>g?.integrated?.includes(k));
 const condition=system=>functional?architectureCondition(s,id,system):100;
 const martial=Math.floor(10*realm*condition('martial')/100),genesis=Math.floor(((integrated?20:0)+(integrated&&g.refinement==='endurance'?30:0))*condition('transmutation')/100);
 // Legacy physiology credited both minor milestones. Under embodied
 // ascension they are alternative contributors to one shared stamina pool.
 // This changes only subsequent earned growth and functional recovery;
 // stored stamina and historical maxima are not rewritten.
 const original=s.embodiedAscension===true?Math.max(martial,genesis):martial+genesis;
 return Math.max(original,...embodiedDevelopment(s,id).map(([system,depth])=>
  Math.floor(embodiedEndurance(s,id,system,depth,system==='beast'?beast:undefined)*condition(system)/100)),
  ...earlyEmbodiment(s,id).map(([system,rank,first])=>Math.floor(10*rank*condition(system)/(first*100))));
}
export function growEndurance(before,after,id,initialStamina=100){
 const h=after.actors[id].living?.health;
 if(!h?.hp||!embodiedEnabled(after,id))return 0;
 // Initialize the existing health-owned stamina reservoir on the first
 // actually attained embodied milestone in a new campaign. No historical
 // actor is rewritten, and later development never refills spent stamina.
 const first=after.embodiedAscension===true&&!Object.hasOwn(h,'stamina')&&enduranceDevelopment(after,id)>0&&enduranceDevelopment(after,id)>enduranceDevelopment(before,id);
 if(first){h.stamina=initialStamina;h.maxStamina=100+enduranceDevelopment(after,id);return h.maxStamina;}
 if(!Object.hasOwn(h,'stamina'))return 0;
 const gain=Math.max(0,enduranceDevelopment(after,id)-enduranceDevelopment(before,id));
 if(!gain)return 0;
 const delta=Math.min(gain,Number.MAX_SAFE_INTEGER-h.maxStamina);
 h.maxStamina+=delta;
 // Capacity is earned, not a free refill of spent stamina.
 return delta;
}
export function healthDevelopment(s,id,beast,linear=false){
 // A native body's physical output and total living tolerance need not
 // increase in lockstep. The steep curriculum retains early embodiment,
 // but caps runaway force-to-HP amplification. Mature integrated magical,
 // spiritual and other non-Martial architectures also sustain living
 // tolerance independently of their lower direct physical force.
 // These are native health coefficients, not equivalent ranks, free wards,
 // or new pools. A hybrid receives the strongest contribution, never a sum.
 return Math.max(0,...embodiedDevelopment(s,id).map(([system,depth])=>{
  const scale=system==='beast'&&beast!==undefined?beast:embodiedScale(s,id,system,depth);
  if(linear)return 25*(scale-1);
  const current=s.embodiedAscension===true&&steepEmbodiedLaw(s,id,system);
  const growth=s.embodiedAscension===true?Math.max(1,Math.min(current?8:32,Math.sqrt(scale/16))):1;
  const mature=Math.max(0,Math.min(1,Math.log2(Math.max(1,scale/256))/4));
  const tolerance={beast:2,martial:1,arcane:3,soul:4,runic:5,dimensional:3,transmutation:2,covenant:5,mysticism:4,godhood:1}[system]??1;
  return Math.floor(25*(scale-1)*growth*(current?1+(tolerance-1)*mature:1));
 }),...earlyEmbodiment(s,id).map(([,rank,first])=>Math.floor(25*rank/first)));
}
// Ordinary advancement still credits only newly earned capacity.
export function growEmbodiedHealth(before,after,id,fill=true){
 const h=after.actors[id].living?.health;
 if(!h?.hp||!embodiedEnabled(after,id))return 0;
 const delta=Math.min(Math.max(0,healthDevelopment(after,id)-healthDevelopment(before,id)),Number.MAX_SAFE_INTEGER-h.maxHp);
 // As with ordinary living health advancement, retain the existing absolute
 // wound deficit; newly formed capacity is not treatment of recorded wounds.
 h.maxHp+=delta;
 if(fill)h.hp+=delta;
 return delta;
}
// A beast must recover into newly earned capacity after its trial. The
// same maxima govern hybrids, and a lethal outcome cannot be reversed.
export function growBeastBody(before,after,id){
 if(!after.actors[id]?.living?.health?.hp||after.lifecycles?.[id]?.death||beastScale(after,id)<=beastScale(before,id))
  return {maxHpDelta:0,maxStaminaDelta:0};
 return {maxHpDelta:growEmbodiedHealth(before,after,id,false),maxStaminaDelta:growEndurance(before,after,id,0)};
}
// The same earned resting physiology applies to an actual deliberate
// recovery interval, not every combat turn. No free structural wound cure.
export function naturalRecovery(s,a,seconds,inCombat=false){
 const actor=s.actors[a],h=actor?.living?.health;
 if(!h?.hp||!uint(seconds)||!seconds||deceased(s,a)||actor.combatHold?.until>s.time||Object.values(s.actors).some(x=>x.combatHold?.holder===a&&x.combatHold.until>s.time))return 0;
 const vitality=embodiedVitality(s,a,inCombat);
 const natural=vitality.recoveryHpPerHour!==undefined
  ?BigInt(vitality.recoveryHpPerHour)*BigInt(seconds)/3600n
  :BigInt(h.maxHp)*BigInt(vitality.recoveryPerHour)*BigInt(seconds)/360000n;
 return Number(natural>BigInt(h.maxHp-h.hp)?BigInt(h.maxHp-h.hp):natural);
}
// A wound can impair the presently functional architecture without changing
// the permanent stamina ceiling. Compare the strongest intact contribution
// and the strongest currently usable contribution; a secondary path cannot
// stack its capacity or inherit another path's recovery throughput.
// Preserve the ordinary baseline and existing stored stamina.
export function functionalStaminaCapacity(s,a){
 const h=s.actors[a]?.living?.health,max=h?.maxStamina;
 if(!uint(max)||s.embodiedAscension!==true||!h.injuries?.length)return max;
 const earned=enduranceDevelopment(s,a),usable=enduranceDevelopment(s,a,true);
 if(!earned||usable>=earned)return max;
 const baseline=Math.min(100,max);
 return baseline+Number(BigInt(max-baseline)*BigInt(usable)/BigInt(earned));
}
export function staminaRecovery(h,base,embodied=false,capacity=h.maxStamina){
 // The existing explicit functional recovery injury must impair physical
 // recuperation as well as HP restoration. It does not erase anatomy,
 // remove remaining stamina or block an independently valid native refill.
 if(!Object.hasOwn(h,'stamina')||embodied&&h.injuries.some(i=>i.blocks?.includes('recovery')))return 0;
 return Math.min(h.maxStamina-h.stamina,Number(BigInt(base)*BigInt(Math.min(h.maxStamina,capacity))/100n));
}
