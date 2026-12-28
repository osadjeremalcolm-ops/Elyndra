import {maximumProfessionalWage} from './economic-funding.mjs';
// A standing contract can replace a shift only from a sale of the output.
// Ordinary finite jobs, including any that predate adoption, keep their terms.
import {standingQuote} from './market-circulation.mjs';
import {managedBusiness,governed} from './business-resolution.mjs';
import {businessCanBuy,inArrears} from './enterprise-finance.mjs';
import {prepareRecipeBatch} from './goods.mjs';

const e=s=>s.economy?.circulation?.enterprises;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(x,fields)=>plain(x)&&Object.keys(x).every(k=>fields.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const jobs=s=>e(s)?.networks?.shifts;
export function installNetworks(s,inputs){
 const {enterpriseNetworks:config,standingProduction:orders}=inputs;
 if(config!==undefined){
  if(!governed(s)||own(e(s),'networks')||!only(config,['version'])||config.version!==1)throw Error('invalid enterprise networks');
  e(s).networks={version:1,procurement:{},auctions:{},shifts:{}};
 }
 if(orders===undefined)return;
 const m=jobs(s);
 if(!plain(orders)||!m)throw Error('invalid standing production');
 for(const [key,x] of Object.entries(orders)){
  if(own(m,key)||!own(inputs.targets,key)||!own(inputs.productionOrders,key)||!only(x,['counter','limit'])||
     !positive(s.targets[key]?.profession?.uses)||s.targets[key].progress!==0)throw Error('expected new production shift');
  m[key]={...x};
 }
 validateNetworks(s);
}
export function validateNetworks(s){
 if(!own(e(s),'networks'))return;
 const n=e(s).networks;
 if(!governed(s)||!only(n,['version','procurement','auctions','shifts'])||n.version!==1||
    !plain(n.auctions)||!plain(n.procurement)||own(n,'shifts')&&!plain(n.shifts))throw Error('invalid enterprise networks');
 const used=new Set();
 for(const [key,x] of Object.entries(n.shifts??{})){
  const t=s.targets[key],p=t?.profession,c=s.targets[x?.counter],g=c?.goods,order=e(s).production[key];
  if(!only(x,['counter','limit'])||!positive(x.limit)||x.limit>8||typeof x.counter!=='string'||
     !order||!p||p.uses>x.limit||p.requiresKnowledge?.length||!standingQuote(s,x.counter)||!g||g.requiresKnowledge?.length||
     c.location!==t.location||g.kind!=='buy'||g.vendor!==p.employer||!own(s.goods.recipes[order.recipe].outputs,g.item)||
     used.has(x.counter))throw Error('invalid standing production');
  used.add(x.counter);
 }
}

// Check the employer's stock at the same boundary as the professional action.
// A normal service shift can still proceed without an industrial batch.
export function workshopReady(s,q){
 if(!own(jobs(s),q.targetId))return true;
 const vendor=s.targets[q.targetId].profession.employer,order=e(s).production[q.targetId];
 if(managedBusiness(s,vendor)||inArrears(s,vendor))return false;
 const [[item,amount]]=Object.entries(s.goods.recipes[order.recipe].outputs);
 return (s.goods.stocks[vendor][item]??0)<=order.limit-amount&&
    !prepareRecipeBatch(s,q.actorId,order.recipe,1,vendor).reason;
}

// One new shift at most per matching sale. Existing commitments and the
// finished stock count towards capacity, even if an earlier shift failed.
export function replaceShift(s,targetId,receipts){
 const contracts=jobs(s);
 if(!contracts||!positive(receipts))return;
 for(const [id,x] of Object.entries(contracts)){
  if(x.counter!==targetId)continue;
  const p=s.targets[id].profession,k=p.employer,order=e(s).production[id];
  if(p.uses>=x.limit||!businessCanBuy(s,k,maximumProfessionalWage(p),true))return;
  const [[item,batch]]=Object.entries(s.goods.recipes[order.recipe].outputs);
  const space=order.limit-(s.goods.stocks[k][item]??0);
  if(Math.floor(space/batch)>p.uses)p.uses++;
  return;
 }
}
