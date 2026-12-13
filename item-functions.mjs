// Realised item properties: crafted quality and material condition remain
// authoritative. Ordinary manufactured goods can declare capabilities too.
export function functionalProperties(item){return item?.creationRecord?.properties??item?.functionalProperties??item?.material?.properties??{};}
export function itemFunctionValue(item,property){
 const props=functionalProperties(item),raw=Object.hasOwn(props,property)?props[property]:0;
 return item?.material&&!item.creationRecord&&!item.functionalProperties?Number(BigInt(raw)*BigInt(item.material.purity)*BigInt(item.material.condition)/10000n):raw;
}
// Ordinary durable goods are individual specimens, not interchangeable stacks.
export function ordinaryIntegrity(s,key){
 const item=s.goods?.items[key],maximum=item?.functionalProperties?.['durability-max'];
 return maximum?{maximum,remaining:Math.max(0,maximum-(s.goods.wear?.[key]??0))}:null;
}
export function effectiveItemFunction(s,key,property){
 const raw=itemFunctionValue(s.goods.items[key],property),c=ordinaryIntegrity(s,key);
 return c?Number(BigInt(raw)*BigInt(c.remaining)/BigInt(c.maximum)):raw;
}
export const wearableSlots=['head','neck','body','cloak','hands','feet','waist','ring'];
export function wearableSlot(item){
 if(!['clothing','accessory'].includes(item?.kind)||item.creationRecord?.facility)return null;
 const matches=wearableSlots.filter(slot=>itemFunctionValue(item,'wear-slot-'+slot)>0);
 return matches.length===1?'wear-'+matches[0]:null;
}
export function validateFunctionalProperties(item){
 const p=item.functionalProperties;if(p===undefined)return;
 if(p&&('durability-max' in Object(p)||'durability-wear' in Object(p))&&(!['tool','weapon','armor','armour','clothing','accessory','storage','container'].includes(item.kind)||!Number.isSafeInteger(p['durability-max'])||p['durability-max']<1||!Number.isSafeInteger(p['durability-wear'])||p['durability-wear']<1||p['durability-wear']>p['durability-max']))throw Error('invalid ordinary durability');
 if(Object.keys(p??{}).some(k=>k.startsWith('wear-slot-'))&&!wearableSlot(item))throw Error('invalid wearable slot');
 if(item.creationRecord||item.material||!p||typeof p!=='object'||Array.isArray(p)||!Object.keys(p).length||Object.entries(p).some(([k,v])=>! /^[a-zA-Z0-9_-]{1,80}$/.test(k)||['__proto__','constructor','prototype'].includes(k)||!Number.isSafeInteger(v)||v<0))throw Error('invalid functional item properties');
}
