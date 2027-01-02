import {checkFamilyName} from './family-names.mjs';
import {expandBooks,deskView} from './book-turn.mjs';
import {expandTasks,preflightTasks,taskGuide,sceneTasks} from './opt-tasks.mjs';
import {appendAccount,validateFlow,routeTurn,incidentalMiss,finishedInterval,settledContest,sceneBoundary} from './turn-flow.mjs';
import {withPassage} from './passage-context.mjs';
import {passageReview} from './passage-review.mjs';
import {civicScene} from './civilisation.mjs';
import {faithScene} from './faith.mjs';
import {resistanceView} from './contextual-checks.mjs';
import {resumeMemory,narrationGrounding,gmGuide} from './scene-memory.mjs';
import {culturalRecord,localTraditions} from './cultural-life.mjs';
import {withParsedHistory} from './campaign-history.mjs';
import {renderChatPanel} from './gameplay-renderer.mjs';
// Trusted local GM batching. Existing engine remains the only resolver/save owner.
import {readFileSync,realpathSync,lstatSync,mkdirSync,copyFileSync,writeFileSync,constants} from 'node:fs';
import {join,basename} from 'node:path';
import {lineageChanges} from './lineage-awareness.mjs';
import {turnBrief,focusedRecall} from './turn-brief.mjs';
import {pathToFileURL} from 'node:url';
import {passageOutlook,waitDuration,lockedGmTransaction,withTransactionLock, resolveAuthoring,resolveEncounter, currentRulesReason,validate,inspectNativeManifestation} from './engine.mjs';
import {sceneHeading,inspectSceneState,gmPlayerStep,reconcileGmSteps,localContextualChange,localInstitutionChanges,personalMilestoneChanged} from './gameplay.mjs';
import {inspectGmContext} from './bridge.mjs';
import {decodeCurrent as decode,digest,prepareWrite} from './cloud-adapter.mjs';
import {combatDirection} from './combat-timing.mjs';
import {gameplayActionWindows as actionWindows,missingFormCount} from './system-windows.mjs';
import {personalJusticeChanges} from './justice.mjs';
import {gmAuthorized,gmContext} from './world-registry.mjs';
import {witnessedFact} from './npc-portrayal.mjs';
import {personalManifestations,manifestationForms,groupManifestations,mapManifestations,openDesign,stageReached} from './personal-manifestations.mjs';
import {restrictedTitle} from './families.mjs';
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const gmAuthoring=new Set(['gm-register','gm-reveal','gm-populate','gm-expand']);
const scope=s=>({revision:s.revision,time:s.time});
// Route authenticated in-scene NPC decisions through the existing resolver.
// Scope alone does not authorise an action: resolve retains the native,
// institutional, research and composed-combat decision gates.
const directNpc=(s,q,principal)=>gmAuthorized(s,principal)&&s.actors[q.actorId]?.controller==='world'&&!!s.actors[q.actorId].agency;
// Keep direction with the GM. A technique name or a previous success says
// nothing about current funding, active benefits or a partner's decision.
function manifestationGuide(s,a,selection,scene){
 const request=selection.manifestation,training=selection.scene==='training';
 if(request===false||!request&&!training&&selection.scene!=='combat')return;
 if(restrictedTitle(s,a))return;
 const forms=manifestationForms(training?scene.manifestations??[]:personalManifestations(s,a))
  .filter(x=>!x.retiredBy&&!x.sacrificedFor&&!x.passedOn&&!x.dismissed&&!x.suppressed&&!x.usurped);
 if(!request&&!training&&!forms.length)return;
 const arts=forms.filter(x=>x.foundation.form==='personal');
 const guide={
  reveal:'Start with one unmistakable change and what someone can do immediately. Any of the eight disciplines can express it. A simple power used brilliantly is enough.',
  identity:'Show one manifestation per bearer and discipline. Nest earned forms and applications under it. For beasts group earned releases under one native power. Use the exact form for activation, cost and proof. Separate slots and inherited links never grant another power.',
  play:'Show the sustained advantage separately from a chosen technique. An active form grants only its stated benefit. Check the bearer’s authority, costs and consent on each action. Give the other side a real decision.',
  links:'Distinguish equipment held in reserve from equipment in use. Explain withdrawal rights and any backlash before a bearer accepts a link. Refill only from a declared finite source. Reveal only consequences the character can observe.',
  stakes:'Before forging, name the components consumed and the art permanently surrendered on success. Before anchoring, explain what resets if the anchor is destroyed and any backlash the bearer risks.',
  growth:'Maturity refines the power. Mastery belongs to a particular application. Check the bearer’s discoveries and demonstrated uses before a trial. A true form is optional. A successor can add to the original or surrender it. Refinement can last a lifetime.',
  choice:'Show the cost of the combined action and what the bearer will keep or permanently surrender if it succeeds. Leave that choice to the bearer. Resolve one changed effect through the chosen action. Keep ownership, control and loyalty separate.'
 };
 if(arts.some(x=>x.archive?.length)||scene.options?.some(x=>x.form?.archive||x.manifestationLink?.archive)){
  guide.archive='Name the visitor’s permissions and any limits on titles. A copy uses paper and leaves the original in place, even if unauthorised. Theft removes the original. Comparing works can reveal a new finding. Study teaches only the passages actually read.';
 }
 // Training already carries full records. In combat keep only what helps
 // the GM recognise the art and ask for an exact, actor-scoped preview.
 if(!training&&forms.length)guide.repertoire=mapManifestations(groupManifestations(s,a,forms),x=>({
  discipline:x.discipline,from:x.foundation,name:x.name,...(x.principle?{principle:x.principle}:{}),
  ...(x.stage?{stage:x.stage}:{}),
  ...(x.maturity?{maturity:x.maturity}:{}),...(x.origins?{origins:x.origins}:{}),
  ...(x.activeForms?.length?{activeForms:x.activeForms}:{}),
  ...(x.emptyForms?.length?{emptyForms:x.emptyForms}:{}),
  ...(x.reserve?.length?{reserve:x.reserve}:{}),
  ...(x.archive?.length?{archive:x.archive.map(({title,passages})=>({title,passages}))}:{}),
  ...(x.anchor?{anchor:{name:x.anchor.name,...(x.anchor.backlash?{backlash:x.anchor.backlash}:{})}}:{}),
  ...(x.resets?{resets:x.resets}:{}),
  ...(x.appearance?{appearance:x.appearance}:{}),...(x.refinementOnly?{refinementOnly:true}:{}),
  ...(x.legacy?{...(x.generation?{generation:x.generation}:{}),legacy:x.legacy}:{}),
  ...(x.tie?{tie:x.tie}:{}),...(x.aspects?{aspects:x.aspects}:{}),...(x.independent?{independent:true}:{}),
  techniques:(x.responses??[]).map(r=>{
   const missing=r.when?.mastered?.filter(k=>!x.mastered?.includes(k));
   const inactive=missingFormCount(x,r);
   return {response:r.id,name:r.name,...(r.variation?{variation:structuredClone(r.variation)}:{}),
    ...(x.mastered?.includes(r.id)?{mastered:true}:{}),
    ...(inactive?{requiresActiveForms:inactive}:{}),
    ...(r.when?.stage&&!stageReached(x.maturity,r.when.stage)?{requiresStage:r.when.stage}:{}),
    ...(missing?.length?{requiresMastery:missing}:{}),
    ...(r.when?.proven?{unproven:r.when.proven.filter(k=>!Object.hasOwn(x.demonstrations,k))}:{}),
    demonstrations:Object.hasOwn(x.demonstrations,r.id)?x.demonstrations[r.id]:0};
  })
 }));
 if(request&&request!==true){
  // Same perspective as the enclosing compact scene. No caller-supplied
  // principal, alternate actor, executable step, or private NPC inspection.
  if(!object(request)||Object.keys(request).length!==2||!id(request.discipline)||!openDesign(request.design))
   throw Error('invalid manifestation preview');
  guide.preview=inspectNativeManifestation(s,a,s.actors[a].controller,request.discipline,request.design);
 }
 return guide;
}
// Optional private baseline for a GM planning a specific time skip.
// Illustrate a single current action using the existing local quote.
// Never multiply a wage, assume repeatability or promise a milestone.
function passageBaseline(s,viewer,query,options){
 if(!object(query)||Object.keys(query).some(k=>!['seconds','focus','targets'].includes(k))||
    !Number.isSafeInteger(query.seconds)||query.seconds<=3600||query.seconds>30*86400||
    query.seconds>Number.MAX_SAFE_INTEGER-s.time)throw Error('invalid passage baseline');
 const {seconds,focus=[],targets=[]}=query;
 if(!Array.isArray(targets)||targets.length>6||!Array.from(targets).every(id)||
    new Set(targets).size!==targets.length)throw Error('invalid passage examples');
 const action={actorId:viewer,intent:'wait',targetId:'wait-period-'+seconds};
 const step={principal:s.actors[viewer].controller,action,options:{maxSeconds:seconds,worldTurns:1},passage:{focus}};
 const plan=passagePlan(s,step,viewer);
 const visible=options.filter(x=>x.targetId&&Number.isSafeInteger(x.seconds)&&x.seconds>0);
 const examples=[],kinds=new Set();
 for(const x of visible){
  if(targets.length?!targets.includes(x.targetId)||examples.some(y=>y.targetId===x.targetId):kinds.has(x.intent))continue;
  kinds.add(x.intent);
  const fields=['targetId','intent','name','seconds','mana','stamina','coinDelta','price','fee','wage','uses','closesAt','hazardous','expenditure'];
  examples.push(Object.fromEntries(fields.filter(k=>x[k]!==undefined).map(k=>[k,x[k]])));
  if(examples.length===6)break;
 }
 return {gmOnly:true,revision:s.revision,from:s.time,requested:seconds,
  ...passageOutlook(s,viewer,seconds,plan.focus),examples,
  ...(targets.length?{unquoted:targets.filter(id=>!examples.some(x=>x.targetId===id))}:{}),
  guidance:'Use single-action quotes for scale. Let each person pursue their own motives. Develop off-screen stories from elapsed time and actual events. Let news travel, change or fade where plausible. Record lasting versions with their actual listeners. Resolve a new cost, discovery, relationship change or risk before claiming it. Keep distant events private until news arrives.'};
}
export function compactScene(s,actorId,selection={}){
 const {passage,...ordinary}=selection;
 const v=inspectSceneState(s,s.actors[actorId]?.controller,actorId,ordinary);
 const {facts,status,...scene}=v;
 const requested=new Set(selection.factIds??[]);
 const local=facts.some(f=>culturalRecord(f.id))?localTraditions(s,v.location):null;
 // Keep existing local and explicit fact selection intact. Bring recent
 // personal knowledge back into view even when it belongs to another site.
 const recall=resumeMemory(facts,selection.topics,s.time);
 // Active restraints and decisions addressed to the player remain
 // visible without opening the full character or administration record.
 const conditions=status.windows.filter(w=>w.kind==='combat-condition'||w.kind==='justice-condition'||w.kind==='institution-offers');
 // An explicit panel or scene selection is itself a request to inspect
 // those authorised records. Do not silently discard the engine's result
 // merely because the caller omitted the redundant status flag.
 const requestedStatus=selection.status===true||selection.status!==false&&(selection.records!==undefined||selection.scene!==undefined);
 const guide=manifestationGuide(s,actorId,selection,scene);
 if(['workshop','administration'].includes(selection.scene)||selection.records?.includes('architecture'))
  scene.buildingGuide='Start with the intended use. For a proposal, value the site and quote all materials, tools, labour, fees and delivery locally even without listings. Give the proposed owner, time, sourcing and risks. Require a known local agreement before registering the site. Use gm-register with architecture for the plans and gameplay-workshop for live craft targets. Resolve each authorised shift once. For a new town establish the charter and real population through gm-expand. For unusual uses tie a contextual task to the finished facility’s measured property.';
 if(selection.scene==='training')scene.practiceGuide='For mixed exercises name each participating NPC and their target in step.practiceWith. Only standing goals on the same exercise join automatically. Check practiceReview before describing progress.';
 // Keep the active scene in front of long offer lists and record windows
 // even when a host bounds the amount of text it can display.
 return structuredClone({revision:s.revision,time:s.time,location:v.location,gmGuide,...(v.date?{date:v.date}:{}),
  ...narrationGrounding(s,actorId,selection),...scene,...recall,...faithScene(s,actorId),...civicScene(s,actorId),
  ...(passage===undefined?{}:{passageBaseline:passageBaseline(s,actorId,passage,scene.options??[])}),
  ...(selection.scene==='combat'?{combatGuide:combatDirection}:{}),...(guide?{manifestationGuide:guide}:{}),facts:facts.filter(f=>selection.allFacts===true||requested.has(f.id)||f.entityId===v.location||culturalRecord(f.id)&&local?.has(f.entityId)),...(requestedStatus?{status}:conditions.length?{status:{...status,windows:conditions}}:{})});
}
// A single routine or uncertain task may be authored and played together.
// Both identities are explicit. Expand to the same registration, controller
// request and time budget on execution and readback, even after travel.
function expandAttempt(s,b){
 const {campaignId,actorId,expectedRevision,rulesVersion,attempt:x}=b;
 const routine=object(x)&&!Object.hasOwn(x,'check')&&!Object.hasOwn(x,'dc')&&object(x.physical)&&Object.hasOwn(x.physical,'effort');
 if(!gmAuthorized(s,'gm')||!object(x)||!Object.keys(b).every(k=>['campaignId','actorId','expectedRevision','rulesVersion','attempt'].includes(k))||
    rulesVersion!==s.rulesVersion||!id(actorId)||!Object.hasOwn(s.actors,actorId)||s.actors[actorId].agency||
    !id(x.registrationId)||!id(x.requestId)||!id(x.targetId)||!id(x.location)||!routine&&!object(x.check)||
    x.principal!==s.actors[actorId].controller||x.principal==='gm')throw Error('invalid GM attempt');
 const {registrationId,requestId,targetId,location,principal,worldTurns=1,physical,facts,requiresKnowledge=[],successFacts=[],...terms}=x;
 if(!Object.keys(terms).every(k=>['description','seconds','cost','check','method','rehearsal','dc','minimumAttribute','requiresCompletion','requirements'].includes(k))||
    !Number.isSafeInteger(worldTurns)||worldTurns<0||worldTurns>5||!Array.isArray(successFacts)||
    facts!==undefined&&(!object(facts)||!Object.entries(facts).every(([k,f])=>successFacts.includes(k)&&f?.kind==='fact'&&f.discovery==='resolved')))
  throw Error('invalid GM attempt terms');
 const context={actorId,...(routine?{cost:0}:{}),...terms,uses:1,requiresKnowledge,successFacts};
 const target={location,progress:0,context,...(physical!==undefined?{physical}:{})};
 const scope={campaignId,rulesVersion};
 return {campaignId,actorId,expectedRevision,steps:[
  {principal:'gm',action:{...scope,requestId:registrationId,intent:'gm-register',inputs:{...(facts?{facts}:{}),targets:{[targetId]:target}}}},
  {principal,action:{...scope,requestId,actorId,intent:'attempt',targetId},options:{worldTurns}}
 ]};
}
function compactAuthoring(steps){
 const source=steps[0].world.registered;
 steps[0].world={registered:{targets:source.targets,...(source.facts?.length?{facts:source.facts}:{})}};
}
// The GM may request attention and a time for review. The GM cannot
// provide an NPC action, success, roll, payment or character change.
function passagePlan(s,step,viewer){
 const plan=step.passage;
 if(plan===undefined)return;
 const duration=waitDuration(step.action),options=step.options;
 if(!gmAuthorized(s,'gm')||step.action.actorId!==viewer||step.principal!==s.actors[viewer].controller||
    !object(plan)||Object.keys(plan).some(k=>!['focus','reviewAfter','reviewOn'].includes(k))||
    !(duration>3600)||!Number.isSafeInteger(options?.maxSeconds)||options.maxSeconds!==duration||
    (options.repeat??1)!==1||options.sequence!==undefined||options.worldTurns===0||
    step.practiceWith!==undefined)throw Error('invalid GM passage');
 const {focus=[],reviewAfter,reviewOn=[]}=plan;
 if(!Array.isArray(focus)||focus.length>8||new Set(focus).size!==focus.length||
    !Array.from(focus).every(k=>id(k)&&s.actors[k]?.controller==='world'&&s.actors[k].agency)||
    !Array.isArray(reviewOn)||reviewOn.length>8||new Set(reviewOn).size!==reviewOn.length||
    reviewOn.length&&!focus.length||!Array.from(reviewOn).every(id)||
    reviewAfter!==undefined&&(!Number.isSafeInteger(reviewAfter)||reviewAfter<=0||reviewAfter>=duration))
  throw Error('invalid passage focus or review');
 return {focus:[...focus].sort(),...(reviewAfter===undefined?{}:{reviewAfter}),
  ...(reviewOn.length?{reviewOn:[...reviewOn].sort()}:{})};
}
// A compact spelling of an explicit batch. Both execution and exact
// readback expand it identically. No text parsing, implied consent, new
// request IDs or implicit override of the world's normal turn budget.
function expandCommands(batch){
 if(!object(batch)||!Object.hasOwn(batch,'commands')&&!Object.hasOwn(batch,'account')&&!Object.hasOwn(batch,'accounts'))return batch;
 const {campaignId,rulesVersion,actorId,expectedRevision,commands=[],account,accounts=[],...extra}=batch;
 if(Object.keys(extra).length||!Array.isArray(commands)||commands.length>16||!id(rulesVersion))
  throw Error('invalid compact batch');
 const scope={campaignId,rulesVersion};
 if(!Array.isArray(accounts)||accounts.length>8)throw Error('invalid scene accounts');
 const steps=expandTasks(commands,actorId).map(command=>{
  if(!object(command))throw Error('invalid compact command');
  const {principal,options,passage,practiceWith,after,onMiss,onLimit,...a}=command;
  if(['campaignId','expectedRevision','rulesVersion'].some(k=>Object.hasOwn(a,k)))throw Error('conflicting command scope');
  const player=!gmAuthoring.has(a.intent)&&!Object.hasOwn(a,'actorId');
  return {principal,action:{...scope,...(player?{actorId}:{}),...a},
   ...(after!==undefined?{after}:{}),...(onMiss!==undefined?{onMiss}:{}),...(onLimit!==undefined?{onLimit}:{}),
   ...(options!==undefined?{options}:{}),...(practiceWith!==undefined?{practiceWith}:{}),...(passage!==undefined?{passage}:{})};
 });
 if(account!==undefined)appendAccount(steps,scope,account,id);
 for(const record of accounts)appendAccount(steps,scope,record,id);
 return {campaignId,actorId,expectedRevision,steps};
}
// A scene describes a bounded sequence of explicit GM decisions. Compile
// every section first so malformed later commands cannot spend an earlier
// action. One dependency cursor, receipt stream and validation scope. Never
// resolve sections separately or infer their starting revisions.
const scenePlan=Symbol('compiled scene');
function prepareBatch(s,input,replay=false){
 if(!object(input)||!Object.hasOwn(input,'scene')){
  const books=expandBooks(s,input,replay);
  let batch=books.batch;
  const commands=batch?.commands;
  batch=expandCommands(batch);
  const single=object(batch)&&Object.hasOwn(batch,'attempt');
  if(single)batch=expandAttempt(s,batch);
  return {books,batch,single,commands};
 }
 const {scene,taskTemplates,campaignId,actorId,rulesVersion,expectedRevision,...extra}=input;
 if(Object.keys(extra).length||!Array.isArray(scene)||!scene.length||scene.length>16)throw Error('invalid GM scene');
 const head={campaignId,actorId,rulesVersion,expectedRevision};
 const steps=[],commands=[],books={checks:new Map(),review:[]};
 for(const part of sceneTasks(scene,taskTemplates)){
  if(!object(part)||Object.keys(part).some(k=>!['commands','account','accounts'].includes(k)))
   throw Error('invalid scene section');
  const group=expandBooks(s,{...head,...part},replay);
  const compiled=expandCommands(group.batch);
  if(!compiled.steps?.length||compiled.steps.length+steps.length>96)throw Error('invalid scene length');
  steps.push(...compiled.steps);
  commands.push(...group.batch.commands??[]);
  if(group.review)books.review.push(...group.review);
  for(const [key,check] of group.checks??[])books.checks.set(key,check);
 }
 return {batch:{campaignId,actorId,expectedRevision,steps,[scenePlan]:true},commands,books,single:false};
}
function batchIds(s,batch){
 if(!object(batch)||batch.campaignId!==s.campaignId||!id(batch.actorId)||!s.actors[batch.actorId]||s.actors[batch.actorId].agency||!Number.isSafeInteger(batch.expectedRevision)||!Array.isArray(batch.steps)||batch.steps.length<1||batch.steps.length>(batch[scenePlan]?96:16))throw Error('invalid GM batch');
 // Validate all explicit commands before starting. No hidden choices, generated
 // request IDs, automatic retries, or implicit time passage.
 const ids=new Set();
 for(const step of batch.steps){
  if(!object(step)||!object(step.action)||!id(step.action.requestId)||ids.has(step.action.requestId)||step.action.campaignId!==s.campaignId||step.action.rulesVersion!==s.rulesVersion)throw Error('invalid GM step');
  ids.add(step.action.requestId);
  passagePlan(s,step,batch.actorId);
  // Optional GM-only invitations, indexed by NPC and exercise. An empty
  // roster is an explicitly private exercise. Never accept actor plans.
  if(step.practiceWith!==undefined&&(!object(step.practiceWith)||!step.action.intent?.startsWith('cultivate-')||
     step.action.actorId!==batch.actorId||step.options?.worldTurns===0||step.options?.sequence!==undefined||
     Object.entries(step.practiceWith).some(([a,t])=>!id(a)||!id(t)||a===batch.actorId)))throw Error('invalid practice roster');
  if(gmAuthoring.has(step.action.intent)){if(step.principal!=='gm'||step.options!==undefined)throw Error('invalid authoring scope');}
  else if(directNpc(s,step.action,step.principal)){if(step.options!==undefined)throw Error('invalid NPC decision scope');}
  else if(step.action.actorId!==batch.actorId||![s.actors[batch.actorId].controller,'gm'].includes(step.principal)||step.principal==='gm'&&typeof step.action.inputs?.npcDecision!=='boolean'||step.options!==undefined&&!object(step.options))throw Error('invalid player scope');
 }
 validateFlow(batch.steps,gmAuthoring,batch[scenePlan]);
 return ids;
}
function stepReport(q,author,npcDecision,r,entry,actorId,history){
 const receipt=entry.result;
 const contact=receipt.combat||receipt.nativeExchange||receipt.gameplayIncoming?.length||receipt.gameplayControl?.length;
 const step={requestId:q.requestId,status:r.status,receiptRevision:receipt.revision,...(contact?{combatGuide:combatDirection}:{})};
 if(author)return {...step,world:r.world};
 if(npcDecision){
  const side=resistanceView(entry,actorId);
  const visible=side?{status:r.status,revision:receipt.revision,elapsed:receipt.elapsed,gameplayResistance:[side]}:receipt;
  return {...step,success:r.success,npcAction:r.npcAction,action:actionWindows(visible)};
 }
 // Rebuild only the original step's private GM review, including repeats.
 if(q.intent.startsWith('cultivate-')){
  const rows=(receipt.gameplayActivity?.steps??[q.requestId]).flatMap(k=>history[k]?.practice?.pupils??[]);
  if(rows.length||receipt.sustained||entry.practice)step.practiceReview=structuredClone(rows.map(({stamp,remainder,...row})=>row));
 }
 return {...step,playerReceipt:true,success:r.success,action:r.action,...(r.social?{social:r.social}:{}),
  ...(r.activity?{activity:r.activity}:{}),...(r.continuation?{continuation:r.continuation}:{})};
}
export function runGmBatch(s,batch){
 return resolveBatch(s,batch);
}
function resolveBatch(s,batch,openingAuthoring){
 const obsolete=currentRulesReason(s);if(obsolete)return {state:s,result:{status:'rejected',reason:obsolete,...scope(s)}};
 const plan=prepareBatch(s,batch),{books,commands,single}=plan;
 batch=plan.batch;
 const tasks=Array.isArray(commands)&&commands.some(x=>x?.task)?commands:null;
 const ids=batchIds(s,batch);
 if(s.revision!==batch.expectedRevision||[...ids].some(k=>Object.hasOwn(s.history,k)))return {state:s,result:{status:'rejected',reason:'revision-or-replay',...scope(s)}};
 if(tasks){
  const plan=preflightTasks(s,batch.actorId,tasks,batch[scenePlan]);
  if(!plan.ready)return {state:s,result:{status:'rejected',reason:'task-preflight',preflight:plan,...scope(s)}};
 }
 const route=routeTurn(batch.steps);
 const registrations=new Set(tasks?.filter(c=>c.task).map(c=>c.task.registrationId));
 let provisional;
 let n=s,stop='complete';const steps=[];const known=new Set(s.actors[batch.actorId].knowledge);
 let checked=false;
 for(let i=0;i<batch.steps.length;i++){
  const step=batch.steps[i];
  const decision=route.decide(step);
  if(decision==='stop'){stop='interruption';break;}
  if(decision==='omit'){route.omit(step);continue;}
  const q={...step.action,expectedRevision:n.revision};
  if(Object.hasOwn(n.history,q.requestId)){steps.push({requestId:q.requestId,status:'rejected',reason:'request-collision'});stop='rejected';break;}
  if(books.checks?.has(q.requestId)){
   try{books.checks.get(q.requestId)(n);}
   catch(error){
    steps.push({requestId:q.requestId,status:'rejected',reason:error.message});
    stop='rejected';break;
   }
  }
  // Only consecutive zero-time authorship can share a validation boundary.
  // No player/NPC action crosses a stop. A rejected suffix never runs.
  if(gmAuthoring.has(q.intent)){
   // Keep each inline registration provisional until its own attempt
   // commits. A rejected later task must not leave a usable orphan.
   const inline=registrations.has(q.requestId);
   if(inline)provisional={state:n,index:steps.length};
   const actions=[];
   for(let j=i;j<batch.steps.length&&actions.length<16&&gmAuthoring.has(batch.steps[j].action.intent);j++){
    if(j>i&&(inline||books.checks?.has(batch.steps[j].action.requestId)||registrations.has(batch.steps[j].action.requestId)||route.decide(batch.steps[j])!=='run'))break;
    actions.push({...batch.steps[j].action,expectedRevision:n.revision+actions.length});
   }
   i+=actions.length-1;
   const {state,results}=openingAuthoring?openingAuthoring(n,actions,'gm',i+1<batch.steps.length):resolveAuthoring(n,actions,'gm');
   n=state;checked=true;
   for(const [j,r] of results.entries()){
    const command=actions[j];
    if(r.status!=='committed'){
     steps.push({requestId:command.requestId,status:r.status,reason:r.reason,
      ...(r.reason==='world-definition'&&r.detail?{detail:r.detail}:{})});
     stop='rejected';break;
    }
    steps.push(stepReport(command,true,false,r,n.history[command.requestId]));
   }
   if(stop==='rejected')break;
   continue;
  }
  const npcDecision=directNpc(n,q,step.principal);
  const before=n;
  if(npcDecision&&n.actors[q.actorId].location!==n.actors[batch.actorId].location){steps.push({requestId:q.requestId,status:'rejected',reason:'npc-scene-access'});stop='rejected';break;}
  // A GM-directed NPC still exposes its preparation to independent
  // reactions. Authoring keeps its current-law-only registration path.
  const out=npcDecision?resolveEncounter(n,q,'gm'):withPassage(n,q,passagePlan(n,step,batch.actorId),()=>gmPlayerStep(n,q,step.principal,step.options,step.practiceWith));
  const retired=currentRulesReason(out.state);if(retired){steps.push({requestId:q.requestId,status:'rejected',reason:retired});stop='rejected';break;}
  if(out.result.status!=='committed'){steps.push({requestId:q.requestId,status:out.result.status,reason:out.result.reason});stop='rejected';break;}
  n=out.state;checked=false;const r=out.result,entry=n.history[q.requestId],receipt=entry.result;
  const report=stepReport(q,false,npcDecision,r,entry,batch.actorId,n.history);
  if(entry.passage)report.passage=passageReview(n,batch.actorId,q.requestId,entry.passage.focus);
  steps.push(report);
  provisional=undefined;
  route.committed(step,receipt,n);
  // Stop before another command when player danger or a significant activity
  // interruption is reported. Movement and discovery are explicitly batched.
  const prior=before.actors[batch.actorId].living?.health,health=n.actors[batch.actorId].living?.health;
  const evolved=receipt.personalExpression?.origins||receipt.personalExpression?.replaced;
  const form=receipt.manifestationForm;
  const formChanged=form&&(form.stored||form.reclaimed||form.forged||form.anchored||form.refilled||form.kind==='archive'||form.kind==='sustain'||form.kind==='release'||
   form.drawn?.some(x=>x.remaining===0||x.until<=form.at));
  // A consequence elsewhere may stop the batch. Keep private recipients
  // and their affected possessions out of the acting bearer’s report.
  const institution=receipt.gameplayInstitutions?.length||npcDecision&&localInstitutionChanges(before,n,batch.actorId,receipt,q.targetId).length;
  const judicial=receipt.gameplayJustice?.length||npcDecision&&personalJusticeChanges(before,n,batch.actorId,receipt.justice).length;
  const reactions=lineageChanges(n,before.revision);
  if(reactions.length)report.privateGM={lineage:reactions};
  const consequence=reactions.some(x=>x.actorId===batch.actorId&&x.outcome==='awakened')||receipt.manifestationReturns?.length||receipt.manifestationBacklash||receipt.manifestationFractures?.length||
   entry.manifestationReturns?.length||entry.manifestationBacklash||entry.manifestationFractures;
  const series=batch[scenePlan],contest=step.onMiss==='score';
  const score=contest&&settledContest(before,n,step,entry,batch.actorId);
  if(series&&receipt.check)report.reading={outcome:receipt.check.outcome,band:receipt.check.band};
  if(series&&(sceneBoundary(before,n,step,batch.actorId)||contest&&!score)||
     entry.resistance?.actorId===batch.actorId||npcDecision&&before.actors[q.actorId].location!==n.actors[q.actorId].location||evolved||formChanged||consequence||institution||judicial||receipt.manifestationGrowth||receipt.manifestationLink||receipt.possession||receipt.bodyControl||entry.possessionEnds||entry.manifestationChanges||
     (r.success===false&&!score&&!incidentalMiss(before,n,step,entry,batch.actorId))||['declined','withdrawn'].includes(receipt.social?.outcome)||receipt.gameplayIncoming?.length||receipt.gameplayControl?.length||receipt.gameplayResistance?.length||receipt.gameplayParty?.length||receipt.gameplayService?.length||receipt.combat||receipt.nativeExchange||receipt.death||receipt.health?.incapacitated||receipt.worldEvents?.length||personalMilestoneChanged(before,n,batch.actorId)||r.continuation||r.activity&&r.activity.stop!=='step-limit'&&!finishedInterval(before,n,step,receipt)||localContextualChange(before,n,batch.actorId,npcDecision?undefined:q.targetId)||health&&prior&&(health.hp<prior.hp||JSON.stringify(health.injuries)!==JSON.stringify(prior.injuries))){stop='interruption';break;}
 }
 if(provisional&&stop==='rejected'){
  n=provisional.state;
  steps.splice(provisional.index,steps.length-provisional.index-1);
  checked=false;
 }
 // An ordinary batch keeps committed prefixes. For a single compact task,
 // discard provisional authoring only when the attempt never committed.
 if(single){
  if(stop==='rejected'){
   const failure=steps.at(-1);
   return {state:s,result:{status:'rejected',reason:failure.reason,stop,steps:[failure],...scope(s)}};
  }
  compactAuthoring(steps);
 }
 // Intermediate states pass through the next action's validation. The
 // final committed player step may have no following command.
 if(n!==s&&!checked)validate(n);
 const actor=n.actors[batch.actorId];
 const facts=actor.knowledge.filter(k=>!known.has(k)&&Object.hasOwn(n.world?.facts??{},k)).map(k=>witnessedFact(k,n.world.facts[k]));
 // Bind work to the confirmed player steps, including the realised part
 // of a mixed routine. An occupation receipt alone has no actor identity.
 const practice=steps.filter(x=>x.playerReceipt).flatMap(({requestId})=>{
  const r=n.history[requestId].result;
  return (r.gameplayActivity?.steps??[requestId]).map(k=>n.history[k]);
 });
 return {state:n,result:{status:n===s?'rejected':'committed',stop,...scope(n),location:actor.location,
  ...(books.review?.length?{books:knownWorks(books,steps)}:{}),
  ...(n!==s?{gmGuide,...narrationGrounding(n,batch.actorId,{},practice)}:{}),steps,facts,...(route.omitted.length?{omitted:route.omitted}:{})}};
}
function knownWorks(books,steps){
 const committed=new Set(steps.filter(x=>x.status==='committed').map(x=>x.requestId));
 return books.review.filter(x=>committed.has(x.receipt));
}
// Read back only exact committed requests. Never infer the reason an
// uncommitted suffix stopped, or claim the latest scene is the old scene.
// No new batch journal: each ordinary receipt supplies its revision span.
export function reconcileGmBatch(s,batch,principal){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 if(!gmAuthorized(s,principal))throw Error('unauthorized GM batch');
 const prepared=prepareBatch(s,batch,true),{books,single}=prepared;
 batch=prepared.batch;
 batchIds(s,batch);
 const commands=[],pending=[],route=routeTurn(batch.steps);
 let revision=batch.expectedRevision,missing=false;
 for(const step of batch.steps){
  const q={...step.action,expectedRevision:revision};
  const recorded=Object.hasOwn(s.history,q.requestId);
  const decision=route.decide(step);
  if(decision==='omit'&&!missing){
   if(recorded)throw Error('batch branch conflict');
   route.omit(step);continue;
  }
  if(decision==='stop'&&recorded)throw Error('batch dependency conflict');
  if(!recorded){missing=true;pending.push(q.requestId);continue;}
  if(missing)throw Error('noncontiguous batch receipts');
  const author=gmAuthoring.has(q.intent),npcDecision=directNpc(s,q,step.principal),direct=author||npcDecision;
  commands.push({q,principal:direct?'gm':step.principal,direct,author,npcDecision,options:step.options});
  const plan=passagePlan(s,step,batch.actorId);
  if(JSON.stringify(plan&&{viewer:batch.actorId,...plan})!==JSON.stringify(s.history[q.requestId].passage))
   throw Error('batch passage conflict');
  const roster=x=>x===undefined?null:JSON.stringify(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0));
  const practice=s.history[q.requestId].practice;
  if(roster(step.practiceWith)!==roster(practice?.explicit?practice.roster:undefined))throw Error('batch practice roster conflict');
  const receipt=s.history[q.requestId].result;
  route.committed(step,receipt);
  if(!direct&&!receipt.gameplayActivity&&!receipt.gameplaySpan)throw Error('legacy gameplay receipt lacks exact batch span');
  if(!direct&&receipt.gameplaySpan&&receipt.gameplaySpan.worldTurns!==(step.options?.worldTurns??1))throw Error('batch world-turn budget conflict');
  revision=direct?receipt.revision:receipt.gameplayActivity?.endRevision??receipt.gameplaySpan.endRevision;
 }
 if(single&&commands.length===1)throw Error('incomplete GM attempt');
 const confirmed=reconcileGmSteps(s,principal,commands);
 // Verify the span of each confirmed exchange, including responses
 // that landed before the original action. A wrong starting revision
 // must fail the original request check above first.
 const steps=commands.map(({q,author,npcDecision},i)=>{
  const receipt=s.history[q.requestId].result;
  const exchange=receipt.combat?.exchange??receipt.nativeExchange;
  const responses=exchange?(exchange.reactions?.length??1):0;
  if(receipt.revision!==q.expectedRevision+responses+1)throw Error('batch receipt revision mismatch');
  const entry=s.history[q.requestId];
  const report=stepReport(q,author,npcDecision,confirmed[i],entry,batch.actorId,s.history);
  if(batch[scenePlan]&&receipt.check)report.reading={outcome:receipt.check.outcome,band:receipt.check.band};
  if(entry.passage)report.passage=passageReview(s,batch.actorId,q.requestId,entry.passage.focus);
  return report;
 });
 if(single&&steps.length)compactAuthoring(steps);
 return {status:steps.length?'confirmed':'unconfirmed',committed:steps.length,requested:batch.steps.length,steps,endRevision:revision,currentRevision:s.revision,unconfirmedRequests:pending,...(books.review?.length?{books:knownWorks(books,steps)}:{}),...(route.omitted.length?{omitted:route.omitted}:{})};
}
// Conditional durable providers use the existing snapshot/replace contract.
// One mechanical batch, one replacement, and no second resolution even if
// the provider loses its acknowledgement. No new journal or save owner.
export async function executeGmBatch(provider,batch){
 const snapshot=await provider.read();
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const s=decode(snapshot.text,batch.campaignId),out=withParsedHistory(s,()=>runGmBatch(s,batch));
 if(out.state===s)return out.result;
 const {before,after,digest:expected}=prepareWrite(snapshot,out.state);
 try{await provider.replace(snapshot.revision,before,after);}catch{/* reconcile the prepared state, never reroll */}
 const {text}=await provider.read();
 // The exact candidate already passed final validation. Reformatted or
 // otherwise different bytes must go through a new decode and comparison.
 if(text!==after&&digest(decode(text,batch.campaignId))!==expected)throw Error('batch publication unconfirmed; retain original requests and reconcile');
 return out.result;
}
// Read-only chat presentation. Never call the action resolver to recover a
// missing panel. An exact request is the only source of historical changes.
export function gmPanel(s,{actorId,selection={},presentation={},batch}){
 if(!id(actorId)||!object(presentation)||!object(selection))throw Error('invalid panel request');
 const {panel}=presentation;
 if(panel==='scene'||panel==='records'||panel==='origin-record'){
  const read=panel==='origin-record'?{records:['personal']}:selection;
  return renderChatPanel(compactScene(s,actorId,read),presentation);
 }
 if(panel==='archive')return renderChatPanel(null,presentation);
 if(!['receipt','method','renewal'].includes(panel)||batch?.actorId!==actorId)throw Error('invalid receipt request');
 const result=reconcileGmBatch(s,batch,'gm');
 const current=panel==='renewal'&&result.endRevision===s.revision?renewalStatus(s,actorId):undefined;
 return renderChatPanel(result,{...presentation,current});
}
function renewalStatus(s,actorId){
 return compactScene(s,actorId,{records:['character','resources','martial','arcane','runic','soul','dimensional',
   'transmutation','covenant','mysticism','godhood','injuries','justice-condition','combat-condition']});
}
// A bounded first look for the trusted chat operator. Keep the complete
// result available privately. Never crop a warning, a receipt or a preview.
function turnReport(result){
 const {gmGuide,grounding,steps,...head}=result;
 if(!steps)return head;
 // Do not echo an entire manuscript into the model's context. The
 // private result retains every new fact and every receipt for inspection.
 if(head.books&&head.facts?.some(f=>f.passage)){
  head.facts=head.facts.filter(f=>!f.passage);
  head.sectionCount=result.facts.length-head.facts.length;
 }
 const view=steps.map(step=>{
  const registered=step.world?.registered;
  if(!registered)return step;
  const entries=Object.entries(registered).filter(([,v])=>!Array.isArray(v)||v.length);
  return {...step,world:{...step.world,registered:Object.fromEntries(entries)}};
 });
 const report={...head,steps:view};
 if(JSON.stringify(report).length<=12000)return report;
 const {facts,...meta}=head;
 return {...meta,review:'Read the full affected steps and facts in result.json before narration.',
  factCount:facts?.length,steps:view.map(({requestId,status,receiptRevision,success,reason,activity,social,continuation,reading})=>({
   requestId,status,receiptRevision,success,reason,reading,activityStop:activity?.stop,outcome:social?.outcome,continuation
  }))};
}
function lockedBatch(path,batch,staging=false,capture){
 const operation=(s,q,p,openingAuthoring,group)=>{
  if(staging&&!gmAuthorized(s,p))throw Error('unauthorized GM turn');
  const out=withParsedHistory(s,()=>resolveBatch(s,q,group));
  if(capture)capture(s.actors[q.actorId].location,out.state);
  return out;
 };
 return lockedGmTransaction(path,batch,'gm',operation);
}
export function lockedHostBatch(path,batch,principal){
 if(principal!=='gm')throw Error('unauthorized GM batch');
 return lockedBatch(path,batch,true);
}

// Trusted snapshots only. Keep the full public projection for arbitrary
// callers of gmPanel and any selected records.
function heading(s,actorId){
 if(!id(actorId)||!s.actors[actorId]||s.actors[actorId].agency)throw Error('invalid scene reader');
 return sceneHeading(s,s.actors[actorId].controller,actorId);
}
function presentationPlan(x){
 if(!object(x)||Object.keys(x).some(k=>!['receipt','scene','sceneAfter'].includes(k))||
    x.receipt!==undefined&&(!object(x.receipt)||!['method','receipt','renewal'].includes(x.receipt.panel??'method')||
     ['current','afterReceiptRevision'].some(k=>Object.hasOwn(x.receipt,k)))||
    x.scene!==undefined&&(!object(x.scene)||!id(x.sceneAfter)||x.scene.panel!==undefined&&x.scene.panel!=='scene')||
    x.sceneAfter!==undefined&&!x.scene)throw Error('invalid turn presentation');
 // Validate player-facing annotations before preparing a real candidate.
 if(x.scene)renderChatPanel({locationName:'Place'},{...x.scene,panel:'scene'});
}
function turnPanels(s,origin,batch,result,{receipt={},scene,sceneAfter}){
 const {actorId,expectedRevision:afterReceiptRevision}=batch;
 const options={panel:'method',...receipt,afterReceiptRevision};
 const parts=[];
 try{
  if(options.panel==='renewal'&&result.stop==='complete')options.current=renewalStatus(s,actorId);
  parts.push(renderChatPanel(result,options));
 }catch{
  parts.push(renderChatPanel(result,{panel:'receipt',afterReceiptRevision}));
 }
 // A same-region arrival needs a named, confirmed anchor. Never present
 // a planned destination after a stop, omitted step or unsuccessful gate.
 if(result.stop==='complete'){
  const arrived=scene&&result.steps.some(x=>x.requestId===sceneAfter&&x.status==='committed'&&(x.success===true||x.world));
  if(arrived||origin!==result.location){
   const view=heading(s,actorId);
   if(view.locationName||arrived&&scene.place)parts.push(renderChatPanel(view,{...(arrived?scene:{}),panel:'scene'}));
  }
 }
 return parts.filter(Boolean).join('\n\n');
}

// Library staging is local only. The caller publishes the original filename
// with an optimistic version check. Never edit the source, retry a batch,
// replace a prior stage or use a private report as a save.
export function stageTurn(source,campaignId,directory,batch,presentation={}){
 return stageLocal(source,campaignId,directory,batch,presentation);
}
function stageLocal(source,campaignId,directory,batch,presentation={},retain){
 presentationPlan(presentation);
 if(!id(campaignId)||batch?.campaignId!==campaignId||!id(batch.actorId)||!Number.isSafeInteger(batch.expectedRevision))
  throw Error('invalid turn scope');
 if(!lstatSync(source).isFile()||!source.endsWith('.json')||['request.json','result.json'].includes(basename(source)))
  throw Error('invalid turn source');
 const file=join(directory,basename(source));
 mkdirSync(directory,{mode:0o700});
 const remember=(name,data)=>writeFileSync(join(directory,name),JSON.stringify(data),{flag:'wx',mode:0o600});
 remember('request.json',batch);
 // Local save publication is an atomic rename. Copy one complete snapshot
 // and run the same protected transaction against this isolated candidate.
 copyFileSync(source,file,constants.COPYFILE_EXCL);
 let origin,final;
 const result=withTransactionLock(file,()=>lockedBatch(file,batch,true,(from,s)=>{origin=from;final=s;}));
 remember('result.json',result);
 // Keep the validated result private. Bind it to the exact bytes the
 // transaction wrote, never to a later untrusted read of the staging path.
 if(retain&&result.status==='committed')retain(final);
 const preview=result.status==='committed'?
  turnPanels(final,origin,batch,result,presentation):'';
 return {report:turnReport(result),preview};
}
function printTurn(report,preview){
 console.log(JSON.stringify(report));
 if(preview)process.stdout.write(preview);
}
function stageRequest(path,campaignId,directory,input,retain){
 if(object(input?.batch)&&Object.keys(input).some(k=>!['batch','presentation'].includes(k)))throw Error('ambiguous turn request');
 return object(input?.batch)?stageLocal(path,campaignId,directory,input.batch,input.presentation,retain):
  stageLocal(path,campaignId,directory,input,undefined,retain);
}
// One lightweight read for a specific question. The ordinary opening
// brief is still the source of full scene grounding and private guidance.
export function focusTurn(s,{actorId,lookup,book,guide,nameCheck,portrayal,...other}){
 if(Object.keys(other).length||!gmAuthorized(s,'gm')||!id(actorId)||!Object.hasOwn(s.actors,actorId)||
    s.actors[actorId].agency||currentRulesReason(s))throw Error('invalid focus');
 const a=s.actors[actorId],health=a.living?.health;
 if(Array.isArray(guide?.commands)&&guide.commands.some(c=>c?.book)){
  const plan=expandBooks(s,{actorId,expectedRevision:s.revision,commands:guide.commands});
  guide={...guide,commands:plan.batch.commands};
 }
 return {actorId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,...scope(s),location:a.location,
  ...(health?{hp:health.hp,stamina:health.stamina}:{}),
  ...(lookup!==undefined?{recall:focusedRecall(s,actorId,lookup)}:{}),
  ...(nameCheck===undefined?{}:{nameCheck:checkFamilyName(s,actorId,nameCheck)}),
  ...(portrayal===undefined?{}:{portrayal:gmContext(s,'gm',actorId,{portrayal}).portrayal}),
  ...(book!==undefined?{book:deskView(s,actorId,book)}:{}),
  ...(guide!==undefined?{guide:taskGuide(s,actorId,guide)}:{})};
}
function readRequest(s,mode,input){
 if(mode==='focus')return {report:focusTurn(s,input)};
 if(mode==='brief'){
  const {actorId,selection,presentation}=input;
  if(presentation!==undefined&&presentation?.panel!=='scene')throw Error('invalid opening panel');
  const report=turnBrief(s,actorId,selection);
  return {report,preview:presentation?renderChatPanel(heading(s,actorId),presentation):''};
 }
 if(mode==='panel'){
  const {actorId,presentation,selection}=input;
  return {preview:presentation?.panel==='scene'&&selection===undefined?
    renderChatPanel(heading(s,actorId),presentation):gmPanel(s,input)};
 }
 if(mode==='reconcile')return {report:reconcileGmBatch(s,input,'gm')};
 throw Error('invalid session mode');
}
// Optional trusted, local, line-oriented host. Cache exactly one decoded
// read. No campaign state can escape by reference. A staged turn always
// takes a fresh lock and cannot become the source through this interface.
export function createGmSession(path,campaignId){
 if(!id(campaignId)||!lstatSync(path).isFile())throw Error('invalid session source');
 let cached,s,pending;
 return function request(message){
  const {mode,request,directory}=structuredClone(message);
  if(!lstatSync(path).isFile())throw Error('invalid session source');
  const bytes=mode==='turn'&&pending===undefined?null:readFileSync(path);
  if(pending!==undefined){
   if(bytes.equals(pending.bytes)){
    cached=bytes;
    s=pending.state;
    pending=undefined;
   }
   else if(mode!=='reconcile')throw Error('publication pending: confirm or reconcile before continuing');
  }
  if(mode==='turn'){
   const staged=stageRequest(path,campaignId,directory,request,state=>{
    pending={state,bytes:Buffer.from(JSON.stringify(state))};
    if(!pending.bytes.equals(readFileSync(join(directory,basename(path)))))throw Error('staged candidate changed');
   });
   return structuredClone(staged);
  }
  if(!cached?.equals(bytes)){
   s=decode(bytes.toString('utf8'),campaignId);
   cached=bytes;
  }
  return structuredClone(readRequest(s,mode,request));
 };
}
async function session(path,campaignId){
 const {createInterface}=await import('node:readline');
 const run=createGmSession(path,campaignId);
 for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  try{console.log(JSON.stringify(run(JSON.parse(line))));}
  catch(e){console.log(JSON.stringify({error:e.message}));}
 }
}
// Reuse the existing kernel guard and lockedTransaction publication. A batch
// publishes once, and the same journal contains every ordinary action receipt.
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [root,campaignId,mode,directory]=process.argv.slice(2);
 if(!id(campaignId))throw Error('invalid campaign');
 const supplied=lstatSync(root).isFile();
 const path=supplied?root:join(realpathSync(root),campaignId+'.json');
 if(!lstatSync(path).isFile()||supplied&&['batch','locked'].includes(mode))throw Error('invalid campaign file');
 if(mode==='session'){
  await session(path,campaignId);
 }else if(mode==='turn'){
  const {report,preview}=stageRequest(path,campaignId,directory,JSON.parse(readFileSync(0,'utf8')));
  printTurn(report,preview);
 }else if(['brief','panel','reconcile','focus'].includes(mode)){
  const {report,preview}=readRequest(decode(readFileSync(path,'utf8'),campaignId),mode,JSON.parse(readFileSync(0,'utf8')));
  if(mode==='panel')process.stdout.write(preview);
  else printTurn(report,preview);
 }else if(mode==='batch'||mode==='locked'){
  const batch=JSON.parse(readFileSync(0,'utf8'));
  const run=()=>lockedBatch(path,batch);
  console.log(JSON.stringify(mode==='batch'?withTransactionLock(path,run):run()));
 }else if(mode==='context'){
  const {actorId,selection}=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(inspectGmContext({text:readFileSync(path,'utf8')},campaignId,'gm',actorId,selection)));
 }else if(mode==='scene'){
  const {actorId,selection}=JSON.parse(readFileSync(0,'utf8'));const s=JSON.parse(readFileSync(path,'utf8'));if(!id(actorId)||s.campaignId!==campaignId)throw Error('invalid scene');console.log(JSON.stringify(compactScene(s,actorId,selection)));
 }else throw Error('invalid mode');
}
