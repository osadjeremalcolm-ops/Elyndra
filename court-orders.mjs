import {maximumProfessionalWage} from './economic-funding.mjs';
// A court ruling authorises one existing administrative act. Resolve the
// actual terms again on signature, including control, funds and cooldowns.
import {isDeepStrictEqual} from 'node:util';
import {jurisdictionAt,publicBorderRoad} from './political-geography.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {authority,politicalEconomy} from './political-economy.mjs';
import {localDesk,present} from './family-support.mjs';
import {dutyPercent,prepareFiscal,applyFiscal} from './fiscal-policy.mjs';
import {worksChoices,prepareWorks,applyWorks} from './public-works.mjs';
import {prepareBorder,applyBorder,inspectionSeconds} from './border-policy.mjs';
import {prepareCivilian,applyCivilian} from './civilian-economy.mjs';
import {prepareInfluence,applyInfluence} from './civic-influence.mjs';
import {targetValues} from './validation-targets.mjs';
import {estateFunds} from './estate-charters.mjs';

export const orderByKind=Object.freeze({
 'open-relief':'relief','set-stall-duty':'duty','open-works':'works','restore-passage':'passage',
 'sponsor-district':'grant','fund-settlement':'grant'
});
export const orderSubjects=Object.freeze([...new Set(Object.values(orderByKind))]);
const titles={relief:'Open household relief',duty:'Reduce the local stall duty',
 works:'Open paid clean-up shifts',passage:'End a border inspection',grant:'Fund the district in distress'};
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const usable=(s,location)=>!annihilatedLocation(s,location)&&terrainCondition(s,regionAt(s,location))>0;
const week=7*86400;

// Only an inspection actually delaying a public arrival here is eligible.
// Ties are resolved by province key. Never publish private routes.
function inspection(s,province,location){
 const g=s.politicalGeography,orders=g.orders[province];
 if(!orders)return;
 for(const from of Object.keys(orders).sort((a,b)=>orders[a].issued-orders[b].issued||a.localeCompare(b))){
  if(orders[from].issued+3*86400<=s.time+300)continue;
  const origin=g.provinces[from];
  if(origin&&targetValues(s).some(t=>t.travel?.to===location&&origin.locations.includes(t.location)&&
     publicBorderRoad(s,t)&&inspectionSeconds(s,t.location,location)>0))return from;
 }
}
// The filing identifies one specific order. If it expires during review,
// the ruling cannot be silently redirected to a different frontier.
export function contestedInspection(s,k,location){
 const from=inspection(s,k,location);
 if(from)return {from,issued:s.politicalGeography.orders[k][from].issued};
}
function grounds(s,province,location,subject){
 if(!orderSubjects.includes(subject)||!own(s.courtGovernment?.seats,province))return;
 const j=jurisdictionAt(s,location);
 if(!j||j.province!==province||j.occupied||!usable(s,location)||
    location!==j.seat&&(jurisdictionAt(s,j.seat)?.occupied||!usable(s,j.seat)))return;
 const org=j.administration;
 if(subject==='passage'){
  if(org!==j.sovereign)return;
  const from=inspection(s,province,location);
  if(from)return {j,org,from,urgent:true};
  return;
 }
 const district=j.district,c=s.civilianSettlements?.[district],book=politicalEconomy(s)?.districts[district];
 if(!book||!c?.fiscal||!c.resident&&!c.displaced)return;
 const urgent=!!(c.displaced||c.shortageDays||c.stability<50||c.governance?.grievances>=40);
 const owns=authority(s,district)===org;
 if(subject==='grant'){
  // Only the seat's own subordinate treasury can receive a remote
  // budget allocation. Independent authorities retain control of theirs.
  if(!urgent||location!==j.seat&&(!owns||!targetValues(s).some(t=>t.location===j.seat&&
      t.travel?.to===location&&publicBorderRoad(s,t))))return;
 }else{
  if(!owns||location!==j.seat||!c.resident)return;
  if(subject==='duty'&&(!dutyPercent(s,district)||s.time-book.fiscal.changed<week))return;
  if(subject==='relief'&&(!urgent||s.time-book.fiscal.relief?.opened<week))return;
  if(subject==='works'&&(!c.infrastructure||c.stability>=90||s.time-book.works?.opened<week))return;
 }
 return {j,org,district,c,owns,urgent};
}
export function petitionGround(s,province,location,subject){
 const g=grounds(s,province,location,subject);
 if(g)return {title:titles[subject],urgent:g.urgent};
}
export function prepareOrder(s,id,province,location,subject){
 const g=grounds(s,province,location,subject);
 if(!g||s.actors[id]?.location!==g.j.seat||!present(s,id))return;
 const {org,district,c,owns,from}=g,o=s.organisations[org],role=o?.members[id]?.role;
 const targetId=localDesk(s,id);
 if(!targetId||!role||!o.roles[role].permissions.includes(subject==='passage'?'appoint':'treasury'))return;
 const base={subject,province,location,signer:id,org};
 const q={actorId:id,targetId,intent:'enterprise'},t=s.targets[targetId];
 let plan;
 if(subject==='passage'){
  q.inputs={kind:'restore-passage',province,from};
  plan=prepareBorder(s,q,t);base.issued=s.politicalGeography.orders[province][from].issued;
 }else if(subject==='works'){
  q.inputs=worksChoices(s,id,district).find(x=>x.kind==='open-works'&&x.wage===1);
  if(!q.inputs)return;
  plan=prepareWorks(s,q);
 }else if(subject==='grant'){
  const balance=s.economy.balances[district];
  if(balance>c.fiscal.reserveCoins)return;
  if(!owns){
   // Existing civic sponsorship handles the independent district, including
   // payroll protections, bars for corruption and the sponsorship interval.
   q.inputs={kind:'sponsor-district',district,org};
   plan=prepareInfluence(s,q,t);
  }else{
   let funds=estateFunds(s,org);
   for(const t of targetValues(s)){
    const p=t.profession;
    if(p?.employer===org&&p.wage)funds-=maximumProfessionalWage(p)*p.uses;
   }
   const amount=Math.min(8,funds,Number.MAX_SAFE_INTEGER-balance);
   if(amount<1)return;
   const warfare={kind:'fund-settlement',org,settlement:district,amount};
   plan=prepareCivilian(s,q,{location,context:{actorId:id},warfare});
   if(plan.reason)return;
   return {...base,plan,balance,summary:'Grant '+amount+' copper to '+c.name};
  }
 }else{
  q.inputs=subject==='duty'?{kind:'set-stall-duty',district,percent:Math.max(0,dutyPercent(s,district)-5)}:
   {kind:'open-relief',district,amount:Math.min(8,s.economy.balances[district]-c.fiscal.reserveCoins)};
  plan=prepareFiscal(s,q,t);
 }
 if(plan&&!plan.reason)return {...base,plan,summary:plan.summary};
}
export function applyOrder(n,id,province,location,subject,quote){
 const current=prepareOrder(n,id,province,location,subject);
 if(!current||!isDeepStrictEqual(current,quote))throw Error('stale court order');
 const q={actorId:id},p=current.plan;
 if(subject==='passage')return applyBorder(n,q,p);
 if(subject==='works')return applyWorks(n,q,p);
 if(subject==='grant'){
  if(p.kind==='sponsor-district')return applyInfluence(n,q,p);
  const r=applyCivilian(n,p);
  return {kind:r.kind,district:r.settlement,contribution:r.coinsTransferred,coinDelta:0};
 }
 return applyFiscal(n,q,p);
}
