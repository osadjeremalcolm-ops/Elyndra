// Trusted local CLI; never expose directly as a public endpoint.
import {readFileSync, realpathSync, lstatSync, existsSync, mkdtempSync, openSync, writeFileSync, closeSync, fsyncSync, linkSync, rmSync, renameSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {view,validate,currentRulesReason,nextNpcTurn,worldView,continuityActorAllowed} from './engine.mjs';
import {transactLocal} from './transaction-worker.mjs';
import {stateReaders as readState,inspectSceneState,reconcileGameplayState,dialogueRequest} from './gameplay.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {gmContext,gmAuthorized} from './world-registry.mjs';
import {turnBrief} from './turn-brief.mjs';
import {compactScene,reconcileGmBatch} from './gm-turn.mjs';
// Both the local CLI and the authenticated transport use this same dispatch.
export async function dispatchGateway(root,principal,q,{actorScope}={}){
if(!root||!principal||!q||typeof q.campaignId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(q.campaignId)) throw Error('invalid gateway scope');
const directory=realpathSync(root),path=join(directory,q.campaignId+'.json');
// Drafts have a non-campaign filename and never enter ordinary gameplay.
if(['gameplay-world-prepare','gameplay-world-fill','gameplay-world-view','gameplay-world-finalize','gameplay-create'].includes(q.intent)){
 if(principal!=='gm'||actorScope!==undefined)throw Error('invalid world preparation scope');
 const draftPath=join(directory,q.campaignId+'.world-draft.json'),lock=draftPath+'.lock';
 const {prepareStartingWorld,fillStartingWorld,finishStartingWorld}=await import('./starting-world.mjs');
 const {establishedOpeningOptions}=await import('./starting-character.mjs');
 const publish=(file,value,replace=false)=>{
  const temporary=mkdtempSync(join(directory,'.elyndra-new-'));
  try{const candidate=join(temporary,'campaign.json'),f=openSync(candidate,'wx',0o600);
   try{writeFileSync(f,JSON.stringify(value));fsyncSync(f);}finally{closeSync(f);}
   if(replace)renameSync(candidate,file);else linkSync(candidate,file);
   const dir=openSync(directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}
  }finally{rmSync(temporary,{recursive:true,force:true});}
 };
 const read=()=>{const value=JSON.parse(readFileSync(draftPath,'utf8'));if(value.state?.campaignId!==q.campaignId||value.kind!=='elyndra-world-draft')throw Error('invalid world draft scope');validate(value.state);const obsolete=currentRulesReason(value.state);if(obsolete)throw Error(obsolete);return value;};
 const summary=value=>({campaignId:q.campaignId,stage:'world-before-character',filled:value.filled===true,...(value.foundation==='authored'?{foundation:'authored'}:{}),era:value.state.calendars?.common?.era??null,year:value.state.calendars?.common?.year??null,seed:value.worldSeed,revision:value.state.revision,time:value.state.time,actors:Object.keys(value.state.actors).length-1,entities:Object.keys(value.state.world.entities).length,organisations:Object.keys(value.state.organisations??{}).length});
 if(q.intent==='gameplay-world-view'){if(existsSync(path))throw Error('campaign already finalized');const value=read(),s=value.state;return {...summary(value),rulesVersion:s.rulesVersion,characterOptions:establishedOpeningOptions(s),regions:Object.entries(s.world.entities).filter(([,e])=>['kingdom','region','city','settlement','realm','world'].includes(e.kind)).map(([id,e])=>({id,name:e.name,kind:e.kind,summary:e.summary})),population:Object.entries(s.civilianSettlements??{}).map(([id,c])=>({id,location:c.location,population:c.population,resident:c.resident,displaced:c.displaced,allocated:c.allocated,deceased:c.deceased??0,cohorts:c.cohorts})),institutions:Object.keys(s.organisations??{}).map(id=>({id,name:s.world.entities[id]?.name,kind:s.world.entities[id]?.kind,members:Object.keys(s.organisations[id].members).length,treasury:s.economy?.balances[id]})),nativeEnrollments:Object.fromEntries(['martial','arcane','souls','runic','dimensional','transmutation','covenant','mysticism','divineFirmaments'].map(k=>[k,Object.keys(s[k]??{}).filter(id=>id!=='a').map(id=>({id,location:s.actors[id].location}))])),world:gmContext(s,'gm','a',q.selection)};}
 // A draft has one short, exclusive writer. All writes are synchronous
 // inside the lock, never overwrite a published campaign, and keep the
 // draft intact if final selection or native registration is rejected.
 mkdirSync(lock);
 try{
  if(existsSync(path))throw Error('campaign already exists');
  if(q.intent==='gameplay-world-prepare'){
   if(existsSync(draftPath))throw Error('world draft already exists');
   const options=q.worldOptions??{};
   if(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).some(k=>!['seed','worldRegion','detailedWildlife','beastHeritages','physicalEndurance','era','foundation','progressionDifficulty'].includes(k)))throw Error('invalid world options');
   const value=prepareStartingWorld({seed:randomBytes(4).readUInt32LE(0),...(options.foundation==='authored'?{}:{era:'random'}),...options,campaignId:q.campaignId});publish(draftPath,value);return summary(value);
  }
  const value=read();
  if(q.intent==='gameplay-world-fill'){
   const out=fillStartingWorld(value,q.registration);const obsolete=currentRulesReason(out.draft.state);if(obsolete)return {status:'rejected',reason:obsolete};if(out.result.status==='committed'&&out.draft.state.revision!==value.state.revision)publish(draftPath,out.draft,true);
   return {...summary(out.draft),result:out.result};
  }
  if(q.expectedRevision!==value.state.revision)throw Object.assign(Error('world draft revision mismatch'),{code:'DRAFT_CHANGED'});
  if(!value.filled)return {status:'rejected',reason:'world-fill-required'};
  const opts=q.creationOptions,c=opts?.creation;
  if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(opts).some(k=>!['playerName','playerAge','location','region','creation'].includes(k))||
     c.randomize!==true&&(!opts.playerName||!opts.playerAge||!opts.region&&!opts.location||!c.origin&&!c.house&&!c.familyId))
   return {status:'rejected',reason:'creation-submission-required'};
  let initial;
  try{initial=finishStartingWorld(value,opts);}
  catch(e){throw Object.assign(e,{code:'ORIGIN_INVALID'});}
  const result=readState.inspectGameplay(initial,'a','player');
  publish(path,initial);rmSync(draftPath);return result;
 }finally{rmSync(lock,{recursive:true,force:true});}
}
if(!lstatSync(path).isFile()) throw Error('not a regular save');
// Read and check the world under the same lock as publication, including
// the host's selected continuity link. No preliminary world read for writes.
if(q.intent==='gm-batch'){
 const b=q.batch;
 if(principal!=='gm'||actorScope!==undefined||!b||b.campaignId!==q.campaignId||b.actorId!==q.actorId)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 return transactLocal(path,b,principal,{gmBatch:true});
}
if(q.intent==='gameplay-turn'){
 const action=q.action;
 if(!action||action.campaignId!==q.campaignId||action.actorId!==q.actorId)throw Error('invalid gameplay action scope');
 return transactLocal(path,action,principal,{gameplay:true,worldTurns:q.worldTurns,repeat:q.repeat,maxSeconds:q.maxSeconds,sequence:q.sequence},actorScope);
}
if(q.intent==='gameplay-say')return transactLocal(path,dialogueRequest(q),principal,{gameplay:true,worldTurns:q.worldTurns},actorScope);
const s=JSON.parse(readFileSync(path,'utf8'));
if(s.campaignId!==q.campaignId)throw Error('campaign mismatch');
const obsolete=currentRulesReason(s);if(obsolete)return {status:'rejected',reason:obsolete};
if(q.intent==='gm-batch-reconcile'){
 if(principal!=='gm'||actorScope!==undefined||q.batch?.actorId!==q.actorId||q.batch?.campaignId!==q.campaignId)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 return reconcileGmBatch(s,q.batch,principal);
}else if(q.intent==='gm-scene'||q.intent==='gm-brief'){
 // Use the same compact, actor-scoped scene as the trusted local GM CLI.
 // The GM credential does not turn this into a private world-state dump.
 if(actorScope!==undefined||!gmAuthorized(s,principal)||typeof q.actorId!=='string'||!Object.hasOwn(s.actors,q.actorId)||s.actors[q.actorId].agency)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 if(q.intent==='gm-brief'){validate(s);return turnBrief(s,q.actorId,q.selection);}
 return compactScene(s,q.actorId,q.selection);
}
// The selected reader validates this same state. Private GM context has
// no engine inspector of its own, so keep its explicit validation here.
if(actorScope!==undefined&&!continuityActorAllowed(s,actorScope,q.actorId,principal))throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
if(q.intent==='gameplay-scene')return inspectSceneState(s,principal,q.actorId,{records:q.records,hidden:q.hidden,scene:q.scene??'ordinary'});
if(q.intent==='gm-context'){validate(s);return inspectGmContextState(s,principal,q.actorId,q.selection);}
let result;
if(q.intent==='gameplay-reconcile'){
 const action=q.action;if(!action||action.campaignId!==q.campaignId||action.actorId!==q.actorId)throw Error('invalid gameplay action scope');
 result=reconcileGameplayState(s,action,principal,['repeat','maxSeconds','sequence','worldTurns'].some(k=>Object.hasOwn(q,k))?{worldTurns:q.worldTurns??1,repeat:q.repeat??1,maxSeconds:q.maxSeconds,sequence:q.sequence}:undefined);
}
else if(q.intent==='gameplay-patronage')result=readState.inspectPatronage(s,q.actorId,principal);
else if(q.intent==='gameplay-continuity')result=readState.inspectContinuity(s,q.actorId,principal);
else if(q.intent==='gameplay-perspective')result=readState.selectContinuityPerspective(s,q.actorId,principal,q.destination);
else if(q.intent==='gameplay-view')result=readState.inspectGameplay(s,q.actorId,principal);
else if(q.intent==='gameplay-record')result=readState.inspectGameplay(s,q.actorId,principal,{records:q.records,hidden:q.hidden,scene:q.scene??'ordinary'});
else if(q.intent==='gameplay-options')result=readState.inspectLocalGameplay(s,q.actorId,principal);
else if(q.intent==='gameplay-combat')result=readState.inspectCombat(s,q.actorId,principal);
else if(q.intent==='gameplay-composition')result=readState.inspectComposition(s,q.actorId,principal,q.composition);
else if(q.intent==='gameplay-formula')result=readState.inspectFormula(s,q.actorId,principal,q.formula);
else if(q.intent==='gameplay-spell-application')result=readState.inspectApplication(s,q.actorId,principal,q.targetId,q.spell);
else if(q.intent==='gameplay-spell-applications')result=readState.inspectApplications(s,q.actorId,principal);
else if(q.intent==='gameplay-formula-share')result=readState.inspectShareFormula(s,q.actorId,principal,q.share);
else if(q.intent==='gameplay-formula-offers')result=readState.inspectOfferedFormulas(s,q.actorId,principal);
else if(q.intent==='gameplay-native-applications')result=readState.inspectNativeUses(s,q.actorId,principal);
else if(q.intent==='gameplay-native-design'&&(q.design?.responses||q.design?.from?.form==='personal'||q.design?.kind&&q.design.expression)&&['arcane','soul','dimensional','transmutation','runic','mysticism','covenant','martial'].includes(q.discipline)){
 result=readState.inspectManifestation(s,q.actorId,principal,q.design,q.discipline);
}
else if(q.intent==='gameplay-native-design'||q.intent==='gameplay-native-study'||q.intent==='gameplay-native-application'){
 const designs={arcane:readState.inspectFormula,martial:readState.inspectTechniqueDesign,runic:readState.inspectRunicDesign,soul:readState.inspectSoulDesign,dimensional:readState.inspectSpatialDesign,transmutation:readState.inspectGenesisDesign,mysticism:readState.inspectMysticDesign,godhood:readState.inspectDivineDesign,covenant:readState.inspectCovenantDesign};
 const studies={soul:readState.inspectSoulLearning,dimensional:readState.inspectSpatialLearning,transmutation:readState.inspectGenesisLearning,mysticism:readState.inspectMysticLearning};
 const applications={arcane:readState.inspectApplication,martial:readState.inspectMartialApplication,runic:readState.inspectInscriptionApplication,soul:readState.inspectSoulApplication,dimensional:readState.inspectSpatialApplication,transmutation:readState.inspectGenesisApplication,mysticism:readState.inspectMysticApplication,godhood:readState.inspectDivineApplication,covenant:readState.inspectCovenantApplication};
 const map=q.intent==='gameplay-native-design'?designs:q.intent==='gameplay-native-study'?studies:applications;
 if(!Object.hasOwn(map,q.discipline))throw Error('unsupported native inspection');
 const args=q.intent==='gameplay-native-design'||q.intent==='gameplay-native-application'&&q.discipline==='covenant'?[q.design]:q.intent==='gameplay-native-study'?[q.study]:[q.targetId,q.methodId];
 result=map[q.discipline](s,q.actorId,principal,...args);
}
else if(q.intent==='gameplay-progression')result=readState.inspectProgression(s,q.actorId,principal);
else if(q.intent==='gameplay-institutions')result=readState.inspectCivic(s,q.actorId,principal);
else if(q.intent==='gameplay-organisation')result=readState.inspectOrganisation(s,q.actorId,principal,q.targetId,q.operation,q.inputs);
else if(q.intent==='gameplay-workshop')result=readState.inspectWorkshop(s,q.actorId,principal,q.targetId,q.materials);
else if(q.intent==='gameplay-physical-design'||q.intent==='gameplay-manuscript-design'){
 const inspect=q.intent==='gameplay-physical-design'?readState.inspectPhysicalDesign:readState.inspectManuscriptDesign;
 result=inspect(s,q.actorId,principal,q.design,q.materials);
}
else if(typeof q.intent==='string'&&q.intent.startsWith('gameplay-'))throw Error('unknown gameplay command');
else result=q.intent==='world-view'?worldView(s,principal,q.actorId):q.intent==='next-npc'?nextNpcTurn(s,principal):q.intent==='view'?view(s,q.actorId,principal):transactLocal(path,q,principal);
return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [root,principal]=process.argv.slice(2);
 console.log(JSON.stringify(await dispatchGateway(root,principal,JSON.parse(readFileSync(0,'utf8')))));
}
