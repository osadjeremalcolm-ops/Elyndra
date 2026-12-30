// Reuse an actor-bound local task and its actual inputs. Supplies,
// facilities, knowledge, charge and effort remain with their normal owners.
import {effectiveItemFunction,itemFunctionValue,ordinaryIntegrity} from './item-functions.mjs';
import {equipmentCondition,spendEquipmentWear} from './crafted-equipment.mjs';
import {effectiveFacilityProperty} from './material-creation.mjs';
import {regionAt} from './world-scope.mjs';
import {improveSource,sourceAt} from './world-source.mjs';
import {energyState,usableStability} from './energy-behaviour.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {personalRelease} from './combat-ancestry.mjs';
const uses=['martialUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const field='aether-gathering';
const invalid=()=>{throw Error('invalid Aether work');};
function herbalValue(x){
 if(x?.kind!=='material'||!['herb','seed','root','flower','plant'].includes(x.material?.form))return 0;
 return Math.max(itemFunctionValue(x,'aether-root'),Math.floor(itemFunctionValue(x,'medicine')/2));
}
export function validateAetherWork(s,t){
 const c=t.context,w=c.aetherWork,r=c.requirements;
 if(!w||typeof w!=='object'||Array.isArray(w)||!['plant','array','weave'].includes(w.kind)||
    !c.actorId||!s.actors[c.actorId]||!Number.isSafeInteger(c.seconds)||c.seconds<60||
    Object.keys(t).some(k=>!['context','location','progress','physical',...uses].includes(k))||
    Object.keys(c).some(k=>!['actorId','description','dc','check','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','requirements','aetherWork'].includes(k)))invalid();
 const sources=uses.filter(k=>own(t,k));
 if(w.kind==='weave'){
  if(Object.keys(w).length!==1||sources.length!==1||!c.requiresKnowledge?.length||!c.dc)invalid();
  return;
 }
 if(sources.length||Object.keys(w).length!==2||typeof w.item!=='string'||!own(s.goods?.items,w.item)||!r)invalid();
 const x=s.goods.items[w.item];
 if(w.kind==='plant'){
  if(!(r.supplies?.[w.item]>0)||herbalValue(x)<1)invalid();
 }else if(r.facility?.item===w.item){
  if(r.facility.property!==field||!x.creationRecord?.facility)invalid();
 }else if(!(r.tools?.[w.item]>0)||x.kind!=='tool'||!ordinaryIntegrity(s,w.item)||!itemFunctionValue(x,field))invalid();
}
export function prepareAetherWork(s,q,t,p){
 const w=t.context.aetherWork,loc=t.location,x=s.aether?.[loc];
 const denied={reason:'aether-unavailable'};
 if(s.actors[q.actorId].location!==loc||!regionAt(s,loc)&&!x?.nature||!sourceAt(s,loc).potential)return denied;
 const {kind,item}=w,good=s.goods?.items[item],c=t.context;
 if(good&&Object.values(good.appraisal??{}).some(k=>!s.actors[q.actorId].knowledge.includes(k)))return denied;
 if(kind==='plant'){
  const stock=s.goods.stocks[q.actorId]?.[item]??0,units=c.requirements.supplies[item];
  const reserved=s.actors[q.actorId].agency?.livelihood?.stock?.[item]??0;
  if(stock-units<reserved||x?.roots>=20)return denied;
  return {kind,item,amount:Math.min(20-(x?.roots??0),Math.min(5,Math.ceil(herbalValue(good)/50))*units)};
 }
 if(kind==='array'){
  const fixed=c.requirements.facility?.item===item;
  const wear=fixed?s.goods.recipes[good.creationRecord.design].creation.facility.durability.wear:(good.functionalProperties?.['durability-wear']??1);
  const left=equipmentCondition(s,item)?.remaining;
  const value=fixed?effectiveFacilityProperty(s,item,field):effectiveItemFunction(s,item,field);
  if(!left||left<wear||!value||x?.conduit>=24)return denied;
  return {kind,item,amount:Math.min(24-(x?.conduit??0),Math.min(12,Math.ceil(value/15))),...(!fixed?{wear}:{})};
 }
 // This cannot be bought by attaching a mana cost to a mundane context.
 // At least one actual, admissible native application must pay for the work.
 const fuel={martial:p.technique?.cost,arcane:p.arcaneUse?.cost,runic:p.runicUse?.charge||p.runicUse?.cost,
  soul:p.soulAccess?.su,dimensional:p.dimensional?.sru,transmutation:p.transmutation?.gcu,
  covenant:p.covenant?.cru,mysticism:p.mysticism?.charge};
 const paid=Object.keys(fuel).filter(k=>Number.isSafeInteger(fuel[k])&&fuel[k]>0);
 if(paid.length!==1||x?.weave>=20)return denied;
 const system=paid[0],units=fuel[system],a=q.actorId;
 if(!personalRelease(s,a,t,p,system)||p.transmutation?.consume||p.covenant?.guardian||p.mysticism?.votive)return denied;
 const profile=resourceProfile(s,a,system);
 const load=profile?energyState(s,a,system,profile).load:0;
 const amount=weaveYield(units,profile?.quality,load);
 return {kind,amount:Math.min(20-(x?.weave??0),amount)};
}
// Affinity lets a practitioner bind more of a release to the place.
// Compression and purity help that energy survive the conversion. A
// damaged or still turbulent channel scatters part of the working.
export function weaveYield(units,q,load){
 const binding=q?(100+(q.affinity-50)/2+(q.purity-60)/4+(q.density-100)/14):100;
 const stability=q?usableStability(q,load):100;
 return Math.min(10,Math.max(1,Math.floor((1+Math.sqrt(units))*binding*(100+stability)/20000)));
}
export function settleAetherWork(n,t,plan,success){
 const wear=plan.wear?spendEquipmentWear(n,plan):undefined;
 return {...(success?improveSource(n,t.location,plan):{kind:plan.kind}),...(wear?{wear}:{})};
}
