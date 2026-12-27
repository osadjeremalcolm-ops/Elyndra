// Private GM view of a particular beast, with optional field exercises.
// Use the existing anatomy, combat, observation and learning owners. These
// previews neither choose an enemy nor qualify an animal for an ascent.
import {createHash} from 'node:crypto';
import {biologicalBeast,evolutionView} from './biological-evolution.mjs';
import {beastDevelopment} from './beast-advancement.mjs';
import {isPersonified} from './species.mjs';
import {beastified} from './ancestral-gifts.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {preparePhysicalExertion,prepareTaskEffort} from './physical-health.mjs';
import {prepareCheck} from './contextual-checks.mjs';
import {companionResponses,alliedContact} from './combat-team.mjs';
import {privateDirection} from './personal-pursuits.mjs';

const blocked=(a,part)=>a.living.health.injuries.some(i=>i.blocks?.includes(part));
const owner=(s,id)=>biologicalBeast(s,id)&&s.actors[id].controller==='world'&&s.actors[id].agency&&
 s.actors[id].living.health.hp>0&&!s.lifecycles?.[id]?.death&&!s.actors[id].possession&&!s.reincarnations?.[id];
const exerciseKey=(id,step)=>'wild-practice-'+step+'-'+(id.length<=54?id:createHash('sha256').update(id).digest('hex').slice(0,36));

// The GM supplies the individual purpose, concrete action and attainable
// insight. Only actual discovery by this beast permits the second attempt.
// An exercise rehearses the motion. It cannot activate a power for free.
export function beastExercises(s,id,source,steps){
 const a=s.actors[id],f=s.world.facts[source];
 if(!owner(s,id)||!a.knowledge.includes(source)||f?.kind!=='fact'||f.discovery!=='narrative'||
    !s.world.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===id)||!Array.isArray(steps)||steps.length!==2)
  throw Error('missing beast history or exercise');
 const facts={},targets={};
 for(const [i,{part,skill,dc,seconds,effort,action,finding}] of steps.entries()){
  const key=exerciseKey(id,i),fact='fact-'+key,insight='fact-'+exerciseKey(id,0);
  if(Object.hasOwn(s.targets,key)||Object.hasOwn(s.world.facts,fact)||!a.wildlife.anatomy.includes(part)||
     !['light','moderate','heavy'].includes(effort)||![action,finding].every(x=>typeof x==='string'&&x.trim()))
   throw Error('invalid beast exercise');
  facts[fact]={entityId:f.entityId,kind:'fact',discovery:'resolved',text:finding};
  targets[key]={location:a.location,progress:0,physical:{requires:[part]},
   context:{actorId:id,description:action,check:{skill,effort,...(i?{insight}:{})},dc,seconds,cost:0,uses:1,
    requiresKnowledge:i?[source,insight]:[source],successFacts:[fact]}};
 }
 return {facts,targets};
}

export function beastExercise(s,id){
 if(!owner(s,id))return;
 const a=s.actors[id];
 for(const i of [0,1]){
  const targetId=exerciseKey(id,i),t=s.targets[targetId],c=t?.context,part=t?.physical?.requires?.[0];
  if(!c?.uses||c.actorId!==id||!c.check||t.location!==a.location||!a.wildlife.anatomy.includes(part)||
     blocked(a,part)||c.requiresKnowledge.some(k=>!a.knowledge.includes(k)))continue;
  const check=prepareCheck(s,t);
  if(check.reason)continue;
  const effort=prepareTaskEffort(s,id,t,c,check);
  if(!effort.reason)return {intent:'attempt',targetId,action:c.description,part,skill:c.check.skill,seconds:c.seconds,
    ...(effort.cost?{stamina:effort.cost}:{}),...(i?{lesson:c.check.insight}:{})};
 }
}

function strike(s,id,p,territory){
 const a=s.actors[id],seconds=territory?.context.seconds??p.seconds??5;
 const force=embodiedCapability(s,id,'beast',seconds).force;
 const price=preparePhysicalExertion(a,{combat:{kind:'strike',damageKind:p.channel}},{bodilyForce:force},p);
 const base={name:p.name,part:p.part,channel:p.channel,seconds,recovery:p.recovery,
  ...(p.key?{method:p.key}:{}),...(p.reach?{reach:p.reach}:{}),...(p.practice?{practice:p.practice}:{}),
  ...(territory?{territory:territory.location}:{})};
 if(price.reason)return {...base,blocked:price.reason};
 const required=price.cost?{stamina:price.cost}:{mana:price.mana};
 const readiness=s.evolvedAbilities?.[id],last=s.history?.[readiness?.receipt]?.result?.npcAction?.targetId;
 const readyAt=Math.max(p.readyAt,a.combatRecovery?.until??0,
  territory&&s.targets[last]?.combat?.requires?.includes(p.part)?readiness.readyAt:0);
 const cause=!a.wildlife.anatomy.includes(p.part)||blocked(a,p.part)?'injury':
  territory&&a.location!==territory.location?'away-from-territory':
  p.key&&isPersonified(a)&&!beastified(s,id,seconds)?'biological-capability':
  price.mana>a.mana?'mana':undefined;
 return {...base,...required,...(cause?{blocked:cause}:{}),...(readyAt>s.time?{readyAt}:{})};
}

// Check the whole opening against the same budget and remaining lifetime.
// A funded pairing still needs a real opponent, position and permission.
// The original territory action may have its own victim and recovery.
function opening(s,id,p,current,moves,live){
 const active=p.active,a=s.actors[id],mana=active?0:p.cost,from=active?s.time:s.time+p.seconds,
  until=active?p.until:from+p.duration;
 const cause=!active&&current?'beast-manifestation-active':!active&&!p.targetId?'away-from-site':blocked(a,p.part)?'injury':
  p.band&&isPersonified(a)&&!beastified(s,id,active?0:p.seconds)?'biological-capability':
  a.mana<mana?'mana':!active&&Math.max(p.readyAt,a.combatRecovery?.until??0)>s.time?'recovery':undefined;
 const next=active?s.time:from+p.recovery;
 const match=!cause&&moves.find(m=>!m.blocked&&m.channel===p.channel&&
  mana+(m.mana??0)<=a.mana&&Math.max(next,m.readyAt??0)+m.seconds<=until);
 return {key:p.key,name:p.name,part:p.part,channel:p.channel,
  ...(p.targetId?{targetId:p.targetId,intent:p.intent}:{}),
  ...(live?{available:!active&&!cause&&live.some(x=>x.targetId===p.targetId&&x.intent===p.intent)}:{}),
  ...(active?{active:true,until}:{mana,seconds:p.seconds,duration:p.duration,
   requires:'witnessed local attack'}),...(cause?{blocked:cause}:{}),
  ...(match?{followThrough:{...match,earliestContact:Math.max(next,match.readyAt??0)+match.seconds}}:{})};
}

// An opening is a conditional budget. Only the current action planner can
// say whether this particular release is available in this encounter.
function manifestationBrief(s,id,p,moves,live){
 const group=p.manifestationGroup;
 if(!group)return;
 const forms=group.forms.map(x=>opening(s,id,x,p.manifestation,moves,live));
 const selected=forms.find(x=>x.active)??forms.find(x=>x.available&&x.followThrough)??forms.find(x=>x.available)??
  forms.find(x=>x.followThrough)??forms.find(x=>!x.blocked)??forms[0];
 return {...selected,name:group.name,formName:selected.name,forms};
}

function teamOptions(s,id){
 const options=companionResponses(s,id).map(x=>{
  const c=(x.target??s.targets[x.targetId]).combat;
  return {mode:c.mode,ally:c.ally,...(c.against?{against:c.against}:{}),...(c.opponent?{opponent:c.opponent}:{})};
 });
 const follow=alliedContact(s,id);
 if(follow)options.push({mode:'follow',ally:follow.ally,opponent:follow.opponent,until:follow.until});
 return options;
}

export function beastRole(s,id,prepared){
 if(!owner(s,id))return;
 const a=s.actors[id],p=evolutionView(s,id).beastPower,dev=beastDevelopment(s,id);
 const story=privateDirection(s,id)?.facts.at(-1);
 const ward=p.branch==='shelter',hunt=p.branch==='pursuit';
 const approach=ward?'protect':hunt?'harry':a.wildlife.aggressive?'contain':'evade';
 const role=a.agency.companyPractice?.role??({
  protect:'Guard the approach',harry:'Pursue beyond the first contact',contain:'Intercept an intruder',evade:'Keep a route out'
 })[approach];
 const {mana}=a,{stamina}=a.living.health;
 const signature=p.ability&&strike(s,id,p.ability,s.targets[s.creatureTerritories?.[id]?.breath]);
 const moves=[...(signature?[signature]:[]),...(p.heritage?[strike(s,id,p.heritage.ability)]:[]),
  ...(p.techniques??[]).map(x=>strike(s,id,x))];
 const reserve={mana,...(stamina===undefined?{}:{stamina})};
 const alternatives=moves.filter(x=>x!==signature&&!x.blocked&&!x.readyAt);
 // Prefer a different functional limb when possible. A pursuit values
 // quick commitment. A guardian can meet the approach further from home.
 const alternative=alternatives.sort((x,y)=>Number(x.part===signature?.part)-Number(y.part===signature?.part)||
  Number(x.channel===signature?.channel)-Number(y.channel===signature?.channel)||
  (ward?(y.reach??0)-(x.reach??0):x.seconds-y.seconds)||x.recovery-y.recovery)[0];
 const live=prepared?.revision===s.revision&&prepared.time===s.time?prepared.beastOptions??[]:undefined;
 const manifestation=manifestationBrief(s,id,p,moves,live);
 const protection=p.utilities.filter(x=>x.kind!=='manifest'&&x.targetId&&!blocked(a,x.part)).map(x=>x.name);
 const team=teamOptions(s,id);
 const growth=dev.options.find(x=>['prove','attune','rise'].includes(x.kind));
 const exercise=beastExercise(s,id);
 return {role,approach:a.agency.companyPractice?.approach??approach,stage:dev.stage,form:p.stage,...(p.branch?{branch:p.branch}:{}),...(story?{motive:story.id}:{}),
  reserve,...(signature?{signature}:{}),...(alternative?{alternative}:{}),
  ...(manifestation?{manifestation}:{}),...(protection.length?{utilities:protection}:{}),
  ...(team.length?{team}:{}),...(growth?{development:{targetId:growth.targetId,intent:growth.intent,
   toward:dev.next,action:growth.description}}:{}),...(exercise?{exercise}:{}),
  ...(live?.length?{available:live.slice(0,5).map(x=>({intent:x.intent,targetId:x.targetId,name:x.name,...(x.opponent?{opponent:x.opponent}:{})}))}:{})};
}
