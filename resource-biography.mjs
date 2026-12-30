// A past life may account for applied handling, but never a live release,
// reserve, material, rite or partner's assent. Hours are whole hours of
// effective application at the unfocused, neutral practical rate.
import {YEAR,racialAdultYears} from './species.mjs';
import {passageActor} from './passage-review.mjs';
import {nativeHistory} from './campaign-history.mjs';

export const releaseSkill=Object.freeze({martial:'control',arcane:'weaving',soul:'pressure',runic:'activation',
 dimensional:'coordinates',transmutation:'cellular',covenant:'synchronisation',mysticism:'invocation'});
const kinds=['historicalAttainment','priorExpertise','priorPractice','npcDevelopment'];
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const own=(v,k)=>Object.hasOwn(v??{},k);
const pointsPerHour=120;
// Runic handling exists from the first Order. The other paths record
// an explicit opening. A witnessed first opening rules out an earlier
// active practice of the same resource.
const opening={martial:'awaken-vital',arcane:'ignite',soul:'awaken',dimensional:'awaken',
 transmutation:'perceive',covenant:'perceive-spirit',mysticism:'commune'};
function openedInPlay(s,id,k){
 if(!own(opening,k))return false;
 return nativeHistory(s,id).some(h=>h.encounterAction?.intent==='cultivate-'+k&&h.result.success&&
  h.result.status==='committed'&&s.targets[h.encounterAction.targetId]?.[k]?.kind===opening[k]);
}
const sum=x=>Object.values(x).reduce((n,v)=>n+v,0);
const hours=x=>Object.values(x).reduce((n,skills)=>n+sum(skills),0);
const limit=(s,id)=>Math.floor((s.lifecycles?.[id]?.ageSeconds??0)/YEAR*480);
const factOwner=(s,id,key)=>{
 const f=s.world?.facts?.[key];
 return f?.kind==='fact'&&f.discovery==='narrative'&&s.actors[id]?.knowledge.includes(key)&&
  s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id);
};

export function resourcePracticeBudget(s,id){
 let used=id==='a'&&s.openingResourcePractice?hours(s.openingResourcePractice.resourcePractice):0;
 for(const h of nativeHistory(s,id))for(const kind of kinds){
  const x=h.result.world?.[kind]?.[id]?.resourcePractice;
  if(x&&kind!=='npcDevelopment')used+=hours(x);
 }
 return Math.max(0,limit(s,id)-used);
}

// Only an explicitly mastered historical response is evidence of earlier
// personal application. Count the strongest account once. The estimate is
// restricted to the same release skill as a paid use. Elapsed play, current
// rank, personality changes, duty, location and the reserve never reprice it.
function estimatedHours(s,id,x){
 const n=x.mastered?.length;
 if(!n||!x.design||!s.lifecycles?.[id]||s.actors[id]?.controller!=='world')return 0;
 const lived=s.lifecycles[id].ageSeconds/YEAR;
 const years=Math.max(0,lived-racialAdultYears(s.actors[id].living,s));
 const mature=x.maturity==='mature'||x.maturity==='true';
 // A single demonstrated application offers little evidence of breadth.
 // Only a mature repertoire with three mastered responses and decades of
 // opportunity can support a provisional Master. Higher tiers need work.
 const ceiling=n>=3&&mature?560:n>=2?(mature?160:96):x.maturity==='partial'?12:36;
 return Math.floor(Math.min(ceiling,years*12));
}
export function pastPractice(s,id,system,accounts){
 let earlier,estimate,latest;
 const later={};
 if(id==='a'&&s.openingResourcePractice?.resourcePractice?.[system])earlier=s.openingResourcePractice;
 for(const h of accounts){
  const w=h.result.world;
  for(const kind of kinds){
   const row=w[kind]?.[id];
   if(!row)continue;
   if(kind==='npcDevelopment'){
    if(!row.resourcePractice?.[system])continue;
    if(!latest||latest.time<row.time)latest=row;
    for(const [key,n] of Object.entries(row.resourcePractice[system]))later[key]=(later[key]??0)+n*pointsPerHour;
   }else if(row.resourcePractice?.[system])earlier=row;
   else if(!earlier&&row.systems?.includes(system))for(const art of w.personalArts??[]){
    if(art.owner!==id||art.discipline!==system)continue;
    const n=estimatedHours(s,id,art);
    if(n>(estimate?.hours??0))estimate={fact:row.fact,hours:n};
   }
  }
 }
 if(!earlier&&!estimate&&!latest)return;
 const points={...later};
 if(earlier)for(const [k,n] of Object.entries(earlier.resourcePractice[system]))points[k]=(points[k]??0)+n*pointsPerHour;
 else if(estimate){
  const k=releaseSkill[system];
  points[k]=(points[k]??0)+estimate.hours*pointsPerHour;
 }
 return {source:earlier?'authored':estimate?'estimated':'elapsed',fact:earlier?.fact??estimate?.fact??latest.fact,points,
  ...(!earlier&&estimate?{estimated:{[releaseSkill[system]]:estimate.hours*pointsPerHour}}:{}),
  ...(latest?{elapsed:later,latestFact:latest.fact}:{})};
}

function checkSkills(input,skills){
 if(!object(input)||!Object.keys(input).length)throw Error('missing resource practice');
 for(const [k,study] of Object.entries(input)){
  if(!own(skills,k)||!object(study)||!Object.keys(study).length||Object.entries(study).some(([key,n])=>
   !own(skills[k],key)||!Number.isSafeInteger(n)||n<=0))throw Error('invalid applied resource hours');
 }
 if(!Number.isSafeInteger(hours(input)))throw Error('invalid resource practice total');
}
function remaining(s,id,row){
 const anchor=s.history[row.from]?.result;
 let available=row.seconds;
 if(!Number.isSafeInteger(available)||!(available>0)||anchor?.world?.npcDevelopment?.[id]?.time!==row.time-available)
  throw Error('missing resource interval');
 for(const h of Object.values(s.history)){
  const r=h.result;
  if(r.revision<=anchor.revision||!(r.elapsed>0))continue;
  if([passageActor(h),h.energyUse?.actorId,h.resistance?.actorId,r.health?.actorId,
      r.movement?.actorId,r.combat?.actorId].includes(id)||h.practice?.pupils?.some(p=>p.actorId===id))
   available-=r.elapsed;
 }
 return Math.max(0,Math.floor(available/21600));
}
const identity=(hash,s,id,kind,row,revision)=>hash([s.campaignId,id,kind,row.fact,revision,
 row.from??null,row.time??null,row.seconds??null,row.resourcePractice]);

// Called by the existing historical registration transaction only. No
// second action or new time owner. A correction documents an omission
// once and replaces the estimate, never any subsequent earned work.
export function recordPastPractice(s,id,kind,row,input,skills,active,hash){
 checkSkills(input,skills);
 const elapsed=kind==='npcDevelopment';
 if(!s.embodiedAscension||!s.lifecycles?.[id]||!factOwner(s,id,row.fact)||
    elapsed&&row.kind!=='authored'||!elapsed&&s.reincarnations?.[id])throw Error('resource practice needs a supported history');
 for(const system of Object.keys(input)){
  if(!active(s,id,system)||!elapsed&&kind!=='priorPractice'&&!row.systems.includes(system))
   throw Error('historical resource is inactive');
  if(!elapsed&&nativeHistory(s,id).some(h=>kinds.some(k=>k!=='npcDevelopment'&&h.result.world?.[k]?.[id]?.resourcePractice?.[system])))
   throw Error('resource history already established');
  if(kind==='priorPractice'&&openedInPlay(s,id,system))throw Error('resource first opened in play');
 }
 if(hours(input)>(elapsed?remaining(s,id,row):resourcePracticeBudget(s,id)))throw Error('resource practice exceeds available history');
 row.resourcePractice=structuredClone(input);
 row.resourcePracticeId=identity(hash,s,id,kind,row,kind==='genesis'?0:s.revision);
}
export function checkPastPractice(s,id,kind,row,revision,skills,hash){
 if(!object(row)||!own(row,'resourcePractice')||!own(row,'resourcePracticeId'))throw Error('incomplete resource biography');
 checkSkills(row.resourcePractice,skills);
 if(!factOwner(s,id,row.fact)||row.resourcePracticeId!==identity(hash,s,id,kind,row,revision)||
  (kind==='genesis'?id!=='a'||s.actors.a.controller!=='player'||row.fact!=='fact-player-native-attainment':
   s.actors[id]?.controller!=='world'||!s.actors[id].agency))throw Error('invalid resource biography');
}
export function validatePracticeAccount(s,h,skills,hash){
 const w=h.result.world;
 if(!w)return;
 for(const kind of kinds)if(w[kind])for(const [id,row] of Object.entries(w[kind])){
  if(!own(row,'resourcePractice')&&!own(row,'resourcePracticeId'))continue;
  if(h.result.elapsed!==0||h.encounterAction)throw Error('invalid resource history event');
  checkPastPractice(s,id,kind,row,h.result.revision,skills,hash);
 }
}

// New historical specialists have an actual course price. Allocate a small
// share of *unused* study hours after tuition, personal arts and any joint
// obligations. This draws no new random number and does not change a course.
const applicationPairs=Object.freeze({
 martial:['control','reinforcement'],arcane:['weaving','circulation'],soul:['pressure','cohesion'],
 runic:['inscription','harmonisation'],dimensional:['coordinates','alignment'],
 transmutation:['cellular','compatibility'],covenant:['synchronisation','resonance'],
 mysticism:['invocation','channeling']
});
export function earlierApplications(system,native,actor,unused){
 const p=actor?.agency?.personality;
 if(!p||!own(applicationPairs,system)||!Number.isFinite(unused)||unused<=0)return;
 const level=native.realm??native.circle??native.order??native.attainment??native.stage??native.grade??native.consecration;
 if(!Number.isInteger(level)||level<(system==='martial'?6:1))return;
 const n=Math.floor(unused*(5+p.diligence/20)/100);
 if(!n)return;
 // No implied pact or rite. Only personal exercises are modelled.
 let [first,second]=applicationPairs[system];
 if(system==='covenant'&&level<2)return {[system]:{resonance:n}};
 if(p.caution>p.ambition)[first,second]=[second,first];
 const minor=Math.floor(n/4);
 return {[system]:{[first]:n-minor,...(minor?{[second]:minor}:{})}};
}
