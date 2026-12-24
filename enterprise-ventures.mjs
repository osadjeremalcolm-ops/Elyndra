// A public opportunity is an empty premises with an agreed source. Only the
// first paid transaction creates ownership and buys the initial lot.
import {prepareTrade,marketPrice} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';
import {householdBudget} from './household-economy.mjs';
import {populationAdult} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {annihilatedLocation} from './world-scope.mjs';

const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const firms=s=>s.economy?.circulation?.enterprises?.firms;
const registry=s=>s.economy?.circulation?.enterprises?.mobility?.ventures;
const outlet=k=>k+'-counter';
const fields=['source','capital','price','name'];

function supplier(s,k,x){
 const t=s.targets[x?.source],p=t?.goods;
 if(!/^[a-zA-Z0-9_-]{1,50}$/.test(k)||['__proto__','prototype','constructor'].includes(k)||
    !obj(x)||Object.keys(x).length!==4||!fields.every(f=>own(x,f))||
    typeof x.name!=='string'||!x.name.trim()||x.name.length>100||typeof x.source!=='string'||
    !positive(x.capital)||!positive(x.price)||x.capital<2||x.price>Math.floor(Number.MAX_SAFE_INTEGER/2)||
    !standingQuote(s,x.source)||p?.kind!=='buy'||p.vendor===k||p.requiresKnowledge?.length||
    !['food','material'].includes(s.goods.items[p.item].kind)||p.quantity>x.price||
    x.price<=marketPrice(s,p,'lower')||x.capital<=marketPrice(s,p,'lower')||
    p.seconds>Number.MAX_SAFE_INTEGER-300)throw Error('invalid venture offering');
 return t;
}

// Use the existing registry to enforce identity, account and stock constraints.
// No endowment, forced customer, designated operator or implicit trade.
export function expandVentures(s,inputs){
 if(!own(inputs,'ventureOffers'))return inputs;
 if(!obj(inputs.ventureOffers)||['entities','targets','stocks','supplyOrders'].some(k=>own(inputs,k)&&!obj(inputs[k]))||
    own(inputs,'accounts')&&!Array.isArray(inputs.accounts))throw Error('invalid venture offers');
 const next={...inputs,entities:{...inputs.entities},targets:{...inputs.targets},
  stocks:{...inputs.stocks},accounts:[...(inputs.accounts??[])],supplyOrders:{...inputs.supplyOrders}};
 for(const [k,x] of Object.entries(inputs.ventureOffers)){
  const {location,goods:p}=supplier(s,k,x),counter=outlet(k);
  if(own(s.world.entities,k)||own(s.actors,k)||own(next.entities,k)||own(next.stocks,k)||own(next.targets,counter)||
     own(next.supplyOrders,counter)||own(inputs.businessTerms,k)||own(inputs.accountEndowments,k)||
     own(inputs.actors,k)||own(inputs.organisations,k)||next.accounts.includes(k))throw Error('venture identity in use');
  next.entities[k]={name:x.name,kind:'shop',summary:'A small independent retail counter.',links:[{kind:'entity',id:location}]};
  next.accounts.push(k);next.stocks[k]={};
  next.targets[counter]={location,progress:0,goods:{kind:'buy',vendor:k,item:p.item,quantity:p.quantity,price:x.price,
   cost:0,dc:0,seconds:60,uses:1,retail:true}};
  next.supplyOrders[counter]={source:x.source};
 }
 return next;
}
export function installVentures(s,offers){
 if(offers===undefined)return;
 const m=registry(s);
 if(!obj(m)||!obj(offers))throw Error('inactive venture policy');
 for(const [k,x] of Object.entries(offers)){
  const f=firms(s)[k];
  if(own(m,k)||!f||f.terms||s.world.entities[k]?.revision!==s.revision)throw Error('unavailable venture');
  m[k]=structuredClone(x);
 }
 validateVentures(s);
}
export function validateVentures(s){
 const m=registry(s);
 if(!obj(m))throw Error('invalid ventures');
 for(const [k,x] of Object.entries(m)){
  const {location,goods:q}=supplier(s,k,x),counter=outlet(k),f=firms(s)[k],t=s.targets[counter],p=t?.goods;
  if(!f||!own(s.goods.stocks,k)||!own(s.economy.balances,k)||s.world.entities[k]?.name!==x.name||
     !standingQuote(s,counter)||t.location!==location||p.vendor!==k||p.kind!=='buy'||p.item!==q.item||
     p.quantity!==q.quantity||p.price!==x.price||p.requiresKnowledge?.length||
     s.economy.circulation.orders[counter]?.source!==x.source||s.targets[f.anchor].profession.supportFor!==counter)
   throw Error('invalid venture counter');
  const owners=Object.values(f.holders);
  if(f.terms){
   if(!f.terms.founder||owners.length!==1||owners[0].units!==10)throw Error('invalid venture owner');
  }else if(owners.length||f.note||f.offer||f.request||f.case||s.economy.balances[k]||Object.keys(s.goods.stocks[k]).length||
           own(s.economy.circulation.books,k)||s.targets[f.anchor].profession.uses)throw Error('occupied venture premises');
 }
}
function available(s,id,k){
 const a=s.actors[id],x=registry(s)?.[k],f=firms(s)?.[k];
 return x&&f&&!f.terms&&a?.living?.health.hp>0&&a.location===s.targets[f.desk].location&&!a.wildlife&&
  !a.possession&&!absentBody(a)&&!activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  !s.reincarnations?.[id]&&!s.lifecycles?.[id]?.death&&populationAdult(s,id)&&!annihilatedLocation(s,a.location)&&
  own(s.economy.balances,id)&&own(s.goods.stocks,id);
}
export function ventureView(s,id){
 const rows=[];
 for(const [k,x] of Object.entries(registry(s)??{})){
  if(!available(s,id,k))continue;
  const p=s.targets[x.source].goods;
  rows.push({name:x.name,item:s.goods.items[p.item].name,quantity:p.quantity,capital:x.capital,price:x.price});
 }
 return rows;
}
export function prepareVenture(s,id,k){
 const fail={reason:'business-unavailable'};
 if(!available(s,id,k))return fail;
 const x=registry(s)[k],p=s.targets[x.source].goods,b=s.economy.balances;
 if(b[id]<x.capital||b[k]||s.actors[id].agency&&(householdBudget(s,id)?.disposable??0)<x.capital)return {reason:'funds'};
 // Preflight the exact supplier lot against the proposed opening capital.
 // Circulation executes the order once and books seller receipts and duty.
 const preview={...s,economy:{...s.economy,balances:{...b,[id]:b[id]-x.capital,[k]:x.capital}}};
 const lot=prepareTrade(preview,k,p);
 if(lot.reason||lot.coin>=0||x.capital+lot.coin<1||x.price+lot.coin<1)return fail;
 const item=s.goods.items[p.item].name;
 return {kind:'found',vendor:k,coinDelta:-x.capital,openingLot:{item,quantity:p.quantity,purchase:-lot.coin},
  summary:'Open stall · '+item+' × '+p.quantity+' included',action:{cost:0,dc:0,seconds:300+p.seconds}};
}
export function ventureGoals(s,id){
 const a=s.actors[id],n=a?.agency;
 if(!registry(s)||!n||a.controller!=='world'||n.personality.ambition<n.personality.caution||
    n.personality.ambition<50||n.politicalStrategy||n.militaryStrategy||n.civilianStewardship||
    !(a.career?.commerce||n.livelihood?.commerce?.length)||Object.values(firms(s)).some(f=>f.holders[id]?.units===10&&!f.case))return [];
 const budget=householdBudget(s,id);
 if(!budget||budget.shortfall)return [];
 const goals=[];
 for(const [k,x] of Object.entries(registry(s))){
  if(budget.disposable<x.capital+1||prepareVenture(s,id,k).reason)continue;
  const targetId=firms(s)[k].desk;
  if(!n.goals.some(g=>g.targetId===targetId&&!g.done))
   goals.push({id:targetId,targetId,intent:'enterprise',inputs:{kind:'found'},source:'livelihood',motive:'growth',priority:33,repeat:false,done:false});
 }
 return goals;
}
