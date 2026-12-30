// Compile an authored, previously untracked life to the ordinary registration
// maps. Rumour wording, the listener's power and the intended relationship are
// deliberately absent. Only a committed registration makes the person real.
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {historicalPracticeHours,pricedSchool,specialistStudy,specialistBiography,
 historicalSpatialRoute,conventionalCovenantCurriculum,conventionalMysticismCurriculum} from './historical-eras.mjs';
import {earlierApplications} from './resource-biography.mjs';
import {priorHarmony,priorSacredPractice} from './historical-devotions.mjs';
import {installSpiritLineage} from './spirit-lineage-authoring.mjs';
import {regionAt} from './world-scope.mjs';
import {goldenDate} from './golden-age.mjs';

const focuses={martial:'physical-architecture',arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension',
 dimensional:'perception',transmutation:'regulation',covenant:'communication',mysticism:'liturgy'};
const fields={dimensional:['school'],mysticism:['site','consecration'],covenant:['spirit','grade','communionFact','partner']};
const biography=id=>'fact-'+id+'-biography';
const text=x=>typeof x==='string'&&!!x.trim();
const only=(x,names)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>names.includes(k));
const enrollment=(key,profile,focus)=>({law:'foundation-'+key,focus,
 talent:key==='runic'?profile:{group:key==='mysticism'?'sacred':key,disciplines:[key],profile}});

// A closed accord is possible only between two newly authored parties. Each
// historical milestone has its own shared evidence. The spirit retains a
// separate identity, goals and decision about any future request.
function previousAccord(s,b,id,training){
 const {partner:p,grade}=training,peer=p.id,law='foundation-covenant';
 if(!only(p,['id','name','age','story','traits','nature','axis','talent','communion','pact','refinement','coordination'])||
  training.spirit!==undefined||training.communionFact!==undefined||!text(p.name)||!text(p.communion)||!text(p.pact)||
  grade<4||grade>7||!Number.isInteger(p.axis)||!['stone','storm','rootwater'].includes(p.nature)||
  text(p.refinement)!==(grade>=6)||text(p.coordination)!==(grade>=7))throw Error('invalid historical spirit partnership');
 const spirit=b.actors[peer],speaker=b.actors[id];
 spirit.living.origin='spirit';
 delete spirit.living.race;
 b.covenantEnroll[peer]=enrollment('covenant',p.talent,'communication');
 b.spirits={[peer]:{fact:biography(peer),nature:p.nature,axis:p.axis}};
 installSpiritLineage(b,{actor:peer,law,place:spirit.location,nature:p.nature,seed:s.rng});
 b.historicalAttainment[peer]={fact:biography(peer),native:{covenant:{grade:1,spirit:peer,strain:0}}};
 const pact=id+'-past-accord';
 b.entities[pact]={kind:'covenant',name:speaker.living.name+' and '+spirit.living.name,summary:p.pact,
  links:[{kind:'actor',id},{kind:'actor',id:peer}]};
 function witness(entityId,k,account){
  const fact='fact-'+pact+'-'+k;
  b.facts[fact]={kind:'fact',discovery:'narrative',entityId,text:account};
  for(const actor of [speaker,spirit])actor.knowledge.push(fact);
  return fact;
 }
 const communionFact=witness('person-'+peer,'communion',p.communion),fact=witness(pact,'terms',p.pact);
 b.covenantPacts={[pact]:{law,initiator:id,spirit:peer,fact,duration:3600,terms:{initiator:3,spirit:3}}};
 const native={grade,spirit:peer,communionFact,completedPact:pact};
 if(grade>=6){
  native.completedMilestones={refinement:witness(pact,'extension',p.refinement)};
  if(grade>=7)native.completedMilestones.coordination=witness(pact,'duet',p.coordination);
 }
 return native;
}

function devotionalStudy(s,b,id,t,focus,hours){
 const {discipline:key,talent,grade,spirit,communionFact,site,consecration}=t;
 const a=b.actors[id],sacred=key==='mysticism';
 let native,course;
 if(sacred){
  const shrine=s.mysticismSites?.[site];
  if(!shrine||shrine.location!==a.location||!Number.isInteger(consecration)||consecration<1||consecration>6)
   throw Error('historical rites require a local shrine and completed consecrations');
  native={site,consecration};
  course=conventionalMysticismCurriculum(s,talent,focus)[consecration-1];
  a.knowledge.push(shrine.fact);
 }else{
  if(!Number.isInteger(grade)||grade<1||grade>7)throw Error('invalid historical Covenant grade');
  if(t.partner)native=previousAccord(s,b,id,t);
  else{
   if(!s.spirits?.[spirit]||grade>3||grade===1&&communionFact!==undefined||
     grade>=2&&(!s.actors[spirit].knowledge.includes(communionFact)||s.world.facts[communionFact]?.kind!=='fact'))
    throw Error('historical Covenant requires an established spirit and shared evidence');
   native={grade,spirit};
   if(grade>=2){native.communionFact=communionFact;a.knowledge.push(communionFact);}
  }
  const peer=b.spirits?.[native.spirit]??s.spirits[native.spirit];
  a.knowledge.push(peer.fact);
  course=conventionalCovenantCurriculum(s,talent,focus,peer.axis,!!t.partner,!!t.partner)[grade-1];
 }
 // Match the existing specialist allowance for joint obligations and rites.
 if(!course||course.hours+40>hours)throw Error('insufficient prior practice for the completed rites');
 const practice=earlierApplications(key,native,a,(hours-course.hours-40)/2);
 b.historicalAttainment[id]={fact:biography(id),native:{[key]:native},...(practice?{resourcePractice:practice}:{})};
 if(sacred){
  priorSacredPractice(s,b,id,s.mysticismSites[site].fact);
  // Keep the shrine's own forms, including any existing price or gate.
  for(const [k,t] of Object.entries(b.targets))if(t.mysticism&&Object.values(s.targets).some(x=>
    x.location===a.location&&x.mysticism?.site===site&&x.mysticism.kind===t.mysticism.kind&&
    x.mysticism.purpose===t.mysticism.purpose))delete b.targets[k];
 }else if(t.partner){
  priorHarmony(s,b,id);
  // The partner’s actual lineage already supplies the shared exercises.
  for(const kind of ['resonate','regulate'])delete b.targets[id+'-echo-pact-'+kind];
 }
}

export function linkedCharacterBatch(s,story){
 const {training:t,context,combatTactics,...person}=structuredClone(story);
 const {id,age,location}=person;
 if(combatTactics!==undefined&&typeof combatTactics!=='boolean')throw Error('invalid combat policy');
 if(person.race==='beastkin')person.race='beastfolk';
 // Retain birth order and an addressable genealogy even when the rest of
 // the family is still untracked. No relatives are inferred.
 if(person.parents===undefined)person.parents=[];
 // A life has its own reproducible draw. Planning multiple people at once
 // must neither mutate campaign RNG nor give everyone the same personality.
 const source={...s};
 for(const c of String(id))source.rng=Math.imul(source.rng^c.charCodeAt(0),16777619)>>>0;
 person.shareable??=(person.history??[]).filter(e=>e.shareable).map(e=>'fact-'+id+'-history-'+e.key);
 const members=[person];
 if(t?.partner){
  const {id,name,age,story,traits}=t.partner;
  members.push({id,name,age,story,...(traits?{traits}:{}),race:'human',gender:'nonbinary',shareable:[]});
 }
 const b=expandHistoricalHousehold(source,{characters:{location,context,members}});
 const a=b.actors[id];
 if(combatTactics!==undefined)a.agency.combatTactics=combatTactics;
 if(t===undefined)return b;
 const {discipline:key,years,talent,focus=focuses[key]}=t;
 if(!Object.hasOwn(focuses,key)||!only(t,['discipline','years','hours','talent','focus',...(fields[key]??[])])||
    !['F','E','D','C','B','A','S','SS'].includes(talent)||!Number.isInteger(years)||years<1||years>age-1||
    !text(focus)||!s[key+'Laws']?.['foundation-'+key]?.groupedAptitude||pricedSchool(s,key)!==s)
  throw Error('invalid historical discipline, years, talent or school');
 const school=t.school??location;
 if(!s.world.entities[school])throw Error('unknown historical school location');
 const region=regionAt(s,school),masters=region&&goldenDate(s,region)?'abundant':'ordinary';
 // Explicit, part-time practice can reduce the dedicated estimate, never
 // increase it. An occupation, reputation or rumour supplies no hours.
 const limit=historicalPracticeHours(years,{masters},a.agency.personality.diligence);
 const hours=t.hours===undefined?limit:t.hours;
 if(!Number.isFinite(hours)||hours<=0||hours>limit)throw Error('invalid historical practice hours');
 b[key+'Enroll']={[id]:enrollment(key,talent,focus)};
 b.historicalAttainment={};
 if(key==='mysticism'||key==='covenant')devotionalStudy(s,b,id,t,focus,hours);
 else{
  const route=key==='dimensional'?historicalSpatialRoute(s,school):null;
  const study=specialistStudy(s,key,talent,hours,focus,key==='martial',route);
  if(!study)throw Error('insufficient prior practice for this school');
  const {native}=study;
  if(native.learnedTechniques)native.learnedTechniques=native.learnedTechniques.filter(k=>!s.martialTechniques[k]?.personal);
  for(const k of native.learnedSpells??[])if(s.arcaneSpells[k].manual)a.knowledge.push(s.arcaneSpells[k].manual);
  for(const k of native.learnedPatterns??[])if(s.runicPatterns[k].manual)a.knowledge.push(s.runicPatterns[k].manual);
  for(const k of native.anchors??[])a.knowledge.push(s.dimensionalAnchors[k].fact);
  const plan=specialistBiography(s,b,id,biography(id),key,study,talent,focus);
  // Travellers retain earlier surveys. A mark still needs a local endpoint.
  if(key==='dimensional'&&!native.anchors?.some(k=>s.dimensionalAnchors[k].location===location))delete plan.manifestations;
  b.historicalAttainment[id]=plan;
 }
 a.knowledge=[...new Set(a.knowledge)];
 return b;
}
