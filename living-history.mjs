// The chronology is a projection, never a second journal. Keep accounts
// predating play out of the dated sequence and anonymous rolls out of
// individual biographies. A copy is evidence of arrival, not a second war.
import {dynasticIndex} from './dynastic-history.mjs';
import {districtBalance} from './population-cohorts.mjs';
import {warHistory} from './historical-wars.mjs';
import {legacySurvey} from './legacy-records.mjs';
import {recoveryAt,pressureReports} from './living-recovery.mjs';

const entries=x=>Object.entries(x??{});
const values=x=>Object.values(x??{});
const stamp=({revision,time,at=time})=>({revision,...(at!==undefined?{at}:{})});
const matches=(site,...places)=>site===undefined||places.includes(site);
const changes=new Set([
 'hearth-sign','hearth-leave','hearth-move','hearth-second','memory-deposit','service-prepare','service-aid',
 'belong-accept','belong-dissent','belong-return','belong-leave','homeland-host','homeland-endow',
 'workshop-prepare','workshop-pass','workshop-attend','archive-check','archive-carry','archive-read',
 'remembrance-second','inquiry-check','steward-adopt','generation-hear','generation-compare',
 'welcome-prepare','welcome-rehouse','migration-dispatch','recovery-prepare'
]);

function civicChange(s,r){
 const x=r.civic,{kind,actorId:actor,location:site,subject:k}=x;
 const e={kind,actor,site,revision:r.revision,at:x.at};
 for(const key of ['issue','path','fact','until','capacity','lesson'])if(x[key]!==undefined)e[key]=x[key];
 if(kind==='hearth-second'){
  const h=values(s.civilHomes?.houses).find(v=>v.revision===r.revision);
  if(h)Object.assign(e,{origin:h.from,guest:k});
 }else if(kind==='memory-deposit')Object.assign(e,{origin:x.origin,source:k,fact:x.copy});
 else if(kind.startsWith('service-')){
  Object.assign(e,{district:k,stabilityBefore:x.stabilityBefore,stability:x.stability});
  if(x.legacy)e.trialRevision=x.legacy;
  if(x.assisted)e.assisted=true;
 }else if(kind==='recovery-prepare')e.district=k;
 else if(kind==='homeland-host'){
  const seat=s.culturalTerritories?.seats[site]?.[x.path];
  e.reader=k;e.homeland=x.path;delete e.path;
  if(seat?.revision===r.revision)Object.assign(e,{origin:seat.from,...(seat.until?{until:seat.until}:{})});
 }else if(kind==='homeland-endow'||kind.startsWith('belong-')||kind.startsWith('workshop-'))e.homeland=k;
 else if(kind.startsWith('archive-')){
  const edition=s.nationalArchives.editions[k];
  Object.assign(e,{source:k,origin:edition.location,editionRevision:edition.revision,form:edition.form});
 }else if(kind==='remembrance-second')Object.assign(e,{fact:k,sources:x.sources,...(x.roll?{observed:x.roll}:{})});
 else if(kind==='inquiry-check'){
  const v=s.legacyInquiry.studies[actor][x.fact];
  Object.assign(e,{source:k,peer:v.checkedBy,peerPath:v.peerPath,method:v.corroboration});
 }else if(kind==='steward-adopt')Object.assign(e,{district:x.district,fact:k});
 else if(kind==='generation-hear'||kind==='generation-compare'){
  const v=kind==='generation-hear'?s.generationLines.heard[actor]:null;
  const y=v?values(v).find(p=>p.revision===r.revision):s.generationLines.heard[actor][k];
  Object.assign(e,{teller:y.teller,origin:y.origin,source:y.source,fact:y.fact,depth:y.depth,path:y.path});
 }else if(kind==='welcome-rehouse')Object.assign(e,{district:x.district,rehoused:x.resettled,planRevision:x.plan});
 else if(kind==='migration-dispatch')Object.assign(e,{district:x.origin,destination:x.destination,
  destinationSite:s.civilianSettlements[x.destination].location,cohort:x.cohort,count:x.count,route:k});
 if(e.fact)e.standing=s.world.facts[e.fact]?.kind;
 return e;
}

function earlier(s,site){
 const rows=[];
 for(const [id,x] of entries(s.dynasticChronicles))if(matches(site,x.site)){
  const {org,title,period,kind,after,disputes}=x;
  rows.push({id,org,title,period,kind,site:x.site,...(after?{after}:{}),...(disputes?{disputes}:{})});
 }
 for(const x of [...warHistory(s).earlier,...legacySurvey(s)]){
  const sites=[...new Set(x.sites)],readings=[...new Set(values(x.readings).map(t=>t.site))];
  if(!matches(site,...sites,...readings))continue;
  rows.push({id:x.id,title:x.name,sites,...(readings.length?{readings}:{}),...(x.period?{period:x.period}:{})});
 }
 return rows;
}

export function livingHistory(s,site){
 const events=[],districts=[],book=s.geopolitics?.annals??{},issues=new Map();
 for(const [fact,v] of entries(book)){
  const reached=entries(v.copies).filter(([,at])=>at<=s.time);
  if(!matches(site,v.location,...reached.map(([k])=>k)))continue;
  const e={kind:v.kind,site:v.location,fact,...stamp(v)};
  if(v.from)e.from=v.from;
  if(v.to)e.to=v.to;
  if(reached.length)e.arrivals=Object.fromEntries(reached);
  if(site&&site!==v.location)e.arrivedAt=v.copies[site];
  events.push(e);issues.set(fact,e);
 }
 for(const [org,line] of dynasticIndex(s).transitions)for(const t of line){
  if(t.annal&&!issues.has(t.annal))continue;
  if(!t.annal&&site)continue; // A current capital cannot date or locate an earlier private transfer.
  const e=issues.get(t.annal)??{kind:'succession',...stamp(t)};
  Object.assign(e,{org,successor:t.successor,cause:t.cause,...(t.predecessor?{predecessor:t.predecessor}:{})});
  if(!t.annal)events.push(e);
 }
 for(const [actor,v] of entries(s.populationOrigins))if(matches(site,v.location))
  events.push({kind:v.kind,site:v.location,actor,...stamp(v)});
 for(const [actor,{death:d}] of entries(s.lifecycles))if(d&&matches(site,d.location))
  events.push({kind:'death',actor,...stamp(d),...(d.location?{site:d.location}:{})});
 for(const {result:r} of values(s.history)){
  if(r?.status!=='committed')continue;
  if(r.success&&changes.has(r.civic?.kind)){
   const e=civicChange(s,r);
   if(matches(site,e.site,e.destinationSite,e.origin))events.push(e);
  }
  // Civilian losses can persist even if the assault failed. Do not
  // attribute other changes in the district's annual totals to this attack.
  if(!r.military?.civilian&&!r.techniqueUse?.terrainEffect&&!r.arcaneCultivation?.terrainEffect)continue;
  for(const v of pressureReports(r)){
   const place=s.civilianSettlements?.[v?.settlement]?.location;
   if(place&&matches(site,place)&&(v.displaced||v.infrastructureLoss||v.shelter?.sheltered))
    events.push({kind:'pressure',site:place,revision:r.revision,district:v.settlement,
     displaced:v.displaced,infrastructureLoss:v.infrastructureLoss,
     ...(v.shelter?{at:v.shelter.at,sheltered:v.shelter.sheltered}:{})});
  }
 }
 for(const [id,c] of entries(s.civilianSettlements)){
  if(!matches(site,c.location))continue;
  const row={id,site:c.location,...districtBalance(c,false,s),stability:c.stability,infrastructure:c.infrastructure};
  const trial=s.legacyCare?.districts[id],crew=s.livingRecovery?.districts[id];
  if(trial)row.trial={...stamp(trial),issue:trial.issue,until:trial.until,remaining:trial.remaining,
   state:!trial.remaining?'spent':trial.until<=s.time?'expired':'open'};
  if(crew){
   const active=recoveryAt(s,c.location);
   row.shelter={until:crew.until,workers:crew.crew.length,expired:crew.until<=s.time,
    sheltered:crew.spent,available:active?.capacity??0,percent:active?.percent??0};
  }
  districts.push(row);
 }
 events.sort((a,b)=>a.revision-b.revision);
 return structuredClone({asOf:s.time,earlier:earlier(s,site),events,districts});
}

// Only read from the actor's own shelf or look up exact facts they hold.
// No journal scan, relationship graph, shared district figures or private
// data from another character. A retelling remains a retelling after study.
export function knownHistory(s,id,site=s.actors?.[id]?.location){
 const a=s.actors?.[id],facts=s.world?.facts;
 if(!a||!site||site!==a.location||!facts||a.possession||!a.knowledge?.length)return [];
 const annals=s.geopolitics?.annals,notes=s.legacyInquiry?.studies[id],heard=s.generationLines?.heard[id],
  memorials=s.warMemories?.memorials,copies=s.civilMemory?.copies,books=s.nationalArchives?.readers[id];
 if(!heard&&!notes&&!memorials&&!books&&!annals&&!copies)return [];
 const records=[];
 function add(k,kind,at,checked=false){
  const f=facts[k];
  if(!f||!['fact','belief'].includes(f.kind)||!Number.isSafeInteger(at)||at>s.time)return;
  const text=f.text.length>200?f.text.slice(0,199)+'…':f.text;
  records.push({kind,text,at,standing:f.kind,...(checked?{checked:true}:{})});
 }
 for(const k of a.knowledge){
  const notice=annals?.[k],copy=copies?.[k],marker=memorials?.[k],note=notes?.[k];
  if(notice&&(site===notice.location||notice.copies?.[site]<=s.time))add(k,'Public record',notice.at);
  else if(marker?.site===site)add(k,'Memorial',marker.at);
  else if(copy?.place===site)add(k,'Carried account',copy.at);
  else if(note?.site===site&&note.checkedAt<=s.time)add(k,'Compared notes',note.checkedAt,true);
 }
 for(const view of values(heard)){
  const checked=view.checkedAt<=s.time&&a.knowledge.includes(view.source);
  if(!a.knowledge.includes(view.fact)||site!==view.site&&(!checked||site!==view.origin))continue;
  add(view.fact,'Retelling',checked?view.checkedAt:view.at,checked);
 }
 for(const [source,v] of entries(books)){
  const k=s.nationalArchives.editions[source]?.fact;
  if(v.location===site&&a.knowledge.includes(k))add(k,'Checked edition',v.at);
 }
 return records.sort((a,b)=>b.at-a.at).slice(0,3);
}
