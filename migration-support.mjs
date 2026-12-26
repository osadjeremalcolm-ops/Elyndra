import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {present} from './civilisation-service.mjs';
import {present as canVisit} from './homeland-belonging.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {ownerAt} from './military-territory.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {localDesk} from './family-support.mjs';
import {prepareProject,applyProject} from './settlement-projects.mjs';

// The desk leaves directions behind when its maker goes home. A local
// invitation can benefit only when the entire original shift is covered.
// Keep earlier issues for dated receipts even after a new desk opens.
const day=86400,week=7*day;
function active(rows,site,start,end){
 if(!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(end)||end<start)return;
 const p=rows?.plans?.[site]?.findLast(x=>x.at<=start);
 if(p&&end<=p.until&&start<p.until)return p;
}
export function welcomeAt(s,site,start,end){
 const p=active(s.migrationSupport,site,start,end);
 if(p)return {...p};
}

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const empty=()=>({plans:{},workers:{},rehoused:{}});
const fail=()=>{throw Error('invalid migration support')};
const prepare='welcome-prepare',read='welcome-consult',house='welcome-rehouse';
const venues=['city','village','settlement','town','port','estate','camp','hamlet'];
const notice=(site,path)=>'fact-welcome-'+createHash('sha256').update(JSON.stringify([site,path])).digest('hex').slice(0,32);

// Preparation minutes, stamina, minutes saved for the authorised steward
// and a visitor's reading time. No method performs a spell or a rite.
const methods={
 ordinary:[45,6,5,240,'Paired door tags','Leave one half of the tag with the household. Its matching half identifies the lodging desk.'],
 martial:[35,9,9,180,'The litter turn','Keep the inside of the stair clear. Loaded bearers take the wide turn in pairs.'],
 arcane:[38,6,7,120,'The low lamp','Read the lodging marks under the shaded lamp. Pale paint disappears in the glare of a high flame.'],
 soul:[41,4,8,210,'Separate call slips','Write a private reply on the inner fold. Only the chosen call name faces the queue.'],
 runic:[44,7,12,150,'The open lintel','An open chalk square marks the desk for spare rooms. Leave the carved seals on the lintels untouched.'],
 dimensional:[40,7,11,120,'The folding plan','Fold the plan at each change of level. Two doors that overlap on the sheet can be a storey apart.'],
 transmutation:[42,6,10,180,'The copper measure','Match the height of a sleeping niche to the guest with the copper measure. Allow space for horns and folded wings.'],
 covenant:[36,5,6,150,'Two answering cords','Use the second cord for a willing companion. A silent cord leaves the invitation open.'],
 mysticism:[39,4,5,120,'The unpledged shelter','A plain bowl on a table marks a lodging enquiry. Guests may ask for a bed without giving a vow.']
};
function venue(s,site){
 const e=s.world?.entities?.[site];
 if(!e||!openTerritory(s,site))return;
 const district=Object.keys(s.civilianSettlements??{}).find(k=>s.civilianSettlements[k].location===site);
 if(!district)return venues.includes(e.kind)?{}:undefined;
 const c=s.civilianSettlements[district];
 if(c.resident+c.displaced>0&&(ownerAt(s,site)??c.founder)===c.founder)return {district,c};
}
// Delegate the complete authority, authored-order, capacity, projected
// supply and protected reserve checks to the district's ordinary desk.
function order(s,id,district){
 const targetId=localDesk(s,id);
 if(!targetId)return;
 const p=prepareProject(s,{actorId:id,targetId,intent:'enterprise',inputs:{kind:'resettle-households',district}},s.targets[targetId]);
 if(p.kind==='resettle-households')return p;
}
function quote(rows,id,site,start,kind,path,method,unmetered){
 if(!Number.isSafeInteger(start)||start<0||typeof unmetered!=='boolean'||!own(methods,method))return;
 const [minutes,effort,saved,reading]=methods[method],today=Math.floor(start/day);
 const plan=active(rows,site,start,start);
 let seconds,stamina;
 if(kind===prepare){
  if(plan||path!==method||rows.workers[id]===today)return;
  seconds=minutes*60;stamina=effort;
  if(!Number.isSafeInteger(start+seconds+week))return;
 }else{
  if(!plan||plan.actor===id||plan.path!==method||path!==undefined)return;
  if(kind===read){
   seconds=reading;stamina=1;
  }else if(kind===house){
   if(rows.workers[id]===today||rows.rehoused[site]?.revision===plan.revision||
      plan.until<start+3600||Math.floor((start+3600)/day)!==today)return;
   seconds=3600-saved*60;stamina=2;
  }else return;
  if(start+seconds>plan.until)return;
 }
 if(!Number.isSafeInteger(start+seconds)||Math.floor((start+seconds)/day)!==today)return;
 return {seconds,stamina:unmetered?0:stamina,cost:0,...(plan?{plan:plan.revision}:{})};
}
function directions(s,site,method,revision){
 const [,,,,title,detail]=methods[method];
 return {entityId:site,kind:'fact',discovery:'narrative',revision,
  text:s.world.entities[site].name+' · '+title+' · '+detail};
}
function offers(s,id,start,settling){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!site||!canVisit(s,id,site))return out;
 const local=venue(s,site);
 if(!local)return out;
 const {c,district}=local,h=a.living.health,rows=s.migrationSupport??empty();
 const p=active(rows,site,start,start),unmetered=!own(h,'stamina');
 function add(kind,method,verb,extra={}){
  const path=kind===prepare?method:undefined;
  const q=quote(rows,id,site,start,kind,path,method,unmetered);
  if(!q||!settling&&q.stamina>(h.stamina??0)||q.stamina&&h.injuries?.some(i=>i.blocks?.includes('exertion')))return;
  if(kind!==house){
   const k=notice(site,method),f=s.world.facts[k];
   if(f&&!same(f,directions(s,site,method,f.revision))||kind===read&&a.knowledge.includes(k))return;
  }
  options.push({kind,subject:site,...(path?{path}:{}),method,...q,...extra,description:verb+' · '+methods[method][4]});
 }
 if(p){
  out.desk={title:methods[p.path][4],until:p.until};
  add(read,p.path,'Consult the local arrival guide');
  if(c?.displaced&&present(s,id)&&p.actor!==id){
   const z=order(s,id,district);
   if(z)add(house,p.path,z.summary,{district,count:z.count});
  }
 }else if(present(s,id)){
  const verb='Prepare a week of arrival guidance';
  add(prepare,'ordinary',verb);
  for(const {path,stage} of nativeAttainments(s,id))
   if(stage>0&&allowsPersonalPath(a.living,path,s))add(prepare,path,verb);
 }
 return out;
}
export function migrationSupport(s,id){
 return offers(s,id,s.time,false);
}
function record(s,rows,x,revision,paid,write){
 const {actorId:id,subject:site,location,kind,path,method,unmetered,at}=x,a=s.actors[id];
 const q=quote(rows,id,site,at-paid.seconds,kind,path,method,unmetered);
 if(!q||!a||!own(s.world.entities,site)||site!==location||paid.seconds!==q.seconds||paid.stamina!==q.stamina||
    x.plan!==q.plan||q.plan>=revision||x.until!==(kind===prepare?at+week:undefined))fail();
 if(kind!==read)rows.workers[id]=Math.floor(at/day);
 if(kind===prepare){
  (rows.plans[site]??=[]).push({actor:id,path,at,until:x.until,revision});
 }
 if(kind===house){
  const c=s.civilianSettlements?.[x.district],n=x.resettled;
  if(!c||c.location!==site||!c.development||!Number.isSafeInteger(n)||n<=0||n>Math.ceil(c.development.initial/20)||
     x.provisionsConsumed!==Math.ceil(n/10)||x.heard!==undefined)fail();
  rows.rehoused[site]={revision:q.plan,officer:id,at,district:x.district,resettled:n};
  return [];
 }
 if(x.district!==undefined||x.resettled!==undefined||x.provisionsConsumed!==undefined||
    typeof x.heard!=='boolean'||kind===read&&x.heard)fail();
 const key=notice(site,method);
 if(write&&!own(s.world.facts,key))s.world.facts[key]=directions(s,site,method,revision);
 const f=s.world.facts[key];
 if(!f||f.revision>revision||(x.heard||kind===read)&&f.revision>=revision||
    !same(f,directions(s,site,method,f.revision)))fail();
 if(write&&!x.heard)a.knowledge.push(key);
 if(!a.knowledge.includes(key))fail();
 return x.heard?[]:[key];
}
export function settleSupport(s,o){
 const {actorId:id,subject:site,kind,path,method}=o,a=s.actors[id];
 const start=s.time-o.seconds,before={...s,time:start};
 const expected=offers(before,id,start,true).options.find(v=>v.kind===kind&&v.path===path&&v.subject===site);
 if(!expected||Object.keys(expected).some(k=>o[k]!==expected[k]))fail();
 const x={location:site,method,unmetered:!own(a.living.health,'stamina'),
  ...(kind===prepare?{until:s.time+week}:{plan:o.plan})};
 if(kind===house){
  const z=order(before,id,o.district);
  if(!z||z.count!==o.count)fail();
  const r=applyProject(s,{actorId:id},z);
  Object.assign(x,{district:o.district,resettled:r.resettled,provisionsConsumed:r.provisionsConsumed});
 }else x.heard=a.knowledge.includes(notice(site,method));
 x.learned=record(s,s.migrationSupport??=empty(),{...o,...x,at:s.time},s.revision,o,true);
 return x;
}
export function validateSupport(s,results){
 const rows=empty();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('welcome-'))continue;
  if(!r.success||r.roll!==null||r.manaDelta!==0||s.targets[x.targetId]?.location!==x.location||
     !Number.isSafeInteger(x.at)||x.at>s.time)fail();
  const learned=record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)},false);
  if(!same(x.learned,learned)||!same(r.discovery?.learned??[],learned))fail();
  found=true;
 }
 if(found?!same(rows,s.migrationSupport):own(s,'migrationSupport'))fail();
}
