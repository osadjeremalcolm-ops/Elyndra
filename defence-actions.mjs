import {prepareShiftEffort} from './physical-health.mjs';
// Peacetime company orders are ordinary local business. Once raised, the
// company is a normal formation available to the existing warfare system.
import {isDeepStrictEqual} from 'node:util';
import {own,key,only} from './court-government.mjs';
import {localDesk} from './family-support.mjs';
import {defencePost,day,warrantLife,current,turnout,condition,provisions,atHome,atWar} from './territorial-defence.mjs';
import {defenceCover} from './defence-pressure.mjs';
import {validServiceInputs,prepareService,applyService,serviceChoices,serviceView} from './defence-service.mjs';
import {allocateMilitary,canAllocate,militaryFunds} from './economic-funding.mjs';
import {dailyNeed,projectedMilitary} from './military-logistics.mjs';
import {applyCivilian,allocateRecruits} from './civilian-economy.mjs';
import {registerWarfare,applyWarfare} from './warfare.mjs';
import {applySettlement} from './military-settlement.mjs';

const orders={
 'open-defence':300,'close-defence':300,'fund-defence':300,'release-defence':300,
 'raise-company':1800,'recall-company':600,'renew-company':300,'train-guardians':3600,'stand-down':900,'supply-company':600,
 'drill-company':3600,'post-watch':600,'tend-company':1800,'rally-company':900,'assume-command':600
};
const amount=k=>['fund-defence','release-defence','supply-company'].includes(k);
const field=k=>k==='raise-company'?'count':amount(k)?'amount':undefined;
const positive=n=>Number.isSafeInteger(n)&&n>=1&&n<=1000000;
export function validDefenceInputs(q){
 if(q.intent!=='enterprise'||!q.inputs)return false;
 if(validServiceInputs(q))return true;
 const x=q.inputs,k=x.kind,f=field(k);
 return typeof k==='string'&&own(orders,k)&&key(x.district)&&(!f||positive(x[f]))&&
  only(x,['kind','district',...(f?[f]:[])]);
}
const unattached=(s,id)=>!Object.values(s.militaryUnits??{}).some(u=>u.commander===id);
function vacant(s,h){
 const id=h.unit.commander,a=s.actors[id],o=s.organisations[h.org];
 return !a?.living||!!s.lifecycles?.[id]?.death||!!s.reincarnations?.[id]||
  !o.roles[o.members[id]?.role]?.permissions.some(k=>k==='appoint'||k==='command');
}
function freeToTransfer(s,h){
 // Never invalidate a pre-existing order bound to a particular commander.
 const generated=new Set(Object.values(s.conquest?.wars??{}).flatMap(w=>Object.keys(w.orders??{})));
 return !Object.entries(s.targets).some(([k,t])=>!generated.has(k)&&t.warfare?.unit===h.d.unit&&t.context?.actorId===h.unit.commander);
}
function build(s,h,x,end){
 const {d,c,org,officer,treasurer,id,open,unit:u}=h,k=x.kind;
 const funds=militaryFunds(s,org),n=x.amount,m=x.count,seconds=orders[k];
 const quote=(summary,info={})=>({...x,org,coinDelta:0,action:{seconds,cost:0,dc:0},summary,...info});
 if(k==='open-defence'){
  if(officer&&!current(s,d.warrant)&&c.resident&&Number.isSafeInteger(end+warrantLife))
   return quote('Authorise local defence for seven days');
  return;
 }
 if(k==='release-defence'){
  if(treasurer&&!open&&canAllocate(s,org,n,true))
   return quote('Return '+n+' copper to the treasury');
  return;
 }
 if(k==='close-defence'){
  if(officer&&open)return quote('Close recruitment and voluntary service');
  return;
 }
 if(k==='fund-defence'){
  if(treasurer&&open&&canAllocate(s,org,n))return quote('Allocate '+n+' copper to military funds');
  return;
 }
 if(k==='raise-company'){
  if(!open||!officer||m<5||m>turnout(h)||funds<m||!Number.isSafeInteger(end+warrantLife))return;
  if(!u?!unattached(s,id):!atHome(s,h)||u.commander!==id||u.active||u.wounded||u.reserve||
    u.capacity+Math.max(0,m-(u.released??0))>1000000)return;
  const food=Math.max(0,7*Math.ceil(m/10)-(u?.supplies??0));
  if(food>provisions(s,h))return;
  return quote('Muster '+m+' volunteers · '+m+' copper · '+food+' provisions',{food,...(d.unit?{unit:d.unit}:{})});
 }
 if(!atHome(s,h))return;
 if(k==='assume-command'){
  if(officer&&unattached(s,id)&&vacant(s,h)&&freeToTransfer(s,h))
   return quote('Take up the vacant command',{unit:d.unit,prior:u.commander});
  return;
 }
 if(!officer||u.commander!==id)return;
 const unit=d.unit,need=dailyNeed(u);
 if(k==='recall-company'){
  const food=Math.max(0,7*Math.ceil(u.reserve/10)-u.supplies);
  if(open&&u.reserve&&!u.active&&!u.wounded&&funds>=u.reserve&&food<=provisions(s,h)&&
     !c.shortageDays&&c.stability>=40&&Number.isSafeInteger(end+warrantLife))
   return quote('Recall '+u.reserve+' reservists · '+u.reserve+' copper · '+food+' provisions',{unit,count:u.reserve,food});
  return;
 }
 if(k==='stand-down'){
  if((u.active||u.reserve)&&!atWar(s,h)&&!u.wounded)
   return quote('Return '+(u.active+u.reserve)+' personnel to civilian life',{unit,count:u.active+u.reserve});
  return;
 }
 if(!need)return;
 if(k==='supply-company'){
  if(n<=provisions(s,h)&&u.supplies+n<=need*14)
   return quote('Draw '+n+' provisions from the district surplus',{unit});
  return;
 }
 if(k==='tend-company'){
  if(u.wounded&&u.supplies>=need+Math.ceil(u.wounded/10))return quote('Tend the wounded',{unit});
  return;
 }
 if(k==='renew-company'){
  if(open&&u.active&&d.paidUntil<=end&&funds>=u.active+u.wounded&&Number.isSafeInteger(end+warrantLife))
   return quote('Renew seven days of service · '+(u.active+u.wounded)+' copper',{unit,coins:u.active+u.wounded});
  return;
 }
 if(!u.active||d.paidUntil<=end||u.supplies<need+Math.ceil(u.active/10))return;
 if(k==='train-guardians'&&u.kind==='infantry'&&u.training>=45&&u.morale>=65&&u.active>=5&&
   funds>=u.active&&u.supplies>=3*need&&(!own(d,'drilled')||end-d.drilled>=day))
  return quote('Train the company as guardians · '+u.active+' copper · '+(2*need)+' provisions',
   {unit,coins:u.active,food:2*need,effort:'light'});
 if(k==='rally-company'&&u.morale<80)return quote('Rally the home company',{unit});
 if(k==='post-watch'&&u.active>=5&&u.morale>=50&&u.training>=25&&
   !current(s,d.watch)&&end+day<=d.paidUntil)return quote('Post a district guard for one day',{unit});
 if(k==='drill-company'&&u.morale>=50&&u.training<60&&(!own(d,'drilled')||end-d.drilled>=day))
  return quote('Lead a company drill · 1 hour',{unit,food:Math.ceil(u.active/10),effort:'light'});
}
function plan(s,id,x,settling=false){
 const end=s.time+(settling?0:orders[x.kind]);
 if(!Number.isSafeInteger(end))return;
 const final=settling?s:projectedMilitary(s,orders[x.kind]),h=defencePost(final,id);
 if(!h||h.key!==x.district)return;
 const p=build(final,h,x,end);
 if(!settling&&p?.effort&&prepareShiftEffort(s,id,p,p.action).reason)return;
 return p;
}
export function prepareDefence(s,q,t){
 if(validServiceInputs(q))return prepareService(s,q,t);
 if(validDefenceInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const p=plan(s,q.actorId,q.inputs);
  if(p)return p;
 }
 return {reason:'defence-unavailable'};
}
function draw(n,h,u,amount){
 if(!amount)return;
 const stock=n.goods.stocks[h.key],item=h.c.food;
 stock[item]-=amount;if(!stock[item])delete stock[item];
 u.supplies+=amount;
}
function raise(n,q,p,h){
 const {d,c,org,id}=h,count=p.count;
 if(!h.unit){
  let k='company-'+n.revision;
  for(let suffix=1;own(n.militaryUnits,k);suffix++)k='company-'+n.revision+'-'+suffix;
  registerWarfare(n,{militaryUnits:{[k]:{org,commander:id,name:c.name+' Guard',kind:'infantry',
   location:c.location,capacity:count,training:25,supplyItem:c.food,sourceSettlement:h.key}}});
  d.unit=k;
 }else{
  // Remuster into released places first. Dead, captive and deserted
  // personnel are never resurrected, and new recruits start untrained.
  const u=h.unit;
  allocateRecruits(n,{location:c.location,org,capacity:count,sourceSettlement:h.key});
  const reuse=Math.min(u.released??0,count);
  if(reuse)u.released-=reuse;
  u.capacity+=count-reuse;u.reserve+=count;u.kind='infantry';u.training=25;u.morale=70;
 }
 const u=n.militaryUnits[d.unit];
 delete d.drilled;delete d.watch;
 d.raised=n.time;d.paidUntil=n.time+warrantLife;
 draw(n,h,u,p.food);
 applyWarfare(n,q,{p:{kind:'muster',unit:d.unit,count,coins:count}},true);
}
export function applyDefence(n,q,p){
 if(validServiceInputs(q))return applyService(n,q,p);
 const {actorId:id,inputs:x}=q;
 if(!validDefenceInputs(q)||q.targetId!==localDesk(n,id)||!isDeepStrictEqual(plan(n,id,x,true),p))
  throw Error('stale defence order');
 const h=defencePost(n,id),{d,c,org,unit:u}=h,kind=p.kind;
 const r={kind,name:p.summary,district:h.key,coinDelta:0};
 if(kind==='open-defence')d.warrant={by:id,issued:n.time,until:n.time+warrantLife};
 else if(kind==='close-defence')delete d.warrant;
 else if(kind==='fund-defence'||kind==='release-defence')r.militaryFunds=allocateMilitary(n,org,p.amount,kind==='release-defence');
 else if(kind==='raise-company'){
  raise(n,q,p,h);r.recruited=p.count;r.coinsSpent=p.count;r.provisions=p.food;
 }else{
  const unit=d.unit;
  if(kind==='stand-down'){
   if(u.active)applySettlement(n,q,{p:{kind:'demobilize',unit}});
   applyCivilian(n,{p:{kind:'repatriate',unit,settlement:h.key,count:p.count,org}});
   const stock=n.goods.stocks[h.key],back=Math.min(u.supplies,c.storage-(stock[c.food]??0));
   if(back){stock[c.food]=(stock[c.food]??0)+back;u.supplies-=back;}
   r.returned=p.count;r.provisions=back;delete d.watch;d.paidUntil=n.time;
  }else if(kind==='recall-company'){
   draw(n,h,u,p.food);
   applyWarfare(n,q,{p:{kind:'muster',unit,count:p.count,coins:p.count}},true);
   d.paidUntil=n.time+warrantLife;
   r.recalled=p.count;r.coinsSpent=p.count;r.provisions=p.food;
  }else if(kind==='train-guardians'){
   n.economy.militaryFunds[org]-=p.coins;u.supplies-=p.food;u.kind='guardian';
   d.drilled=n.time;r.coinsSpent=p.coins;r.suppliesSpent=p.food;
  }else if(kind==='assume-command'){
   u.commander=id;delete d.watch;
   for(const w of Object.values(n.conquest?.wars??{}))for(const k of Object.keys(w.orders??{})){
    const t=n.targets[k];if(t.warfare.unit===unit)t.context.actorId=id;
   }
  }
  else if(kind==='supply-company')draw(n,h,u,p.amount);
  else if(kind==='renew-company'){
   n.economy.militaryFunds[org]-=p.coins;r.coinsSpent=p.coins;d.paidUntil=n.time+warrantLife;
  }else if(kind==='drill-company'){
   u.training=Math.min(60,u.training+5);u.supplies-=p.food;d.drilled=n.time;r.training=u.training;r.suppliesSpent=p.food;
  }else if(kind==='post-watch')d.watch={by:id,posted:n.time,until:n.time+day};
  else{
   const result=applyWarfare(n,q,{p:{unit,kind:kind==='tend-company'?'recover-wounded':'rally'}},true);
   r.suppliesSpent=result.suppliesSpent;
   if(result.recovered)r.recovered=result.recovered;
  }
  u.revision=n.revision;
 }
 if(d.unit&&h.officer&&p.kind!=='open-defence'&&p.kind!=='close-defence'){
  const company=n.militaryUnits[d.unit];
  Object.assign(r,{unit:d.unit,active:company.active,supplies:company.supplies});
 }
 return r;
}

// Offer a short menu at the existing local desk. Officers may also specify
// a smaller lawful count or a different affordable sum in a freeform order.
function capacity(s,h){
 const u=h.unit;
 return Math.min(turnout(h),10*Math.floor((provisions(s,h)+(u?.supplies??0))/7));
}
function choice(h,kind,n){
 const f=field(kind);
 return {kind,district:h.key,...(f?{[f]:n}:{})};
}
export function defenceChoices(s,id){
 const h=defencePost(s,id);
 if(!h)return [];
 const list=serviceChoices(s,id);
 if(!h.officer&&!h.treasurer)return list;
 const {org,unit:u}=h,funds=militaryFunds(s,org);
 const offer=(kind,n)=>{
  if(field(kind)&&!positive(n))return;
  const x=choice(h,kind,n);
  if(plan(s,id,x))list.push(x);
 };
 for(const k of Object.keys(orders))if(!field(k))offer(k);
 const free=s.economy.balances[org]-(s.organisations[org].livelihood?.coinReserve??0);
 offer('fund-defence',Math.min(20,free));
 offer('release-defence',Math.min(20,funds));
 const cap=Math.min(capacity(s,h),funds);
 for(const n of new Set([5,10,cap]))if(n<=cap)offer('raise-company',n);
 if(u)offer('supply-company',Math.min(provisions(s,h),dailyNeed(u)*14-u.supplies));
 return list;
}
export function defencePriority(s,id,x){
 if(validServiceInputs({intent:'enterprise',inputs:x}))return 53;
 const h=defencePost(s,id);
 if(!h)return 0;
 const risk=condition(s,h);
 if(risk.war||risk.escalated)return 89;
 if(x.kind==='supply-company'||x.kind==='tend-company')return 86;
 if(risk.warning||risk.concern&&h.open)return 80;
 return 67;
}
export function defenceGoals(s,id){
 const a=s.actors[id],t=a?.agency?.personality;
 if(a?.controller!=='world'||!t)return [];
 const h=defencePost(s,id);
 if(!h)return [];
 if(!h.officer&&!h.treasurer)return serviceChoices(s,id,true).slice(0,1);
 const {c,d,org,unit:u}=h,risk=condition(s,h),funds=militaryFunds(s,org);
 const respond=risk.war||risk.escalated||risk.warning||risk.concern&&t.caution+t.diligence>=80;
 const prepare=t.caution+t.diligence>=145&&c.stability>=60&&c.infrastructure>=60;
 const distressed=c.shortageDays||c.displaced||c.stability<50;
 const ready=respond||prepare&&!distressed&&capacity(s,h)>=5;
 const seek=(kind,n)=>{
  if(field(kind)&&!positive(n))return [];
  const x=choice(h,kind,n);
  return plan(s,id,x)?[x]:[];
 };
 if(u&&atHome(s,h)){
  if(vacant(s,h))return seek('assume-command');
  if(id===u.commander){
   if(!risk.war&&(distressed||!respond&&d.paidUntil<=s.time)&&(u.active||u.reserve)&&!u.wounded)
    return seek('stand-down');
   if(dailyNeed(u)&&risk.days<3&&provisions(s,h)>0)
    return seek('supply-company',Math.min(provisions(s,h),dailyNeed(u)*7-u.supplies));
   if(u.wounded)return seek('tend-company');
   if(u.active&&d.paidUntil>s.time){
    if(u.morale<50)return seek('rally-company');
    if(!current(s,d.watch)&&u.active>=5&&d.paidUntil>=s.time+day+600)
     return seek('post-watch');
    if(respond&&risk.days>=4&&t.diligence>=60&&u.kind==='infantry'&&u.training>=45&&funds>=u.active&&
      u.morale>=65&&(!d.drilled||s.time-d.drilled>=day))return seek('train-guardians');
    if(risk.days>=4&&t.diligence>=55&&u.training<(respond?55:40))
     return seek('drill-company');
    return [];
   }
  }
 }
 const demand=u?.active||u?.reserve||Math.min(capacity(s,h),risk.war?50:risk.escalated?20:10);
 const relief=distressed&&t.compassion+t.diligence>=110;
 if(!h.open){
  const due=respond||!d.warrant||s.time>=d.warrant.issued+30*day;
  if((ready&&(demand>=5||u?.active||u?.reserve)||relief)&&due&&(funds||canAllocate(s,org,relief?2:demand)))
   return seek('open-defence');
  return [];
 }
 const need=(ready&&(demand>=5||u?.active||u?.reserve)?demand+(u?.wounded??0):0)+(relief?2:0);
 if(h.treasurer&&funds<need){
  // A named shift may spend part of an appropriation. Replenish only
  // for the remaining muster or a real local vacancy.
  const shifts=h.c.governance?.serviceDays?.['public-safety']===Math.floor(s.time/day)?1:2;
  const amount=need-funds-(relief?2-shifts:0);
  if(amount>0&&canAllocate(s,org,amount))return seek('fund-defence',amount);
 }
 if(!h.officer||!ready||!u?.active&&!u?.reserve&&demand<5)return [];
 if(u?.active)return seek('renew-company');
 if(u?.reserve)return seek('recall-company');
 return seek('raise-company',demand);
}
export function defenceView(s,id){
 const h=defencePost(s,id);
 if(!h)return;
 const {d,c,org,unit:u}=h,rows=[];
 if(h.open)rows.push({label:c.name,value:'Local service open'});
 if(current(s,d.watch))rows.push({label:'District guard',value:defenceCover(s,h.key)?'On watch':'Protection interrupted'});
 if(h.officer||h.treasurer){
  rows.push({label:'Military funds',value:militaryFunds(s,org)+' copper'});
  if(h.officer){
   const risk=condition(s,h);
   if(risk.escalated)rows.push({label:'Known threat',value:'Exceptional power reported'});
   if(u)rows.push({label:u.name,value:(u.kind==='guardian'?'Guardians':'Infantry')+' · '+u.active+' active · '+u.wounded+' wounded · '+u.reserve+' in reserve'},
    {label:'Readiness',value:'Training '+u.training+' · morale '+u.morale+' · '+risk.days+' days of food'},
    {label:'Duty',value:!atHome(s,h)?'Unavailable':!u.active?'Stood down':s.time<d.paidUntil?'In service':'Renewal due'});
   else if(h.open)rows.push({label:'Recruitment',value:capacity(s,h)+' places provisionable'});
  }
 }
 rows.push(...(serviceView(s,id)??[]));
 return rows.length?rows:undefined;
}
export function nextDefenceBoundary(s,id){
 const h=defencePost(s,id);
 if(!h)return Infinity;
 const {d,unit:u}=h,at=[];
 if(h.open)at.push(d.warrant.until);
 if(current(s,d.watch))at.push(d.watch.until);
 if(h.officer){
  if(u?.active)at.push(d.paidUntil);
  if(d.drilled!==undefined)at.push(d.drilled+day);
  if(d.warrant)at.push(d.warrant.issued+30*day);
 }
 if(s.actors[id].controller==='world'&&(h.open||h.officer&&u?.active))at.push((Math.floor(s.time/day)+1)*day);
 return Math.min(Infinity,...at.filter(n=>Number.isSafeInteger(n)&&n>s.time));
}
export function defenceNotice(s,x,id){
 const h=defencePost(s,id);
 if(h?.key!==x.district)return Infinity;
 return h.officer||h.treasurer||h.open&&['fund-defence','open-defence'].includes(x.kind)?s.time:Infinity;
}
