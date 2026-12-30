// Agreed background rents, allowances, licences and maintenance. No stock,
// labour, revenue share, training or interest is manufactured by this book.
import {householdBudget} from './household-economy.mjs';
import {maximumProfessionalWage} from './economic-funding.mjs';
import {freightLiabilities} from './institutional-freight.mjs';
import {targetValues} from './validation-targets.mjs';

const day=86400,max=Number.MAX_SAFE_INTEGER,date=t=>Math.floor(t/day);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const book=s=>s.economy?.fortunes?.streams;
const firm=(s,k)=>s.economy.circulation?.enterprises?.firms?.[k];
const terms=['from','to','amount','everyDays','periods','basis'];
const elapsed=(x,d)=>Math.max(0,Math.floor((d-date(x.start))/x.everyDays));
const face=(x,d)=>Math.min(x.periods,elapsed(x,d))*x.amount;
function endpoint(s,k){
 if(!key(k)||!own(s.economy.balances,k))return false;
 if(own(s.actors,k))return s.actors[k].controller==='world'&&!s.actors[k].wildlife;
 if(own(s.organisations,k))return true;
 const f=firm(s,k);
 return !!f&&(!s.economy.circulation.enterprises.mobility?.ventures?.[k]||!!f.terms)&&
  (!f.terms?.founder||Object.keys(f.holders).length>0);
}
function validate(s,id,x){
 if(!key(id)||!record(x)||Object.keys(x).some(k=>![...terms,'start','paid','ended'].includes(k))||
    !endpoint(s,x.from)||!endpoint(s,x.to)||x.from===x.to||
    !positive(x.amount)||!positive(x.everyDays)||!positive(x.periods)||!positive(x.amount*x.periods)||
    typeof x.basis!=='string'||!x.basis.trim()||x.basis.length>500||
    !Number.isSafeInteger(x.start)||x.start<0||x.start>s.time||!positive((date(x.start)+x.periods*x.everyDays)*day)||
    own(x,'ended')&&(!Number.isSafeInteger(x.ended)||x.ended<x.start||x.ended>s.time)||
    !Number.isSafeInteger(x.paid)||x.paid<0||x.paid>face(x,date(x.ended??s.time)))throw Error('invalid recurring obligation');
}
export function validateStreams(s){
 const map=book(s);
 if(!record(map)||Object.keys(map).length&&s.economy.circulation?.version!==1)throw Error('invalid recurring ledger');
 for(const [id,x] of Object.entries(map))validate(s,id,x);
}
const ended=(s,k)=>!!s.lifecycles?.[k]?.death||firm(s,k)?.case?.stage==='closed';
function independent(s,k){
 const org=s.organisations?.[k];
 if(ended(s,k)||firm(s,k)?.case)return false;
 if(Object.entries(org?.members??{}).some(([id,m])=>
    org.roles[m.role].permissions.includes('treasury')&&s.actors[id]?.controller!=='world'))return false;
 return Object.keys(firm(s,k)?.holders??{}).every(id=>s.actors[id]?.controller==='world');
}
export function addStreams(s,map){
 if(map===undefined)return;
 if(!record(map)||!record(book(s))||s.economy.circulation?.version!==1)throw Error('inactive recurring ledger');
 const entries=[];
 for(const [id,x] of Object.entries(map)){
  if(own(book(s),id)||!record(x)||Object.keys(x).some(k=>!terms.includes(k)))throw Error('invalid agreement');
  const row={...x,start:s.time,paid:0};
  validate(s,id,row);
  if(!independent(s,row.from)||!independent(s,row.to))throw Error('agreement needs independent parties');
  entries.push([id,row]);
 }
 Object.assign(book(s),Object.fromEntries(entries));
}

function nextDay(x,d){
 if(own(x,'ended')||x.paid===x.amount*x.periods)return Infinity;
 const start=date(x.start),count=elapsed(x,d);
 // An unpaid balance carries into the next invoice. When the term ends,
 // try to settle the outstanding amount each dawn without a fresh charge.
 return count>=x.periods?d+1:start+(count+1)*x.everyDays;
}
export function nextStreamBoundary(s,id){
 let next=Infinity;
 for(const x of Object.values(book(s)??{}))
  if(x.from===id||x.to===id)next=Math.min(next,nextDay(x,date(s.time))*day);
 return next;
}
// Trusted read. Unpaid claims and future instalments are never ready cash.
export function streamView(s,id){
 const out=[];
 for(const [key,x] of Object.entries(book(s)??{}))if(x.from===id||x.to===id){
  const next=nextDay(x,date(s.time))*day;
  out.push({id:key,...x,arrears:face(x,date(x.ended??s.time))-x.paid,
   ...(Number.isSafeInteger(next)?{nextAt:next}:{})});
 }
 return out;
}

function floors(s,rows){
 const protectedCash=new Map();
 for(const {from:k} of rows){
  if(protectedCash.has(k))continue;
  const org=s.organisations?.[k],f=firm(s,k);
  const minimum=s.actors[k]?householdBudget(s,k)?.reserve??max:
   org?(org.livelihood?.coinReserve??0)+freightLiabilities(org):
   f.case?max:f.note?.outstanding??0;
  protectedCash.set(k,Math.min(max,minimum));
 }
 // Exclude every shift already promised, including paid helpers and the
 // maximum premium. Allocated project and army cash is outside balances.
 for(const {profession:p} of targetValues(s,'profession'))if(protectedCash.has(p.employer)&&p.uses&&maximumProfessionalWage(p)>0)
  protectedCash.set(p.employer,Math.min(max,protectedCash.get(p.employer)+p.uses*maximumProfessionalWage(p)));
 return protectedCash;
}
export function advanceStreams(s,n){
 if(!book(n))return;
 const before=date(s.time),end=date(n.time),cash=n.economy.balances;
 if(end<=before)return;
 const rows=[];
 for(const id of Object.keys(book(n)).sort()){
  const x=book(n)[id];
  if(own(x,'ended')||x.paid===x.periods*x.amount)continue;
  if(ended(n,x.from)||ended(n,x.to)){x.ended=Math.max(x.start,s.time);continue;}
  if(nextDay(x,before)<=end)rows.push(x);
 }
 if(!rows.length)return;
 const floor=floors(n,rows);
 const pay=(x,d)=>{
  const amount=Math.min(face(x,d)-x.paid,Math.max(0,cash[x.from]-floor.get(x.from)),max-cash[x.to]);
  if(amount){cash[x.from]-=amount;cash[x.to]+=amount;x.paid+=amount;}
 };
 // Collapse even centuries into one transfer per contract if no payer
 // needs incoming funds and no recipient needs space from an outflow.
 const costs=new Map(),receipts=new Map();
 for(const x of rows){
  const due=face(x,end)-x.paid;
  costs.set(x.from,(costs.get(x.from)??0)+due);
  receipts.set(x.to,(receipts.get(x.to)??0)+due);
 }
 if(rows.length===1||rows.every(x=>costs.get(x.from)<=cash[x.from]-floor.get(x.from)&&receipts.get(x.to)<=max-cash[x.to])){
  for(const x of rows)pay(x,end);
  return;
 }
 // Interacting shortfalls settle by due date then stable agreement ID.
 // Skip empty days and jump past an unchanged arrears-only tail.
 for(let d=before;d<end;){
  const next=rows.reduce((at,x)=>Math.min(at,nextDay(x,d)),Infinity);
  if(next>end)break;
  let changed=false;
  for(const x of rows)if(nextDay(x,d)===next){
   const old=x.paid;pay(x,next);changed||=old!==x.paid;
  }
  if(!changed&&rows.every(x=>face(x,next)===x.amount*x.periods))break;
  d=next;
 }
}
