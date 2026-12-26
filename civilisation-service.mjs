// District volunteers rehearse with residents, not a second civil service.
// The work below consumes time and effort. It does not cast a spell, move
// stock, collect a wage, commission a watch or take over official duties.
import {isDeepStrictEqual} from 'node:util';
import {dailyCivilian} from './civilian-economy.mjs';
import {guardedSite} from './territorial-conditions.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {ownerAt} from './military-territory.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {speakingBeast} from './beast-speech.mjs';
import {feralRush} from './ancestral-gifts.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {populationAdult} from './population.mjs';
import {activeControl,activeSurrender} from './combat.mjs';
import {activeJudicialCustody} from './justice.mjs';

const day=86400,term=7*day,limit=90,orientation=120,trialSaving=300;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const work={
 ordinary:[3600,7,'rounds','Pair callers with a neighbour and check each doorway in turn'],
 martial:[2700,9,'damage','Rotate bearers and practise lifting together along narrow stairs'],
 arcane:[3000,6,'provisions','Check the lamplight and blind corners at the measuring tables'],
 soul:[3300,5,'grievances','Keep the rounds of testimony separate so no caller speaks over another'],
 runic:[3000,7,'damage','Trace the safe approaches in plain chalk clear of charged marks'],
 dimensional:[2700,8,'displacement','Pace the return paths and mark which lanes admit a litter'],
 transmutation:[3300,6,'provisions','Check the sorting line for spoiled grain and separate clean scoops'],
 covenant:[3000,6,'displacement','Arrange answering calls for scattered families and their companions'],
 mysticism:[3600,4,'grievances','Hold an open hearing where visitors need take no oath']
};
const issues={rounds:'Neighbourhood rounds',damage:'Damaged approaches',provisions:'Thin reserves',
 displacement:'Displaced households',grievances:'Public tensions'};

export function need(s,k,c){
 const {need,production}=dailyCivilian(c,s),stock=s.goods?.stocks?.[k]?.[c.food]??0;
 if(c.shortageDays||stock+production<need)return 'provisions';
 if(c.displaced)return 'displacement';
 if(c.infrastructure<80||terrainCondition(s,regionAt(s,c.location))<60)return 'damage';
 if(c.stability<60||c.governance?.grievances>=40)return 'grievances';
 return stock<3*need?'provisions':'rounds';
}

export function present(s,id){
 const a=s.actors?.[id],h=a?.living?.health;
 return h?.hp>0&&!a.possession&&!a.location.startsWith('absent-')&&!s.lifecycles?.[id]?.death&&
  !s.reincarnations?.[id]&&!s.otherworld?.[id]?.released&&populationAdult(s,id)&&
  !activeControl(s,id)&&!activeSurrender(s,id)&&!activeJudicialCustody(s,id)&&
  !feralRush(s,id)&&artifactSpiritActive(s,id)&&(!a.wildlife||speakingBeast(s,id))&&
  !h.injuries?.some(x=>x.blocks?.includes('exertion'));
}
// A host can save the visitor the first walk round the district. The
// invitation must cover the entire original quote, even if a local drill
// separately reduces it. Historical receipts never inspect today's host.
function guidance(s,id,start,end){
 const {homes,welcomes}=s.civilHomes??{},w=welcomes?.[id],site=s.actors[id].location;
 if(!w||w.site!==site||w.at>start||w.until<end||homes?.[id]?.site===site||
    w.host===id||homes?.[w.host]?.site!==site)return false;
 const host=s.actors[w.host];
 return host?.location===site&&host.living?.health.hp>0&&!host.possession&&
  !s.lifecycles?.[w.host]?.death&&!s.reincarnations?.[w.host]&&!s.otherworld?.[w.host]?.released;
}
const active=(d,t)=>d&&d.workers.length<2&&d.at<=t&&t<d.at+term;
// One shared headcount for the civil day. Swapping discipline or crossing
// the province line does not give a hybrid or traveller another shift.
function quote(rows,k,id,start,kind,path,issue,stability,unmetered){
 const branch=own(rows?.districts,k)?rows.districts[k]:undefined,drill=branch?.drill,today=Math.floor(start/day);
 if(!own(work,path)||!own(issues,issue)||rows?.workers[id]===today)return;
 const [duration,effort,skill]=work[path];
 let seconds,stamina,assisted=false;
 if(kind==='service-prepare'){
  if(active(drill,start)||stability<40)return;
  seconds=Math.ceil(duration/2);stamina=Math.ceil(effort/2);
  if(!Number.isSafeInteger(start+seconds+term))return;
 }else if(kind==='service-aid'){
  if(branch?.aidDay===today||stability>=limit)return;
  seconds=duration-(skill===issue&&path!=='ordinary'?600:0);
  stamina=effort;
  // The instructor has already lent their time. The local crew can
  // still help others after that person has left the settlement.
  if(active(drill,start)&&drill.actor!==id&&!drill.workers.includes(id)){
   const saved=work[drill.path][2]===issue?900:600;
   if(active(drill,start+seconds-saved)){
    assisted=true;seconds-=saved;stamina-=2;
   }
  }
 }else return;
 if(!Number.isSafeInteger(start+seconds)||Math.floor((start+seconds)/day)!==today)return;
 return {seconds,stamina:unmetered?0:stamina,cost:0,assisted};
}
// The old practice must cover the whole undiscounted shift. It saves
// five minutes of coordination and cannot generate an extra shift.
export function legacyAid(rows,k,issue,start,end){
 const p=rows?.districts[k];
 if(p?.issue===issue&&p.at<=start&&end<=p.until&&p.remaining>0)return p.revision;
}
export const serviceSaving=x=>(x.guided?orientation:0)+(x.legacy?trialSaving:0);
export function civicService(s,id){
 const options=[];
 if(!s.civilianSettlements||!present(s,id))return {options};
 const a=s.actors[id],site=a.location,h=a.living.health;
 const pair=Object.entries(s.civilianSettlements).find(([,c])=>c.location===site);
 if(!pair||guardedSite(s,site)||annihilatedLocation(s,site)||!terrainCondition(s,regionAt(s,site)))return {options};
 const [k,c]=pair;
 if(!c.resident&&!c.displaced)return {options};
 const rows=s.civilianService,issue=need(s,k,c),drill=rows?.districts[k]?.drill;
 const out={options,district:k,issue,stability:c.stability};
 if(active(drill,s.time)){
  out.preparedUntil=drill.at+term;
  out.assistsLeft=2-drill.workers.length;
 }
 if(s.livingRecovery?.workers?.[id]===Math.floor(s.time/day))return out;
 const paths=['ordinary'];
 for(const {path,stage} of nativeAttainments(s,id))
  if(stage>0&&allowsPersonalPath(a.living,path,s))paths.push(path);
 // Under occupation, relief may continue without giving the volunteers
 // authority to organise a new district-wide drill.
 const organise=c.resident&&c.infrastructure&&!jurisdictionAt(s,site)?.occupied&&
   (ownerAt(s,site)??c.founder)===c.founder;
 for(const kind of organise?['service-aid','service-prepare']:['service-aid'])for(const path of paths){
  const p=quote(rows,k,id,s.time,kind,path,issue,c.stability,!own(h,'stamina'));
  if(!p||p.stamina>(h.stamina??0))continue;
  const label=kind==='service-prepare'?'Rehearse with a local crew':issues[issue];
  const guided=guidance(s,id,s.time,s.time+p.seconds);
  const aid=legacyAid(s.legacyCare,k,issue,s.time,s.time+p.seconds);
  if(aid)p.legacy=aid;
  p.seconds-=serviceSaving({guided,legacy:aid});
  options.push({kind,subject:k,path,issue,...p,guided,description:label+' · '+work[path][3]});
 }
 return out;
}

function invalid(){throw Error('invalid district volunteer service');}
function record(rows,x,paid){
 const {actorId:id,subject:k,kind,path,issue,at,stabilityBefore:before,stability,unmetered}=x;
 const start=at-paid.seconds;
 if(!Number.isSafeInteger(start)||start<0||!Number.isInteger(before)||before<0||before>100||
    typeof unmetered!=='boolean')invalid();
 const p=quote(rows,k,id,start,kind,path,issue,before,unmetered);
 if(!p||typeof x.guided!=='boolean'||p.seconds-serviceSaving(x)!==paid.seconds||p.stamina!==paid.stamina||p.cost!==paid.cost||
    p.assisted!==x.assisted||stability!==before+Number(kind==='service-aid'))invalid();
 if(!own(rows.districts,k))rows.districts[k]={};
 const branch=rows.districts[k];
 rows.workers[id]=Math.floor(at/day);
 if(kind==='service-prepare')branch.drill={actor:id,at,path,workers:[]};
 else{
  branch.aidDay=rows.workers[id];
  if(p.assisted)branch.drill.workers.push(id);
 }
}
export function settleService(s,o){
 const {actorId:id,subject:k,kind}=o,c=s.civilianSettlements[k],a=s.actors[id];
 const end=s.time+serviceSaving(o);
 if(c.location!==a.location||o.issue!==need(s,k,c)||o.legacy!==legacyAid(s.legacyCare,k,o.issue,s.time-o.seconds,end)||
    o.guided!==guidance(s,id,s.time-o.seconds,end))invalid();
 const x={location:c.location,issue:o.issue,...(o.legacy?{legacy:o.legacy}:{}),guided:o.guided,stabilityBefore:c.stability,
  stability:c.stability+Number(kind==='service-aid'),assisted:o.assisted,unmetered:!own(a.living.health,'stamina')};
 const rows=s.civilianService??={districts:{},workers:{}};
 record(rows,{...o,...x,at:s.time},o);
 if(o.legacy)s.legacyCare.districts[k].remaining--;
 if(kind==='service-aid'){c.stability=x.stability;c.revision=s.revision;}
 return x;
}
export function validateService(s,results){
 const rows={districts:{},workers:{}};
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('service-'))continue;
  found=true;
  const c=s.civilianSettlements?.[x.subject];
  if(!r.success||r.roll!==null||!c||!own(s.actors,x.actorId)||x.at>s.time||x.location!==c.location||
     s.targets[x.targetId]?.location!==x.location)invalid();
  record(rows,x,{seconds:r.elapsed,stamina:-(r.staminaDelta??0),cost:-r.manaDelta});
 }
 if(found?!isDeepStrictEqual(rows,s.civilianService):own(s,'civilianService'))invalid();
}
