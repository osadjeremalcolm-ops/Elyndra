import {legacyFrontierProperties} from './legacy-item-content.mjs';
// Material-derived functions recognised by cultivation. Reusable apparatus
// and equipment characteristics cannot be introduced as dose properties.
const nativeSystem='(?:martial|soul|arcane|runic|dimensional|transmutation|covenant|mysticism|godhood)';
const doseProperty=new RegExp('^(?:(?:cultivation|native-(?:recovery|stabilization|protection|reconstruction|structure|heritage|insight-.+))-'+nativeSystem+'|training-'+nativeSystem+'-.+)$');
export const isAidProperty=p=>doseProperty.test(p);

// Resolve the same property, divisor and optional limit for use and appraisal.
export function ratedOutput(properties,spec){
 if(!spec)return 0;
 return Math.min(spec.maximum??Infinity,Math.floor((properties[spec.property]??0)/spec.divisor));
}

// Realised item properties: crafted quality and material condition remain
// authoritative. Ordinary manufactured goods can declare capabilities too.
// Exact legacy catalogue identity, not arbitrary name parsing. Explicit
// authored properties always take precedence; existing saves need no rewrite.
const legacyCatalogue={
 'highmere-grain':['Highmere grain','food',{'mass-kg':1}],
 'windholm-spiced-beef-broth':['Spiced beef broth (bowl)','food',{'mass-kg':1,'food-stamina':4,'consume-seconds':120}],
 'oxbell-wristweights':['Pair of cloth wrist weights (1 kg each)','tool',{'mass-kg':2,'training-load-kg':2}],
 'oxbell-handweights':['Pair of iron handweights (2 kg each)','tool',{'mass-kg':4,'training-load-kg':4}],
 'trail-rations':['Trail rations','food',{'mass-kg':1,'food-stamina':6,'consume-seconds':120}],
 'drinking-water':['Sealed drinking water','food',{'mass-kg':1,'food-stamina':2,'consume-seconds':30}],
 'field-shelter':['Field shelter roll','tool',{'mass-kg':4}],
 'iron-training-weights':['Iron training weights','tool',{'mass-kg':20,'training-load-hands':20}],
 'smith-tool-set':['Smith tool set','tool',{'mass-kg':6,forging:80}],
 'surveyors-field-kit':['Surveyor field kit','tool',{'mass-kg':3,surveying:80}],
 'fine-steel-sword':['Fine steel sword','weapon',{'mass-kg':2,'weapon-kinetic':12,'weapon-precision':3}],
 'hunt-smith-tools':['Portable smithing tools','tool',{'mass-kg':4,forging:50}],
 'hunt-alchemy-tools':['Alchemical preparation tools','tool',{'mass-kg':3,preparation:50}],
 'glassreach-quarry-pick':['Glassreach quarry pick','tool',{'mass-kg':3,quarrying:60}],
 'genesis-nutrient-fruit':['Cultivated nutrient fruit','food',{'mass-kg':1,'food-stamina':8,'consume-seconds':60}]
};
export function functionalProperties(item,id){
 const x=Object.hasOwn(legacyCatalogue,id)?legacyCatalogue[id]:null;
 return item?.creationRecord?.properties??item?.functionalProperties??item?.material?.properties??(x&&item?.name===x[0]&&item.kind===x[1]?x[2]:legacyFrontierProperties(item,id)??{});
}
export function itemFunctionValue(item,property,id){
 const props=functionalProperties(item,id),raw=Object.hasOwn(props,property)?props[property]:0;
 return item?.material&&!item.creationRecord&&!item.functionalProperties?Number(BigInt(raw)*BigInt(item.material.purity)*BigInt(item.material.condition)/10000n):raw;
}
// Ordinary durable goods are individual specimens, not interchangeable stacks.
export function ordinaryIntegrity(s,key){
 const item=s.goods?.items?.[key],x=item?.creationRecord;
 const machine=item?.kind==='tool'&&x&&s.goods.recipes?.[x.design]?.creation?.mechanism;
 const maximum=machine?x.properties['service-life']:item?.functionalProperties?.['durability-max'];
 return maximum?{maximum,remaining:Math.max(0,maximum-(s.goods.wear?.[key]??0))}:null;
}
export function effectiveItemFunction(s,key,property){
 const raw=itemFunctionValue(s.goods?.items?.[key],property,key),c=ordinaryIntegrity(s,key);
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
 if(Object.hasOwn(p??{},'inscription-capacity')||Object.hasOwn(p??{},'inscription-layers')){
  if(!['tool','weapon','armor','armour','clothing','accessory'].includes(item.kind)||!Number.isSafeInteger(p['durability-max'])||p['durability-max']<1||!Number.isSafeInteger(p['inscription-capacity'])||p['inscription-capacity']<1||!Number.isSafeInteger(p['inscription-layers'])||p['inscription-layers']<1||p['inscription-layers']>8)throw Error('invalid ordinary inscription architecture');
 }
 if(Object.hasOwn(p??{},'storage-carried-content-percent')&&(!['tool','container','storage','accessory'].includes(item.kind)||!Number.isSafeInteger(p['storage-carried-content-percent'])||p['storage-carried-content-percent']<0||p['storage-carried-content-percent']>100||!(p['storage-unit-capacity']>0||p['storage-mass-capacity-kg']>0)))throw Error('invalid storage carried fraction');
 if(p&&('durability-max' in Object(p)||'durability-wear' in Object(p))&&(!['tool','weapon','armor','armour','clothing','accessory','storage','container'].includes(item.kind)||!Number.isSafeInteger(p['durability-max'])||p['durability-max']<1||!Number.isSafeInteger(p['durability-wear'])||p['durability-wear']<1||p['durability-wear']>p['durability-max']))throw Error('invalid ordinary durability');
 if(Object.keys(p??{}).some(k=>k.startsWith('wear-slot-'))&&!wearableSlot(item))throw Error('invalid wearable slot');
 if(item.creationRecord||item.material||!p||typeof p!=='object'||Array.isArray(p)||!Object.keys(p).length||Object.entries(p).some(([k,v])=>! /^[a-zA-Z0-9_-]{1,80}$/.test(k)||['__proto__','constructor','prototype'].includes(k)||!Number.isSafeInteger(v)||v<0))throw Error('invalid functional item properties');
}
