// Private, on-demand GM comparison. A historical enrolment records the
// source, not an exact opening rank. Compare the *current* stage against
// a conventional course. This never sets an aptitude, rank or time gate.
import {nativeAttainments} from './ancestry-evidence.mjs';
import {raceOf,racialProfile,YEAR} from './species.mjs';
import {pricedSchool,historicalPracticeHours,historicalSpatialRoute,conventionalGuildCurriculum,
 conventionalCovenantCurriculum,conventionalMysticismCurriculum,conventionalMartialPreparationHours} from './historical-eras.mjs';
import {currentAptitudeProfile as martial} from './martial-identity.mjs';
import {currentAptitudeProfile as arcane} from './arcane-identity.mjs';
import {currentAptitudeProfile as soul} from './soul-identity.mjs';
import {currentAptitudeProfile as runic} from './runic-identity.mjs';
import {currentAptitudeProfile as dimensional} from './dimensional-identity.mjs';
import {currentAptitudeProfile as transmutation} from './transmutation-identity.mjs';
import {currentAptitudeProfile as covenant} from './covenant-identity.mjs';
import {currentAptitudeProfile as mysticism} from './mysticism-identity.mjs';

const profiles={martial,arcane,soul,runic,dimensional,transmutation,covenant,mysticism};
const grades=['F','E','D','C','B','A','S','SS'];
function aptitude(living,path){
 const potential=living.development?.potential;
 if(!potential)return;
 const profile=key=>potential.find(p=>p.disciplines.includes(key))?.profile;
 const grade=profile(path),base=grades.indexOf(grade),spec=profiles[path];
 if(base<0)return;
 const families=spec.families.map(profile);
 // Several focuses can produce the exact same family grades. The prices
 // depend on those grades. Never invent a focus for a non-matching profile.
 const focus=spec.families.find((_,j)=>families.every((g,i)=>g===spec.grade(base,i,j)));
 if(!focus&&families.some(Boolean))return;
 const short=key=>key.slice(key.indexOf('-')+1);
 return {grade,focus:focus&&short(focus),aptitudes:focus?Object.fromEntries(spec.families.map((key,i)=>[short(key),families[i]])):{}};
}
function curriculum(s,path,grade,focus,location){
 const school=pricedSchool(s,path);
 if(path==='martial')return conventionalMartialPreparationHours(school.martialLaws['foundation-martial'],grade,focus,school.martialTechniques)
  .map((hours,stage)=>({hours,stage}));
 // These are preparation prices, conditional on the actual rites, partners,
 // structures and permissions. The estimate confers none of them.
 if(path==='covenant')return conventionalCovenantCurriculum(school,grade,focus,1,false,true)
  .map(({hours,grade:stage})=>({hours,stage}));
 if(path==='mysticism')return conventionalMysticismCurriculum(school,grade,focus)
  .map(({hours,consecration:stage})=>({hours,stage}));
 const route=path==='dimensional'?historicalSpatialRoute(s,location):null;
 return conventionalGuildCurriculum(school,path,grade,focus,route)
  .map(({hours,native:n})=>({hours,stage:n.circle??n.order??n.attainment??n.stage}));
}
function compare(s,id,path,currentStage,source,actions){
 const a=s.actors[id],life=s.lifecycles?.[id],adult=racialProfile(raceOf(a.living),s)?.adultYears;
 const law=s[path==='soul'?'souls':path][id].law,diligence=a.agency.personality?.diligence;
 if(!life||!Number.isFinite(adult)||!Number.isFinite(diligence)||law!=='foundation-'+path||!s[path+'Laws']?.[law])return;
 const talent=aptitude(a.living,path);
 if(!talent)return;
 const {grade,focus,aptitudes}=talent;
 const event=s.backgrounds?.[id]?.events.find(e=>e.fact===source.fact);
 const ageAtBiography=event?Math.floor(event.ageSeconds/YEAR):null;
 const ageAtRegistration=Math.floor(life.ageSeconds/YEAR);
 const years=(ageAtBiography??ageAtRegistration)-adult;
 if(!(years>0))return; // Adult livelihood is no model of childhood study.
 const reference=historicalPracticeHours(years,{masters:'abundant'},diligence);
 const course=curriculum(s,path,grade,focus,a.location);
 const cost=course.find(x=>x.stage===currentStage)?.hours;
 if(!Number.isFinite(cost))return; // No extrapolation beyond the priced school.
 const estimatedStage=course.filter(x=>x.hours<=reference).at(-1)?.stage??0;
 // Allow the whole duration of every recorded cultivation action, even
 // failures and recovery. Receipts never imply a retrospective promotion.
 const later=actions.filter(x=>x.intent==='cultivate-'+path&&x.revision>source.revision);
 const liveSeconds=later.reduce((n,x)=>n+x.elapsed,0);
 return {path,grade,aptitudes,fact:source.fact,ageAtBiography,...(!event?{ageAtRegistration}:{}),
  currentStage,estimateHours:Math.ceil(cost),referenceHours:Math.round(reference),estimatedStage,
  laterPractice:later.length>0,liveSeconds,needsExplanation:cost>reference+liveSeconds/3600};
}

// Collect only requested GM subjects, in a single pass over the journal.
// No memoised world or reference into its private records escapes the call.
export function practiceContexts(s,ids){
 const selected=new Map();
 for(const id of ids??[]){
  const a=s?.actors?.[id];
  if(a?.controller!=='world'||!a.agency||a.living?.origin!=='mortal')continue;
  const paths=nativeAttainments(s,id).filter(x=>x.stage>0);
  if(paths.length)selected.set(id,{paths,sources:new Map(),actions:[]});
 }
 if(!selected.size)return {};
 for(const {result:r,encounterAction:q} of Object.values(s.history??{})){
  if(r?.status!=='committed')continue;
  for(const records of [r.world?.historicalAttainment,r.world?.priorExpertise]){
   for(const [id,record] of Object.entries(records??{})){
    const x=selected.get(id);if(!x)continue;
    for(const path of record.systems??[])x.sources.set(path,{fact:record.fact,revision:r.revision});
   }
  }
  if(q?.intent?.startsWith('cultivate-'))selected.get(q.actorId)?.actions.push({intent:q.intent,revision:r.revision,elapsed:r.elapsed});
 }
 const result={};
 for(const [id,{paths,sources,actions}] of selected){
  const rows=paths.map(({path,stage})=>sources.has(path)&&compare(s,id,path,stage,sources.get(path),actions)).filter(Boolean);
  if(rows.length)result[id]=rows;
 }
 return result;
}
export function practiceContext(s,id){return Object.hasOwn(s?.actors??{},id)?practiceContexts(s,[id])[id]:undefined;}
