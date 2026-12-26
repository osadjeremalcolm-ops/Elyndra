// These are field notes on an already examined source. An attained
// discipline supplies a way to analyse it, never a second discovery roll,
// a free use of a power or a licence to enter the site.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {canStudyTrace,knownTraces} from './legacy-records.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {allowsPersonalPath} from './species.mjs';
import {present} from './civilisation-service.mjs';
import {openTerritory} from './homeland-registry.mjs';
import {courtGuardsSite} from './beast-courts.mjs';
import {willing} from './homeland-belonging.mjs';
import {skillDegree} from './professions.mjs';

const study='inquiry-study',offer='inquiry-offer',check='inquiry-check',withdraw='inquiry-withdraw';
const own=(v,k)=>!!v&&Object.hasOwn(v,k);
const empty=()=>({studies:{},offers:{}});
const invalid=()=>{throw Error('invalid legacy inquiry')};
const noteId=(id,k,path)=>'fact-inquiry-'+createHash('sha256').update(JSON.stringify([id,k,path])).digest('hex').slice(0,32);

// Minutes, exertion, particular use, subject of the notes, field practice.
// These use trained observation. No method invokes a being or alters a relic.
const methods={
 ordinary:[36,3,'legacy','Provenance',
  'A timeline places each attested event in order and leaves gaps in custody open.'],
 martial:[29,7,'war','Movement',
  'Two sets of paced distances map the space a laden column would need to keep formation.'],
 arcane:[32,4,'ruin','Visibility',
  'Paired sketches under opposing light distinguish surface features from passing shadows.'],
 soul:[31,3,'war','Testimony',
  'A score for recitation separates attributed recollections from a later teller’s words.'],
 runic:[35,4,'ruin','Inscription',
  'An uncharged tracing preserves gaps between visible strokes. No open circuit has been closed.'],
 dimensional:[34,5,'remnant','Extent',
  'A folded scale plan tests possible joins against the distances between surviving edges.'],
 transmutation:[33,5,'remnant','Material',
  'A chart of texture and wear separates possible repairs from the surviving fabric.'],
 covenant:[30,4,'legacy','Obligations',
  'A register pairs undertakings with recorded replies. Silence carries no assent.'],
 mysticism:[37,3,'legacy','Observance',
  'A calendar links recorded observances to their dedications without assuming divine intent.']
};
const contexts={
 ruin:[13,2,'Only surviving positions can anchor a reconstruction.'],
 war:[10,1,'The state of the ground alone establishes neither victory nor blame.'],
 remnant:[8,1,'The fragment remains in place. Its original setting is a separate question.'],
 legacy:[6,0,'The inherited account alone confers no present right or title.']
};
function note(row,title){
 return {entityId:row.site,kind:'fact',discovery:'resolved',revision:row.revision,
  text:row.focus+' · '+title+' · '+methods[row.path][4]+' '+contexts[row.kind][2]+
   (row.reference?' Compared against “'+row.reference+'”.':'')};
}
function readable(s,id,t){
 const f=s.world.facts[t.fact];
 return own(contexts,t.kind)&&f?.kind==='fact'&&['narrative','resolved'].includes(f.discovery)&&
  s.actors[id].knowledge.includes(t.fact);
}
function access(s,id,t,seconds){
 if(!canStudyTrace(s,id,t,seconds))return false;
 if(openTerritory(s,t.site))return true;
 // A personal survey licence covers this field worker, not a district
 // crew. Recheck every other barrier, including other guards and courts.
 if(!t.survey||courtGuardsSite(s,t.site))return false;
 const guards=Object.entries(s.creatureTerritories??{});
 const others=guards.filter(([,p])=>p.location!==t.site||p.survey!==t.survey);
 return others.length!==guards.length&&
  openTerritory({...s,creatureTerritories:Object.fromEntries(others)},t.site);
}
function available(s,id){
 return ['ordinary',...nativeAttainments(s,id).filter(t=>t.stage>0&&
  allowsPersonalPath(s.actors[id].living,t.path,s)).map(t=>t.path)];
}
function degreeOf(a){
 const c=a.career?.scholarship;
 return c?.skills?.includes('research')?skillDegree(c.mastery?.research??10)?.degree??0:0;
}
// A recitation can convey the content of a note, never the author's work.
export function findings(s,id){
 const a=s.actors[id];
 return Object.values(s.legacyInquiry?.studies?.[id]??{}).filter(row=>
  a?.knowledge.includes(row.fact)&&a.knowledge.includes(row.source)).map(row=>({...row}));
}
// Preparing from a regional account helps orient a field survey. The
// citation keeps its date, so a later reading cannot reprice an old dig.
function preparation(s,id,t,start,revision){
 if(t.kind!=='ruin')return;
 const prior=Object.entries(s.legacyStudies?.readers?.[id]??{}).filter(([k,v])=>
  v.kind==='legacy'&&v.legacy===t.legacy&&v.site!==t.site&&v.at<=start&&v.revision<revision&&
  s.world.facts[k]?.kind==='fact'&&s.actors[id].knowledge.includes(k));
 prior.sort(([,a],[,b])=>Number(!!b.pair)-Number(!!a.pair)||a.revision-b.revision);
 const best=prior[0];
 if(best)return {citation:best[0],reference:best[1].title,minutes:best[1].pair?6:3};
}
function quote(rows,x,t,start,prior){
 const {actorId:id,kind,location,subject:k,path,degree,unmetered}=x;
 if(!Number.isSafeInteger(start)||start<0||typeof unmetered!=='boolean'||!own(methods,path)||
    !Number.isSafeInteger(degree)||degree<0||degree>9||!t||t.site!==location||t.at>start)return;
 const fact=noteId(id,k,path),mine=rows.studies[id]?.[fact],pending=rows.offers[k];
 const [minutes,effort,apt]=methods[path],[survey,extra]=contexts[t.kind];
 let seconds,stamina;
 if(kind===study){
  if(mine)return;
  const matched=apt===t.kind;
  seconds=(minutes+survey-degree-(matched?8:0)-(prior?.minutes??0))*60;
  stamina=effort+extra-(matched?1:0);
 }else{
  if(!mine||mine.checkedBy||mine.at>start)return;
  if(kind===offer){
   if(pending?.until>start)return;
   seconds=180;stamina=1;
  }else if(kind===withdraw||kind===check){
   if(!pending||pending.at>start)return;
   const other=rows.studies[pending.author][pending.fact];
   if(kind===withdraw){
    if(pending.fact!==fact)return;
    seconds=60;stamina=0;
   }else{
    if(pending.author===id||other.checkedBy||other.site!==location)return;
    const same=path===other.path;
    seconds=60*((same?8:15)+survey-Math.floor(degree/2));
    stamina=(same?1:2)+extra;
   }
   if(start+seconds>=pending.until)return;
  }else return;
 }
 if(!Number.isSafeInteger(start+seconds+86400))return;
 return {fact,seconds,stamina:unmetered?0:stamina,cost:0};
}
function choices(s,id,start,settling){
 const options=[],out={options},a=s.actors[id];
 if(!present(s,id))return out;
 const location=a.location,health=a.living.health,rows=s.legacyInquiry??empty();
 const sources=knownTraces(s,id).filter(t=>t.site===location&&readable(s,id,t));
 if(!sources.length)return out;
 const paths=available(s,id),unmetered=!own(health,'stamina'),degree=degreeOf(a);
 const before=settling?{...s,time:start}:s;
 for(const t of sources){
  const subject=t.fact,pending=rows.offers[subject],peer=pending?.author;
  for(const path of paths){
   const base={actorId:id,subject,path,location,unmetered,degree};
   function add(kind,verb){
    const prior=kind===study?preparation(s,id,t,start,s.revision+1):undefined;
    const o={...base,kind},q=quote(rows,o,t,start,prior);
    if(!q||!settling&&q.stamina>health.stamina||!access(before,id,t,q.seconds))return;
    if(kind===study?(own(s.world.facts,q.fact)||a.knowledge.includes(q.fact)):!a.knowledge.includes(q.fact))return;
    if(kind===check&&(!present(s,peer)||s.actors[peer].location!==location||
       !s.actors[peer].knowledge.includes(pending.fact)||!s.actors[peer].knowledge.includes(subject)||
       !willing(s,id,peer,true)||!willing(s,peer,id,true)||!access(before,peer,t,q.seconds)))return;
    const description=(verb+' · '+methods[path][3]+' · '+t.title+(prior?' · With '+prior.reference:'')).slice(0,540);
    options.push({...o,...q,description});
   }
   add(study,'Examine the source');
   if(pending?.until>start){
    if(peer===id)add(withdraw,'Withdraw the notes');
    else add(check,pending.path===path?'Replicate the reading':'Compare independent methods');
   }else add(offer,'Offer the notes for a day of peer review');
  }
 }
 return out;
}
export function legacyInquiry(s,id){
 return choices(s,id,s.time,false);
}
function record(s,rows,x,revision,paid){
 const {actorId:id,kind,location:site,subject:source,path,fact,at}=x;
 const t=knownTraces(s,id).find(v=>v.fact===source);
 if(!t||!readable(s,id,t)||t.revision>=revision||s.world.facts[source].revision>=revision||
    !own(s.world.entities,site))invalid();
 const prior=kind===study?preparation(s,id,t,at-paid.seconds,revision):undefined;
 const price=quote(rows,x,t,at-paid.seconds,prior);
 if(!price||price.fact!==fact||price.seconds!==paid.seconds||price.stamina!==paid.stamina)invalid();
 if(kind===study){
  (rows.studies[id]??={})[fact]={fact,source,site,legacy:t.legacy,trace:t.id,kind:t.kind,
   path,focus:methods[path][3],author:id,revision,at,...(prior?{citation:prior.citation,reference:prior.reference}:{})};
  return [fact];
 }
 if(kind===offer){
  rows.offers[source]={author:id,fact,path,at,revision,until:at+86400};
 }else{
  if(kind===check){
   const p=rows.offers[source],other=rows.studies[p.author][p.fact],mine=rows.studies[id][fact];
   const common={checkedAt:at,checkedRevision:revision,corroboration:p.path===path?'replication':'comparison'};
   Object.assign(mine,common,{checkedBy:p.author,peerPath:p.path});
   Object.assign(other,common,{checkedBy:id,peerPath:path});
  }
  delete rows.offers[source];
 }
 return [];
}
export function settleInquiry(s,o){
 const {actorId:id,kind,location,subject,path,fact,degree,unmetered}=o;
 const expected=choices(s,id,s.time-o.seconds,true).options.find(t=>
  t.kind===kind&&t.subject===subject&&t.path===path);
 if(!expected||Object.keys(expected).some(k=>o[k]!==expected[k]))invalid();
 const rows=s.legacyInquiry??empty(),x={location,fact,degree,unmetered};
 x.learned=record(s,rows,{...o,at:s.time},s.revision,o);
 if(kind===study){
  const t=knownTraces(s,id).find(v=>v.fact===subject);
  s.world.facts[fact]=note(rows.studies[id][fact],t.title);
  s.actors[id].knowledge.push(fact);
 }
 s.legacyInquiry=rows;
 return x;
}
export function validateInquiry(s,results){
 const rows=empty();
 let found=false;
 for(const r of results){
  const x=r.civic;
  if(!x?.kind?.startsWith('inquiry-'))continue;
  const {actorId:id,location,targetId,at,subject,fact}=x;
  if(!r.success||r.roll!==null||r.manaDelta!==0||!own(s.actors,id)||!own(s.world.facts,subject)||
     s.targets[targetId]?.location!==location||!Number.isSafeInteger(at)||at>s.time)invalid();
  const learned=record(s,rows,x,r.revision,{seconds:r.elapsed,stamina:-(r.staminaDelta??0)});
  if(!isDeepStrictEqual(learned,x.learned)||!isDeepStrictEqual(learned,r.discovery?.learned??[]))invalid();
  if(x.kind===study){
   const t=knownTraces(s,id).find(v=>v.fact===subject);
   if(!s.actors[id].knowledge.includes(fact)||
      !isDeepStrictEqual(s.world.facts[fact],note(rows.studies[id][fact],t.title)))invalid();
  }
  found=true;
 }
 if(found?!isDeepStrictEqual(s.legacyInquiry,rows):own(s,'legacyInquiry'))invalid();
}
