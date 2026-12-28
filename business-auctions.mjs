import {maximumProfessionalWage} from './economic-funding.mjs';
// A descending auction settles on the first exact-price bid. Until then
// there is no escrow, no remote delivery and no claim on a bidder's purse.
import {marketPrice,prepareLiquidation,applyTrade} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';
import {householdBudget} from './household-economy.mjs';
import {targetValues} from './validation-targets.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {populationAdult} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';

const day=86400,life=3*day,duration=300,max=Number.MAX_SAFE_INTEGER;
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const enterprises=s=>s.economy?.circulation?.enterprises;
const enabled=s=>enterprises(s)?.networks?.version===1;
const registry=s=>enterprises(s).networks.auctions;
const available=(s,f)=>enabled(s)&&f?.case?.stage==='closed'&&own(f.case,'creditor');
const administrator=(f,id)=>f.holders[id]||f.case.creditor===id&&f.case.recovered<f.case.loss;
const active=(s,x)=>x&&s.time<x.opened+life;
const ask=(s,x)=>Number((BigInt(x.price)*BigInt(4-Math.floor((s.time-x.opened)/day))+3n)/4n);
const knows=(a,p)=>!p.requiresKnowledge?.some(k=>!a.knowledge.includes(k));
const desk=(s,f)=>s.targets[f.desk];
function local(s,id,t){
 const a=s.actors[id];
 return a?.living?.health.hp>0&&a.location===t.location&&!a.wildlife&&!a.possession&&
  own(s.economy.balances,id)&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&
  !absentBody(a)&&!activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  !annihilatedLocation(s,t.location)&&knows(a,t.enterprise);
}
function lot(s,t,listing){
 if(!standingQuote(s,listing))return;
 const sale=s.targets[listing],p=sale.goods;
 if(sale.location===t.location&&p.kind==='buy'&&p.vendor===t.enterprise.vendor&&
    ['food','material'].includes(s.goods.items[p.item].kind))return p;
}
const stocked=(s,p)=>(s.goods.stocks[p.vendor]?.[p.item]??0)>=p.quantity;
export function validateAuctions(s){
 if(!enabled(s))return;
 if(!record(registry(s)))throw Error('invalid auction registry');
 for(const [k,x] of Object.entries(registry(s))){
  const f=enterprises(s).firms[k];
  if(!available(s,f)||!exact(x,['listing','opened','price'])||typeof x.listing!=='string'||
     !Number.isSafeInteger(x.opened)||x.opened<f.case.closedAt||x.opened>s.time||x.opened>max-life||!positive(x.price))
   throw Error('invalid auction');
  const p=lot(s,desk(s,f),x.listing);
  if(!p||x.price<marketPrice(s,p,'lower')||x.price>marketPrice(s,p,'upper'))throw Error('invalid auction lot');
 }
}
export function validAuctionInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||typeof x?.listing!=='string')return false;
 return x.kind==='open-auction'&&exact(x,['kind','listing'])||
  x.kind==='bid-auction'&&exact(x,['kind','listing','price'])&&positive(x.price);
}
export function auctionView(s,id,f){
 if(!available(s,f))return;
 const t=desk(s,f),x=registry(s)[t.enterprise.vendor];
 if(!active(s,x)||!local(s,id,t))return;
 const p=lot(s,t,x.listing);
 if(!p||!knows(s.actors[id],p)||!stocked(s,p))return;
 return {item:s.goods.items[p.item].name,quantity:p.quantity,price:ask(s,x),expires:x.opened+life};
}
export function auctionChoices(s,id,f){
 if(!available(s,f))return [];
 const t=desk(s,f),x=registry(s)[t.enterprise.vendor];
 if(!local(s,id,t))return [];
 if(active(s,x)){
  const view=auctionView(s,id,f);
  if(!view||s.time+duration>=view.expires||f.holders[id]||f.case.creditor===id)return [];
  return [{kind:'bid-auction',listing:x.listing,price:view.price}];
 }
 if(!administrator(f,id))return [];
 const choices=[];
 for(const listing of Object.keys(s.economy.circulation.retail)){
  const p=lot(s,t,listing);
  if(p&&stocked(s,p)&&knows(s.actors[id],p))choices.push({kind:'open-auction',listing});
 }
 return choices;
}
// Preserve the pledged wages of actual contracts. Vacant helper postings
// are invitations and do not encumber the estate. Excess stays in its till.
function recovery(s,k,c,price){
 let free=BigInt(s.economy.balances[k])+BigInt(price);
 for(const t of targetValues(s)){
  const p=t.profession;
  if(p?.employer!==k||p.supportFor||!p.uses||!p.wage)continue;
  free-=BigInt(maximumProfessionalWage(p))*BigInt(p.uses);
  if(free<=0n)return 0;
 }
 return Math.min(price,Number(free),c.loss-c.recovered,max-s.economy.balances[c.creditor]);
}
export function prepareAuction(s,q,t,f){
 const fail={reason:'business-unavailable'},id=q.actorId;
 if(!available(s,f)||!validAuctionInputs(q)||f.desk!==q.targetId||desk(s,f)!==t||!local(s,id,t))return fail;
 const {kind,listing,price}=q.inputs,vendor=t.enterprise.vendor,x=registry(s)[vendor];
 const p=lot(s,t,listing);
 if(!p||!stocked(s,p)||!knows(s.actors[id],p))return fail;
 const item=s.goods.items[p.item].name,quantity=p.quantity,label=item+' × '+quantity;
 const plan={kind,listing,vendor,item,quantity,action:{seconds:duration,dc:0,cost:0},coinDelta:0};
 if(kind==='open-auction'){
  if(!administrator(f,id)||active(s,x)||s.time>max-life-duration)return fail;
  const price=marketPrice(s,p);
  return {...plan,price,summary:'Open auction · '+label+' · '+price+' copper'};
 }
 if(!active(s,x)||s.time+duration>=x.opened+life||x.listing!==listing||ask(s,x)!==price||
    f.holders[id]||f.case.creditor===id||!own(s.goods.stocks,id))return fail;
 if(s.actors[id].agency&&(householdBudget(s,id)?.disposable??0)<price)return {reason:'funds'};
 const stock=prepareLiquidation(s,id,vendor,p.item,quantity,price);
 if(stock.reason)return fail;
 return {...plan,price,stock,expires:x.opened+life,recovery:recovery(s,vendor,f.case,price),
  coinDelta:-price,summary:'Buy at auction · '+label+' · '+price+' copper'};
}
export function applyAuction(n,q,p,f){
 const {kind,listing,vendor,item,quantity,price,coinDelta}=p;
 const receipt={kind,item,quantity,price,coinDelta,name:n.world.entities[vendor].name};
 if(kind==='open-auction'){
  registry(n)[vendor]={listing,price,opened:n.time};
  return {...receipt,expires:n.time+life};
 }
 applyTrade(n,q.actorId,p.stock);
 const b=n.economy.balances;
 b[vendor]-=p.recovery;b[f.case.creditor]+=p.recovery;f.case.recovered+=p.recovery;
 delete registry(n)[vendor];
 return {...receipt,expires:p.expires};
}
// Called only when the normal succession owner settles a proved claim.
// Funds already received by the estate move via its ordinary cash transfer.
export function inheritAuctionClaims(s,owner,beneficiary){
 const rights=[];
 if(enabled(s))for(const [k,f] of Object.entries(enterprises(s).firms)){
  const c=f.case;
  if(c?.creditor!==owner||c.recovered>=c.loss)continue;
  c.creditor=beneficiary;
  rights.push({name:s.world.entities[k].name,outstanding:c.loss-c.recovered});
 }
 return rights;
}
export function auctionGoals(s,id){
 const a=s.actors[id],agency=a?.agency;
 if(!enabled(s)||!agency||a.controller!=='world'||!populationAdult(s,id))return [];
 const goals=[];
 for(const f of Object.values(enterprises(s).firms)){
  if(!available(s,f))continue;
  const t=desk(s,f);
  for(const inputs of auctionChoices(s,id,f)){
   const p=prepareAuction(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs},t,f);
   if(p.reason)continue;
   const opening=p.kind==='open-auction';
   if(!opening){
    const x=registry(s)[p.vendor],good=s.targets[p.listing].goods;
    const budget=householdBudget(s,id),trader=a.career?.commerce||agency.livelihood?.commerce?.length;
    const household=s.goods.items[good.item].kind==='food'&&!s.goods.stocks[id][good.item]&&
     a.living.origin==='mortal'&&!s.spirits?.[id];
    if(!budget||budget.shortfall||budget.disposable<2*p.price||p.price>=x.price||
       !household&&(!trader||agency.personality.ambition<agency.personality.caution))continue;
   }
   goals.push({id:f.desk,targetId:f.desk,intent:'enterprise',inputs,source:'livelihood',
    motive:opening?'duty':'growth',priority:opening?65:42,repeat:true,done:false});
   break;
  }
 }
 return goals;
}
