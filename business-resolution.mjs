// A single merchant purse serves purchases, payroll, ordinary loans and
// receivership. Stock is carried through the ordinary goods transfer owner.
import {prepareTrade,applyTrade,marketPrice} from './goods.mjs';
import {standingQuote} from './market-circulation.mjs';
import {moneyText} from './currency.mjs';
import {householdBudget} from './household-economy.mjs';

const day=86400,week=7*day,period=14*day,max=Number.MAX_SAFE_INTEGER;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,fields)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>fields.includes(k));
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const enterprises=s=>s.economy?.circulation?.enterprises;
export const governed=s=>enterprises(s)?.governance?.version===1;
export const closedBusiness=(s,k)=>!!k&&enterprises(s)?.firms?.[k]?.case?.stage==='closed';
export const managedBusiness=(s,k)=>!!k&&!!enterprises(s)?.firms?.[k]?.case;
const fields=['principal','interest','days'];
// The original small-credit ceiling stays in force unless the campaign
// has activated economic histories. Both the note and its payoff must fit.
const scaled=s=>s.economy?.fortunes?.version===1;
const validTerms=(x,large=true)=>positive(x?.principal)&&uint(x.interest)&&x.interest<=Math.ceil(x.principal/5)&&
 uint(x.principal+x.interest)&&positive(x.days)&&x.days>=7&&x.days<=(large?365:90)&&(large||x.principal<=1000000);
const terms=x=>Object.fromEntries(fields.map(k=>[k,x[k]]));
const controls=(f,id)=>f.holders[id]?.units===10;

export function installGovernance(s,config,quotes){
 const e=enterprises(s);
 if(config!==undefined){
  if(!e||own(e,'governance')||!only(config,['version'])||config.version!==1)throw Error('invalid enterprise governance');
  e.governance={version:1};
 }
 if(quotes===undefined)return;
 if(!governed(s)||!quotes||typeof quotes!=='object'||Array.isArray(quotes))throw Error('invalid credit requests');
 for(const [k,x] of Object.entries(quotes)){
  const f=e.firms[k];
  if(!own(e.firms,k)||!f.terms?.credit||f.request||f.note||f.case||!only(x,fields)||!validTerms(x,scaled(s)))
   throw Error('invalid working capital terms');
  f.request=terms(x);
 }
}

export function validateResolution(s,k,f){
 const l=f.note,c=f.case;
 if(own(f,'request')&&(!governed(s)||!only(f.request,fields)||!validTerms(f.request,scaled(s))||
   !f.terms?.credit&&!Object.values(f.holders).some(h=>h.units===10)))throw Error('invalid working capital request');
 if(own(f,'note')){
  const custom=own(l,'terms'),x=custom?l.terms:{principal:10,interest:1,days:14};
  if(!only(l,['lender','issued','due','outstanding','terms','extended'])||
     !own(s.actors,l.lender)||!own(s.economy.balances,l.lender)||!uint(l.issued)||l.issued>s.time||
     (!f.terms?.credit&&!(custom&&f.terms?.founder))||custom&&(!governed(s)||!only(x,fields)||!validTerms(x,scaled(s)))||
     own(l,'extended')&&(!governed(s)||l.extended!==true)||
     !uint(l.due)||l.due!==l.issued+x.days*day+(l.extended?period:0)||
     !positive(l.outstanding)||l.outstanding>x.principal+x.interest)throw Error('invalid business credit');
 }
 if(!own(f,'case'))return;
 if(!governed(s)||!only(c,['stage','filed','openingDebt','closedAt','loss','creditor','recovered'])||!uint(c.filed)||c.filed>s.time||
    !positive(c.openingDebt)||f.offer||f.request)throw Error('invalid business case');
 // Older closures have a loss but no recorded recovery right. Never
 // infer or backdate one. New rights follow the ordinary estate owner.
 if(own(c,'creditor')||own(c,'recovered')){
  if(enterprises(s).networks?.version!==1||c.stage!=='closed'||typeof c.creditor!=='string'||
     !own(s.actors,c.creditor)||!own(s.economy.balances,c.creditor)||!uint(c.recovered)||c.recovered>c.loss||
     c.recovered<c.loss&&s.lifecycles?.[c.creditor]?.settlement)throw Error('invalid auction claim');
 }
 if(c.stage==='administration'){
  if(!l||l.due+week>c.filed||l.outstanding>c.openingDebt||own(c,'loss')||own(c,'closedAt'))throw Error('invalid administration');
 }else if(c.stage!=='closed'||l||!uint(c.closedAt)||c.closedAt<c.filed+week||c.closedAt>s.time||
   !positive(c.loss)||c.loss>c.openingDebt)throw Error('invalid business closure');
}
const fixed=['withdraw-credit','extend-credit','file-insolvency','close-business'];
export function validResolutionInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise')return false;
 if(x?.kind==='recover-stock')return only(x,['kind','listing'])&&typeof x.listing==='string';
 if(['request-credit','fund-request'].includes(x?.kind))return only(x,['kind',...fields])&&validTerms(x);
 return only(x,['kind'])&&fixed.includes(x.kind);
}

export function resolutionChoices(s,id,f){
 const result=[],l=f.note;
 if(!governed(s)||f.case?.stage==='closed')return result;
 // A full owner may *ask* for a working-capital tranche. The suggested
 // amount is a tenth of cash or a paid unit, never a credit entitlement.
 if(scaled(s)&&controls(f,id)&&!l&&!f.request&&!f.case){
  const k=s.targets[f.desk].enterprise.vendor;
  const principal=Math.max(10,f.terms.unitPrice,Math.floor(s.economy.balances[k]/10));
  result.push({kind:'request-credit',principal,interest:Math.ceil(principal/50),days:90});
 }
 if(f.request&&!l){
  if(controls(f,id))result.push({kind:'withdraw-credit'});
  else result.push({kind:'fund-request',...f.request});
 }
 if(l?.lender===id&&s.time>=l.due){
  if(!l.extended&&s.time+300<l.due+period)result.push({kind:'extend-credit'});
  if(!f.case&&s.time-l.due>=week)result.push({kind:'file-insolvency'});
  if(f.case){
   const k=s.targets[f.desk].enterprise.vendor;
   for(const listing of Object.keys(s.economy.circulation.retail))if(s.targets[listing].goods.vendor===k)
    result.push({kind:'recover-stock',listing});
   if(s.time-f.case.filed>=week)result.push({kind:'close-business'});
  }
 }
 return result;
}

export function prepareResolution(s,q,t,f,unpledged){
 const fail={reason:'business-unavailable'},k=t.enterprise.vendor,id=q.actorId,l=f.note,x=q.inputs,kind=x.kind,b=s.economy.balances;
 if(!governed(s)||!validResolutionInputs(q)||closedBusiness(s,k))return fail;
 if((kind==='request-credit'||kind==='fund-request')&&!validTerms(x,scaled(s)))return fail;
 const quote=()=>moneyText(x.principal,s.economy.currencyUnit)+' for '+x.days+' days · '+moneyText(x.interest,s.economy.currencyUnit)+' interest';
 const plan={kind,vendor:k,coinDelta:0,action:{cost:0,seconds:300,dc:0}};
 if(kind==='request-credit'||kind==='withdraw-credit'){
  if(l||!controls(f,id)||kind==='withdraw-credit'&&!f.request||kind==='request-credit'&&f.request)return fail;
  return {...plan,...(kind==='request-credit'?{terms:terms(x)}:{}),summary:kind==='request-credit'?'Seek working capital'+(scaled(s)?' · '+quote():''):'Withdraw request'};
 }
 if(kind==='fund-request'){
  // Bind acceptance to the displayed terms. A different price or term
  // cannot be silently substituted after the lender has seen a quote.
  const owner=Object.keys(f.holders).find(a=>controls(f,a));
  if(!f.request||l||controls(f,id)||fields.some(a=>x[a]!==f.request[a])||s.time>max-x.days*day-300||
     owner&&(!s.actors[owner]?.living?.health.hp||s.lifecycles?.[owner]?.death)||
     !owner&&unpledged(s,k)>=x.principal||b[id]<x.principal||b[k]>max-x.principal)return fail;
  if(s.actors[id].agency&&(householdBudget(s,id)?.disposable??0)<x.principal)return fail;
  return {...plan,terms:terms(x),coinDelta:-x.principal,summary:scaled(s)?'Lend '+quote():'Lend for '+x.days+' days · '+x.interest+' copper interest'};
 }
 if(!l||l.lender!==id||s.time<l.due)return fail;
 if(kind==='extend-credit'){
  if(l.extended||s.time>=l.due+period||l.due>max-period||s.time+300>=l.due+period)return fail;
  return {...plan,summary:'Extend payment deadline by 14 days'};
 }
 if(kind==='file-insolvency'){
  if(f.case||s.time-l.due<week||s.time>max-week-300||unpledged(s,k,false)>0)return fail;
  return {...plan,summary:'Open insolvency proceedings'};
 }
 if(!f.case)return fail;
 if(kind==='close-business'){
  // A lender explicitly accepts the loss. Leave unsettled wages and
  // unrecovered goods with the estate, never transfer them as a windfall.
  if(s.time-f.case.filed<week||b[k]!==0)return fail;
  return {...plan,summary:'Close and write off '+l.outstanding+' copper'};
 }
 const listing=s.targets[x.listing],p=listing?.goods;
 if(!standingQuote(s,x.listing)||p?.kind!=='buy'||p.vendor!==k||listing.location!==t.location||
    !s.goods.stocks[id]||p.requiresKnowledge?.some(g=>!s.actors[id].knowledge.includes(g))||
    !['food','material'].includes(s.goods.items[p.item]?.kind))return fail;
 const recovery=marketPrice(s,p);
 if(!positive(recovery)||recovery>l.outstanding)return fail;
 const stock=prepareTrade(s,id,{kind:'buy',vendor:k,item:p.item,quantity:p.quantity,price:0});
 if(stock.reason)return fail;
 const item=s.goods.items[p.item].name;
 return {...plan,recovery,stock,item,quantity:p.quantity,summary:'Recover '+item+' × '+p.quantity+' against '+recovery+' copper'};
}
export function applyResolution(n,q,p,f){
 const {kind,vendor:k,coinDelta}=p,id=q.actorId,b=n.economy.balances;
 const receipt={kind,name:n.world.entities[k].name,coinDelta};
 if(kind==='request-credit')f.request={...p.terms};
 if(kind==='withdraw-credit')delete f.request;
 if(kind==='fund-request'){
  b[id]+=coinDelta;b[k]-=coinDelta;
  const x=p.terms;
  f.note={lender:id,issued:n.time,due:n.time+x.days*day,outstanding:x.principal+x.interest,terms:{...x}};
  f.interest=String(BigInt(f.interest)+BigInt(x.interest));
  delete f.request;
 }
 if(kind==='extend-credit'){
  f.note.extended=true;f.note.due+=period;delete f.case;
 }
 if(kind==='file-insolvency'){
  f.case={stage:'administration',filed:n.time,openingDebt:f.note.outstanding};
  delete f.offer;delete f.request;
 }
 if(kind==='recover-stock'){
  applyTrade(n,id,p.stock);f.note.outstanding-=p.recovery;
  Object.assign(receipt,{recovered:p.recovery,item:p.item,quantity:p.quantity});
  if(!f.note.outstanding){delete f.note;delete f.case;}
 }
 if(kind==='close-business'){
  receipt.loss=f.note.outstanding;
  Object.assign(f.case,{stage:'closed',loss:receipt.loss,closedAt:n.time});
  if(enterprises(n).networks?.version===1)Object.assign(f.case,{creditor:f.note.lender,recovered:0});
  delete f.note;
 }
 if(p.terms)Object.assign(receipt,p.terms);
 if(f.note)Object.assign(receipt,{outstanding:f.note.outstanding,due:f.note.due});
 if(f.case)receipt.stage=f.case.stage;
 return receipt;
}

// An independent lender may grant time or seek repayment in goods.
// A final write-off remains a deliberate decision by the actual creditor.
export function creditorDecision(s,id,f,personality){
 if(!governed(s)||f.note?.lender!==id||f.note.due>s.time)return;
 const options=resolutionChoices(s,id,f);
 if(personality.compassion>=60&&!f.note.extended){
  const extend=options.find(x=>x.kind==='extend-credit');if(extend)return extend;
 }
 if(!f.case)return options.find(x=>x.kind==='file-insolvency');
 const t=s.targets[f.desk];
 return options.find(x=>x.kind==='recover-stock'&&
  !prepareResolution(s,{actorId:id,targetId:f.desk,intent:'enterprise',inputs:x},t,f).reason);
}
