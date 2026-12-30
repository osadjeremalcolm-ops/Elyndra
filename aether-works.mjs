// Reuse an actor-bound local task and its actual inputs. Supplies,
// facilities, knowledge, charge and effort remain with their normal owners.
import {effectiveItemFunction,itemFunctionValue,ordinaryIntegrity} from './item-functions.mjs';
import {equipmentCondition,spendEquipmentWear} from './crafted-equipment.mjs';
import {effectiveFacilityProperty} from './material-creation.mjs';
import {regionAt} from './world-scope.mjs';
import {improveSource,sourceAt} from './world-source.mjs';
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
 const units=[p.technique?.cost,p.arcaneUse?.cost,p.runicUse?.charge,p.runicUse?.cost,p.soulAccess?.su,p.dimensional?.sru,
  p.transmutation?.gcu,p.covenant?.cru,p.mysticism?.charge].find(n=>Number.isSafeInteger(n)&&n>0);
 if(!units||x?.weave>=20)return denied;
 return {kind,amount:Math.min(20-(x?.weave??0),Math.min(10,1+Math.floor(Math.sqrt(units))))};
}
export function settleAetherWork(n,t,plan,success){
 const wear=plan.wear?spendEquipmentWear(n,plan):undefined;
 return {...(success?improveSource(n,t.location,plan):{kind:plan.kind}),...(wear?{wear}:{})};
}
