// Input bids are ordinary shop purchases. Production, freight and employment
// keep their own inventories and clocks. No entitlement to a future payment
// arises from deciding to carry goods to an industrial buyer.
import {isDeepStrictEqual} from 'node:util';
import {targetValues} from './validation-targets.mjs';
import {businessCanBuy} from './enterprise-finance.mjs';
import {marketPrice,prepareTrade} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';
import {routeOpen} from './commercial-freight.mjs';
import {ordinaryIntegrity} from './item-functions.mjs';
import {householdBudget} from './household-economy.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,fields)=>record(x)&&Object.keys(x).every(k=>fields.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','prototype','constructor'].includes(x);
const enterprises=s=>s.economy?.circulation?.enterprises;
const registry=s=>enterprises(s)?.networks?.procurement;

// An import can bind its existing industrial quote. A local order instead
// creates a public counter, accepting any lawful source of the same input.
function listing(s,key,x){
 const e=enterprises(s),route=own(e.routes,key)?e.routes[key]:null;
 if(!validId(key)||!only(x,route?['job','batches']:['job','batches','item','price','quantity'])||
    !validId(x.job)||!own(e.production,x.job)||!positive(x.batches))throw Error('invalid procurement terms');
 const job=s.targets[x.job],p=job.profession,vendor=p.employer,r=s.goods.recipes[e.production[x.job].recipe];
 const lot=route?s.targets[route.source]?.goods:x;
 if(!lot||route?.resale||!validId(lot.item)||!own(r.inputs,lot.item)||
    !['material','food'].includes(s.goods.items[lot.item]?.kind)||
    !positive(lot.quantity)||!positive(route?route.price:x.price)||
    BigInt(lot.quantity)>BigInt(x.batches)*BigInt(r.inputs[lot.item]))throw Error('invalid procurement input');
 const t={location:job.location,progress:0,goods:{kind:'sell',item:lot.item,quantity:lot.quantity,
  vendor,price:route?route.price:x.price,uses:1,cost:0,dc:0,seconds:60}};
 return t;
}
function matches(s,key,t){
 const active=s.targets[key];
 return own(s.targets,key)&&isDeepStrictEqual(active,{...t,progress:active.progress})&&
  !standingQuote(s,key)&&!s.justiceActions?.[key]&&
  !Object.values(s.worldEventLaws??{}).some(x=>x.response===key)&&
  !targetValues(s).some(x=>x.warfare?.purchase===key);
}
function check(s,orders,adding){
 const e=enterprises(s),pairs=new Set(),created=[];
 for(const [key,x] of Object.entries(orders)){
  const t=listing(s,key,x),pair=t.goods.vendor+'/'+t.goods.item;
  if(pairs.has(pair))throw Error('duplicate procurement input');
  pairs.add(pair);
  if(own(adding,key)&&!own(e.routes,key)){
   if(own(s.targets,key)||Object.keys(e.routes).some(id=>s.targets[id].location===t.location&&
       s.targets[id].goods.item===t.goods.item))throw Error('procurement target collision');
   created.push([key,t]);
  }else if(!matches(s,key,t))throw Error('changed procurement terms');
 }
 return created;
}
export function installProcurement(s,orders){
 if(orders===undefined)return [];
 const m=registry(s);
 if(!record(m)||!record(orders)||Object.keys(orders).some(k=>own(m,k)))throw Error('invalid procurement orders');
 const entries=check(s,{...m,...orders},orders);
 for(const [key,t] of entries)s.targets[key]=t;
 Object.assign(m,structuredClone(orders));
 return entries.map(([id])=>id);
}
export function validateProcurement(s){
 if(!enterprises(s)?.networks)return;
 const m=registry(s);
 if(!record(m))throw Error('invalid procurement registry');
 check(s,m);
}
export const standingProcurement=(s,key)=>own(registry(s),key);

// Limit purchases by remaining paid jobs, actual room for the finished
// product, existing stock, equipment and all posted wages. A successful
// shift consumes material and may reopen an input bid. A sale of finished
// stock can free shelf space, but never grants another shift.
export function procurementOpen(s,p,price=p.price){
 const m=registry(s);
 if(!m||p.kind!=='sell')return true;
 for(const key in m){
  const t=s.targets[key];if(t.goods!==p)continue;
  const x=m[key],shift=s.targets[x.job].profession,e=enterprises(s),order=e.production[x.job];
  const r=s.goods.recipes[order.recipe],stock=s.goods.stocks[p.vendor],[[item,yieldCount]]=Object.entries(r.outputs);
  const space=BigInt(order.limit)-BigInt(stock[item]??0);
  if(space<BigInt(yieldCount)||annihilatedLocation(s,t.location))return false;
  let batches=BigInt(Math.min(shift.uses,x.batches));
  const room=space/BigInt(yieldCount);if(room<batches)batches=room;
  for(const [k,quantity] of Object.entries(r.tools)){
   if((stock[k]??0)<quantity)return false;
   const condition=ordinaryIntegrity(s,k),wear=s.goods.items[k].functionalProperties?.['durability-wear']??1;
   if(condition&&wear>0){
    const uses=(BigInt(condition.remaining)+BigInt(wear)-1n)/BigInt(wear);
    if(uses<batches)batches=uses;
   }
  }
  const next=BigInt(stock[p.item]??0)+BigInt(p.quantity);
  if(next>batches*BigInt(r.inputs[p.item])||next>BigInt(Number.MAX_SAFE_INTEGER)||
     !businessCanBuy(s,p.vendor,price,true))return false;
  if(own(e.routes,key))return true; // The route also applies its existing price and lot guards.
  for(const ask of targetValues(s)){
   const q=ask.goods;
   if(ask.location!==t.location||q?.kind!=='buy'||q.item!==p.item||!q.uses)continue;
   const floor=marketPrice(s,q,'lower');
   if(BigInt(price)*BigInt(q.quantity)>BigInt(floor)*BigInt(p.quantity))return false;
  }
  return true;
 }
 return true;
}
export function procurementView(s,id){
 const m=registry(s),a=s.actors[id],rows=[];
 if(!m||!a?.living?.health.hp||!own(s.goods?.stocks,id)||!own(s.economy.balances,id))return rows;
 for(const targetId of Object.keys(m)){
  const t=s.targets[targetId],p=t.goods;
  if(a.location!==t.location||!routeOpen(s,p,p.price,id))continue;
  rows.push({targetId,name:s.world.entities[p.vendor].name,item:s.goods.items[p.item].name,
   quantity:p.quantity,price:p.price});
 }
 return rows;
}

// A local merchant may answer an open bid with uncommitted goods already
// on hand. The existing freight planner owns sourcing and long journeys.
export function procurementGoals(s,id){
 const a=s.actors[id],n=a?.agency,policy=n?.livelihood,stock=s.goods?.stocks?.[id],goals=[];
 if(!registry(s)||!stock||a?.controller!=='world'||!n||!a.living?.health.hp||a.wildlife||
    s.lifecycles?.[id]?.death||!(a.career?.commerce||policy?.commerce?.length||policy?.sales?.length))return goals;
 for(const targetId of Object.keys(registry(s))){
  const t=s.targets[targetId],p=t.goods;
  if(t.location!==a.location||!stock[p.item]||n.goals.some(g=>!g.done&&
     (g.targetId===targetId||g.intent==='sell'&&s.targets[g.targetId]?.goods?.item===p.item)))continue;
  let reserve=policy?.stock?.[p.item]??0;
  if(s.goods.items[p.item].kind==='food'){
   const budget=householdBudget(s,id);if(!budget)continue;
   reserve+=1+budget.dependents;
  }
  if(stock[p.item]-reserve<p.quantity||prepareTrade(s,id,p).reason)continue;
  goals.push({id:targetId,targetId,intent:'sell',source:'commerce',motive:'duty',priority:60,repeat:true,done:false});
 }
 return goals;
}
