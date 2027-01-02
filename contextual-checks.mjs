import {giftCheck} from './ancestral-gifts.mjs';
import {checkHistory} from './campaign-history.mjs';
import {prepareMethod,methodReceipt,methodHistory,verifyMethodStep,legacyLessonSources} from './authored-methods.mjs';
// Ordinary, finite GM-authored actions share the main action transaction.
// No player input supplies a score, die, opponent, evidence or consequence.
import {experience,progress,rehearse,earlierLesson,verifyPractice,advancement,trainingEvidence,contested,skillStage} from './skill-practice.mjs';
export {recordPractice} from './skill-practice.mjs';
import {newPhysicalSkills} from './weapon-training.mjs';
import {verifyFighting} from './close-combat.mjs';
import {deceased} from './lifecycle.mjs';
import {aptitudeGrade} from './martial-identity.mjs';
import {bodilyAttribute,conditioning,validEffort,ordinaryTask,routineTask,taskEffort} from './physical-health.mjs';

const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
const id=k=>typeof k==='string'&&/^[a-z][a-z0-9-]{0,79}$/.test(k)&&!own(Object.prototype,k);
const unique=(xs,p)=>Array.isArray(xs)&&xs.every(p)&&new Set(xs).size===xs.length;
const attributes=['strength','dexterity','constitution','intelligence','wisdom','willpower','perception','presence','luck'];
const skills={
 athletics:'strength',lifting:'strength',wrestling:'strength',
 footwork:'dexterity',balance:'dexterity',stealth:'dexterity',archery:'dexterity',riding:'dexterity',swordsmanship:'dexterity',
 endurance:'constitution',swimming:'constitution',
 tactics:'intelligence',investigation:'intelligence',recall:'intelligence',administration:'intelligence','magical-theory':'intelligence',
 insight:'wisdom',healing:'wisdom',survival:'wisdom',
 resistance:'willpower',concentration:'willpower',
 observation:'perception',tracking:'perception',perception:'perception',
 deception:'presence',negotiation:'presence',intimidation:'presence',persuasion:'presence',leadership:'presence',
 fortune:'luck'
};
// Read-only vocabulary for subject recall. A name grants no practice or bonus.
export const ordinarySkillNames=Object.freeze([...Object.keys(skills),...Object.keys(newPhysicalSkills)]);
const traits={
 'sharp-eyes':['observation','perception','tracking','archery'],
 'iron-will':['resistance','concentration'],
 'natural-leader':['leadership'],
 'exceptional-memory':['recall'], 'poor-memory':['recall'],
 'strong-constitution':['endurance','swimming'],frail:['endurance','swimming'],
 'poor-coordination':['footwork','balance','archery','riding','stealth'],
 reckless:['stealth','observation','concentration'],'short-temper':['negotiation','persuasion']
};
const disadvantages=['poor-memory','frail','poor-coordination','reckless','short-temper'];
const situations={prepared:1,advantageous:2,distracted:-1,adverse:-2};
export const checkVocabulary=Object.freeze({skills:ordinarySkillNames,attributes:Object.freeze([...attributes]),
 situations:Object.freeze({...situations})});
const movement=['footwork','balance','stealth','athletics','wrestling','riding','swimming','endurance'];
const coordination=['footwork','balance','stealth','archery','riding','swordsmanship'];
// Reading a situation is different from seeing it, testing it, or acting on it.
// A thought is free. It need not be correct, and it cannot verify itself.
const interpretation=new Set(['recall','investigation','insight','tactics','magical-theory']);
// Preserve explicitly authored attributes of earlier custom skills.
const attributeOf=x=>skills[x?.skill]??x?.attribute??newPhysicalSkills[x?.skill];
export function physicalTask(t){
 const x=t.context?.check,other=x?.opponent??x?.partner;
 return routineTask(t)||ordinaryTask(t)&&(taskEffort(x,attributeOf(x),t.physical)!=='none'||taskEffort(other,attributeOf(other))!=='none');
}

export function validateCheckProfiles(s){
 if(!own(s,'checkProfiles'))return;
 if(!record(s.checkProfiles))throw Error('invalid check profiles');
 const people=new Set();
 for(const [actor,p] of Object.entries(s.checkProfiles)){
  const a=s.actors[actor];
  if(!own(s.actors,actor)||!a.living||!only(p,['attributes','traits','specialties','person'])||!Object.keys(p).length||
   own(p,'attributes')&&(!only(p.attributes,attributes)||Object.values(p.attributes).some(n=>!Number.isSafeInteger(n)||n<1||n>30))||
   own(p,'specialties')&&(!unique(p.specialties,id)||p.specialties.length>4)||
   own(p,'traits')&&(!unique(p.traits,k=>typeof k==='string'&&own(traits,k))||
    [['poor-memory','exceptional-memory'],['frail','strong-constitution']].some(pair=>pair.every(k=>p.traits.includes(k)))))throw Error('invalid check profile');
  if(own(p,'person')){
   const e=s.world.entities[p.person];
   if(typeof p.person!=='string'||!own(s.world.entities,p.person)||e.kind!=='person'||e.name!==a.living.name||!a.agency||
    people.has(p.person)||e.links.some(l=>l.kind==='actor'&&l.id!==actor))throw Error('invalid check person');
   people.add(p.person);
  }
 }
}

// Older campaign observations can transfer only from the actor's own
// successful, rolled, timed discovery. A rumour or GM reveal cannot qualify.
export function personalLessons(s,actor,wanted){
 const known=new Set(s.actors[actor].knowledge),lessons=new Map(),legacy=new Map();
 for(const {result:r} of Object.values(s.history)){
  if(!r.success||!Number.isInteger(r.roll)||!r.elapsed||!r.discovery?.learned?.length)continue;
  for(const fact of r.discovery.learned){
   if(wanted!==undefined&&wanted!==fact||!known.has(fact))continue;
   const f=s.world.facts[fact];
   if(f?.kind!=='fact'||f.discovery!=='resolved')continue;
   if(r.check?.actorId===actor)lessons.set(fact,r.revision);
   else if(!r.check)legacy.set(fact,r.revision);
  }
 }
 // Old receipts had no actor ID. Resolve all ambiguous sources in one
 // pass, including shared discoveries, before suggesting an older lesson.
 if(legacy.size){
  const sources=legacyLessonSources(s,legacy,actor);
  for(const [fact,revision] of legacy)if(sources.has(fact)&&!lessons.has(fact))lessons.set(fact,revision);
 }
 return lessons;
}

// Transfer an actual attempt across fields. A prior miss can inspire
// another approach without revealing what would have worked. The cost and
// result belong to the new action. One source can help one attempt only.
function inspiredBy(s,actor,x,at=Infinity){
 if(typeof x.inspiration!=='string'||!own(s.history,x.inspiration)||own(x,'insight'))return false;
 const source=s.history[x.inspiration].result;
 return source.revision<at&&source.check?.actorId===actor&&source.check.skill!==x.skill&&
  !source.check.inspiration&&contested(source);
}
function validateSide(s,actor,x,opposing){
 if(!only(x,['skill','attribute','insight','situation','effort',...(opposing?['actorId']:['opponent','partner','inspiration'])])||!id(x.skill)||
  own(x,'effort')&&!validEffort(x.effort)||
  !own(s.actors,actor)||!s.actors[actor].living||
  (own(skills,x.skill)?own(x,'attribute')&&x.attribute!==skills[x.skill]:!attributes.includes(x.attribute)&&!(own(newPhysicalSkills,x.skill)&&!own(x,'attribute')))||
  own(x,'inspiration')&&!inspiredBy(s,actor,x)||
  own(x,'situation')&&(typeof x.situation!=='string'||!own(situations,x.situation))||
  own(x,'insight')&&(typeof x.insight!=='string'||!own(s.world.facts,x.insight)||s.world.facts[x.insight].discovery!=='resolved'||s.world.facts[x.insight].kind!=='fact'))throw Error('invalid check capability');
}

function validatePartner(s,actor,p){
 if(!only(p,['actorId','effort'])||!id(p.actorId)||p.actorId===actor||
    !s.actors[p.actorId]?.agency||s.actors[p.actorId].controller!=='world'||!validEffort(p.effort)||p.effort==='none')
  throw Error('invalid drill partner');
}

// A routine may use an existing tool, consume supplies or require access.
// It cannot resolve a hazard, earn a reward, reveal evidence or replace a native action.
export function validateRoutine(s,t){
 const c=t.context,p=t.physical;
 if(!routineTask(t)||!only(t,['location','progress','context','physical'])||
    !only(p,['effort','requires','natural','partner'])||
    !only(c,['actorId','description','seconds','cost','uses','requiresKnowledge','requiresCompletion','requirements','successFacts','culturalLesson','rehearsal'])||
    !s.actors[c.actorId]?.living||c.cost!==0||c.successFacts.length||t.progress+c.uses!==1)
  throw Error('invalid routine task');
 if(own(p,'partner'))validatePartner(s,c.actorId,p.partner);
}

// The GM may set familiar work under one already priced scene. A prior
// success supplies the skill, never the result of today's action. An
// observed demonstration can start practice, not confer a proficiency.
export function rehearsalBasis(s,t,at=Infinity){
 const c=t.context,p=c.rehearsal,actor=c.actorId;
 if(!only(p,['from','lesson'])||Object.keys(p).length!==1||!ordinaryTask(t)||
    !s.actors[actor]?.living||c.method||c.culturalLesson||!c.check&&!routineTask(t)||
    c.check?.opponent||c.check?.partner||t.physical?.partner||t.secret||
    t.physical?.onSuccess||t.physical?.onFailure)throw Error('invalid rehearsal');
 let side;
 if(own(p,'from')){
  const r=typeof p.from==='string'&&own(s.history,p.from)&&s.history[p.from].result;
  const x=r?.check;
  if(!x||x.actorId!==actor||r.revision>=at||!r.success||!r.elapsed||
     x.method?.kind==='fighting'||x.opposed||x.outcome!=='win')throw Error('unfamiliar practice');
  side=s.targets[x.targetId]?.context?.check;
  if(!side||side.skill!==x.skill)throw Error('invalid rehearsal source');
 }else{
  const f=typeof p.lesson==='string'&&own(s.world.facts,p.lesson)&&s.world.facts[p.lesson];
  if(!f||f.revision>=at||f.learning?.kind!=='example'||f.learning.actor!==actor||
     !c.requiresKnowledge.includes(p.lesson))throw Error('missing witnessed example');
  side={skill:f.learning.skill};
 }
 const bodily=bodilyAttribute(attributeOf(side));
 if(!attributeOf(side)||c.check?.skill===side.skill||
    bodily&&(!routineTask(t)||t.physical.effort==='none'))throw Error('incompatible rehearsal');
 return side.skill;
}
export function prepareRehearsal(s,t){
 const actor=t.context.actorId,skill=rehearsalBasis(s,t);
 const barrier=participant(s,actor,{skill,attribute:t.context.rehearsal.from?
  attributeOf(s.targets[s.history[t.context.rehearsal.from].result.check.targetId].context.check):undefined},t.location);
 return barrier.reason?{reason:barrier.reason}:{skill};
}

export function validateCheck(s,t){
 const c=t.context,x=c.check;
 if(!only(t,['location','context','progress','physical','secret'])||t.physical?.feat||
    !only(c,['actorId','description','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','requiresCompletion','requirements','dc','check','method','rehearsal'])||
    !own(c,'actorId')||t.progress>1||t.progress&&c.uses)throw Error('invalid check target');
 validateSide(s,c.actorId,x,false);
 if(own(x,'partner')){
  if(own(x,'opponent')||own(t,'secret'))throw Error('invalid drill partner');
  validatePartner(s,c.actorId,x.partner);
 }
 if(own(x,'opponent')){
  const o=x.opponent;
  if(own(c,'dc')||typeof o?.actorId!=='string'||o.actorId===c.actorId)throw Error('invalid check opposition');
  validateSide(s,o.actorId,o,true);
 }else if(!Number.isSafeInteger(c.dc)||c.dc<1)throw Error('invalid check difficulty');
}

// Experience is derived from completed receipts, so replay, inspection,
// rejected actions and written character profiles cannot grant practice.
// A struggle teaches something, but failures alone cannot establish skill.
export function ordinarySkillView(s,actor){
 const practicalSkills=experience(s,actor);
 return practicalSkills.length?{practicalSkills}:{};
}

// Only preview/check the actor's own contribution. Resistance is private.
export function checkPreview(check,modifier){
 const {actor,opponent}=check;
 return {skill:actor.skill,attribute:actor.attribute,modifier,opposed:!!opponent};
}

export function resistanceView(h,actor){
 const r=h.result,x=h.resistance;
 if(!x||x.actorId!==actor)return null;
 const outcome={win:'loss',loss:'win',tie:'tie'}[r.check.outcome];
 return {revision:r.revision,skill:x.skill,attribute:x.attribute,parts:{...x.parts},modifier:x.modifier,
  roll:x.roll,total:x.total,opposed:true,outcome,band:r.check.band,...(x.staminaDelta?{staminaDelta:x.staminaDelta}:{}),...(x.learning?{learning:{...x.learning}}:{})};
}

function participant(s,actor,x,location,seconds=0){
 const a=s.actors[actor],h=a.living.health,p=s.checkProfiles?.[actor],skill=x.skill;
 if(a.location!==location||deceased(s,actor)||!h.hp)return {reason:'check-unavailable'};
 const attribute=attributeOf(x);
 const moving=movement.includes(skill),bodily=bodilyAttribute(attribute);
 if(bodily&&h.stamina===0||h.injuries.some(i=>i.blocks?.some(k=>k===skill||moving&&k==='movement'||(['archery','swordsmanship','lifting','wrestling'].includes(skill)||own(newPhysicalSkills,skill))&&k==='grip')))return {reason:'physical-capability'};
 if(x.insight&&!personalLessons(s,actor,x.insight).has(x.insight))return {reason:'check-insight'};
 const score=p?.attributes?.[attribute]??a.attribute;
 const {specialty,mastery,practice}=trainingEvidence(s,actor,skill);
 const parts={attribute:Math.floor((score-10)/2)};
 // An existing occupational degree and a background specialty express
 // the same training. Keep the stronger source only.
 if(mastery||specialty)parts[mastery>=specialty?'mastery':'specialty']=Math.max(mastery,specialty);
 if(practice)parts.practice=practice;
 if(x.insight)parts.insight=1;
 if(x.inspiration){
  if(!inspiredBy(s,actor,x)||checkHistory(s).some(h=>h.result.check?.inspiration===x.inspiration))
   return {reason:'inspiration-spent'};
  parts.inspiration=1;
 }
 const gift=giftCheck(s,actor,skill,attribute,seconds);
 if(gift&&!x.insight&&!x.inspiration)parts.ancestry=gift;
 const activeTraits=(p?.traits??[]).filter(k=>traits[k].includes(skill));
 for(const k of activeTraits)parts[k]=disadvantages.includes(k)?-1:1;
 const martial=s.martial?.[actor],law=s.martialLaws?.[martial?.law];
 if(martial?.assessed&&law?.aptitudes&&coordination.includes(skill)){
  const grade=aptitudeGrade(s,actor,{kind:'study-technique'});
  const value={F:-2,E:-1,D:0,C:0,B:1,A:2,S:3,SS:4}[grade];
  if(value)parts.coordination=value;
 }
 const trained=bodily&&conditioning(s,actor);
 if(trained)parts.conditioning=trained;
 if(bodily&&h.stamina<=h.maxStamina/4)parts.fatigue=-2;
 if(bodily&&h.hp<=h.maxHp/2)parts.wounded=-1;
 if(x.situation)parts[x.situation]=situations[x.situation];
 const modifier=Object.values(parts).reduce((n,m)=>n+m,0);
 if(!Number.isSafeInteger(modifier+20))return {reason:'overflow'};
 return {actorId:actor,skill,attribute,score,parts,modifier,...(x.insight?{insight:x.insight}:{}),...(x.inspiration?{inspiration:x.inspiration}:{})};
}

// Fair copies use the writer's actual aptitude, prior personal practice
// and any trained writing skill. Copying is not itself a second skill roll.
export function writingCapability(s,actor){
 return participant(s,actor,{skill:'writing',attribute:'intelligence'},s.actors[actor].location);
}

// Campaign Bible §26. These are GM references, never a list of legal DCs.
// Keep them out of action inputs, player previews and saved receipts.
export const difficultyGuide=Object.freeze({
 anchors:Object.freeze({
  Trivial:5,Easy:8,Routine:10,Moderate:12,Difficult:15,'Very Difficult':18,
  Extreme:22,Legendary:26,'Near Impossible':'30+'
 }),
 scope:'Use a fixed DC for meaningful uncertainty about an obstacle. Omit DC for direct opposition. Keep specialised rules.',
 choose:'Rate the task before considering the actor. Compare similar recent tasks. Keep the same DC for unchanged conditions.',
 adjust:'Use the closest anchor and identify what makes this task easier or harder. Intermediate DCs and values above 30 are valid when justified.',
 countOnce:'Check contribution.parts. Keep each circumstance on one side only. A benefit used for insight or preparation cannot also lower the DC.'
});

export const effortGuide='For everyday tasks use seconds and physical.effort without check or dc. Use none for watching, light for walking, moderate for sustained movement or heavy for strenuous work. Count shared time once. Use physical.partner for a willing NPC. For genuine uncertainty use check.effort and check.opponent for direct opposition.';
const newest=(a,b)=>b.revision-a.revision;

// The brief can select a particular move, or look up recent skill IDs
// (including custom skills) without learning an opponent's private details.
export function recentChecks(s,actor,limit,skill,method){
 const recent=[];
 for(const [requestId,h] of Object.entries(s.history)){
  const r=h.result,x=r.check;
  if(!x||method&&(x.actorId!==actor||x.method?.fact!==method.fact||method.move&&x.method.move!==method.move))continue;
  const acting=x.actorId===actor;
  const ownSide=acting?x:resistanceView(h,actor);
  if(!ownSide||skill!==undefined&&ownSide.skill!==skill)continue;
  const staminaDelta=acting?r.staminaDelta:ownSide.staminaDelta;
  recent.push({requestId,revision:r.revision,role:acting?'acting':'resisting',
   ...(skill===undefined?{skill:ownSide.skill,attribute:ownSide.attribute}:{}),
   ...(staminaDelta?{staminaDelta}:{}),
   roll:acting?r.roll:ownSide.roll,total:acting?r.total:ownSide.total,
   ...(x.opposed?{opposed:true}:{dc:r.dc,description:s.targets[x.targetId].context.description}),
   parts:ownSide.parts,modifier:ownSide.modifier,
   outcome:ownSide.outcome,band:ownSide.band,...(ownSide.learning?{learning:ownSide.learning}:{})});
 }
 return recent.sort(newest).slice(0,limit);
}

// Private, actor-scoped context for adjudicating a freeform action.
// A search narrows eligible lessons. It never selects or grants a bonus.
export function skillContext(s,actor,selection,method){
 if(!only(selection,['skill','attribute','query','limit','insight','situation','effort'])||
    own(selection,'query')&&(typeof selection.query!=='string'||selection.query.length>120)||
    own(selection,'limit')&&(!Number.isInteger(selection.limit)||selection.limit<1||selection.limit>20))
  throw Error('invalid skill context');
 const {limit=5,query='',...side}=selection;
 validateSide(s,actor,side,false);
 const contribution=participant(s,actor,side,s.actors[actor].location);
 const term=query.trim().toLowerCase();
 const lessons=[...personalLessons(s,actor)].map(([id,revision])=>({id,revision,text:s.world.facts[id].text}))
  .filter(f=>!term||f.id.toLowerCase().includes(term)||f.text.toLowerCase().includes(term)).sort(newest);
 const effort={level:taskEffort(side,attributeOf(side)),
  guide:effortGuide};
 const practice=experience(s,actor).find(e=>e.skill===side.skill)??null,tier=practice?.tier??practice?.bonus??0;
 return {skill:side.skill,...(interpretation.has(side.skill)?{defaultResolution:'interpretation-only'}:{}),
  difficulty:difficultyGuide,effort,contribution,practice,practiceStage:skillStage(tier),nextStage:skillStage(tier+1)??null,
  recent:recentChecks(s,actor,limit,side.skill,method),lessons:lessons.slice(0,limit),matchingLessons:lessons.length};
}

export function prepareCheck(s,t){
 const c=t.context,x=c.check;
 const actor=participant(s,c.actorId,x,t.location,c.seconds);
 if(actor.reason)return actor;
 if(actor.score<(c.minimumAttribute??0))return {reason:'capability'};
 const method=c.method?prepareMethod(s,t):null;
 if(method?.reason)return method;
 if(method?.foundation?.modifier){
  actor.parts.foundation=method.foundation.modifier;
  actor.modifier+=method.foundation.modifier;
  if(!Number.isSafeInteger(actor.modifier+20))return {reason:'overflow'};
 }
 if(!x.opponent)return {actor,...(method?{method}:{})};
 const opponent=participant(s,x.opponent.actorId,x.opponent,t.location,c.seconds);
 if(opponent.reason)return {reason:'opponent-unavailable'};
 return {actor,opponent,...(method?{method}:{})};
}

// Draw from the same campaign generator. Consecutive low bits of the
// generator alternate parity, so use equal-width buckets for contests.
export function drawIndex(s,count,buckets=true){
 if(!Number.isSafeInteger(count)||count<1||count>4294967296)throw Error('invalid draw size');
 const width=Math.floor(4294967296/count);
 let x;
 do{x=s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;}while(x>=width*count);
 return buckets?Math.floor(x/width):x%count;
}
export function drawD20(s,contest=false){return drawIndex(s,20,contest)+1;}

export function checkReceipt(plan,q,modifier,roll,total,dc,resistance,success){
 const {actor,opponent}=plan,parts={...actor.parts};
 if(modifier!==actor.modifier)parts.support=modifier-actor.modifier;
 const margin=roll===null?null:total-(opponent?resistance.total:dc);
 const n=Math.abs(margin);
 const outcome=success?'win':opponent&&margin===0?'tie':'loss';
 const band=margin===null?'certain':n===0?(opponent?'tie':'exact'):n<=2?'narrow':n<=5?'clear':n<=9?'strong':'overwhelming';
 return {...actor,parts,modifier,targetId:q.targetId,opposed:!!opponent,outcome,band,...(plan.method?{method:methodReceipt(plan.method,outcome)}:{})};
}

// Require classification for new ordinary uncertain tasks on live paths.
// Existing targets, genesis, notices and specialised laws retain their rules.
export function needsSkill(t){
 const c=t?.context;
 return c?.actorId&&c.dc>1&&!own(c,'check')&&!c.research&&!t.physical?.feat&&
  only(t,['location','context','progress','physical','secret']);
}

// Live authoring only. Check the registered draft so new actors, evidence and
// dependent actions in one registration work exactly like existing records.
// Never reinterpret a historical target, charge for a hunch or decide it is
// true. An ordinary account of a guess belongs to its speaker.
export function interpretationOnly(s,ids){
 if(!ids.length)return false;
 const dependent=new Set(ids.map(id=>s.targets[id]?.context?.requiresCompletion).filter(Boolean));
 for(const id of ids){
  const t=s.targets[id],c=t?.context,x=c?.check;
  if(!interpretation.has(x?.skill)||x.opponent||x.partner||c.method||c.dc<=1||
     c.cost||dependent.has(id)||Object.keys(c.requirements?.supplies??{}).length||
     taskEffort(x,attributeOf(x),t.physical)!=='none')continue;
  // A fact already required to start the task is not a possible discovery.
  if(!c.successFacts.length)return true;
  const known=new Set([...s.actors[c.actorId].knowledge,...c.requiresKnowledge]);
  // A second identifier for the same statement about the same subject
  // contributes nothing. Rumour and belief can still merit verification.
  const newEvidence=c.successFacts.some(k=>{
   const f=s.world.facts[k];
   if(known.has(k)||f.kind!=='fact'||f.discovery!=='resolved')return false;
   for(const id of known){
    const prior=s.world.facts[id];
    if(prior?.kind==='fact'&&prior.entityId===f.entityId&&prior.text===f.text)return false;
   }
   return true;
  });
  if(!newEvidence)return true;
 }
 return false;
}

function consistentSide(x,actor,def){
 return x?.actorId===actor&&x.skill===def.skill&&x.attribute===attributeOf(def)&&
  x.insight===def.insight&&x.inspiration===def.inspiration&&Number.isSafeInteger(x.score)&&x.score>=0&&
  record(x.parts)&&x.parts.attribute===Math.floor((x.score-10)/2)&&
  Object.values(x.parts).every(Number.isSafeInteger)&&Number.isSafeInteger(x.modifier+20)&&
  Object.values(x.parts).reduce((n,m)=>n+m,0)===x.modifier;
}
const die=(roll,total,m)=>Number.isInteger(roll)&&roll>=1&&roll<=20&&roll+m===total;
// A save upgrade can classify a real pre-skill attempt. Recognition takes
// effect AFTER the named revision, never while checking an older award.
function verifyEarlierLesson(s,h,hash){
 const p=h.priorPractice,r=h.result,t=s.targets[p?.targetId],c=t?.context;
 if(!only(p,['targetId','skill','at','personalDc'])||typeof p.targetId!=='string'||!own(s.targets,p.targetId)||!id(p.skill)||!own(skills,p.skill)||
    !Number.isSafeInteger(p.at)||p.at<r.revision||p.at>s.revision||!r.revision||
    !c?.actorId||!ordinaryTask(t)||own(c,'check')||own(r,'check')||own(h,'resistance')||own(h,'partner')||
    !Number.isSafeInteger(r.elapsed)||r.elapsed<=0||r.elapsed!==c.seconds||r.dc!==c.dc||!(r.dc>1)||
    !Number.isSafeInteger(r.total)||!die(r.roll,r.total,r.total-r.roll)||r.success!==(r.total>=r.dc)||
    (own(p,'personalDc')&&(!Number.isSafeInteger(p.personalDc)||p.personalDc<2||p.personalDc>=r.dc||
     !c.description?.match(/[0-9]+/g)?.includes(String(p.personalDc))))||
    (r.npcAction&&(r.npcAction.targetId!==p.targetId||r.npcAction.intent!=='attempt'))||
    h.fingerprint!==hash([r.npcAction?s.world.gm:s.actors[c.actorId].controller,s.campaignId,r.revision-1,c.actorId,'attempt',p.targetId,s.rulesVersion,null]))
  throw Error('invalid prior practice');
}
const recognised=h=>h.priorPractice?.at??h.result.revision;
export function validateCheckHistory(s,used,hash){
 const spent=new Set(),records=new Map(),methods=methodHistory();
 const revisions=new Set(),inspired=new Set();
 for(const h of checkHistory(s).toSorted((a,b)=>recognised(a)-recognised(b)||Number(!!a.priorPractice)-Number(!!b.priorPractice))){
  const r=h.result,x=r.check,y=h.resistance;
  if(revisions.has(r.revision))throw Error('duplicate skill receipt');
  revisions.add(r.revision);
  if(own(r,'rehearsal')){
   const p=r.rehearsal,t=typeof p?.targetId==='string'&&own(s.targets,p.targetId)&&s.targets[p.targetId],c=t?.context;
   if(!only(p,['actorId','targetId','skill','gained','seconds','practice'])||!c?.rehearsal||
      h.priorPractice||h.resistance||h.partner||r.combat||c.actorId!==p.actorId||c.uses||
      p.seconds!==c.seconds||r.elapsed!==p.seconds||t.progress!==Number(r.success)||
      !Number.isSafeInteger(p.gained)||p.skill!==rehearsalBasis(s,t,r.revision)||
      c.rehearsal.lesson&&!s.actors[p.actorId].knowledge.includes(c.rehearsal.lesson)||
      spent.has(p.targetId))throw Error('invalid rehearsal receipt');
   const a=p.actorId,key=a+':'+p.skill;
   const direct=[s.actors[a].controller,...(s.actors[a].agency?[s.world.gm]:[])].some(principal=>
    h.fingerprint===hash([principal,s.campaignId,r.revision-1,a,'attempt',p.targetId,s.rulesVersion,null]));
   const scheduled=r.npcAction?.intent==='attempt'&&r.npcAction.targetId===p.targetId&&s.actors[a].agency&&
    h.fingerprint===hash(['world',s.campaignId,r.revision-1,a,'npc-turn',a,s.rulesVersion,null]);
   if(!direct&&!scheduled)throw Error('unbound rehearsal');
   const {gained,next}=rehearse(records.get(key),p.seconds);
   if(gained!==p.gained||next.practice!==p.practice)throw Error('invalid rehearsal credit');
   records.set(key,next);
   if(c.check){
    if(x?.targetId!==p.targetId)throw Error('invalid rehearsal pairing');
   }else{
    if(own(r,'check')||r.roll!==null||r.total!==null||r.dc!==null||r.success!==true||
       r.resolution!=='certain')throw Error('invalid familiar work');
    spent.add(p.targetId);
    continue;
   }
  }
  if(own(r.combat,'fighting')){
   const side=verifyFighting(s,h);
   verifyPractice(records,side,contested(r),r.success);
   continue;
  }
  if(own(h,'priorPractice')){
   verifyEarlierLesson(s,h,hash);
   const {actorId,skill,won}=earlierLesson(s,h),key=actorId+':'+skill;
   const old=records.get(key)??progress({successes:0,setbacks:0});
   records.set(key,advancement(old,won).next);
   continue;
  }
  const t=s.targets[x?.targetId],c=t?.context,d=c?.check;
  if(!d||!!c.rehearsal!==!!r.rehearsal||typeof r.success!=='boolean'||c.uses||spent.has(x.targetId)||!consistentSide(x,c.actorId,d)||x.opposed!==!!d.opponent||
   own(h,'resistance')!==x.opposed||r.dc!==(c.dc??null)||r.elapsed!==c.seconds||t.progress!==Number(r.success)||
   (r.roll===null?r.total!==null||!r.success||r.resolution!=='certain':!die(r.roll,r.total,x.modifier)))throw Error('invalid skill receipt');
  if(d.inspiration){
   if(!inspiredBy(s,c.actorId,d,r.revision)||inspired.has(d.inspiration)||x.parts.inspiration!==1||
      own(x.parts,'ancestry')||own(x.parts,'insight'))throw Error('invalid inspiration');
   inspired.add(d.inspiration);
  }else if(own(x.parts,'inspiration'))throw Error('invalid inspiration');
  spent.add(x.targetId);
  if(x.opposed&&(!consistentSide(y,d.opponent.actorId,d.opponent)||
   (r.roll===null?y.roll!==null||y.total!==null:!die(y.roll,y.total,y.modifier))))throw Error('invalid resistance receipt');
  if(own(h,'partner')&&(!d.partner||h.partner?.actorId!==d.partner.actorId)||
     [h.partner,y].some(side=>side&&own(side,'staminaDelta')&&(!Number.isSafeInteger(side.staminaDelta)||side.staminaDelta>=0)))throw Error('invalid effort receipt');
  const certain=x.opposed?x.modifier+1>y.modifier+20:x.modifier+1>=r.dc;
  const success=certain||(x.opposed?r.total>y.total:r.total>=r.dc);
  const expected=checkReceipt({actor:x,opponent:y},x,x.modifier,r.roll,r.total,r.dc,y,success);
  if(certain!==(r.roll===null)||success!==r.success||x.outcome!==expected.outcome||x.band!==expected.band)throw Error('invalid skill outcome');
  verifyMethodStep(s,t,x,methods);
  verifyPractice(records,x,r.roll!==null,success);
  if(y)verifyPractice(records,y,r.roll!==null,x.outcome==='loss');
 }
 if(spent.size!==used)throw Error('missing skill receipt');
}
