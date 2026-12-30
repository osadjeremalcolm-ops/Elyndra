import {validateFortunes} from './economic-history.mjs';
import {advanceStreams} from './income-streams.mjs';
import {maximumProfessionalWage} from './economic-funding.mjs';
import {economicPolicyView,validateDecisions} from './economic-decisions.mjs';
import {dutyPercent} from './fiscal-policy.mjs';
import {validateMobility,financialView} from './economic-mobility.mjs';
import {validateAppeals,strainView} from './family-support.mjs';
import {validateCareers,mobilityCareerView,replenishCareers} from './career-mobility.mjs';
import {ventureView} from './enterprise-ventures.mjs';
import {replaceShift,validateNetworks} from './standing-production.mjs';
import {validateAuctions,auctionView} from './business-auctions.mjs';
import {validateProcurement,procurementView} from './production-networks.mjs';
import {validateEnterprises,settleBusinesses,businessView} from './enterprise-finance.mjs';
import {produceAtWork,validateProduction} from './business-production.mjs';
import {validateRoutes,freightNotices} from './commercial-freight.mjs';
// The existing balances, jobs, physical lots and civilian treasuries remain
// authoritative. These records are terms and cumulative flow, never extra cash.
import {installRetail,validateRetail,standingQuote,shopTrade} from './market-circulation.mjs';
import {installWork,replenishWork,validateWork} from './subsistence-work.mjs';
import {householdBudget,advanceHouseholds} from './household-economy.mjs';
import {prepareTrade,applyTrade,prepareRecipeBatch,applyRecipeBatch,marketPrice} from './goods.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const only=(obj,keys)=>record(obj)&&Object.keys(obj).every(k=>keys.includes(k));
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const privateShop=(s,k)=>own(s.economy.balances,k)&&!own(s.actors,k)&&!own(s.organisations,k)&&
 !own(s.civilianSettlements,k)&&!own(s.militaryDepots,k)&&!own(s.genesisSites,k)&&
 ['market','shop','site','business'].includes(s.world?.entities[k]?.kind);
const fields=['revenue','purchases','payroll','duties','fraction'];
// Lifetime turnover can exceed the live balance ceiling. Keep exact
// decimal counters beyond that point without changing spendable coins.
const turnover=x=>uint(x)||typeof x==='string'&&/^[1-9]\d{15,31}$/.test(x)&&BigInt(x)>BigInt(Number.MAX_SAFE_INTEGER);
function add(b,k,n){
 const total=BigInt(b[k])+BigInt(n);
 b[k]=total>BigInt(Number.MAX_SAFE_INTEGER)?String(total):Number(total);
}
function account(s,id){
 return s.economy.circulation.books[id]??={revenue:0,purchases:0,payroll:0,duties:0,fraction:0};
}

// Existing worlds opt in prospectively through the trusted registration path.
// New locations and vendors are picked up by later commercial registrations.
export function installCirculation(s,config,orders){
 const e=s.economy;
 if(config!==undefined){
  if(!only(config,['version','stallDutyPercent'])||config.version!==1||e?.currencyUnit!=='copper'||own(e,'circulation')||
   !uint(config.stallDutyPercent??0)||(config.stallDutyPercent??0)>25)throw Error('invalid economic expansion');
  e.circulation={version:1,stallDutyPercent:config.stallDutyPercent??5,retail:{},orders:{},books:{}};
 }
 if(!e?.circulation){
  if(orders!==undefined)throw Error('inactive economic expansion');
  return [];
 }
 const added=[...installRetail(s),...installWork(s)];
 if(orders!==undefined){
  if(!record(orders))throw Error('invalid supply orders');
  for(const [outlet,order] of Object.entries(orders)){
   if(!own(s.targets,outlet)||own(e.circulation.orders,outlet))throw Error('duplicate or unknown supply outlet');
   validateOrder(s,outlet,order);
   e.circulation.orders[outlet]=structuredClone(order);
  }
 }
 return added;
}

// A merchant can pay a local public wholesaler for one matching lot or
// prepare a staple recipe on a completed shift. No restricted stock,
// specialist designs, remote access, yields from thin air or free labour.
function validateOrder(s,id,x){
 const outlet=s.targets[id],p=outlet?.goods,source=s.targets[x?.source],q=source?.goods;
 if(!standingQuote(s,id)||!only(x,['source','recipe'])||typeof x.source!=='string'||!own(s.targets,x.source)||
    p?.kind!=='buy'||q?.kind!=='buy'||p.vendor===q.vendor||!privateShop(s,p.vendor)||!privateShop(s,q.vendor)||
    source.location!==outlet.location||!only(source,['location','progress','goods'])||
    !only(q,['kind','vendor','item','price','quantity','dc','cost','seconds','uses','market','retail','requiresKnowledge'])||
    q.dc||q.cost||q.retail===false||p.requiresKnowledge?.length||!s.world.entities[q.vendor].links?.some(l=>l.kind==='entity'&&l.id===source.location)||
    !['material','food'].includes(s.goods.items[q.item]?.kind)||s.goods.items[q.item].creationRecord||
    !['material','food'].includes(s.goods.items[p.item]?.kind))throw Error('invalid local supply order');
 if(!own(x,'recipe')){
  if(p.item!==q.item)throw Error('incompatible wholesale lot');
  return;
 }
 const r=s.goods.recipes[x.recipe];
 if(typeof x.recipe!=='string'||!own(s.goods.recipes,x.recipe)||!only(r,['inputs','outputs','tools','failure'])||
   p.item===q.item||!only(r.inputs,[q.item])||r.inputs[q.item]!==q.quantity||!only(r.outputs,[p.item])||
   !r.outputs[p.item]||!only(r.tools,[])||!only(r.failure,[])||s.goods.items[p.item].kind!=='food'||s.goods.items[q.item].kind!=='food')
  throw Error('invalid staple recipe');
}

export function validateCirculation(s){
 validateFortunes(s);
 const x=s.economy?.circulation;
 if(x===undefined)return;
 if(!only(x,['version','stallDutyPercent','retail','orders','books','enterprises'])||s.economy.currencyUnit!=='copper'||
    x.version!==1||!uint(x.stallDutyPercent)||x.stallDutyPercent>25||!record(x.retail)||!record(x.orders)||!record(x.books))
  throw Error('invalid commercial policy');
 validateRetail(s);validateWork(s);validateEnterprises(s);validateProduction(s);validateRoutes(s);
 validateNetworks(s);validateProcurement(s);validateAuctions(s);
 validateMobility(s);validateCareers(s);validateAppeals(s);validateDecisions(s);
 for(const [key,r] of Object.entries(x.orders))validateOrder(s,key,r);
 for(const [id,b] of Object.entries(x.books))if(!privateShop(s,id)||!only(b,fields)||fields.some(k=>!turnover(b[k]))||
    !uint(b.fraction)||b.fraction>99||BigInt(b.duties)>BigInt(b.revenue))throw Error('invalid shop accounts');
}

function sale(n,t,total,targetId){
 const x=n.economy.circulation,id=t.goods.vendor,b=n.economy.balances,book=account(n,id);
 add(book,'revenue',total);
 // A district with a working fiscal office takes its share from gross
 // takings, not a second charge on the buyer. Retain sub-copper fractions.
 const district=Object.keys(n.civilianSettlements??{}).find(k=>{
  const town=n.civilianSettlements[k];return town.location===t.location&&town.fiscal&&town.resident&&own(b,k);
 });
 let duty=0;
 const rate=district?dutyPercent(n,district):0;
 if(district&&rate){
  const assessed=BigInt(total)*BigInt(rate)+BigInt(book.fraction);
  const due=Number(assessed/100n);
  if(uint(b[district]+due)&&uint(b[id]-due)){
   duty=due;book.fraction=Number(assessed%100n);add(book,'duties',duty);
   b[id]-=duty;b[district]+=duty;
  }
 }
 replaceShift(n,targetId,total-duty);
 replenishCareers(n,id,total-duty,targetId);
 replenishWork(n,id,total-duty);
}

function restock(n,worker,vendor){
 const c=n.economy.circulation;
 for(const [id,x] of Object.entries(c.orders)){
  const t=n.targets[id],p=t.goods;if(p.vendor!==vendor||t.location!==n.actors[worker].location||annihilatedLocation(n,t.location))continue;
  const q=n.targets[x.source].goods,stock=n.goods.stocks[vendor],batch=x.recipe?n.goods.recipes[x.recipe].outputs[p.item]:q.quantity;
  if(!q.uses||q.requiresKnowledge?.some(k=>!n.actors[worker].knowledge.includes(k))||(stock[p.item]??0)+batch>c.retail[id].stockTarget)continue;
  const trade=prepareTrade(n,vendor,q);
  if(trade.reason)continue;
  // Protect other posted wages. Reject loss-making orders rather than
  // forcing a business to buy during a shortage.
  let reserved=0;
  for(const o of Object.values(n.targets)){
   const job=o.profession;
   if(job?.employer===vendor)reserved+=job.uses*maximumProfessionalWage(job);
  }
  if(n.economy.balances[vendor]+trade.coin<reserved||BigInt(marketPrice(n,p))*BigInt(batch)<BigInt(-trade.coin+1)*BigInt(p.quantity))continue;
  let plan;
  if(x.recipe){
   const next={...stock,[q.item]:(stock[q.item]??0)+q.quantity};
   const preview={...n,goods:{...n.goods,stocks:{...n.goods.stocks,[vendor]:next}}};
   plan=prepareRecipeBatch(preview,worker,x.recipe,1,vendor);
   if(plan.reason)continue;
  }
  applyTrade(n,vendor,trade);
  if(!standingQuote(n,x.source))q.uses--;
  n.targets[x.source].progress++;
  if(plan)applyRecipeBatch(n,worker,plan,true,vendor);
  add(account(n,vendor),'purchases',-trade.coin);
  sale(n,n.targets[x.source],-trade.coin,x.source);
  return;
 }
}

// Called exactly once after ordinary settlement. A repeat request reads its
// original receipt; neither a preview nor historical authoring reaches here.
export function settleCirculation(s,n,q,t,success,inventory,occupation){
 if(!n.economy?.circulation)return;
 let produced;
 const p=t?.goods,job=t?.profession;
 if(success&&p&&inventory?.coinDelta&&privateShop(n,p.vendor)&&(shopTrade(n,q.targetId)||inventory.tariff!==undefined)){
  if(p.kind==='buy'&&inventory.coinDelta<0)sale(n,t,-inventory.coinDelta,q.targetId);
  if(p.kind==='sell'&&inventory.coinDelta>0)add(account(n,p.vendor),'purchases',inventory.coinDelta+(inventory.tariff??0));
  if(p.kind==='buy'&&!n.targets[q.targetId].goods.uses&&p.quantity>1&&p.price===p.quantity&&
     n.goods.items[p.item]?.kind==='food')installRetail(n);
 }
 if(success&&job?.kind==='work'&&job.wage&&privateShop(n,job.employer)){
  add(account(n,job.employer),'payroll',job.wage+(occupation?.bonus??0));
  if(job.supportFor)restock(n,q.actorId,job.employer);else produced=produceAtWork(s,n,q);
 }
 if(success&&t?.enterprise&&q.inputs?.kind==='found'&&n.economy.circulation.enterprises?.mobility?.ventures?.[t.enterprise.vendor])
  restock(n,q.actorId,t.enterprise.vendor);
 settleBusinesses(s,n,q);
 if(Math.floor(n.time/86400)>Math.floor(s.time/86400)){advanceHouseholds(s,n);advanceStreams(s,n);}
 if(produced&&n.economy.circulation.enterprises?.networks)return {name:n.goods.items[produced.item].name,quantity:produced.quantity};
}

// One actor's own purse and *executable* local offers only. Names and
// quotes are supplied by the existing knowledge-filtered action planner.
export function spendingPower(s,id,options=[]){
 const budget=householdBudget(s,id);
 if(!budget)return;
 const wages=[],offers=[];
 for(const o of options){
  if(o.intent==='enterprise'&&['work-project','build-project','estate-service'].includes(o.inputs?.kind)&&o.coinDelta>0)wages.push({name:o.name,wage:o.coinDelta,seconds:o.seconds});
  if(o.intent==='work'&&o.wage>o.fee&&o.seconds>0)wages.push({name:o.name,wage:o.wage-o.fee,seconds:o.seconds});
  if(o.intent==='buy'&&o.price>0&&o.quantity>0&&shopTrade(s,o.targetId))offers.push({name:o.name,quantity:o.quantity,price:o.price});
 }
 const e=s.economy.circulation?.enterprises,auctions=[];
 if(e?.networks)for(const k of Object.keys(e.networks.auctions)){
  const item=auctionView(s,id,e.firms[k]);
  if(item)auctions.push({name:s.world.entities[k].name,...item});
 }
 return {reserve:budget.reserve,disposable:budget.disposable,wages,offers,holdings:businessView(s,id),
  ...(e?.political?{policy:economicPolicyView(s,id)}:{}),
  ...(e?.mobility?{finances:financialView(s,id),career:mobilityCareerView(s,id),strain:strainView(s,id),ventures:ventureView(s,id)}:{}),
  ...(e?.networks?{auctions,procurement:procurementView(s,id),freight:freightNotices(s,id)}:{}),
  capital:options.filter(o=>o.intent==='enterprise'&&!o.inputs?.province&&!o.inputs?.district&&!['save-coins','draw-savings','family-support','request-support'].includes(o.inputs?.kind)).map(({name,coinDelta})=>({name,coinDelta}))};
}
