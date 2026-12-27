// Built housing supplements the civic project's permanent census limit.
// The civilian roll never owns the structure or a second copy of its wear.
import {facilityOwner} from './facility-title.mjs';
import {facilitiesAt,effectiveFacilityProperty} from './material-creation.mjs';
import {equipmentCondition} from './crafted-equipment.mjs';
import {annihilatedLocation} from './world-scope.mjs';

export function districtBuildings(s,c){
 if(!s?.architecture||!c.development||annihilatedLocation(s,c.location))return null;
 let places=0,markets=0,improvements=0;
 for(const [key,item] of facilitiesAt(s,c.location)){
  const facility=s.goods.recipes[item.creationRecord.design]?.creation?.facility,plan=facility?.architecture;
  if(!plan?.district||facility.access!=='public'||s.civilianSettlements?.[plan.district]?.location!==c.location||
     !Number.isSafeInteger(plan.units)||plan.units<1||plan.units>1000)continue;
  const condition=equipmentCondition(s,key);
  if(!condition?.remaining)continue;
  // One intact ten-square-metre module supports one resident. Only a
  // substantial building qualifies once towards city-scale services.
  const units=Number(BigInt(plan.units)*BigInt(condition.remaining)/BigInt(condition.maximum));
  if(plan.service==='housing')places+=units;
  if(plan.service==='market'&&units>=5)markets++;
  if((plan.service==='housing'||plan.service==='works')&&units>=4)improvements++;
 }
 return places||markets||improvements?{places,markets,improvements}:null;
}
export function housingCapacity(s,c,buildings=districtBuildings(s,c)){
 return Math.min(1000000,c.development.capacity+(buildings?.places??0));
}

// Only the strongest sound defensive work held by the defending side
// contributes to a formation contest. It never supplies a garrison.
export function rampartCover(s,front){
 if(!s.architecture)return 0;
 let cover=0;
 for(const [item,v] of facilitiesAt(s,front.location)){
  const c=v.creationRecord,d=s.goods.recipes[c.design].creation.facility,x=d.architecture;
  if(x?.service!=='rampart'||facilityOwner(v)!==front.owner)continue;
  const strength=effectiveFacilityProperty(s,item,d.durability.property);
  cover=Math.max(cover,Math.min(3,Math.floor(x.units/4),Math.floor(strength/20)));
 }
 return cover;
}
