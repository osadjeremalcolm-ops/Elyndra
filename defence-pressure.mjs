// A district watch can put out fires and help residents reach shelter.
// Its strength is drawn from the same formation that fights and eats.
import {dailyNeed} from './military-logistics.mjs';
import {atHome} from './territorial-defence.mjs';
import {ownerAt} from './military-territory.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';

export function defenceCover(s,key){
 const registry=s.territorialDefence;
 if(registry?.version!==1)return 0;
 const d=registry.districts[key],w=d?.watch,c=s.civilianSettlements?.[key];
 if(!w||!(w.posted<=s.time&&s.time<w.until)||!c?.resident||!c.infrastructure||!d.unit)return 0;
 const u=s.militaryUnits?.[d.unit],loc=c.location;
 if(!atHome(s,{unit:u,c})||u.sourceSettlement!==key||u.org!==c.founder||u.home!==loc||
    (ownerAt(s,loc)??c.founder)!==u.org||annihilatedLocation(s,loc)||terrainCondition(s,regionAt(s,loc))===0||
    u.active<5||u.training<25||u.morale<50)return 0;
 // Each extra five-person detail requires another three drills and a
 // matching rise in morale. Keep one day of food including the wounded.
 return Math.max(0,Math.min(3,Math.floor(u.active/5),
  1+Math.floor((u.training-25)/15),1+Math.floor((u.morale-50)/15),
  u.supplies-dailyNeed(u)));
}

// Called only for military front incidents. Ordinary skirmish, siege and
// field battle pressure is 1–2. A blow destroying over a tenth of a whole
// district exceeds the watch's remit. Never spend for unavoidable losses.
export function defendCivilians(s,key,pressure){
 if(!Number.isSafeInteger(pressure)||pressure<1||pressure>10)return;
 const effort=Math.min(defenceCover(s,key),Math.ceil(pressure/2));
 if(!effort)return;
 const limit=s.civilianSettlements[key].infrastructure;
 const prevented=Math.min(limit,pressure)-Math.min(limit,pressure-effort);
 if(!prevented)return;
 const u=s.militaryUnits[s.territorialDefence.districts[key].unit];
 u.supplies-=effort;u.revision=s.revision;
 return {prevented,suppliesSpent:effort};
}
