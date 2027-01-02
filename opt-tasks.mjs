// Trusted GM preparation only. Expand into the two ordinary commands so the
// registry, actor, action, passage and receipt owners still do all the work.
import {gmAuthorized,validateContext} from './world-registry.mjs';
import {validatePhysical} from './physical-health.mjs';
import {skillContext,personalLessons,checkVocabulary,interpretationOnly,recentChecks,difficultyGuide,effortGuide} from './contextual-checks.mjs';
import {growthView} from './growth.mjs';
import {inspectMethod} from './authored-methods.mjs';
import {previewContextTask} from './engine.mjs';

const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,keys)=>object(x)&&Object.keys(x).every(k=>keys.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const npc=a=>a?.controller==='world'&&!!a.agency;

// Pure, scene-local shorthand for repeated terms. No defaults from state,
// implicit IDs, task loops, result fields or inherited authority. Expand once
// on both settlement and readback, before the ordinary task preflight.
export function sceneTasks(scene,templates){
 if(templates===undefined)return scene;
 if(!object(templates)||!Object.keys(templates).length||Object.keys(templates).length>16)
  throw Error('invalid scene task templates');
 const unused=new Set(Object.keys(templates));
 for(const name of unused){
  const t=templates[name];
  if(!id(name)||!only(t,['principal','actorId','options','onMiss','onLimit','task'])||!id(t.principal)||
     !only(t.task,['description','seconds','location','cost','physical','check','dc','method','rehearsal','minimumAttribute',
                   'requiresKnowledge','requiresCompletion','requirements']))
   throw Error('invalid scene task template');
 }
 const parts=scene.map(part=>{
  if(!object(part)||!Array.isArray(part.commands))return part;
  if(part.commands.length>16)throw Error('invalid scene section');
  return {...part,commands:part.commands.map(c=>{
   if(!own(c,'use'))return c;
   const {use,requestId,targetId,after,...terms}=c;
   if(!id(use)||!own(templates,use)||!id(requestId)||!id(targetId)||!id(terms.registrationId)||
      Object.keys(terms).some(k=>own(templates[use].task,k)))throw Error('invalid scene task reference');
   unused.delete(use);
   const base=templates[use];
   return {...base,requestId,targetId,...(after===undefined?{}:{after}),task:{...base.task,...terms}};
  })};
 });
 if(unused.size)throw Error('unused scene task template');
 return parts;
}

export function compileTask(command,viewer){
 const {task,actorId=viewer,targetId,requestId,principal,after}=command;
 if(!object(task)||!id(actorId)||!id(requestId)||!id(targetId)||!id(principal)||
    own(command,'intent')||own(command,'inputs'))throw Error('invalid task command');
 const {registrationId,location,physical,facts,requiresKnowledge=[],successFacts=[],cost=0,...terms}=task;
 if(!id(registrationId)||!id(location)||registrationId===requestId||
    !only(terms,['description','seconds','check','method','rehearsal','dc','minimumAttribute','requiresCompletion','requirements'])||
    !(object(terms.check)||!own(terms,'check')&&!own(terms,'dc')&&own(physical,'effort'))||
    !Array.isArray(successFacts)||facts!==undefined&&(!object(facts)||!Object.entries(facts)
     .every(([k,f])=>successFacts.includes(k)&&f?.kind==='fact'&&f.discovery==='resolved')))
  throw Error('invalid task terms');
 const context={actorId,cost,...terms,uses:1,requiresKnowledge,successFacts};
 const target={location,progress:0,context,...(physical!==undefined?{physical}:{})};
 const inputs={...(facts!==undefined?{facts}:{}),targets:{[targetId]:target}};
 const {task:_,...attempt}=command;
 return [{principal:'gm',requestId:registrationId,intent:'gm-register',inputs,...(after!==undefined?{after}:{})},
  {...attempt,actorId,intent:'attempt'}];
}

// Expansion must be reproducible from a request alone, including after
// commit. It never reads a live revision or infers terms from a later scene.
export function expandTasks(commands,viewer){
 return commands.flatMap(c=>own(c,'task')?compileTask(c,viewer):[c]);
}

function insightStatus(s,actorId,fact,lessons){
 if(!own(s.actors,actorId)||!s.actors[actorId].knowledge.includes(fact))return 'unknown';
 const f=s.world.facts[fact];
 if(f?.discovery==='narrative')return 'narrative';
 return (lessons??personalLessons(s,actorId,fact)).has(fact)?'eligible':'unearned';
}

// This is a quote against the opening snapshot. The overlay carries only
// proposed definitions. A success, movement, payment, consent, passage or
// other effect is never projected on behalf of a prior command.
export function preflightTasks(s,viewer,commands,scene=false){
 if(!gmAuthorized(s,'gm')||!id(viewer)||!own(s.actors,viewer)||s.actors[viewer].agency)throw Error('unauthorized');
 if(!Array.isArray(commands)||commands.length>(scene?96:16))throw Error('invalid task commands');
 const checks=[],pending=new Set(),inspired=new Set();
 const draft={...s,targets:{...s.targets},world:{...s.world,facts:{...s.world.facts}}};
 let prior=false;
 for(const command of commands){
  if(!own(command,'task')){
   if(command?.intent==='gm-register'){
    const inputs=command.inputs;
    // A preceding explicit registration may supply the entity or evidence
    // for an inline task. Never run its callbacks or simulate a reveal.
    if(object(inputs?.entities))draft.world.entities={...draft.world.entities,...inputs.entities};
    if(object(inputs?.facts))draft.world.facts={...draft.world.facts,...inputs.facts};
    if(object(inputs?.targets))draft.targets={...draft.targets,...inputs.targets};
   }else prior=true;
   continue;
  }
  const [registration,{principal,actorId,requestId,targetId}]=compileTask(command,viewer);
  const t=registration.inputs.targets[targetId],c=t.context,a=s.actors[actorId];
  const row={requestId,actorId,targetId};
  checks.push(row);
  try{
   if(!a||(actorId===viewer?principal!==a.controller:principal!=='gm'||!npc(a)))throw Error('unauthorized');
   if(own(draft.targets,targetId))throw Error('duplicate task target');
   for(const [k,f] of Object.entries(registration.inputs.facts??{})){
    if(own(draft.world.facts,k)||!own(draft.world.entities,f.entityId)||typeof f.text!=='string'||!f.text.trim()||
       own(f,'revision')||own(f,'sceneAt'))throw Error('invalid task fact');
    draft.world.facts[k]=f;
   }
   draft.targets[targetId]=t;
   if(c.check?.inspiration){
    if(inspired.has(c.check.inspiration))throw Error('duplicate inspiration');
    inspired.add(c.check.inspiration);
   }
   for(const side of [c.check,c.check?.opponent]){
    if(!side?.insight)continue;
    const who=side===c.check?actorId:side.actorId;
    const status=insightStatus(s,who,side.insight);
    if(status!=='eligible'&&!pending.has(who+'|'+side.insight)){
     row.insight={actorId:who,fact:side.insight,status};
     throw Error('check-insight');
    }
   }
   validateContext(draft,t);
   if(own(t,'physical'))validatePhysical(t);
   if(interpretationOnly(draft,[targetId]))throw Error('interpretation-only');
   const quote=actorId!==viewer&&a.location!==s.actors[viewer].location?
    {reason:'npc-scene-access'}:previewContextTask(draft,actorId,targetId,principal);
   if(quote.reason&&prior&&!['unauthorized','unsupported'].includes(quote.reason)){
    // Example: a continuation only becomes available on the played
    // branch, or the actor first has to arrive at the proposed location.
    row.deferred=quote.reason;
   }else Object.assign(row,quote);
   for(const fact of c.successFacts)pending.add(actorId+'|'+fact);
   if(c.check?.partner||t.physical?.partner)row.requiresWillingPartner=true;
  }catch(error){row.reason=error.message;}
  prior=true;
 }
 return {ready:checks.every(x=>!x.reason),checks};
}

function methodView(s,actorId,m,limit){
 const view=inspectMethod(s,actorId,m.fact,m.after);
 if(view.reason)return view;
 const choices=view.choices.filter(x=>!m.move||x.move===m.move);
 if(!choices.length)return {ready:false,reason:'method-unavailable'};
 return {name:view.name,kind:view.kind,round:view.round,practice:view.practice,
  ready:choices.some(x=>x.foundation?.ready!==false),count:choices.length,
  choices:choices.slice(0,limit).map(({method,name,role,skill,seconds,opposition,foundation})=>({
   method,name,role,skill,seconds,...(opposition?{opposition}:{}),...(foundation?{foundationReady:foundation.ready}:{})}))};
}

const ids=xs=>Array.isArray(xs)&&xs.length<=8&&xs.every(id)&&new Set(xs).size===xs.length;
const precedent=({requestId,revision,role,dc,description,outcome,opposed,skill,attribute})=>({
 requestId,revision,role,outcome,...(skill?{skill,attribute}:{}),
 ...(opposed?{opposed}:{dc,...(description.length<=180?{description}:{})})});

export function taskGuide(s,viewer,selection){
 if(selection===true)selection={};
 if(!only(selection,['actorId','skill','attribute','limit','query','method','move','after','factIds','partnerIds','commands']))
  throw Error('invalid task guide');
 const {actorId=viewer,skill,attribute,limit=4,query='',method,move,after,factIds=[],partnerIds=[],commands}=selection;
 const a=s.actors[actorId];
 if(!gmAuthorized(s,'gm')||!own(s.actors,viewer)||s.actors[viewer].agency||!id(actorId)||!a||actorId!==viewer&&!npc(a))
  throw Error('unauthorized');
 if(!Number.isSafeInteger(limit)||limit<1||limit>8||!ids(factIds)||!ids(partnerIds)||
    typeof query!=='string'||query.length>120||attribute!==undefined&&!skill)throw Error('invalid task guide');
 const m=typeof method==='string'?{fact:method,move,after}:method;
 if(m===undefined?(move!==undefined||after!==undefined):!only(m,['fact','move','after'])||!id(m.fact)||
   m.move!==undefined&&!id(m.move)||m.after!==undefined&&!id(m.after)||m===method&&(move!==undefined||after!==undefined))
  throw Error('invalid task method');
 const out={actorId,location:a.location,vocabulary:checkVocabulary,
  guidance:'Let familiar practice ride with the scene. Check only a consequential change. Use a routine for ordinary effort. Compare like obstacles before selecting a DC. Apply only earned, relevant insight. Verify willingness separately. A quote reserves nothing.'};
 if(m){
  out.method=methodView(s,actorId,m,limit);
  if(m.move&&out.method.kind==='drill'&&a.location===s.actors[viewer].location&&a.living)
   out.background=growthView(s,viewer,{actorId,method:{fact:m.fact,move:m.move},purpose:'background'});
 }
 else out.methods=a.knowledge.filter(f=>s.world.facts[f]?.method).slice(-limit).reverse().map(fact=>({
  fact,name:s.world.facts[fact].method.name,kind:s.world.facts[fact].method.kind}));
 if(skill!==undefined){
  const x=skillContext(s,actorId,{skill,...(attribute!==undefined?{attribute}:{}),query,limit},m);
  out.skill={...x,lessons:x.lessons.map(({id,revision})=>({id,revision})),recent:x.recent.map(precedent)};
 }else{
  out.anchors=difficultyGuide.anchors;
  out.effort=effortGuide;
  out.recent=recentChecks(s,actorId,limit,undefined,m).map(precedent);
 }
 if(factIds.length){
  const lessons=personalLessons(s,actorId);
  out.insights=factIds.map(fact=>({fact,status:insightStatus(s,actorId,fact,lessons)}));
 }
 if(partnerIds.length)out.partners=partnerIds.map(id=>{
  const partner=s.actors[id];
  return {actorId:id,present:id!==actorId&&npc(partner)&&partner.location===a.location&&!!partner.living?.health.hp};
 });
 if(commands!==undefined)out.preflight=preflightTasks(s,viewer,commands);
 return structuredClone(out);
}
