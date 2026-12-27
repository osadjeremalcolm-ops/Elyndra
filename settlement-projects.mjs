import {housingCapacity} from './architecture-district.mjs';
// District projects consume provisions when organised. A quoted wage is
// paid from the local surplus only for completed hours. The project ledger
// records work already done and never holds a second purse or food stock.
import {localDesk,present} from './family-support.mjs';
import {lightWorkAvailable} from './subsistence-work.mjs';
import {guardedSite,territorialConditions} from './territorial-conditions.mjs';
import {targetValues} from './validation-targets.mjs';
import {dailyCivilian,prepareCivilian,applyCivilian} from './civilian-economy.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {ownerAt} from './military-territory.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
import {communityAt,housing,marketSite} from './settlement-development.mjs';

const day=86400,hour=3600,term=14*day,cooldown=30*day,commission=600;
const shifts={housing:4,irrigation:4,granary:3,market:5};
const names={housing:'new housing',irrigation:'irrigation channels',granary:'granary extension',market:'market square'};
const kinds=Object.keys(shifts);
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const range=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
const active=(s,w)=>w&&s.time<w.opened+term;
// Named hands lead the district crew. No banked days or simultaneous
// starts: each new shift can start a day after the previous one began.
const nextShift=w=>w.workers.length?w.workers.at(-1).at+day-hour:w.opened;
const maxLevel=kind=>kind==='market'?1:8;
const food=(s,k)=>s.goods.stocks[k][s.civilianSettlements[k].food]??0;
const funded=(s,k,c,n)=>!c.fiscal||s.economy.balances[k]-c.fiscal.reserveCoins>=n;
const mandate=(s,c,id)=>{
 const o=s.organisations[c.founder],m=o.members[id];
 return !!m&&o.roles[m.role].permissions.some(p=>p==='treasury'||!c.fiscal&&p==='appoint');
};
function available(s,c){
 if(!c.resident||guardedSite(s,c.location)||c.infrastructure<50||c.stability<40||c.governance?.grievances>=60||
    annihilatedLocation(s,c.location)||terrainCondition(s,regionAt(s,c.location))<50)return false;
 const holder=ownerAt(s,c.location);
 return (!holder||holder===c.founder)&&!jurisdictionAt(s,c.location)?.occupied;
}
function districtHere(s,id){
 if(!s.settlementDevelopment||!own(s.actors,id))return;
 const k=communityAt(s,s.actors[id].location);
 return k&&s.civilianSettlements[k].development?k:undefined;
}
function useful(s,c,kind,officer){
 const d=c.development;
 if(d.improvements[kind]>=maxLevel(kind))return false;
 if(kind==='housing')return housingCapacity(s,c)<1000000;
 if(kind==='granary')return c.storage<1000000000;
 if(kind==='irrigation')return c.productivity<100;
 return d.prosperity>=65&&marketSite(s,c.location,officer);
}
function canFinish(s,k,c,w){
 return available(s,c)&&c.founder===w.org&&food(s,k)>=dailyCivilian(c).need*3&&funded(s,k,c,1)&&useful(s,c,w.kind,w.officer);
}
export function projectView(s,k){
 const c=s.civilianSettlements?.[k],w=c?.development?.project;
 if(!s.settlementDevelopment||!active(s,w))return;
 return {kind:w.kind,shifts:w.shifts,remaining:w.shifts-w.workers.length,wage:w.wage,expires:w.opened+term,
  nextShift:nextShift(w),paused:!canFinish(s,k,c,w)};
}
export function validProjectInputs(q){
 const x=q.inputs;
 if(q.intent!=='enterprise'||typeof x?.district!=='string')return false;
 if(x.kind==='commission-project')return exact(x,['kind','district','project'])&&kinds.includes(x.project);
 return ['build-project','resettle-households'].includes(x.kind)&&exact(x,['kind','district']);
}
// Use the ordinary civilian order for districts without an authored
// resettlement programme. Never bypass a local campaign or event response.
function resettlement(s,id,x,c){
 const k=x.district;
 if(!c.displaced||guardedSite(s,c.location)||!mandate(s,c,id)||jurisdictionAt(s,c.location)?.occupied||
    targetValues(s).some(t=>t.warfare?.kind==='resettle'&&t.warfare.settlement===k))return;
 const end=projectedMilitary(s,hour),after=end.civilianSettlements[k];
 const count=Math.min(c.displaced,after.displaced,Math.max(1,Math.ceil(c.development.initial/20)),
  housingCapacity(end,after)-after.resident-after.allocated);
 if(count<1||food(end,k)<dailyCivilian(after).need*3+Math.ceil(count/10))return;
 const p={kind:'resettle',settlement:k,org:c.founder,count},q={actorId:id};
 const t={location:c.location,context:{actorId:id},warfare:p};
 if(prepareCivilian(s,q,t).reason||prepareCivilian(end,q,t,s).reason)return;
 return {...x,count,org:c.founder,coinDelta:0,action:{seconds:hour,cost:0,dc:0},
  summary:'Arrange homes for '+count+' displaced '+(count===1?'resident':'residents')};
}
function plan(s,id,x){
 const {district:k,kind}=x,c=s.civilianSettlements[k],d=c.development,w=d.project;
 if(kind==='resettle-households')return resettlement(s,id,x,c);
 if(kind==='commission-project'){
  const project=x.project,count=shifts[project],wage=c.fiscal?1:0;
  if(active(s,w)||!mandate(s,c,id)||d.lastProject!==undefined&&s.time-d.lastProject<cooldown||
     s.time>Number.MAX_SAFE_INTEGER-term-commission||!funded(s,k,c,count)||!available(s,c))return;
  const provisions=count*Math.ceil(d.initial/50);
  const end=projectedMilitary(s,commission),after=end.civilianSettlements[k];
  if(!available(end,after)||food(end,k)<dailyCivilian(after).need*3+provisions||!useful(end,after,project,id))return;
  return {...x,shifts:count,provisions,wage,coinDelta:0,action:{seconds:commission,cost:0,dc:0},
   summary:'Commission '+names[project]+' · '+provisions+' provisions · '+count+(wage?' shifts at 1 copper':' voluntary shifts')};
 }
 if(!active(s,w)||s.time<nextShift(w)||s.time+hour>w.opened+term||id===w.officer||mandate(s,c,id)||!lightWorkAvailable(s,id)||
    !Number.isSafeInteger(s.economy.balances[id]+w.wage)||!canFinish(s,k,c,w))return;
 const end=projectedMilitary(s,hour);
 if(end.civilianSettlements!==s.civilianSettlements&&!canFinish(end,k,end.civilianSettlements[k],w))return;
 return {...x,project:w.kind,opened:w.opened,coinDelta:w.wage,effort:'light',action:{seconds:hour,cost:0,dc:0},
  summary:(w.wage?'Work':'Volunteer')+' one hour on '+names[w.kind]+(w.wage?' for 1 copper':'')};
}
export function prepareProject(s,q,t){
 const fail={reason:'settlement-project-unavailable'};
 if(!validProjectInputs(q)||districtHere(s,q.actorId)!==q.inputs.district||!present(s,q.actorId)||
    t?.enterprise?.personal!==true||t!==s.targets[q.targetId]||localDesk(s,q.actorId)!==q.targetId)return fail;
 return plan(s,q.actorId,q.inputs)??fail;
}
export function applyProject(n,q,p){
 const {district:k,kind,project,coinDelta}=p,c=n.civilianSettlements[k],d=c.development,id=q.actorId;
 if(kind==='resettle-households'){
  const r=applyCivilian(n,{p:{kind:'resettle',settlement:k,org:p.org,count:p.count}});
  return {kind,name:c.name,coinDelta,resettled:r.resettled,displaced:r.displaced,provisionsConsumed:Math.ceil(p.count/10)};
 }
 const receipt={kind,project,name:c.name,coinDelta,completed:false};
 c.revision=n.revision;
 if(kind==='commission-project'){
  const stock=n.goods.stocks[k];
  stock[c.food]-=p.provisions;
  d.project={kind:project,org:c.founder,officer:id,opened:n.time,shifts:p.shifts,wage:p.wage,workers:[]};
  return {...receipt,shifts:p.shifts,remaining:p.shifts,wage:p.wage,provisionsConsumed:p.provisions,expires:n.time+term};
 }
 const w=d.project,b=n.economy.balances;
 if(w.wage){b[k]-=w.wage;b[id]+=w.wage;}
 w.workers.push({actor:id,at:n.time});
 const remaining=w.shifts-w.workers.length;
 if(remaining)return {...receipt,remaining,wage:w.wage};
 delete d.project;d.lastProject=n.time;
 const improvement=++d.improvements[project];
 const done={...receipt,completed:true,improvement,remaining:0,wage:w.wage};
 if(project==='housing'){
  d.capacity=housing(d.initial,improvement);
  done.capacity=housingCapacity(n,c);
 }
 if(project==='granary')done.storage=c.storage=Math.min(1000000000,c.storage+Math.max(10,Math.ceil(d.initial/2)));
 if(project==='irrigation')done.productivity=c.productivity=Math.min(100,c.productivity+2);
 if(project==='market')done.markets=improvement;
 return done;
}
function options(s,id,npc){
 const k=districtHere(s,id);if(!k)return [];
 const c=s.civilianSettlements[k],d=c.development,w=d.project;
 const traits=npc&&s.actors[id].agency.personality;
 const help={kind:'resettle-households',district:k};
 const recovery=c.displaced&&present(s,id)&&localDesk(s,id)&&plan(s,id,help)?[help]:[];
 if(npc&&recovery.length&&traits.compassion+traits.diligence>=70)return recovery;
 if(active(s,w)){
  if(npc&&(w.wage?traits.diligence<35:traits.compassion+traits.diligence<110))return [];
  const x={kind:'build-project',district:k};
  return present(s,id)&&localDesk(s,id)&&plan(s,id,x)?[x]:npc?[]:recovery;
 }
 if(!mandate(s,c,id)||!present(s,id)||!localDesk(s,id)||d.lastProject!==undefined&&s.time-d.lastProject<cooldown)return npc?[]:recovery;
 const offer=project=>({kind:'commission-project',district:k,project});
 if(!npc)return recovery.concat(kinds.map(offer).filter(x=>plan(s,id,x)));
 if(traits.diligence<35||!available(s,c))return [];
 const {need,production}=dailyCivilian(c,s),choices=[];
 if(production<need*1.2)choices.push('irrigation');
 // Address an immediate production shortfall first. Cautious officers
 // then secure reserve capacity before expansion if they know of danger.
 if(traits.caution>=50&&c.storage<need*30&&territorialConditions(s,c.location,id).hazard)choices.push('granary');
 if(d.prosperity>=55&&(c.resident+c.displaced)*10>=housingCapacity(s,c)*9)choices.push('housing');
 if(traits.ambition>=55&&d.prosperity>=65)choices.push('market');
 if(food(s,k)*10>=c.storage*9&&c.storage<need*30&&!choices.includes('granary'))choices.push('granary');
 for(const x of choices.map(offer))if(plan(s,id,x))return [x];
 return [];
}
export function projectChoices(s,id){return options(s,id,false);}
export function projectGoals(s,id){
 return s.actors[id]?.controller==='world'&&s.actors[id].agency?options(s,id,true):[];
}
export function validateProjects(s){
 if(!s.settlementDevelopment)return;
 const fail=()=>{throw Error('invalid settlement project');};
 for(const c of Object.values(s.civilianSettlements??{})){
  const d=c.development,l=d?.improvements,w=d?.project;
  if(!exact(l,kinds)||kinds.some(kind=>!range(l[kind],0,maxLevel(kind)))||
     own(d,'lastProject')!==kinds.some(kind=>l[kind]>0)||own(d,'lastProject')&&!range(d.lastProject,0,s.time))fail();
  if(!own(d,'project'))continue;
  if(!exact(w,['kind','org','officer','opened','shifts','wage','workers'])||!kinds.includes(w.kind)||w.org!==c.founder||
    typeof w.officer!=='string'||!own(s.actors,w.officer)||!range(w.opened,0,Math.min(s.time,Number.MAX_SAFE_INTEGER-term))||
    w.opened<(d.lastProject??-cooldown)+cooldown||w.shifts!==shifts[w.kind]||w.wage!==(c.fiscal?1:0)||
    l[w.kind]>=maxLevel(w.kind)||!Array.isArray(w.workers)||w.workers.length>=w.shifts)fail();
  let earliest=w.opened+hour;
  for(const r of w.workers){
   if(!exact(r,['actor','at'])||typeof r.actor!=='string'||!own(s.actors,r.actor)||r.actor===w.officer||
      !range(r.at,earliest,Math.min(s.time,w.opened+term)))fail();
   earliest=r.at+day;
  }
 }
}
