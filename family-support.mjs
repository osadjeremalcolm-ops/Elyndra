import {createHash} from 'node:crypto';
import {calendarSubplan,readGroups} from './validation-targets.mjs';
// Private assistance between people in the same place. A request communicates an amount,
// never the requester's purse, obligations, reserves or reasons for asking.
import {sharedParentage,personalBonds} from './families.mjs';
import {disclosedPeople} from './character-presentation.mjs';
import {householdBudget} from './household-economy.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {racialAdultYears} from './species.mjs';

const day=86400,week=day*7;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const exact=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>own(x,k));
const enterprises=s=>s.economy?.circulation?.enterprises;
const policy=s=>enterprises(s)?.mobility;
const enabled=s=>policy(s)?.version===1;
const validAmount=n=>Number.isSafeInteger(n)&&n>=1&&n<=1000;
const current=(s,id)=>{
 const x=policy(s)?.appeals?.[id];
 return x&&s.time-x.at<week?x:undefined;
};
export function validateAppeals(s){
 if(!enabled(s))return;
 const m=policy(s).appeals;
 if(!m||typeof m!=='object'||Array.isArray(m))throw Error('invalid family support');
 for(const [id,x] of Object.entries(m)){
  if(!exact(x,['to','amount','at'])||typeof x.to!=='string'||x.to===id||!own(s.actors,id)||!own(s.actors,x.to)||
     !validAmount(x.amount)||!Number.isSafeInteger(x.at)||x.at<0||x.at>s.time)throw Error('invalid private request');
 }
}
// Personal actions have a private local target and require only
// the participants. No shop, account, fee or physical site is generated.
const purseKey=location=>'private-purse-'+createHash('sha256').update(location).digest('hex').slice(0,32);
export function privatePurseTarget(s,t){
 return enabled(s)&&typeof t?.location==='string'&&s.targets[purseKey(t.location)]===t&&
  exact(t,['location','progress','enterprise'])&&exact(t.enterprise,['personal'])&&t.enterprise.personal===true;
}
export function ensurePurse(s,location){
 if(!enabled(s)||typeof location!=='string')return;
 const k=purseKey(location);
 if(own(s.targets,k)){
  if(!privatePurseTarget(s,s.targets[k]))throw Error('invalid personal purse action');
  return;
 }
 s.targets[k]={location,progress:0,enterprise:{personal:true}};
 return k;
}
export function localDesk(s,id){
 const a=s.actors[id];
 if(!enabled(s)||!a||annihilatedLocation(s,a.location))return;
 if(typeof a.location!=='string')return;
 // Several civic owners need the same local desk during one choice.
 // Cache the derived identifier only. Check the actual offer every time.
 const groups=readGroups(s);
 let keys=groups?.get('purseKeys');
 if(groups&&!keys)groups.set('purseKeys',keys=new Map());
 let key=keys?.get(a.location);
 if(!key){
  // The private desk ID is derived entirely from the place. A move
  // selects a different key and the actual desk can still disappear.
  key=calendarSubplan(s,a.location,'purse-key',[],()=>purseKey(a.location));
  keys?.set(a.location,key);
 }
 if(s.targets[key]?.enterprise?.personal)return key;
}
export function present(s,id){
 const a=s.actors[id];
 return own(s.actors,id)&&a.living?.health.hp>0&&!a.wildlife&&!a.possession&&!absentBody(a)&&
  !s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&own(s.economy.balances,id)&&
  !activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id);
}
// Neither house membership nor a shared surname establishes kinship.
function participants(s,id){
 const other=new Set(),knows=(k,fact)=>s.actors[k]?.knowledge.includes(fact);
 const relatives=s.kinship??{};
 for(const [child,r] of Object.entries(relatives)){
  if(child===id){
   for(const parent of r.parents)if(sharedParentage(s,id,parent))other.add(parent);
   for(const [guardian,g] of Object.entries(r.caregivers??{}))if(knows(id,g.fact)&&knows(guardian,g.fact))other.add(guardian);
  }else{
   if(r.parents.includes(id)&&sharedParentage(s,child,id))other.add(child);
   const care=r.caregivers?.[id];
   if(care&&knows(id,care.fact)&&knows(child,care.fact))other.add(child);
   if(r.parents.some(p=>relatives[id]?.parents.includes(p)&&sharedParentage(s,id,p)&&sharedParentage(s,child,p)&&
      sharedParentage(s,id,p,child)&&sharedParentage(s,child,p,id)))other.add(child);
  }
 }
 for(const x of personalBonds(s,id))if(x.kind==='confirmed'&&x.status==='active')other.add(x.partner);
 const near=new Map();
 if(other.size){
  const names=disclosedPeople(s,id);
  for(const k of other)if(k!==id&&names.has(k)&&present(s,k)&&s.actors[id].location===s.actors[k].location&&
    disclosedPeople(s,k).has(id))near.set(k,names.get(k));
 }
 return near;
}
export function validSupportInputs(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&exact(x,['kind','recipient','amount'])&&
  ['family-support','request-support'].includes(x.kind)&&typeof x.recipient==='string'&&validAmount(x.amount);
}
export function prepareSupport(s,q,t){
 const id=q.actorId,fail={reason:'family-support-unavailable'};
 if(!enabled(s)||!validSupportInputs(q)||!present(s,id)||!t?.enterprise||
    q.targetId!==localDesk(s,id)||t!==s.targets[q.targetId])return fail;
 const {kind,recipient,amount}=q.inputs,name=participants(s,id).get(recipient);
 if(!name)return fail;
 const ask=kind==='request-support',b=s.economy.balances;
 if(ask){
  if(current(s,id))return fail;
 }else if(b[id]<amount||!Number.isSafeInteger(b[recipient]+amount)||
    s.actors[id].agency&&(householdBudget(s,id)?.disposable??0)<amount)return fail;
 return {kind,recipient,amount,counterparty:name,vendor:t.enterprise.vendor,coinDelta:ask?0:-amount,
  summary:(ask?'Ask '+name+' for ':'Give '+name+' ')+amount+' copper',action:{cost:0,dc:0,seconds:60}};
}
export function applySupport(n,q,p){
 const {kind,recipient,amount,counterparty,coinDelta}=p,m=policy(n).appeals;
 if(kind==='request-support')m[q.actorId]={to:recipient,amount,at:n.time};
 else{
  const b=n.economy.balances;
  b[q.actorId]-=amount;b[recipient]+=amount;
  if(m[recipient]?.to===q.actorId)delete m[recipient];
 }
 return {kind,recipient,amount,counterparty,coinDelta,name:'Family support'};
}
export function supportChoices(s,id,t){
 if(!enabled(s)||!t||s.targets[localDesk(s,id)]!==t||!present(s,id))return [];
 const rows=[];
 for(const [recipient] of participants(s,id)){
  const offer=current(s,recipient);
  if(!current(s,id))rows.push({kind:'request-support',recipient,amount:1});
  rows.push({kind:'family-support',recipient,amount:1});
  if(offer?.to===id&&offer.amount>1)rows.push({kind:'family-support',recipient,amount:offer.amount});
 }
 return rows;
}
export function strainView(s,id){
 const p=policy(s)?.people?.[id],budget=enabled(s)&&householdBudget(s,id);
 if(!budget)return;
 // Moving money from a purse into savings cannot create artificial poverty.
 const saved=p?.saved??0;
 const deficit=Math.max(0,budget.reserve-s.economy.balances[id]-saved),requests=[];
 const daysBelowReserve=deficit&&Number.isSafeInteger(p?.lowSince)?Math.floor((s.time-p.lowSince)/day):0;
 const status=deficit?(daysBelowReserve>=7?'hardship':'strained'):budget.shortfall>saved?'shortfall':'stable';
 for(const [who,x] of Object.entries(policy(s).appeals))if(x.to===id&&current(s,who)){
  const from=disclosedPeople(s,id).get(who);
  if(from)requests.push({from,amount:x.amount});
 }
 return {deficit,status,daysBelowReserve,recoveries:p?.recoveries??0,requests};
}
function adult(s,id){
 const life=s.lifecycles?.[id],body=s.actors[id]?.living;
 return !!life&&body?.origin==='mortal'&&BigInt(life.ageSeconds)+BigInt(s.time-life.registeredAt)>=
  BigInt(racialAdultYears(body,s))*31536000n;
}
export function supportGoals(s,id){
 const a=s.actors[id],n=a?.agency;
 if(!enabled(s)||!n||a.controller!=='world'||!present(s,id))return [];
 const budget=householdBudget(s,id),record=policy(s).people?.[id];
 if(!budget)return [];
 const x=strainView(s,id),ask=x.deficit>0&&x.daysBelowReserve>=1&&!current(s,id)&&!Number(record?.saved??0);
 if(!ask&&!x.requests.length)return [];
 const targetId=localDesk(s,id);
 if(!targetId||!adult(s,id)||ask&&n.memory.some(m=>m.actorId===id&&m.intent==='enterprise'&&s.time-m.time<day))return [];
 const goals=[];
 for(const [recipient] of participants(s,id)){
  const rel=n.relationships[recipient]??{},trust=(rel.trust??0)-(rel.resentment??0),r=current(s,recipient);
  if(trust<0||(rel.fear??0)>50)continue;
  if(!ask&&(r?.to!==id||n.personality.compassion+trust<50||budget.shortfall))continue;
  if(ask&&(!adult(s,recipient)||n.personality.caution>70+trust&&x.daysBelowReserve<7))continue;
  const amount=ask?Math.min(3,x.deficit):Math.min(r.amount,s.economy.balances[id]-budget.goal,3);
  const inputs={kind:ask?'request-support':'family-support',amount,recipient};
  if(prepareSupport(s,{actorId:id,targetId,intent:'enterprise',inputs},s.targets[targetId]).reason)continue;
  goals.push({id:targetId,targetId,intent:'enterprise',inputs,source:'livelihood',motive:ask?'survival':'aid',
    priority:ask?(x.daysBelowReserve>=7?73:45):60,repeat:true,done:false});
 }
 return goals;
}
