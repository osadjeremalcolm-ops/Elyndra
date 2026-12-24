// Short public clean-up shifts support civic stability. Material reconstruction
// and permanent services remain civilian orders with their own inputs.
import {authority,authorised,localActor,politicalEconomy} from './political-economy.mjs';
import {lightWorkAvailable} from './subsistence-work.mjs';
import {householdBudget} from './household-economy.mjs';
const hour=3600,week=168*hour,term=72*hour,limit=90;
const district=(s,k)=>politicalEconomy(s)?.districts[k];
const only=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(f=>fields.includes(f));
const count=x=>Number.isSafeInteger(x)&&x>=1&&x<=4;
const wage=x=>x===1||x===2;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
function room(s,k,pay){
 const c=s.civilianSettlements[k],cash=s.economy.balances[k]-c.fiscal.reserveCoins;
 return c.resident&&c.infrastructure>0?Math.max(0,Math.min(4,limit-c.stability,Math.floor(cash/pay))):0;
}
export function validWorksInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||typeof x?.district!=='string'||!Object.hasOwn(x,'district'))return false;
 if(x.kind==='open-works')return only(x,['kind','district','shifts','wage'])&&count(x.shifts)&&wage(x.wage);
 return x.kind==='work-project'&&only(x,['kind','district']);
}
export function worksView(s,k){
 const w=district(s,k)?.works;
 if(!w||w.org!==authority(s,k)||s.time+hour>w.opened+term)return;
 const remaining=Math.min(w.shifts-w.workers.length,room(s,k,w.wage));
 if(remaining>0)return {remaining,wage:w.wage,expires:w.opened+term};
}
function plan(s,id,x){
 const {kind,district:k,shifts,wage}=x,w=district(s,k)?.works;
 if(!localActor(s,id,k)||!own(politicalEconomy(s).districts,k))return;
 if(kind==='open-works'){
  if(!authorised(s,id,k)||shifts>room(s,k,wage)||w&&s.time<w.opened+week||s.time>Number.MAX_SAFE_INTEGER-week-300)return;
  return {kind,district:k,org:authority(s,k),shifts,wage,coinDelta:0,action:{seconds:300,cost:0,dc:0},
   summary:'Offer '+shifts+' public clean-up '+(shifts===1?'shift':'shifts')+' at '+wage+' copper each'};
 }
 if(!worksView(s,k)||!lightWorkAvailable(s,id)||w.issuer===id||w.workers.includes(id)||authorised(s,id,k)||
    !Number.isSafeInteger(s.economy.balances[id]+w.wage))return;
 return {kind,district:k,coinDelta:w.wage,effort:'light',action:{seconds:hour,cost:0,dc:0},
  summary:'Work one hour on public clean-up for '+w.wage+' copper'};
}
export function prepareWorks(s,q){
 return validWorksInputs(q)&&plan(s,q.actorId,q.inputs)||{reason:'public-works-unavailable'};
}
export function applyWorks(n,q,p){
 const {district:k,kind,org,shifts,wage,coinDelta}=p,c=n.civilianSettlements[k],ledger=district(n,k);
 const receipt={kind,name:c.name,coinDelta};
 if(kind==='open-works'){
  ledger.works={issuer:q.actorId,org,opened:n.time,shifts,wage,workers:[]};
  return {...receipt,shifts,wage,expires:n.time+term};
 }
 const b=n.economy.balances;
 b[k]-=coinDelta;b[q.actorId]+=coinDelta;ledger.works.workers.push(q.actorId);
 c.stability++;c.revision=n.revision;
 return {...receipt,stability:c.stability};
}
export function worksChoices(s,id,k){
 const xs=[{kind:'work-project',district:k}];
 if(authorised(s,id,k))for(const wage of [1,2]){
  const shifts=room(s,k,wage);
  if(shifts)xs.push({kind:'open-works',district:k,wage,shifts});
 }
 return xs.filter(x=>plan(s,id,x));
}
export function worksGoals(s,id,k){
 const c=s.civilianSettlements[k],a=s.actors[id],p=a.agency.personality;
 if(authorised(s,id,k)){
  if(c.stability>=65||p.diligence<50)return [];
  return worksChoices(s,id,k).slice(0,1);
 }
 if(!worksView(s,k))return [];
 const b=householdBudget(s,id);
 if(!b||s.economy.balances[id]>=b.reserve||p.diligence<35)return [];
 return worksChoices(s,id,k);
}
export function validateWorks(s){
 for(const x of Object.values(politicalEconomy(s).districts)){
  if(!own(x,'works'))continue;
  const w=x.works;
  if(!only(w,['issuer','org','opened','shifts','wage','workers'])||typeof w.issuer!=='string'||!own(s.actors,w.issuer)||
    typeof w.org!=='string'||!own(s.organisations,w.org)||!Number.isSafeInteger(w.opened)||w.opened<0||
    w.opened>Math.min(s.time,Number.MAX_SAFE_INTEGER-week)||!count(w.shifts)||!wage(w.wage)||
    !Array.isArray(w.workers)||w.workers.length>w.shifts||new Set(w.workers).size!==w.workers.length||
    w.workers.some(id=>typeof id!=='string'||id===w.issuer||!own(s.actors,id)||!own(s.economy.balances,id)))
   throw Error('invalid public works');
 }
}
