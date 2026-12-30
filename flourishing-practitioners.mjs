// A particular historical generation on the continent. Named people keep
// their own practice, trade, motives, access and physical location. These
// biographies are not rank tables for a job, team, race or historical era.
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {calendarDate} from './immersion.mjs';
import {historicalPracticeHours,pricedSchool,specialistStudy,specialistBiography,
 historicalSpatialRoute,conventionalCovenantCurriculum,conventionalMysticismCurriculum} from './historical-eras.mjs';
import {earlierApplications} from './resource-biography.mjs';
import {priorHarmony,priorSacredPractice} from './historical-devotions.mjs';
import {installSpiritLineage} from './spirit-lineage-authoring.mjs';
import {racialAdultYears} from './species.mjs';
import {regionAt} from './world-scope.mjs';
import {goldenDate} from './golden-age.mjs';

const lives=[
 ['martial','Nerai Voss','orc','woman',50,'era-polity','A','physical-architecture',30,[75,93,34,65,84],
  'The Windholm Kites captain retired after the Skyball final of 302. She turned down a new coaching hall when she saw the survey stakes running through the food market. She teaches landings on a rocking plank and gives the smallest child first turn. She loses patience with parents who coach from the rail.',
  'field-service','patrol',78],
 ['arcane','Iri Coldglass','elf','woman',72,'asteria','A','comprehension',31,[83,87,44,51,77],
  'In 298 Iri began hiring glassworkers through the winter to build lanterns for her light shows. She casts the first scene in three shades of blue so the audience can see through the falling snow. Her contracts still leave the lanterns with the workers. Insisting on that clause once cost her a royal booking.',
  'workshop-service','inspection',73],
 ['soul','Dovan Mel','dwarf','man',89,'dravaryn','B','spiritual-perception',32,[58,90,76,82,31],
  'During the avalanche winter of 296 Dovan listed seven survivors by the sound of their returning souls. There were eight. He now pays two crews to sweep the same ground independently and walks the second line himself.',
  'civil-service','relief',85],
 ['runic','Ketha Lin','halfling','woman',58,'lythria','C','glyph-comprehension',20,[72,94,88,35,50],
  'Ketha devised the twin heat marks fitted to canal kettles in 307. A passenger can tell at a glance if the water boiled. She still takes a cut on every replacement plate, which is why the ferrymen teach apprentices how to mend one.',
  'workshop-service','inspection',88],
 ['dimensional','Tomas Avel','human','man',48,'asteria','B','perception',18,[57,80,83,74,36],
  'In 309 Tomas crossed between two surveyed landmarks with a pocketful of numbered clay beads. The broken bead in his report records the point where his boundary caught on a wagon axle. He wants a second survey before the road takes wider loads.',
  'surveying','survey',84],
 ['transmutation','Vey Yeshen','beastfolk','nonbinary',55,'elaris','A','regulation',24,[71,76,55,89,46],
  'The 303 edition of Vey’s guide to bitter sap records the timing of an immune response in their own body. A rival copied the chart and omitted the ten failed batches. Vey teaches with the stained first edition open on the table.',
  'alchemy','preparation',87],
 ['covenant','Orla Senn','human','woman',47,'elaris','B','communication',19,[80,83,59,71,79],
  'Orla was paid to transcribe the flood bells of 304. She learnt to leave every unanswered pulse blank after her first edition gave a dead ferry pilot the wrong name. She wants the corrected folio bound before the next rains.',
  'archive-service','interpretation',75],
 ['mysticism','Eran Tide','dragonkin','man',72,'lythria','C','liturgy',21,[42,94,73,86,62],
  'In 305 Eran completed a series of approved rites at the tide shrine, up to the manifestation of the harbour lamp. The light passed that winter. Eran still brings the families of missing sailors a fresh list of those whose names the shrine can verify.',
  'ritual-service','ritual',89],
 ['spirit','Rain Under Leaves','human','nonbinary',65,'elaris','B','communication',14,[68,68,75,54,63],
  'A rootwater spirit who distinguished the voices of the flood bells long before the flood of 304. Rain Under Leaves keeps an independent tally of lost trees and refuses to let the ferry archive sell its names.',
  'archive-service','interpretation',66]
].map(([key,name,race,gender,age,region,talent,focus,years,traits,story,trade,skill,mastery])=>
 ({key,name,race,gender,age,location:region+'-capital',talent,focus,years,traits,story,trade,skill,mastery}));
const identity=k=>'flourishing-'+k;
const biography=id=>'fact-'+id+'-biography';
const keys=['ambition','diligence','caution','compassion','sociability'];
const profile=v=>Object.fromEntries(keys.map((k,i)=>[k,v[i]]));
const site='sacred-site-tides',speaker=identity('covenant'),spirit=identity('spirit');
const narrative=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});

function earlierAccord(s,b,course){
 const other=b.actors[spirit],voice=b.actors[speaker],law='foundation-covenant';
 const pact='flourishing-bell-accord',fact='fact-'+pact,communionFact=biography(spirit);
 const axis=1,nature='rootwater';
 b.spirits={[spirit]:{fact:biography(spirit),axis,nature}};
 installSpiritLineage(b,{actor:spirit,law,place:other.location,nature,seed:s.rng});
 b.entities[pact]={kind:'covenant',name:'The flood bell exchange',summary:'Both copies of the agreement bear a cancellation mark from 310.',
  links:[speaker,spirit].map(id=>({kind:'actor',id}))};
 b.facts[communionFact].text+=' Rain Under Leaves and Orla learnt the difference between a warning bell and its return off wet stone during a voluntary communion in 306.';
 b.facts[fact]=narrative(pact,'Each contributed resonance to reproduce the calls in the ferry archive. The exchange ended by mutual agreement in 310.');
 b.covenantPacts={[pact]:{law,initiator:speaker,spirit,fact,duration:3600,terms:{initiator:3,spirit:3}}};
 const completedMilestones={refinement:fact+'-extension',coordination:fact+'-duet'};
 b.facts[completedMilestones.refinement]=narrative(pact,'In 309 each signed and sealed an amendment extending the final performance by two minutes.');
 b.facts[completedMilestones.coordination]=narrative(pact,'With separate permission for their duet, Orla and Rain Under Leaves carried the two banks’ bells in opposing pulses at the last reading.');
 for(const a of [voice,other])a.knowledge.push(fact,...Object.values(completedMilestones));
 voice.knowledge.push(communionFact);
 const row=b.historicalAttainment[speaker];
 row.native.covenant={grade:course.grade,spirit,communionFact,completedPact:pact,completedMilestones};
 priorHarmony(s,b,speaker);
}

// Retain the historical founder cohort only in its own generation. Later
// centuries can keep their records without recreating the original people.
export function practitionerBatch(s){
 const date=calendarDate(s),context='fact-era-history-elyndra-world';
 if(!s.embodiedAscension||date?.era!=='Golden Age of Cultivation'||date.year<316||date.year>336||
    !s.world?.facts?.[context]||!s.mysticismSites?.[site]||!s.martialLaws?.['foundation-martial']?.mc01||
    lives.some(({key,location,trade,skill})=>s.actors[identity(key)]||!s.world.entities[location]||
    !s.economy.professions[trade]?.skills.includes(skill)||
    key!=='spirit'&&(!s[key+'Laws']?.['foundation-'+key]?.groupedAptitude||pricedSchool(s,key)!==s)))return {};
 const route=historicalSpatialRoute(s,'asteria-capital');
 if(route?.anchors.length!==2)return {};
 // Expand with a local copy of the population stream. Planning an adoption
 // cannot advance the campaign's RNG or teach an existing actor a fact.
 const team=s.world.entities['era-polity-capital'].name.split(' ')[0]+' Kites';
 const members=lives.map(({key:k,name,race,gender,age,location,traits,story})=>({
  id:identity(k),name,race,gender,age:age+date.year-316,location,
  traits:profile(traits),story:name+'. '+story.replace('Windholm Kites',team),
  ...(k==='covenant'?{relationships:{[spirit]:{respect:68,trust:48}}}:
   k==='spirit'?{relationships:{[speaker]:{respect:44,trust:25,resentment:11}}}:{})
 }));
 const b=expandHistoricalHousehold({...s},{characters:{location:'asteria-capital',context:[context],members}});
 b.historicalAttainment={};
 let agreement;
 for(const {key:k,age,talent,focus,years,trade,skill,mastery} of lives){
  const id=identity(k),a=b.actors[id],key=k==='spirit'?'covenant':k,fact=biography(id);
  const law='foundation-'+key;
  (b[key+'Enroll']??={})[id]={law,talent:key==='runic'?talent:{group:key==='mysticism'?'sacred':key,disciplines:[key],profile:talent},focus};
  const spent=Math.min(years,age-racialAdultYears(a.living,s)-2);
  const local=regionAt(s,a.location);
  const abundant=!s.flourishing||!local||!!goldenDate(s,local);
  const hours=historicalPracticeHours(spent,{masters:abundant?'abundant':'ordinary'},a.agency.personality.diligence);
  let plan;
  if(key==='covenant'||key==='mysticism'){
   const rite=key==='mysticism',n=rite?6:k==='spirit'?1:7;
   const course=rite?conventionalMysticismCurriculum(s,talent,focus)[n-1]:
    conventionalCovenantCurriculum(s,talent,focus,1,true,true)[n-1];
   // Reserve time for the completed work and former joint obligations
   // separately from the native study syllabus.
   if(!course||course.hours+40>hours)return {};
   if(k==='covenant')agreement=course;
   const native=rite?{consecration:n,site}:{grade:n,spirit,strain:0};
   plan={fact,native:{[key]:native},resourcePractice:earlierApplications(key,native,a,(hours-course.hours-40)/2)};
   if(rite){
    a.knowledge.push(s.mysticismSites[site].fact);
    b.historicalAttainment[id]=plan;
    priorSacredPractice(s,b,id,s.mysticismSites[site].fact);
   }
  }else{
   const study=specialistStudy(s,key,talent,hours,focus,key==='martial',key==='dimensional'?route:null);
   if(!study)return {};
   const native=study.native;
   if(native.learnedTechniques)native.learnedTechniques=native.learnedTechniques.filter(k=>!s.martialTechniques[k]?.personal);
   for(const x of native.learnedSpells??[])if(s.arcaneSpells[x].manual)a.knowledge.push(s.arcaneSpells[x].manual);
   for(const x of native.learnedPatterns??[])if(s.runicPatterns[x].manual)a.knowledge.push(s.runicPatterns[x].manual);
   for(const x of native.anchors??[])a.knowledge.push(s.dimensionalAnchors[x].fact);
   plan=specialistBiography(s,b,id,fact,key,study,talent,focus);
  }
  a.knowledge=[...new Set(a.knowledge)];
  plan.coins=k==='spirit'?2:12+Math.floor(mastery/10);
  plan.career={[trade]:{cp:0,skills:[skill],mastery:{[skill]:mastery},qualifications:[],reputation:Math.floor(mastery/3)}};
  b.historicalAttainment[id]=plan;
 }
 earlierAccord(s,b,agreement);
 // The standard congregation already provides the three public rites,
 // and the spirit's lineage supplies shared resonance and regulation.
 // Keep their existing duration and costs, including regional variations.
 for(const [targetId,t] of Object.entries(b.targets)){
  if(t.mysticism&&Object.values(s.targets).some(x=>x.location===t.location&&
    Object.keys(x).length===3&&x.mysticism?.site===site&&x.mysticism.kind===t.mysticism.kind&&
    x.mysticism.purpose===t.mysticism.purpose))delete b.targets[targetId];
  if(!['resonate','regulate'].includes(t.covenant?.kind))continue;
  if(targetId.startsWith(speaker+'-echo-pact-')){delete b.targets[targetId];continue;}
  const existing=Object.entries(s.targets).find(([,r])=>r.location===t.location&&
   Object.keys(r).length===3&&r.covenant?.law===t.covenant.law&&r.covenant.kind===t.covenant.kind&&
   r.covenant.amount===t.covenant.amount);
  if(existing){
   b.actors[spirit].agency.goals.find(x=>x.targetId===targetId).targetId=existing[0];
   delete b.targets[targetId];
  }
 }
 // Other disciplines already have an open practice at the person's site.
 // These exercises provide a meeting point, never a promise to instruct.
 for(const [key,p] of [
  ['martial',{kind:'condition',subject:'flesh',effort:4,cost:0,vitalCost:0}],
  ['arcane',{kind:'study-principle',subject:'flame',effort:2}],
  ['runic',{kind:'study-glyph',subject:'thermal-warm',effort:2}]
 ]){
  const id=identity(key);
  b.targets[id+'-practice']={location:b.actors[id].location,progress:0,[key]:{law:'foundation-'+key,seconds:180,dc:8,...p}};
 }
 return b;
}
