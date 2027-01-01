import {targetValues} from './validation-targets.mjs';
// Reuse the existing trade and stock owners. An ordinary shop quote is a
// standing permission to trade *available* stock, never a supply of stock.
import {createHash} from 'node:crypto';
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const terms=['kind','vendor','item','quantity','price','cost','seconds','uses','dc','requiresKnowledge','retail'];
const enabled=s=>s.economy?.circulation?.version===1;
const limit=Math.floor(Number.MAX_SAFE_INTEGER/2);
function ordinary(s,t){
 const p=t?.goods;
 // Bulk discounts below one copper per unit and premium terms are
 // individually authored. A single-unit resale cannot safely round those.
 if(!p||!['buy','sell'].includes(p.kind)||p.cost!==0||p.dc!==0||p.price>limit||p.retail===false||
    p.kind==='buy'&&p.price<p.quantity||
    !only(t,['location','progress','goods'])||!only(p,terms))return false;
 const owner=s.world?.entities?.[p.vendor],item=s.goods?.items?.[p.item];
 // Named objects, special commissions, contracts and constrained supply
 // offers keep their own terms. Only the shop's own notices may gate retail.
 return ['market','shop'].includes(owner?.kind)&&owner.links?.some(x=>x.kind==='entity'&&x.id===t.location)&&
  (!p.requiresKnowledge||Array.isArray(p.requiresKnowledge)&&p.requiresKnowledge.every(k=>s.world.facts[k]?.entityId===p.vendor))&&
  ['food','material','tool'].includes(item?.kind)&&only(item,['name','kind','functionalProperties'])&&
  (p.retail===true||p.uses>=2);
}
function reserved(s){
 const ids=new Set(Object.values(s.worldEventLaws??{}).map(x=>x.response));
 for(const t of targetValues(s,'warfare'))if(t.warfare?.purchase)ids.add(t.warfare.purchase);
 return ids;
}
// Freight and procurement each validate many listings against one set of
// reservations. Build the exclusions at first use, inside that check only.
// A new posting or a later validation always starts with current terms.
export function reservedCounters(s){
 let blocked;
 return key=>(blocked??=reserved(s)).has(key);
}
const defaults=(s,p)=>({stockTarget:Math.min(limit,Math.max(p.quantity,s.goods.stocks[p.vendor]?.[p.item]??0))});
export function installRetail(s){
 if(!enabled(s)||!s.goods)return [];
 const policies=s.economy.circulation.retail??={},blocked=reserved(s),added=[];
 const stocked=new Set(),past=[];
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.goods;if(!p||blocked.has(id))continue;
  if(p.kind==='buy'&&p.uses)stocked.add(p.vendor+'/'+p.item);
  if(ordinary(s,t)&&p.uses){policies[id]??=defaults(s,p);continue;}
  // A completed bundle of ordinary food at a public stall can establish
  // a per-serving price. Never extend the original order or a discounted
  // bundle, protected good, service ticket, or sale with access conditions.
  if(p.kind==='buy'&&!p.uses&&t.progress>0&&p.quantity>1&&p.price===p.quantity&&
     !own(p,'retail')&&!own(p,'requiresKnowledge')&&s.goods.items?.[p.item]?.kind==='food'&&
     s.goods.stocks?.[p.vendor]?.[p.item]>=p.quantity&&ordinary(s,{...t,goods:{...p,retail:true}}))past.push([id,t]);
 }
 for(const [source,t] of past){
  const p=t.goods,pair=p.vendor+'/'+p.item;if(stocked.has(pair))continue;
  const key='retail-'+createHash('sha256').update(source).digest('hex').slice(0,32);
  if(own(s.targets,key))throw Error('retail listing collision');
  const goods={...p,quantity:1,price:1,uses:1,retail:true};
  s.targets[key]={location:t.location,progress:0,goods};
  policies[key]=defaults(s,goods);stocked.add(pair);added.push(key);
 }
 return added;
}

export function validateRetail(s){
 const policies=s.economy?.circulation?.retail;
 if(policies===undefined)return;
 if(!enabled(s)||!record(policies))throw Error('invalid retail registry');
 const blocked=reserved(s);
 for(const [id,x] of Object.entries(policies)){
  const t=s.targets[id];
  if(!own(s.targets,id)||blocked.has(id)||!ordinary(s,t)||!t.goods.uses||
     !only(x,['stockTarget'])||!Number.isSafeInteger(x.stockTarget)||x.stockTarget<1||x.stockTarget>limit)
   throw Error('invalid retail listing');
 }
}

// Match by registered identity. A private exchange or a lookalike recipe
// must never inherit a shop's price, even with identical item and quantity.
export function retailMarket(s,p){
 if(!enabled(s)||!['buy','sell'].includes(p.kind))return;
 const policies=s.economy.circulation.retail;
 for(const id in policies){
  const t=s.targets[id];if(t?.goods!==p)continue;
  return {location:t.location,stockTarget:policies[id].stockTarget,minPercent:80,maxPercent:160,
   ...(s.goods.items[p.item].kind==='food'?{seasonPercent:{winter:125,autumn:80}}:{})};
 }
}
export function standingQuote(s,id){return enabled(s)&&own(s.economy.circulation.retail,id);}

// A public sale can fund a shop even when its price or number of lots
// has already been agreed. Keep those terms entirely within the goods law.
export function shopTrade(s,id){
 if(standingQuote(s,id))return true;
 const t=s.targets[id],p=t?.goods;
 return enabled(s)&&p&&['buy','sell'].includes(p.kind)&&p.retail!==false&&
  only(t,['location','progress','goods'])&&only(p,[...terms,'market'])&&
  (s.economy.circulation.enterprises?['market','shop','site','business']:['market','shop']).includes(s.world?.entities?.[p.vendor]?.kind)&&!reserved(s).has(id);
}

// Round ordinary prices to the nearest copper (one missing cup shouldn't
// double the price). Bound bids by the cheapest local standing ask at its
// lowest price, including differently sized lots and other local stalls.
export function retailTotal(s,p,market,adjusted){
 const base=BigInt(p.price),floor=(base*80n+99n)/100n;
 let total=(base*adjusted+50n)/100n;
 if(total<floor)total=floor;
 if(p.kind==='sell'){
  for(const id in s.economy.circulation.retail){
   const t=s.targets[id],ask=t.goods;
   if(ask.kind!=='buy'||ask.item!==p.item||t.location!==market.location)continue;
   const minAsk=(BigInt(ask.price)*80n+99n)/100n;
   const max=minAsk*BigInt(p.quantity)/BigInt(ask.quantity);
   if(total>max)total=max;
  }
 }
 return Number(total||1n);
}
