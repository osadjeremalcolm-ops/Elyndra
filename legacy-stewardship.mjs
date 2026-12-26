// A checked study can inspire a short trial. Neither researcher speaks
// for a town. A resident must spend their own time accepting the proposal.
import {isDeepStrictEqual as same} from 'node:util';
import {findings} from './legacy-inquiry.mjs';
import {need,present,legacyAid,serviceSaving} from './civilisation-service.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {willing} from './homeland-belonging.mjs';

const day=86400,term=14*day;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const empty=()=>({offers:{},districts:{},used:{}});
const fail=()=>{throw Error('invalid legacy stewardship')};
const prices={'steward-offer':[1200,3],'steward-adopt':[900,2],'steward-withdraw':[30,0],'steward-decline':[60,0]};
const trials={
 provisions:'Mark a second tally at the grain scales before the sacks leave',
 displacement:'Pair the arrival list with a separate record at the lodging house',
 damage:'Walk each approach twice and chalk the places where repairs disagree',
 grievances:'Read accounts separately before inviting a reply',
 rounds:'Compare two rounds at the same doors and mark omissions'
};
function district(s,id){
 const a=s.actors[id],site=a?.location;
 if(!present(s,id)||!openTerritory(s,site))return;
 return Object.entries(s.civilianSettlements??{}).find(([,c])=>c.location===site&&c.resident&&c.infrastructure);
}
const alive=(p,t)=>p&&p.at<=t&&p.until>t;
const busy=(rows,k,start)=>alive(rows.offers[k],start)||
 alive(rows.districts[k],start)&&rows.districts[k].remaining>0;
function available(s,id,start,settling){
 const options=[],out={options},rows=s.legacyCare??empty(),pair=district(s,id);
 if(!pair)return out;
 const [k,c]=pair,issue=need(s,k,c),site=c.location,p=rows.offers[k],trial=rows.districts[k];
 const h=s.actors[id].living.health;
 function add(kind,subject,description){
  const [seconds,n]=prices[kind],stamina=own(h,'stamina')?n:0;
  if(!Number.isSafeInteger(start+seconds+term)||!settling&&stamina>(h.stamina??0))return;
  if(kind!=='steward-offer'&&p.until<start+seconds)return;
  options.push({kind,subject,issue,district:k,seconds,stamina,cost:0,description});
 }
 if(alive(trial,start)&&trial.remaining)
  out.practice={title:trials[trial.issue],remaining:trial.remaining,until:trial.until,applicable:issue===trial.issue};
 if(alive(p,start)){
  if(p.author===id)add('steward-withdraw',p.fact,'Withdraw the local trial');
  else if(s.civilHomes?.homes[id]?.site===site){
   add('steward-decline',p.fact,'Decline the local trial · '+trials[p.issue]);
   if(issue===p.issue&&willing(s,id,p.author,true))
    add('steward-adopt',p.fact,'Try for three shifts · '+trials[p.issue]);
  }
 }else if(!busy(rows,k,start))for(const f of findings(s,id)){
  if(f.checkedBy&&!own(rows.used[k],f.source))
   add('steward-offer',f.fact,'Propose a trial · '+f.focus+' · '+trials[issue]);
 }
 return out;
}
export const stewardship=(s,id)=>available(s,id,s.time,false);

function record(s,rows,x,revision,paid,home){
 const {actorId:id,district:k,location:site,subject:fact,kind,at,unmetered,issue}=x;
 const p=rows.offers[k],price=prices[kind],start=at-paid.seconds;
 if(!price||paid.seconds!==price[0]||typeof unmetered!=='boolean'||paid.stamina!==(unmetered?0:price[1])||
    !own(trials,issue)||!own(s.actors,id)||s.civilianSettlements?.[k]?.location!==site||
    !Number.isSafeInteger(at+term)||start<0||x.path!==undefined)fail();
 if(kind==='steward-offer'){
  const f=findings(s,id).find(v=>v.fact===fact);
  if(busy(rows,k,start)||!f?.checkedBy||f.checkedAt>start||f.checkedRevision>=revision||own(rows.used[k],f.source))fail();
  rows.offers[k]={author:id,fact,source:f.source,issue,at,revision,until:at+day};
  return;
 }
 if(!alive(p,start)||p.until<at||p.fact!==fact||p.revision>=revision)fail();
 if(kind==='steward-withdraw'){
  if(p.author!==id)fail();
 }else{
  if(p.author===id||home!==site)fail();
  if(kind==='steward-adopt'){
   if(p.issue!==issue)fail();
   (rows.used[k]??={})[p.source]=revision;
   rows.districts[k]={...p,resident:id,revision,at,remaining:3,until:at+term};
  }
 }
 delete rows.offers[k];
}
export function settleCare(s,o){
 const {actorId:id,subject,kind,district,issue}=o,a=s.actors[id];
 if(!available(s,id,s.time-o.seconds,true).options.some(v=>v.kind===kind&&v.subject===subject&&
    v.district===district&&v.issue===issue))fail();
 const x={location:a.location,district,issue,unmetered:!own(a.living.health,'stamina')};
 record(s,s.legacyCare??=empty(),{...o,...x,at:s.time},s.revision,o,s.civilHomes?.homes[id]?.site);
 return x;
}
export function validateCare(s,results){
 const rows=empty(),homes=new Map();
 let found=false;
 for(const r of results){
  const x=r.civic,id=x.actorId;
  if(x.kind==='hearth-leave')homes.delete(id);
  if(x.kind==='hearth-move'||x.kind==='hearth-sign')homes.set(id,x.subject);
  if(x.kind.startsWith('steward-')){
   if(s.targets[x.targetId]?.location!==x.location)fail();
   found=true;
   record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)},homes.get(id));
  }
  if(x.kind.startsWith('service-')){
   const aid=legacyAid(rows,x.subject,x.issue,x.at-r.elapsed,x.at+serviceSaving(x));
   if(x.legacy!==aid)fail();
   if(aid)rows.districts[x.subject].remaining--;
  }
 }
 if(found?!same(s.legacyCare,rows):own(s,'legacyCare'))fail();
}
