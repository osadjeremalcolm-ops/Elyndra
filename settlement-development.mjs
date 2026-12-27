import {districtBuildings,housingCapacity} from './architecture-district.mjs';
// One development record per anonymous civilian cohort. A city district
// does not enumerate the population of its city, and the party at an inn
// never changes the census. Rank and service are derived from today's site.
import {publicBorderRoad,jurisdictionAt} from './political-geography.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
import {guardedSite,marketInterrupted} from './territorial-conditions.mjs';
import {targetValues} from './validation-targets.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const maxPop=1000000;
export const housing=(base,works)=>Math.min(maxPop,base+Math.max(2,Math.ceil(base/10))+works*Math.max(10,Math.ceil(base/4)));
const projects=['housing','irrigation','granary','market'];
const fields=['prosperity','capacity','initial','growth','hunger','born','uprooted','improvements','project','lastProject'];
const living=c=>c.resident+c.displaced+c.allocated;
export function installDevelopment(s,inputs){
 const enabling=own(inputs,'settlementDevelopment');
 if(enabling){
  const x=inputs.settlementDevelopment;
  if(!only(x,['version'])||x.version!==1||own(s,'settlementDevelopment')||s.politicalGeography?.version!==1)
   throw Error('invalid settlement development');
  s.settlementDevelopment={version:1};
 }
 if(!s.settlementDevelopment)return;
 const keys=Object.keys(enabling?s.civilianSettlements??{}:inputs.civilianSettlements??{});
 for(const k of keys){
  const c=s.civilianSettlements[k];
  if(!c||own(c,'development'))throw Error('duplicate settlement development');
  const initial=Math.max(1,living(c));
  c.development={initial,capacity:housing(initial,0),prosperity:50,growth:0,hunger:0,born:0,uprooted:0,
   improvements:{housing:0,irrigation:0,granary:0,market:0}};
 }
 return enabling?{communities:keys.length}:undefined;
}
export function validateDevelopment(s){
 const enabled=own(s,'settlementDevelopment'),x=s.settlementDevelopment;
 if(enabled&&(!only(x,['version'])||x.version!==1||s.politicalGeography?.version!==1))throw Error('invalid settlement development');
 for(const c of Object.values(s.civilianSettlements??{})){
  const d=c.development;
  if(!enabled&&!own(c,'development'))continue;
  if(!enabled||!only(d,fields)||!integer(d.initial,1,maxPop)||!integer(d.prosperity,0,100)||
   !integer(d.growth,0,179)||!integer(d.hunger,0,29)||!integer(d.born,0,Number.MAX_SAFE_INTEGER)||
   !integer(d.uprooted,0,Number.MAX_SAFE_INTEGER)||!only(d.improvements,projects)||
   projects.some(k=>!integer(d.improvements[k],0,k==='market'?1:8))||
   d.capacity!==housing(d.initial,d.improvements.housing))throw Error('invalid settlement progress');
 }
}
export function communityAt(s,location){
 if(!s.settlementDevelopment||!location)return;
 for(const k in s.civilianSettlements)if(s.civilianSettlements[k].location===location)return k;
}
export function housingAvailable(c,count,s){
 return !c.development||living(c)+count<=housingCapacity(s,c);
}
// Only observed public service is described. An inhabited site keeps its
// recorded name and charter even when its exchange is interrupted.
function connections(s,location){
 const links=new Set();
 for(const t of targetValues(s)){
  if(t.location!==location||!publicBorderRoad(s,t))continue;
  const destination=t.travel.to;
  if(!annihilatedLocation(s,destination)&&terrainCondition(s,regionAt(s,destination))>0&&!guardedSite(s,destination))links.add(destination);
 }
 return links.size;
}
function trade(s,location,observer){
 // Count supplied public outlets. A vendor's own shop notice may
 // qualify a stall for its reader without giving that fact to a visitor.
 const known=s.actors?.[observer]?.knowledge;
 const vendors=new Set();
 for(const key in s.economy?.circulation?.retail){
  const t=s.targets[key],g=t?.goods;
  if(t?.location!==location||!g||t.secret||t.opportunity||g.kind!=='buy'||g.requiresKnowledge?.some(f=>!known?.includes(f)||s.world.facts[f]?.entityId!==g.vendor))continue;
  if((s.goods.stocks[g.vendor]?.[g.item]??0)>=g.quantity)vendors.add(g.vendor);
 }
 return vendors.size;
}
export function marketSite(s,location,officerId){
 return !annihilatedLocation(s,location)&&terrainCondition(s,regionAt(s,location))>0&&
  !marketInterrupted(s,location)&&trade(s,location,officerId)>0&&connections(s,location)>0;
}
function districtService(s,c,roads,buildings){
 const d=c.development;
 const disrupted=c.stability<40||d.prosperity<30||d.hunger>0||c.infrastructure<50||
  terrainCondition(s,regionAt(s,c.location))<50||jurisdictionAt(s,c.location)?.occupied;
 if(c.resident===0)return {scale:c.displaced?'refuge':'vacant',relief:0};
 if(disrupted)return {scale:'distressed',relief:0};
 if(c.resident<50)return {scale:'hamlet',relief:0};
 // A covered market provides space for merchants. It cannot stock
 // a stall, disclose a private vendor or supply its own customers.
 const market=d.improvements.market||buildings?.markets&&trade(s,c.location)>0;
 const access=market&&roads>0&&d.prosperity>=65&&c.stability>=60&&!marketInterrupted(s,c.location);
 if(!access||c.resident<100)return {scale:'village',relief:0};
 // Population is necessary but insufficient for an urban centre. Physical
 // investment, multiple roads and sustained good conditions all matter.
 const city=c.resident>=2000&&roads>=2&&d.prosperity>=85&&c.infrastructure>=80&&
  d.improvements.housing+d.improvements.granary+d.improvements.irrigation+(buildings?.improvements??0)>=2;
 return city?{scale:'city',relief:15}:{scale:'market town',relief:10};
}
// A functioning square eases only the portion of the stock quote above
// its ordinary level. The shop must still hold the goods and pay the bid.
export function scarcityRelief(s,location){
 const k=communityAt(s,location),c=k&&s.civilianSettlements[k];
 if(!c?.development||c.development.prosperity<65||annihilatedLocation(s,location))return 0;
 const buildings=districtBuildings(s,c);
 if(!c.development.improvements.market&&!buildings?.markets)return 0;
 return districtService(s,c,connections(s,location),buildings).relief;
}
const places=new Set(['town','city','hamlet','village','settlement']);
export function settlementProfile(s,location,observer){
 if(!s.settlementDevelopment||!location||annihilatedLocation(s,location))return;
 const k=communityAt(s,location),site=s.world?.entities?.[location];
 if(!k&&!places.has(site?.kind))return;
 const roads=terrainCondition(s,regionAt(s,location))>0?connections(s,location):0;
 const outlets=trade(s,location,observer);
 const v={kind:site?.kind??'settlement',roads,outlets};
 if(!k)return v;
 const c=s.civilianSettlements[k],d=c.development,architecture=districtBuildings(s,c);
 const {scale,relief}=districtService(s,c,roads,architecture),capacity=housingCapacity(s,c,architecture);
 const condition=!c.resident?(c.displaced?'displaced':'vacant'):scale==='distressed'?'in decline':
  d.prosperity>=75?'flourishing':d.prosperity>=55?'improving':d.prosperity<45?'under strain':'steady';
 // Distinguish an established city or town from the scale of a single
 // district within it. An urban relief office cannot demote a capital.
 const service=['city','town'].includes(v.kind)&&['hamlet','village'].includes(scale)?'local district':scale;
 return {...v,district:c.name,service,condition,resident:c.resident,displaced:c.displaced,
  capacity,room:Math.max(0,capacity-living(c)),improvements:{...d.improvements},relief,...(architecture?{architecture}:{})};
}
