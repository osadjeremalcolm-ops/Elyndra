import {equipmentCondition} from './crafted-equipment.mjs';
import {maintainedRoad} from './estate-service.mjs';
import {targetEntries,targetValues} from './validation-targets.mjs';
import {commissionedNative} from './native-commission.mjs';
import {localCalendarDate} from './immersion.mjs';
import {applyRecipeBatch,marketPrice} from './goods.mjs';
import {applyPhysical,spendExertion} from './physical-health.mjs';
import {wearableExposureProtection,spendOrdinaryUse} from './crafted-equipment.mjs';
import {ordinaryIntegrity} from './item-functions.mjs';
import {carriedTravel} from './storage-items.mjs';
import {naturalAccess} from './species.mjs';
import {evolvedProtection} from './biological-evolution.mjs';
import {prepareSacredTraversal} from './mysticism-middle.mjs';
import {canCrossRift} from './rift-window.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
import {publicBorderRoad,crossingView} from './political-geography.mjs';
import {inspectionSeconds} from './border-policy.mjs';
// Natural public passage is opt-in at the originating source. Bind the
// route to its real directed endpoints, disclosure, cost and duration.
// A route cannot turn a native-only or private spatial law into free travel.
export function validNaturalPassage(s,t){
 const p=t.travel,r=s?.dimensionalRifts?.[p?.rift];if(!r)return false;
 const x=s.dimensionalAnchors[r.from],y=s.dimensionalAnchors[r.to];if(!x||!y)return false;
 // Identify the source by its exact directed rift identity, even if both
 // endpoints independently have natural emergence policies.
 const out=x.emergence?.walkable&&p.rift==='natural-'+x.emergence.key+'-out',back=y.emergence?.walkable&&p.rift==='natural-'+y.emergence.key+'-back';
 if(!out&&!back)return false;
 const e=(out?x:y).emergence,destination=e.destination??('natural-'+e.key+'-anchor');
 return (out?r.to:r.from)===destination&&t.location===x.location&&p.to===y.location&&p.knowledge===r.fact&&p.cost===r.mana&&p.seconds===6&&JSON.stringify(p.requires)===JSON.stringify(r.requires)&&!p.natural&&!t.dimensionalGateAccess;
}
// Ordinary route access can depend on a real completed local task, such
// as clearing an obstruction. This is not a key, permission or native gate.
export function validRouteCompletion(s,t){
 const r=t.travel,source=s?.targets?.[r?.requiresCompletion],c=source?.context;
 return typeof r?.requiresCompletion==='string'&&!!c&&[t.location,r.to].includes(source.location)&&!r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.secret&&!source.secret&&!c.sharedSurvey&&!c.sharedJustice&&!c.research&&!c.publicNotice&&(source.covenantUse?.mode==='spirit-work'?source.location===t.location&&s.targets[source.covenantUse.route]===t&&Object.keys(source).every(k=>['location','progress','context','covenantUse','affiliation'].includes(k)):Object.keys(source).every(k=>['location','progress','context','physical','opportunity','affiliation',...commissionedNative(s,source)].includes(k)));
}
// Weather is an explicitly authored local condition, resolved by the
// common clock. Finite intervals override normal seasonal conditions.
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function validWeather(xs){
 if(!Array.isArray(xs)||!xs.length||xs.length>16)return false;
 const seasons=new Set(),intervals=[];
 for(const x of xs){
  if(!record(x)||Object.keys(x).some(k=>!['season','from','until','condition','visibility','durationPercent','extraExposure','closed'].includes(k))||
   typeof x.condition!=='string'||!x.condition.trim()||x.condition.length>80||!['clear','reduced','poor','none'].includes(x.visibility)||!whole(x.durationPercent,100,300)||!whole(x.extraExposure,0,1000)||typeof x.closed!=='boolean')return false;
  if(x.season!==undefined){if(typeof x.season!=='string'||!x.season.trim()||x.season.length>80||seasons.has(x.season)||x.from!==undefined||x.until!==undefined)return false;seasons.add(x.season);}
  else{if(!whole(x.from,0,Number.MAX_SAFE_INTEGER)||!whole(x.until,x.from+1,Number.MAX_SAFE_INTEGER)||intervals.some(y=>x.from<y.until&&y.from<x.until))return false;intervals.push(x);}
 }
 return true;
}
function journeyWeather(s,t){
 const xs=t.travel.journey?.weather;if(!xs)return null;
 const x=xs.find(x=>x.season===undefined&&x.from<=s.time&&s.time<x.until)??xs.find(x=>x.season!==undefined&&x.season===localCalendarDate(s,t.location)?.season);
 return x?{condition:x.condition,visibility:x.visibility,durationPercent:x.durationPercent,extraExposure:x.extraExposure,closed:x.closed,...(x.until!==undefined?{until:x.until}:{})}:null;
}
// Opt-in expedition leg. Supplies belong to the traveller's ordinary stock;
// shelter is retained equipment, and exposure uses the existing health owner.
export function validJourney(s,t){
 const r=t.travel,j=r.journey,own=(o,k)=>!!o&&Object.hasOwn(o,k);
 const count=n=>Number.isSafeInteger(n)&&n>0&&n<=1000;
 return !!j&&typeof j==='object'&&!Array.isArray(j)&&Object.keys(j).every(k=>['supplies','shelter','exposure','fatigue','weather'].includes(k))&&
  !r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.beastUtility&&!t.wildlifeInstinct&&typeof r.knowledge==='string'&&s.world?.facts[r.knowledge]?.kind==='fact'&&
  !!j.supplies&&typeof j.supplies==='object'&&!Array.isArray(j.supplies)&&Object.keys(j.supplies).length>0&&Object.keys(j.supplies).length<=8&&Object.entries(j.supplies).every(([k,n])=>own(s.goods?.items,k)&&count(n)&&['food','material'].includes(s.goods.items[k].kind))&&
  (j.fatigue===undefined||count(j.fatigue))&&(j.weather===undefined||validWeather(j.weather))&&
  (j.shelter===undefined?j.exposure===undefined:own(s.goods?.items,j.shelter)&&s.goods.items[j.shelter].kind==='tool'&&!own(j.supplies,j.shelter)&&count(j.exposure));
}
function journeyQuote(s,a,t,provisioner){
 const j=t.travel.journey;if(!j)return null;
 const id=Object.keys(s.actors).find(k=>s.actors[k]===a),stock=s.goods?.stocks[provisioner??id]??{};
 const missing=Object.fromEntries(Object.entries(j.supplies).flatMap(([k,n])=>(stock[k]??0)<n?[[k,n-(stock[k]??0)]]:[]));
 const sheltered=!j.shelter||(stock[j.shelter]??0)>0&&ordinaryIntegrity(s,j.shelter)?.remaining!==0,weather=journeyWeather(s,t);
 const scaled=(BigInt(t.travel.seconds)*BigInt(weather?.durationPercent??100)+99n)/100n;
 const seconds=scaled<=BigInt(Number.MAX_SAFE_INTEGER)?Number(scaled):null;
 const potentialExposure=(j.exposure??0)+(weather?.extraExposure??0),rawExposure=j.shelter&&sheltered?0:potentialExposure;
 const fatigue=Number.isSafeInteger(a.living?.health.stamina)?j.fatigue??0:0;
 return {supplies:{...j.supplies},missing,seconds,...journeyExposure(s,id,rawExposure),fatigue,...(j.shelter?{shelter:j.shelter,sheltered,...(sheltered&&ordinaryIntegrity(s,j.shelter)?{shelterProtection:potentialExposure}:{})}:{}),...(weather?{weather}:{})};
}
function journeyExposure(s,id,rawExposure){
 const {remaining:unshielded,protection}=wearableExposureProtection(s,id,rawExposure);
 // The lineage's attained environmental resistance is intrinsic to the
 // traveller, not a shared shelter. Use the existing resistance owner.
 const spirit=s.spirits?.[id]?.lineage&&unshielded?evolvedProtection(s,id,{onSuccess:{damage:unshielded,damageKind:'environment'}},true):null;
 const exposure=spirit?.plan.onSuccess.damage??unshielded;
 return {exposure,...(protection.length?{clothingProtection:protection}:{}),...(spirit?.report?{spiritProtection:spirit.report}:{})};
}
// One party shelter, one ration per traveller and separate exposure.
// The casualty cannot be charged for supplies or effort. A willing
// mount still needs to survive the weather and sustain the ride.
export function prepareEvacuationJourney(s,carrier,patient,t,journey,mount){
 const stock=s.goods.stocks[carrier],supplies={},count=mount?3:2;
 for(const [key,n] of Object.entries(journey.supplies)){
  if(!(stock?.[key]>=count*n))return {reason:'journey-supplies'};
  supplies[key]=count*n;
 }
 const raw=journey.shelter&&journey.sheltered?0:(t.travel.journey.exposure??0)+(journey.weather?.extraExposure??0);
 const passenger={actorId:patient,...journeyExposure(s,patient,raw)};
 if(passenger.exposure&&passenger.exposure>=s.actors[patient].living.health.hp)return {reason:'journey-exposure'};
 if(!mount)return {...journey,supplies,passenger};
 const {beast,leg}=mount;
 return {...journey,supplies,passenger,animal:{actorId:beast,fatigue:leg.fatigue,exposure:leg.exposure,
  clothingProtection:leg.clothingProtection,spiritProtection:leg.spiritProtection}};
}
export function journeyOptions(s,actorId,ready){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const r=t.travel;if(!r?.journey||t.secret||t.location!==a.location||!a.knowledge.includes(r.knowledge))return [];
  const quote=journeyQuote(s,a,t),plan=prepareTravel(a,t,s),burden=quote.seconds===null?null:carriedTravel(s,actorId,quote.seconds),reason=plan.reason??burden?.reason??ready?.(targetId);
  return [{targetId,to:r.to,...quote,...(burden&&!burden.reason?{seconds:quote.seconds+burden.extraSeconds,fatigue:quote.fatigue+(Object.hasOwn(a.living.health,'stamina')?burden.stamina:0),carriedLoad:burden}:{}),available:!reason,...(reason?{reason}:{})}];
 });
}
export function applyJourney(s,actorId,journey){
 const delta=Object.fromEntries(Object.entries(journey.supplies).map(([k,n])=>[k,-n]));
 const supplies=applyRecipeBatch(s,actorId,{success:delta},true);
 const carrier=applyJourneyExposure(s,actorId,journey),p=journey.passenger;
 const passenger=p?{actorId:p.actorId,...applyJourneyExposure(s,p.actorId,p)}:null;
 const animal=journey.animal;
 let ride;
 if(animal){
  spendExertion(s.actors[animal.actorId],{cost:animal.fatigue});
  ride={actorId:animal.actorId,staminaDelta:-animal.fatigue,...applyJourneyExposure(s,animal.actorId,animal)};
 }
 const shelterIntegrity=journey.shelterProtection?spendOrdinaryUse(s,journey.shelter):null;
 return {supplies,...carrier,...(ride?{animal:ride}:{}),...(passenger?{passenger}:{}),...(journey.weather?{weather:journey.weather}:{}),...(journey.fatigue?{fatigue:journey.fatigue}:{}),...(journey.shelter?{shelter:journey.shelter,sheltered:journey.sheltered}:{}),...(shelterIntegrity?{shelterIntegrity,shelterProtection:journey.shelterProtection}:{})};
}
function applyJourneyExposure(s,actorId,journey){
 const health=journey.exposure?applyPhysical(s.actors[actorId],{onSuccess:{damage:journey.exposure}},true):null;
 const protection=journey.clothingProtection?.map(x=>({...x,...(spendOrdinaryUse(s,x.item)??{})}));
 return {...(protection?.length?{clothingProtection:protection}:{}),...(journey.spiritProtection?{spiritProtection:journey.spiritProtection}:{}),...(health?{health}:{})};
}
// Price only a public leg at departure. The queue is fixed elapsed time,
// separate from speed, luggage, and the number of people travelling.
export function roadInspection(s,t){
 return publicBorderRoad(s,t)?inspectionSeconds(s,t.location,t.travel.to):0;
}
export function roadPassage(s,t){
 if(!publicBorderRoad(s,t))return;
 const crossing=crossingView(s,t.location,t.travel.to);
 if(!crossing)return;
 const delay=inspectionSeconds(s,t.location,t.travel.to);
 return {crossing,...(delay?{inspectionSeconds:delay}:{})};
}
// Publicly identifiable routes still require the actor's own knowledge.
// A successful lookup gives no authority, transport or free movement.
export function knownLocalRoute(s,a,targetId){
 const t=s.targets[targetId],actor=s.actors[a],p=t?.travel;
 return !!(p&&t.location===actor.location&&!Object.hasOwn(t,'secret')&&!t.opportunity&&
  (!p.knowledge||actor.knowledge.includes(p.knowledge))&&(!p.concealed||!!p.knowledge));
}
export function prepareTravel(a,t,s,{provisionPreview=false,manifested=false,provisioner}={}){
 const r=t.travel;if(!r)return {reason:'unsupported'};
 if(r.builtRoad&&(!s||!equipmentCondition(s,r.builtRoad)?.remaining))return {reason:'route-obstructed'};
 if(r.knowledge&&!a.knowledge.includes(r.knowledge))return {reason:'route-unknown'};
 if(r.requiresCompletion!==undefined&&(!validRouteCompletion(s,t)||s.targets[r.requiresCompletion].progress<1))return {reason:'route-obstructed'};
 if(s&&(annihilatedLocation(s,r.to)||annihilatedLocation(s,t.location)&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')))return {reason:'world-annihilated'};
 if(r.rift!==undefined&&(!validNaturalPassage(s,t)||!canCrossRift(s.dimensionalRifts[r.rift],s.time,r.seconds)))return {reason:'rift-closed'};
 if(s&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')&&[t.location,r.to].some(loc=>terrainCondition(s,regionAt(s,loc))===0))return {reason:'terrain-collapsed'};
 if(r.natural?.length&&!naturalAccess(a.living,r.natural,s))return {reason:'racial-capability'};
 if(a.living?.health.hp===0||r.requires?.length&&(!a.living||a.living.health.injuries.some(i=>i.blocks?.some(k=>r.requires.includes(k)))))return {reason:'physical-capability'};
 const journey=r.journey?journeyQuote(s,a,t,provisioner):null;
 if(journey){if(!a.living?.health.hp)return {reason:'physical-capability'};if(journey.weather?.closed)return {reason:'weather-closed'};if(journey.seconds===null)return {reason:'overflow'};if(!provisionPreview&&Object.keys(journey.missing).length)return {reason:'journey-supplies'};if(journey.exposure>=a.living.health.hp)return {reason:'journey-exposure'};if(journey.fatigue>(a.living.health.stamina??0))return {reason:'stamina'};}
 // A manifestation may have removed an obstacle from a private copy of
 // the leg. That copy cannot turn a special passage into a public road.
 const passage=manifested?undefined:roadPassage(s,t);
 const roadSecondsSaved=!manifested&&s?.estateCharters&&maintainedRoad(s,t)?Math.floor(r.seconds/10):0;
 const seconds=(journey?.seconds??r.seconds)-roadSecondsSaved+(passage?.inspectionSeconds??0);
 if(passage?.inspectionSeconds&&!Number.isSafeInteger(seconds))return {reason:'overflow'};
 return {to:r.to,action:{cost:r.cost,seconds,dc:0},...(journey?{journey}:{}),...passage,...(roadSecondsSaved?{roadSecondsSaved}:{})};
}


// Existing explicit NPC objectives create local purchase candidates only
// for disclosed expedition legs. No hidden remote stock inspection and
// no automatic provisioning for actors without such a goal.
export function journeyProvisionGoals(s,actorId,routeToward){
 const a=s.actors[actorId],stock=s.goods?.stocks?.[actorId],coins=s.economy?.balances?.[actorId];
 if(!a?.agency||a.wildlife||!stock||!Number.isSafeInteger(coins)||!a.living?.health.hp)return [];
 const goals=a.agency.goals.filter(g=>!g.done&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge)));
 if(!goals.length)return [];
 // Find a known local expedition on the first leg of an explicit goal's
 // actual route, including a journey to an intermediate settlement. This
 // preview may overlook missing consumables only; it cannot execute movement.
 const localJourneys=targetEntries(s,'travel').filter(([,t])=>t.location===a.location&&t.travel?.journey&&!t.secret&&a.knowledge.includes(t.travel.knowledge));
 if(!localJourneys.length)return [];
 const wanted={};
 for(const g of goals){
  const target=s.targets[g.targetId],destination=target?.location;
  if(!target||target.secret)continue;
  const first=destination!==a.location&&routeToward?routeToward(s,a,destination,{provisionPreview:true})[0]:null;
  for(const [key,t] of localJourneys){
   const r=t.travel;if(!(g.intent==='move'&&key===g.targetId||key===first||!routeToward&&r.to===destination))continue;
   for(const [item,n] of Object.entries(r.journey.supplies))wanted[item]=Math.max(wanted[item]??0,n);
   // An explicitly known return leg matters where the destination has no
   // disclosed local supply offer. Keep both legs' consumables in hand.
   const back=targetValues(s,'travel').find(x=>x.location===r.to&&x.travel?.to===t.location&&x.travel.journey&&!x.secret&&a.knowledge.includes(x.travel.knowledge));
   if(back)for(const [item,n] of Object.entries(back.travel.journey.supplies))wanted[item]=Math.max(wanted[item]??0,(r.journey.supplies[item]??0)+n);
   if(r.journey.shelter)wanted[r.journey.shelter]=Math.max(wanted[r.journey.shelter]??0,1);
  }
 }
 if(!Object.keys(wanted).length)return [];
 const reserve=a.agency.livelihood?.coinReserve??0;
 return targetEntries(s,'goods').flatMap(([targetId,t])=>{
  const p=t.goods;if(t.location!==a.location||t.secret||t.opportunity||p?.kind!=='buy'||p.institution||p.creationSupply||p.medicineSupply||!p.uses||p.requiresKnowledge?.some(f=>!a.knowledge.includes(f))||(stock[p.item]??0)>=(wanted[p.item]??0))return [];
  const price=marketPrice(s,p);if(coins-price<reserve)return [];
  return [{id:targetId,source:'livelihood',targetId,intent:'buy',motive:'duty',priority:90,repeat:true,done:false}];
 });
}
// Ordinary movement remains authoritative. Only the particular temporary
// granted function may substitute for the missing anatomical function.
export function prepareManifestedTravel(a,t,s,options){
 const ordinary=prepareTravel(a,t,s,options);
 if(!['racial-capability','route-obstructed'].includes(ordinary.reason)||!s)return ordinary;
 const actorId=Object.keys(s.actors).find(k=>s.actors[k]===a),form=actorId&&prepareSacredTraversal(s,actorId,t,options?.patient);
 if(!form)return ordinary;
 const {requiresCompletion,...unblocked}=t.travel;
 if(form.capability==='bridge'&&!validRouteCompletion(s,t))return ordinary;
 const route=prepareTravel(a,{...t,travel:form.capability==='bridge'?unblocked:{...t.travel,natural:t.travel.natural.filter(k=>k!==form.capability)}},s,{...options,manifested:true});
 if(!route.reason&&s.mysticism[form.source??actorId].manifestation.until-s.time<route.action.seconds)return ordinary;
 return route.reason?route:{...route,sacredTraversal:form};
}
// Known alternative physical passages use the ordinary movement planner.
// Do not disclose secret routes, unfamiliar maps or another actor's body.
export function localNaturalRoutes(s,actorId,ready=()=>true){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const p=t.travel;if(!p?.natural?.length||t.location!==a.location||t.secret||t.opportunity||!p.knowledge||!a.knowledge.includes(p.knowledge))return [];
  const plan=prepareManifestedTravel(a,t,s),reason=plan.reason??(a.mana<p.cost?'mana':null);
  const available=!reason&&ready({actorId,targetId,intent:'move'});
  return [{targetId,to:p.to,seconds:p.seconds,cost:p.cost,natural:[...p.natural],...(plan.sacredTraversal?{sacredTraversal:plan.sacredTraversal}:{}),available,...(!available?{reason:reason??'unavailable'}:{})}];
 });
}
