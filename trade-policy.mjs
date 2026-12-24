// Import policy attaches to a public destination order. Carrying, giving,
// buying locally and settling a private exchange never constitute imports.
import {dailyCivilian} from './civilian-economy.mjs';
import {businessCanBuy} from './enterprise-finance.mjs';
import {authority,authorised,districtAt,districtLocation,jurisdiction,localActor} from './political-economy.mjs';
import {localDesk} from './family-support.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {ownerAt} from './military-territory.mjs';

const day=86400,term=7*day;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(x,ks)=>record(x)&&Object.keys(x).every(k=>ks.includes(k));
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const validRate=x=>uint(x)&&x<=25;
const enterprises=s=>s.economy?.circulation?.enterprises;
const policy=s=>enterprises(s)?.political;
const trade=(s,d)=>jurisdiction(s,d)?.trade;
const publicOrder=(s,t)=>t?.goods?.kind==='sell'&&!t.secret&&!t.opportunity&&!t.goods.institution&&
 !t.goods.creationSupply&&!t.goods.medicineSupply&&!t.goods.huntContract&&!own(s.actors,t.goods.vendor);

// Include older long-distance merchant trades as well as standing industrial
// and resale orders. A second bid for the same cargo at the same destination
// cannot evade a rule by changing the buyer or the lot size.
function lanes(s,district){
 const location=districtLocation(s,district),rows=new Map();
 function add(route,source){
  const a=s.targets[source],t=s.targets[route];
  if(!a||!publicOrder(s,t)||t.location!==location||a.location===location||rows.has(route)||
     a.goods?.kind!=='buy'||a.goods.item!==t.goods.item||a.goods.quantity!==t.goods.quantity||
     a.secret||a.opportunity||a.goods.requiresKnowledge?.length||t.goods.requiresKnowledge?.length)return;
  const from=districtAt(s,a.location);
  rows.set(route,{route,district,sourceLocation:a.location,item:t.goods.item,quantity:t.goods.quantity,
   origin:(from&&authority(s,from))??ownerAt(s,a.location)});
 }
 for(const [route,r] of Object.entries(enterprises(s).routes??{}))add(route,r.source);
 for(const a of Object.values(s.actors))for(const r of a.agency?.livelihood?.commerce??[])add(r.sell,r.buy);
 return rows;
}
function importLane(s,p,known){
 if(!policy(s)||p?.kind!=='sell'||own(s.actors,p.vendor))return;
 // Most districts have no active tariff or route order. Keep ordinary
 // trade independent of the number of characters in that case.
 const {districts,ports}=policy(s);
 function regulates(entries){
  for(const k in entries){
   const t=entries[k].trade;
   if(t.percent||t.orders&&Object.keys(t.orders).length)return true;
  }
  return false;
 }
 if(!regulates(districts)&&!regulates(ports))return;
 let alternate=false;
 function consider(k){
  const t=s.targets[k];
  if(t?.goods?.item!==p.item||!publicOrder(s,t))return;
  const d=districtAt(s,t.location);
  if(!d||!authority(s,d))return;
  const book=trade(s,d);
  if(!book.percent&&!book.orders)return;
  if(t.goods===p)return lanes(s,d).get(k);
  alternate=true;
 }
 for(const k in enterprises(s).routes){
  const row=consider(k);if(row)return row;
 }
 for(const a of Object.values(s.actors))for(const r of a.agency?.livelihood?.commerce??[]){
  const row=consider(r.sell);if(row)return row;
 }
 if(!alternate)return;
 const t=known?s.targets[known]:Object.values(s.targets).find(x=>x.goods===p);
 if(!publicOrder(s,t))return;
 const d=districtAt(s,t.location);
 if(d&&authority(s,d))return [...lanes(s,d).values()].find(x=>x.item===p.item);
}
function parties(s,row){
 const to=authority(s,row.district),from=row.origin;
 // Both the actual civic parties and their governing powers can maintain
 // accords. A local franchise never grants powers over the larger state.
 const origin=jurisdictionAt(s,row.sourceLocation)?.controller;
 const destination=jurisdictionAt(s,districtLocation(s,row.district))?.controller;
 const pair=(x,a,b)=>a&&b&&a!==b&&((x.from===a&&x.to===b)||(x.from===b&&x.to===a));
 return x=>pair(x,from,to)||pair(x,origin,destination);
}
function protectedTrade(s,row){
 const match=parties(s,row);
 return Object.values(s.politics?.treaties??{}).some(t=>t.status==='active'&&['trade','alliance'].includes(t.kind)&&match(t));
}
function lowFood(s,district){
 const town=s.civilianSettlements?.[district];
 return !!town&&(s.goods.stocks[district][town.food]??0)<dailyCivilian(town).need*3;
}
function relief(s,{district,item}){
 return s.civilianSettlements?.[district]?.food===item&&lowFood(s,district);
}
function suspended(s,row){
 return protectedTrade(s,row)||relief(s,row)||s.civilianSettlements?.[row.district]?.governance?.grievances>=60;
}
function restriction(s,row){
 const rule=trade(s,row.district).orders?.[row.route];
 if(!rule||rule.issued+term<=s.time||rule.by!==authority(s,row.district)||suspended(s,row))return;
 return rule;
}
function permitted(s,id,row){
 if(!row)return true;
 const rule=restriction(s,row);
 return !rule||rule.kind==='charter'&&own(s.organisations?.[rule.organisation]?.members,id);
}
export function freightPermitted(s,id,k){
 return permitted(s,id,importLane(s,s.targets[k]?.goods,k));
}
function assessment(s,row,price){
 if(!row)return;
 const t=trade(s,row.district);
 if(!t.percent||protectedTrade(s,row)||relief(s,row))return;
 // Carry fractional copper between shipments, even across policy changes.
 const due=BigInt(price)*BigInt(t.percent)+BigInt(t.fraction??0);
 return {district:row.district,percent:t.percent,amount:Number(due/100n),fraction:Number(due%100n)};
}
export function importCharge(s,p,price=p.price){
 return assessment(s,importLane(s,p),price);
}
export function importAllowed(s,p,price=p.price,id){
 const row=importLane(s,p);
 if(!permitted(s,id,row))return false;
 const charge=assessment(s,row,price);
 if(!charge)return true;
 const b=s.economy.balances,total=price+charge.amount;
 return uint(total)&&b[p.vendor]>=total&&uint(b[charge.district]+charge.amount)&&
  p.vendor!==charge.district&&id!==charge.district&&businessCanBuy(s,p.vendor,total,true);
}
export function settleImport(s,vendor,{district,amount,fraction}){
 const t=trade(s,district),b=s.economy.balances;
 b[vendor]-=amount;b[district]+=amount;
 t.fraction=fraction;t.collected=String(BigInt(t.collected??'0')+BigInt(amount));
}

export function validTradeInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!key(x?.district))return false;
 if(x.kind==='set-tariff')return only(x,['kind','district','percent'])&&validRate(x.percent);
 if(!key(x.route))return false;
 if(x.kind==='charter-route')return only(x,['kind','district','route','organisation'])&&key(x.organisation);
 return ['embargo-route','reopen-route'].includes(x.kind)&&only(x,['kind','district','route']);
}
function tradingBody(s,district,k){
 const v=s.world.entities[k];
 return key(k)&&own(s.organisations,k)&&['guild','company','merchant-house','craft-association'].includes(v?.kind)&&
  v.links.some(x=>x.kind==='entity'&&x.id===districtLocation(s,district));
}
function charterable(s,id,district,k){
 const o=s.organisations?.[k];
 return tradingBody(s,district,k)&&k!==authority(s,district)&&!own(o.members,id)&&
  Object.keys(o.members).some(m=>s.actors[m]?.living?.health.hp>0&&!s.lifecycles?.[m]?.death);
}
function proposal(s,id,x,rows){
 const {district,route,kind,percent,organisation}=x,t=trade(s,district);
 if(kind==='set-tariff'){
  if(!rows.size||percent===(t.percent??0)||percent>(t.percent??0)&&lowFood(s,district)||
     percent>0&&own(t,'changedAt')&&s.time-t.changedAt<day)return;
  return 'Set import duty to '+percent+'%';
 }
 const row=rows.get(route);
 if(!row)return;
 const item=s.goods.items[row.item].name,rule=t.orders?.[route];
 if(kind==='reopen-route')return rule&&rule.issued+term>s.time?'Reopen '+item+' orders':undefined;
 if(rule&&rule.issued+term>s.time||!uint(s.time+term+600)||suspended(s,row))return;
 if(kind==='embargo-route')return 'Suspend '+item+' orders for seven days';
 if(charterable(s,id,district,organisation))return 'Reserve '+item+' orders for '+s.world.entities[organisation].name+' for seven days';
}
export function tradeChoices(s,id,district){
 if(!policy(s)||!authorised(s,id,district))return [];
 const rows=lanes(s,district),out=[];
 function add(x){
  if(proposal(s,id,x,rows))out.push(x);
 }
 for(const percent of [0,5,10,15,20,25])add({kind:'set-tariff',district,percent});
 for(const route of rows.keys()){
  add({kind:'reopen-route',route,district});
  add({kind:'embargo-route',route,district});
  for(const organisation of Object.keys(s.organisations))add({kind:'charter-route',route,organisation,district});
 }
 return out;
}
export function prepareTradePolicy(s,q,t){
 const id=q.actorId,fail={reason:'trade-policy-unavailable'};
 if(!policy(s)||!validTradeInputs(q)||!t?.enterprise?.personal||t!==s.targets[q.targetId]||
    q.targetId!==localDesk(s,id))return fail;
 const {district}=q.inputs;
 if(!authorised(s,id,district))return fail;
 const summary=proposal(s,id,q.inputs,lanes(s,district));
 return summary?{...q.inputs,by:authority(s,district),summary,coinDelta:0,action:{seconds:600,cost:0,dc:0}}:fail;
}
export function applyTradePolicy(n,q,p){
 const {district,kind,route,organisation,by,percent}=p,t=trade(n,district);
 if(kind==='set-tariff'){t.percent=percent;t.changedAt=n.time;}
 else if(kind==='reopen-route')delete t.orders[route];
 else{
  t.orders??={};
  t.orders[route]={issued:n.time,by,...(kind==='embargo-route'?{kind:'embargo'}:{kind:'charter',organisation})};
 }
 return {kind,name:p.summary,coinDelta:0,district};
}
// An official can favour a current local sponsor only if it has a carrier
// already trading this cargo. No automatic grant accompanies sponsorship.
function preferredCarrier(s,id,district,row){
 const p=s.actors[id].agency?.personality;
 if(!p||p.ambition<75||p.compassion>35||s.goods.items[row.item].kind==='food')return;
 const sponsors=jurisdiction(s,district).influence?.sponsors;
 for(const [org,at] of Object.entries(sponsors??{})){
  if(at+term<=s.time||!charterable(s,id,district,org))continue;
  const route=enterprises(s).routes[row.route];
  for(const member of Object.keys(s.organisations[org].members)){
   const a=s.actors[member];
   if(a?.living?.health.hp&&a.agency?.livelihood?.commerce?.some(r=>r.sell===row.route||r.buy===route?.source))return org;
  }
 }
}
export function tradeGoals(s,id,district){
 if(!policy(s)||!authorised(s,id,district))return [];
 const rows=lanes(s,district),t=trade(s,district),town=s.civilianSettlements?.[district];
 const picks=[];
 function add(x){if(proposal(s,id,x,rows))picks.push(x);}
 for(const row of rows.values()){
  const route=row.route,hostile=s.politics?.rivalries?.some(parties(s,row));
  if(t.orders?.[route]&&!restriction(s,row))add({kind:'reopen-route',district,route});
  else if(hostile&&s.goods.items[row.item].kind!=='food')add({kind:'embargo-route',district,route});
  else if(!picks.length&&!restriction(s,row)){
   const organisation=preferredCarrier(s,id,district,row);
   if(organisation)add({kind:'charter-route',district,route,organisation});
  }
 }
 if(lowFood(s,district)||town?.governance?.grievances>=50)add({kind:'set-tariff',district,percent:0});
 else if(s.economy.balances[district]<(town?.fiscal?.reserveCoins??10)&&!t.percent&&
    [...rows.values()].some(row=>!protectedTrade(s,row)))add({kind:'set-tariff',district,percent:5});
 return picks;
}
export function tradeView(s,id,district){
 if(!policy(s)||!localActor(s,id,district))return;
 const t=trade(s,district),routes=[];
 for(const row of lanes(s,district).values()){
  const rule=restriction(s,row);
  routes.push({item:s.goods.items[row.item].name,quantity:row.quantity,
   status:rule?.kind??(protectedTrade(s,row)?'treaty':relief(s,row)?'relief':'open'),
   ...(rule?{until:rule.issued+term}:{}),...(rule?.organisation?{organisation:s.world.entities[rule.organisation].name}:{})});
 }
 return {tariffPercent:t.percent??0,customsReceived:t.collected??'0',routes};
}
export function validateTradePolicy(s){
 const p=policy(s);
 if(!p)return;
 const stamp=x=>uint(x)&&x<=s.time;
 for(const [district,{trade:t}] of Object.entries({...p.districts,...p.ports})){
  if(!only(t,['percent','changedAt','orders','fraction','collected'])||
     (own(t,'percent')||own(t,'changedAt'))&&(!validRate(t.percent)||!stamp(t.changedAt))||
     (own(t,'fraction')||own(t,'collected'))&&(!own(t,'percent')||!uint(t.fraction)||t.fraction>=100||
      typeof t.collected!=='string'||!/^(0|[1-9][0-9]{0,39})$/.test(t.collected))||
     own(t,'orders')&&!record(t.orders))throw Error('invalid import policy');
  if(!t.orders)continue;
  const rows=lanes(s,district);
  for(const [route,r] of Object.entries(t.orders)){
   if(!rows.has(route)||!only(r,['issued','by','kind','organisation'])||!stamp(r.issued)||!uint(r.issued+term)||
      !key(r.by)||!own(s.organisations,r.by)||!['embargo','charter'].includes(r.kind)||
      (r.kind==='embargo'?own(r,'organisation'):!tradingBody(s,district,r.organisation)||r.organisation===r.by))throw Error('invalid import restriction');
  }
 }
}
