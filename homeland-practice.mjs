// A visitor sets up a self-guided exercise at a local institution. Later
// visitors spend their own time to try it. Nobody is obliged to remain
// on site, lend a voice, cast an effect or act as another person's partner.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {homelandSites,knowsHomeland,homelandFact} from './homeland-registry.mjs';
import {canRepresent} from './homeland-belonging.mjs';
import {need,present} from './civilisation-service.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {skillDegree} from './professions.mjs';

const day=86400,term=day/2;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const empty=()=>({tables:{},hosts:{},pupils:{},originals:{}});
const invalid=()=>{throw Error('invalid homeland workshop')};
const issues=['open','rounds','damage','displacement','grievances','provisions'];
// The craft shortens setup. It can never substitute for native attainment.
// All nine forms are inert. The source path names the maker's training.
const forms={
 ordinary:[1200,3,'rounds','smithing','forging','The missing beat',
  'Tap out the maker’s rhythm. Leave one beat silent, then bring the next hand in on that beat.'],
 martial:[1380,6,'damage','field-service','patrol','The yielding stair',
  'Pivot on the marked tread with a bowl held level. Give the wider turn to someone coming uphill.'],
 arcane:[1500,4,'provisions','workshop-service','inspection','A measure by shadow',
  'Turn the slotted shade over the grain measures. Find the line that changes with the light and the line that stays true.'],
 soul:[1620,3,'grievances','archive-service','interpretation','Two sides of a silence',
  'Read the petition and its answer with the breaths marked on the strip. Exchange the pauses and listen for the change in blame.'],
 runic:[1560,4,'damage','smithing','enchantment','The broken border',
  'Follow the uncharged border with a fingertip. At each gap, find the mark that distinguishes an exit from a damaged wall.'],
 dimensional:[1320,5,'displacement','surveying','survey','The homeward fold',
  'Fold a street plan round the missing bridge. Trace a detour from the shelter and back without crossing the crease.'],
 transmutation:[1680,5,'provisions','alchemy','preparation','The miller’s hand',
  'Fit a hand to each of the carved grips. Compare how the width of the palm changes the amount a scoop can carry.'],
 covenant:[1440,4,'displacement','beast-training','handling','The open tether',
  'Lay out separate routes for a traveller and a companion. Mark a meeting place where either can turn away.'],
 mysticism:[1800,3,'grievances','ritual-service','ritual','The unpromised lamp',
  'Arrange the lamps for mourning, petition and witness. Leave a place where a visitor can grieve without making a vow.']
};
export const workshopIssue=path=>own(forms,path)?forms[path][2]:undefined;
const sampleId=(place,key,path)=>'fact-culture-workshop-'+createHash('sha256')
 .update(JSON.stringify([place,key,path])).digest('hex').slice(0,32);
function skill(a,path){
 const [,,,job,k]=forms[path],c=a.career?.[job];
 return c?.skills.includes(k)?skillDegree(c.mastery?.[k]??10)?.degree??0:0;
}
function pressure(s,place){
 const district=Object.entries(s.civilianSettlements??{}).find(([,c])=>c.location===place);
 if(!district)return 'open';
 const [k,c]=district;
 if(c.infrastructure&&(c.resident||c.displaced))return need(s,k,c);
}
const open=(table,t)=>table&&table.start<=t&&t<table.until&&table.left>0;
const prepared='workshop-prepare',attended='workshop-attend',carried='workshop-pass';
function price(rows,x,start){
 const {actorId:id,location:place,subject:key,kind,path,issue,degree,represented,unmetered,season}=x;
 if(!own(forms,path)||!issues.includes(issue)||!Number.isInteger(degree)||degree<0||degree>9||
    typeof represented!=='boolean'||typeof unmetered!=='boolean'||!Number.isSafeInteger(start)||start<0)return;
 const table=rows.tables[place]?.[key],live=open(table,start);
 const [setup,effort,priority]=forms[path];
 let seconds,stamina,fact,places;
 if(kind===attended){
  if(!live||table.path!==path||id===table.host||table.used.includes(id)||degree||represented)return;
  seconds=Math.ceil(setup/120)*60;
  if(start+seconds>table.until)return;
  stamina=Math.ceil(effort/2);places=table.left-1;fact=table.fact;
 }else{
  if(live||rows.hosts[id]>start-day)return;
  if(kind===prepared){
   fact=sampleId(place,key,path);
   seconds=setup-degree*60;stamina=effort;
   places=2+Number(issue===priority)+Number(represented);
  }else if(kind===carried){
   // A paid pupil can set out one copy of the exercise. Its attribution
   // and exact form travel with it, including across diaspora settlements.
   fact=rows.pupils[id]?.[key]?.[path];
   if(!fact||degree||represented)return;
   seconds=setup-300;stamina=effort-1;places=1;
  }else return;
 }
 if(season!==null&&(!Number.isSafeInteger(season)||start+seconds>=season))return;
 if(!Number.isSafeInteger(start+seconds+term)||Math.floor(start/day)!==Math.floor((start+seconds)/day))return;
 return {seconds,stamina:unmetered?0:stamina,cost:0,fact,places};
}

function exercise(s,origin){
 const {location,subject,path,revision}=origin;
 const source=s.world.facts[homelandFact(location,subject)];
 if(!source||source.entityId!==location||source.revision>=revision)invalid();
 const [,,,,,title,cue]=forms[path];
 return {entityId:location,kind:'fact',discovery:'narrative',revision,
  text:title+' · '+cue+' '+source.text};
}
function methods(s,id){
 const methods=['ordinary'];
 for(const {path,stage} of nativeAttainments(s,id))
  if(stage>0&&allowsPersonalPath(s.actors[id].living,path,s))methods.push(path);
 return methods;
}
function offer(s,id,seat,kind,path,issue,rows,start){
 const a=s.actors[id],location=a.location,subject=seat.id;
 const x={kind,path,subject,actorId:id,location,issue,season:seat.until??null,unmetered:!own(a.living.health,'stamina'),
  degree:kind===prepared?skill(a,path):0,represented:kind===prepared&&canRepresent(s,id,subject)};
 const p=price(rows,x,start);
 if(!p)return;
 if(kind===attended&&a.knowledge.includes(p.fact))return;
 if(kind===carried&&(!a.knowledge.includes(p.fact)||a.wildlife&&!a.agency?.shareable.includes(p.fact)))return;
 // Never reuse an unrelated public record as an institutional exercise.
 if(!own(rows.originals,p.fact)&&(kind!==prepared||own(s.world.facts,p.fact)))return;
 const label=kind===prepared?'Lay out':kind===attended?'Practise':'Pass on';
 const description=(label+' '+forms[path][5]+' at '+seat.institution+
  (kind===attended?'':' · '+forms[path][6])).slice(0,540);
 return {...x,...p,description};
}
function local(s,id){
 if(!present(s,id))return [];
 const site=s.actors[id].location;
 return homelandSites(s,site).filter(t=>t.role!=='lost-seat'&&knowsHomeland(s,id,site,t.id));
}
export function homelandPractice(s,id){
 const options=[],out={options},seats=local(s,id);
 if(!seats.length)return out;
 const a=s.actors[id],site=a.location,issue=pressure(s,site);
 if(!issue)return out;
 const rows=s.homelandWorkshops??empty(),paths=methods(s,id);
 for(const t of seats){
  const table=rows.tables[site]?.[t.id];
  function add(kind,path){
   const o=offer(s,id,t,kind,path,issue,rows,s.time);
   if(o&&o.stamina<=(a.living.health.stamina??0))options.push(o);
  }
  if(open(table,s.time)){
   (out.tables??=[]).push({subject:t.id,institution:t.institution,path:table.path,
    exercise:forms[table.path][5],until:Math.min(table.until,t.until??Infinity),left:table.left});
   add(attended,table.path);
  }else{
   for(const path of paths)add(prepared,path);
   for(const path of Object.keys(rows.pupils[id]?.[t.id]??{}))add(carried,path);
  }
 }
 return out;
}

function record(rows,x,paid,revision){
 const {actorId:id,location,subject:key,kind,path,fact,at,learned}=x;
 const p=price(rows,x,at-paid.seconds);
 if(!p||p.fact!==fact||p.places!==x.places||p.seconds!==paid.seconds||p.stamina!==paid.stamina||
    paid.cost!==0||!Array.isArray(learned)||learned.length>1||learned.some(k=>k!==fact))invalid();
 if(kind===prepared&&!own(rows.originals,fact)){
  if(!learned.length)invalid();
  rows.originals[fact]={location,subject:key,path,revision};
 }
 const source=rows.originals[fact];
 if(!source||source.path!==path||source.subject!==key)invalid();
 if(kind===attended){
  const table=rows.tables[location][key];
  if(!learned.length)invalid();
  table.left=p.places;table.used.push(id);
  const pupil=rows.pupils[id]??={};
  (pupil[key]??={})[path]=fact;
 }else{
  if(kind===carried&&learned.length)invalid();
  rows.hosts[id]=at;
  (rows.tables[location]??={})[key]={path,fact,host:id,start:at,until:Math.min(at+term,x.season??Infinity),left:p.places,used:[]};
 }
}
export function settlePractice(s,o){
 const {actorId:id,subject,kind,path,issue,degree,represented,unmetered,season,fact,places,location}=o;
 const a=s.actors[id],seat=local(s,id).find(t=>t.id===subject),rows=s.homelandWorkshops??empty();
 if(!seat||location!==a.location||!own(forms,path)||issue!==pressure(s,location)||
    kind===prepared&&!methods(s,id).includes(path))invalid();
 const expected=offer(s,id,seat,kind,path,issue,rows,s.time-o.seconds);
 if(!expected||Object.keys(expected).some(k=>o[k]!==expected[k]))invalid();
 const learned=a.knowledge.includes(fact)?[]:[fact];
 const x={location,issue,degree,represented,unmetered,season,fact,places,learned};
 record(rows,{...o,...x,at:s.time},o,s.revision);
 if(!own(s.world.facts,fact))s.world.facts[fact]=exercise(s,rows.originals[fact]);
 a.knowledge.push(...learned);
 s.homelandWorkshops=rows;
 return x;
}
export function validatePractice(s,results){
 const rows=empty();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('workshop-'))continue;
  const {actorId:id,location,subject,at,fact}=x;
  if(!r.success||r.roll!==null||!Number.isSafeInteger(at)||at>s.time||!own(s.actors,id)||
     !own(s.world.entities,location)||!knowsHomeland(s,id,location,subject)||
     s.targets[x.targetId]?.location!==location||!s.actors[id].knowledge.includes(fact)||
     !isDeepStrictEqual(r.discovery?.learned??[],x.learned))invalid();
  record(rows,x,{seconds:r.elapsed,stamina:-(r.staminaDelta??0),cost:-r.manaDelta},r.revision);
  found=true;
 }
 for(const [key,v] of Object.entries(rows.originals))
  if(!isDeepStrictEqual(s.world.facts[key],exercise(s,v)))invalid();
 if(found?!isDeepStrictEqual(rows,s.homelandWorkshops):own(s,'homelandWorkshops'))invalid();
}
