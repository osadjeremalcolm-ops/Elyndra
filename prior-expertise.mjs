// A GM may supply missing pre-campaign training for a known individual.
// Work, practice and advancement after introduction remain with live owners.
import {restrictedTitle} from './families.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {extendNpcBackground} from './character-history.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {applyReveal} from './world-registry.mjs';
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const owns=(o,k)=>!!o&&Object.hasOwn(o,k);
const fields={
 martial:['realm','learnedTechniques','meridians','gates','refined','vital'],
 arcane:['circle','learnedSpells','stability','milestones'],
 soul:['stage','su','essence','manifestationAnchors'],
 runic:['order','learnedPatterns','learnedGlyphs'],
 dimensional:['attainment','anchors','sru'],
 transmutation:['stage','organ','modifications','integrated','adaptationProof','refinement','gcu','metabolic'],
 covenant:['grade','spirit'],mysticism:['consecration','site','charge']
};
const names=Object.keys(fields);
export function expertiseRegistration(inputs){
 if(!only(inputs,['facts','checkProfiles','targets',...names.map(k=>k+'Enroll')]))throw Error('invalid prior expertise registration');
}
function careerGaps(a,career){
 if(!record(career)||!Object.keys(career).length)throw Error('missing profession');
 for(const [job,v] of Object.entries(career)){
  const old=a.career?.[job];
  if(!only(v,old?['skills','mastery']:['begin','cp','skills','mastery'])||!record(v.mastery)||!Object.keys(v.mastery).length||
   Object.keys(v.mastery).some(k=>owns(old?.mastery,k))||
   v.skills!==undefined&&(!Array.isArray(v.skills)||v.skills.some(k=>!owns(v.mastery,k))))throw Error('existing career or missing mastery');
 }
}
export function priorExpertise(s,plans,world,attain){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>50||s.embodiedAscension!==true)throw Error('invalid prior expertise');
 const registered=world.registered,completed=new Set(),records={},native={};
 for(const h of Object.values(s.history))for(const id of Object.keys(h.result.world?.priorExpertise??{}))completed.add(id);
 for(const k of names)for(const id of registered[k+'Enroll']??[])
  if(!owns(plans[id]?.native,k))throw Error('unmatched prior enrollment');
 for(const id of registered.checkProfiles??[])if(!owns(plans,id))throw Error('unmatched prior profile');
 for(const [id,p] of Object.entries(plans)){
  const a=s.actors[id],f=s.world.facts[p?.fact],life=s.lifecycles?.[id];
  if(!owns(s.actors,id)||a.controller!=='world'||!a.agency||a.possession||absentBody(a)||a.combatCoordinates||a.combatHold?.until>s.time||
    !a.living?.health?.hp||!life||life.death||s.reincarnations?.[id]||completed.has(id)||
    !only(p,['fact','native','manifestations','personalArts','career','foundation','fillAttributes','resourcePractice'])||
    !f||f.kind!=='fact'||f.discovery!=='narrative'||!s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))
   throw Error('invalid prior expertise actor');
  const fresh=registered.facts.includes(p.fact),added=registered.checkProfiles?.includes(id);
  if(p.fillAttributes!==undefined){
   const current=s.checkProfiles?.[id];
   if(!fresh||!current||added||!record(p.fillAttributes)||!Object.keys(p.fillAttributes).length||
      Object.keys(p.fillAttributes).some(k=>owns(current.attributes,k)))throw Error('established check attributes');
   current.attributes={...current.attributes,...p.fillAttributes};
  }
  const profile=added||!!p.fillAttributes;
  if(!fresh&&!a.knowledge.includes(p.fact))throw Error('unknown biography');
  if(!fresh&&(p.native||p.manifestations||p.personalArts)||!profile&&!p.native&&!p.career)throw Error('missing individual history');
  const row=records[id]={fact:p.fact};
  if(p.foundation!==undefined){
   // Keep authored attributes. A missing proficiency requires its own fresh biography.
   const x=p.foundation;
   const placeholder=a.career&&a.attribute===26&&a.proficiency===3;
   const missing=a.proficiency===0&&x?.attribute===a.attribute&&a.living.origin==='mortal'&&fresh;
   if(!profile||!placeholder&&!missing||!only(x,['attribute','proficiency'])||
    !Number.isInteger(x.attribute)||x.attribute<1||x.attribute>30||!Number.isInteger(x.proficiency)||x.proficiency<1||x.proficiency>6)
    throw Error('established base attributes');
   row.previous={attribute:a.attribute,proficiency:a.proficiency};
   row.foundation={...x};Object.assign(a,x);
  }
  if(fresh)applyReveal(s,{actorId:id,facts:[p.fact]});
  if(p.career!==undefined){
   careerGaps(a,p.career);
   if(!fresh&&Object.keys(p.career).some(k=>!owns(a.career,k)||p.career[k].skills?.length))
    throw Error('new work requires a personal history');
  }
  if(fresh||p.career){
   row.careers=extendNpcBackground(s,id,p.fact,p.career,true);
  }
  if(p.native!==undefined){
   const origin=otherworldOrigin(s,id);
   if(!only(p.native,names)||Object.keys(p.native).length!==1||
     names.some(k=>!owns(p.native,k)&&s[k==='soul'?'souls':k]?.[id])||restrictedTitle(s,id)||a.living.health.injuries.length||
     a.living.origin!=='mortal'&&!origin)throw Error('unavailable personal history');
   for(const [k,v] of Object.entries(p.native)){
    if(!registered[k+'Enroll']?.includes(id)||origin&&!origin.paths.includes(k)||!only(v,fields[k])||
     !Number.isInteger(v[fields[k][0]])||v[fields[k][0]]<1||k==='arcane'&&!Array.isArray(v.learnedSpells)||
     k==='runic'&&!Array.isArray(v.learnedPatterns)||k==='covenant'&&v.grade>1||k==='mysticism'&&v.consecration>4)
     throw Error('prior training needs a new eligible enrollment');
    if(k==='runic'&&v.learnedPatterns.some(key=>s.runicPatterns?.[key]?.personal&&s.runicPatterns[key].personal!==id)||
       k==='martial'&&v.learnedTechniques?.some(key=>s.martialTechniques?.[key]?.personalBlade))throw Error('private repertoire');
   }
   native[id]={fact:p.fact,native:p.native,...(owns(p,'resourcePractice')?{resourcePractice:p.resourcePractice}:{}),...(p.manifestations?{manifestations:p.manifestations}:{})};
  }else if(p.manifestations||p.personalArts||owns(p,'resourcePractice'))throw Error('prior art needs a new path');
 }
 if(Object.keys(native).length)for(const [id,v] of Object.entries(attain(native)))Object.assign(records[id],v);
 return records;
}
