// Neighbours practise keeping households under cover in their own district.
// Their preparation can reduce later uprooting. It spends no public stock,
// repairs no structure and cannot rehouse people already displaced.
import {isDeepStrictEqual as same} from 'node:util';
import {need,present} from './civilisation-service.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {ownerAt} from './military-territory.mjs';
import {annihilatedLocation,regionAt,terrainCondition} from './world-scope.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {lessonAt} from './living-lessons.mjs';

const day=86400,week=7*day,kind='recovery-prepare';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const empty=()=>({districts:{},workers:{}});
const fail=()=>{throw Error('invalid district shelter preparation')};
const district=(s,site)=>Object.entries(s.civilianSettlements??{}).find(([,c])=>c.location===site);
const active=(p,t)=>p&&p.at<=t&&t<p.until;
// Minutes, stamina, places, local need and a practical method. Personal
// training informs the work. No supernatural intervention is assumed.
const work={
 ordinary:[55,7,7,'rounds','Pair households and walk each pair to a second covered doorway'],
 martial:[40,10,8,'damage','Practise a change of bearers on the narrowest stair'],
 arcane:[45,6,7,'provisions','Check the ration marks in lantern light and in the glare of wards'],
 soul:[48,5,7,'grievances','Rehearse a private roll call for people afraid to answer in the crowd'],
 runic:[51,8,8,'damage','Mark a sheltered approach clear of broken seal lines'],
 dimensional:[44,8,8,'displacement','Map the walkable detour for when a threshold closes'],
 transmutation:[49,7,8,'provisions','Separate shared stores by the needs of different bodies'],
 covenant:[42,6,6,'displacement','Practise finding a second entrance with willing companions'],
 mysticism:[52,4,7,'grievances','Agree on a refuge signal recognised across shrine boundaries']
};
const issues=new Set(Object.values(work).map(v=>v[3]));

function coverage(p,at){
 if(!active(p,at))return;
 const workers=p.crew.length,capacity=p.crew.reduce((n,w)=>n+w.capacity,0)-p.spent;
 if(capacity>0)return {until:p.until,workers,percent:workers*10,capacity};
}
// Quote the surviving places now or at a future deadline. Old incidents
// retain their own dated receipt even when a different crew takes over.
export function recoveryAt(s,site,at=s.time){
 if(!s.livingRecovery||!Number.isSafeInteger(at)||at<s.time)return;
 const [k,c]=district(s,site)??[];
 if(!c?.resident||!c.infrastructure||annihilatedLocation(s,site)||!terrainCondition(s,regionAt(s,site)))return;
 return coverage(s.livingRecovery.districts[k],at);
}
function spend(p,at,exposed){
 const rate=coverage(p,at);
 if(!rate||!Number.isSafeInteger(exposed)||exposed<1)return;
 // Carry fractions across incidents so a series of small shocks in a
 // hamlet earns exactly the same protection as one large exposure.
 const amount=exposed*rate.percent+p.remainder;
 const sheltered=Math.min(rate.capacity,Math.floor(amount/100));
 p.remainder=amount%100;
 p.spent+=sheltered;
 return {...rate,at,sheltered};
}
// Called only after the military watch has determined the actual damage.
// The loss of all local cover or of the land itself defeats these plans.
export function shelterResidents(s,site,exposed,damage){
 if(!exposed||!recoveryAt(s,site))return;
 const [k,c]=district(s,site);
 if(damage>=c.infrastructure||exposed>c.resident)return;
 return spend(s.livingRecovery.districts[k],s.time,exposed);
}

function quote(rows,k,id,path,issue,start,unmetered,lesson){
 if(!own(work,path)||!issues.has(issue)||!Number.isSafeInteger(start)||start<0||typeof unmetered!=='boolean')return;
 const today=Math.floor(start/day),p=rows.districts[k];
 const [minutes,effort,places,specialty]=work[path],seconds=minutes*60,end=start+seconds;
 const until=active(p,start)?p.until:end+week;
 if(!Number.isSafeInteger(until)||end>=until||Math.floor(end/day)!==today||rows.workers[id]===today||
    active(p,start)&&(p.crew.length>=3||p.crew.some(v=>v.actor===id)))return;
 const n=places+(issue===specialty?2:0);
 return {seconds,stamina:unmetered?0:effort,cost:0,until,capacity:n+(lesson?Math.floor(n/4):0)};
}
function offers(s,id,settling){
 const options=[],out={options},a=s.actors?.[id],site=a?.location;
 if(!site||!s.civilianSettlements||!present(s,id)||!openTerritory(s,site))return out;
 const [k,c]=district(s,site)??[];
 if(!c?.resident||!c.infrastructure||(ownerAt(s,site)??c.founder)!==c.founder)return out;
 const issue=need(s,k,c),h=a.living.health,rows=s.livingRecovery??empty(),rate=coverage(rows.districts[k],s.time);
 Object.assign(out,{district:k,issue,...(rate?{coverage:rate}:{})});
 if(s.civilianService?.workers[id]===Math.floor(s.time/day))return out;
 function add(path){
  const lesson=lessonAt(s,id,site,issue,path);
  const q=quote(rows,k,id,path,issue,s.time,!own(h,'stamina'),lesson);
  if(!q||!settling&&q.stamina>(h.stamina??0))return;
  options.push({kind,subject:k,path,issue,...q,...(lesson?{lesson}:{}),
   description:'Prepare local shelter · '+work[path][4]+' · '+q.capacity+' places'});
 }
 add('ordinary');
 for(const {path,stage} of nativeAttainments(s,id))
  if(stage>0&&allowsPersonalPath(a.living,path,s))add(path);
 return out;
}
export const recoveryView=(s,id)=>offers(s,id,false);

function record(rows,x,revision,paid){
 const {actorId:id,subject:k,path,issue,at,until,capacity,unmetered,lesson}=x,start=at-paid.seconds;
 const expected=quote(rows,k,id,path,issue,start,unmetered,lesson);
 if(!expected||x.kind!==kind||!same(expected,{...paid,until,capacity}))fail();
 if(!active(rows.districts[k],start))rows.districts[k]={at,until,crew:[],spent:0,remainder:0};
 rows.districts[k].crew.push({actor:id,path,issue,capacity,at,revision});
 rows.workers[id]=Math.floor(at/day);
}
export function settleRecovery(s,o){
 const {actorId:id,subject,path,issue,capacity,until,lesson,seconds,stamina,cost}=o;
 const expected=offers({...s,time:s.time-seconds},id,true).options.find(v=>v.path===path);
 if(!expected||Object.keys(expected).some(k=>!same(expected[k],o[k]))||!same(expected.lesson,lesson))fail();
 const a=s.actors[id],x={location:a.location,issue,capacity,until,unmetered:!own(a.living.health,'stamina'),
  ...(lesson?{lesson:{...lesson}}:{})};
 record(s.livingRecovery??=empty(),{actorId:id,subject,path,kind:o.kind,at:s.time,...x},s.revision,{seconds,stamina,cost});
 return x;
}

// Pressure receipts are the sole evidence of spent places. Replay only
// campaigns that have actually prepared shelters, in commitment order.
export function pressureReports(r){
 return [r.military?.civilian,...(r.arcaneCultivation?.terrainEffect?.civilian??[]),
  ...(r.techniqueUse?.terrainEffect?.civilian??[])].filter(Boolean);
}
export function validateRecovery(s,results,incidents=[]){
 const found=results.some(r=>r.civic?.kind?.startsWith('recovery-'));
 if(!found){if(incidents.length||own(s,'livingRecovery'))fail();return;}
 const rows=empty(),service={};
 for(const r of [...results,...incidents].sort((a,b)=>a.revision-b.revision)){
  if(r.hit){
   const {settlement,displaced,shelter}=r.hit,p=rows.districts[settlement];
   if(!Number.isSafeInteger(shelter.at)||shelter.at>s.time||!Number.isSafeInteger(displaced)||displaced<0||
      !same(shelter,spend(p,shelter.at,displaced+shelter.sheltered)))fail();
   continue;
  }
  const x=r.civic,id=x.actorId,today=Math.floor(x.at/day);
  if(x.kind.startsWith('service-')){
   if(rows.workers[id]===today)fail();
   service[id]=today;
  }
  if(!x.kind.startsWith('recovery-'))continue;
  if(service[id]===today||!r.success||r.roll!==null||r.manaDelta!==0||!own(s.actors,id)||
     !Number.isSafeInteger(x.at)||x.at>s.time||s.civilianSettlements?.[x.subject]?.location!==x.location||
     s.targets[x.targetId]?.location!==x.location)fail();
  record(rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)||0,cost:r.manaDelta});
 }
 if(!same(s.livingRecovery,rows))fail();
}
