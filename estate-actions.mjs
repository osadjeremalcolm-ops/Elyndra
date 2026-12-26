import {validTerms,prepareTerms,applyTerms,termChoices,offerView,validateTerms} from './estate-terms.mjs';
import {estateLedger,validateEstates,estateOfficer,estateFunds} from './estate-charters.mjs';
import {localDesk} from './family-support.mjs';
import {validRelief,applyRelief,prepareRelief,reliefChoices,reliefGoals,validateRelief,reliefView} from './estate-relief.mjs';
import {validService,applyService,prepareService,serviceChoices,serviceGoals,validateService,serviceOpen,serviceView} from './estate-service.mjs';

export function validateEstateActions(s){
 validateEstates(s);
 for(const k in s.estateCharters?.grants){
  const l=estateLedger(s,k);
  validateRelief(s,l);validateService(s,l);validateTerms(s,l);
 }
}
export function validEstateInputs(q){
 const x=q.inputs;
 return validTerms(q)||validRelief(q)||validService(q)||q.intent==='enterprise'&&x?.kind==='pay-estate'&&
  typeof x.province==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x.province)&&
  !['constructor','prototype','__proto__'].includes(x.province)&&Object.keys(x).length===2;
}
function payment(s,id,l){
 if(!l?.active||!l.due||!estateOfficer(s,id,l)||serviceOpen(s,l))return;
 const rate=l.grant.amount;
 const count=Math.min(l.due,Math.floor(estateFunds(s,l.house)/rate),
  Math.floor((Number.MAX_SAFE_INTEGER-s.economy.balances[l.liege])/rate));
 if(count<1)return;
 return {kind:'pay-estate',province:l.province,term:l.settled+1,count,amount:rate*count,coinDelta:0,
  summary:'Settle '+s.world.entities[l.house].name+' dues · '+rate*count+' copper',action:{seconds:300,cost:0,dc:0}};
}
export function prepareEstate(s,q,t){
 const fail={reason:'estate-unavailable'};
 if(!validEstateInputs(q)||!t?.enterprise?.personal||t!==s.targets[q.targetId]||q.targetId!==localDesk(s,q.actorId))return fail;
 if(validTerms(q))return prepareTerms(s,q);
 if(validService(q))return prepareService(s,q);
 if(validRelief(q))return prepareRelief(s,q);
 return payment(s,q.actorId,estateLedger(s,q.inputs.province))??fail;
}
export function applyEstate(n,q,p){
 if(validTerms(q))return applyTerms(n,q,p);
 if(validService(q))return applyService(n,q,p);
 if(validRelief(q))return applyRelief(n,q,p);
 const l=estateLedger(n,p.province),b=n.economy.balances;
 if(!l.active||!estateOfficer(n,q.actorId,l)||serviceOpen(n,l)||p.term!==l.settled+1||p.count>l.due||p.amount!==l.grant.amount*p.count||
    estateFunds(n,l.house)<p.amount||!Number.isSafeInteger(b[l.liege]+p.amount))throw Error('stale estate payment');
 b[l.house]-=p.amount;b[l.liege]+=p.amount;l.grant.paid+=p.count;
 return {kind:p.kind,name:p.summary,province:p.province,coinDelta:0,amount:p.amount,terms:p.count};
}
function* local(s,id){
 if(!s.estateCharters)return;
 const location=s.actors[id]?.location,p=s.politicalGeography.provinces;
 for(const [k,g] of Object.entries(s.estateCharters.grants))
  if(p[k].seat===location||p[g.liege].seat===location)yield estateLedger(s,k);
}
function options(s,id,auto){
 const out=[];
 if(auto&&(s.actors[id]?.controller!=='world'||!s.actors[id].agency))return out;
 for(const l of local(s,id)){
  if(!l.active)continue;
  const relief=(auto?reliefGoals:reliefChoices)(s,id,l);
  // A solvent house with dues only petitions autonomously for a
  // distinction. Let the court reply before it spends or commissions work.
  if(auto&&estateOfficer(s,id,l)&&(reliefView(s,l)?.reason==='distinction'||
    relief.length&&l.due&&estateFunds(s,l.house)>=l.grant.amount)){
   out.push(...relief);continue;
  }
  const service=(auto?serviceGoals:serviceChoices)(s,id,l);
  out.push(...service,...termChoices(s,id,l,auto),...relief);
  if((!auto||!service.length)&&payment(s,id,l))out.push({kind:'pay-estate',province:l.province});
 }
 return out;
}
export const estateChoices=(s,id)=>options(s,id,false);
export const estateGoals=(s,id)=>options(s,id,true);
export function nextEstateBoundary(s,id){
 let next=Infinity;
 for(const l of local(s,id)){
  if(!l.active)continue;
  if(estateOfficer(s,id,l)){
   next=Math.min(next,s.time+l.next);
   if(l.due&&!l.overdue)next=Math.min(next,s.time+l.next-(l.grant.termDays-14)*86400);
   const again=l.grant.lastPetition+l.grant.termDays*86400-l.elapsed;
   if(again>0)next=Math.min(next,s.time+again);
   if(serviceOpen(s,l))next=Math.min(next,l.grant.service.opened+7*86400);
  }
  const offer=offerView(s,l);
  if(offer&&estateOfficer(s,id,l,offer.from==='house'?'liege':'house'))next=Math.min(next,s.time+offer.remainingSeconds);
  const petition=reliefView(s,l);
  if(petition&&(estateOfficer(s,id,l,'liege')||petition.reason==='distinction'&&estateOfficer(s,id,l)))next=Math.min(next,s.time+petition.remainingSeconds);
 }
 return next;
}

// The public charter is local. A visit to a capital cannot reveal every
// dependency's accounts, and an officer sees only their own mandates.
export function estateView(s,id){
 const location=s.actors?.[id]?.location;
 if(!s.estateCharters||!location)return [];
 const rows=[];
 for(const k of Object.keys(s.estateCharters.grants)){
  const territory=s.politicalGeography.provinces[k],here=territory.locations.includes(location);
  const g=s.estateCharters.grants[k];
  if(!here&&s.politicalGeography.provinces[g.liege].seat!==location)continue;
  const l=estateLedger(s,k),officer=estateOfficer(s,id,l)||estateOfficer(s,id,l,'liege');
  if(!here&&!officer)continue;
  const titles=Object.values(s.organisations[l.house].roles).filter(r=>r.permissions.includes('appoint')).map(r=>r.title);
  const notice=location===l.seat&&l.active?serviceView(s,l):undefined;
  const relief=officer&&reliefView(s,l),offer=officer&&offerView(s,l);
  rows.push({name:territory.name,house:s.world.entities[l.house].name,liege:s.world.entities[l.liege].name,
   ...(titles.length===1?{office:titles[0]}:{}),active:l.active,...(notice?{notice}:{}),
   ...(officer?{account:{amount:g.amount,termDays:g.termDays,due:l.due,overdue:l.overdue,
    standing:l.standing,paid:g.paid,served:g.served,remitted:g.remitted,nextSeconds:l.next,
    ...(relief?{relief}:{}),...(offer?{offer}:{})}}:{})});
 }
 return rows;
}
