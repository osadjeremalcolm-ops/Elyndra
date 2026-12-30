import {targetValues} from './validation-targets.mjs';
import {maximumProfessionalWage} from './economic-funding.mjs';
// Tenders do not reserve stock or public cash. Only delivery against a live
// countersignature transfers either, under the supplier's own action.
import {authority,authorised,localActor,politicalEconomy} from './political-economy.mjs';
import {localDesk} from './family-support.mjs';
import {institutionalStockAt,localInstitutionalStorage} from './institutional-freight.mjs';
import {householdBudget} from './household-economy.mjs';
import {populationAdult} from './population.mjs';
import {civicJusticeImpact,dailyCivilian} from './civilian-economy.mjs';

const week=7*86400,grant=3;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const entries=o=>Object.entries(o??{});
const register=(s,k)=>own(politicalEconomy(s)?.districts,k)?politicalEconomy(s).districts[k].influence:undefined;
const terms=x=>int(x.quantity,1,8)&&int(x.price,1,3*x.quantity)&&int(x.kickback,0,Math.floor(x.price/2));
const labels={'offer-provisions':'Submit provision tender','approve-provisions':'Approve provision tender',
 'reject-provisions':'Decline provision tender','withdraw-provisions':'Withdraw provision tender',
 'supply-provisions':'Deliver provisions','audit-provisions':'Audit district purchase','sponsor-district':'Sponsor public services'};
export function validInfluenceInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!key(x?.district)||typeof x.kind!=='string'||!own(labels,x.kind))return false;
 if(x.kind==='offer-provisions')return only(x,['kind','district','quantity','price','kickback','org'])&&terms(x)&&(!own(x,'org')||key(x.org));
 if(x.kind==='sponsor-district')return only(x,['kind','district','org'])&&key(x.org);
 return only(x,['kind','district','proposal'])&&int(x.proposal,1);
}
const member=(s,id,org)=>own(s.organisations?.[org]?.members,id);
function treasury(s,id,org){
 if(!own(s.organisations,org))return false;
 const o=s.organisations[org],m=o.members[id];
 return !!m&&o.roles[m.role].permissions.includes('treasury');
}
const eligible=(s,id,k,org)=>!org||org!==authority(s,k)&&treasury(s,id,org);
const independent=(s,id,b)=>id!==b.bidder&&(!b.org||!member(s,id,b.org));
const barred=(s,r,id)=>(r.bars?.[id]??0)>s.time;
const live=(s,k,b)=>b.at+week>s.time&&b.authority===authority(s,k);
const sponsor=(s,r,org)=>!!org&&r.sponsors?.[org]+week>s.time;
const room=(s,k,c)=>c.storage-(s.goods.stocks[k][c.food]??0);
function available(s,id,c,org){
 const location=c.location,food=c.food;
 if(org){
  const offices=s.organisations[org].offices;
  if(offices&&Object.keys(offices).length&&!Object.values(offices).some(x=>x.location===location)||
    !localInstitutionalStorage(s,org,location))return 0;
 }
 const source=org?institutionalStockAt(s,org,location):id;
 if(own(s.militaryDepots,source)||s.goods.items[food].creationRecord)return 0;
 if(!s.goods.stocks[source]?.[food])return 0;
 const reserve=org?s.organisations[org].livelihood?.stock?.[food]??0:
  (s.actors[id].agency?.livelihood?.stock?.[food]??0)+(householdBudget(s,id)?.dependents??0);
 return Math.max(0,(s.goods.stocks[source]?.[food]??0)-reserve);
}
function canSponsor(s,org,k){
 const cash=s.economy.balances;
 let protectedCash=s.organisations[org].livelihood?.coinReserve??0;
 for(const t of targetValues(s,'profession')){
  const p=t.profession;
  if(p?.employer===org&&p.wage)protectedCash+=p.uses*maximumProfessionalWage(p);
 }
 return cash[org]>=protectedCash+grant&&int(cash[k]+grant);
}
const fail={reason:'district-tender-unavailable'};
export function prepareInfluence(s,q,t){
 const id=q.actorId,x=q.inputs,k=x?.district,r=register(s,k);
 if(!r||!validInfluenceInputs(q)||!localActor(s,id,k)||!t?.enterprise?.personal||
    localDesk(s,id)!==q.targetId||s.targets[q.targetId]!==t)return fail;
 const {kind,org,proposal}=x,c=s.civilianSettlements[k],gov=authority(s,k),cash=s.economy.balances;
 const audit=kind==='audit-provisions',seconds=audit?1800:300;
 if(s.time>Number.MAX_SAFE_INTEGER-2*week-seconds)return fail;
 let coinDelta=0,description='';
 const pending=entries(r.bids).filter(([,b])=>live(s,k,b));
 if(!c.resident&&!c.displaced&&kind!=='withdraw-provisions'&&!audit)return fail;
 if(kind==='sponsor-district'){
  if(!eligible(s,id,k,org)||barred(s,r,id)||sponsor(s,r,org)||!canSponsor(s,org,k))return fail;
  description=s.world.entities[org].name+' · '+grant+' copper';
 }else if(kind==='offer-provisions'){
  if(barred(s,r,id)||!eligible(s,id,k,org)||authorised(s,id,k)||!own(s.organisations,gov)||
     pending.some(([,b])=>b.bidder===id||org&&b.org===org)||room(s,k,c)<x.quantity||
     available(s,id,c,org)<x.quantity)return fail;
  description=x.quantity+' × '+s.goods.items[c.food].name+' · '+x.price+' copper'+(x.kickback?' · private payment '+x.kickback:'');
 }else{
  const b=(audit?r.payments:r.bids)?.[proposal];
  if(!b)return fail;
  if(audit){
   // The audit option itself must never disclose whether a payment was corrupt.
   if(b.paidAt+2*week<=s.time+seconds||!independent(s,id,b)||id===b.official)return fail;
  }else if(kind==='withdraw-provisions'){
   if(id!==b.bidder)return fail;
  }else{
   const supply=kind==='supply-provisions',officer=supply?b.official:id;
   if(!live(s,k,b)||b.at+week<=s.time+seconds||!officer||!authorised(s,officer,k)||!independent(s,officer,b)||
      supply&&id!==b.bidder)return fail;
   if(kind!=='reject-provisions'){
    if(!supply&&pending.some(([,v])=>v.official)||barred(s,r,officer)||barred(s,r,b.bidder)||
       !eligible(s,b.bidder,k,b.org)||treasury(s,b.bidder,gov)||room(s,k,c)<b.quantity||
       cash[k]-b.price<c.fiscal.reserveCoins||!int(cash[b.org??b.bidder]+(b.price-b.kickback))||
       !int(cash[officer]+b.kickback))return fail;
    if(supply){
     if(available(s,id,c,b.org)<b.quantity||Math.floor(s.time/86400)!==Math.floor((s.time+seconds)/86400))return fail;
     if(!b.org)coinDelta=b.price-b.kickback;
    }
   }
   description=b.quantity+' × '+s.goods.items[c.food].name+' · '+b.price+' copper'+(b.kickback?' · private payment '+b.kickback:'');
  }
 }
 return {...x,coinDelta,summary:labels[kind]+(description?' · '+description:''),action:{seconds,cost:0,dc:0}};
}

function prune(n,k,r){
 for(const [id,b] of entries(r.bids))if(!live(n,k,b))delete r.bids[id];
 for(const [id,b] of entries(r.payments))if(b.paidAt+2*week<=n.time)delete r.payments[id];
 for(const [id,until] of entries(r.bars))if(until<=n.time)delete r.bars[id];
 for(const [org,at] of entries(r.sponsors))if(at+week<=n.time)delete r.sponsors[org];
}
export function applyInfluence(n,q,p){
 const {kind,district:k,org,proposal,coinDelta}=p,id=q.actorId,r=register(n,k),c=n.civilianSettlements[k],
  cash=n.economy.balances,stocks=n.goods.stocks;
 const out={kind,name:labels[kind],coinDelta,district:k};
 if(kind==='sponsor-district'){
  cash[org]-=grant;cash[k]+=grant;(r.sponsors??={})[org]=n.time;
  out.contribution=grant;c.revision=n.revision;
 }else if(kind==='offer-provisions'){
  const {quantity,price,kickback}=p;
  (r.bids??={})[n.revision]={bidder:id,at:n.time,authority:authority(n,k),quantity,price,kickback,...(org?{org}:{})};
  out.proposal=n.revision;
 }else if(kind==='audit-provisions'){
  const b=r.payments[proposal];delete r.payments[proposal];
  out.exposed=b.kickback>0;
  if(out.exposed){
   r.scandals=(r.scandals??0)+1;
   for(const person of [b.official,b.bidder])(r.bars??={})[person]=n.time+week;
   const m=n.organisations[b.authority].members[b.official];
   if(m)m.standing=Math.max(-100,m.standing-5);
   civicJusticeImpact(n,k,b.authority,'investigate');
  }
 }else{
  const b=r.bids[proposal];
  if(kind==='approve-provisions')b.official=id;
  else{
   if(kind==='supply-provisions'){
    const source=b.org?institutionalStockAt(n,b.org,c.location):id;
    stocks[source][c.food]-=b.quantity;
    if(!stocks[source][c.food])delete stocks[source][c.food];
    stocks[k][c.food]=(stocks[k][c.food]??0)+b.quantity;
    cash[k]-=b.price;cash[b.org??id]+=b.price-b.kickback;cash[b.official]+=b.kickback;
    (r.payments??={})[proposal]={...b,paidAt:n.time};
    c.revision=n.revision;out.delivered=b.quantity;
   }
   delete r.bids[proposal];
  }
 }
 if(proposal)out.proposal=proposal;
 prune(n,k,r);return out;
}

export function influenceView(s,id,k){
 const r=register(s,k);
 if(!r||!localActor(s,id,k))return;
 const officer=authorised(s,id,k),view={offers:0,covered:0,scandals:r.scandals??0,deliveries:0,sponsors:0,private:[]};
 for(const [org] of entries(r.sponsors))if(sponsor(s,r,org))view.sponsors++;
 for(const [proposal,b] of entries(r.bids)){
  if(!live(s,k,b))continue;
  view.offers++;
  if(b.official)view.covered+=b.quantity;
  if(id===b.bidder||officer&&independent(s,id,b))view.private.push({proposal:Number(proposal),quantity:b.quantity,
   price:b.price,kickback:b.kickback,status:b.official?'approved':'open',role:id===b.bidder?'supplier':'official',
   sponsored:sponsor(s,r,b.org),supplier:b.org?s.world.entities[b.org].name:s.actors[b.bidder].living.name});
 }
 for(const [,b] of entries(r.payments))if(b.paidAt+2*week>s.time)view.deliveries++;
 return view;
}
export function influenceChoices(s,id,k,{memberships,bid=true,fund=true}={}){
 const r=register(s,k);if(!r||!localActor(s,id,k))return [];
 const c=s.civilianSettlements[k],choices=[],targetId=localDesk(s,id),officer=authorised(s,id,k);
 function add(kind,x){
  const inputs={kind,district:k,...x};
  if(!prepareInfluence(s,{intent:'enterprise',inputs,actorId:id,targetId},s.targets[targetId]).reason)choices.push(inputs);
 }
 for(const [proposal,b] of entries(r.bids)){
  const ref={proposal:Number(proposal)};
  if(id===b.bidder){
   if(b.official)add('supply-provisions',ref);
   add('withdraw-provisions',ref);
  }else if(officer){
   if(!b.official)add('approve-provisions',ref);
   add('reject-provisions',ref);
  }
 }
 for(const [proposal] of entries(r.payments))add('audit-provisions',{proposal:Number(proposal)});
 // Reuse only the membership list from this very choice. Occupation,
 // treasury permission, available stock and reserves remain live.
 if(fund||bid&&!officer)for(const org of [undefined,...(memberships??Object.keys(s.organisations))]){
  if(org&&(!treasury(s,id,org)||org===authority(s,k)))continue;
  if(bid&&!officer){
   const quantity=Math.min(4,room(s,k,c),available(s,id,c,org));
   if(quantity)add('offer-provisions',{quantity,price:2*quantity,kickback:0,...(org?{org}:{})});
  }
  if(org&&fund)add('sponsor-district',{org});
 }
 return choices;
}
export function influenceGoals(s,id,k,memberships){
 const a=s.actors[id],r=register(s,k);
 if(!r||a?.controller!=='world'||!a.agency||!populationAdult(s,id)||!localActor(s,id,k))return [];
 // Procurement can rebuild a fortnight's buffer. Emergency sponsorship
 // requires less than three days of food in the store right now.
 const c=s.civilianSettlements[k],daily=dailyCivilian(c).need,stock=s.goods.stocks[k][c.food]??0;
 const need=stock<Math.min(14*daily,c.storage*0.8),p=a.agency.personality;
 // With no outstanding procurement or audit, the only motives left
 // are a new bid or emergency aid. Do not inspect every institution's
 // authority and reserve if neither choice could enter the ranking.
 const bid=need&&p.diligence>=35,fund=stock<3*daily&&p.compassion>=65&&s.economy.balances[k]<c.fiscal.reserveCoins+8;
 if(!bid&&!fund&&!Object.keys(r.bids??{}).length&&!Object.keys(r.payments??{}).length)return [];
 const choices=influenceChoices(s,id,k,{memberships,bid,fund}),find=kind=>choices.find(x=>x.kind===kind);
 const delivery=find('supply-provisions');
 if(delivery)return [delivery];
 // Officials compare the submitted unit prices. Public sponsorship can
 // decide an equal bid, never override a cheaper offer or force approval.
 const compare=(x,y)=>{
  const b=r.bids[x.proposal],v=r.bids[y.proposal];
  return b.price*v.quantity-v.price*b.quantity||Number(sponsor(s,r,v.org))-Number(sponsor(s,r,b.org))||x.proposal-y.proposal;
 };
 // Desperation alone never implies dishonesty. Both people must independently
 // choose the private payment and even then the supplier can walk away.
 const tempted=p.ambition>=80&&p.compassion<=25&&p.caution<=25&&
  s.economy.balances[id]+(s.economy.circulation.enterprises.mobility.people[id]?.saved??0)<(householdBudget(s,id)?.reserve??0);
 const awards=choices.filter(x=>x.kind==='approve-provisions').sort(compare);
 const best=awards.find(x=>!r.bids[x.proposal].kickback);
 if(tempted&&need){
  const privateOffer=awards.find(x=>r.bids[x.proposal].kickback);
  if(privateOffer)return [privateOffer];
 }
 if(best&&need)return [best];
 const refusal=choices.find(x=>x.kind==='reject-provisions'&&r.bids[x.proposal].kickback&&!r.bids[x.proposal].official);
 if(refusal)return [refusal];
 const audit=find('audit-provisions');
 if(audit&&p.diligence>=65&&p.caution>=40)return [audit];
 const offer=find('offer-provisions');
 if(offer&&bid){
  // An ambitious supplier can risk part of their own proceeds, never
  // redirect their organisation's payment to meet personal expenses.
  return [tempted&&!offer.org?{...offer,kickback:1}:offer];
 }
 const funding=find('sponsor-district');
 if(funding&&fund)return [funding];
 return [];
}
export function validateInfluence(s){
 const invalid=()=>{throw Error('invalid district tender');};
 for(const {influence:r} of Object.values(politicalEconomy(s)?.districts??{})){
  if(!only(r,['sponsors','bars','bids','payments','scandals'])||own(r,'scandals')&&!int(r.scandals,1,s.revision))invalid();
  for(const field of ['sponsors','bars','bids','payments'])if(own(r,field)&&
   (!r[field]||typeof r[field]!=='object'||Array.isArray(r[field])))invalid();
  for(const [org,at] of entries(r.sponsors))if(!own(s.organisations,org)||!int(at,0,s.time))invalid();
  for(const [actor,until] of entries(r.bars))if(!own(s.actors,actor)||!int(until,week,s.time+week))invalid();
  const applicants=new Set(),suppliers=new Set();
  let approved=false;
  for(const field of ['bids','payments'])for(const [proposal,b] of entries(r[field])){
   const paid=field==='payments';
   if(!int(Number(proposal),1,s.revision)||String(Number(proposal))!==proposal||paid&&own(r.bids,proposal)||
     !only(b,['bidder','authority','at','price','quantity','kickback','org','official',...(paid?['paidAt']:[])])||
     !terms(b)||!int(b.at,0,s.time)||!key(b.bidder)||!own(s.actors,b.bidder)||!key(b.authority)||!own(s.organisations,b.authority)||
     own(b,'org')&&(!key(b.org)||!own(s.organisations,b.org)||b.org===b.authority)||
     (paid||own(b,'official'))&&(!key(b.official)||!own(s.actors,b.official)||b.official===b.bidder)||
     paid&&!int(b.paidAt,b.at,Math.min(s.time,b.at+week-1)))invalid();
   if(!paid){
    if(applicants.has(b.bidder)||b.org&&suppliers.has(b.org)||b.official&&approved)invalid();
    applicants.add(b.bidder);if(b.org)suppliers.add(b.org);if(b.official)approved=true;
   }
  }
 }
}
