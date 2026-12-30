import {moneyText} from './currency.mjs';
import {maximumProfessionalWage} from './economic-funding.mjs';
import {validPolicyInputs,policyChoices,preparePolicy,applyPolicy} from './economic-decisions.mjs';
import {validSavingsInputs,prepareSavings,applySavings,savingsChoices} from './economic-mobility.mjs';
import {privatePurseTarget,validSupportInputs,prepareSupport,applySupport,supportChoices} from './family-support.mjs';
import {prepareVenture,validateVentures,ventureGoals} from './enterprise-ventures.mjs';
import {auctionChoices,auctionGoals,validAuctionInputs,prepareAuction,applyAuction} from './business-auctions.mjs';
import {governed,validateResolution,validResolutionInputs,resolutionChoices,prepareResolution,applyResolution,creditorDecision} from './business-resolution.mjs';
import {validTransferInputs,prepareTransfer,applyTransfer,validateTransfer,transferChoices,transferGoals,transferView} from './business-transfers.mjs';
// Private working capital. A share or a loan is a claim on an existing
// merchant purse. Neither the instrument nor its records are spendable.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {householdBudget} from './household-economy.mjs';
import {replenishWork} from './subsistence-work.mjs';
import {racialAdultYears} from './species.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {targetValues} from './validation-targets.mjs';
import {prepareTrade,applyTrade} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';

const day=86400,principal=10,interest=1,term=14*day,max=Number.MAX_SAFE_INTEGER;
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>obj(x)&&Object.keys(x).every(k=>keys.includes(k));
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const integer=x=>typeof x==='string'&&/^(0|-?[1-9]\d{0,37})$/.test(x);
const policy=s=>s.economy?.circulation?.enterprises;
const deskKey=id=>'capital-'+createHash('sha256').update(id).digest('hex').slice(0,32);
const company=(s,id)=>s.world.entities[id].name;
const active=(s,id)=>own(s.economy.balances,id)&&!!s.actors[id]?.living?.health.hp&&!s.actors[id].wildlife&&!s.lifecycles?.[id]?.death;
const operating=(s,k)=>{
 const b=s.economy.circulation.books[k];
 return b?BigInt(b.revenue)-BigInt(b.payroll)-BigInt(b.purchases)-BigInt(b.duties):0n;
};
const net=(s,k,f)=>operating(s,k)-BigInt(f.opening)-BigInt(f.interest);
const shares=f=>Object.values(f.holders).reduce((sum,h)=>sum+h.units,0);
const declared=x=>only(x,['equity','credit','founder','unitPrice'])&&
 ['equity','credit'].every(k=>!own(x,k)||typeof x[k]==='boolean')&&
 (!own(x,'unitPrice')||natural(x.unitPrice)&&x.unitPrice>0&&x.unitPrice<=Math.floor(max/10))&&
 (!own(x,'founder')||typeof x.founder==='string'&&!x.equity&&!x.credit);

function desk(s,k,anchor){
 const t=s.targets[anchor],p=t.profession;
 return {location:t.location,progress:0,enterprise:{vendor:k,...(p.requiresKnowledge?{requiresKnowledge:[...p.requiresKnowledge]}:{})}};
}
function unpledged(s,k,includeHelpers=true){
 let amount=s.economy.balances[k];
 for(const t of targetValues(s)){
  const p=t.profession;
  if(p?.employer!==k||!p.wage||!p.uses||!includeHelpers&&p.supportFor)continue;
  amount-=p.uses*maximumProfessionalWage(p);
  if(amount<=0)return 0;
 }
 return amount;
}
// Use the lowest posted unit price, once per item. Value unsold inventory
// at half its counter price, leaving room for the cost of making the sale.
function subscriptionPrice(s,k){
 const prices=new Map();
 for(const t of targetValues(s)){
  const p=t.goods;
  if(p?.kind!=='buy'||p.vendor!==k||!p.uses||!p.price||t.secret||t.opportunity||p.retail===false||p.institution)continue;
  const cost=BigInt(p.price),count=BigInt(p.quantity),old=prices.get(p.item);
  if(!old||old.cost*count>cost*old.count)prices.set(p.item,{cost,count});
 }
 let value=BigInt(s.economy.balances[k])*2n;
 for(const [item,{cost,count}] of prices)value+=BigInt(s.goods?.stocks?.[k]?.[item]??0)*cost/count;
 return Math.max(1,Number((value+19n)/20n));
}
// Apply a floor to fresh subscriptions in silver-scale firms with uncovered
// equity. Existing holders and bilateral offers keep their original terms.
// Round large offers up by silver. Only the quote is public.
function stakeQuote(s,k,f){
 const unit=f.terms.unitPrice;
 if(s.economy?.fortunes?.version!==1)return unit;
 const free=s.economy.balances[k]-(f.note?.outstanding??0);
 if(free<100)return unit;
 const tick=free>=10000?100n:1n,lot=10n*tick;
 return Math.max(unit,Number((BigInt(free)+lot-1n)/lot*tick));
}
function subscriptions(s,k,f){
 if(!f.terms.equity)return [];
 const unitPrice=stakeQuote(s,k,f);
 if(s.economy?.fortunes?.version!==1||unitPrice===f.terms.unitPrice&&unitPrice<1000)return [{kind:'invest'}];
 return Array.from({length:4-shares(f)},(_,i)=>({kind:'invest',units:i+1,unitPrice}));
}
// All independent employers get operating accounts. A public subscription
// or a private founding mandate needs specific terms at registration.
export function installEnterprises(s,config,terms){
 const c=s.economy?.circulation;
 if(config!==undefined){
  if(!c||c.enterprises||!only(config,['version'])||config.version!==1)throw Error('invalid enterprise enrollment');
  c.enterprises={version:1,firms:{},routes:{},production:{}};
 }
 const e=policy(s);
 if(!e){
  if(terms!==undefined)throw Error('inactive enterprise policy');
  return [];
 }
 if(terms!==undefined&&!obj(terms))throw Error('invalid business terms');
 const added=[];
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.profession;if(!p?.supportFor)continue;
  const k=p.employer;if(own(e.firms,k))continue;
  const targetId=deskKey(k);
  if(own(s.targets,targetId))throw Error('business desk collision');
  e.firms[k]={anchor:id,desk:targetId,holders:{},opening:String(operating(s,k)),peak:'0',interest:'0'};
  s.targets[targetId]=desk(s,k,id);added.push(targetId);
 }
 for(const [k,x] of Object.entries(terms??{})){
  const f=e.firms[k];
  if(!own(e.firms,k)||f.terms||!declared(x)||!x.equity&&!x.credit&&!x.founder)throw Error('invalid capital offering');
  if(x.founder&&(!active(s,x.founder)||s.economy.balances[k]||Object.keys(s.goods?.stocks?.[k]??{}).length||
     own(s.economy.circulation.books,k)||!added.includes(f.desk)))throw Error('founding requires a new empty firm');
  f.terms={unitPrice:x.equity?subscriptionPrice(s,k):1,...structuredClone(x)};
  if(!declared(f.terms))throw Error('explicit capital price required');
 }
 return added;
}

export function validateEnterprises(s){
 const e=policy(s);
 for(const t of targetValues(s))if(own(t,'enterprise')&&!(t.enterprise?.personal&&privatePurseTarget(s,t))&&(!t.enterprise||s.targets[e?.firms?.[t.enterprise.vendor]?.desk]!==t))throw Error('unregistered business desk');
 if(!e)return;
 if(!only(e,['version','firms','production','routes','governance','networks','mobility','political'])||e.version!==1||!obj(e.firms)||!obj(e.routes)||!obj(e.production))throw Error('invalid enterprises');
 if(own(e,'mobility'))validateVentures(s);
 if(own(e,'governance')&&(!only(e.governance,['version'])||!governed(s)))throw Error('invalid enterprise governance');
 for(const [k,f] of Object.entries(e.firms)){
  if(!only(f,['anchor','desk','holders','opening','peak','interest','terms','note','offer','case','request'])||!obj(f.holders)||!integer(f.opening)||
     !integer(f.peak)||BigInt(f.peak)<0n||!integer(f.interest)||BigInt(f.interest)<0n||
     f.desk!==deskKey(k)||!s.targets[f.anchor]?.profession?.supportFor||s.targets[f.anchor].profession.employer!==k)
   throw Error('invalid private firm');
  const t=s.targets[f.desk];
  if(!t||!isDeepStrictEqual({...t,progress:0},desk(s,k,f.anchor)))throw Error('altered business desk');
  const x=f.terms;
  if(own(f,'terms')&&(!declared(x)||!x.unitPrice||!x.equity&&!x.credit&&!x.founder||x.founder&&!own(s.actors,x.founder)))throw Error('invalid business offer');
  for(const [id,h] of Object.entries(f.holders)){
   if(!own(s.actors,id)||!own(s.economy.balances,id)||!only(h,['units','due'])||!natural(h.units)||!h.units||h.units>10||
      !integer(h.due)||BigInt(h.due)<0n||!x?.equity&&!(x?.founder&&h.units===10&&(governed(s)||x.founder===id)))throw Error('invalid business stake');
  }
  if(shares(f)>(x?.founder?10:4))throw Error('excess outside ownership');
  validateTransfer(s,k,f);
  validateResolution(s,k,f);
 }
}
export const inArrears=(s,k)=>{
 const l=policy(s)?.firms?.[k]?.note;
 return !!l&&l.due<=s.time;
};
export function businessCanBuy(s,k,cost,importOrder=false){
 const f=policy(s)?.firms?.[k];
 // Existing exchanges can have years of open opportunities in their
 // catalogues. They keep their previous terms without a financing mandate.
 if(f?.case)return false;
 if(!f||!f.terms&&!importOrder)return true;
 return !inArrears(s,k)&&(!f.terms?.founder||shares(f)>0)&&unpledged(s,k)>=cost;
}
export function validEnterpriseInputs(q){
 if(validPolicyInputs(q)||validSavingsInputs(q)||validSupportInputs(q)||validAuctionInputs(q)||validTransferInputs(q)||validResolutionInputs(q))return true;
 const x=q.inputs;
 if(q.intent==='enterprise'&&x?.kind==='recapitalise'&&own(x,'amount'))
  return only(x,['kind','amount'])&&natural(x.amount)&&x.amount>0;
 if(q.intent==='enterprise'&&x?.kind==='invest'&&own(x,'units'))
  return only(x,['kind','units','unitPrice'])&&natural(x.units)&&x.units>=1&&x.units<=4&&natural(x.unitPrice)&&x.unitPrice>0;
 if(q.intent==='enterprise'&&x?.kind==='stock')return only(x,['kind','listing'])&&typeof x.listing==='string';
 return q.intent==='enterprise'&&only(x,['kind'])&&['found','invest','lend','claim','recapitalise'].includes(x.kind);
}
export function businessChoices(s,t,id){
 const f=policy(s)?.firms?.[t.enterprise.vendor];
 const choices=[...supportChoices(s,id,t),...savingsChoices(s,id,t),...policyChoices(s,id,t)];
 if(!f?.terms){
  if(policy(s)?.mobility?.ventures?.[t.enterprise.vendor])choices.push({kind:'found'});
  return choices;
 }
 if(f.case?.stage==='closed')return [...choices,...auctionChoices(s,id,f)];
 choices.push({kind:'found'},...subscriptions(s,t.enterprise.vendor,f),{kind:'lend'},{kind:'claim'},{kind:'recapitalise'});
 if(f.holders[id]&&s.economy.fortunes?.version===1){
  const amount=f.note?.outstanding??stakeQuote(s,t.enterprise.vendor,f);
  if(amount!==f.terms.unitPrice)choices.push({kind:'recapitalise',amount});
 }
 if(governed(s))choices.push(...transferChoices(s,id,f),...resolutionChoices(s,id,f));
 if(f.holders[id]?.units===10)for(const listing of Object.keys(s.economy.circulation.retail)){
  if(s.targets[listing].goods.vendor===t.enterprise.vendor)choices.push({kind:'stock',listing});
 }
 return choices;
}
export function prepareEnterprise(s,q,t){
 if(validPolicyInputs(q))return preparePolicy(s,q,t);
 if(validSavingsInputs(q))return prepareSavings(s,q,t);
 if(validSupportInputs(q))return prepareSupport(s,q,t);
 const fail={reason:'business-unavailable'},k=t.enterprise?.vendor,f=policy(s)?.firms?.[k],id=q.actorId;
 if(!validEnterpriseInputs(q)||!f||f.desk!==q.targetId||!active(s,id)||s.actors[id].location!==t.location||
   annihilatedLocation(s,t.location)||t.enterprise.requiresKnowledge?.some(g=>!s.actors[id].knowledge.includes(g)))return fail;
 if(!f.terms)return q.inputs.kind==='found'?prepareVenture(s,id,k):fail;
 const x=f.terms,h=f.holders[id],kind=q.inputs.kind,b=s.economy.balances;
 if(validAuctionInputs(q))return prepareAuction(s,q,t,f);
 if(validTransferInputs(q))return prepareTransfer(s,q,t,f);
 if(validResolutionInputs(q))return prepareResolution(s,q,t,f,unpledged);
 if(f.case&&(f.case.stage==='closed'||kind!=='recapitalise'))return fail;
 let amount;
 if(kind==='stock'){
  const l=q.inputs.listing,listing=s.targets[l],p=listing?.goods;
  if(h?.units!==10||!standingQuote(s,l)||listing.location!==t.location||
     p.kind!=='buy'||p.vendor!==k||s.goods.items[p.item].kind==='tool'||!s.goods.stocks[id]||
     p.requiresKnowledge?.some(g=>!s.actors[id].knowledge.includes(g)))return fail;
  // An owner's in-kind contribution is a physical transfer of one
  // listed lot, with no sale, payroll, profit or manufactured output.
  const stock=prepareTrade(s,id,{kind:'sell',price:0,item:p.item,quantity:p.quantity,vendor:k});
  if(stock.reason)return fail;
  return {kind,vendor:k,coinDelta:0,stock,item:s.goods.items[p.item].name,quantity:p.quantity,
   action:{cost:0,dc:0,seconds:Math.max(60,p.seconds)}};
 }
 if(kind==='found'){
  if(x.founder!==id||shares(f)||b[k]||Object.keys(s.goods?.stocks?.[k]??{}).length)return fail;
  amount=x.unitPrice*10;
 }else if(kind==='invest'){
  const {units=1,unitPrice}=q.inputs;
  if(!x.equity||shares(f)+units>4||governed(s)&&inArrears(s,k))return fail;
  const quote=stakeQuote(s,k,f);
  // Bare legacy orders can only execute at the posted fixed price.
  if(unitPrice===undefined?quote!==x.unitPrice:s.economy.fortunes?.version!==1||quote!==unitPrice)return fail;
  amount=quote*units;
 }else if(kind==='recapitalise'){
  if(!h||own(q.inputs,'amount')&&s.economy.fortunes?.version!==1)return fail;
  amount=q.inputs.amount??x.unitPrice;
 }else if(kind==='lend'){
  if(!x.credit||f.note||f.request&&s.economy.fortunes?.version===1||b[id]<principal||s.time>max-term-300||unpledged(s,k)>=principal)return fail;
  amount=principal;
 }else{
  if(!h||f.note)return fail;
  const available=unpledged(s,k),earned=BigInt(h.due)/20n;
  if(!available||!earned)return fail;
  amount=-Math.min(available,Number(earned));
 }
 if(s.economy.fortunes?.version===1&&s.actors[id].agency&&amount>0&&(householdBudget(s,id)?.disposable??0)<amount)return {reason:'funds'};
 if(!natural(Math.abs(amount))||b[id]<amount||!natural(b[k]+amount)||!natural(b[id]-amount))return {reason:'funds'};
 const summary=kind==='invest'&&q.inputs.units?'Buy '+q.inputs.units*10+'% stake · '+moneyText(amount,s.economy.currencyUnit):
  kind==='recapitalise'&&q.inputs.amount?'Contribute '+moneyText(amount,s.economy.currencyUnit):undefined;
 return {kind,vendor:k,coinDelta:-amount,...(summary?{summary}:{}),action:{cost:0,dc:0,seconds:300}};
}
export function applyEnterprise(n,q,p){
 if(validPolicyInputs(q))return applyPolicy(n,q,p);
 if(validSavingsInputs(q))return applySavings(n,q,p);
 if(validSupportInputs(q))return applySupport(n,q,p);
 const {kind,vendor:k,coinDelta}=p,id=q.actorId,f=policy(n).firms[k],b=n.economy.balances;
 if(validAuctionInputs(q))return applyAuction(n,q,p,f);
 if(validTransferInputs(q))return applyTransfer(n,q,p,f);
 if(validResolutionInputs(q))return applyResolution(n,q,p,f);
 b[id]+=coinDelta;b[k]-=coinDelta;
 if(kind==='stock')applyTrade(n,id,p.stock);
 else if(kind==='invest'||kind==='found'){
  if(kind==='found'&&p.openingLot)f.terms={founder:id,unitPrice:1};
  const h=f.holders[id]??={units:0,due:'0'};
  h.units+=kind==='found'?10:(q.inputs.units??1);
 }else if(kind==='lend'){
  delete f.request;
  f.note={lender:id,issued:n.time,due:n.time+term,outstanding:principal+interest};
  f.interest=String(BigInt(f.interest)+BigInt(interest));
 }else if(kind==='claim')f.holders[id].due=String(BigInt(f.holders[id].due)-BigInt(coinDelta)*20n);
 // A subscription is capital, never a sale or income for dividend purposes.
 return {kind,name:company(n,k),coinDelta,...p.openingLot,...(p.stock?{item:p.item,quantity:p.quantity}:{}),...(f.holders[id]?{ownership:f.holders[id].units*10}:{}),
  ...(kind==='lend'?{due:f.note.due,outstanding:f.note.outstanding}:{})};
}

// Settle from actual free cash after contracted work. Vacant helper shifts
// can wait. A default stays on the books and later sales can cure it.
export function settleBusinesses(s,n,q){
 const e=policy(n);if(!e)return;
 const t=n.targets[q.targetId],trade=t?.goods||t?.profession||t?.enterprise,b=n.economy.balances;
 for(const [k,f] of Object.entries(e.firms)){
  const l=f.note,due=l&&l.due<=n.time;
  if(f.case?.stage==='closed'||!trade&&!due)continue;
  if(due&&active(n,l.lender)){
   const paid=Math.min(l.outstanding,unpledged(n,k,false),max-b[l.lender]);
   b[k]-=paid;b[l.lender]+=paid;l.outstanding-=paid;
   if(!l.outstanding){delete f.note;delete f.case;}
  }
  if(trade){
   const value=net(n,k,f),growth=value-BigInt(f.peak);
   // Ten equal units. Retain half of new realised surplus. Fractional
   // entitlements follow the holder at the time of earning, never a late buyer.
   if(growth>0n){
    if(!f.case&&!s.economy.circulation.enterprises?.firms?.[k]?.case)
     for(const h of Object.values(f.holders))h.due=String(BigInt(h.due)+growth*BigInt(h.units));
    f.peak=String(value);
   }
   if(t.enterprise?.vendor===k&&b[k]>s.economy.balances[k]&&!inArrears(n,k))replenishWork(n,k,b[k]-s.economy.balances[k]);
  }
 }
}

export function enterpriseGoals(s,id){
 const e=policy(s),a=s.actors[id];if(!e||!a?.agency||a.controller!=='world'||!active(s,id))return [];
 const age=s.lifecycles?.[id];
 const investor=(a.career?.commerce||a.agency.livelihood?.commerce?.length)&&age&&
  age.ageSeconds+s.time-age.registeredAt>=racialAdultYears(a.living,s)*365*day;
 const p=a.agency.personality;
 if(a.agency.memory.some(m=>m.actorId===id&&m.intent==='enterprise'&&s.time-m.time<day))return [];
 const goals=governed(s)?[...transferGoals(s,id),...auctionGoals(s,id),...ventureGoals(s,id)]:[];
 let budget;
 for(const [k,f] of Object.entries(e.firms)){
  const t=s.targets[f.desk];
  if(!f.terms||t.location!==a.location||f.case?.stage==='closed')continue;
  const recovery=creditorDecision(s,id,f,p);
  if(recovery&&!prepareEnterprise(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs:recovery},t).reason){
   goals.push({id:f.desk,targetId:f.desk,intent:'enterprise',inputs:recovery,source:'livelihood',motive:'duty',priority:72,repeat:true,done:false});
   continue;
  }
  if(f.case||goals.some(g=>g.targetId===f.desk))continue;
  const claim=!!f.holders[id];
  if(!claim&&!investor)continue;
  const kind=claim?'claim':p.caution>p.ambition?'lend':'invest';
  if(!claim&&(net(s,k,f)<=0n||f.note||p.ambition<40))continue;
  const inputs=kind==='invest'?subscriptions(s,k,f)[0]??{kind}:kind==='lend'&&f.request?{kind:'fund-request',...f.request}:{kind},plan=prepareEnterprise(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs},t);
  if(plan.reason)continue;
  budget??=householdBudget(s,id);
  if(!claim&&(!budget||budget.disposable< -plan.coinDelta*2||budget.shortfall))continue;
  goals.push({id:f.desk,targetId:f.desk,intent:'enterprise',inputs,source:'livelihood',motive:claim?'duty':'growth',priority:claim?67:35,repeat:true,done:false});
 }
 return goals;
}
export function businessView(s,id){
 const e=policy(s),rows=[];if(!e)return rows;
 for(const [k,f] of Object.entries(e.firms)){
  const h=f.holders[id],loan=f.note?.lender===id?f.note:undefined;
  const transfer=transferView(s,id,f);
  if(!h&&!loan&&!transfer)continue;
  rows.push({name:company(s,k),...(transfer?{transfer}:{}),...(f.case?{stage:f.case.stage}:{}),...(h?{ownership:h.units*10,earned:String(BigInt(h.due)/20n)}:{}),
   ...(h?.units===10?{cash:s.economy.balances[k],operatingResult:String(net(s,k,f))}:{}),
   ...(loan?{outstanding:loan.outstanding,due:loan.due}:{}),arrears:inArrears(s,k)});
 }
 return rows;
}
