// Shared equipment-slot mutation. Callers own action validation.
export function applyEquipment(s,a,p){
 const eq=s.goods.equipment??={},slots=eq[a]??={};
 if(p.kind==='equip')slots[p.slot]=p.item;else delete slots[p.slot];
 if(!Object.keys(slots).length)delete eq[a];
 return {...p};
}
