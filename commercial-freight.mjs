import {targetValues} from './validation-targets.mjs';
import {importAllowed,freightPermitted} from './trade-policy.mjs';
import {householdBudget} from './household-economy.mjs';
import {procurementOpen} from './production-networks.mjs';
import {closedBusiness,managedBusiness} from './business-resolution.mjs';
// Public destination orders are ordinary goods targets. Travellers carry their
// own stock, choose a route and bear the risk of the buyer filling its shelves.
import {isDeepStrictEqual} from 'node:util';
import {annihilatedLocation} from './world-scope.mjs';
import {marketPrice} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';
import {businessCanBuy} from './enterprise-finance.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(x,fields)=>record(x)&&Object.keys(x).every(k=>fields.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const network=s=>s.economy?.circulation?.enterprises;
const eligible=['market','shop','site','business'];
const resaleKey=key=>key+'-retail';

// A single invocation checks many pairs of counters against the same
// registry. Installations add their listings only after every pair passes.
// Keep the exclusions local to this pass so later orders see new reservations.
function reservedCounters(s){
 let keys;
 return key=>{
  if(!keys){
   keys=new Set();
   for(const rule of Object.values(s.worldEventLaws??{}))keys.add(rule.response);
   for(const t of targetValues(s))if(t.warfare)keys.add(t.warfare.purchase);
  }
  return keys.has(key);
 };
}

function publicCounter(s,key,reserved){
 const t=s.targets[key],p=t?.goods,f=network(s).firms,entity=s.world?.entities?.[p?.vendor];
 if(!own(s.targets,key)||!only(t,['location','progress','goods'])||
    !only(p,['kind','cost','seconds','uses','quantity','item','vendor','dc','price','tradeStudy','retail','market'])||
    p.kind!=='buy'||p.cost!==0||p.dc!==0||p.retail===false||!positive(p.price)||!positive(p.quantity)||
    !own(f,p.vendor)||!eligible.includes(entity?.kind)||!own(s.goods.stocks,p.vendor)||!own(s.economy.balances,p.vendor)||
    own(s.actors,p.vendor)||own(s.organisations,p.vendor)||own(s.militaryDepots,p.vendor)||own(s.civilianSettlements,p.vendor)||
    s.justiceActions?.[key]||reserved(key))return false;
 // A guild shop may be registered through its public guildhall.
 const local=l=>l.kind==='entity'&&l.id===t.location;
 return entity.links?.some(l=>local(l)||l.kind==='entity'&&s.world.entities[l.id]?.kind==='guild'&&s.world.entities[l.id].links.some(local));
}

// Check that a road exists at the time the notice is agreed. Interruptions
// later leave the contract in place. Actual travel always uses the actor's
// ordinary movement and permission checks, including any subsequent closure.
function connected(s,from,to){
 const roads=new Map();
 for(const t of Object.values(s.targets)){
  if(!t.travel||t.travel.concealed||t.travel.knowledge||t.travel.requiresCompletion||t.travel.rift||
    !only(t,['location','progress','travel'])||annihilatedLocation(s,t.location)||
    annihilatedLocation(s,t.travel.to))continue;
  if(!roads.has(t.location))roads.set(t.location,[]);
  roads.get(t.location).push(t.travel.to);
 }
 const seen=new Set([from]);
 for(const here of seen)for(const next of roads.get(here)??[]){
  if(next===to)return true;
  seen.add(next);
 }
 return false;
}

function terms(s,key,r,reserved){
 if(!id(key)||!only(r,['source','outlet','limit','price','resale'])||!id(r.source)||!id(r.outlet)||
    !publicCounter(s,r.source,reserved)||!publicCounter(s,r.outlet,reserved)||!positive(r.limit)||!positive(r.price)||
    own(r,'resale')&&(!id(resaleKey(key))||!positive(r.resale)||r.resale<=r.price||
     r.resale>Math.floor(Number.MAX_SAFE_INTEGER/2)||r.limit>Math.floor(Number.MAX_SAFE_INTEGER/2)))throw Error('invalid commercial route');
 const source=s.targets[r.source],outlet=s.targets[r.outlet],{item,quantity}=source.goods;
 const definition=s.goods.items[item],vendor=outlet.goods.vendor,location=outlet.location;
 if(location===source.location||vendor===source.goods.vendor||r.limit<quantity||
    !['material','food','tool'].includes(definition?.kind)||
    !only(definition,['kind','name','material','functionalProperties']))throw Error('invalid commercial cargo');
 const lot={item,quantity,vendor,cost:0,seconds:60,dc:0,uses:1};
 const listings={[key]:{location,goods:{...lot,kind:'sell',price:r.price}}};
 // The destination sells only what it actually holds. Industrial buyers
 // may omit this counter and consume deliveries in a paid production order.
 if(r.resale)listings[resaleKey(key)]={location,goods:{...lot,kind:'buy',price:r.resale,
  market:{location,stockTarget:r.limit,minPercent:100,maxPercent:140}}};
 return listings;
}
export function installRoutes(s,orders){
 if(orders===undefined)return [];
 const e=network(s);
 if(!record(e?.routes)||!record(orders))throw Error('invalid commercial routes');
 const added=[],demand=new Set(),reserved=reservedCounters(s);
 for(const [key,r] of Object.entries(orders)){
  const listings=terms(s,key,r,reserved),{location,goods:p}=listings[key],source=s.targets[r.source];
  const pair=location+'/'+p.item;
  if(own(e.routes,key)||demand.has(pair)||Object.keys(listings).some(k=>own(s.targets,k)||added.some(([other])=>other===k))||!source.goods.uses||!s.targets[r.outlet].goods.uses||
     !connected(s,source.location,location)||Object.values(s.targets).some(t=>t.location===location&&
       t.goods?.item===p.item&&t.goods.uses&&['buy','sell'].includes(t.goods.kind)))throw Error('unavailable or competing commercial route');
  demand.add(pair);
  for(const [k,t] of Object.entries(listings))added.push([k,{...t,progress:0}]);
 }
 for(const [k,t] of added)s.targets[k]=t;
 Object.assign(e.routes,structuredClone(orders));
 return added.map(([k])=>k);
}
export function validateRoutes(s){
 const e=network(s);if(!e)return;
 if(!record(e.routes))throw Error('invalid commercial routes');
 const demand=new Set(),reserved=reservedCounters(s);
 for(const [key,r] of Object.entries(e.routes)){
  const listings=terms(s,key,r,reserved),bid=listings[key],pair=bid.location+'/'+bid.goods.item;
  if(demand.has(pair))throw Error('duplicate destination order');
  demand.add(pair);
  for(const [k,t] of Object.entries(listings)){
   const active=s.targets[k];
   if(!active||!isDeepStrictEqual(active,{...t,progress:active.progress})||standingQuote(s,k))
    throw Error('changed commercial terms');
  }
 }
}

export function standingRoute(s,key){
 const routes=network(s)?.routes;
 if(!routes||typeof key!=='string')return false;
 return own(routes,key)||key.endsWith('-retail')&&!!routes[key.slice(0,-7)]?.resale;
}

// The buyer can still pay for real goods brought from elsewhere after
// the supplier sells out. No credit, extra coins or cargo appear in transit.
export function routeOpen(s,p,price=p.price,id){
 if(!importAllowed(s,p,price,id))return false;
 if(!procurementOpen(s,p,price))return false;
 const routes=network(s)?.routes;
 if(!routes||p.kind!=='sell')return true;
 for(const key in routes){
  const t=s.targets[key];
  if(t.goods!==p)continue;
  const held=s.goods.stocks[p.vendor][p.item]??0;
  if(annihilatedLocation(s,t.location)||held>routes[key].limit-p.quantity)return false;
  // A closed workshop does not keep placing orders for a finished job.
  if(!routes[key].resale){
   let linked=false,needed=0n;
   for(const [job,order] of Object.entries(network(s).production??{})){
    const shift=s.targets[job]?.profession,units=s.goods.recipes[order.recipe]?.inputs?.[p.item];
    if(shift?.employer!==p.vendor||!units)continue;
    linked=true;needed+=BigInt(units)*BigInt(shift.uses);
   }
   if(linked&&BigInt(held)+BigInt(p.quantity)>needed)return false;
  }
  for(const [k,x] of Object.entries(s.targets)){
   // A later local quote must never enable a profitable local reversal.
   const ask=x.goods;
   if(x.location!==t.location||ask?.item!==p.item)continue;
   if(ask.kind==='sell'&&k!==key&&ask.uses)return false;
   if(ask.kind!=='buy')continue;
   const minimum=ask.market||standingQuote(s,k)?marketPrice(s,ask,'lower'):ask.price;
   if(BigInt(price)*BigInt(ask.quantity)>BigInt(minimum)*BigInt(p.quantity))return false;
  }
  // Even an exchange without public capital offers must protect the
  // wages posted before taking on this new destination order.
  return businessCanBuy(s,p.vendor,price,true);
 }
 return true;
}

// Public requests at a merchant's established supplier can supplement an
// existing trade. Use conservative remote prices only. A viable earlier
// commitment remains the higher priority. No private holdings are exposed.
export function routeGoals(s,id){
 const routes=network(s)?.routes,a=s.actors[id],policy=a?.agency?.livelihood;
 if(!routes||!policy?.commerce?.length||a.controller!=='world'||!a.living.health.hp)return [];
 const result=[];
 for(const [key,r] of Object.entries(routes)){
  if(!freightPermitted(s,id,key))continue;
  const known=policy.commerce.find(x=>x.buy===r.source);
  if(!known||!a.knowledge.includes(policy.opportunities[r.source]))continue;
  const source=s.targets[r.source],bid=s.targets[key],p=source.goods;
  if(managedBusiness(s,bid.goods.vendor)||annihilatedLocation(s,source.location)||annihilatedLocation(s,bid.location))continue;
  const carrying=(s.goods.stocks[id][p.item]??0)-(policy.stock[p.item]??0)>=p.quantity;
  if(!carrying){
   if(closedBusiness(s,p.vendor)||!p.uses||a.location!==source.location)continue;
   const cost=marketPrice(s,p);
   if(r.price-cost<known.margin||s.economy.balances[id]-cost<policy.coinReserve)continue;
  }else if(a.location===bid.location&&!routeOpen(s,bid.goods,bid.goods.price,id))continue;
  const targetId=carrying?key:r.source,intent=carrying?'sell':'buy';
  if(a.agency.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===intent)||result.some(g=>g.targetId===targetId))continue;
  result.push({id:targetId,targetId,source:'commerce',intent,motive:'duty',priority:carrying?60:40,repeat:true,done:false});
 }
 return result;
}

// Public terms seen at a supplier are indicative. Do not disclose the
// buyer's remote stock, private books or ability to pay on arrival.
export function freightNotices(s,id){
 const e=network(s),a=s.actors[id];
 if(!e?.networks||!a?.living?.health.hp||annihilatedLocation(s,a.location))return [];
 const rows=[];
 for(const [key,r] of Object.entries(e.routes)){
  if(!freightPermitted(s,id,key))continue;
  const t=s.targets[r.source],p=t.goods;
  if(t.location!==a.location||!p.uses||closedBusiness(s,p.vendor)||annihilatedLocation(s,s.targets[key].location))continue;
  rows.push({item:s.goods.items[p.item].name,quantity:p.quantity,price:r.price,
   buyer:s.world.entities[s.targets[key].goods.vendor].name,source:r.source,targetId:key});
 }
 return rows;
}

// An experienced haulier may add a different public cargo at a familiar
// supplier. Continue a journey only for a lot the trader actually purchased.
// A standing commitment, an absence of spare funds or a thin margin wins out.
export function additionalCargo(s,id){
 const e=network(s),a=s.actors[id],n=a?.agency,policy=n?.livelihood,stock=s.goods?.stocks?.[id];
 if(!e?.networks||!stock||a.controller!=='world'||!policy?.commerce?.length||!a.living?.health.hp||
    n.goals.some(g=>!g.done&&['buy','sell','deliver-freight'].includes(g.intent)))return [];
 const goals=[],budget=householdBudget(s,id);
 if(!budget)return goals;
 for(const [key,r] of Object.entries(e.routes)){
  if(!freightPermitted(s,id,key))continue;
  const t=s.targets[r.source],p=t.goods,bid=s.targets[key];
  if(policy.commerce.some(x=>x.buy===r.source||s.targets[x.buy].goods.item===p.item))continue;
  const partner=policy.commerce.find(x=>a.knowledge.includes(policy.opportunities[x.buy])&&
   s.targets[x.buy].location===t.location&&s.targets[x.buy].goods.vendor===p.vendor);
  if(!partner||annihilatedLocation(s,t.location)||annihilatedLocation(s,bid.location))continue;
  const held=(stock[p.item]??0)-(policy.stock[p.item]??0);
  const last=n.memory.findLast(m=>m.actorId===id&&m.outcome==='success'&&
   (m.intent==='buy'||m.intent==='sell')&&s.targets[m.targetId]?.goods?.item===p.item);
  const carrying=held>=p.quantity&&last?.intent==='buy'&&last.targetId===r.source;
  if(carrying){
   if(a.location===bid.location&&!routeOpen(s,bid.goods,bid.goods.price,id))continue;
  }else{
   if(a.location!==t.location||held>0||!p.uses||closedBusiness(s,p.vendor)||
      (s.goods.stocks[p.vendor][p.item]??0)<p.quantity||budget.shortfall||
      n.memory.some(m=>m.actorId===id&&m.intent==='buy'&&s.time-m.time<3600))continue;
   const cost=marketPrice(s,p);
   if(cost>budget.disposable||r.price-cost<partner.margin)continue;
  }
  const targetId=carrying?key:r.source;
  if(!goals.some(g=>g.targetId===targetId))goals.push({id:targetId,targetId,intent:carrying?'sell':'buy',
   source:'commerce',motive:'duty',priority:carrying?58:32,repeat:true,done:false});
 }
 return goals;
}
