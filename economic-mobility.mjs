// A purse remains the only spendable balance. Saved coins are a restricted
// holding, like an earmarked treasury allocation. Deposits earn no interest.
import {householdBudget} from './household-economy.mjs';
import {socialObligations} from './dialogue.mjs';
import {localDesk,ensurePurse} from './family-support.mjs';
import {populationAdult} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>plain(x)&&Object.keys(x).every(k=>keys.includes(k));
const uint=n=>Number.isSafeInteger(n)&&n>=0;
const amount=n=>uint(n)&&n>0;
const decimal=n=>typeof n==='string'&&/^(0|[1-9]\d{0,37})$/.test(n);
const day=86400,max=Number.MAX_SAFE_INTEGER;
const firms=s=>s.economy?.circulation?.enterprises;
const policy=s=>firms(s)?.mobility;
const account=(s,id)=>policy(s)?.people[id];
const counts=['earned','received','spent','inherited','dividends','support'];
const fields=['since','opening','peak','saved','lowSince','recoveries','lastSaving',...counts];

// New accounts are enrolled during registration, before the GM's validated
// historical holdings are applied. Both stages use the same opening record.
// Never run settlement or count opening money as wages, aid or recovery.
export function initializePurseHistory(s,id){
 const m=policy(s);if(!m)return;
 const budget=householdBudget(s,id);if(!budget)return;
 const cash=s.economy.balances[id];
 m.people[id]={since:s.time,opening:cash,peak:String(cash),saved:0,recoveries:0,
  ...(cash<budget.reserve?{lowSince:s.time}:{}),...Object.fromEntries(counts.map(k=>[k,'0']))};
}
export function installMobility(s,config){
 const e=firms(s);
 if(config!==undefined){
  if(e?.networks?.version!==1||own(e,'mobility')||!only(config,['version'])||config.version!==1)
   throw Error('invalid economic mobility');
  e.mobility={version:1,people:{},appeals:{},ventures:{},work:{experience:{},posts:{}}};
 }
 const added=[];
 if(policy(s)){
  const locations=new Set();
  for(const [id,a] of Object.entries(s.actors)){
   if(!own(e.mobility.people,id))initializePurseHistory(s,id);
   if(account(s,id))locations.add(a.location);
  }
  for(const location of locations){const key=ensurePurse(s,location);if(key)added.push(key);}
 }
 return added;
}

export function validateMobility(s){
 const e=firms(s);if(!own(e,'mobility'))return;
 const m=e.mobility;
 if(e.networks?.version!==1||!only(m,['version','people','appeals','ventures','work'])||m.version!==1||
    !plain(m.people)||!plain(m.appeals)||!plain(m.ventures)||!plain(m.work))throw Error('invalid economic mobility');
 for(const [id,r] of Object.entries(m.people)){
  if(!own(s.actors,id)||!own(s.economy.balances,id)||!only(r,fields)||!uint(r.since)||r.since>s.time||
     !uint(r.saved)||!uint(r.opening)||!uint(r.recoveries)||!decimal(r.peak)||BigInt(r.peak)<r.opening||
     counts.some(k=>!decimal(r[k]))||['lastSaving','lowSince'].some(k=>own(r,k)&&(!uint(r[k])||r[k]<r.since||r[k]>s.time))||
     r.saved&&s.lifecycles?.[id]?.settlement)throw Error('invalid personal finances');
 }
}
const add=(r,k,n)=>{r[k]=String(BigInt(r[k])+BigInt(n));};
function assess(s,id,r){
 const b=householdBudget(s,id);if(!b)return;
 if(s.economy.balances[id]<b.reserve-r.saved)r.lowSince??=s.time;
 else if(own(r,'lowSince')){r.recoveries++;delete r.lowSince;}
}

// Private calendar cuts share the list of established accounts. A
// re-registration or a broad transaction starts a new batch. The key is
// the append callback for one synchronous wait, never a saved campaign.
const memberships=new WeakMap();
export function observeAccounts(s,n,id,scope){
 const people=policy(n)?.people;
 if(!scope||!people||policy(s)?.people!==people||s.history!==n.history||
    s.economy.balances===n.economy.balances)return;
 let batch=memberships.get(scope);
 if(!batch||batch.people!==people){
  const names=Object.keys(s.actors);
  batch={people,order:new Map(names.map((key,i)=>[key,i])),pending:names.filter(key=>!own(people,key))};
  memberships.set(scope,batch);
 }
 // Private drills and local work can still settle arrears, wages, loan
 // repayments and indirect transfers. Collect every written balance.
 const raw=n.economy.balances,touched=new Set([id]);
 const observed=new Proxy(raw,{
  defineProperty(o,key,descriptor){
   touched.add(key);return Reflect.defineProperty(o,key,descriptor);
  },
  deleteProperty(o,key){
   touched.add(key);return Reflect.deleteProperty(o,key);
  }
 });
 n.economy.balances=observed;
 return ()=>{
  const same=n.economy.balances===observed;
  if(same)n.economy.balances=raw;
  // A newly formed rift can add inhabitants. Re-enrol everyone in
  // actor order when the membership changes, even on a quiet wait.
  if(!same||people!==policy(n)?.people||Object.keys(n.actors).length!==batch.order.size){
   memberships.delete(scope);return;
  }
  for(const key of batch.pending)touched.add(key);
  return [...touched].filter(key=>batch.order.has(key)).sort((a,b)=>batch.order.get(a)-batch.order.get(b));
 };
}

// Compare the two settled states once. Include counterparties and dawn aid,
// even on a wait, and leave untouched bystanders out of the history scan.
export function settleMobility(s,n,q,result,affected){
 const m=policy(n),prior=policy(s);if(!m||!prior)return;
 const before=s.economy.balances,after=n.economy.balances;
 const dawn=Math.floor(s.time/day)!==Math.floor(n.time/day);
 for(const id of !dawn&&affected||Object.keys(n.actors)){
  // Independent cuts usually leave bystanders in the same place and
  // purse. Check actual balances, including any automatic loan payment,
  // before touching the rest of an established account. Recheck every
  // household on a change of day, and always enrol newly eligible actors.
  const r=m.people[id],acting=q.actorId===id;
  if(!dawn&&!acting&&r?.saved!==undefined&&before[id]===after[id]&&
     (prior.people===m.people||r.saved===prior.people[id]?.saved)&&
     s.actors[id]?.location===n.actors[id].location)continue;
  if(!own(after,id))continue;
  if(!own(m.people,id)){initializePurseHistory(n,id);if(m.people[id])ensurePurse(n,n.actors[id].location);continue;}
  if(s.actors[id]?.location!==n.actors[id].location)ensurePurse(n,n.actors[id].location);
  const old=prior.people[id];
  if(!old)continue;
  const change=before[id]!==after[id]||r.saved!==old.saved;
  if(change){
   const total=BigInt(after[id])+BigInt(r.saved);
   const delta=total-(BigInt(before[id])+BigInt(old.saved));
   if(total>BigInt(r.peak))r.peak=String(total);
   if(delta>0n)add(r,'received',delta);
   if(delta<0n)add(r,'spent',-delta);
  }
  if(result.success){
   if(acting&&['work-project','build-project','estate-service','watch-defence','support-defence','shelter-work'].includes(result.finance?.kind)&&result.finance.coinDelta>0)add(r,'earned',result.finance.coinDelta);
   if(acting&&q.intent==='work'&&result.occupation?.coinDelta>0)add(r,'earned',result.occupation.coinDelta);
   if(acting&&result.finance?.kind==='claim'&&result.finance.coinDelta>0)add(r,'dividends',result.finance.coinDelta);
   if(acting&&result.legacy?.kind==='inherit')add(r,'inherited',result.legacy.coins);
   if(result.finance?.kind==='family-support'&&result.finance.recipient===id)add(r,'support',result.finance.amount);
  }
  assess(n,id,r);
 }
 // A departure can change the reserve of someone staying at home.
 if(s.actors[q.actorId]?.location!==n.actors[q.actorId]?.location){
  for(const [id,k] of Object.entries(n.kinship??{}))if(id===q.actorId)
   for(const a of new Set([...k.parents,...Object.keys(k.caregivers??{})]))if(m.people[a])assess(n,a,m.people[a]);
 }
}

// Face values remain separate from cash. Avoid guessing the sale price of
// shares, private property, equipment or outstanding business claims.
export function financialView(s,id){
 const r=account(s,id);if(!r||!householdBudget(s,id))return;
 const cash=BigInt(s.economy.balances[id])+BigInt(r.saved);
 let debt=0n,loans=0n,claims=0n,stakes=0;
 for(const x of socialObligations(s,id)){
  if(x.borrower===id)debt+=BigInt(x.amount);
  if(x.lender===id)loans+=BigInt(x.amount);
 }
 for(const f of Object.values(firms(s).firms)){
  if(f.holders[id]){stakes++;claims+=BigInt(f.holders[id].due)/20n;}
  if(f.note?.lender===id)loans+=BigInt(f.note.outstanding);
 }
 return {opening:r.opening,since:r.since,saved:r.saved,peak:r.peak,liquid:String(cash),change:String(cash-BigInt(r.opening)),
  afterDebt:String(cash-debt),debt:String(debt),receivables:String(loans),distributionsDue:String(claims),stakes,
  ...Object.fromEntries(counts.map(k=>[k,r[k]]))};
}

export function validSavingsInputs(q){
 const x=q.inputs;
 return q.intent==='enterprise'&&only(x,['kind','amount'])&&['save-coins','draw-savings'].includes(x.kind)&&amount(x.amount);
}
function usable(s,id,t){
 const a=s.actors[id];
 return !!account(s,id)&&a?.living?.health.hp>0&&!a.possession&&!a.wildlife&&!s.lifecycles?.[id]?.death&&
  !s.reincarnations?.[id]&&!activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  t?.location===a.location&&s.targets[localDesk(s,id)]===t;
}
export function savingsChoices(s,id,t){
 if(!usable(s,id,t))return [];
 const r=account(s,id),cash=s.economy.balances[id],choices=[];
 if(cash&&r.saved<max)choices.push({kind:'save-coins',amount:1});
 if(r.saved&&cash<max)choices.push({kind:'draw-savings',amount:1});
 return choices;
}
export function prepareSavings(s,q,t){
 const id=q.actorId,fail={reason:'savings-unavailable'};
 if(!validSavingsInputs(q)||s.targets[q.targetId]!==t||!usable(s,id,t))return fail;
 const {kind,amount}=q.inputs,r=account(s,id),cash=s.economy.balances[id],budget=householdBudget(s,id);
 const draw=kind==='draw-savings';
 if(!budget||(draw?r.saved<amount||cash>max-amount:cash<amount||r.saved>max-amount||
    s.actors[id].agency&&cash-amount<budget.goal))return fail;
 return {kind,amount,vendor:t.enterprise.vendor,coinDelta:draw?amount:-amount,action:{seconds:60,dc:0,cost:0},
  summary:(draw?'Draw from savings':'Set aside')+' · '+amount+' copper'};
}
export function applySavings(n,q,p){
 const r=account(n,q.actorId);
 n.economy.balances[q.actorId]+=p.coinDelta;r.saved-=p.coinDelta;r.lastSaving=n.time;
 return {kind:p.kind,name:'Personal savings',coinDelta:p.coinDelta,saved:r.saved};
}
export function savingsGoals(s,id){
 const r=account(s,id),a=s.actors[id],n=a?.agency;
 if(!r||a.controller!=='world'||!n||!populationAdult(s,id)||n.militaryStrategy||n.politicalStrategy||
    n.civilianStewardship||!r.saved&&r.earned==='0'&&r.dividends==='0')return [];
 const cash=s.economy.balances[id],budget=householdBudget(s,id);if(!budget)return [];
 const draw=cash<budget.reserve;
 const spare=cash-budget.goal;
 if(!draw&&(n.personality.caution<50||r.lastSaving!==undefined&&s.time-r.lastSaving<day||
    spare<4||r.saved>=budget.goal||n.livelihood?.commerce?.length))return [];
 const amount=draw?Math.min(r.saved,budget.goal-cash):Math.min(budget.goal-r.saved,Math.floor(spare/2));
 if(amount<1)return [];
 const targetId=localDesk(s,id);if(!targetId)return [];
 const inputs={kind:draw?'draw-savings':'save-coins',amount},intent='enterprise';
 if(prepareSavings(s,{actorId:id,targetId,intent,inputs},s.targets[targetId]).reason)return [];
 return [{id:targetId,targetId,intent,inputs,source:'livelihood',motive:draw?'survival':'duty',
  priority:draw?90:30,repeat:true,done:false}];
}
