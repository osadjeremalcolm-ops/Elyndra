import {housingCapacity} from './architecture-district.mjs';
// Relief follows the current front, including wars authored before conquest
// orders existed. Only the civilian owner changes an anonymous cohort.
import {isDeepStrictEqual} from 'node:util';
import {adult,key,own,only} from './court-government.mjs';
import {localDesk,present} from './family-support.mjs';
import {currentFront,ownerAt} from './military-territory.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {projectedMilitary,dailyNeed} from './military-logistics.mjs';
import {activeSurrender} from './military-settlement.mjs';
import {dailyCivilian,prepareCivilian,applyCivilian} from './civilian-economy.mjs';
import {targetValues} from './validation-targets.mjs';
import {annihilatedLocation,terrainCondition,regionAt} from './world-scope.mjs';
import {marketInterrupted,guardedSite,territorialConditions} from './territorial-conditions.mjs';
import {prepareShiftEffort} from './physical-health.mjs';

const hour=3600,day=86400;
const work='shelter-work',share='share-provisions',repair='repair-district',home='return-households';
const kinds=[work,share,repair,home];
const exact=(x,fields)=>only(x,fields)&&Object.keys(x).length===fields.length;
const stamp=time=>Math.floor(time/day);
const amount=(s,k,item)=>s.goods.stocks[k]?.[item]??0;
const confidence=(c,org)=>c.governance?.confidence[org]??35;

export function validReliefInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||!kinds.includes(x?.kind)||!key(x.district))return false;
 if(x.kind===repair)return exact(x,['kind','district','item'])&&key(x.item);
 if(x.kind===share&&own(x,'unit'))return exact(x,['kind','district','unit'])&&key(x.unit);
 return exact(x,['kind','district']);
}
function office(s,id){
 if(s.conquest?.version!==1||!present(s,id)||!adult(s,id)||!localDesk(s,id))return;
 const loc=s.actors[id].location,front=currentFront(s,loc);
 if(!front||annihilatedLocation(s,loc)||terrainCondition(s,regionAt(s,loc))===0)return;
 const [ref,f]=front,org=ownerAt(s,loc),status=s.militaryCampaigns[f.campaign]?.status;
 const k=Object.keys(s.civilianSettlements??{}).find(k=>s.civilianSettlements[k].location===loc);
 const c=s.civilianSettlements?.[k],o=s.organisations[org];
 if(!c||!o||!c.resident&&!c.displaced||status==='planned'&&org===c.founder&&!f.supersedes)return;
 const permissions=o.roles[o.members[id]?.role]?.permissions??[];
 const food=amount(s,k,c.food),need=dailyCivilian(c,s).need;
 const occupied=jurisdictionAt(s,loc)?.occupied??(org!==c.founder);
 return {k,c,org,ref,status,food,need,occupied,treasury:permissions.includes('treasury'),command:permissions.includes('command')};
}
// The commander's surplus replaces the organisational stores as the source
// for one order only. Never credit the treasury or touch an absent army.
function stockView(s,k,org,food){
 if(!k)return s;
 return {...s,goods:{...s.goods,stocks:{...s.goods.stocks,[org]:{[food]:s.militaryUnits[k].supplies}}}};
}
function surplus(s,h,id,unit){
 if(!unit)return amount(s,h.org,h.c.food);
 const u=s.militaryUnits?.[unit];
 if(!h.command||!u||u.commander!==id||u.org!==h.org||u.location!==h.c.location||!u.active||
    u.custody||activeSurrender(s,u)||u.assembly?.until>s.time||u.supplyItem!==h.c.food)return 0;
 return Math.max(0,u.supplies-3*dailyNeed(u));
}
function shift(s,h,id,p,settle){
 const {k,c,food,need}=h,b=s.economy.balances,health=s.actors[id].living.health;
 if(h.treasury||h.command||!c.displaced||!c.fiscal||!c.infrastructure||guardedSite(s,c.location)||
    c.stability===100&&!c.governance?.grievances||b[k]<=c.fiscal.reserveCoins||
    !Number.isSafeInteger(b[id]+1)||food<=3*need||health.stamina===undefined||
    health.injuries.some(i=>i.blocks?.some(v=>['walk','movement','grip','exertion'].includes(v))))return;
 for(const d of Object.values(s.conquest.relief??{}))if(d[work]?.day===p.day&&d[work].by===id)return;
 if(s.territorialDefence?.service?.[id]?.day===p.day)return;
 p.effort='light';
 if(!settle&&prepareShiftEffort(s,id,p,p.action).reason)return;
 return {...p,coinDelta:1,summary:'Staff the district shelter · 1 hour · 1 copper'};
}
function plan(s,id,x,settle=false){
 const start=office(s,id);
 if(!start||start.k!==x.district)return;
 const seconds=x.kind===share?600:hour;
 if(!settle&&!Number.isSafeInteger(s.time+seconds))return;
 const n=settle?s:projectedMilitary(s,seconds),h=office(n,id);
 if(!h||h.org!==start.org||h.ref!==start.ref)return;
 const {k,c,org,ref,status,need,food}=h,date=stamp(n.time),kind=x.kind;
 if(s.conquest.relief?.[k]?.[kind]?.day===date)return;
 const p={...x,org,front:ref,control:n.militaryFronts[ref].occupations?.at(-1)?.revision??0,
  day:date,coinDelta:0,action:{seconds,cost:0,dc:0}};
 if(kind===work)return shift(n,h,id,p,settle);
 if(!h.treasury)return;
 const order={settlement:k,org};
 if(kind===share){
  // A single distribution each day. Replenish a short reserve first,
  // or feed displaced residents out of real surplus brought to this site.
  const gap=Math.max(0,3*need-food);
  const count=Math.min(need,c.storage-food,surplus(n,h,id,x.unit),gap||(c.displaced?Math.ceil(c.displaced/10):0));
  if(count<1)return;
  Object.assign(order,{kind:'relief',amount:count});
  p.summary='Send '+count+' provisions to '+c.name+(x.unit?' from the company':' from public stores');
 }else{
  if(status!=='ended'||marketInterrupted(n,c.location))return;
  if(kind===repair){
   const count=Math.min(5,amount(n,org,x.item),terrainCondition(n,regionAt(n,c.location))-c.infrastructure);
   if(count<1||n.goods.items[x.item]?.kind!=='material')return;
   Object.assign(order,{kind:'rebuild',item:x.item,amount:count});
   p.summary='Rebuild '+c.name+' · '+count+' '+n.goods.items[x.item].name;
  }else{
   // Local assistance only. Existing housing programmes retain their
   // jurisdiction. Neither departure nor relocation to another town occurs.
   if(!c.displaced||territorialConditions(n,c.location,id).unstable||c.development&&c.founder===org||c.governance&&
      (confidence(c,org)<40||c.governance.grievances>=60))return;
   const places=c.development?housingCapacity(n,c)-c.resident-c.allocated:c.displaced;
   const count=Math.min(10,c.displaced,places);
   if(count<1||food-3*need<Math.ceil(count/10))return;
   Object.assign(order,{kind:'resettle',count});
   p.summary='Prepare homes for '+count+' displaced residents';
  }
 }
 // Do not replace a campaign-specific commission with an unrestricted one.
 if(!x.unit&&targetValues(n).some(t=>t.warfare?.kind===order.kind&&t.warfare.settlement===k&&t.warfare.org===org))return;
 const t={location:c.location,context:{actorId:id},warfare:order};
 const z=prepareCivilian(stockView(n,x.unit,org,c.food),{actorId:id},t);
 if(!z.reason)return {...p,civil:z};
}
export function prepareRelief(s,q,t){
 if(validReliefInputs(q)&&t?.enterprise?.personal===true&&t===s.targets[q.targetId]&&q.targetId===localDesk(s,q.actorId)){
  const p=plan(s,q.actorId,q.inputs);
  if(p)return p;
 }
 return {reason:'occupation-relief-unavailable'};
}
export function applyRelief(n,q,p){
 const id=q.actorId;
 if(!p||!validReliefInputs(q)||!q.requestId||own(n.history,q.requestId)||q.targetId!==localDesk(n,id)||
    !isDeepStrictEqual(plan(n,id,q.inputs,true),p))throw Error('stale wartime relief');
 const {district:k,kind,org,coinDelta,unit}=p,c=n.civilianSettlements[k],g=c.governance;
 const trust=confidence(c,org),unrest=g?.grievances,stability=c.stability;
 const r={kind,district:k,name:p.summary,coinDelta,by:id,day:p.day};
 if(kind===work){
  n.economy.balances[k]--;n.economy.balances[id]++;
  n.goods.stocks[k][c.food]--;
  r.provisionsConsumed=1;r.wage=1;
  c.stability=Math.min(100,c.stability+2);c.revision=n.revision;
  // A neighbour's work eases distress without declaring political loyalty.
  if(g?.grievances)g.grievances--;
 }else{
  const v=stockView(n,unit,org,c.food),effect=applyCivilian(v,p.civil);
  if(unit){
   const u=n.militaryUnits[unit];u.supplies-=effect.transferred;u.revision=n.revision;
  }
  for(const field of ['transferred','materialConsumed','resettled','rebuilt'])if(own(effect,field))r[field]=effect[field];
  if(effect.resettled)r.provisionsConsumed=Math.ceil(effect.resettled/10);
 }
 const book=n.conquest.relief??={};
 (book[k]??={})[kind]={day:p.day,by:id,receipt:q.requestId};
 return {...r,stabilityDelta:c.stability-stability,...(g?{confidenceDelta:confidence(c,org)-trust,grievanceDelta:g.grievances-unrest}:{})};
}
function willing(s,id,h){
 const a=s.actors[id],g=a.agency,hp=a.living.health;
 if(a.controller!=='world'||!g||g.goals.some(x=>!x.done)||g.militaryStrategy||g.livelihood||
    g.civilianStewardship||g.politicalStrategy||hp.hp*2<hp.maxHp)return false;
 const t=g.personality;
 if(h.treasury)return t.compassion+t.diligence>=105;
 if(Object.values(s.militaryUnits??{}).some(u=>u.commander===id&&u.active))return false;
 return hp.stamina>=hp.maxStamina/2&&t.compassion>=50&&t.diligence+t.compassion>=75+Math.floor(t.caution/2);
}
export function reliefChoices(s,id,auto=false){
 const h=office(s,id);
 if(!h||auto&&!willing(s,id,h))return [];
 const {k:district,c,org}=h,list=[];
 const add=(kind,extra)=>{const x={kind,district,...extra};if(plan(s,id,x))list.push(x);};
 if(!h.treasury)add(work);
 else{
  add(share);
  if(h.command)for(const [unit,u] of Object.entries(s.militaryUnits??{})){
   if(u.commander===id&&u.location===c.location&&u.org===org&&(!auto||h.food<3*h.need))add(share,{unit});
  }
  if(h.status==='ended'){
   add(home);
   for(const item of Object.keys(s.goods.stocks[org]??{})){
    const good=s.goods.items[item];
    if(good?.kind==='material'&&(!auto||/\b(timber|wood|stone|clay|brick)\b/i.test(good.name)&&!good.creationRecord))add(repair,{item});
   }
  }
 }
 return auto?list.slice(0,1):list;
}
export function reliefView(s,id){
 const h=office(s,id);
 if(!h)return [];
 const {c,org,k}=h,g=c.governance;
 const today=Object.entries(s.conquest.relief?.[k]??{}).filter(([,r])=>r.day===stamp(s.time));
 if(!today.length&&!c.displaced&&c.infrastructure===100&&org===c.founder&&h.status==='ended'&&!g?.grievances)return [];
 const rows=[{label:c.name,value:(h.occupied?'Occupation':'Local control')+' · '+s.world.entities[org].name},
  {label:'Residents',value:c.displaced+' displaced · stability '+c.stability+' · infrastructure '+c.infrastructure}];
 if(g)rows.push({label:'Public response',value:'Confidence '+confidence(c,org)+' · grievances '+g.grievances});
 for(const [kind,r] of today){
  const v=s.history[r.receipt].result.finance;
  rows.push({label:'Today',value:kind===work?'Shelter staffed':kind===share?v.transferred+' provisions delivered':
   kind===repair?'Infrastructure restored by '+v.rebuilt:v.resettled+' residents housed'});
 }
 return rows;
}
export function validateRelief(s){
 if(!own(s.conquest,'relief'))return;
 const book=s.conquest.relief,fail=()=>{throw Error('invalid occupation relief');};
 if(!book||typeof book!=='object'||Array.isArray(book))fail();
 const workers=new Set();
 for(const [k,d] of Object.entries(book)){
  if(!key(k)||!own(s.civilianSettlements,k)||!only(d,kinds))fail();
  for(const [kind,row] of Object.entries(d)){
   if(!exact(row,['day','by','receipt'])||!key(row.by)||!own(s.actors,row.by)||!Number.isSafeInteger(row.day)||
      row.day<0||row.day>stamp(s.time)||typeof row.receipt!=='string'||!own(s.history,row.receipt))fail();
   const r=s.history[row.receipt]?.result,v=r?.finance;
   if(!r?.success||r.status!=='committed'||r.elapsed!==(kind===share?600:hour)||v?.district!==k||
      v.kind!==kind||v.day!==row.day||v.by!==row.by||v.coinDelta!==(kind===work?1:0))fail();
   if(kind===work){
    const slot=row.by+'@'+row.day;
    if(workers.has(slot)||v.wage!==1||v.provisionsConsumed!==1)fail();
    workers.add(slot);
   }
  }
 }
}
