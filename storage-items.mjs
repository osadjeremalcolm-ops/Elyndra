import {createHash} from 'node:crypto';
import {embodiedCapability} from './native-durability.mjs';
import {beastPhysiology} from './beast-physiology.mjs';
import {isPersonified,naturalCapabilities} from './species.mjs';
import {beastified} from './ancestral-gifts.mjs';
import {itemMass,spendOrdinaryUse} from './crafted-equipment.mjs';
import {itemFunctionValue,ordinaryIntegrity,functionalProperties} from './item-functions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const positive=n=>Number.isSafeInteger(n)&&n>0;
export function storageProfile(s,key){
 const x=s.goods?.items?.[key];if(!x||x.creationRecord?.facility||!['tool','container','storage','accessory'].includes(x.kind))return null;
 const units=itemFunctionValue(x,'storage-unit-capacity'),kg=itemFunctionValue(x,'storage-mass-capacity-kg');
 const percent=Math.min(100,functionalProperties(x)['storage-carried-content-percent']??100);
 return units||kg?{units,kg,contentPercent:percent,mana:itemFunctionValue(x,'storage-mana'),seconds:itemFunctionValue(x,'storage-seconds')||5}:null;
}
function usage(s,stock){let units=0n,kg=0n,unknown=false;for(const [key,n] of Object.entries(stock)){units+=BigInt(n);const m=itemMass(s.goods.items[key],key);if(m===undefined)unknown=true;else kg+=BigInt(n)*BigInt(m);}return {units,kg,unknown};}
function within(s,p,stock){const u=usage(s,stock);return (!p.units||u.units<=BigInt(p.units))&&(!p.kg||!u.unknown&&u.kg<=BigInt(p.kg));}
// Carrying mass is derived from existing ownership, not a second inventory.
// Count a container's shell once and its contents at the explicitly defined
// carried fraction. Unknown mass is disclosed as a lower bound.
function baggage(s,a){
 let kg=0n,unknown=0n;
 // Called equipment is physically carried but excluded from trade stock.
 for(const item of Object.values(s.goods?.equipment?.[a]??{}))if(!s.goods.stocks[a]?.[item]){
  const mass=itemMass(s.goods.items[item],item);
  if(mass===undefined)unknown++;else kg+=BigInt(mass);
 }
 for(const [key,n] of Object.entries(s.goods?.stocks?.[a]??{})){
  const mass=itemMass(s.goods.items[key],key);if(mass===undefined)unknown+=BigInt(n);else kg+=BigInt(mass)*BigInt(n);
  const p=storageProfile(s,key);if(!p||!p.contentPercent)continue;
  for(const [item,count] of Object.entries(s.goods.stocks[key]??{})){
   const m=itemMass(s.goods.items[item],item);if(m===undefined)unknown+=BigInt(count);else kg+=(BigInt(m)*BigInt(count)*BigInt(p.contentPercent)+99n)/100n;
  }
 }
 return {kg,unknown};
}
function loadQuote(s,a,{kg,unknown},seconds=0){
 const capacity=Math.floor(embodiedCapability(s,a,null,seconds).loadKg??50),cap=BigInt(capacity);
 return {knownKg:kg.toString(),unknownUnits:unknown.toString(),capacityKg:capacity,overloaded:kg>cap,percent:kg>=cap?100:Number(kg*100n/cap)};
}
export function carriedLoad(s,a){
 return loadQuote(s,a,baggage(s,a));
}
function travelBurden(load,seconds,minimum=0){
 // Small everyday possessions do not penalise ordinary movement. A known
 // burden above a quarter of supported capacity slows bodily travel.
 const extraPercent=Math.max(0,load.percent-25);if(!extraPercent&&!minimum)return null;
 const extra=(BigInt(seconds)*BigInt(extraPercent)+99n)/100n;
 if(extra+BigInt(seconds)>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 return {...load,extraSeconds:Number(extra),stamina:Math.max(minimum,Math.ceil(extraPercent/25))};
}
export function carriedTravel(s,a,seconds){
 const load=carriedLoad(s,a);
 return load.overloaded?{reason:'carried-load'}:travelBurden(load,seconds);
}
// These are provisional carrying allowances for existing frame classes.
// Neither cultivated rank nor wounds change a patient's physical size.
const frameKg={compact:35,medium:75,large:300,massive:3000,colossal:30000};
function physicalFrame(s,id){
 const actor=s.actors[id],body=actor?.living;
 if(!body||s.spirits?.[id]?.artifact)return;
 if(actor.wildlife&&(!isPersonified(actor)||beastified(s,id)))return beastPhysiology(s,id)?.size;
 if(body.origin==='spirit'&&!s.covenant?.[id]?.spiritForm&&!body.health.maxStamina)return;
 return naturalCapabilities(body,s).includes('compact-frame')?'compact':'medium';
}
// Replace the ordinary burden once for this leg. The patient and all
// baggage travel together, without changing ownership or using a mount.
export function evacuationLoad(s,carrier,patient,seconds,fixedSeconds=0){
 const frame=physicalFrame(s,patient);
 if(!frame||carrier===patient||!physicalFrame(s,carrier))return {reason:'evacuation-body'};
 if(!Number.isSafeInteger(seconds)||seconds<0||!Number.isSafeInteger(fixedSeconds)||fixedSeconds<0||
    seconds>Number.MAX_SAFE_INTEGER-fixedSeconds)return {reason:'overflow'};
 // The lift and any inspection must fit inside an active form, but
 // only time spent travelling is slowed by the additional weight.
 const duration=seconds+fixedSeconds;
 const bodyKg=frameKg[frame],a=baggage(s,carrier),b=baggage(s,patient);
 const combined={kg:BigInt(bodyKg)+a.kg+b.kg,unknown:a.unknown+b.unknown};
 const price=through=>{
  const load=loadQuote(s,carrier,combined,through);
  if(load.overloaded)return {reason:'evacuation-load'};
  const quote=travelBurden({...load,bodyKg,frame},seconds,1);
  if(!quote.reason&&quote.extraSeconds>Number.MAX_SAFE_INTEGER-duration)return {reason:'overflow'};
  return quote;
 };
 const first=price(duration);
 // Added travel time can outlast a temporary return to beast form.
 if(!first.reason&&beastified(s,carrier,duration)&&!beastified(s,carrier,duration+first.extraSeconds))
  return price(duration+first.extraSeconds);
 return first;
}
// A permitted ride already covers the rider's body. This is the additional
// baggage on both participants, not a second charge for the rider's weight.
// Species can declare cargo capacity; permanent supernatural bodily growth
// adds its existing supported-load increase above the ordinary baseline.
export function mountedCargo(s,rider,beast,seconds,rating,patient){
 const a=carriedLoad(s,rider),b=carriedLoad(s,beast);
 let kg=BigInt(a.knownKg)+BigInt(b.knownKg),unknown=BigInt(a.unknownUnits)+BigInt(b.unknownUnits);
 // A second body and its own belongings use the same cargo allowance.
 if(patient!==undefined){
  const frame=physicalFrame(s,patient);
  if(!frame||patient===rider||patient===beast)return {reason:'evacuation-body'};
  const passenger=baggage(s,patient);
  kg+=BigInt(frameKg[frame])+passenger.kg;unknown+=passenger.unknown;
 }
 const cap=rating===undefined?BigInt(b.capacityKg):BigInt(rating)+BigInt(Math.max(0,b.capacityKg-50));
 if(kg>cap)return {reason:'mount-load'};
 if(!kg&&!unknown)return null;
 const percent=cap>0n?Number(kg*100n/cap):0,extra=(BigInt(seconds)*BigInt(Math.max(0,percent-25))+99n)/100n;
 if(extra+BigInt(seconds)>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 return {knownKg:kg.toString(),unknownUnits:unknown.toString(),capacityKg:cap.toString(),percent,extraSeconds:Number(extra)};
}
export function validateStorage(s){
 const g=s.goods;if(!g)return;const owners=new Map();
 for(const stock of Object.values(g.stocks))for(const [key,n] of Object.entries(stock))if(storageProfile(s,key)){if(n!==1||owners.has(key))throw Error('duplicate storage item');owners.set(key,true);}
 for(const [key,stock] of Object.entries(g.stocks)){const p=storageProfile(s,key);if(!p)continue;
  if(own(s.actors,key)||own(s.world?.entities,key)||own(s.economy?.balances,key)||Object.keys(stock).some(k=>storageProfile(s,k))||Object.keys(stock).length&&!owners.has(key)||!within(s,p,stock))throw Error('invalid portable storage stock');
 }
}
export function validStorageInputs(q){const x=q.inputs?.storage;return ['store-item','retrieve-item'].includes(q.intent)&&q.inputs&&Object.keys(q.inputs).length===1&&x&&Object.keys(x).length===3&&id(x.container)&&id(x.item)&&positive(x.quantity);}
export function storageTargetId(intent,x){return 'storage-'+createHash('sha256').update(JSON.stringify([intent,x.container,x.item,x.quantity])).digest('hex').slice(0,32);}
export function validStorageTarget(s,p){const x=p.storage,profile=storageProfile(s,p.item);return !!profile&&['store-item','retrieve-item'].includes(p.kind)&&x&&Object.keys(x).length===2&&id(x.item)&&own(s.goods.items,x.item)&&!storageProfile(s,x.item)&&positive(x.quantity)&&p.cost===profile.mana&&p.seconds===profile.seconds&&p.dc===0&&p.uses===1&&Object.keys(p).every(k=>['kind','item','storage','cost','seconds','dc','uses'].includes(k));}
export function contextualStorage(s,q){if(!validStorageInputs(q))return null;const x=q.inputs.storage,p=storageProfile(s,x.container),actor=s.actors[q.actorId];if(!p||!actor?.living?.health.hp)return null;const goods={kind:q.intent,item:x.container,storage:{item:x.item,quantity:x.quantity},cost:p.mana,seconds:p.seconds,dc:0,uses:1};if(!validStorageTarget(s,goods))return null;return {targetId:storageTargetId(q.intent,x),target:{location:actor.location,progress:0,portableItem:true,goods}};}
export function prepareStorage(s,a,p){
 if(!validStorageTarget(s,p)||s.goods.stocks[a]?.[p.item]!==1)return {reason:'storage-ownership'};
 const {item,quantity}=p.storage,store=p.kind==='store-item',profile=storageProfile(s,p.item),inside=s.goods.stocks[p.item]??{},outside=s.goods.stocks[a];
 if(store&&ordinaryIntegrity(s,p.item)?.remaining===0)return {reason:'equipment-unavailable'};
 if(store&&Object.values(s.goods.equipment?.[a]??{}).includes(item))return {reason:'equipped'};
 if(store&&((outside[item]??0)-quantity<(s.actors[a].agency?.livelihood?.stock?.[item]??0))||!store&&(inside[item]??0)<quantity)return {reason:'stock'};
 const next=(store?inside[item]??0:outside[item]??0)+quantity;if(!Number.isSafeInteger(next))return {reason:'overflow'};
 if(store&&!within(s,profile,{...inside,[item]:next}))return {reason:'storage-capacity'};
 return {container:p.item,item,quantity,store};
}
export function applyStorage(s,a,x){const inside=s.goods.stocks[x.container]??={},outside=s.goods.stocks[a],{item,quantity}=x,from=x.store?outside:inside,to=x.store?inside:outside;from[item]-=quantity;if(!from[item])delete from[item];to[item]=(to[item]??0)+quantity;const integrity=spendOrdinaryUse(s,x.container);return {...x,...(integrity?{integrity}:{})};}
export function storageView(s,a){return Object.keys(s.goods?.stocks[a]??{}).flatMap(key=>{const p=storageProfile(s,key);if(!p)return [];const stock=s.goods.stocks[key]??{},u=usage(s,stock);return [{item:key,name:s.goods.items[key].name,...p,usedUnits:u.units.toString(),usedKg:u.unknown?undefined:u.kg.toString(),contents:Object.entries(stock).map(([item,quantity])=>({item,name:s.goods.items[item].name,quantity}))}];});}
export function storageOptions(s,a){const out=[];for(const c of storageView(s,a))for(const [intent,stock] of [['store-item',s.goods.stocks[a]],['retrieve-item',s.goods.stocks[c.item]??{}]])for(const item of Object.keys(stock)){const inputs={storage:{container:c.item,item,quantity:1}},q={actorId:a,intent,inputs},x=contextualStorage(s,q);if(x&&!prepareStorage(s,a,x.target.goods).reason)out.push({...x,intent,inputs,name:(intent==='store-item'?'Store ':'Retrieve ')+s.goods.items[item].name+' · '+c.name});}return out;}
