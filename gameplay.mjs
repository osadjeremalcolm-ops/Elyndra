import {focusRequest} from './technique-requirements.mjs';
import {settlementView} from './territorial-settlement.mjs';
import {annalsView} from './political-annals.mjs';
import {warView} from './war-actions.mjs';
import {defenceView} from './defence-actions.mjs';
import {diplomacyView} from './diplomatic-actions.mjs';
import {territorialNotice} from './territorial-conditions.mjs';
import {courtView} from './court-actions.mjs';
import {estateView} from './estate-actions.mjs';
import {settlementProfile,communityAt} from './settlement-development.mjs';
import {projectView} from './settlement-projects.mjs';
import {jurisdictionView} from './political-geography.mjs';
import {spendingPower} from './economic-circulation.mjs';
import {withParsedHistory} from './campaign-history.mjs';
import {registryView} from './world-registry.mjs';
import {routineTask} from './physical-health.mjs';
import {resistanceView} from './contextual-checks.mjs';
import {disclosedName} from './character-presentation.mjs';
import {personalJusticeChanges} from './justice.mjs';
import {localContractChanges} from './institutional-contracts.mjs';
// Trusted campaign host: one player action plus a bounded number of autonomous
// turns, committed atomically via the existing provider revision contract.
import {decodeCurrent as decode,digest,prepareWrite} from './cloud-adapter.mjs';
import {currentRulesReason,createGameplayOperations,eligibleGameplay as eligible,readGameplayReceipt,resolveEncounter,resolveWithinTime,settlePractice,resolveScheduledNpcTurn,waitDuration,contextualRoutineTarget,validSustained,view,gameplayPerspectiveData,gameplaySceneData,gameplayReceiptData,gmReceiptData,nativeProgressionReport,inspectCombatComposition,inspectOriginalFormula,inspectNativeManifestation,inspectNativeApplications,inspectSpellApplications,inspectFormulaShare,inspectFormulaOffers,inspectSpellApplication,inspectOriginalTechnique,inspectOriginalRunic,inspectRunicApplication,inspectTechniqueApplication,inspectSoulMethod,inspectSoulMethodApplication,inspectSoulStudy,inspectSpatialMethod,inspectSpatialMethodApplication,inspectSpatialStudy,inspectGenesisMethod,inspectGenesisMethodApplication,inspectGenesisStudy,inspectMysticMethod,inspectMysticMethodApplication,inspectMysticStudy,inspectCovenantMethod,inspectCovenantReuse,inspectDivineMethod,inspectDivineMethodApplication,continuityOptions,inspectPatronageActions,inspectCivicOrders,inspectOrganisationAction,inspectLocalActions,inspectOriginalPhysical as physicalOptions,inspectOriginalManuscript as manuscriptOptions,inspectWorkshop as workshopOptions} from './engine.mjs';
import {careerView} from './professions.mjs';
import {partyView,canWitnessParty,partyAttack,partyAftermath} from './adventurer-contracts.mjs';
import {familyDependents,personalBonds,familyPlans,restrictedTitle} from './families.mjs';
import {validDialogue} from './dialogue.mjs';
import {eventView} from './world-events.mjs';
import {activeCombatGuard,activeControl} from './combat.mjs';
import {activeRecovery} from './combat-timing.mjs';
import {contextualWindows,gameplayActionWindows as actionWindows,withWorkshopRecord,practisedMethodName} from './system-windows.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
function budget(value){if(!Number.isSafeInteger(value)||value<0||value>5)throw Error('invalid world turn budget');return value;}
function sceneAddress(s,actorId,world){
 // The location ID remains the routing key. A link alone does not disclose
 // the destination's name. Use a known fact about it, or a linked account
 // which actually names it (for instance the character's own biography).
 const location=s.actors[actorId].location,place=s.world?.entities?.[location];
 const named=place&&world.facts.some(f=>f.kind==='fact'&&(f.entityId===location||
  f.text.includes(place.name)&&s.world.entities[f.entityId]?.links.some(x=>x.kind==='entity'&&x.id===location)));
 return named?{locationName:place.name}:{};
}
function projection(s,actorId,principal,selection={},data=gameplaySceneData(s,actorId,principal)){
 const v=data.view,world=data.world,location=s.actors[actorId].location;
 const address=sceneAddress(s,actorId,world),named=Object.hasOwn(address,'locationName');
 const community=settlementProfile(s,location,actorId);
 if(community?.district){
  const project=projectView(s,communityAt(s,location));
  if(project)community.project=project;
 }
 const noble=restrictedTitle(s,actorId);
 const academies=(v.memberships??[]).filter(x=>s.world?.entities?.[x.id]?.kind==='academy');
 return {campaignId:s.campaignId,actorId,rulesVersion:s.rulesVersion,revision:s.revision,time:s.time,location,...address,...(world.date?{date:world.date}:{}),status:contextualWindows(named?{...v,...address}:v,{...selection,noble,academies,actorId,community,settlementHearing:settlementView(s,actorId),annals:annalsView(s,actorId),war:warView(s,actorId),defence:defenceView(s,actorId),diplomacy:diplomacyView(s,actorId),territory:territorialNotice(s,actorId),court:courtView(s,actorId),estates:estateView(s,actorId),jurisdiction:jurisdictionView(s,actorId),purchasingPower:spendingPower(s,actorId,data.local?.options),localOptions:data.local?.options,administration:data.administration}),facts:world.facts,...(v.background?{background:v.background}:{}),...(v.persona?{persona:v.persona}:{}),conversation:v.localConversation??[],recentDialogue:v.recentDialogue??[],...(v.socialObligations?.length?{obligations:v.socialObligations}:{}),...(v.personalBonds?.length?{personalBonds:v.personalBonds}:{}),...(v.familyPlans?.length?{familyPlans:v.familyPlans}:{}),...(v.familyDependents?.length?{familyDependents:v.familyDependents}:{}),...(v.socialParents?.length?{socialParents:v.socialParents}:{}),...(v.socialChildren?.length?{socialChildren:v.socialChildren}:{}),...(v.mentorships?.length?{mentorships:v.mentorships}:{}),...(v.mentorshipOptions?.length?{mentorshipOptions:v.mentorshipOptions}:{}),...(v.party?.length?{party:v.party}:{}),...(v.partyInvitations?.length?{partyInvitations:v.partyInvitations}:{}),...(v.localExpeditions?.length?{expeditions:v.localExpeditions}:{}),...(v.partyExpenses?.length?{partyExpenses:v.partyExpenses}:{})};
}
// Local queries already have the parsed campaign. Use the same engine
// inspectors as provider queries, without serialising the world to text.
// Every entry calls a validating, actor-scoped engine read.
export const stateReaders=Object.freeze({
 inspectGameplay:(s,a,p,selection)=>projection(s,a,p,selection),
 inspectCombat(s,a,p){
  const v=view(s,a,p);
  return {revision:s.revision,time:s.time,options:v.combatOptions??[],recovery:v.combatRecoveryOptions??[],...(v.combatOpenings?{combatOpenings:v.combatOpenings}:{})};
 },
 inspectContinuity:(s,a,p)=>({revision:s.revision,time:s.time,...continuityOptions(s,a,p)}),
 selectContinuityPerspective(s,a,p,destination){
  const {data,continuity}=gameplayPerspectiveData(s,a,p,destination);
  return {actorId:destination,...projection(s,destination,p,undefined,data),continuity};
 },
 inspectProgression:nativeProgressionReport,
 inspectManifestation:(s,a,p,expression,discipline='arcane')=>inspectNativeManifestation(s,a,p,discipline,expression),
 inspectPhysicalDesign:(...args)=>withWorkshopRecord(physicalOptions(...args)),
 inspectManuscriptDesign:manuscriptOptions,
 inspectWorkshop:(...args)=>withWorkshopRecord(workshopOptions(...args)),
 inspectCivic:inspectCivicOrders,
 inspectOrganisation:inspectOrganisationAction,
 inspectPatronage:inspectPatronageActions,
 inspectLocalGameplay:inspectLocalActions,
 inspectRunicDesign:inspectOriginalRunic,
 inspectTechniqueDesign:inspectOriginalTechnique,
 inspectFormula:inspectOriginalFormula,
 inspectShareFormula:inspectFormulaShare,
 inspectOfferedFormulas:inspectFormulaOffers,
 inspectMartialApplication:inspectTechniqueApplication,
 inspectInscriptionApplication:inspectRunicApplication,
 inspectNativeUses:inspectNativeApplications,
 inspectApplications:inspectSpellApplications,
 inspectApplication:inspectSpellApplication,
 inspectComposition:inspectCombatComposition,
 inspectSoulDesign:inspectSoulMethod,
 inspectSoulApplication:inspectSoulMethodApplication,
 inspectSoulLearning:inspectSoulStudy,
 inspectSpatialDesign:inspectSpatialMethod,
 inspectSpatialApplication:inspectSpatialMethodApplication,
 inspectSpatialLearning:inspectSpatialStudy,
 inspectGenesisDesign:inspectGenesisMethod,
 inspectGenesisApplication:inspectGenesisMethodApplication,
 inspectGenesisLearning:inspectGenesisStudy,
 inspectMysticDesign:inspectMysticMethod,
 inspectMysticApplication:inspectMysticMethodApplication,
 inspectMysticLearning:inspectMysticStudy,
 inspectDivineDesign:inspectDivineMethod,
 inspectDivineApplication:inspectDivineMethodApplication,
 inspectCovenantDesign:inspectCovenantMethod,
 inspectCovenantApplication:inspectCovenantReuse
});

// Keep the existing snapshot API and strict current-rule decoder for
// callers outside the gateway. No state is retained between reads.
const fromSnapshot=read=>(snapshot,campaignId,principal,actorId,...args)=>
 read(decode(snapshot.text,campaignId),actorId,principal,...args);
export const inspectGameplay=fromSnapshot(stateReaders.inspectGameplay);
export const inspectCombat=fromSnapshot(stateReaders.inspectCombat);
export const inspectContinuity=fromSnapshot(stateReaders.inspectContinuity);
export const selectContinuityPerspective=fromSnapshot(stateReaders.selectContinuityPerspective);
export const inspectProgression=fromSnapshot(stateReaders.inspectProgression);
export const inspectManifestation=fromSnapshot(stateReaders.inspectManifestation);
export const inspectPhysicalDesign=fromSnapshot(stateReaders.inspectPhysicalDesign);
export const inspectManuscriptDesign=fromSnapshot(stateReaders.inspectManuscriptDesign);
export const inspectWorkshop=fromSnapshot(stateReaders.inspectWorkshop);
export const inspectCivic=fromSnapshot(stateReaders.inspectCivic);
export const inspectOrganisation=fromSnapshot(stateReaders.inspectOrganisation);
export const inspectPatronage=fromSnapshot(stateReaders.inspectPatronage);
export const inspectLocalGameplay=fromSnapshot(stateReaders.inspectLocalGameplay);
export const inspectRunicDesign=fromSnapshot(stateReaders.inspectRunicDesign);
export const inspectTechniqueDesign=fromSnapshot(stateReaders.inspectTechniqueDesign);
export const inspectFormula=fromSnapshot(stateReaders.inspectFormula);
export const inspectShareFormula=fromSnapshot(stateReaders.inspectShareFormula);
export const inspectOfferedFormulas=fromSnapshot(stateReaders.inspectOfferedFormulas);
export const inspectMartialApplication=fromSnapshot(stateReaders.inspectMartialApplication);
export const inspectInscriptionApplication=fromSnapshot(stateReaders.inspectInscriptionApplication);
export const inspectNativeUses=fromSnapshot(stateReaders.inspectNativeUses);
export const inspectApplications=fromSnapshot(stateReaders.inspectApplications);
export const inspectApplication=fromSnapshot(stateReaders.inspectApplication);
export const inspectComposition=fromSnapshot(stateReaders.inspectComposition);
export const inspectSoulDesign=fromSnapshot(stateReaders.inspectSoulDesign);
export const inspectSoulApplication=fromSnapshot(stateReaders.inspectSoulApplication);
export const inspectSoulLearning=fromSnapshot(stateReaders.inspectSoulLearning);
export const inspectSpatialDesign=fromSnapshot(stateReaders.inspectSpatialDesign);
export const inspectSpatialApplication=fromSnapshot(stateReaders.inspectSpatialApplication);
export const inspectSpatialLearning=fromSnapshot(stateReaders.inspectSpatialLearning);
export const inspectGenesisDesign=fromSnapshot(stateReaders.inspectGenesisDesign);
export const inspectGenesisApplication=fromSnapshot(stateReaders.inspectGenesisApplication);
export const inspectGenesisLearning=fromSnapshot(stateReaders.inspectGenesisLearning);
export const inspectMysticDesign=fromSnapshot(stateReaders.inspectMysticDesign);
export const inspectMysticApplication=fromSnapshot(stateReaders.inspectMysticApplication);
export const inspectMysticLearning=fromSnapshot(stateReaders.inspectMysticLearning);
export const inspectDivineDesign=fromSnapshot(stateReaders.inspectDivineDesign);
export const inspectDivineApplication=fromSnapshot(stateReaders.inspectDivineApplication);
export const inspectCovenantDesign=fromSnapshot(stateReaders.inspectCovenantDesign);
export const inspectCovenantApplication=fromSnapshot(stateReaders.inspectCovenantApplication);
export const inspectInstitutions=inspectCivic;
// One coherent player-scoped snapshot for a freeform narrative turn.
export function inspectScene(snapshot,campaignId,principal,actorId,selection){
 return inspectSceneState(decode(snapshot.text,campaignId),principal,actorId,selection);
}
function sceneViewer(s,principal,actorId){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 if(typeof actorId!=='string'||!own(s.actors,actorId)||s.actors[actorId].agency||s.actors[actorId].controller!==principal)throw Error('unauthorized');
}
// A scene panel needs only the known place name and local calendar. The
// host supplies its freshly decoded or just validated state. Do not build
// the full action catalogue or expose registry facts in this projection.
export function sceneHeading(s,principal,actorId){
 sceneViewer(s,principal,actorId);
 const world=registryView(s,principal,actorId);
 return {...sceneAddress(s,actorId,world),...(world.date?{date:world.date}:{})};
}
// The local GM already has a parsed state. Use the same validated scene
// reader without serialising and decoding the entire campaign again.
export function inspectSceneState(s,principal,actorId,selection){
 sceneViewer(s,principal,actorId);
 const data=gameplaySceneData(s,actorId,principal,{local:true,scene:selection?.scene,compositions:selection?.compositions});
 const current=projection(s,actorId,principal,selection,data),local=data.local;
 // Select existing specialised inspectors rather than creating another
 // catalogue. Input-bearing alternatives (such as separate judicial cases)
 // retain their exact action payload, rather than collapsing by target.
 const mergeOptions=extra=>{
  const key=x=>JSON.stringify([x.intent,x.targetId,x.inputs??null]),options=[...local.options],seen=new Set(options.map(key));
  for(const x of extra){const k=key(x);if(seen.has(k))continue;seen.add(k);options.push(x);}
  return options;
 };
 // A registered response may already cover a live offer, in which
 // case the engine does not need to generate a second composition.
 const responds=x=>{
  if(x.kind!=='control'||!['spare','capture','pin','maintain','escape','surrender','release'].includes(x.mode))return false;
  const other=x.inputs?.composition?.control?.opponent??s.targets[x.targetId]?.combat?.opponent;
  return !!other&&(data.view.combatHold?.opponent===other||data.view.combatSurrenderOffers?.some(y=>y.opponent===other));
 };
 if(selection?.scene==='combat'||selection?.scene==='aftermath'){
  // The scene already contains the authorised, planner-checked view.
  // Expose its ready personal actions without a second inspection or
  // a bespoke combat target. The ordinary transaction still rechecks
  // the selected action against the current revision and condition.
  const recovery=(data.view.combatRecoveryOptions??[]).filter(x=>x.ready).map(x=>({...x,name:x.kind.replaceAll('-',' ')+(x.site?' · '+x.site:'')}));
  const combat=(data.view.combatOptions??[]).filter(x=>x.ready&&
   (selection.scene==='combat'||responds(x)))
   .map(x=>({...x,intent:'attempt',name:x.description}));
  const key=x=>JSON.stringify([x.intent,x.targetId,x.inputs??null]);
  const options=new Map(local.options.map(x=>[key(x),x]));
  for(const x of [...combat,...recovery,...(data.compositions??[]),...(data.ancestry??[])]){
   const k=key(x),prior=options.get(k);
   options.set(k,prior?{...prior,...x,name:prior.name??x.name}:x);
  }
  const openings=selection.scene==='combat'&&data.view.combatOpenings;
  return {...current,options:[...options.values()],...(openings?{combatOpenings:openings}:{})};
 }
 if(selection?.scene==='administration'){
  const {options:civic,institutionalOptions,militaryOptions,judicialOptions,...administration}=data.administration;
  const named=x=>({...x,name:x.description??x.name??x.kind??x.intent});
  const options=mergeOptions([...civic,...institutionalOptions,...militaryOptions,...judicialOptions].map(named));
  return {...current,options,administration};
 }
 if(selection?.scene==='training'){
  // Keep specialised prices alongside local descriptions and preserve
  // alternatives with distinct action inputs.
  const key=x=>JSON.stringify([x.intent,x.targetId,x.inputs??null]);
  const options=new Map(local.options.map(x=>[key(x),x]));
  for(const x of [...data.training,...(data.ancestry??[])]){
   const k=key(x),prior=options.get(k);
   options.set(k,prior?{...x,...prior}:x);
  }
  return {...current,options:[...options.values()],...(data.manifestations?{manifestations:data.manifestations}:{})};
 }
 if(selection?.scene==='divine'){
  const {patronage,continuity,divineTraining}=data;
  const options=mergeOptions([...patronage.options,...continuity.options,...divineTraining].map(x=>{
   const name=x.kind.replaceAll('-',' '),subject=x.subject===undefined?'':' · '+String(x.subject).replaceAll('-',' ');
   return {...x,name:x.label??name[0].toUpperCase()+name.slice(1)+subject};
  }));
  return {...current,options,continuity:{links:continuity.links}};
 }
 // The compact scene can show a live restraint or surrender even when
 // the full combat record is closed. Keep the response inputs with it.
 const responses=(data.view.combatOptions??[]).filter(x=>x.ready&&responds(x))
  .map(x=>({...x,intent:'attempt',name:x.description}));
 return {...current,options:responses.length?mergeOptions(responses):local.options};
}
export function prepareGameplay(snapshot,q,principal,options){
 const plan=turnOptions(q,options);
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const {before:s,out}=parsedTurns.snapshot(snapshot.text,q,principal,plan);
 const obsolete=currentRulesReason(out.state);if(obsolete)return {kind:'result',result:{status:'rejected',reason:obsolete}};
 if(out.state===s)return {kind:'result',result:out.result};
 // Only the provider's atomic replacement can make the batch authoritative.
 return prepareWrite(snapshot,out.state);
}
// Both provider and locked local transports share the same mechanical batch.
// No serialized provider snapshot or digest is required inside the local lock.
// A newly incapacitated or physically restrained player needs a fresh GM
// decision before further sequential world turns. Existing restraints do
// not suppress independent responses to subsequent permitted dialogue.
function lostPhysicalFreedom(before,after,a){
 const prior=before.actors[a],current=after.actors[a];
 if(prior.living?.health.hp>0&&current.living?.health.hp===0)return true;
 const old=prior.combatHold,hold=current.combatHold;
 return !!hold&&hold.until>after.time&&(!old||old.until<=before.time||old.holder!==hold.holder||(old.phase??'grappled')!==(hold.phase??'grappled'));
}
// A local decision addressed to this person can change their plans.
// Preserve the offer, never the officer's goals, private vote or account.
export function localInstitutionChanges(before,after,who,receipt,targetId=receipt.npcAction?.targetId){
 const changes=localContractChanges(before,after,who);
 const target=before.targets[targetId],p=receipt.political,x=receipt.institution;
 if(!receipt.success||!target||own(target,'secret')||target.location!==before.actors[who].location||(!p&&!x))return changes;
 const id=p?.org??x?.id,org=after.organisations?.[id];
 if(!org)return changes;
 const name=after.world.entities[id].name;
 const add=(decision,role)=>changes.push({revision:receipt.revision,name,decision,...(role?{title:org.roles[role].title}:{})});
 if(p){
  const prior=before.politics?.nominations[id];
  if(p.kind==='nominate-successor'&&p.incoming===who)add('Office offered',after.politics.nominations[id].leadRole);
  if(p.kind==='cancel-succession'&&prior?.incoming===who)add('Nomination withdrawn');
  if(prior?.outgoing===who&&p.kind==='accept-succession')add('Office transferred',org.members[who].role);
  if(prior?.outgoing===who&&p.kind==='reject-succession')add('Succession declined');
 }else{
  if(x.kind==='appoint'&&x.subject===who)add('Appointment',x.appointedRole);
  const offer=org.recruitment?.[x.offer];
  if(offer?.subject===who){
   if(x.kind==='invite-member')add('Membership offered',offer.role);
   if(x.kind==='revoke-recruitment')add('Offer withdrawn');
   if(x.kind==='end-employment')add('Employment ended');
  }else if(offer?.from===who){
   if(x.kind==='accept-recruitment')add('Offer accepted',offer.role);
   if(x.kind==='decline-recruitment')add('Offer declined');
  }
 }
 return changes;
}
function applyGameplay(s,q,principal,worldTurns,completeBy,bounded=false,opening,practiceWith){
 if(!eligible(s,q,principal))return {state:s,result:{status:'rejected',reason:'gameplay-scope'}};
 // A player-authorised reflection is an existing zero-time identity
 // transaction, not an autonomous world turn or an extra opportunity.
 if(q.intent==='persona-reflect')worldTurns=0;
 // A budget of zero suppresses optional follow-ups only. An earlier
 // reaction belongs to this exchange, even in a manually sequenced batch.
 const first=opening?opening(completeBy):completeBy!==undefined?resolveWithinTime(s,q,principal,completeBy,true,worldTurns>0):resolveEncounter(s,q,principal);
 if(first.state===s)return first;
 let n=first.state;
 const justice=personalJusticeChanges(s,n,q.actorId);
 const institutions=localContractChanges(s,n,q.actorId,first.result);
 // An authorised skip ends at its first actual material interruption,
 // including one caused by the player's own action. Ordinary interactive
 // actions retain their established autonomous follow-up cadence.
 let interruption=first.interruption??(lostPhysicalFreedom(s,n,q.actorId)?'danger':(bounded||first.result.waiting?.period)?activityInterruption(s,n,q,first.result):null);
 if((justice.length||institutions.length)&&!first.requiresEncounter){
  if(justice.length)n.history[q.requestId].result.gameplayJustice=justice;
  if(institutions.length)n.history[q.requestId].result.gameplayInstitutions=institutions;
  interruption??='changed-circumstances';
 }
 // A one-second interactive pause is provisional until the same scheduler
 // actually commits the due response. No second goal selection or roll.
 const unsafePause=()=>({state:s,result:{status:'rejected',reason:'period-not-quiet'}});
 if(interruption)return first.requiresEncounter?unsafePause():{state:n,result:first.result,interruption};
 // A local combat exchange must not be stretched by unrelated serial
 // off-screen work. Leave that work due for ordinary world passage.
 if(first.requiresEncounter)worldTurns=Math.max(1,worldTurns);
 const encounterOnly=!!(first.requiresEncounter||first.result.combat||first.result.nativeExchange||activeCombatGuard(s,q.actorId)||activeControl(s,q.actorId)||activeRecovery(s,q.actorId));
 const incoming=[],control=[],opposed=[],partyChanges=[],services=[],deferred=new Map(),occupied=new Map();
 // An ordinary purchase or shift owns its own duration. A due background
 // job can share that interval, never append hours to the customer's day.
 if(s.economy?.circulation&&!encounterOnly&&['buy','sell','work','enterprise','bequeath','inherit'].includes(q.intent))completeBy=n.time;
 // Practice shares the scene clock. Schedule independent work that fits
 // and retain deferred progress. A borrowed pen must not acquire a long
 // serial shift from elsewhere. Mandatory encounter responses still run.
 if(!encounterOnly&&(first.result.rehearsal||first.result.check?.method?.kind==='drill'))completeBy=n.time;
 if(first.calendarActors){
  completeBy=n.time;
  for(const id of first.calendarActors)occupied.set(id,{calendar:true});
 }
 if(worldTurns&&!encounterOnly&&q.intent.startsWith('cultivate-')){
  n=settlePractice(s,n,q,practiceWith);
  const lesson=n.history[q.requestId].practice;
  if(lesson){
   // Reserve the people actually working. Background activity may run
   // concurrently, but never lengthen the group's shared interval.
   completeBy=n.time;
   for(const pupil of lesson.pupils)if(pupil.stamp||pupil.sessions)occupied.set(pupil.actorId,{practice:true});
  }
 }
 for(let i=first.worldTurnsUsed??0;i<worldTurns;i++){
  // The first available follow-up serves the present scene; any extra
  // budget remains in global due order. No second world clock or queue.
  const parallel=n.time===first.state.time&&n.time>s.time;
  if(n.history[q.requestId].result.waiting?.period?.boundary||completeBy!==undefined&&n.time>=completeBy&&!parallel)break;
  const coarse=first.result.waiting?.period||first.result.sustained;
  const out=resolveScheduledNpcTurn(n,'world',{...(encounterOnly?{focusActor:q.actorId,encounterOnly}:i===(first.worldTurnsUsed??0)?{focusActor:q.actorId}:{}),...(parallel?{parallelBefore:s,parallelFocus:q.actorId,deferred,occupied}:{}),completeBy,...(coarse?{calendarPassage:first.result.elapsed,calendarActor:q.actorId}:{})});
  if(!out){if(first.requiresEncounter&&i===0)return unsafePause();break;}
  if(out.state===n||out.result.status!=='committed')throw Error('scheduled world action rejected');
  // Only impacts on the player are observable here. Do not expose remote
  // NPC actions, attacker statistics, private goals or unseen combatants.
  const combat=out.result.combat,impacts=combat?.kind==='area'?combat.impacts:combat?.kind==='strike'?[combat]:[];
  for(const x of impacts)if(x.opponent===q.actorId)incoming.push({revision:out.result.revision,hit:x.hit,damage:x.damage,...(x.injury?{injury:true}:{}),...(x.incapacitated?{incapacitated:true}:{}),...(x.fatal?{fatal:true}:{}) ,...(x.reflection?{reflection:structuredClone(x.reflection)}:{})});
  // A physical contest directed at the player is observable even when
  // no HP is lost. Preserve the original receipt without revealing the
  // assailant's private goals, rolls, reserves or remote actions.
  if(combat?.kind==='control'&&combat.opponent===q.actorId)control.push({revision:out.result.revision,mode:combat.mode,established:combat.established,...(combat.phase?{phase:combat.phase}:{}),...(combat.until!==undefined?{until:combat.until}:{}),...(combat.acceptedSurrender?{acceptedSurrender:true}:{}),...(combat.disarmed?{disarmed:combat.disarmed}:{}),...(combat.severedGuard?{severedGuard:combat.severedGuard}:{}),...(combat.vitalTransfer?{vitalTransfer:{drained:combat.vitalTransfer.drained}}:{}),...(combat.displacement?{displacement:structuredClone(combat.displacement)}:{})});
  // A witnessed companion departure, arrival or withdrawal can change
  // the player's intended activity without changing their own location.
  // Report only established agreements and locally observable transitions.
  if(out.result.movement||out.result.social?.party||out.result.death||combat||out.result.npcAction?.intent==='treat')
   partyChanges.push(...localPartyChanges(n,out.state,q.actorId,out.result));
  // An actual completed personal commitment can be observed by its local
  // beneficiary. Never announce a remote service or another person's promise.
  const service=out.result.commitment;
  if(service?.kind==='fulfilled'&&service.beneficiary===q.actorId&&out.state.actors[service.promisor]?.location===out.state.actors[q.actorId].location)
   services.push({revision:out.result.revision,name:disclosedName(out.state,q.actorId,service.promisor),target:service.target,intent:service.intent,late:service.late});
  // A local NPC can initiate a contest through its own goals. Project
  // only the player's resistance from that exact transaction.
  if(out.result.check?.opposed&&!own(out.state.targets[out.result.check.targetId],'secret')){
   const h=Object.values(out.state.history).find(h=>h.result===out.result);
   const ownSide=h&&resistanceView(h,q.actorId);
   if(ownSide)opposed.push(ownSide);
  }
  const decision=combat?.kind==='control'&&combat.established&&combat.opponent===q.actorId&&
   ['surrender','spare','release','escape'].includes(combat.mode);
  justice.push(...personalJusticeChanges(n,out.state,q.actorId,out.result.justice));
  institutions.push(...localInstitutionChanges(n,out.state,q.actorId,out.result));
  interruption=lostPhysicalFreedom(n,out.state,q.actorId)||partyDanger(partyChanges)?'danger':
   decision||partyChanges.some(x=>x.status==='aftermath')||opposed.length||justice.length||institutions.length?'changed-circumstances':
   (bounded||first.result.waiting?.period)?activityInterruption(n,out.state,{...q,targetId:undefined},{gameplayIncoming:incoming,gameplayControl:control,gameplayParty:partyChanges,gameplayService:services}):null;
  n=out.state;if(interruption)break;
 }
 // Persist the scoped follow-up on the original receipt inside the same
 // atomic write. Reconciliation cannot attach later or unrelated attacks.
 // The player transaction already owns this elapsed time. Persist only
 // unfinished scheduler credit, never a second receipt, cost or roll.
 for(const [id,credit] of deferred){
  const routine=n.actors[id]?.agency?.routine;
  if(routine?.nextAt===credit.nextAt&&n.time===credit.through){
   const {nextAt,...pending}=credit;routine.pending=pending;
  }
 }
 if(incoming.length)n.history[q.requestId].result.gameplayIncoming=incoming;
 if(control.length)n.history[q.requestId].result.gameplayControl=control;
 if(opposed.length)n.history[q.requestId].result.gameplayResistance=opposed;
 if(partyChanges.length)n.history[q.requestId].result.gameplayParty=partyChanges;
 if(services.length)n.history[q.requestId].result.gameplayService=services;
 if(justice.length)n.history[q.requestId].result.gameplayJustice=justice;
 if(institutions.length)n.history[q.requestId].result.gameplayInstitutions=institutions;
 // Carry the first material interruption to the enclosing activity. A
 // comparison of the final state with the step's opening state may hide
 // a change (for example, healing followed by a separate injury).
 return {state:n,result:first.result,...(interruption?{interruption}:{})};
}
// An explicitly authorised routine activity is only a bounded series of
// ordinary transactions. Each step retains its own costs, roll, time, NPC
// follow-up and receipt. No new action law, clock or progression owner.
// Extended batches require an explicit elapsed-time ceiling. A sequence
// lists the additional routine actions after the original exact request.
// This is a transport bound, not a new time or activity owner.
function supportInputs(intent,p){return intent==='interact'&&p?.purpose==='support-child'&&validDialogue(p);}
function activityPlan(q,n,maxSeconds,sequence){
 const limit=maxSeconds===undefined?5:48;
 if(!Number.isSafeInteger(n)||n<1||n>limit)throw Error('invalid activity count');
 if(sequence===undefined)return {count:n,sequence};
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
 if(maxSeconds===undefined||!Array.isArray(sequence)||sequence.length<1||sequence.length>=limit||!Array.from(sequence).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>['intent','targetId','inputs'].includes(k))&&own(x,'intent')&&own(x,'targetId')&&id(x.intent)&&id(x.targetId)&&(!own(x,'inputs')||supportInputs(x.intent,x.inputs))))throw Error('invalid activity sequence');
 const count=n*(sequence.length+1);if(count>limit)throw Error('invalid activity count');
 // A repeated mixed plan is a bounded recurring routine, not a new
 // action. Expand the exact authorised order before hashing or resolving.
 const first={intent:q.intent,targetId:q.targetId,...(q.inputs!==undefined?{inputs:q.inputs}:{})};
 return {count,sequence:Array.from({length:n},()=>[first,...sequence]).flat().slice(1)};
}
function routineRequest(q,step){if(!step)return q;const {inputs,...base}=q;return {...base,...step};}
function activityDuration(n){if(n!==undefined&&(!Number.isSafeInteger(n)||n<1))throw Error('invalid activity duration');}
function repeatableActivity(s,q){
 if(q.intent==='wait')return waitDuration(q)!==null&&!own(s.targets,q.targetId);
 const t=s.targets[q.targetId]??contextualRoutineTarget(s,q);if(!t||t.location!==s.actors[q.actorId].location)return false;
 // Only direct, explicitly funded child provision is a repeatable social
 // action. The family owner rechecks parentage, age, knowledge and funds.
 if(supportInputs(q.intent,q.inputs))return t.social?.kind==='greet'&&t.social.npc===q.inputs.child&&Object.keys(t).every(k=>['location','progress','social'].includes(k));
 // The native sustained planner owns the complete safety and cost check,
 // including qualified academy affiliation, sponsorship expiry and finite
 // cultivation aids. Do not reject those lawful exercises at the host.
 if(validSustained(q))return own(t,q.intent.slice(10));
 if(q.inputs!==undefined&&!focusRequest(q))return false;
 // Distinct one-use tasks can share a budgeted sequence. Never reuse a spent target.
 if(q.intent==='attempt')return routineTask(t)&&t.context.actorId===q.actorId&&t.context.uses===1;
 if(q.intent==='rest')return t.healthCare?.kind==='rest'&&Object.keys(t).every(k=>['location','progress','healthCare'].includes(k));
 // Only established, ordinary internal exercises. The native owner still
 // checks each cost, capacity, proof and prerequisite. No automatic proofs,
 // enrollments, openings, petitions, external applications or breakthroughs.
 const native={martial:['condition','circulate','refine-pathway','study-technique'],soul:['meditate','stabilize','study-perception','study-resonance','study-refinement'],arcane:['study-principle','practice-spell','circulate','stabilize'],runic:['study-glyph','study-manual-glyph'],dimensional:['study','recover','stabilize'],transmutation:['study','nourish','generate-charge','regulate'],covenant:['study','resonate','regulate'],mysticism:['prepare-rite'],godhood:['draw-essence']};
 if(typeof q.intent==='string'&&q.intent.startsWith('cultivate-')){
  const key=q.intent.slice(10);if(!own(native,key))return false;
  const p=t[key],m=s[key==='soul'?'souls':key==='godhood'?'divineFirmaments':key]?.[q.actorId];
  return !!p&&!!m&&p.law===m.law&&native[key].includes(p.kind)&&Object.keys(t).every(k=>['location','progress',key].includes(k));
 }
 const p=t.profession;
 return ['work','apprentice'].includes(q.intent)&&p?.kind===q.intent&&Object.keys(t).every(k=>['location','progress','profession','affiliation'].includes(k))&&Object.keys(p).every(k=>['kind','profession','minimumCP','cost','seconds','dc','cp','uses','requiresSkills','requiresQualifications','requiresKnowledge','wage','fee','employer','reputation','skill','minimumMastery','development','minimumReputation','specialisation','mentor','recognition','premium','legacyHall','practice'].includes(k))&&!t.affiliation?.objective;
}
function recognition(s,a){
 // A newly usable specialty or a public distinction may arrive without
 // changing the practitioner's general title. Stop the routine at that point.
 return JSON.stringify(careerView(s,a,false).career?.map(c=>[
  c.profession,c.title,c.skills,c.qualifications,c.specialisations,c.recognitions,c.distinctions
 ])??[]);
}
// Only statuses known to this character and relevant to their location
// can interrupt the skip. Remote undiscovered events are not revealed.
function localEvents(s,a){return JSON.stringify((eventView(s,a).worldEvents??[]).filter(x=>x.location===s.actors[a].location).map(x=>[x.id,x.status]));}
// Known local changes to shared work or its physical consequences can
// interrupt a time skip. Do not announce the performer, private results,
// remote tasks or an explicitly chosen action's own completion.
export function localContextualChange(before,after,actorId,chosenTarget){
 const actor=before.actors[actorId],current=after.actors[actorId];
 if(actor.location!==current.location)return false;
 const known=new Set(actor.knowledge);
 // Reuse only within this comparison. Keep controller changes distinct
 // and let the existing planner decide availability, costs and disclosure.
 let available,oldMarket,newMarket,currentOptions,stocks;
 const currentOffers=principal=>{
  if(principal!==current.controller)return inspectLocalActions(after,actorId,principal).options;
  return currentOptions??=inspectLocalActions(after,actorId,principal).options;
 };
 const stockChanged=vendor=>{
  stocks??=new Map();
  if(!stocks.has(vendor))stocks.set(vendor,JSON.stringify(before.goods?.stocks?.[vendor])!==JSON.stringify(after.goods?.stocks?.[vendor]));
  return stocks.get(vendor);
 };
 // A real local opportunity can disappear or become affordable when
 // another actor works or trades. Compare only disclosed feasible offers,
 // never reveal remote inventory or private employer balances.
 const marketChanged=(id)=>{
  const offers=options=>new Map(options.filter(x=>['work','apprentice','qualify','buy','sell'].includes(x.intent)).map(x=>[x.targetId,[x.intent,x.price,x.quantity,x.wage,x.fee,x.lot?.item]]));
  oldMarket??=offers(inspectLocalActions(before,actorId,actor.controller).options);
  newMarket??=offers(currentOffers(actor.controller));
  return JSON.stringify(oldMarket.get(id))!==JSON.stringify(newMarket.get(id));
 };
 for(const [id,t] of Object.entries(before.targets)){
  if(t.location!==actor.location||t.secret||id===chosenTarget)continue;
  const next=after.targets[id];
  if(!next)continue;
  if(t.travel?.requiresCompletion&&t.travel.requiresCompletion!==chosenTarget&&(!t.travel.knowledge||known.has(t.travel.knowledge))){
   const k=t.travel.requiresCompletion;
   if(before.targets[k].progress===0&&after.targets[k].progress>0)return true;
  }
  const p=t.profession,g=t.goods;
  if((p||['buy','sell'].includes(g?.kind))&&(!t.opportunity||known.has(t.opportunity.knowledge))&&
   (p&&(p.uses!==next.profession?.uses||t.opportunity?.uses!==next.opportunity?.uses||before.economy?.balances?.[p.employer]!==after.economy?.balances?.[p.employer])||
    g&&(g.uses!==next.goods?.uses||stockChanged(g.vendor)||before.economy?.balances?.[g.vendor]!==after.economy?.balances?.[g.vendor]))&&marketChanged(id))return true;
  const c=t.context,o=t.opportunity,dependency=c?.requiresCompletion;
  // Independent work can unlock a disclosed personal task without opening a
  // road. Reuse the ordinary local-action planner to avoid interrupting for
  // private, expired, unaffordable or otherwise infeasible opportunities.
  if(dependency&&dependency!==chosenTarget&&(!own(c,'actorId')||c.actorId===actorId)&&c.uses>0&&next.context?.uses>0&&c.requiresKnowledge.every(k=>known.has(k))&&(!o||o.intent==='attempt'&&known.has(o.knowledge)&&next.opportunity?.uses>0)&&before.targets[dependency]?.progress===0&&after.targets[dependency]?.progress>0){
   available??=new Set(currentOffers(current.controller).filter(x=>x.intent==='attempt').map(x=>x.targetId));
   if(available.has(id))return true;
  }
  if(c&&o?.intent==='attempt'&&!own(c,'actorId')&&known.has(o.knowledge)&&c.requiresKnowledge.every(k=>known.has(k))&&o.uses>0&&next.opportunity.uses===0)return true;
 }
 return false;
}
function personalMilestones(s,a){
 return JSON.stringify({dependents:familyDependents(s,a).map(x=>x.child),bonds:personalBonds(s,a).map(x=>[x.id,x.status]),plans:familyPlans(s,a).map(x=>[x.id,x.status])});
}
export function personalMilestoneChanged(before,after,a){return personalMilestones(before,a)!==personalMilestones(after,a);}
const partyDanger=changes=>changes?.some(x=>x.status==='combat');
// The observer knows which companion was attacked. Keep identities,
// private resources and the underlying opposed rolls out of the record.
function witnessedImpact(c,id){
 if(!partyAttack(c))return;
 const hit=c.kind==='area'?c.impacts.find(x=>x.opponent===id):c.opponent===id?c:null;
 if(!hit)return;
 if(hit.interrupted)return 'interrupted';
 if(c.kind==='control'){
  if(!c.established)return 'resisted';
  return c.phase??({'disarm':'disarmed','displace-intent':'displaced','sever-guard':'guard-broken','devour-vital':'drained'})[c.mode]??'restrained';
 }
 return hit.fatal?'killed':hit.incapacitated?'incapacitated':hit.injury||hit.architectureTrauma?'wounded':!hit.hit?'missed':hit.damage?'struck':'protected';
}
function localPartyChanges(before,after,a,result){
 const {revision,combat,npcAction}=result;
 const prior=partyView(before,a),current=partyView(after,a),changes=[];
 const visible=canWitnessParty(before,a);
 const aftermath=visible&&combat?.opponent!==a&&!after.targets[npcAction?.targetId]?.secret?
  new Map(partyAftermath(result,npcAction?.intent)):null;
 for(const p of prior){
  const x=current.find(x=>x.agreement===p.agreement);
  // Read the agreement before impact. At zero HP it is no longer in
  // the active view, which is different from a voluntary withdrawal.
  const outcome=p.together&&visible&&witnessedImpact(combat,p.other);
  if(outcome)changes.push({revision,name:p.name,status:'combat',outcome});
  else if(p.together&&aftermath?.has(p.other))changes.push({revision,name:p.name,status:'aftermath',outcome:aftermath.get(p.other)});
  const ended=!x&&p.together&&after.actors[a].living.health.hp&&after.actors[p.other].living.health.hp;
  const status=ended?'agreement-ended':visible&&x&&p.together!==x.together?(x.together?'arrived':'departed'):null;
  if(status)changes.push({revision,name:p.name,status});
 }
 for(const x of current)if(x.together&&!prior.some(p=>p.agreement===x.agreement)){
  // Recovery from incapacitation makes an existing companion active
  // again. It does not establish a new travelling agreement.
  if(aftermath?.get(x.other)==='treated')changes.push({revision,name:x.name,status:'aftermath',outcome:'treated'});
  else if(result.social?.party?.kind==='accepted')changes.push({revision,name:x.name,status:'agreement-established'});
 }
 return changes;
}
function activityInterruption(before,after,q,r){
 const a=before.actors[q.actorId],b=after.actors[q.actorId];
 if(r.success===false)return 'failed-action';
 if(r.gameplayIncoming?.length||r.gameplayControl?.length||partyDanger(r.gameplayParty)||r.combat||r.nativeExchange||r.death||r.health?.incapacitated||b.living?.health.hp<a.living?.health.hp||JSON.stringify(b.living?.health.injuries)!==JSON.stringify(a.living?.health.injuries))return 'danger';
 if(r.waiting?.period?.boundary||r.sustained?.stop==='period-boundary')return 'period-boundary';
 if(r.gameplayJustice?.length||r.gameplayInstitutions?.length)return 'changed-circumstances';
 if(personalMilestoneChanged(before,after,q.actorId))return 'personal-milestone';
 if(r.occupation?.mentorship||r.trainingMentorship)return 'mentorship-completed';
 if(r.gameplayParty?.length||r.gameplayService?.length||localContextualChange(before,after,q.actorId,q.targetId))return 'changed-circumstances';
 if(b.location!==a.location||b.knowledge.length!==a.knowledge.length||r.discovery||r.worldEvents?.length||localEvents(before,q.actorId)!==localEvents(after,q.actorId)||r.commitment||r.institutionalContract||r.occupation?.skillDegrees||recognition(before,q.actorId)!==recognition(after,q.actorId))return 'changed-circumstances';
 return null;
}
function activityDigest(sequence){return sequence===undefined?undefined:digest(sequence.map(x=>[x.intent,x.targetId,...(x.inputs?[['support-child',x.inputs.child,x.inputs.amount,x.inputs.utterance]]:[])]));}
function activityMatches(r,count,worldTurns,maxSeconds,sequenceDigest){
 const activity=r.gameplayActivity;
 return activity?activity.requested===count&&activity.worldTurns===worldTurns&&activity.maxSeconds===maxSeconds&&activity.sequenceDigest===sequenceDigest:count===1&&maxSeconds===undefined&&sequenceDigest===undefined;
}
function applyRequestedGameplay(s,q,principal,worldTurns,repeat,maxSeconds,sequence,opening,practiceWith){
 const reject=reason=>({state:s,result:{status:'rejected',reason}});
 const obsolete=currentRulesReason(s);if(obsolete)return reject(obsolete);
 if(!eligible(s,q,principal))return reject('gameplay-scope');
 const sequenceDigest=activityDigest(sequence);
 const previous=own(s.history,q.requestId)?s.history[q.requestId].result:null;
 if(previous){
  if(!activityMatches(previous,repeat,worldTurns,maxSeconds,sequenceDigest))return reject('activity-conflict');
  return applyGameplay(s,q,principal,worldTurns,undefined,false,opening,practiceWith);
 }
 // Calendar-scale waiting is only an explicitly budgeted, ordinary world
 // activity; the GM may not silently opt out of autonomous follow-ups.
 if([q,...(sequence??[])].some(x=>waitDuration(x)>3600)&&(maxSeconds===undefined||worldTurns===0))return reject('period-budget');
 if(validSustained(q)&&(repeat!==1||sequence!==undefined||maxSeconds===undefined||worldTurns===0))return reject('sustained-budget');
 if(repeat===1&&maxSeconds===undefined){
  const out=applyGameplay(s,q,principal,worldTurns,undefined,false,opening,practiceWith);
  if(out.state!==s&&out.result.status==='committed')out.state.history[q.requestId].result.gameplaySpan={worldTurns,endRevision:out.state.revision};
  return out;
 }
 if(q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return reject('scope');
 if(q.expectedRevision!==s.revision)return reject('revision');
 if(maxSeconds!==undefined&&maxSeconds>Number.MAX_SAFE_INTEGER-s.time)return reject('overflow');
 const completeBy=maxSeconds===undefined?undefined:s.time+maxSeconds;
 if(!repeatableActivity(s,q)||sequence?.some(x=>!repeatableActivity(s,routineRequest(q,x))))return reject('activity-not-routine');
 const ids=Array.from({length:repeat},(_,i)=>i===0?q.requestId:'activity-'+digest([q.campaignId,q.requestId,i]));
 if(ids.some(id=>own(s.history,id)))return reject('activity-conflict');
 let n=s,stop=maxSeconds===undefined?'completed':'step-limit';const steps=[];
 for(let i=0;i<repeat;i++){
  const request={...routineRequest(q,i>0&&sequence?sequence[i-1]:undefined),requestId:ids[i],expectedRevision:i===0?q.expectedRevision:n.revision};
  if(!repeatableActivity(n,request)){stop='activity-unavailable';break;}
  if(completeBy!==undefined&&n.time>=completeBy){stop='time-limit';break;}
  const out=applyGameplay(n,request,principal,worldTurns,completeBy,true,i===0?opening:undefined,practiceWith);
  if(out.state===n){if(!steps.length)return out;stop=out.result.reason??'activity-unavailable';break;}
  const receipt=out.state.history[request.requestId].result;
  const reason=out.interruption??activityInterruption(n,out.state,request,receipt)??(receipt.sustained?.stop==='requested'?'sustained-complete':receipt.sustained?.stop);
  n=out.state;steps.push(ids[i]);
  if(reason){stop=reason;break;}
  if(completeBy!==undefined&&n.time>=completeBy){stop='time-limit';break;}
 }
 if(!steps.length)return reject(stop);
 const result=n.history[q.requestId].result;
 result.gameplayActivity={requested:repeat,worldTurns,...(maxSeconds!==undefined?{maxSeconds}:{}),...(sequenceDigest!==undefined?{sequenceDigest}:{}),steps,stop,elapsed:n.time-s.time,endRevision:n.revision};
 return {state:n,result};
}
// Derive the chronicle from the existing committed player receipts. These
// are recorded action deltas, not the final balance or every NPC effect.
function activityTotals(receipts,actorId){
 const sums=new Map();let successful=0,failed=0;
 const add=(key,amount)=>{if(Number.isSafeInteger(amount)&&amount!==0)sums.set(key,(sums.get(key)??0n)+BigInt(amount));};
 for(const r of receipts){
  if(r.success===true)successful++;else if(r.success===false)failed++;
  add('Mana',r.manaDelta);add('Stamina',r.staminaDelta);add('Stamina capacity',r.maxStaminaDelta);add('Health capacity',r.maxHpDelta);
  add('Coins',r.occupation?.coinDelta);
  // Only the action that practised a skill owns its learning. Older
  // manufacture receipts identify the exercised skill but no occupation.
  const study=r.discovery?.practice;
  const p=r.occupation??(study?.actorId===actorId?study:undefined)??r.inventory;
  for(const [skill,x] of Object.entries(p?.mastery??{})){
   const name=practisedMethodName(p,skill)??skill;
   const subject=p.profession?p.profession+' · '+name:name;
   add(subject+' mastery',x.after-x.before);
   add(subject+' SXP earned',x.experience?.earned);
  }
  for(const x of r.gameplayJustice??[])if(x.kind==='collect-fine')add('Coins',-x.fine);
  const gift=r.social?.support;if(gift?.dependent&&gift.from===actorId){add('Coins',-gift.amount);add('Child provision',gift.amount);}
  const m=r.cultivation;if(m){add('Martial · '+m.subject+' conditioning',m.trainingDelta);add('Martial · '+m.subject+' refinement',m.refinementDelta);add('Martial · '+m.subject+' practice',m.practiceDelta);add('Vital Force',m.vitalDelta);}
  const arcane=r.arcaneCultivation;if(arcane){add('Arcane · '+arcane.subject+' study',arcane.studyDelta);add('Arcane · '+arcane.subject+' practice',arcane.practiceDelta);}
  // Each native owner records its own exact paid preparation. Keep
  // subject-specific progress separate, and never add absolute reserves.
  for(const [field,title] of [['soulCultivation','Soul'],['runicCultivation','Runic'],['dimensional','Dimensional'],['transmutation','Genesis'],['covenant','Covenant']]){
   const x=r[field];if(!x?.subject)continue;
   add(title+' · '+x.subject+' study',x.studyDelta);
   add(title+' · '+x.subject+' practice',x.practiceDelta);
  }
  add('Soul units',r.soulCultivation?.suDelta);add('Soul essence',r.soulCultivation?.essenceDelta);
  add('Spatial resonance units',r.dimensional?.sruDelta);
  add('Genesis charge units',r.transmutation?.gcuDelta);
  add('Genesis metabolic reserve',r.transmutation?.metabolicDelta);
  add('Covenant resonance units',r.covenant?.cruDelta);
  add('Sacred charge',r.mysticism?.chargeDelta);
  add('Mysticism · liturgy study',r.mysticism?.liturgyGain);
  add('Divine essence',r.godhood?.deuGained);add('Divine essence',-(r.godhood?.deuSpent??0));
  add('Godhood · firmament alignment',r.godhood?.alignmentGain);
 }
 return {successful,failed,rows:[...sums].filter(([,n])=>n!==0n).map(([label,n])=>({label,value:(n>0n?'+':'')+String(n)}))};
}
function activityReport(s,r,actorId){
 const a=r.gameplayActivity;if(!a)return {};
 const receipts=a.steps.map(id=>s.history[id].result);
 return {activity:{requested:a.requested,completed:a.steps.length,stop:a.stop,elapsed:a.elapsed,...(a.maxSeconds!==undefined?{maxSeconds:a.maxSeconds,remaining:a.maxSeconds-a.elapsed}:{}),endRevision:a.endRevision,totals:activityTotals(receipts,actorId),actions:receipts.map(step=>({receiptRevision:step.revision,success:step.success,action:actionWindows(step)}))}};
}
// The host supplies the chosen disclosed conversation target and explicit
// mechanical purpose. Text is never parsed as commands or used to infer assent.
export function dialogueRequest(q){
 if(!q||typeof q!=='object'||Object.keys(q).some(k=>!['campaignId','actorId','requestId','expectedRevision','rulesVersion','targetId','utterance','purpose','terms','worldTurns','intent'].includes(k))||q.terms!==undefined&&(!q.terms||typeof q.terms!=='object'||Array.isArray(q.terms)||Object.hasOwn(q.terms,'utterance')||Object.hasOwn(q.terms,'purpose')))throw Error('invalid dialogue request');
 return {campaignId:q.campaignId,actorId:q.actorId,requestId:q.requestId,expectedRevision:q.expectedRevision,rulesVersion:q.rulesVersion,intent:'interact',targetId:q.targetId,inputs:{...q.terms,utterance:q.utterance,purpose:q.purpose??'converse'}};
}
export function reconcileGameplay(snapshot,q,principal,options){
 const {state,confirmation}=readGameplayReceipt(snapshot.text,q,principal);
 return reportConfirmed(state,q,options,confirmation);
}
function checkActivityOptions(q,receipt,options){
 if(options!==undefined){
  const {repeat=1,worldTurns=1,maxSeconds,sequence}=options;budget(worldTurns);activityDuration(maxSeconds);const plan=activityPlan(q,repeat,maxSeconds,sequence);
  if(!activityMatches(receipt,plan.count,worldTurns,maxSeconds,activityDigest(plan.sequence)))throw Error('activity-conflict');
 }
}
function receiptReport(s,q,receipt,continuation){
 return {status:'committed',action:actionWindows(receipt),success:receipt.success,receiptRevision:receipt.revision,...activityReport(s,receipt,q.actorId),...(receipt.social?{social:{npcId:receipt.social.npcId,outcome:receipt.social.outcome,...(receipt.social.dialogue?{dialogue:structuredClone(receipt.social.dialogue)}:{}),...(receipt.social.topic?{topic:receipt.social.topic}:{})}}:{}),...(continuation?{continuation}:{})};
}
export function reconcileGameplayState(s,q,principal,options){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 if(!eligible(s,q,principal))throw Error('gameplay-scope');
 return reportConfirmed(s,q,options,gameplayReceiptData(s,q,principal));
}
function reportConfirmed(s,q,options,{receipt,data,continuation}){
 checkActivityOptions(q,receipt,options);
 // A later step can be the first contact in a bounded activity.
 const last=receipt.gameplayActivity?.steps.at(-1);
 const end=last?s.history[last].result:receipt;
 const contact=end.combat||end.nativeExchange||end.gameplayIncoming?.length||end.gameplayControl?.length||partyDanger(end.gameplayParty);
 return {...receiptReport(s,q,receipt,continuation),current:projection(s,q.actorId,s.actors[q.actorId].controller,{scene:contact?'combat':'aftermath'},data)};
}

// Compact GM readback never constructs a current character sheet for an
// old step. Validate the exact activity plan and the original request.
export function reconcileGmSteps(s,principal,commands){
 const confirmed=gmReceiptData(s,principal,commands);
 return confirmed.map(({receipt,continuation},i)=>{
  const {q,principal:owner,direct,options}=commands[i];
  if(direct)return receipt;
  if(!eligible(s,q,owner))throw Error('gameplay-scope');
  checkActivityOptions(q,receipt,options??{});
  return receiptReport(s,q,receipt,continuation);
 });
}

// Called for one new, explicit player step in a trusted batch. The ordinary
// encounter resolver validates its input. The batch validates the resulting
// state before publication. A perspective change needs the ordinary readback.
export function gmPlayerStep(s,q,principal,{worldTurns=1,repeat=1,maxSeconds,sequence}={},practiceWith){
 if(s.campaignId!==q.campaignId)throw Error('campaign mismatch');
 if(own(s.history,q.requestId))return {state:s,result:{status:'rejected',reason:'request-collision'}};
 budget(worldTurns);activityDuration(maxSeconds);
 const plan=activityPlan(q,repeat,maxSeconds,sequence);
 const out=applyRequestedGameplay(s,q,principal,worldTurns,plan.count,maxSeconds,plan.sequence,undefined,practiceWith);
 if(out.result.status!=='committed')return out;
 if(practiceWith!==undefined&&!out.state.history[q.requestId].practice)return {state:s,result:{status:'rejected',reason:'practice-unavailable'}};
 const receipt=out.state.history[q.requestId].result;
 const continuation=receipt.divine?.divineId||receipt.patronage?.incarnation?
  gameplayReceiptData(out.state,q,principal).continuation:undefined;
 return {state:out.state,result:receiptReport(out.state,q,receipt,continuation)};
}
// Adapter for the existing locked local transaction owner. The caller
// holds the same guard as ordinary transact, so no second file writer or
// provider protocol is needed. Return only after the owner persists state.
const play=(s,q,principal,{worldTurns,count,maxSeconds,sequence},first)=>
 applyRequestedGameplay(s,q,principal,worldTurns,count,maxSeconds,sequence,first);
// Only the file and provider paths consume private parses. In-memory callers
// can retain and edit both the opening and the result independently.
const turns=createGameplayOperations(play,localResult);
const parsedTurns=createGameplayOperations(
 (s,...args)=>withParsedHistory(s,()=>play(s,...args)),localResult
);
function turnOptions(q,{worldTurns=1,repeat=1,maxSeconds,sequence}={}){
 budget(worldTurns);activityDuration(maxSeconds);
 return {worldTurns,maxSeconds,...activityPlan(q,repeat,maxSeconds,sequence)};
}
export function lockedGameplayOperation(s,q,principal,options){
 return turns.inMemory(s,q,principal,turnOptions(q,options));
}
export function lockedGameplayTransaction(path,q,principal,options,actorScope){
 return parsedTurns.locked(path,q,principal,turnOptions(q,options),actorScope);
}
function localResult(s,q,principal,out){
 const obsolete=currentRulesReason(out.state);if(obsolete)return {state:s,result:{status:'rejected',reason:obsolete}};
 return {state:out.state,result:out.result.status==='committed'?reconcileGameplayState(out.state,q,principal):out.result};
}
export async function executeGameplay(provider,q,principal,options={}){
 const snapshot=await provider.read(),plan=prepareGameplay(snapshot,q,principal,options);
 if(plan.kind==='result'){
  if(plan.result.status!=='committed')return plan.result;
  return reconcileGameplay(snapshot,q,principal,options);
 }
 try{await provider.replace(plan.revision,plan.before,plan.after);}catch{/* uncertain acknowledgement; reconcile only */}
 return reconcileGameplay(await provider.read(),q,principal,options);
}
