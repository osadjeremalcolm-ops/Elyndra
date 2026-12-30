// Requirements read the existing journals. They never award practice, native
// access, consent or a second roll. A declared floor is separate from a DC.
import {skillStage,skillTier,trainingEvidence,maxSkillTier,practiceBonusCap,ordinaryTier} from './skill-practice.mjs';
import {resourceProfile,resourceSkills,validFocus} from './resource-mastery.mjs';
import {nativeFoundations} from './native-foundations.mjs';
import {energyState,usableStability} from './energy-behaviour.mjs';

const roles=['mandatory','recommended','supporting'];
const qualityLimits={purity:100,density:240,potency:120,throughput:120,stability:100,recovery:120,affinity:100};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const filled=x=>object(x)&&Object.keys(x).length>0;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!Object.hasOwn(Object.prototype,x)&&x!=='prototype';

export function validRequirements(r,system){
 if(!filled(r)||system!==undefined&&(!id(system)||!Object.hasOwn(resourceSkills,system)))return false;
 const seen=new Set();
 for(const [role,groups] of Object.entries(r)){
  if(!roles.includes(role)||!filled(groups))return false;
  for(const [kind,needs] of Object.entries(groups)){
   if(!['skills','resources','quality'].includes(kind)||!filled(needs)||kind!=='skills'&&!system)return false;
   for(const [key,value] of Object.entries(needs)){
    const min=kind==='quality'?value:skillTier(value);
    const k=kind+':'+key;
    if(!id(key)||kind==='skills'&&!/^[a-z][a-z0-9-]{0,79}$/.test(key)||seen.has(k)||!Number.isSafeInteger(min)||min<1||
      (kind==='quality'?!Object.hasOwn(qualityLimits,key)||min>qualityLimits[key]:min>maxSkillTier)||
      kind==='resources'&&!Object.hasOwn(resourceSkills[system],key))return false;
    seen.add(k);
   }
  }
 }
 return true;
}

// The name and number of the same skill stage must describe one design.
// Operate on validated definitions and preserve original manuscript text.
export function numericRequirements(r){
 if(!r)return r;
 const out=structuredClone(r);
 for(const groups of Object.values(out))for(const kind of ['skills','resources']){
  for(const key of Object.keys(groups[kind]??{}))groups[kind][key]=skillTier(groups[kind][key]);
 }
 return out;
}

export function evaluateRequirements(s,actorId,requirements,system,primary,phase='use'){
 const rows=[],missing=[];
 let profile,looked=false,adjustment=0;
 for(const role of roles)for(const [kind,needs] of Object.entries(requirements[role]??{})){
  if(kind!=='skills'&&!looked){profile=resourceProfile(s,actorId,system);looked=true;}
  for(const [key,value] of Object.entries(needs)){
   const minimum=kind==='quality'?value:skillTier(value);
   let current;
   if(kind==='skills'){
    const e=trainingEvidence(s,actorId,key);
    current=Math.max(ordinaryTier(e.count),Math.min(practiceBonusCap,Math.max(e.specialty,e.mastery)));
   }else if(profile&&kind==='quality'&&key==='stability'&&phase!=='learn'){
    current=usableStability(profile.quality,energyState(s,actorId,system,profile).load);
   }else current=kind==='quality'?profile?.quality[key]:profile?.skills[key]?.bonus;
   const met=current!==undefined&&current>=minimum;
   const row={kind,key,current:current??0,minimum,met,role};
   if(kind!=='quality'){
    row.minimumStage=skillStage(minimum);
    if(current!==undefined)row.currentStage=skillStage(current);
   }
   rows.push(row);
   if(role==='mandatory'){if(!met)missing.push(row);continue;}
   if(current===undefined)continue;
   if(role==='recommended'&&!met)adjustment--;
   // Normal structural integrity protects a difficult use from disruption.
   // It does not make an unpractised technique easier by itself.
   else if(!(kind==='skills'&&key===primary)&&(role==='supporting'?met:
     !(kind==='quality'&&key==='stability')&&current>=minimum+(kind==='quality'?5:1)))adjustment++;
  }
 }
 return {ready:!missing.length,modifier:Math.max(-3,Math.min(2,adjustment)),missing,rows};
}

export function focusRequest(q){
 return typeof q.intent==='string'&&q.intent.startsWith('cultivate-')&&Object.hasOwn(resourceSkills,q.intent.slice(10))&&
  object(q.inputs)&&id(q.inputs.resourceFocus)&&(Object.keys(q.inputs).length===1||
   Object.keys(q.inputs).length===2&&Number.isSafeInteger(q.inputs.sustainedSessions)&&q.inputs.sustainedSessions>=2);
}
export function resourceView(s,actorId){
 const profiles=Object.keys(resourceSkills).map(key=>resourceProfile(s,actorId,key)).filter(Boolean);
 for(const x of profiles){
  const flow=energyState(s,actorId,x.system,x);
  x.energy={...flow,stability:usableStability(x.quality,flow.load)};
 }
 return profiles.length?{resourceMastery:profiles}:{};
}

// Bind to the underlying subject, not the instructor, the local target or
// the author of a copy. Different stages can have different floors.
function binding(s,targetId){
 if(!id(targetId))return;
 const t=s.targets[targetId];
 if(!t||Object.hasOwn(t,'secret'))return;
 const p=nativeFoundations(s,t.context?.actorId,t);
 if(p?.subject)return p.system+':'+p.subject;
}
function validateDefinition(s,key,d){
 if(!object(d)||Object.keys(d).sort().join(',')!=='phases,targetId'||!filled(d.phases)||
   key!==binding(s,d.targetId)||Object.entries(d.phases).some(([phase,r])=>
   !['learn','prove','use'].includes(phase)||!validRequirements(r,key.split(':')[0])))throw Error('invalid technique requirements');
}
export function validateTechniqueRequirements(s){
 if(!Object.hasOwn(s,'techniqueRequirements'))return;
 if(!filled(s.techniqueRequirements))throw Error('invalid technique requirements');
 for(const [key,d] of Object.entries(s.techniqueRequirements))validateDefinition(s,key,d);
}
export function registerTechniqueRequirements(s,definitions){
 if(!filled(definitions))throw Error('missing technique requirements');
 const next={...s.techniqueRequirements},targets=[];
 for(const [targetId,phases] of Object.entries(definitions)){
  const key=binding(s,targetId),d={targetId,phases:structuredClone(phases)};
  if(!key||Object.hasOwn(next,key))throw Error('unknown or duplicate technique');
  validateDefinition(s,key,d);
  next[key]=d;targets.push(targetId);
 }
 s.techniqueRequirements=next;
 return {registered:{targets:[]},techniqueRequirements:targets};
}
export function prepareFoundations(s,q,t){
 let resourceFocus;
 if(focusRequest(q)){
  const system=q.intent.slice(10),skill=q.inputs.resourceFocus;
  resourceFocus={system,skill};
  if(!validFocus({...t,resourceFocus})||!resourceProfile(s,q.actorId,system))return {reason:'resource-focus'};
 }
 const p=nativeFoundations(s,q.actorId,t,q);
 if(!p)return {resourceFocus};
 const {system,subject,phase,complexity}=p;
 const requirements=(subject&&s.techniqueRequirements?.[system+':'+subject]?.phases[phase])??p.requirements;
 const foundation={system,phase,complexity,...evaluateRequirements(s,q.actorId,requirements,system,t.context?.check?.skill,phase)};
 return foundation.ready?{foundation,resourceFocus}:{reason:'technique-foundation',foundation};
}
