// Realised item properties: crafted quality and material condition remain
// authoritative. Ordinary manufactured goods can declare capabilities too.
export function functionalProperties(item){return item?.creationRecord?.properties??item?.functionalProperties??item?.material?.properties??{};}
export function itemFunctionValue(item,property){
 const props=functionalProperties(item),raw=Object.hasOwn(props,property)?props[property]:0;
 return item?.material&&!item.creationRecord&&!item.functionalProperties?Number(BigInt(raw)*BigInt(item.material.purity)*BigInt(item.material.condition)/10000n):raw;
}
export function validateFunctionalProperties(item){
 const p=item.functionalProperties;if(p===undefined)return;
 if(item.creationRecord||item.material||!p||typeof p!=='object'||Array.isArray(p)||!Object.keys(p).length||Object.entries(p).some(([k,v])=>! /^[a-zA-Z0-9_-]{1,80}$/.test(k)||['__proto__','constructor','prototype'].includes(k)||!Number.isSafeInteger(v)||v<0))throw Error('invalid functional item properties');
}
