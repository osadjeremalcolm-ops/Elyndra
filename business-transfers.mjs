// Bilateral sales of existing units. The business does not issue a new
// share, collect the sale price, or recognise trading income from a transfer.
import {disclosedPeople} from './character-presentation.mjs';
import {householdBudget} from './household-economy.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {racialAdultYears} from './species.mjs';

const day=86400,life=7*day,duration=300;
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const only=(x,fields)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>own(x,k));
const positive=v=>Number.isSafeInteger(v)&&v>0;
const stake=o=>positive(o.units)&&o.units<=10&&positive(o.price);
const policy=s=>s.economy?.circulation?.enterprises;
const enabled=s=>policy(s)?.governance?.version===1;
const actions=['accept-stake','decline-stake','withdraw-stake'];
const pending=(s,f)=>f.offer&&s.time<f.offer.expires;
const available=(s,f)=>!f.case&&(!f.note||f.note.due>s.time+duration);
const owns=(f,o)=>{
 const h=f.holders[o.seller];
 return h&&o.units<=h.units&&(h.units!==10||o.units===10);
};

export function validTransferInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise')return false;
 if(x?.kind==='offer-stake')return only(x,['kind','buyer','units','price'])&&typeof x.buyer==='string'&&stake(x);
 return only(x,['kind'])&&actions.includes(x.kind);
}
export function validateTransfer(s,k,f){
 if(!own(f,'offer'))return;
 const o=f.offer;
 // A valid offer may have expired or a party may have died or left.
 // Recheck authority, time, disclosure and payment before acceptance.
 if(!enabled(s)||!only(o,['seller','buyer','units','price','expires'])||!stake(o)||!owns(f,o)||
    o.seller===o.buyer||![o.seller,o.buyer].every(id=>typeof id==='string'&&own(s.actors,id)&&own(s.economy.balances,id))||
    !positive(o.expires)||o.expires<life+duration||o.expires-life>s.time)throw Error('invalid business transfer offer');
}

function present(s,t,id){
 const a=s.actors[id];
 return own(s.actors,id)&&own(s.economy.balances,id)&&a.location===t.location&&a.living?.health.hp>0&&
  !a.wildlife&&!a.possession&&!absentBody(a)&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&
  !activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  !t.enterprise.requiresKnowledge?.some(k=>!a.knowledge.includes(k));
}
function parties(s,t,o){
 if(o.seller===o.buyer||!present(s,t,o.seller)||!present(s,t,o.buyer)||annihilatedLocation(s,t.location))return;
 // Names are the identities *each party* has actually learned, including aliases.
 const buyer=disclosedPeople(s,o.seller).get(o.buyer),seller=disclosedPeople(s,o.buyer).get(o.seller);
 if(buyer&&seller)return {buyer,seller};
}
function terms(f,o,id,names){
 const h=f.holders[o.seller];
 // The sold fraction carries its accrued claim at completion. Any indivisible
 // twentieth stays with the retained units. A whole sale leaves no residue.
 const due=BigInt(h.due)*BigInt(o.units)/BigInt(h.units);
 const counterparty=o.seller===id?names.buyer:names.seller;
 return {stake:o.units*10,price:o.price,counterparty,expires:o.expires,dueTwentieths:String(due),
  ...(f.note?{businessDebt:f.note.outstanding}:{})};
}
export function transferView(s,id,f){
 const o=f.offer;
 if(!enabled(s)||!pending(s,f)||![o.buyer,o.seller].includes(id)||!available(s,f))return;
 const t=s.targets[f.desk],names=parties(s,t,o);
 if(!names)return;
 return {...terms(f,o,id,names),name:s.world.entities[t.enterprise.vendor].name,side:o.buyer===id?'buyer':'seller'};
}
export function transferChoices(s,id,f){
 if(!enabled(s)||!pending(s,f))return [];
 if(id===f.offer.seller)return [{kind:'withdraw-stake'}];
 if(id===f.offer.buyer)return [{kind:'accept-stake'},{kind:'decline-stake'}];
 return [];
}
export function prepareTransfer(s,q,t,f){
 const fail={reason:'business-unavailable'},id=q.actorId,vendor=t.enterprise?.vendor;
 if(!enabled(s)||!validTransferInputs(q)||!f?.terms||f.desk!==q.targetId||!available(s,f))return fail;
 const {kind,buyer,units,price}=q.inputs;
 let offer=f.offer;
 if(kind==='offer-stake'){
  if(pending(s,f)||s.time>Number.MAX_SAFE_INTEGER-life-duration)return fail;
  offer={seller:id,buyer,units,price,expires:s.time+duration+life};
 }else if(!pending(s,f)||offer.expires<=s.time+duration||id!==(kind==='withdraw-stake'?offer.seller:offer.buyer))return fail;
 if(!owns(f,offer)||offer.units===10&&f.note?.lender===offer.buyer&&
    (kind==='offer-stake'||kind==='accept-stake'))return fail;
 const names=parties(s,t,offer);
 if(!names)return fail;
 const detail=terms(f,offer,id,names),accept=kind==='accept-stake';
 if(accept){
  const b=s.economy.balances;
  if(b[id]<offer.price||!Number.isSafeInteger(b[offer.seller]+offer.price)||
     (s.actors[id].agency&&!(householdBudget(s,id)?.disposable>=offer.price)))return {reason:'funds'};
  const due=BigInt(f.holders[id]?.due??0)+BigInt(detail.dueTwentieths);
  if(String(due).length>38)return fail;
 }
 const verb={'offer-stake':'Offer','accept-stake':'Accept','decline-stake':'Decline','withdraw-stake':'Withdraw'}[kind];
 const due=BigInt(detail.dueTwentieths),dividend=due?' · unpaid '+(due/20n)+(due%20n?' '+(due%20n)+'/20':'')+' copper':'';
 const summary=verb+' '+detail.stake+'% stake · '+detail.counterparty+' · '+detail.price+' copper'+dividend+
  (detail.businessDebt?' · firm owes '+detail.businessDebt+' copper':'');
 return {kind,vendor,coinDelta:accept?-offer.price:0,offer:{...offer},detail,summary,action:{cost:0,dc:0,seconds:duration}};
}
export function applyTransfer(n,q,p,f){
 const {kind,vendor,offer:o,detail,coinDelta}=p;
 if(kind==='offer-stake')f.offer={...o,expires:n.time+life};
 else{
  if(kind==='accept-stake'){
   const h=f.holders[o.seller],g=f.holders[o.buyer]??={units:0,due:'0'};
   n.economy.balances[o.seller]+=o.price;
   n.economy.balances[o.buyer]-=o.price;
   h.units-=o.units;g.units+=o.units;
   h.due=String(BigInt(h.due)-BigInt(detail.dueTwentieths));
   g.due=String(BigInt(g.due)+BigInt(detail.dueTwentieths));
   if(!h.units)delete f.holders[o.seller];
   if(o.units===10)delete f.request;
  }
  delete f.offer;
 }
 return {kind,name:n.world.entities[vendor].name,coinDelta,ownership:(f.holders[q.actorId]?.units??0)*10,
  ...detail,...(kind==='offer-stake'?{expires:f.offer.expires}:{})};
}
function adult(s,id){
 const l=s.lifecycles?.[id];
 return !!l&&BigInt(l.ageSeconds)+BigInt(s.time-l.registeredAt)>=BigInt(racialAdultYears(s.actors[id].living,s))*31536000n;
}
// An experienced merchant facing a real household shortfall can approach
// one trusted adult partner. Never infer willingness or inspect their cash.
function offerGoal(s,id,agency){
 if(!(s.actors[id].career?.commerce||agency.livelihood?.commerce?.length)||
    !adult(s,id)||agency.memory.some(m=>m.actorId===id&&m.intent==='enterprise'&&s.time-m.time<life))return;
 const firms=Object.values(policy(s).firms);
 if(!firms.some(f=>f.holders[id])||firms.some(f=>pending(s,f)&&f.offer.seller===id))return;
 const budget=householdBudget(s,id);
 if(!budget?.shortfall||s.economy.balances[id]>=budget.reserve)return;
 for(const f of firms){
  if(!f.holders[id]||f.holders[id].units===10||pending(s,f)||f.note||!available(s,f))continue;
  const t=s.targets[f.desk];
  if(t.location!==s.actors[id].location)continue;
  for(const buyer of Object.keys(f.holders)){
   const rel=agency.relationships[buyer];
   if(buyer===id||!rel||rel.trust<25||rel.resentment>=rel.trust||!adult(s,buyer))continue;
   const inputs={kind:'offer-stake',buyer,units:1,price:f.terms.unitPrice};
   if(prepareTransfer(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs},t,f).reason)continue;
   return {id:f.desk,targetId:f.desk,intent:'enterprise',inputs,source:'livelihood',motive:'duty',priority:58,repeat:true,done:false};
  }
 }
}
export function transferGoals(s,id){
 const a=s.actors[id],agency=a?.agency;
 if(!enabled(s)||!agency||a.controller!=='world')return [];
 const goals=[];
 for(const f of Object.values(policy(s).firms)){
  const o=f.offer;if(o?.buyer!==id||!pending(s,f)||!available(s,f))continue;
  const t=s.targets[f.desk];
  if(t.location!==a.location)continue;
  const p=agency.personality,rel=agency.relationships[o.seller];
  const budget=householdBudget(s,id);
  // A buyer may decline an unaffordable or unwanted investment without
  // the planner spending their last meal money or inspecting the seller's.
  const willing=adult(s,id)&&(a.career?.commerce||agency.livelihood?.commerce?.length||f.holders[id])&&
   !f.note&&p.ambition>=40&&p.ambition>=p.caution&&(rel?.resentment??0)<=(rel?.trust??0)+20&&
   o.price<=f.terms.unitPrice*o.units&&budget&&!budget.shortfall&&budget.disposable>=2*o.price;
  const inputs={kind:willing?'accept-stake':'decline-stake'};
  if(prepareTransfer(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs},t,f).reason)continue;
  goals.push({id:f.desk,targetId:f.desk,intent:'enterprise',inputs,source:'livelihood',motive:'duty',priority:70,repeat:true,done:false});
 }
 if(!goals.length){
  const offer=offerGoal(s,id,agency);
  if(offer)goals.push(offer);
 }
 return goals;
}
