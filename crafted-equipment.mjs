import {calledEquipment} from './personal-manifestations.mjs';
import {facilityOwner} from './facility-title.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {martialWeaponPrecision} from './martial-identity.mjs';
import {itemFunctionValue,validateFunctionalProperties,ordinaryIntegrity,effectiveItemFunction,wearableSlot,wearableSlots,functionalProperties} from './item-functions.mjs';
// Equipment is a reference to an actual individually manufactured stock item.
// No new item, power reserve or damage/health owner is introduced.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min=1,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const channels=['kinetic','magical','spiritual'];
const systems=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'];
export function validEquipmentDesign(s,d,kind){
 const e=d.equipment;if(e===undefined)return true;
 if(d.process||!only(e,['slot','channel','system','property','divisor','precision','durability','activation','inscription'])||!channels.includes(e.channel)||!own(d.properties,e.property)||!int(e.divisor)||e.system!==undefined&&!systems.includes(e.system))return false;
 if(e.durability!==undefined&&(!only(e.durability,['property','divisor','wear'])||!own(d.properties,e.durability.property)||!int(e.durability.divisor)||!int(e.durability.wear)))return false;
 if(e.inscription!==undefined&&(!only(e.inscription,['property','divisor','maximumLayers'])||!own(d.properties,e.inscription.property)||!int(e.inscription.divisor)||!int(e.inscription.maximumLayers,1,8)))return false;
 if(e.activation!==undefined){const a=e.activation;if(e.slot!=='weapon'||e.system!==undefined&&e.system!=='arcane'||!only(a,['name','fact','mana','property','divisor','maximum','cooldown'])||typeof a.name!=='string'||!a.name.trim()||s.world?.facts[a.fact]?.kind!=='fact'||!own(d.properties,a.property)||!int(a.mana)||!int(a.divisor)||!int(a.maximum)||!int(a.cooldown))return false;}
 if(e.slot==='weapon')return kind==='weapon'&&(e.precision===undefined||only(e.precision,['property','divisor','maximum'])&&own(d.properties,e.precision.property)&&int(e.precision.divisor)&&int(e.precision.maximum,0,30));
 return e.slot==='armor'&&['armor','armour'].includes(kind)&&e.system===undefined&&e.precision===undefined;
}
// Existing named purchases have explicit compatibility profiles. No save
// rewrite or inference from arbitrary item names is required.
export function itemMass(item,id){
 if(item?.massKg!==undefined)return item.massKg;
 // Mass is a physical quantity, not a material capability discounted by purity.
 const derived=functionalProperties(item,id)['mass-kg'];if(Number.isSafeInteger(derived)&&derived>0)return derived;
}
export function validateItemPhysical(item){
 validateFunctionalProperties(item);
 if(item.massKg!==undefined&&(!int(item.massKg)||item.creationRecord))throw Error('invalid item mass');
 if(item.trainingWeight!==undefined&&(item.trainingWeight!==true||item.kind!=='tool'||item.creationRecord!==undefined||!int(item.massKg)))throw Error('invalid training weight');
 const p=item.functionalProperties;if(!p)return;
 const loads=loadProperties.filter(k=>(p[k]??0)>0);
 if(loads.length>1||loads.length&&(item.kind!=='tool'||item.trainingWeight!==undefined))throw Error('ambiguous training load');
 if(item.massKg!==undefined&&p['mass-kg']!==undefined&&item.massKg!==p['mass-kg'])throw Error('conflicting item mass');
 for(const slot of ['weapon','armor']){const ratings=channels.filter(c=>(p[slot+'-'+c]??0)>0);if(ratings.length>1||ratings.length&&!(slot==='weapon'?item.kind==='weapon':['armor','armour'].includes(item.kind)))throw Error('ambiguous equipment delivery');}
}
const trainingSlots=['training','training-ankles','training-torso','training-hands'];
const loadProperties=['training-load-kg','training-load-ankles','training-load-torso','training-load-hands'];
function trainingWeight(s,id){
 const item=s.goods?.items[id];if(item?.kind!=='tool'||item.creationRecord?.facility)return null;
 const loads=loadProperties.map(k=>itemFunctionValue(item,k,id)),activeLoads=loads.map((n,i)=>n>0?i:-1).filter(i=>i>=0);
 if(activeLoads.length===1){const i=activeLoads[0];return {item:id,slot:trainingSlots[i],massKg:loads[i]};}
 if(activeLoads.length>1)return null;
 const massKg=itemMass(item,id);
 return item.trainingWeight===true&&massKg?{item:id,slot:'training',massKg}:null;
}
function equippedLoad(s,a,replace){
 let total=0n;const items=[];
 for(const slot of trainingSlots){const p=replace?.slot===slot?replace:active(s,a,slot);if(p){total+=BigInt(p.massKg);items.push(p.item);}}
 return {total,items};
}
// Resistance is relative to actual embodied support capacity. Numerical
// calibration is provisional; no new progression or stamina owner.
export function trainingResistance(s,a,t,aid){
 if(t.martial?.kind!=='condition'||!['flesh','tendon','bone'].includes(t.martial.subject))return null;
 let {total,items}=equippedLoad(s,a);if(aid?.loadKg){if(items.includes(aid.item))return {reason:'equipment-load'};total+=BigInt(aid.loadKg);items.push(aid.item);}if(!items.length)return null;
 const wearItems=items.filter(item=>item!==aid?.item&&ordinaryIntegrity(s,item));
 if(wearItems.some(item=>!ordinaryIntegrity(s,item).remaining))return {reason:'equipment-unavailable'};
 const h=s.actors[a].living.health,capacityKg=Math.floor(embodiedCapability(s,a).loadKg??50);
 if(h.injuries.some(i=>i.blocks?.some(k=>['grip','movement','exertion'].includes(k))))return {reason:'physical-capability'};
 if(total>BigInt(capacityKg))return {reason:'equipment-load'};
 const percent=Number(total*100n/BigInt(capacityKg));
 // Moderate resistance helps; approaching support capacity costs more
 // without increasing the stimulus. Outgrown weights confer no bonus.
 const stimulus=Math.max(0,Math.min(percent,100-percent,50));
 return {item:items[0],...(items.length>1?{items}:{}),...(wearItems.length?{wearItems}:{}),massKg:Number(total),capacityKg,loadPercent:percent,stimulusPercent:stimulus>=2?stimulus:0};
}
const adjusted=(value,c)=>c?Number(BigInt(value)*BigInt(c.remaining)/BigInt(c.maximum)):value;
function singleProfile(s,item){
 const integrity=ordinaryIntegrity(s,item),durability=integrity?{wear:s.goods.items[item].functionalProperties?.['durability-wear']??1}:null,condition=integrity?{integrity,durability}:{};
 const weight=trainingWeight(s,item);if(weight)return {...weight,...condition};
 // Ordinary finished weapons and armor use the same delivery law as crafted
 // equipment. Their functional ratings are explicit, not inferred from names.
 const ordinary=s.goods?.items[item],wearable=wearableSlot(ordinary);
 if(wearable)return {item,slot:wearable,...condition};
 if(ordinary&&!ordinary.creationRecord&&['weapon','armor','armour'].includes(ordinary.kind)){
  const slot=ordinary.kind==='weapon'?'weapon':'armor',matching=channels.filter(c=>itemFunctionValue(ordinary,slot+'-'+c,item)>0);
  if(matching.length===1){const channel=matching[0];return {item,slot,channel,capacity:effectiveItemFunction(s,item,slot+'-'+channel),accuracy:slot==='weapon'?Math.min(30,effectiveItemFunction(s,item,'weapon-precision')):0,...condition};}
 }
 if(integrity)return {item,...condition};
 const x=s.goods?.items[item]?.creationRecord,d=x&&s.goods.recipes[x.design]?.creation,e=d?.equipment;
 if(!e){
  const durability=d?.facility?.durability;if(!x?.facility||!durability)return null;
  const maximum=Math.max(1,Math.floor(x.properties[durability.property]/durability.divisor));
  return {item,facility:x.facility,durability,integrity:{maximum,remaining:Math.max(0,maximum-(s.goods.wear?.[item]??0))}};
 }
 const maximum=e.durability?Math.max(1,Math.floor(x.properties[e.durability.property]/e.durability.divisor)):null;
 const remaining=maximum===null?null:Math.max(0,maximum-(s.goods.wear?.[item]??0));
 const conditionAtUse=maximum===null?null:{remaining,maximum};
 return {item,...e,capacity:adjusted(Math.floor(x.properties[e.property]/e.divisor),conditionAtUse),accuracy:adjusted(e.precision?Math.min(e.precision.maximum,Math.floor(x.properties[e.precision.property]/e.precision.divisor)):0,conditionAtUse),...(conditionAtUse?{integrity:conditionAtUse}:{})};
}
// One unique object keeps its identity, damage and cooldown in the ordinary
// goods catalogue. A summoned fitting is never spendable inventory.
function individual(s,item){
 const g=s.goods?.items?.[item];
 if(!g||own(g,'fusedFrom')||!(g.creationRecord?(g.creationRecord.quantity??1)===1:ordinaryIntegrity(s,item)))return null;
 const p=singleProfile(s,item);
 return ['weapon','armor'].includes(p?.slot)?p:null;
}
export function reservableEquipment(s,item){
 const p=individual(s,item);
 return p?{item,slot:p.slot,name:s.goods.items[item].name}:null;
}
function activationBonus(s,p){
 const x=p.activation;
 return adjusted(x.output??Math.min(x.maximum,Math.floor(s.goods.items[p.item].creationRecord.properties[x.property]/x.divisor)),p.integrity);
}
// Consumed sources retain their final condition. Only their remaining
// integrity and effective ratings can be recovered by repairing the result.
// Read single items directly so even a cyclic provenance never recurses.
function combinedProfile(s,parts,item){
 if(!Array.isArray(parts)||parts.length<2||new Set(parts).size!==parts.length)return null;
 const routes=new Map();
 let slot,massKg=0,maximum=0,wear=0;
 for(const key of parts){
  if(typeof key!=='string'||!own(s.goods?.items,key))return null;
  const p=individual(s,key);
  if(!p||slot&&p.slot!==slot||p.integrity?.remaining===0)return null;
  slot=p.slot;
  massKg+=itemMass(s.goods.items[key],key)??0;
  maximum+=p.integrity?.remaining??0;
  wear+=p.durability?.wear??0;
  const id=p.channel+'-'+(p.system??'');
  if(!routes.has(id))routes.set(id,{channel:p.channel,...(p.system?{system:p.system}:{}),capacity:0,accuracy:0});
  const r=routes.get(id),x=p.activation;
  r.capacity+=p.capacity;r.accuracy=Math.min(30,r.accuracy+p.accuracy);
  if(x){
   const a=r.activation??={names:[],facts:[],mana:0,maximum:0,cooldown:0,output:0};
   a.names.push(x.name);a.facts.push(x.fact);a.mana+=x.mana;a.maximum+=x.maximum;
   a.cooldown=Math.max(a.cooldown,x.cooldown);a.output+=activationBonus(s,p);
  }
 }
 if(![massKg,maximum,wear].every(v=>int(v,0)))return null;
 const integrity=maximum?{maximum,remaining:Math.max(0,maximum-(item?s.goods.wear?.[item]??0:0))}:null;
 for(const r of routes.values()){
  const a=r.activation;
  if(!int(r.capacity,0)||a&&(!int(a.mana)||!int(a.maximum)||!int(r.capacity+a.output,0)))return null;
  if(a){a.name=a.names.join(' + ');delete a.names;}
  r.capacity=adjusted(r.capacity,integrity);r.accuracy=adjusted(r.accuracy,integrity);
 }
 return {item,slot,massKg,routes:[...routes.values()],...(integrity?{integrity,durability:{wear}}:{})};
}
export function fusedEquipment(s,items,name,replay=false){
 if(typeof name!=='string'||!name.trim()||!Array.isArray(items))return null;
 if(!replay&&Object.values(s.runicSites??{}).some(x=>x.host&&items.includes(x.host.item)))return null;
 const p=combinedProfile(s,items);
 return p?{kind:p.slot,name,fusedFrom:[...items],...(p.massKg?{massKg:p.massKg}:{})}:null;
}
function profile(s,item){
 const g=s.goods?.items?.[item];
 return own(g,'fusedFrom')?combinedProfile(s,g.fusedFrom,item):singleProfile(s,item);
}
function deliveryProfile(p,channel,system){
 if(!p||p.integrity?.remaining===0)return null;
 const r=(p.routes??[p]).find(x=>x.channel===channel&&(x.system??null)===(system??null));
 return r&&p.routes?{...p,...r}:r;
}
function availableItem(s,a,item,seconds=0,impact=false){
 return s.goods.stocks[a]?.[item]>0||calledEquipment(s,a,item,seconds,impact);
}
function active(s,a,slot,seconds=0,impact=false){
 const item=s.goods?.equipment?.[a]?.[slot];
 return item&&availableItem(s,a,item,seconds,impact)?profile(s,item):null;
}
export function validateEquipment(s){
 const uses=s.goods?.activationUntil;
 if(uses!==undefined&&(!rec(uses)||Object.entries(uses).some(([item,v])=>{
  const p=profile(s,item);
  return !int(v)||!(p?.routes??[p]).some(r=>r?.activation&&v-s.time<=r.activation.cooldown);
 })))throw Error('invalid equipment activation');
 const wear=s.goods?.wear;
 if(wear!==undefined&&(!rec(wear)||Object.entries(wear).some(([item,v])=>!int(v)||!profile(s,item)?.integrity||v>profile(s,item).integrity.maximum)))throw Error('invalid equipment wear');
 const eq=s.goods?.equipment;if(eq===undefined)return;
 if(!rec(eq))throw Error('invalid equipment ledger');
 for(const [a,slots] of Object.entries(eq))if(!s.actors[a]?.living||!only(slots,['weapon','armor',...trainingSlots,...wearableSlots.map(k=>'wear-'+k)])||!Object.keys(slots).length||Object.entries(slots).some(([slot,item])=>typeof item!=='string'||profile(s,item)?.slot!==slot||!availableItem(s,a,item)))throw Error('invalid equipped item');
}
// Every committed action may transfer or consume stock, including non-goods
// native actions. Reconcile references after all such changes, without refunds.
export function reconcileEquipment(s){
 for(const [a,slots] of Object.entries(s.goods?.equipment??{})){
  for(const [slot,item] of Object.entries(slots))if(!availableItem(s,a,item))delete slots[slot];
  if(!Object.keys(slots).length)delete s.goods.equipment[a];
 }
}
// Fitting is an ordinary use of an existing realised portable object.
// A GM-authored design needs no catalogue entry or separate authored
// fitting target. The caller still uses the normal goods/physical planner.
export function contextualFitting(s,a,item,kind){
 if(!['equip','unequip'].includes(kind)||!s.actors[a]?.living?.health.hp)return null;
 const targetId=kind+'-'+item;
 if(targetId.length>80||own(s.targets,targetId))return null;
 const goods={kind,item,cost:0,seconds:5,dc:0,uses:1000};
 if(!validEquipmentTarget(s,goods)||prepareEquipment(s,a,goods).reason)return null;
 return {targetId,target:{location:s.actors[a].location,progress:0,portableItem:true,goods}};
}
export function validEquipmentTarget(s,p){
 const e=profile(s,p.item);return !!e?.slot&&!e.facility&&p.dc===0&&p.institution===undefined&&p.quantity===undefined&&p.vendor===undefined&&p.price===undefined&&p.recipe===undefined;
}
export function prepareEquipment(s,a,p){
 const e=profile(s,p.item),slots=s.goods.equipment?.[a]??{};
 if(!e?.slot||!(s.goods.stocks[a]?.[p.item]>0)||p.kind==='equip'&&e.integrity?.remaining===0)return {reason:'equipment-unavailable'};
 if(slots[e.slot]&&!s.goods.stocks[a]?.[slots[e.slot]])return {reason:'equipment-in-use'};
 if(p.kind==='equip'&&slots[e.slot]===p.item||p.kind==='unequip'&&slots[e.slot]!==p.item)return {reason:'equipment-state'};
 if(p.kind==='equip'&&trainingSlots.includes(e.slot)&&equippedLoad(s,a,e).total>BigInt(Math.floor(embodiedCapability(s,a).loadKg??50)))return {reason:'equipment-load'};
 return {equipment:{item:p.item,slot:e.slot,kind:p.kind}};
}
export {applyEquipment} from './equipment-slots.mjs';
export function heldPracticeWeapon(s,a,item){const p=active(s,a,'weapon');return p?.item===item&&p.integrity?.remaining!==0;}
export function wornItem(s,a,item){const slot=wearableSlot(s.goods?.items[item]);return !!slot&&active(s,a,slot)?.item===item&&ordinaryIntegrity(s,item)?.remaining!==0;}
export function wearableExposureProtection(s,a,exposure){
 const protection=[];let remaining=exposure;
 for(const slot of wearableSlots){const p=active(s,a,'wear-'+slot);if(!p||!remaining||p.integrity?.remaining===0)continue;
  const amount=Math.min(remaining,effectiveItemFunction(s,p.item,'weather-protection'));if(!amount)continue;
  remaining-=amount;protection.push({item:p.item,prevented:amount});
 }
 return {remaining,protection};
}
export function equipmentView(s,a){
 const eq=s.goods?.equipment?.[a];if(!eq)return {};
 const equipment={};
 for(const slot of Object.keys(eq)){
  const p=active(s,a,slot);if(!p)continue;
  const shown=equipment[slot]={item:p.item,...(p.integrity?{integrity:{...p.integrity}}:{})};
  if(trainingSlots.includes(slot))shown.massKg=p.massKg;
  else if(!slot.startsWith('wear-')){
   const routes=(p.routes??[p]).map(({channel,system,capacity,accuracy,activation})=>{
    const technique=visibleTechnique(s,a,p.item,activation);
    return {channel,capacity,accuracy,...(system?{system}:{}),...(technique?{technique}:{})};
   });
   Object.assign(shown,routes[0]);
   if(p.routes)shown.routes=routes;
  }
 }
 return {equipment};
}
export function weaponDelivery(s,a,t,offense,seconds=0,carrierForce=1){
 if(!t.combat.weapon)return null;
 const system=offense?.system,p=deliveryProfile(active(s,a,'weapon',seconds),t.combat.damageKind,system);
 if(!p)return {reason:'equipment-capability'};
 // A native weapon shapes the output of a real, already authorised native
 // action. It cannot supply native output where none exists.
 const base=offense?.potentialDamage??t.combat.damage,passive=system?Math.min(p.capacity,base):p.capacity;
 let activation=null;
 if(t.combat.weaponPower){
  const x=p.activation;
  if(!knownTechnique(s,a,x))return {reason:'equipment-technique'};
  if(activationUntil(s,p.item)>s.time)return {reason:'equipment-cooldown'};
  const effective=activationBonus(s,p);
  const extra=system?Math.min(base-passive,effective):effective;
  if(!extra)return {reason:'equipment-technique'};if(s.time>Number.MAX_SAFE_INTEGER-seconds-x.cooldown)return {reason:'overflow'};
  activation={name:x.name,mana:x.mana,bonus:extra,cooldown:x.cooldown};
 }
 const bonus=passive+(activation?.bonus??0);
 // A close kinetic weapon is a material carrier, not an independent
 // supernatural body. Only its actually realised capacity and remaining
 // integrity can transmit attained strength. Never multiply paid native
 // energy, a powered edge, or the passive material bonus by bodily force.
 const force=s.embodiedAscension===true&&p.channel==='kinetic'&&carrierForce>1?Math.max(1,Math.min(carrierForce,p.capacity+1,p.integrity?Math.floor(p.integrity.remaining/p.durability.wear):1)):1;
 const contactBase=offense?Math.max(0,base-offense.bonus):base;
 const output=BigInt(base)+BigInt(bonus)+BigInt(contactBase)*BigInt(force-1);
 if(output>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 const wear=p.integrity?Math.min(p.integrity.remaining,p.durability.wear*force):0;
 const closeWeapon=p.channel==='kinetic'&&(t.combat.reach??2)<=2&&(!system||system==='martial'&&!['projection','intent','manifestation'].includes(t.martialUse?.application));
 const inherentPrecision=closeWeapon?martialWeaponPrecision(s,a,p.integrity):0;
 return {item:p.item,bonus,precision:p.accuracy+inherentPrecision,damage:Number(output),...(force>1?{bodilyForce:force}:{}),...(activation?{activation}:{}),...(p.integrity?{wear}:{})};
}
export function armorDelivery(s,a,channel,damage){
 const p=deliveryProfile(active(s,a,'armor',0,true),channel);
 if(!damage||!p?.capacity)return null;
 return {item:p.item,absorbed:Math.min(damage,p.capacity),...(p.integrity?{wear:Math.min(p.integrity.remaining,p.durability.wear)}:{})};
}

export function equipmentCondition(s,item){const p=profile(s,item);return p?.integrity?{...p.integrity}:null;}
// Wear follows the unique object across owners, not the actor or equipped slot.
export function spendOrdinaryUse(s,item){
 const c=ordinaryIntegrity(s,item);return c?.remaining?spendEquipmentWear(s,{item,wear:s.goods.items[item].functionalProperties?.['durability-wear']??1}):null;
}
export function spendEquipmentWear(s,p){
 if(!p?.wear)return null;
 const before=profile(s,p.item).integrity,delta=Math.min(before.remaining,p.wear),remaining=before.remaining-delta;
 if(delta)(s.goods.wear??={})[p.item]=before.maximum-remaining;
 return {item:p.item,wear:delta,remaining,maximum:before.maximum,broken:remaining===0};
}
export function validRepair(s,p){
 const r=p.repair,d=s.economy?.professions?.[r?.profession],e=profile(s,p.item);
 return !!e?.integrity&&p.dc>0&&(!p.institution||e.facility&&own(s.organisations,p.institution.id))&&p.vendor===undefined&&p.quantity===undefined&&p.price===undefined&&p.recipe===undefined&&only(r,['profession','skill','minimumMastery','challenge','material','quantity','restore','tool'])&&!!d&&d.skills.includes(r.skill)&&int(r.minimumMastery,10,100)&&int(r.challenge,10,100)&&int(r.quantity)&&int(r.restore)&&r.material!==p.item&&s.goods.items[r.material]?.kind==='material'&&!!s.goods.items[r.material].material&&(r.tool===undefined||s.goods.items[r.tool]?.kind==='tool');
}
export function prepareRepair(s,a,p,stockOwner=p.institution?.id??a){
 const e=profile(s,p.item),r=p.repair,actor=s.actors[a],c=actor.career?.[r.profession],m=s.goods.stocks[stockOwner],mastery=c?.mastery?.[r.skill]??10;
 if(e.facility?(actor.location!==e.facility.location||facilityOwner(s.goods.items[p.item])!==(p.institution?.id??a)):!(m[p.item]>0))return {reason:'equipment-unavailable'};
 if(e.integrity.remaining===e.integrity.maximum)return {reason:'repair-unneeded'};
 if(!(m[r.material]>=r.quantity)||r.tool&&(!(m[r.tool]>0)||ordinaryIntegrity(s,r.tool)?.remaining===0))return {reason:'materials-or-tools'};
 if(!c?.skills.includes(r.skill)||mastery<r.minimumMastery)return {reason:'professional-capability'};
 return {repair:{...r,item:p.item,adjustment:Math.floor((mastery-r.challenge)/10),restore:Math.min(r.restore,e.integrity.maximum-e.integrity.remaining)},success:{[r.material]:-r.quantity},failure:{[r.material]:-r.quantity}};
}
export function restoreEquipment(s,p){
 const before=profile(s,p.item).integrity,remaining=Math.min(before.maximum,before.remaining+p.restore),wear=before.maximum-remaining;
 if(wear)s.goods.wear[p.item]=wear;else delete s.goods.wear[p.item];
 return {item:p.item,restored:remaining-before.remaining,remaining,maximum:before.maximum};
}

export function spendEquipmentActivation(s,p){
 if(!p?.activation)return null;const x=p.activation,until=s.time+x.cooldown;
 (s.goods.activationUntil??={})[p.item]=until;
 return {name:x.name,mana:x.mana,bonus:x.bonus,until};
}
function activationUntil(s,item){
 const timers=s.goods.activationUntil;
 let until=timers?.[item]??0;
 for(const key of s.goods.items[item].fusedFrom??[])until=Math.max(until,timers?.[key]??0);
 return until;
}
function knownTechnique(s,a,x){
 return !!x&&(x.facts??[x.fact]).every(fact=>s.actors[a].knowledge.includes(fact));
}
function visibleTechnique(s,a,item,x){
 if(!knownTechnique(s,a,x))return null;
 return {name:x.name,mana:x.mana,maximum:x.maximum,remainingCooldown:Math.max(0,activationUntil(s,item)-s.time)};
}
export function equipmentTechnique(s,a,item){
 const p=profile(s,item);
 return visibleTechnique(s,a,item,(p?.routes?.[0]??p)?.activation);
}
