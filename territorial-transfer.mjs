// A change of sovereign does not sell a district, its inhabitants, offices,
// or past receipts. Consent and transmission belong to the settlement owner.
import {publicWalk} from './diplomatic-routes.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {currentFront,opposingSides} from './military-territory.mjs';
import {recordOccupation} from './military-settlement.mjs';
import {estateLedger,validateEstates} from './estate-charters.mjs';
import {offerView} from './estate-terms.mjs';
import {serviceOpen} from './estate-service.mjs';
import {reliefView} from './estate-relief.mjs';
import {guardedSite,territorialConditions} from './territorial-conditions.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const intact=(s,loc)=>!annihilatedLocation(s,loc)&&terrainCondition(s,regionAt(s,loc))>0&&!guardedSite(s,loc);
function adjacent(s,p,to){
 for(const t of targetValues(s)){
  if(!publicWalk(s,t))continue;
  const a=t.location,b=t.travel.to,other=p.locations.includes(a)?b:p.locations.includes(b)?a:null;
  if(!other||!intact(s,other))continue;
  const x=jurisdictionAt(s,other);
  if(!x||x.occupied||x.sovereign!==to)continue;
  const world=k=>s.worldScopes?.[regionAt(s,k)]?.parent;
  if(!world(a)||!world(b)||world(a)===world(b))return true;
 }
 return false;
}
function unsettled(s,p){
 for(const [k,w] of Object.entries(s.conquest?.wars??{})){
  const live=w.declared===undefined?w.cancelled===undefined&&s.time<w.expires:s.militaryCampaigns[k].status==='active';
  if(live&&[w.home,w.target].some(x=>p.locations.includes(s.civilianSettlements[x].location)))return true;
 }
 return false;
}
function charter(s,province,p,from,to){
 const grants=s.estateCharters?.grants;
 if(Object.values(grants??{}).some(g=>g.liege===province))return;
 if(!own(grants,province))return {};
 const l=estateLedger(s,province),priorLiege=s.diplomacy.capitals[from],nextLiege=s.diplomacy.capitals[to];
 if(!l?.active||l.grant.liege!==priorLiege||l.house!==p.administration||l.due||l.overdue||
    reliefView(s,l)||offerView(s,l)||serviceOpen(s,l))return;
 // The same family may hold other estates. Check the projected chain for
 // circular obligations before changing the office collecting future dues.
 const g=s.politicalGeography;
 try{
  validateEstates({...s,politicalGeography:{...g,provinces:{...g.provinces,[province]:{...p,sovereign:to}}},
   estateCharters:{...s.estateCharters,grants:{...grants,[province]:{...l.grant,liege:nextLiege}}}});
 }catch{return;}
 return {priorLiege,nextLiege};
}
export function transferArea(s,province,from,to,observer){
 const g=s.politicalGeography,p=g?.provinces?.[province],capitals=s.diplomacy?.capitals;
 const court=s.courtGovernment?.seats?.[province];
 if(!p||!court||from===to||p.sovereign!==from||!p.administration||[from,to].includes(p.administration)||
    !own(capitals,from)||!own(capitals,to)||Object.values(capitals).includes(province)||
    Object.values(court.docket??{}).some(d=>!own(d,'closed')&&s.time<d.expires))return;
 const districts=Object.keys(s.civilianSettlements??{}).filter(k=>p.locations.includes(s.civilianSettlements[k].location));
 if(!districts.some(k=>s.civilianSettlements[k].location===p.seat&&s.civilianSettlements[k].resident>0)||
    districts.some(k=>s.civilianSettlements[k].founder!==p.administration)||unsettled(s,p))return;
 for(const loc of p.locations){
  if(!intact(s,loc)||observer&&territorialConditions(s,loc,observer).unstable)return;
  const front=currentFront(s,loc)?.[1];
  if(front&&(s.militaryCampaigns[front.campaign]?.status!=='ended'||
     ![from,to,p.administration].includes(front.owner)))return;
 }
 if(!adjacent(s,p,to))return;
 const terms=charter(s,province,p,from,to);
 if(!terms)return;
 return {province,from,to,administration:p.administration,seat:p.seat,districts,...terms};
}
function retireInspections(g,province){
 let retired=0;
 for(const [dest,rows] of Object.entries(g.orders)){
  for(const source of Object.keys(rows)){
   if(dest===province||source===province&&g.provinces[dest].sovereign===g.provinces[source].sovereign){
    delete rows[source];retired++;
   }
  }
  if(!Object.keys(rows).length)delete g.orders[dest];
 }
 return retired;
}
export function applyTransfer(s,province,from,to){
 const area=transferArea(s,province,from,to);
 if(!area)throw Error('territorial transfer unavailable');
 const g=s.politicalGeography,p=g.provinces[province],handovers=[];
 for(const loc of p.locations){
  const current=currentFront(s,loc);
  if(!current)continue;
  const [id,f]=current;
  handovers.push(id);
  // Record a change between original opposing parties in their existing
  // chronology. A later third sovereign cannot be inserted into that war.
  if(f===s.militaryFronts[id]&&f.owner!==to&&(f.occupations?.at(-1)?.revision??0)<s.revision&&
     opposingSides(s.militaryCampaigns[f.campaign],f.owner,to))
   recordOccupation(s,f,to);
 }
 p.sovereign=to;
 if(area.nextLiege)s.estateCharters.grants[province].liege=area.nextLiege;
 return {...area,handovers,retiredOrders:retireInspections(g,province)};
}
