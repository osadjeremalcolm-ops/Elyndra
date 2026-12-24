// The existing district purse owns every receipt and payment. An appropriation
// limits new spending. It neither escrows nor creates another purse.
import {authorised,authority,localActor} from './political-economy.mjs';
import {localDesk} from './family-support.mjs';
import {householdBudget} from './household-economy.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {populationAdult} from './population.mjs';

const day=86400,week=7*day,period=3*day,maximum=Number.MAX_SAFE_INTEGER;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const political=s=>s.economy?.circulation?.enterprises?.political;
const book=(s,k)=>political(s)?.districts?.[k]?.fiscal;
const district=(s,k)=>s.civilianSettlements?.[k];
const applicable=(s,k)=>political(s)?.version===1&&own(political(s).districts,k)&&
 !!district(s,k)?.fiscal&&!!district(s,k).resident&&own(s.economy.balances,k);

export function dutyPercent(s,k){
 return book(s,k)?.percent??s.economy?.circulation?.stallDutyPercent??0;
}
export function validateFiscal(s){
 const p=political(s);if(!p)return;
 for(const [k,x] of Object.entries(p.districts)){
  const f=x.fiscal;
  if(!only(f,['percent','changed','relief'])||own(f,'percent')!==own(f,'changed')||
     own(f,'changed')&&(!integer(f.changed,0,s.time)||!integer(f.percent,0,25)))
   throw Error('invalid district duty');
  if(!own(f,'relief'))continue;
  const r=f.relief;
  if(!only(r,['issuer','org','opened','amount','claims'])||typeof r.issuer!=='string'||!own(s.actors,r.issuer)||
     typeof r.org!=='string'||!own(s.organisations,r.org)||!integer(r.opened,0,Math.min(s.time,maximum-week))||
     !integer(r.amount,1,24)||!record(r.claims))throw Error('invalid relief policy');
  let paid=0;
  for(const [id,amount] of Object.entries(r.claims)){
   if(r.issuer===id||!own(s.actors,id)||!own(s.economy.balances,id)||!integer(amount,1,2))throw Error('invalid relief claimant');
   paid+=amount;
  }
  if(paid>r.amount)throw Error('relief exceeds authorisation');
 }
}

export function validFiscalInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||typeof x?.district!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(x.district)||
    ['__proto__','constructor','prototype'].includes(x.district))return false;
 if(x.kind==='set-stall-duty')return only(x,['kind','district','percent'])&&integer(x.percent,0,25);
 if(x.kind==='open-relief')return only(x,['kind','district','amount'])&&integer(x.amount,1,24);
 return x.kind==='claim-relief'&&only(x,['kind','district']);
}

function surplus(s,k){
 return Math.max(0,s.economy.balances[k]-district(s,k).fiscal.reserveCoins);
}
const confidence=(s,k)=>district(s,k).governance?.confidence[authority(s,k)]??35;
function lowFood(s,k){
 const c=district(s,k);
 return (s.goods.stocks[k][c.food]??0)<dailyCivilian(c).need*3;
}
function canRaise(s,k){
 const c=district(s,k);
 return c.stability>=50&&(!c.governance||confidence(s,k)>=40&&c.governance.grievances<60)&&!lowFood(s,k);
}
function relief(s,k){
 const r=book(s,k).relief;
 if(!r||r.org!==authority(s,k)||s.time>=r.opened+period)return;
 const remaining=r.amount-Object.values(r.claims).reduce((a,b)=>a+b,0);
 if(remaining)return {remaining,expires:r.opened+period};
}

function payable(s,id,k){
 const offer=relief(s,k);
 if(!offer||s.time+60>=offer.expires||authorised(s,id,k))return 0;
 const r=book(s,k).relief;
 if(id===r.issuer||own(r.claims,id))return 0;
 const budget=householdBudget(s,id);
 if(!budget)return 0;
 // The public fund covers basic subsistence, never private loan balances,
 // the trader's capital target or an individual's decision to move savings.
 const a=s.actors[id],b=s.economy.balances[id],saved=s.economy.circulation.enterprises.mobility?.people[id]?.saved??0;
 if(a.living.origin!=='mortal'||s.spirits?.[id])return 0;
 const need=Math.min(budget.reserve,2+budget.dependents)-b-saved;
 return Math.max(0,Math.min(2,need,surplus(s,k),offer.remaining,maximum-b));
}

export function fiscalView(s,id,k){
 if(!applicable(s,k)||!localActor(s,id,k))return;
 const offer=relief(s,k),availableAid=offer?payable(s,id,k):0;
 return {dutyPercent:dutyPercent(s,k),...(offer?{relief:offer}:{}),...(availableAid?{availableAid}:{})};
}
function plan(s,id,x){
 const {kind,district:k}=x;
 if(!applicable(s,k)||!localActor(s,id,k))return;
 const f=book(s,k);
 const base={kind,district:k,coinDelta:0,action:{seconds:300,cost:0,dc:0}};
 if(kind==='claim-relief'){
  const amount=payable(s,id,k);
  if(amount)return {...base,amount,coinDelta:amount,action:{seconds:60,cost:0,dc:0},summary:'Collect '+amount+' copper in relief'};
  return;
 }
 if(!authorised(s,id,k)||s.time>maximum-week-300)return;
 if(kind==='set-stall-duty'){
  const previousPercent=dutyPercent(s,k);
  if(previousPercent===x.percent||own(f,'changed')&&s.time-f.changed<week||
     x.percent>previousPercent&&!canRaise(s,k))return;
  return {...base,percent:x.percent,previousPercent,summary:'Set local stall duty to '+x.percent+'%'};
 }
 if(kind==='open-relief'&&(!f.relief||s.time-f.relief.opened>=week)&&x.amount<=surplus(s,k))
  return {...base,amount:x.amount,org:authority(s,k),summary:'Authorise up to '+x.amount+' copper for local relief'};
}

export function prepareFiscal(s,q,t){
 if(validFiscalInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&localDesk(s,q.actorId)===q.targetId){
  const result=plan(s,q.actorId,q.inputs);
  if(result)return result;
 }
 return {reason:'fiscal-policy-unavailable'};
}
export function applyFiscal(n,q,p){
 const {district:k,kind,amount,coinDelta}=p,f=book(n,k),c=district(n,k);
 const receipt={kind,name:c.name,coinDelta};
 if(kind==='set-stall-duty'){
  f.percent=p.percent;f.changed=n.time;
  // A new burden affects civic confidence. Cutting the rate alone cannot
  // generate standing or repeatedly farm confidence.
  if(c.governance&&p.percent>p.previousPercent){
   const penalty=Math.ceil((p.percent-p.previousPercent)/5),g=c.governance;
   g.confidence[authority(n,k)]=Math.max(0,confidence(n,k)-penalty);
   g.grievances=Math.min(100,g.grievances+penalty);c.revision=n.revision;
  }
  return {...receipt,percent:p.percent,previousPercent:p.previousPercent};
 }
 if(kind==='open-relief'){
  f.relief={issuer:q.actorId,org:p.org,opened:n.time,amount,claims:{}};
  return {...receipt,amount,expires:n.time+period};
 }
 n.economy.balances[k]-=amount;n.economy.balances[q.actorId]+=amount;
 f.relief.claims[q.actorId]=amount;c.revision=n.revision;
 return {...receipt,amount};
}

export function fiscalChoices(s,id,k){
 if(!applicable(s,k)||!localActor(s,id,k))return [];
 const claim={kind:'claim-relief',district:k};
 if(!authorised(s,id,k))return plan(s,id,claim)?[claim]:[];
 const out=[0,5,10,15,20,25].map(percent=>({kind:'set-stall-duty',district:k,percent}));
 const amount=Math.min(8,surplus(s,k));
 if(amount)out.push({kind:'open-relief',district:k,amount});
 return out.filter(x=>plan(s,id,x));
}

export function fiscalGoals(s,id,k){
 const a=s.actors[id],n=a?.agency;
 if(!n||a.controller!=='world'||!applicable(s,k)||!localActor(s,id,k)||!populationAdult(s,id))return [];
 if(!authorised(s,id,k)){
  const x={kind:'claim-relief',district:k};
  return plan(s,id,x)?[x]:[];
 }
 // Officers react to public district conditions. No neighbour's purse or
 // personal shortfall is consulted when authorising a public programme.
 const c=district(s,k),rate=dutyPercent(s,k),funds=surplus(s,k);
 const distress=lowFood(s,k)||c.displaced>0||c.stability<50||c.governance?.grievances>=40;
 const candidate=[];
 if(distress&&n.personality.compassion>=50){
  if(funds>=2)candidate.push({kind:'open-relief',district:k,amount:Math.min(8,funds)});
  if(rate>0)candidate.push({kind:'set-stall-duty',district:k,percent:Math.max(0,rate-5)});
 }else if(!distress&&funds<2&&rate<15&&n.personality.diligence>=60)
  candidate.push({kind:'set-stall-duty',district:k,percent:Math.min(15,rate+5)});
 return candidate.filter(x=>plan(s,id,x)).slice(0,1);
}
