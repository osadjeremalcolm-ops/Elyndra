import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,createStartingWorld} from './starting-world.mjs';
import {validate,resolve,resolveWithinTime,view,currentFixture,inspectCombatComposition,inspectNpcCombatPreparation} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {historicalDimensional,dimensionalBreakthroughDifficulty,prepareDimensional,dimensionalStudyThroughput,dimensionalView,dimensionalFoundationStructures} from './dimensional.mjs';
import {historicalGenesis,genesisBreakthroughDifficulty,prepareTransmutation,genesisStudyThroughput,transmutationView,genesisFoundationStructures} from './transmutation.mjs';
import {historicalCovenant,covenantBreakthroughDifficulty,prepareCovenant,covenantView,covenantPreparationLearning,covenantStudyThroughput} from './covenant.mjs';
import {historicalGodhood,godhoodBreakthroughDifficulty,prepareGodhood,godhoodView,godhoodPreparationLearning,godhoodStudyThroughput} from './godhood.mjs';
import {historicalMysticism,mysticismBreakthroughDifficulty,prepareMysticism,mysticismView,mysticismPreparationLearning,mysticismStudyThroughput} from './mysticism.mjs';
import {historicalSoul,prepareSoul,soulStudyThroughput,prepareAppliedSoulInsight,soulBreakthroughDifficulty,soulView,developHistoricalSoul,prepareSoulAccess} from './soul.mjs';
import {historicalMC01,meridians,meridianRefinementBenchmark,meridianPracticeCap} from './martial-mc01.mjs';
import {prepareMartial,applyMartial,martialBreakthroughDifficulty,martialCapacity} from './martial.mjs';
import {martialPreparationLearning,martialInternalPractice} from './martial-refinement.mjs';
import {prepareTechniqueUse,applyTechniqueUse} from './martial-depth.mjs';
import {nativeOffense,nativeBodilyForce} from './combat-offense.mjs';
import {prepareCombat,reactionPressure,combatView,manifestationResistance} from './combat.mjs';
import {embodiedCapability,embodiedVitality,intrinsicDurability} from './native-durability.mjs';
import {growEmbodiedHealth,growEndurance,naturalRecovery} from './physical-health.mjs';
import {dimensionalAscension} from './dimensional-refinement.mjs';
import {soulAscension} from './soul-refinement.mjs';
import {genesisAscension} from './transmutation-refinement.mjs';
import {arcaneStudyThroughput,historicalArcane,developHistoricalArcane,arcaneBreakthroughDifficulty,prepareArcane,prepareArcaneUse,arcaneView,arcanePreparationSeconds,arcanePreparationLearning,spellPracticeRequired,arcaneCirclePrinciple} from './arcane.mjs';
import {runicStudyThroughput,runicPreparationLearning,runicPracticeCost,patternPracticeRequired,runicOrderStudy} from './runic-refinement.mjs';
import {runicBreakthroughDifficulty,prepareRunic} from './runic.mjs';
import {soulStudyRequired,applySpiritualWard,soulCombatCondition} from './soul-refinement.mjs';
import {nativeEvasion,deliveryPrecision} from './native-combat-delivery.mjs';
import {recoveryDefinition,recoveryUrgency,recoveryAddressesFailure,recoveryFundingOpportunity,fundingCeiling,observedProtectivePreparation,blockedRecoveryPrerequisites} from './combat-endurance.mjs';
import {advanceMastery,professionalMasteryCost,nativeLesson,professionalGoalDependency} from './professions.mjs';
import {tacticalAdjustment,combatAwareness} from './npc-combat.mjs';

// The GM chooses each action in the scene. These are normal resolver calls,
// not a duel simulator or an autonomous choice/score modification.
function gmSceneAction(state,actorId,requestId,intent,targetId,inputs){
 const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId,intent,targetId,...(inputs?{inputs}:{})};
 const out=resolve(state,q,'gm');
 assert.equal(out.result.status,'committed',JSON.stringify({actorId,targetId,result:out.result}));
 assert.ok(out.state.time>state.time);
 validate(out.state);
 const replay=resolve(out.state,q,'gm');
 assert.equal(replay.state,out.state);assert.deepEqual(replay.result,out.result);
 return out;
}

function registeredCombatPrice(state,id,targetId,resource,minimum,principal='gm'){
 const {combatOptions}=principal==='gm'?inspectNpcCombatPreparation(state,id,principal):view(state,id,principal);
 const quote=combatOptions.find(x=>x.targetId===targetId);
 assert.ok(quote?.ready,JSON.stringify({id,targetId,quote}));
 const amount=quote.expenditure.find(entry=>entry.resource===resource)?.amount;
 assert.ok(amount>=minimum,JSON.stringify({minimum,resource,quote}));
 return amount;
}

// On independent copies of the same earned encounter, the GM's quote
// must pay exactly once. One unit short must leave the entire decision
// (including finite permissions and gear) available to reconsider.
function checkCombatPrice(state,id,selection,resource,account,field,requestId='funded-'+resource.toLowerCase()){
 const preview=s=>typeof selection==='string'
  ?inspectNpcCombatPreparation(s,id,'gm').combatOptions.find(x=>x.targetId===selection)
  :inspectCombatComposition(s,id,'gm',selection);
 const p=preview(state);
 assert.ok(p?.ready,JSON.stringify({id,selection,p}));
 const amount=p.expenditure.find(entry=>entry.resource===resource)?.amount;
 assert.ok(amount>0,JSON.stringify({resource,p}));
 const low=structuredClone(state);
 account(low)[field]=amount-1;
 const before=structuredClone(low);
 assert.equal(preview(low)?.ready,false,resource);
 const q={actorId:id,requestId:'short-'+resource.toLowerCase(),campaignId:low.campaignId,expectedRevision:low.revision,rulesVersion:low.rulesVersion,intent:'attempt',targetId:p.targetId,...(p.inputs?{inputs:p.inputs}:{})};
 const denied=resolve(low,q,'gm');
 assert.equal(denied.result.status,'rejected',JSON.stringify(denied.result));
 assert.deepEqual(denied.state,before);
 const paid=gmSceneAction(state,id,requestId,'attempt',p.targetId,p.inputs);
 assert.equal(account(state)[field]-account(paid.state)[field],amount,resource);
 if(resource==='CRU')assert.equal(paid.result.covenant.cruDelta,-amount);
 else assert.deepEqual(paid.result.combat.execution.expenditure,p.expenditure);
 for(const entry of p.expenditure){
  if(entry.resource==='stamina')assert.equal(state.actors[id].living.health.stamina-paid.state.actors[id].living.health.stamina,entry.amount);
  if(entry.resource==='metabolic')assert.equal(state.transmutation[id].metabolic-paid.state.transmutation[id].metabolic,entry.amount);
  if(entry.resource==='runic-integrity')assert.equal(state.runicArtifacts[entry.owner].integrity-paid.state.runicArtifacts[entry.owner].integrity,entry.amount);
 }
 return {paid,amount};
}

test('new authored worlds persist distinct steep curves in all nine native laws and shared skills',()=>{
 const s=prepareStartingWorld({campaignId:'steep-native',foundation:'authored'}).state;
 validate(s);assert.equal(s.economy.masteryCurve,2);
 const m=s.martialLaws['foundation-martial'],a=s.arcaneLaws['foundation-arcane'],r=s.runicLaws['foundation-runic'],soul=s.soulLaws['foundation-soul'];
 assert.deepEqual(m.benchmarks,{flesh:28800,tendon:57600,bone:115200,marrow:230400,organ:460800});
 assert.deepEqual(m.mc01.foundationRefinementMinima,[56,64]);
 const values=Object.entries(m.depth.refinement).filter(([k])=>k.startsWith('meridian-')).map(([,v])=>v).sort((a,b)=>a-b);
 assert.ok(values.slice(0,192).reduce((n,x)=>n+x,0)>30000000);
 const counts=[4,20,48,...m.mc01.foundationRefinementMinima,...m.mc01.refinementMinima];
 let previous=0,increment=0;
 for(const [i,n] of counts.entries()){
  const required=meridians.map(k=>meridianRefinementBenchmark(m,k,i+7)).sort((a,b)=>a-b).slice(0,n).reduce((s,x)=>s+x,0),delta=required-previous;
  // The two steps after the lower chamber ease before the next
  // steep jump. Compare each new workload with the last increment.
  const realm=i+7;
  if(realm===11||realm===12)assert.ok(delta>increment*1.26&&delta<increment*1.28);
  else assert.ok(delta>=increment*1.30,'unexpected marginal refinement at realm '+realm);
  if(realm===13)assert.ok(delta>increment*5);
  previous=required;increment=delta;
 }
 assert.equal(previous,104254417822);
 assert.equal(s.martialTechniques['mc-soul'].benchmark,281250);
 assert.equal(a.masteryGrowth,1.75);assert.equal(r.masteryGrowth,1.82);
 assert.equal(soul.refinementRequirements.length,11);assert.ok(soul.refinementRequirements.at(-1)>100_000_000_000);
 // Each path compounds at its own transitions. Between them the
 // base still rises. The separate Firmament keeps its middle stretch.
 for(const [registry,field,base,jumps] of [
  ['dimensionalLaws','studyRequirements',1.78,{5:2.7,6:1.8,8:3.2,10:2.4,13:2.5,16:1.6}],
  ['transmutationLaws','studyRequirements',1.8,{4:2.6,5:1.7,8:3.4,10:2.1,12:2,14:1.7}],
  ['covenantLaws','studyRequirements',1.85,{4:2.5,6:3.2,7:1.5,9:3.2,11:3.25,13:2}],
  ['mysticismLaws','liturgyRequirements',1.85,{6:2.35,8:2.65,9:2,11:1.7,13:2,15:2.2,17:1.3}],
  ['divineFirmamentLaws','alignmentRequirements',1.95,{5:3.2,6:3.2,7:3.2,8:3.2,9:3.2}]
 ]){
  const v=Object.values(Object.values(s[registry])[0][field]);
  assert.ok(v.at(-1)>10_000_000_000,registry);
  for(let i=1;i<v.length;i++){
   const late=registry==='covenantLaws'&&i>7?1.12:registry==='mysticismLaws'&&i>10?1.09:1;
   const relative=v[i]/v[i-1]/(base*late);
   assert.ok(Math.abs(relative-(jumps[i]??1))<0.001,JSON.stringify({registry,i,relative}));
  }
 }
});
test('prospective professional mastery prices every actual point, including degree crossings, and legacy skills stay unchanged',()=>{
 const def={skills:['forging'],talent:{forging:'metalwork'},levels:[{cp:0,title:'Smith'}],qualifications:[]};
 const a={living:ordinaryHuman('Smith')};a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'metalwork',disciplines:['metalwork'],profile:'SS'}]};
 const make=()=>({cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:19}});
 const c=make(),old=make(),newState={economy:{masteryCurve:2}};
 assert.equal(professionalMasteryCost(19,true),160);assert.equal(professionalMasteryCost(20,true),480);assert.equal(professionalMasteryCost(99,true),2099520);
 const result=advanceMastery(c,['forging'],40,a,def,newState,{seconds:3600,success:true}).forging;
 let used=0;for(let i=19;i<result.after;i++)used+=professionalMasteryCost(i,true);
 assert.equal(result.experience.used,used);assert.ok(result.after>20);
 const legacy=advanceMastery(old,['forging'],40,a,def,{}, {seconds:3600,success:true}).forging;
 assert.equal(legacy.experience.used,(legacy.after-19)*10);assert.ok(legacy.after>result.after);
 const plateau=advanceMastery(c,['forging'],10,a,def,newState,{seconds:3600,success:true}).forging;assert.ok(!plateau||plateau.after===plateau.before);
});
test('actual paid work uses the new curve and preserves exactly-once receipts',()=>{
 const s=currentFixture('steep-paid-work');s.actors.a.living=ordinaryHuman('Smith');s.actors.a.attribute=100;
 s.economy={masteryCurve:2,balances:{a:10,guild:100},professions:{smithing:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 s.actors.a.career={smithing:{cp:0,skills:['forging'],qualifications:[],reputation:0}};
 s.targets.trial={location:s.actors.a.location,progress:0,profession:{kind:'work',profession:'smithing',minimumCP:0,cost:0,seconds:3600,dc:1,cp:1,uses:1,requiresSkills:['forging'],requiresQualifications:[],wage:2,fee:0,employer:'guild',reputation:0,development:{skills:['forging'],challenge:20}}};
 validate(s);const q={requestId:'work-steep',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'work',targetId:'trial'},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);assert.equal(o.state.economy.balances.a,12);
 const growth=o.result.occupation.mastery.forging;assert.equal(growth.experience.used,160*(growth.after-10));assert.ok(growth.experience.available>0);
 assert.equal(view(o.state,'a','player').career[0].skillDegrees.forging.experience.nextPointCost,160);
 assert.deepEqual(resolve(o.state,q,'player').result,o.result);validate(o.state);
});
test('Soul refinement continues beyond Stage VIII with the existing paid study action',()=>{
 const s=createStartingWorld({campaignId:'steep-soul',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'}});
 s.actors.a.attribute=100;s.souls.a=historicalSoul(s,'a',{stage:8,su:20});
 const m=s.souls.a,l=s.soulLaws[m.law];assert.equal(m.refinement,l.refinement);assert.ok(soulStudyRequired(l,m,'refinement')>l.refinement);validate(s);
 const study=s.targets['elaris-soul-study-refinement'],plan=prepareSoul(s,{actorId:'a'},study);
 const brief=prepareSoul(s,{actorId:'a'},{...study,soul:{...study.soul,seconds:study.soul.effort}});
 assert.equal(brief.reason,undefined);assert.equal(brief.action.seconds,30*study.soul.effort);assert.equal(brief.gain,plan.gain);assert.equal(brief.p.su,plan.p.su);
 assert.equal(plan.action.seconds,Math.max(study.soul.seconds,30*study.soul.effort));
 const extended=prepareSoul(s,{actorId:'a'},{...study,soul:{...study.soul,effort:12,seconds:360}});
 assert.equal(extended.reason,undefined);assert.equal(extended.p.su,2*study.soul.su);assert.equal(extended.action.seconds,360);
 const exhausted=structuredClone(s);exhausted.souls.a.su=study.soul.su;
 assert.equal(prepareSoul(exhausted,{actorId:'a'},{...study,soul:{...study.soul,effort:12,seconds:360}}).reason,'soul-units');
 assert.ok(plan.gain>0);assert.equal(soulStudyThroughput(s,l,m,'refinement'),8/7);assert.equal(soulStudyThroughput(s,{...l,refinementRequirements:undefined},m,'refinement'),1);assert.equal(plan.sustainedRemaining,l.refinementRequirements[1]-l.refinement);
 const q={requestId:'new-refinement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-soul',targetId:'elaris-soul-study-refinement'},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);assert.ok(o.state.souls.a.refinement>l.refinement);validate(o.state);
});

test('deepening an existing meridian remains a paid action and the next layer cannot be bypassed',()=>{
 let s=createStartingWorld({campaignId:'steep-layered',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'}});
 s.actors.a.attribute=100;
 const old=s.martial.a,l=s.martialLaws[old.law];s.martial.a={...old,...historicalMC01(s,'a',{realm:9,vital:100})};
 const m=s.martial.a,t=s.targets['mc-chamber-lower'];
 assert.equal(prepareMartial(s,{actorId:'a'},t).reason,'martial-capability');
 assert.deepEqual(view(s,'a','player').martial.nextRefinement,{required:56,current:0,depthPercent:235});
 const ks=m.open.filter(k=>meridians.includes(k)).slice(0,56),k=ks.at(-1);
 for(const key of ks.slice(0,-1))m.depth.refined[key]=meridianPracticeCap(l,m,key);
 m.depth.refined[k]=meridianPracticeCap(l,m,k)-1;validate(s);
 const q={requestId:'last-depth',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId:'mc-refine-'+k},o=resolve(s,q,'player');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);assert.equal(o.state.martial.a.depth.refined[k],meridianPracticeCap(l,m,k));assert.equal(o.state.martial.a.vital,m.vital-3);
 assert.equal(o.state.time-s.time,120);
 assert.equal(view(o.state,'a','player').martial.realm.number,9);
 const ready=prepareMartial(o.state,{actorId:'a'},t);
 assert.equal(ready.reason,undefined);assert.equal(ready.action.dc,14);validate(o.state);
 assert.deepEqual(resolve(o.state,q,'player').result,o.result);
 // A low-roll attempt is paid even after complete anatomical readiness;
 // the very same ready body can succeed with sufficient control.
 const weak=structuredClone(o.state);weak.actors.a.attribute=10;weak.actors.a.proficiency=0;weak.rng=7133;
 const failedPlan=prepareMartial(weak,{actorId:'a'},t);assert.ok(failedPlan.modifier+1<failedPlan.action.dc);
 const attempt={...q,requestId:'earned-chamber-low-roll',expectedRevision:weak.revision,targetId:'mc-chamber-lower'};
 const failure=resolve(weak,attempt,'player');
 assert.equal(failure.result.status,'committed',JSON.stringify(failure.result));assert.equal(failure.result.roll,1);assert.equal(failure.result.dc,14);assert.equal(failure.result.success,false);
 assert.equal(failure.state.martial.a.vital,weak.martial.a.vital-t.martial.vitalCost);assert.equal(failure.state.time-weak.time,t.martial.seconds);
 assert.deepEqual(failure.state.martial.a.mc01,weak.martial.a.mc01);assert.deepEqual(failure.state.martial.a.depth,weak.martial.a.depth);assert.deepEqual(failure.state.martial.a.open,weak.martial.a.open);
 assert.deepEqual(resolve(failure.state,attempt,'player').result,failure.result);validate(failure.state);
 const success=resolve(o.state,{...attempt,requestId:'earned-chamber-controlled'},'player');
 assert.equal(success.result.status,'committed',JSON.stringify(success.result));assert.equal(success.result.success,true);assert.equal(success.result.dc,14);
 assert.deepEqual(success.state.martial.a.mc01.chambers,['lower']);validate(success.state);
});
test('steep breakthrough pressure follows each native milestone and current condition without changing ordinary practice',()=>{
 const s=createStartingWorld({campaignId:'native-breakthrough-pressure',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const sl=s.soulLaws['foundation-soul'],al=s.arcaneLaws['foundation-arcane'];
 s.souls.a=historicalSoul(s,'a',{stage:1,su:20});
 const m=s.souls.a,pre=historicalSoul(s,'a',{stage:2});m.open=pre.open;m.perception=pre.perception;
 const t=s.targets['elaris-soul-perceive'],stable=prepareSoul(s,{actorId:'a'},t);
 assert.equal(stable.reason,undefined);assert.equal(stable.action.dc,8);
 const damaged=structuredClone(s);damaged.souls.a.coherence=1;
 const unsettled=prepareSoul(damaged,{actorId:'a'},t);
 assert.equal(unsettled.action.dc,11);assert.equal(unsettled.p.su,stable.p.su);assert.equal(unsettled.action.seconds,stable.action.seconds);
 const coherent=soulView(s,'a').soul.maxCoherence;
 assert.equal(soulBreakthroughDifficulty(s,'a',sl,{...m,coherence:coherent},{kind:'primordial-soul',dc:8}),19);
 assert.equal(soulBreakthroughDifficulty(s,'a',{...sl,refinementRequirements:undefined},m,{kind:'primordial-soul',dc:8}),8);
 assert.equal(soulBreakthroughDifficulty(s,'a',sl,{...m,coherence:1},{kind:'meditate',dc:8}),8);
 const arc={circle:0,stability:al.stability};
 assert.equal(arcaneBreakthroughDifficulty(al,arc,{kind:'advance-circle',subject:1,dc:8}),8);
 assert.equal(arcaneBreakthroughDifficulty(al,arc,{kind:'advance-circle',subject:20,dc:8}),19);
 assert.equal(arcaneBreakthroughDifficulty(al,{...arc,stability:1},{kind:'advance-circle',subject:20,dc:8}),22);
 assert.equal(arcaneBreakthroughDifficulty(al,{...arc,stability:1},{kind:'practice-spell',dc:8}),8);
 assert.equal(arcaneBreakthroughDifficulty({...al,masteryGrowth:undefined},arc,{kind:'advance-circle',subject:20,dc:8}),8);
 assert.equal(arcaneBreakthroughDifficulty(al,arc,{kind:'advance-circle',subject:20,dc:30}),30);
 validate(s);
});
test('six remaining native laws calibrate actual advancing proof difficulty, with legacy and certain resolutions preserved',()=>{
 const s=createStartingWorld({campaignId:'remaining-native-pressure',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const laws=[s.dimensionalLaws['foundation-dimensional'],s.transmutationLaws['foundation-transmutation'],s.covenantLaws['foundation-covenant'],Object.values(s.mysticismLaws)[0],Object.values(s.divineFirmamentLaws)[0]];
 const cases=[
  [dimensionalBreakthroughDifficulty,laws[0],{strain:0,integrity:laws[0].integrity},18,9,20,{strain:laws[0].strain,integrity:1},4,'studyRequirements'],
  [genesisBreakthroughDifficulty,laws[1],{strain:0},16,9,21,{strain:laws[1].strain},4,'studyRequirements'],
  [covenantBreakthroughDifficulty,laws[2],{strain:0},14,8,20,{strain:laws[2].maxStrain},3,'studyRequirements'],
  [mysticismBreakthroughDifficulty,laws[3],{},17,8,20,{},0,'liturgyRequirements'],
  [godhoodBreakthroughDifficulty,laws[4],{},15,9,21,{},0,'alignmentRequirements']
 ];
 for(const [difficulty,l,condition,last,firstFloor,lastFloor,damage,penalty,flag] of cases){
  const early={...condition,proofs:[]},late={...condition,proofs:Array(last).fill('proof')};
  assert.equal(difficulty(l,early,8),firstFloor);
  assert.equal(difficulty(l,late,8),lastFloor);
  assert.equal(difficulty(l,{...late,...damage},8),lastFloor+penalty);
  assert.equal(difficulty(l,late,30),30);
  assert.equal(difficulty(l,{...late,...damage},0),0);
  assert.equal(difficulty({...l,[flag]:undefined},late,8),8);
 }
 const rl=s.runicLaws['foundation-runic'];
 assert.equal(runicBreakthroughDifficulty(rl,{kind:'advance-order',subject:1,dc:8}),8);
 assert.equal(runicBreakthroughDifficulty(rl,{kind:'advance-order',subject:16,dc:8}),20);
 assert.equal(runicBreakthroughDifficulty(rl,{kind:'study-glyph',subject:'thermal-warm',dc:8}),8);
 assert.equal(runicBreakthroughDifficulty({...rl,masteryGrowth:undefined},{kind:'advance-order',subject:16,dc:8}),8);
});
test('an independent Martial cultivator funds an earned chamber breakthrough without receiving free depth or anatomy',()=>{
 const base=createStartingWorld({campaignId:'independent-martial-chamber',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const id='independent-martial-student',location='elaris-academy';
 const actor={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Independent martial student'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const registered=resolve(base,{requestId:'register-martial-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},martialEnroll:{[id]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let s=registered.state;
 Object.assign(s.martial[id],historicalMC01(s,id,{realm:9,vital:0}));
 const m=s.martial[id],l=s.martialLaws[m.law],chamber={location,progress:0,martial:{law:m.law,kind:'form-chamber',subject:'lower',seconds:30,dc:8,cost:0,vitalCost:l.mc01.chambers.lower.cost}};
 assert.equal(prepareMartial(s,{actorId:id},chamber).reason,'martial-capability');
 for(const k of m.open.filter(k=>meridians.includes(k)).slice(0,56))m.depth.refined[k]=meridianPracticeCap(l,m,k);
 assert.equal(prepareMartial(s,{actorId:id},chamber).reason,'vital-force');validate(s);
 assert.ok(!Object.values(s.targets).some(t=>t.location===location&&t.martial?.kind==='form-chamber'&&t.martial.subject==='lower'));
 // Combat-capable actors must still be able to progress in peace.
 const ordinaryStudent=structuredClone(s);
 s.actors[id].agency.combatTactics=true;validate(s);
 const originalDepth=structuredClone(m.depth),originalOpen=[...m.open],originalProofs=[...m.proofs],player=structuredClone(s.martial.a);
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));validate(o.state);return {q,...o};};
 for(let j=0;s.martial[id].vital<chamber.martial.vitalCost&&j<20;j++){
  const before=s.martial[id].vital,o=turn(s,'martial-funding-'+j),target=o.state.targets[o.result.npcAction.targetId];assert.equal(target.martial.kind,'circulate');
  assert.ok(o.state.martial[id].vital>before);assert.equal(o.state.time-s.time,target.martial.seconds);
  assert.deepEqual(o.state.martial[id].mc01.chambers,[]);assert.deepEqual(o.state.martial[id].depth,originalDepth);assert.deepEqual(o.state.martial[id].open,originalOpen);s=o.state;
 }
 assert.ok(s.martial[id].vital>=chamber.martial.vitalCost);
 const normal=turn(ordinaryStudent,'ordinary-martial-funding');assert.ok(normal.state.martial[id].vital>ordinaryStudent.martial[id].vital);
 const o=turn(s,'earn-martial-chamber'),target=o.state.targets[o.result.npcAction.targetId];assert.equal(target.martial.kind,'form-chamber');assert.equal(target.martial.subject,'lower');
 assert.deepEqual(o.state.martial[id].mc01.chambers,['lower']);assert.equal(o.state.martial[id].vital,s.martial[id].vital-chamber.martial.vitalCost);
 assert.equal(o.state.time-s.time,target.martial.seconds);assert.deepEqual(o.state.martial[id].depth,originalDepth);assert.deepEqual(o.state.martial[id].open,originalOpen);assert.deepEqual(o.state.martial[id].proofs,originalProofs);
 assert.deepEqual(o.state.martial.a,player);assert.deepEqual(resolve(o.state,o.q,'world').result,o.result);
});
test('an independent advanced Martial student earns the next required art through paid study and proof',()=>{
 const base=createStartingWorld({campaignId:'independent-martial-art',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const id='independent-art-student',location='elaris-academy',art='mc-external';
 const actor={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Independent art student'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const registered=resolve(base,{requestId:'register-art-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},martialEnroll:{[id]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let s=registered.state;
 Object.assign(s.martial[id],historicalMC01(s,id,{realm:15,vital:0}));
 const m=s.martial[id],def=s.martialTechniques[art],law=s.martialLaws[m.law];
 m.depth.techniques[art]={practice:def.benchmark-1,proven:false};
 const localArt=t=>t.location===location&&t.martial?.subject===art&&['study-technique','prove-technique'].includes(t.martial.kind);
 assert.ok(!Object.values(s.targets).some(localArt));validate(s);
 const originalDepth=structuredClone(m.depth.refined),originalOpen=[...m.open],originalRealm=structuredClone(m.mc01),player=structuredClone(s.martial.a);
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));validate(o.state);return {q,...o};};
 const execute=(state,kind,requestId)=>{
  for(let j=0;state.martial[id].vital<def.vitalCost&&j<20;j++){
   const o=turn(state,requestId+'-fund-'+j),t=o.state.targets[o.result.npcAction.targetId];
   assert.equal(t.martial.kind,'circulate');assert.ok(o.state.martial[id].vital>state.martial[id].vital);
   assert.deepEqual(o.state.martial[id].depth,state.martial[id].depth);assert.deepEqual(o.state.martial[id].mc01,originalRealm);
   state=o.state;
  }
  assert.ok(state.martial[id].vital>=def.vitalCost);
  const o=turn(state,requestId),t=o.state.targets[o.result.npcAction.targetId];
  assert.equal(t.martial.kind,kind);assert.equal(t.martial.subject,art);assert.equal(o.state.martial[id].vital,state.martial[id].vital-def.vitalCost);
  assert.equal(o.state.time-state.time,t.martial.seconds);assert.deepEqual(o.state.martial[id].depth.refined,originalDepth);assert.deepEqual(o.state.martial[id].open,originalOpen);assert.deepEqual(o.state.martial[id].mc01,originalRealm);assert.deepEqual(o.state.martial.a,player);
  assert.deepEqual(resolve(o.state,o.q,'world').result,o.result);return o.state;
 };
 s=execute(s,'study-technique','study-next-art');assert.deepEqual(s.martial[id].depth.techniques[art],{practice:def.benchmark,proven:false});
 s=execute(s,'prove-technique','prove-next-art');assert.deepEqual(s.martial[id].depth.techniques[art],{practice:def.benchmark,proven:true});
 // Proof alone does not satisfy the separately earned depth requirement.
 const advance={location,progress:0,martial:{law:m.law,kind:'advance-embodiment',subject:'external',seconds:30,dc:8,cost:0,vitalCost:law.mc01.embodiment.external.cost}};
 assert.equal(prepareMartial(s,{actorId:id},advance).reason,'martial-capability');
});
test('advanced throughput retains native differences and challenging work does not bypass mastery',()=>{
 const state={embodiedAscension:true,runic:{a:{order:12}}},arcane={masteryGrowth:1.75,refinementLaw:{version:1}},runic={masteryGrowth:1.82};
 assert.equal(arcaneStudyThroughput(state,arcane,{circle:0,open:['core']}),1);
 assert.ok(arcaneStudyThroughput(state,arcane,{circle:12,open:['core']})>1);
 assert.equal(arcaneStudyThroughput(state,{}, {circle:12,open:['core']}),1);
 assert.equal(runicStudyThroughput(state,'a',runic),5);assert.equal(runicStudyThroughput(state,'a',{}),1);
 const d={skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]},a={living:ordinaryHuman('Smith')};
 const c=()=>({skills:['forging'],qualifications:[],cp:0,reputation:0,mastery:{forging:80}}),x=c(),y=c(),s={economy:{masteryCurve:2}};
 const advanced=advanceMastery(x,['forging'],90,a,d,s,{seconds:3600,success:true}).forging;
 const routine=advanceMastery(y,['forging'],20,a,d,s,{seconds:3600,success:true}).forging;
 assert.ok(advanced.experience.earned>routine.experience.earned*10);
 assert.equal(advanced.after,80);assert.equal(routine.after,80);
});


test('each cumulative Soul transformation needs greater marginal refinement at fixed aptitude and effort',ctx=>{
 const s=prepareStartingWorld({campaignId:'soul-marginal',foundation:'authored'}).state,l=s.soulLaws['foundation-soul'];
 for(const base of [1,4,24,64,144,128,640,1280]){
  let previous=0,priorNeed=0,oldHours=0,newHours=0;const marginalHours=[];
  for(const [i,need] of l.refinementRequirements.entries()){
   const m={proofs:Array(7+i).fill('attained')},gain=Math.floor(base*soulStudyThroughput(s,l,m,'refinement'));
   const before=Math.floor(base*soulStudyThroughput(s,{...l,perception:3600},m,'refinement'));
   const flow=soulAscension(s,l,m);
   assert.equal(before,Math.floor(base*Math.max(1,flow/7)*Math.sqrt(Math.max(1,flow/8))));
   assert.ok(gain>=before);if(i<2)assert.equal(gain,before);
   const sessions=(need-priorNeed)/gain;
   assert.ok(sessions>previous,JSON.stringify({stage:8+i,base,gain,sessions,previous}));
   assert.ok(Number.isSafeInteger(gain)&&gain>=base);
   const h=Math.ceil(sessions)/30;newHours+=h;oldHours+=Math.ceil((need-priorNeed)/before)/30;marginalHours.push(Math.round(h));
   previous=sessions;priorNeed=need;
  }
  assert.ok(newHours<oldHours*0.8&&newHours>oldHours*0.45);
  ctx.diagnostic(JSON.stringify({discipline:'Soul refinement',reference:'normalized gain per four-effort 120-second session',baseGain:base,oldHours:Math.round(oldHours),newHours:Math.round(newHours),marginalHours}));
 }
 const m={proofs:Array(12).fill('attained')};
 assert.equal(soulStudyThroughput(s,l,m,'resonance'),1);
 assert.equal(soulStudyThroughput(s,{...l,refinementRequirements:undefined},m,'refinement'),1);
});
test('paid Soul refinement and applied insight share integral earned throughput across the first cumulative transition',()=>{
 const base=createStartingWorld({campaignId:'soul-transition',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'}});
 base.actors.a.attribute=100;
 const prepare=stage=>{const s=structuredClone(base);s.souls.a=historicalSoul(s,'a',{stage,su:20});validate(s);return s;};
 const early=prepare(7),late=prepare(8),target='elaris-soul-study-refinement',q={actorId:'a'};
 const a=prepareSoul(early,q,early.targets[target]),b=prepareSoul(late,q,late.targets[target]);
 assert.ok(a.gain>0);assert.equal(b.gain,Math.floor(a.gain*8/7));assert.ok(b.sustainedRemaining/b.gain>a.sustainedRemaining/a.gain);
 const trial={context:{actorId:'a',uses:1},soulAccess:{law:late.souls.a.law},soulInsight:{study:'refinement',intensity:4}};
 const insight=prepareAppliedSoulInsight(late,{...q,intent:'attempt'},trial);assert.equal(insight.gain,b.gain);assert.ok(Number.isSafeInteger(insight.gain));
 const injured=structuredClone(late);injured.actors.a.living.health.injuries.push({id:'injured-anchor',site:'soul-anchor',description:'Damaged native anchor'});
 const hurt=prepareSoul(injured,q,injured.targets[target]),hurtInsight=prepareAppliedSoulInsight(injured,{...q,intent:'attempt'},trial);
 assert.ok(hurt.gain<=b.gain&&hurt.gain>=a.gain);assert.equal(hurt.gain,hurtInsight.gain);assert.deepEqual(hurt.action,b.action);assert.deepEqual(injured.souls.a.proofs,late.souls.a.proofs);
 const request={...q,requestId:'soul-marginal-paid',campaignId:late.campaignId,expectedRevision:late.revision,rulesVersion:late.rulesVersion,intent:'cultivate-soul',targetId:target};
 const o=resolve(late,request,'player');assert.equal(o.result.status,'committed');assert.equal(o.result.success,true);
 assert.equal(o.state.souls.a.refinement,late.souls.a.refinement+b.gain);
 assert.equal(o.state.souls.a.su,late.souls.a.su-1);
 assert.deepEqual(o.state.souls.a.proofs,late.souls.a.proofs);validate(o.state);
 assert.deepEqual(resolve(o.state,request,'player').result,o.result);
});


test('independent Soul cultivators fund and practise all three required competencies away from authored lessons',()=>{
 const base=createStartingWorld({campaignId:'soul-independent-refinement',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'}});
 const id='quiet-soul-scholar',location='elaris-academy';
 const actor={controller:'world',location,mana:0,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Independent scholar'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const registration=resolve(base,{requestId:'register-independent-scholar',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},soulEnroll:{[id]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}}}},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));const s=registration.state;
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return {q,...o};};
 for(const [stage,study] of [[1,'perception'],[3,'resonance'],[7,'refinement'],[8,'refinement']]){
  const start=structuredClone(s);start.souls[id]=historicalSoul(start,id,{stage,su:0,essence:20});
  if(stage>=7)start.actors[id].agency.combatTactics=true;
  const m=start.souls[id];assert.ok(!Object.values(start.targets).some(t=>t.location===location&&t.soul?.kind==='study-'+study&&Object.keys(t).every(k=>['location','progress','soul'].includes(k))));validate(start);
  const first=turn(start,'soul-npc-funding-'+stage);
  assert.ok(first.state.souls[id].su>0,JSON.stringify(first.result));assert.equal(first.state.souls[id][study],m[study]);assert.ok(first.state.time>start.time);
  const second=turn(first.state,'soul-npc-study-'+stage);
  assert.ok(second.state.souls[id][study]>m[study],JSON.stringify({stage,study,first:first.result,second:second.result}));assert.equal(second.state.souls[id].su,first.state.souls[id].su-1);assert.equal(second.state.time-first.state.time,120);
  assert.deepEqual(second.state.souls[id].proofs,m.proofs);assert.deepEqual(second.state.souls[id].open,m.open);
  for(const other of ['perception','resonance','refinement'].filter(k=>k!==study))assert.equal(second.state.souls[id][other],m[other]);
  assert.deepEqual(resolve(second.state,second.q,'world').result,second.result);assert.deepEqual(second.state.souls.a,start.souls.a);
  if(stage>=7)assert.equal(second.state.actors[id].agency.combatTactics,true);
 }
});


test('early independent Soul and Arcane breakthroughs require earned evidence and paid recovery',()=>{
 const base=createStartingWorld({campaignId:'independent-early-breakthroughs',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 // A remote site with no authored equivalent exercises tests personal
 // advancement, not permission to use a restricted academy curriculum.
 const location='ashglass-cavern',soul='early-soul-student',arc='early-arcane-student',formula='early-circle-formula',fact='fact-early-circle-formula';
 assert.ok(!Object.values(base.targets).some(t=>t.location===location&&(t.soul?.kind==='perceive'||t.arcane?.kind==='advance-circle'&&t.arcane.subject===1)));
 const actor=(id,knowledge=[])=>({controller:'world',location,mana:0,attribute:100,proficiency:0,knowledge,living:ordinaryHuman(id),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const inputs={actors:{[soul]:actor(soul),[arc]:actor(arc,[fact])},entities:{[formula]:{kind:'manual',name:'Circle foundation formula',summary:'A two-component formula.',links:[]}},facts:{[fact]:{entityId:formula,text:'Flame and lance formula',kind:'fact',discovery:'narrative'}},arcaneSpells:{[formula]:{law:'foundation-arcane',name:'Circle foundation flame',components:['flame','lance'],seconds:10,manual:fact}},soulEnroll:{[soul]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'B'}}},arcaneEnroll:{[arc]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}}};
 const reg=resolve(base,{requestId:'register-early-students',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let s=reg.state;
 const al=s.arcaneLaws['foundation-arcane'],sl=s.soulLaws['foundation-soul'];
 s.souls[soul]=historicalSoul(s,soul,{stage:1,su:0});const prepared=historicalSoul(s,soul,{stage:2});
 s.souls[soul].open=prepared.open;s.souls[soul].perception=prepared.perception;
 Object.assign(s.arcane[arc],historicalArcane(s,arc,{circle:0,learnedSpells:[formula],stability:al.stability}));
 for(const group of ['channel','node','junction','affinity','formation'])s.arcane[arc].open.push(group+'-1');
 validate(s);
 const turn=(state,id,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));validate(o.state);return {q,...o};};
 // An independent cautious Soul practitioner with complete evidence may
 // first restore coherence when that actually improves the uncertain trial.
 const cautious=structuredClone(s);cautious.actors[soul].attribute=18;cautious.actors[soul].agency.personality.caution=100;
 cautious.souls[soul].su=20;cautious.souls[soul].coherence=1;
 const prior=structuredClone(cautious.souls[soul]),safe=turn(cautious,soul,'stabilize-before-early-proof');
 assert.equal(safe.state.targets[safe.result.npcAction.targetId].soul.kind,'stabilize');
 assert.ok(safe.state.souls[soul].coherence>prior.coherence);
 assert.deepEqual(safe.state.souls[soul].proofs,prior.proofs);assert.deepEqual(safe.state.souls[soul].open,prior.open);
 assert.equal(safe.state.souls[soul].perception,prior.perception);
 assert.ok(safe.state.souls[soul].su<prior.su);assert.ok(safe.state.time>cautious.time);
 assert.deepEqual(resolve(safe.state,safe.q,'world').result,safe.result);
 const player=structuredClone(s.souls.a);
 for(const [id,key,recovery,transition] of [[soul,'soul','meditate','perceive'],[arc,'arcane','circulate','advance-circle']]){
  const m=s[key==='soul'?'souls':'arcane'][id],evidence=structuredClone(m);
  const first=turn(s,id,'fund-early-'+key),t=first.state.targets[first.result.npcAction.targetId];
  assert.equal(t[key].kind,recovery);assert.equal(first.state.time-s.time,t[key].seconds);
  if(key==='soul'){assert.ok(first.state.souls[id].su>=sl.stageCosts[1]);assert.deepEqual(first.state.souls[id].proofs,evidence.proofs);}
  else{assert.ok(first.state.actors[id].mana>=al.circleCosts[1]);assert.equal(first.state.arcane[id].circle,0);}
  const second=turn(first.state,id,'advance-early-'+key),next=second.state.targets[second.result.npcAction.targetId];
  assert.equal(next[key].kind,transition);assert.equal(second.state.time-first.state.time,next[key].seconds);
  if(key==='soul'){assert.equal(second.state.souls[id].proofs.length,2);assert.equal(second.state.souls[id].su,first.state.souls[id].su-sl.stageCosts[1]);assert.deepEqual(second.state.souls[id].open,evidence.open);assert.equal(second.state.souls[id].perception,evidence.perception);}
  else{assert.equal(second.state.arcane[id].circle,1);assert.ok(second.state.actors[id].mana<first.state.actors[id].mana);assert.deepEqual(second.state.arcane[id].open,evidence.open);assert.deepEqual(second.state.arcane[id].spells,evidence.spells);}
  assert.deepEqual(resolve(second.state,second.q,'world').result,second.result);assert.deepEqual(second.state.souls.a,player);s=second.state;
 }
});


test('a finite heavenly geode advances the exact steep Soul competency through paid discovery and consumption',()=>{
 let s=createStartingWorld({campaignId:'heavenly-refinement-insight',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const location='ashglass-cavern',item='ashglass-soulheart-geode',deposit=item+'-deposit',studyId='test-heavenly-refinement';
 s.actors.a.location=location;s.actors.a.attribute=100;s.actors.a.knowledge=[...new Set([...s.actors.a.knowledge,'fact-ashglass-warning'])];
 s.souls.a=historicalSoul(s,'a',{stage:8,su:20});
 const m=s.souls.a,l=s.soulLaws[m.law],originalOpen=[...m.open],originalProofs=[...m.proofs],prior=m.refinement;
 const normal={location,progress:0,soul:{law:m.law,kind:'study-refinement',seconds:120,cost:0,dc:8,su:1,effort:4}};
 s.targets[studyId]={...normal,cultivationAid:{kind:'material',item,insight:true}};
 validate(s);assert.equal(s.goods.stocks[deposit][item],1);assert.equal(s.goods.stocks.a[item]??0,0);
 const act=(state,intent,targetId,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId},o=resolve(state,q,'player');assert.equal(o.result.status,'committed',JSON.stringify({targetId,result:o.result}));assert.equal(o.result.success,true);validate(o.state);return {q,...o};};
 const surveyed=act(s,'attempt','survey-'+item,'survey-heavenly-insight');assert.ok(surveyed.state.actors.a.knowledge.includes('fact-'+deposit));
 const gathered=act(surveyed.state,'gather','gather-'+item,'gather-heavenly-insight');s=gathered.state;
 assert.equal(s.goods.stocks[deposit][item]??0,0);assert.equal(s.goods.stocks.a[item],1);
 const p=prepareSoul(s,{actorId:'a'},normal);assert.equal(p.reason,undefined);
 const v=Math.floor(s.goods.items[item].material.properties['native-insight-refinement-soul']*s.goods.items[item].material.purity*s.goods.items[item].material.condition/10000);
 const remaining=soulStudyRequired(l,s.souls.a,'refinement')-prior,expected=Math.floor(remaining*Math.min(1000,v)/10000);
 assert.ok(expected>v*10);assert.ok(p.gain+expected<remaining);
 const o=act(s,'cultivate-soul',studyId,'absorb-heavenly-insight');
 assert.equal(o.result.cultivationAid.mode,'insight');assert.equal(o.result.cultivationAid.insightGain,expected);
 assert.equal(o.state.souls.a.refinement,prior+p.gain+expected);assert.equal(o.state.souls.a.su,s.souls.a.su-1);
 assert.equal(o.state.time-s.time,120);assert.equal(o.state.goods.stocks.a[item]??0,0);assert.equal(o.state.goods.stocks[deposit][item]??0,0);
 assert.deepEqual(o.state.souls.a.open,originalOpen);assert.deepEqual(o.state.souls.a.proofs,originalProofs);
 assert.equal(o.state.souls.a.essence,s.souls.a.essence);assert.equal(o.state.souls.a.perception,s.souls.a.perception);assert.equal(o.state.souls.a.resonance,s.souls.a.resonance);
 assert.deepEqual(resolve(o.state,o.q,'player').result,o.result);
 const repeated=resolve(o.state,{...o.q,requestId:'reuse-spent-geode',expectedRevision:o.state.revision},'player');assert.equal(repeated.result.reason,'cultivation-aid');
 const exhausted=resolve(o.state,{...gathered.q,requestId:'gather-spent-deposit',expectedRevision:o.state.revision},'player');assert.equal(exhausted.result.status,'rejected');
});


test('independent spatial, Genesis and Covenant students recover and study remotely without inventing an external proof or pact',ctx=>{
 const base=createStartingWorld({campaignId:'independent-native-studies',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const location='elaris-academy',peer='root-echo',peerFact=base.spirits[peer].fact;
 const subjects=[['dimensional','orientation','sru'],['transmutation','vital','gcu'],['covenant','communication','cru']];
 const inputs={actors:{}};
 for(const [key] of subjects){
  const id='independent-'+key;
  inputs.actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:key==='covenant'?[peerFact]:[],living:ordinaryHuman(id),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  inputs[key+'Enroll']={[id]:{law:'foundation-'+key,talent:{group:key,disciplines:[key],profile:'B'}}};
 }
 const registration=resolve(base,{requestId:'register-independent-students',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));let s=registration.state;
 // Check the real native planners before installing the attained histories.
 const dimensionalId='independent-dimensional',genesisId='independent-transmutation';
 const awakening={location,progress:0,dimensional:{law:'foundation-dimensional',kind:'awaken',seconds:30,dc:8}};
 const perception={location,progress:0,context:{actorId:genesisId,description:'Perceive living anatomy.',seconds:30,cost:0,dc:8,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'foundation-transmutation',application:'perceive'}};
 const dp=prepareDimensional(s,{actorId:dimensionalId},awakening),gp=prepareTransmutation(s,{actorId:genesisId},perception);
 assert.equal(dp.reason,undefined);assert.equal(dp.proof,'awaken');assert.equal(dp.action.dc,9);
 assert.equal(gp.reason,undefined);assert.equal(gp.proof,'perception');assert.equal(gp.action.dc,9);
 Object.assign(s.dimensional['independent-dimensional'],historicalDimensional(s,'independent-dimensional',{attainment:1,sru:0,strain:s.dimensionalLaws['foundation-dimensional'].strain}));
 Object.assign(s.transmutation['independent-transmutation'],historicalGenesis(s,'independent-transmutation',{stage:1,gcu:0,metabolic:8,strain:0}));
 Object.assign(s.covenant['independent-covenant'],historicalCovenant(s,'independent-covenant',{grade:1,spirit:peer,cru:0,strain:s.covenantLaws['foundation-covenant'].maxStrain}));
 validate(s);
 const turn=(state,id,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));validate(o.state);return {q,...o};};
 // A remote student's actual local vendor can supply the missing
 // substrate. This is a test-only relocated public market offer.
 const hungry=structuredClone(s),student=genesisId,nutrient=hungry.transmutationLaws['foundation-transmutation'].nutrient,market='local-nutrient-supply';
 hungry.transmutation[student].metabolic=0;hungry.goods.stocks[student]={};hungry.economy.balances[student]=10;
 hungry.targets[market]={...structuredClone(hungry.targets['buy-'+nutrient]),location};
 const offer=hungry.targets[market].goods,stock=hungry.goods.stocks[offer.vendor][nutrient],coins=hungry.economy.balances[student],proofs=structuredClone(hungry.transmutation[student].proofs);
 validate(hungry);
 const purchased=turn(hungry,student,'purchase-cultivation-nutrients');
 assert.equal(purchased.result.npcAction.targetId,market);
 assert.equal(purchased.result.npcAction.intent,'buy');
 assert.equal(purchased.state.goods.stocks[student][nutrient],offer.quantity);
 assert.equal(purchased.state.goods.stocks[offer.vendor][nutrient],stock-offer.quantity);
 assert.equal(purchased.state.economy.balances[student],coins-offer.price);
 assert.equal(purchased.state.time-hungry.time,offer.seconds);
 assert.deepEqual(purchased.state.transmutation[student],hungry.transmutation[student]);
 const fed=turn(purchased.state,student,'consume-cultivation-nutrients');
 assert.ok(fed.state.transmutation[student].metabolic>0);assert.equal(fed.state.goods.stocks[student][nutrient],offer.quantity-1);
 const charged=turn(fed.state,student,'fund-cultivation-after-nutrients');
 assert.ok(charged.state.transmutation[student].gcu>0);
 const studiedAfterSupply=turn(charged.state,student,'study-after-nutrients');
 assert.ok(studiedAfterSupply.state.transmutation[student].study.vital>0);
 assert.deepEqual(studiedAfterSupply.state.transmutation[student].proofs,proofs);
 assert.deepEqual(resolve(purchased.state,purchased.q,'world').result,purchased.result);
 // Exercise the shared mana owner for each hybrid in the same remote
 // training context. Their native reserves still need their own recovery.
 const hybridEnroll=Object.fromEntries(subjects.map(([key])=>['independent-'+key,{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}]));
 const hybridRegistration=resolve(s,{requestId:'register-native-study-hybrids',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{arcaneEnroll:hybridEnroll}},'gm');
 assert.equal(hybridRegistration.result.status,'committed',JSON.stringify(hybridRegistration.result));
 let hybrids=hybridRegistration.state;
 for(const [key,subject,reserve] of subjects){
  const id='independent-'+key;
  hybrids.actors[id].agency.combatTactics=true;
  Object.assign(hybrids.arcane[id],historicalArcane(hybrids,id,{circle:0,learnedSpells:[]}));
  hybrids.actors[id].mana=0;hybrids[key][id].strain=0;
  const initial=hybrids[key][id],rests=structuredClone(Object.fromEntries(Object.entries(hybrids.targets).filter(([,t])=>t.healthCare?.manaRecovery)));
  validate(hybrids);
  const recovered=turn(hybrids,id,'hybrid-mana-'+key);
  assert.equal(recovered.result.arcaneCultivation?.kind,'circulate',JSON.stringify(recovered.result));
  assert.ok(recovered.state.actors[id].mana>0);
  assert.deepEqual(recovered.state[key][id],initial);
  assert.deepEqual(Object.fromEntries(Object.entries(recovered.state.targets).filter(([,t])=>t.healthCare?.manaRecovery)),rests);
  const funded=turn(recovered.state,id,'hybrid-native-'+key);
  assert.ok(funded.state[key][id][reserve]>0,JSON.stringify(funded.result));
  const studied=turn(funded.state,id,'hybrid-study-'+key);
  assert.ok(studied.state[key][id].study[subject]>0,JSON.stringify(studied.result));
  assert.deepEqual(studied.state[key][id].proofs,initial.proofs);
  assert.deepEqual(studied.state.arcane[id].spells,hybrids.arcane[id].spells);
  assert.deepEqual(studied.state.covenantPacts,hybrids.covenantPacts);
  assert.deepEqual(resolve(studied.state,studied.q,'world').result,studied.result);
  hybrids=studied.state;
 }
 for(const [key,subject,reserve] of subjects){
  const id='independent-'+key,m=s[key][id],known=[...s.actors[id].knowledge],pacts=structuredClone(s.covenantPacts);
  assert.ok(!Object.values(s.targets).some(t=>t.location===location&&t[key]?.kind==='study'&&t[key].subject===subject&&Object.keys(t).every(k=>['location','progress',key].includes(k))));
  if(key!=='transmutation'){
   const relieved=turn(s,id,'relieve-'+key);
   assert.ok(relieved.state[key][id].strain<m.strain,JSON.stringify(relieved.result));
   assert.equal(relieved.state[key][id][reserve],0);assert.equal(relieved.state[key][id].study[subject]??0,0);
   assert.deepEqual(relieved.state[key][id].proofs,m.proofs);s=relieved.state;
  }
  const funded=turn(s,id,'fund-'+key);
  assert.ok(funded.state[key][id][reserve]>0,JSON.stringify(funded.result));assert.equal(funded.state[key][id].study[subject]??0,0);
  const studied=turn(funded.state,id,'study-'+key),next=studied.state[key][id];
  assert.ok(next.study[subject]>0,JSON.stringify(studied.result));assert.equal(next[reserve],funded.state[key][id][reserve]-1);
  assert.equal(studied.state.time-funded.state.time,120);assert.deepEqual(next.proofs,m.proofs);assert.deepEqual(next.open,m.open);
  // Even the shortest valid authored exercise pays its native effort.
  const prepare={dimensional:prepareDimensional,transmutation:prepareTransmutation,covenant:prepareCovenant}[key],t=studied.state.targets[studied.result.npcAction.targetId],d=t[key],p=prepare(funded.state,{actorId:id},t),short=prepare(funded.state,{actorId:id},{...t,[key]:{...d,seconds:d.effort}});
  assert.equal(short.reason,undefined);assert.equal(short.action.seconds,30*d.effort);
  assert.equal(short.studyGain??short.gain,p.studyGain??p.gain);assert.equal(short[reserve],p[reserve]);
  assert.equal(studied.state.time-funded.state.time,p.action.seconds);
  // Full ten-effort preparation retains proportional native expenditure.
  // Preserve actual individual learning, environment and distinct reserves.
  const longTarget={...t,[key]:{...d,effort:10,seconds:300}};
  const fundedCopy=structuredClone(funded.state),owner=fundedCopy.actors[id],principal='extended-study-'+key;
  delete owner.agency;owner.controller=principal;
  const long=prepare(fundedCopy,{actorId:id},longTarget),expected=key==='covenant'?2:3;
  assert.equal(long.reason,undefined,JSON.stringify({key,long}));assert.equal(long[reserve],expected);
  assert.equal(long.action.seconds,300);
  const empty=structuredClone(fundedCopy);empty[key][id][reserve]=expected-1;
  const rejected=prepare(empty,{actorId:id},longTarget);
  assert.equal(rejected.reason,{dimensional:'spatial-resonance',transmutation:'genesis-charge',covenant:'covenant-resonance'}[key]);
  const longId='extended-paid-'+key;fundedCopy.targets[longId]=longTarget;
  const req={requestId:longId,campaignId:fundedCopy.campaignId,expectedRevision:fundedCopy.revision,rulesVersion:fundedCopy.rulesVersion,actorId:id,intent:'cultivate-'+key,targetId:longId};
  const out=resolve(fundedCopy,req,principal);
  assert.equal(out.result.status,'committed',JSON.stringify({key,result:out.result}));assert.equal(out.result.success,true);
  assert.equal(fundedCopy[key][id][reserve]-out.state[key][id][reserve],expected);
  assert.equal(out.state.time-fundedCopy.time,300);assert.deepEqual(out.state[key][id].proofs,fundedCopy[key][id].proofs);
  assert.deepEqual(resolve(out.state,req,principal).result,out.result);validate(out.state);
  assert.deepEqual(studied.state.actors[id].knowledge,known);assert.deepEqual(studied.state.covenantPacts,pacts);
  assert.deepEqual(resolve(studied.state,studied.q,'world').result,studied.result);
  s=studied.state;
 }
 // Entire first personal study benchmark, with paid replenishment and
 // actual Genesis nutrient stock. No external proof is granted.
 for(const [key,subject,reserve] of subjects){
  let x=structuredClone(s);
  const id='independent-'+key,principal='controlled-'+key,law='foundation-'+key;
  delete x.actors[id].agency;x.actors[id].controller=principal;x.actors[id].mana=20000;
  const m=x[key][id],l=x[key+'Laws'][law];delete m.study[subject];m[reserve]=0;m.strain=0;
  if(key==='transmutation')x.goods.stocks[id]={[l.nutrient]:1000};
  const prepare={dimensional:prepareDimensional,transmutation:prepareTransmutation,covenant:prepareCovenant}[key];
  const target=(kind,fields,seconds)=>({location,progress:0,[key]:{law,kind,seconds,dc:1,...fields}});
  const prefix='complete-'+key,ids={study:prefix+'-study',recover:prefix+'-recover',relieve:prefix+'-relieve',nourish:prefix+'-nourish'};
  x.targets[ids.study]=target('study',{subject,effort:10},300);
  x.targets[ids.recover]=key==='dimensional'?target('recover',{effort:10},30):target(key==='transmutation'?'generate-charge':'resonate',{amount:4},30);
  x.targets[ids.relieve]=key==='dimensional'?target('stabilize',{effort:10},30):target('regulate',{amount:4},30);
  if(key==='transmutation')x.targets[ids.nourish]=target('nourish',{amount:4},30);
  validate(x);
  const initial=structuredClone(x),required=l.studyRequirements[subject],counts={study:0,recovery:0,regulation:0,nourishment:0,studySeconds:0,recoverySeconds:0,manaSpent:0,nativeSpent:0,nutrientSpent:0};
  for(let i=0;i<1000&&(x[key][id].study[subject]??0)<required;i++){
   const q={actorId:id},study=prepare(x,q,x.targets[ids.study]);let route='study',p=study;
   if(study.reason){
    assert.ok(['spatial-resonance','genesis-charge','covenant-resonance'].includes(study.reason),JSON.stringify(study));
    route='recover';p=prepare(x,q,x.targets[ids.recover]);
    if(['dimensional-strain','regulatory-strain','covenant-strain'].includes(p.reason)){route='relieve';p=prepare(x,q,x.targets[ids.relieve]);}
    if(p.reason==='metabolic-reserve'){assert.equal(key,'transmutation');route='nourish';p=prepare(x,q,x.targets[ids.nourish]);}
   }
   assert.equal(p.reason,undefined,JSON.stringify({key,route,p}));
   const gain=p.studyGain??p.gain,remaining=p.sustainedRemaining;
   const requested=route==='study'&&remaining?Math.ceil(remaining/gain):1;
   const request={...q,requestId:prefix+'-'+i,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,intent:'cultivate-'+key,targetId:ids[route],...(requested>1?{inputs:{sustainedSessions:requested}}:{})};
   const out=request.inputs?resolveWithinTime(x,request,principal,x.time+30*86400,true):resolve(x,request,principal);
   assert.equal(out.result.status,'committed',JSON.stringify({key,route,result:out.result}));assert.equal(out.result.success,true);
   const sessions=out.result.sustained?.sessions??1,elapsed=out.state.time-x.time;
   assert.equal(elapsed,p.action.seconds*sessions);assert.equal(x.actors[id].mana-out.state.actors[id].mana,p.action.cost*sessions);
   counts.manaSpent+=p.action.cost*sessions;
   if(route==='study'){
    counts.study+=sessions;counts.studySeconds+=elapsed;counts.nativeSpent+=p[reserve]*sessions;
    assert.equal(x[key][id][reserve]-out.state[key][id][reserve],p[reserve]*sessions);
   }else{
    counts.recoverySeconds+=elapsed;
    if(route==='recover'){counts.recovery++;assert.ok(out.state[key][id][reserve]>x[key][id][reserve]);}
    else if(route==='relieve'){counts.regulation++;assert.ok(out.state[key][id].strain<x[key][id].strain);}
    else {counts.nourishment++;counts.nutrientSpent+=p.consume.amount;assert.equal(x.goods.stocks[id][l.nutrient]-out.state.goods.stocks[id][l.nutrient],p.consume.amount);}
   }
   x=out.state;
  }
  assert.equal(x[key][id].study[subject],required);
  assert.equal(initial.actors[id].mana-x.actors[id].mana,counts.manaSpent);
  assert.deepEqual(x[key][id].proofs,initial[key][id].proofs);assert.deepEqual(x[key][id].open,initial[key][id].open);
  assert.deepEqual(x.covenantPacts,initial.covenantPacts);assert.deepEqual(x.divinities,initial.divinities);validate(x);
  ctx.diagnostic(JSON.stringify({discipline:key,completeComprehension:subject,required,elapsed:x.time-initial.time,...counts}));
  if(key!=='covenant'){
   const at=x.time,priorProofs=[...x[key][id].proofs],next=key==='dimensional'?dimensionalFoundationStructures(l,2):genesisFoundationStructures(l,2);
   let formations=0,spent=0;
   const settle=(targetId,intent='cultivate-'+key)=>{
    const q={requestId:prefix+'-advance-'+x.revision,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:id,intent,targetId};
    const out=resolve(x,q,principal);assert.equal(out.result.status,'committed',JSON.stringify({key,targetId,result:out.result}));assert.equal(out.result.success,true,JSON.stringify(out.result));
    assert.deepEqual(resolve(out.state,q,principal).result,out.result);x=out.state;validate(x);
   };
   const fund=targetId=>{
    for(let i=0;i<100;i++){
     const plan=prepare(x,{actorId:id,targetId},x.targets[targetId]);if(!plan.reason)return plan;
     assert.ok(['spatial-resonance','genesis-charge','dimensional-strain','regulatory-strain','metabolic-reserve'].includes(plan.reason),JSON.stringify({key,targetId,plan}));
     let route=plan.reason==='metabolic-reserve'?ids.nourish:['dimensional-strain','regulatory-strain'].includes(plan.reason)?ids.relieve:ids.recover;
     const r=prepare(x,{actorId:id,targetId:route},x.targets[route]);
     if(['dimensional-strain','regulatory-strain'].includes(r.reason))route=ids.relieve;
     if(r.reason==='metabolic-reserve')route=ids.nourish;
     settle(route);
    }
    throw Error('unable to fund '+targetId);
   };
   for(const subject of next){
    if(x[key][id].open.includes(subject))continue;
    const targetId=prefix+'-open-'+subject;x.targets[targetId]=target('open-position',{subject},30);
    const plan=fund(targetId);settle(targetId);formations++;spent+=plan[reserve];
   }
   const proof=prefix+'-proof';
   x.targets[proof]=key==='dimensional'?{location,progress:0,context:{actorId:id,description:'Demonstrate independent spatial orientation.',seconds:30,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law,application:'orient'}}:target('attune',{},30);
   const plan=fund(proof);assert.ok(plan.proof);settle(proof,key==='dimensional'?'attempt':'cultivate-'+key);
   assert.deepEqual(x[key][id].proofs,[...priorProofs,plan.proof]);assert.equal(x[key][id].study[subject],required);
   assert.deepEqual(x.covenantPacts,initial.covenantPacts);assert.deepEqual(x.divinities,initial.divinities);assert.deepEqual(x.divineFirmaments,initial.divineFirmaments);
   ctx.diagnostic(JSON.stringify({discipline:key,attained:2,proof:plan.proof,formations,formationSeconds:x.time-at,nativeSpent:spent+plan[reserve],totalElapsed:x.time-initial.time}));
  }
 }
});


test('independent Arcane and Runic manual comprehension funds missing grammar without granting formula or material proof',()=>{
 const base=createStartingWorld({campaignId:'independent-manual-grammar',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 // Use a real settlement without grammar instruction. Removing authored
 // lessons would invalidate other independent actors' existing goals.
 const targets=Object.values(base.targets),location=targets.find(t=>t.healthCare?.manaRecovery&&!t.secret&&!t.opportunity&&!targets.some(x=>x.location===t.location&&['study-principle','study-glyph'].includes(x.arcane?.kind??x.runic?.kind)))?.location;
 assert.ok(location,'a settlement with ordinary rest and no local grammar curriculum');
 const al=base.arcaneLaws['foundation-arcane'],rl=base.runicLaws['foundation-runic'];
 const parts=['flame','lance'],glyph='thermal-warm',manual='fact-travelling-manual',unknown='fact-unread-manual';
 assert.ok(parts.every(k=>al.principles[k].minimum===0));assert.equal(rl.glyphs[glyph].minimum,0);
 const actor=(key,knowledge)=>({controller:'world',location,mana:0,attribute:100,proficiency:0,knowledge,living:ordinaryHuman(key),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const inputs={entities:{'travelling-manual':{kind:'manual',name:'Travelling manual',summary:'Ordinary recorded grammar',links:[]}},facts:{[manual]:{entityId:'travelling-manual',text:'Known formula and diagram',kind:'fact',discovery:'narrative'},[unknown]:{entityId:'travelling-manual',text:'An unread formula',kind:'fact',discovery:'narrative'}},actors:{'travelling-arcanist':actor('Arcanist',[manual]),'travelling-runist':actor('Runist',[manual])},arcaneEnroll:{'travelling-arcanist':{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}},runicEnroll:{'travelling-runist':{law:'foundation-runic',talent:'B'}},arcaneSpells:{'travelling-formula':{law:'foundation-arcane',name:'Travelling flame',components:parts,seconds:10,manual},'unread-formula':{law:'foundation-arcane',name:'Unread light',components:['light','lance'],seconds:10,manual:unknown}},runicPatterns:{'travelling-diagram':{law:'foundation-runic',name:'Travelling warmer',glyphs:[glyph],material:'continental-inscription-plate',manual}},targets:{'travelling-weave':{location:'asteria-capital',progress:0,arcane:{law:'foundation-arcane',kind:'weave-spell',subject:'travelling-formula',seconds:30,dc:8}},'travelling-draft':{location:'asteria-capital',progress:0,runic:{law:'foundation-runic',kind:'draft-pattern',subject:'travelling-diagram',seconds:30,dc:8}}}};
 const registration=resolve(base,{requestId:'register-travelling-students',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));let s=registration.state;
 Object.assign(s.arcane['travelling-arcanist'],historicalArcane(s,'travelling-arcanist',{circle:0,learnedSpells:[],stability:al.stability}));
 validate(s);
 const turn=(state,id,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));validate(o.state);return {q,...o};};
 for(const [key,id,subject,field] of [['arcane','travelling-arcanist','flame','spells'],['runic','travelling-runist',glyph,'patterns']]){
  s.actors[id].agency.combatTactics=true;validate(s);
  const before=s[key][id],inventory=structuredClone(s.goods?.stocks[id]),known=[...s.actors[id].knowledge];
  const funded=turn(s,id,'fund-'+key);assert.ok(funded.state.actors[id].mana>0,JSON.stringify(funded.result));assert.deepEqual(funded.state[key][id].study,before.study);
  const studied=turn(funded.state,id,'study-'+key),next=studied.state[key][id];
  assert.ok(next.study[subject]>0,JSON.stringify(studied.result));assert.ok(studied.state.actors[id].mana<funded.state.actors[id].mana);
  assert.equal(studied.state.time-funded.state.time,120);assert.deepEqual(next[field],before[field]);assert.deepEqual(studied.state.actors[id].knowledge,known);
  assert.deepEqual(studied.state.goods?.stocks[id],inventory);assert.equal(next.study.light,undefined);
  assert.deepEqual(resolve(studied.state,studied.q,'world').result,studied.result);
  s=studied.state;
 }
});


test('independent Firmament alignment uses a real known local source and does not create domain recognition or divinity points',()=>{
 const base=createStartingWorld({campaignId:'independent-divine-alignment',playerName:'Mira',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const id='quiet-firmament-student',location='valedorn-academy',source='quiet-essence-well',fact='fact-'+source,unknown='undisclosed-essence-well';
 const agency={personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const law='foundation-godhood',inputs={actors:{[id]:{controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[fact],living:{...ordinaryHuman('Independent divinity'),origin:'divine'},agency}},divinities:{[id]:{origin:'traditional'}},divineFirmamentEnroll:{[id]:{law,talent:{group:'godhood',disciplines:['godhood'],profile:'B'}}},entities:{},facts:{},divineEssenceSources:{}};
 for(const k of [source,unknown]){inputs.entities[k]={kind:'divine-source',name:k,summary:'Finite essence',links:[]};inputs.facts['fact-'+k]={entityId:k,text:'A finite deposit.',kind:'fact',discovery:'narrative'};inputs.divineEssenceSources[k]={law,location,fact:'fact-'+k,capacity:100};}
 const registered=resolve(base,{requestId:'register-divine-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state;
 Object.assign(s.divineFirmaments[id],historicalGodhood(s,id,{rank:1,deu:0}));s.actors[id].agency.combatTactics=true;
 validate(s);assert.ok(!Object.values(s.targets).some(t=>t.location===location&&t.godhood?.kind==='refine-firmament'));
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return {q,...o};};
 const first=turn(s,'draw-independent');
 assert.equal(first.result.godhood.kind,'draw-essence');assert.equal(first.state.divineFirmaments[id].deu,100);assert.equal(first.state.divineEssenceSources[source].remaining,0);assert.equal(first.state.divineEssenceSources[unknown].remaining,100);
 const second=turn(first.state,'align-independent'),m=second.state.divineFirmaments[id],prior=first.state.divineFirmaments[id];
 assert.equal(second.result.godhood.kind,'refine-firmament');assert.ok(m.alignment[1]>0);assert.equal(m.deu,prior.deu-4);assert.equal(second.state.time-first.state.time,120);
 const t=second.state.targets[second.result.npcAction.targetId],p=prepareGodhood(first.state,{actorId:id},t),short=prepareGodhood(first.state,{actorId:id},{...t,godhood:{...t.godhood,seconds:t.godhood.amount}});
 assert.equal(short.reason,undefined);assert.equal(short.action.seconds,30*t.godhood.amount);assert.equal(short.gain,p.gain);assert.equal(short.deu,p.deu);
 assert.deepEqual(m.proofs,prior.proofs);assert.deepEqual(m.open,prior.open);assert.deepEqual(second.state.divinities,s.divinities);assert.deepEqual(second.state.divineDomains,s.divineDomains);
 assert.deepEqual(second.state.divineEssenceSources,first.state.divineEssenceSources);assert.deepEqual(resolve(second.state,second.q,'world').result,second.result);
});

test('independent sacred student restores actual mana, completes liturgy and consecrates without a new patron decision',async ctx=>{
 const base=createStartingWorld({campaignId:'independent-sacred-liturgy',playerName:'Mira',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const id='quiet-sacred-student',site='sacred-site-hearth',d=base.mysticismSites[site],law=d.law,location=d.location;
 const actor={controller:'world',location,mana:0,attribute:100,proficiency:0,knowledge:[d.fact],living:ordinaryHuman('Independent sacred student'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const registered=resolve(base,{requestId:'register-sacred-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},mysticismEnroll:{[id]:{law,talent:{group:'mysticism',disciplines:['mysticism'],profile:'B'}}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state;
 Object.assign(s.mysticism[id],historicalMysticism(s,id,{consecration:1,site,charge:0}));
 const required=s.mysticismLaws[law].liturgyRequirements[1];s.mysticism[id].liturgy[1]=required-1;s.actors[id].agency.combatTactics=true;validate(s);
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return {q,...o};};
 // A hybrid with real prior Arcane ignition may fund exactly the same
 // sacred study through its own mana instead of the finite rest target.
 const extra=resolve(s,{requestId:'register-hybrid-sacred',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{arcaneEnroll:{[id]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}}}},'gm');
 assert.equal(extra.result.status,'committed',JSON.stringify(extra.result));const hybrid=extra.state;
 Object.assign(hybrid.arcane[id],historicalArcane(hybrid,id,{circle:0,learnedSpells:[]}));validate(hybrid);
 const personal=turn(hybrid,'circulate-sacred');assert.equal(personal.result.arcaneCultivation.kind,'circulate');assert.ok(personal.state.actors[id].mana>0);assert.deepEqual(personal.state.mysticism[id],hybrid.mysticism[id]);
 const restId='mana-rest-'+location;assert.deepEqual(personal.state.targets[restId],hybrid.targets[restId]);
 // An independently chosen small exercise with two actual mana is
 // affordable even when the conventional six-unit lesson is not.
 // The original hearth site already has an authored six-unit lesson.
 // A new known site under the same patron has no authored curriculum;
 // its independent personal exercise must not replace that lesson.
 const local='quiet-personal-altar',knownSite='fact-'+local;
 const record=resolve(s,{requestId:'record-quiet-personal-altar',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{[local]:{kind:'object',name:'Quiet personal altar',summary:'Known local sacred site',links:[]}},facts:{[knownSite]:{entityId:local,text:'An ordinary local altar of the same patron',kind:'fact',discovery:'narrative'}}}},'gm');
 assert.equal(record.result.status,'committed',JSON.stringify(record.result));
 const reveal=(state,actorId)=>resolve(state,{requestId:'learn-altar-'+actorId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[knownSite]}},'gm');
 const patronKnown=reveal(record.state,d.patron);assert.equal(patronKnown.result.status,'committed',JSON.stringify(patronKnown.result));
 const reg=resolve(patronKnown.state,{requestId:'register-quiet-personal-altar',campaignId:s.campaignId,expectedRevision:patronKnown.state.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{mysticismSites:{[local]:{law,location,patron:d.patron,fact:knownSite}}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
 const learned=reveal(reg.state,id);assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));
 const modest=learned.state;modest.actors[id].mana=2;validate(modest);
 const small=turn(modest,'small-funded-liturgy');
 assert.equal(small.result.mysticism.kind,'study-liturgy');assert.equal(small.state.actors[id].mana,0);assert.equal(small.state.time-modest.time,50);
 assert.equal(small.state.targets[small.result.npcAction.targetId].mysticism.site,local);
 assert.equal(small.state.mysticism[id].liturgy[1],required);assert.deepEqual(small.state.mysticismRequests,modest.mysticismRequests);
 // Complete the whole first post-communion benchmark from zero on a
 // separate controlled history, using the existing certain sustained
 // owner. Every session pays mana and time; the benchmark itself
 // neither consecrates nor supplies a fresh permission.
 {
  let full=structuredClone(learned.state);
  delete full.actors[id].agency;full.actors[id].controller='controlled-sacred';
  full.actors[id].mana=20000;delete full.mysticism[id].liturgy[1];
  const targetId='full-sacred-liturgy',target={location,progress:0,mysticism:{law,site:local,kind:'study-liturgy',amount:6,seconds:300,dc:1}};
  full.targets[targetId]=target;validate(full);
  const initial=structuredClone(full),plan=prepareMysticism(full,{actorId:id},target);
  assert.equal(plan.reason,undefined);
  // A single native preparation quotes the fresh unit. Price the
  // uninterrupted course against the pupil's actual practice load,
  // including fatigue carried through the separate consecration.
  const {studyQuote}=await import('./practice-recovery.mjs');
  const paidSessions=(state,unit,required)=>{
   const quote=studyQuote(state,{actorId:id,intent:'cultivate-mysticism'},{t:target,mysticism:unit});
   const full=quote(Math.floor(state.actors[id].mana/unit.action.cost));
   assert.equal(full.stop,'benchmark-ready');
   assert.equal(full.gain,required);
   assert.ok(quote(full.sessions-1).gain<required);
   return full.sessions;
  };
  const sessions=paidSessions(full,plan,required);
  assert.ok(sessions>Math.ceil(required/plan.gain));
  const q={requestId:'full-paid-liturgy',campaignId:full.campaignId,expectedRevision:full.revision,rulesVersion:full.rulesVersion,actorId:id,intent:'cultivate-mysticism',targetId,inputs:{sustainedSessions:sessions+1}};
  const out=resolveWithinTime(full,q,'controlled-sacred',full.time+30*86400,true);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.equal(out.result.sustained.stop,'benchmark-ready');
  assert.equal(out.result.sustained.sessions,sessions);assert.equal(out.state.time-full.time,sessions*plan.action.seconds);
  assert.equal(out.state.actors[id].mana,full.actors[id].mana-sessions*plan.action.cost);
  assert.equal(out.state.mysticism[id].liturgy[1],required);assert.equal(out.state.mysticism[id].proofs.length,1);
  assert.deepEqual(out.state.mysticismRequests,initial.mysticismRequests);assert.deepEqual(out.state.divinities,initial.divinities);validate(out.state);
  const consecrateId='full-sacred-consecration';out.state.targets[consecrateId]={location,progress:0,mysticism:{law,site:local,kind:'consecrate',seconds:8,dc:1}};
  const proof={...q,requestId:'full-earned-consecration',expectedRevision:out.state.revision,targetId:consecrateId};delete proof.inputs;
  const formed=resolve(out.state,proof,'controlled-sacred');assert.equal(formed.result.status,'committed',JSON.stringify(formed.result));assert.equal(formed.result.success,true);
  assert.equal(formed.state.mysticism[id].proofs.length,2);assert.equal(formed.state.actors[id].mana,out.state.actors[id].mana-6);
  assert.deepEqual(formed.state.mysticismRequests,initial.mysticismRequests);validate(formed.state);
  ctx.diagnostic(JSON.stringify({discipline:'Mysticism',completeLiturgy:required,sessions,elapsed:formed.state.time-initial.time,manaSpent:initial.actors[id].mana-formed.state.actors[id].mana,attained:formed.state.mysticism[id].proofs.length}));
  // Next complete benchmark on the same paid history. Study does not
  // author the independent benediction permission or its proof.
  const nextRequired=formed.state.mysticismLaws[law].liturgyRequirements[2];
  const nextPlan=prepareMysticism(formed.state,{actorId:id},target);
  assert.equal(nextPlan.reason,undefined);
  const nextSessions=paidSessions(formed.state,nextPlan,nextRequired);
  const nextQ={...q,requestId:'full-next-sacred-liturgy',expectedRevision:formed.state.revision,inputs:{sustainedSessions:nextSessions+1}};
  const next=resolveWithinTime(formed.state,nextQ,'controlled-sacred',formed.state.time+30*86400,true);
  assert.equal(next.result.status,'committed',JSON.stringify(next.result));assert.equal(next.result.success,true);
  assert.equal(next.result.sustained.stop,'benchmark-ready');
  assert.equal(next.result.sustained.sessions,nextSessions);assert.equal(next.state.time-formed.state.time,nextSessions*nextPlan.action.seconds);
  assert.equal(next.state.actors[id].mana,formed.state.actors[id].mana-nextSessions*nextPlan.action.cost);
  assert.equal(next.state.mysticism[id].liturgy[2],nextRequired);assert.equal(next.state.mysticism[id].proofs.length,2);
  assert.deepEqual(next.state.mysticismRequests,formed.state.mysticismRequests);assert.deepEqual(next.state.divinities,formed.state.divinities);validate(next.state);
  ctx.diagnostic(JSON.stringify({discipline:'Mysticism',nextLiturgy:nextRequired,sessions:nextSessions,elapsed:next.state.time-formed.state.time,manaSpent:formed.state.actors[id].mana-next.state.actors[id].mana,attained:next.state.mysticism[id].proofs.length}));
 }
 const rested=turn(s,'rest-sacred');assert.ok(rested.state.actors[id].mana>0);assert.deepEqual(rested.state.mysticism[id],s.mysticism[id]);
 const studied=turn(rested.state,'study-sacred');assert.equal(studied.result.mysticism.kind,'study-liturgy');assert.equal(studied.state.mysticism[id].liturgy[1],required);
 assert.ok(studied.state.actors[id].mana<rested.state.actors[id].mana);assert.equal(studied.state.mysticism[id].proofs.length,1);
 const consecrated=turn(studied.state,'consecrate-sacred');assert.equal(consecrated.result.mysticism.kind,'consecrate');assert.equal(consecrated.state.mysticism[id].proofs.length,2);assert.equal(consecrated.state.actors[id].mana,studied.state.actors[id].mana-6);
 assert.deepEqual(consecrated.state.mysticismRequests,s.mysticismRequests);assert.deepEqual(consecrated.state.mysticismBlessings,s.mysticismBlessings);assert.deepEqual(consecrated.state.divinities,s.divinities);assert.deepEqual(resolve(consecrated.state,consecrated.q,'world').result,consecrated.result);
});


test('an independently chosen professional lesson may motivate paid mana recovery before actual mastery, without granting admission',()=>{
 const base=createStartingWorld({campaignId:'independent-professional-study',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const id='independent-scholar',location='asteria-capital',lesson='asteria-public-preparation',rest='mana-rest-'+location;
 const actor={controller:'world',location,mana:0,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Independent scholar'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[{id:'chosen-study',targetId:lesson,intent:'apprentice',motive:'growth',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const {skill:ignored,...publicCourse}=base.targets[lesson].profession;
 const work='independent-archive-shift',shift={location,progress:0,profession:{...publicCourse,kind:'work',requiresSkills:['research'],minimumMastery:{research:10},uses:2,wage:2,cp:1}};
 const registration=resolve(base,{requestId:'register-professional-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},accounts:[id],targets:{[work]:shift}}},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));const s=registration.state;validate(s);
 const turn=(state,requestId)=>{const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return {q,...o};};
 s.actors[id].agency.combatTactics=true;validate(s);
 const rested=turn(s,'fund-professional-study');assert.equal(rested.result.npcAction.targetId,rest);assert.ok(rested.state.actors[id].mana>0);assert.equal(rested.state.actors[id].career,undefined);assert.equal(rested.state.time-s.time,s.targets[rest].healthCare.seconds);
 const studied=turn(rested.state,'perform-professional-study');assert.equal(studied.result.npcAction.targetId,lesson);assert.ok(studied.state.actors[id].career.scholarship.skills.includes('research'));assert.ok(studied.state.actors[id].mana<rested.state.actors[id].mana);
 assert.equal(studied.state.targets[lesson].profession.uses,s.targets[lesson].profession.uses-1);assert.equal(studied.state.organisations['asteria-academy'].members[id],undefined);assert.deepEqual(studied.state.actors[id].career.scholarship.qualifications,[]);assert.deepEqual(resolve(studied.state,studied.q,'world').result,studied.result);
 // The same actor can choose paid work after acquiring the actual skill.
 // A depleted untrained applicant may fund a real relevant lesson, but
 // resting alone cannot grant a skill or credential.
 const duty={id:'chosen-shift',targetId:work,intent:'work',motive:'duty',priority:100,repeat:false,done:false};
 const untrained=structuredClone(s);untrained.actors[id].agency.goals=[duty];validate(untrained);
 const fundedLesson=turn(untrained,'fund-shift-prerequisite');
 assert.equal(fundedLesson.result.npcAction.targetId,rest);
 assert.equal(fundedLesson.state.actors[id].career,undefined);
 assert.deepEqual(fundedLesson.state.targets[work],untrained.targets[work]);
 assert.deepEqual(fundedLesson.state.targets[lesson],untrained.targets[lesson]);
 const noLesson=structuredClone(untrained);noLesson.targets[lesson].profession.uses=0;
 const blocked={requestId:'untrained-shift',campaignId:noLesson.campaignId,expectedRevision:noLesson.revision,rulesVersion:noLesson.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};
 assert.equal(resolve(noLesson,blocked,'world').result.reason,'no-feasible-goal');
 // A chosen but currently unqualified job motivates an actual local
 // prerequisite lesson when the student has the resources to undertake it.
 const aspiring=structuredClone(untrained);aspiring.actors[id].mana=100;validate(aspiring);
 const prerequisite=turn(aspiring,'earn-shift-prerequisite');
 assert.equal(prerequisite.result.npcAction.intent,'apprentice');
 assert.ok(prerequisite.state.actors[id].career.scholarship.skills.includes('research'));
 assert.equal(prerequisite.state.actors[id].agency.goals[0].done,false);
 assert.equal(prerequisite.state.targets[work].profession.uses,aspiring.targets[work].profession.uses);
 assert.deepEqual(prerequisite.state.actors[id].career.scholarship.qualifications,[]);
 assert.deepEqual(resolve(prerequisite.state,prerequisite.q,'world').result,prerequisite.result);
 const tired=structuredClone(studied.state);tired.actors[id].mana=0;tired.actors[id].agency.goals=[duty];validate(tired);
 const ready=turn(tired,'fund-professional-shift');assert.equal(ready.result.npcAction.targetId,rest);
 assert.deepEqual(ready.state.economy.balances,tired.economy.balances);assert.deepEqual(ready.state.targets[work],tired.targets[work]);
 assert.deepEqual(ready.state.actors[id].career,tired.actors[id].career);assert.equal(ready.state.actors[id].agency.goals[0].done,false);
 const paid=turn(ready.state,'perform-professional-shift');assert.equal(paid.result.npcAction.targetId,work);assert.equal(paid.result.occupation.coinDelta,2);
 assert.equal(paid.state.economy.balances[id],ready.state.economy.balances[id]+2);assert.equal(paid.state.economy.balances['asteria-academy'],ready.state.economy.balances['asteria-academy']-2);
 assert.equal(paid.state.targets[work].profession.uses,ready.state.targets[work].profession.uses-1);assert.ok(paid.state.actors[id].mana<ready.state.actors[id].mana);assert.deepEqual(resolve(paid.state,paid.q,'world').result,paid.result);
});

test('earned advanced meridian depth improves actual Martial delivery without increasing the attained realm or granting technique proof',()=>{
 const s=createStartingWorld({campaignId:'martial-depth-delivery',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const m=s.martial.a,l=s.martialLaws[m.law];
 Object.assign(m,historicalMC01(s,'a',{realm:16,vital:100}));
 validate(s);
 const t={location:s.actors.a.location,progress:0,context:{actorId:'a',description:'Release an attained external force art.',seconds:2,cost:0,dc:8,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:{law:m.law,technique:'mc-external',application:'projection'},combat:{kind:'strike',opponent:'test-opponent',damage:1,damageKind:'kinetic',reach:8,scaling:'native'}};
 const output=state=>{
  const p=prepareTechniqueUse(state,{actorId:'a'},t);
  assert.equal(p.reason,undefined);
  const result=nativeOffense(state,'a',t,{technique:p});
  assert.equal(result.reason,undefined);
  return {cost:p.cost,modifier:p.modifier,output:result.potentialDamage};
 };
 const base=output(s),deeper=structuredClone(s),m2=deeper.martial.a;
 // An actually attained art uses less personal force through parallel
 // meridians, retaining its demonstrated release strength.
 const congenital=structuredClone(s),gift='thousandfold-heavenly-meridian',entry=congenital.inheritanceCatalog[gift],dev=congenital.actors.a.living.development;
 dev.ancestry.lineages.push(entry.lineage);dev.constitutions.push({id:gift,nativeLaw:entry.nativeLaw,origin:'inherited',lineage:entry.lineage,expression:'dormant'});
 validate(congenital);const special=output(congenital);assert.ok(special.cost<base.cost);assert.equal(special.output,base.output);
 const q={actorId:'a'},paid=prepareTechniqueUse(congenital,q,t),vital=congenital.martial.a.vital,proofs=structuredClone(congenital.martial.a.depth.techniques);
 applyTechniqueUse(congenital,q,paid);assert.equal(congenital.martial.a.vital,vital-paid.cost);assert.deepEqual(congenital.martial.a.depth.techniques,proofs);validate(congenital);
 for(const k of m2.open.filter(k=>meridians.includes(k)))m2.depth.refined[k]=meridianPracticeCap(l,m2,k);
 validate(deeper);const earned=output(deeper);
 assert.ok(earned.output>base.output);assert.equal(earned.cost,base.cost);assert.equal(earned.modifier,base.modifier);
 assert.deepEqual(m2.mc01,m.mc01);assert.deepEqual(m2.depth.techniques,m.depth.techniques);assert.deepEqual(m2.open,m.open);
 assert.equal(m2.vital,m.vital);assert.equal(deeper.time,s.time);
 // The same preparation cannot give an unrelated native technique.
 const unproven=structuredClone(deeper);delete unproven.martial.a.depth.techniques['mc-external'];
 assert.equal(prepareTechniqueUse(unproven,{actorId:'a'},t).reason,'technique-capability');
});

test('calibrated attained spatial and Genesis preparation reduces late workload but keeps every marginal step harder',ctx=>{
 const s=prepareStartingWorld({campaignId:'cross-native-workload-calibration',foundation:'authored'}).state;
 for(const [name,l,open,throughput,flow,baseLearning] of [
  ['Dimensional',s.dimensionalLaws['foundation-dimensional'],['nucleus-1'],dimensionalStudyThroughput,dimensionalAscension,18],
  ['Genesis',s.transmutationLaws['foundation-transmutation'],['genesis-core'],genesisStudyThroughput,genesisAscension,12]
 ]){
  let oldHours=0,newHours=0;
  for(const learning of [1,baseLearning,name==='Dimensional'?200:80]){
   let previous=0;
   for(const [i,required] of Object.values(l.studyRequirements).entries()){
    const m={open,proofs:Array(i+1).fill('attained')};
    const gain=Math.floor(4*learning*throughput(s,l,m));
    const before=Math.floor(4*learning*Math.sqrt(flow(s,l,m)));
    const hours=Math.ceil(required/gain)/30;
    assert.ok(hours>previous,JSON.stringify({name,i,learning,hours,previous}));
    assert.ok(gain>=before);if(i===0)assert.equal(gain,before);
    if(learning===baseLearning){oldHours+=Math.ceil(required/before)/30;newHours+=hours;}
    previous=hours;
   }
  }
  assert.ok(newHours<oldHours*0.5&&newHours>oldHours*0.25);
  ctx.diagnostic(JSON.stringify({discipline:name,reference:'B aptitude, uninterrupted four-effort study only',oldHours:Math.round(oldHours),newHours:Math.round(newHours)}));
 }
});
test('mature peer reaction comparison permits actual paid combat while large capability gaps remain decisive',ctx=>{
 const base=createStartingWorld({campaignId:'peer-native-reaction',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const id='peer-martial',location=base.actors.a.location;
 const actor={controller:'world',location,mana:100,attribute:26,proficiency:3,knowledge:[],living:ordinaryHuman('Peer martial cultivator'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const t={location,progress:0,context:{actorId:'a',description:'A controlled training exchange between advanced cultivators.',seconds:5,cost:0,dc:8,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:id,damage:12,damageKind:'kinetic',reach:2,repeatable:true}};
 const registered=resolve(base,{requestId:'register-peer-combat',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},martialEnroll:{[id]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}},targets:{'peer-strike':t}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state,prior=structuredClone(s);
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:20,vital:100}));
 Object.assign(s.martial[id],historicalMC01(s,id,{realm:21,vital:100}));
 // Initial fixture geometry uses the existing location-bound owner.
 s.actors.a.combatCoordinates={location,x:0,y:0};
 s.actors[id].combatCoordinates={location,x:1,y:0};
 for(const a of ['a',id]){
  growEmbodiedHealth(prior,s,a);growEndurance(prior,s,a);
  s.actors[a].living.health.stamina=s.actors[a].living.health.maxStamina;
  s.actors[a].attribute=26;s.actors[a].proficiency=3;
 }
 validate(s);
 const a=embodiedCapability(s,'a'),b=embodiedCapability(s,id);
 assert.ok(b.reflexes-a.reflexes>20);assert.ok(reactionPressure(a.reflexes,b.reflexes)<5);
 assert.equal(reactionPressure(100,100),0);assert.equal(reactionPressure(100,200),-reactionPressure(200,100));
 assert.ok(reactionPressure(0,b.reflexes)>20);
 const q={requestId:'peer-actual-strike',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:'peer-strike'};
 const plan=prepareCombat(s,q,s.targets[q.targetId],5);assert.equal(plan.reason,undefined);
 const legacy=structuredClone(s);delete legacy.martialLaws['foundation-martial'].mc01.refinementDepthPercent;
 const old=prepareCombat(legacy,q,legacy.targets[q.targetId],5);assert.equal(old.reason,undefined);
 assert.ok(old.dc-plan.dc>20);
 s.rng=9716;
 const result=resolve(s,q,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);
 assert.ok(result.result.combat.damage>0);assert.ok(result.state.actors.a.living.health.stamina<s.actors.a.living.health.stamina);
 assert.equal(result.state.time-s.time,5);assert.ok(result.state.actors[id].living.health.hp<s.actors[id].living.health.hp);
 validate(result.state);assert.deepEqual(resolve(result.state,q,'player').result,result.result);
 const hurt=structuredClone(s),h=hurt.actors.a.living.health;h.hp=Math.floor(h.maxHp/2);
 const recovery=naturalRecovery(hurt,'a',10,true),quiet=naturalRecovery(hurt,'a',10,false);
 assert.ok(recovery>0&&recovery<=a.force);assert.ok(quiet>recovery);
 assert.ok(recovery<12*a.force-intrinsicDurability(hurt,'a').kinetic);
 ctx.diagnostic(JSON.stringify({reflexes:[a.reflexes,b.reflexes],oldDC:old.dc,newDC:plan.dc,hitDamage:result.result.combat.damage,stamina:s.actors.a.living.health.stamina-result.state.actors.a.living.health.stamina,tenSecondRecovery:recovery,quietTenSeconds:quiet}));
});

test('Martial internal preparation has consistent paid effort and coherent marginal workload across potential grades',ctx=>{
 const s=createStartingWorld({campaignId:'martial-comparative-workload',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const m=s.martial.a,l=s.martialLaws[m.law];Object.assign(m,historicalMC01(s,'a',{realm:9,vital:100}));
 const k=m.open.find(x=>meridians.includes(x)),t=s.targets['mc-refine-'+k],fast={...t,martial:{...t.martial,seconds:1}};
 const ordinary=prepareMartial(s,{actorId:'a'},t),compressed=prepareMartial(s,{actorId:'a'},fast);
 assert.equal(ordinary.reason,undefined);assert.equal(compressed.reason,undefined);
 assert.equal(compressed.action.seconds,120);assert.equal(compressed.gain,ordinary.gain);
 assert.equal(compressed.p.vitalCost,ordinary.p.vitalCost);
 const extended=prepareMartial(s,{actorId:'a'},{...t,martial:{...t.martial,effort:24,seconds:240}});
 assert.equal(extended.reason,undefined);assert.equal(extended.p.vitalCost,2*ordinary.p.vitalCost);
 assert.equal(extended.action.seconds,240);
 const exhausted=structuredClone(s);exhausted.martial.a.vital=ordinary.p.vitalCost;
 assert.equal(prepareMartial(exhausted,{actorId:'a'},{...t,martial:{...t.martial,effort:24,seconds:240}}).reason,'vital-force');
 const counts=[4,20,48,...l.mc01.foundationRefinementMinima,...l.mc01.refinementMinima];
 const estimate=(base,steep,earned=true)=>{let prior=0,previous=0,total=0;
  for(const [i,count] of counts.entries()){
   const need=meridians.map(k=>meridianRefinementBenchmark(l,k,i+7)).sort((a,b)=>a-b).slice(0,count).reduce((a,b)=>a+b,0);
   const learn=steep?martialPreparationLearning(l,base):base*base;
   const gain=steep?Math.floor(12*(earned?martialInternalPractice(l,learn,i+6):learn*(100+10*i)/100)):12*Math.max(1,Math.floor(learn*(100+10*i)/100));
   const hours=Math.ceil((need-prior)/gain)*(steep?120:30)/3600;
   if(steep)assert.ok(hours>previous,JSON.stringify({base,i,hours,previous}));
   previous=hours;prior=need;total+=hours;
  }
  return total;
 };
 assert.equal(martialPreparationLearning(l,1),1);
 assert.equal(martialPreparationLearning(l,8),24);
 assert.equal(martialPreparationLearning(l,32),192);
 for(const base of [1,2,3,5,8,12,20,32]){const before=estimate(base,false),previous=estimate(base,true,false),after=estimate(base,true);assert.ok(after>before);assert.ok(after<previous);ctx.diagnostic(JSON.stringify({discipline:'Martial',baseAptitude:base,meridianOnlyBeforeHours:Math.round(before),previousSteepHours:Math.round(previous),meridianOnlyAfterHours:Math.round(after)}));}
 assert.ok(estimate(1,true)<estimate(1,true,false)*0.4);
 assert.ok(estimate(32,true)>estimate(32,true,false)*0.98);
 assert.ok(estimate(32,true)<estimate(8,true)/5);
 assert.ok(estimate(8,true)<estimate(1,true)/8);
 assert.equal(martialInternalPractice(l,1,6),1);
 assert.equal(martialInternalPractice(l,1,22,3),3*martialInternalPractice(l,1,22));
 assert.equal(martialInternalPractice({...l,mc01:{...l.mc01,refinementDepthPercent:undefined}},1,22),1);
 validate(s);
});

test('complete Martial meridian and Soul refinement requirements consume actual native reserves and preparation time',ctx=>{
 for(const key of ['martial','soul']){
  let s=createStartingWorld({campaignId:'complete-'+key,playerName:'Mira',region:key==='martial'?'dravaryn':'elaris',creation:{origin:'commoner',discipline:key},progressionDifficulty:'high'});
  s.actors.a.attribute=100;
  if(key==='martial')Object.assign(s.martial.a,historicalMC01(s,'a',{realm:9,vital:0}));
  else s.souls.a=historicalSoul(s,'a',{stage:8,su:0});
  const owner=key==='martial'?'martial':'souls',reserve=key==='martial'?'vital':'su',m=s[owner].a,l=s[key+'Laws'][m.law];
  const subject=key==='martial'?m.open.find(k=>meridians.includes(k)):'refinement';
  const read=x=>key==='martial'?x[owner].a.depth.refined[subject]??0:x[owner].a.refinement;
  const required=key==='martial'?meridianPracticeCap(l,m,subject):soulStudyRequired(l,m,subject);
  const prepare=key==='martial'?prepareMartial:prepareSoul,studyId='full-native-study',recoverId='full-native-recovery',location=s.actors.a.location;
  const lesson=s.targets[key==='martial'?'mc-refine-'+subject:'elaris-soul-study-refinement'][key];
  s.targets[studyId]={location,progress:0,[key]:{...lesson,dc:1}};
  s.targets[recoverId]={location,progress:0,[key]:{law:m.law,kind:key==='martial'?'circulate':'meditate',seconds:30,dc:1,cost:0,effort:10,...(key==='martial'?{vitalCost:0}:{su:0})}};
  validate(s);
  const initial=structuredClone(s),counts={study:0,recovery:0,nativeSpent:0,nativeRestored:0,studySeconds:0,recoverySeconds:0};
  for(let i=0;i<1000&&read(s)<required;i++){
   let id=studyId,p=prepare(s,{actorId:'a'},s.targets[id]);
   if(p.reason){assert.equal(p.reason,key==='martial'?'vital-force':'soul-units');id=recoverId;p=prepare(s,{actorId:'a'},s.targets[id]);}
   assert.equal(p.reason,undefined,JSON.stringify(p));
   const sessions=p.sustainedRemaining?Math.ceil(p.sustainedRemaining/p.gain):1;
   const q={requestId:key+'-full-'+i,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-'+key,targetId:id,...(sessions>1?{inputs:{sustainedSessions:sessions}}:{})};
   const out=q.inputs?resolveWithinTime(s,q,'player',s.time+30*86400,true):resolve(s,q,'player');
   assert.equal(out.result.status,'committed',JSON.stringify({key,id,result:out.result}));assert.equal(out.result.success,true);
   const n=out.result.sustained?.sessions??1,elapsed=out.state.time-s.time,delta=out.state[owner].a[reserve]-s[owner].a[reserve];
   assert.equal(elapsed,n*p.action.seconds);
   assert.equal(s.actors.a.mana-out.state.actors.a.mana,n*p.action.cost);
   if(id===studyId){const cost=p.p[key==='martial'?'vitalCost':'su'];assert.equal(delta,-n*cost);counts.study+=n;counts.nativeSpent-=delta;counts.studySeconds+=elapsed;}
   else{assert.ok(delta>0);counts.recovery+=n;counts.nativeRestored+=delta;counts.recoverySeconds+=elapsed;}
   s=out.state;
  }
  assert.equal(read(s),required);
  assert.equal(s[owner].a[reserve],initial[owner].a[reserve]+counts.nativeRestored-counts.nativeSpent);
  assert.deepEqual(s[owner].a.proofs,initial[owner].a.proofs);assert.deepEqual(s[owner].a.open,initial[owner].a.open);
  if(key==='martial')assert.deepEqual(s.martial.a.mc01,initial.martial.a.mc01);
  assert.deepEqual(s.divinities,initial.divinities);validate(s);
  ctx.diagnostic(JSON.stringify({discipline:key,completeComprehension:subject,initial:read(initial),required,elapsed:s.time-initial.time,...counts}));
 }
});

test('high Arcane and Runic curricula pay their actual effort and preserve distinct formula and pattern mastery',ctx=>{
 const a=createStartingWorld({campaignId:'arcane-workload',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty:'high'});
 const al=a.arcaneLaws['foundation-arcane'];
 assert.equal(a.targets['asteria-arcane-circuit-6-practice'].arcane.seconds,120);
 assert.equal(a.targets['arcane-apex-practice-20'].arcane.seconds,120);
 a.actors.a.attribute=100;
 Object.assign(a.arcane.a,historicalArcane(a,'a',{circle:0,learnedSpells:[],stability:al.stability}));
 const short={location:a.actors.a.location,progress:0,arcane:{law:'foundation-arcane',kind:'study-principle',subject:'flame',seconds:1,effort:6,dc:8}};
 const reg=resolve(a,{requestId:'register-paid-study',campaignId:a.campaignId,expectedRevision:a.revision,rulesVersion:a.rulesVersion,intent:'gm-register',inputs:{targets:{'paid-principle':short}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const s=reg.state;
 const plan=prepareArcane(s,{actorId:'a'},short);assert.equal(plan.reason,undefined);assert.equal(plan.action.seconds,120);assert.equal(plan.action.cost>0,true);
 const q={requestId:'paid-principle',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-arcane',targetId:'paid-principle'};
 const done=resolve(s,q,'player');assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);
 assert.equal(done.state.time-s.time,120);assert.equal(s.actors.a.mana-done.state.actors.a.mana,plan.action.cost);
 assert.equal(done.state.arcane.a.study.flame,plan.gain);assert.deepEqual(done.state.arcane.a.spells,s.arcane.a.spells);assert.equal(done.state.arcane.a.circle,0);validate(done.state);
 assert.deepEqual(resolve(done.state,q,'player').result,done.result);
 assert.equal(arcanePreparationSeconds({...al,masteryGrowth:undefined},short.arcane),1);
 const rune=createStartingWorld({campaignId:'runic-workload',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'runic'},progressionDifficulty:'high'});
 const rl=rune.runicLaws['foundation-runic'];
 for(const id of ['continental-runic-warm','continental-runic-practice-1','continental-runic-practice-extended','runic-apex-practice-unified']){
  assert.equal(rune.targets[id].runic.effort,4);assert.equal(rune.targets[id].runic.seconds,120);
 }
 const drill={...rune.targets['continental-runic-warm'],location:rune.actors.a.location,runic:{law:'foundation-runic',kind:'study-glyph',subject:'thermal-warm',seconds:1,dc:8}};
 const rp=prepareRunic(rune,{actorId:'a'},drill);assert.equal(rp.reason,undefined);assert.equal(rp.action.seconds,30);
 const ordinary=prepareRunic(rune,{actorId:'a'},{...drill,runic:{...drill.runic,effort:4,seconds:120}});
 assert.equal(ordinary.gain,4*rp.gain);assert.equal(ordinary.action.cost,rp.action.cost);
 assert.ok(patternPracticeRequired(rl,rune.runicPatterns['continental-runic-unified-pattern'])>patternPracticeRequired(rl,rune.runicPatterns['continental-warm-pattern-5']));
 let oldArcane=0,newArcane=0;
 for(let i=6;i<=20;i++){
  const formula=a.arcaneSpells['academy-circuit-'+i],m={circle:i-1,open:['core']};
  const gain=Math.floor(6*arcanePreparationLearning(al,8,8,m.circle)*arcaneStudyThroughput(a,al,m)),sessions=Math.ceil(spellPracticeRequired(al,formula)/gain);
  oldArcane+=sessions*30/3600;newArcane+=sessions*120/3600;
 }
 assert.ok(newArcane>oldArcane*3.99);
 // Each existing apex principle is independent comprehension, not a
 // requirement to adopt the academy's particular formula or art.
 let lastTotal=Infinity;
 for(const [index,aptitude] of [1,2,3,5,8,12,20,32].entries()){
  const marginal=[];let last=0,total=0;
  for(let circle=16;circle<=20;circle++){
   const subject=arcaneCirclePrinciple(al,circle),principle=al.principles[subject],formula=a.arcaneSpells['academy-circuit-'+circle],m={circle:circle-1,open:['core']};
   assert.equal(principle.minimum,circle-1);
   assert.equal(a.targets['arcane-apex-study-'+circle].arcane.subject,subject);
   const gain=Math.floor(6*arcanePreparationLearning(al,aptitude,aptitude,m.circle)*arcaneStudyThroughput(a,al,m));
   const sessions=Math.ceil(principle.study/gain)+Math.ceil(spellPracticeRequired(al,formula)/gain);
   assert.ok(sessions>last,JSON.stringify({aptitude,circle,sessions,last}));last=sessions;total+=sessions;marginal.push(sessions/30);
  }
  assert.ok(total<lastTotal);lastTotal=total;
  ctx.diagnostic(JSON.stringify({discipline:'Arcane apex principle and formula preparation',profile:['F','E','D','C','B','A','S','SS'][index],hours:Math.round(total/30),marginalHours:marginal.map(Math.round)}));
 }
 assert.equal(arcaneCirclePrinciple({...al,masteryGrowth:undefined},16),null);
 const orders=[0,1,2,3,4,8,9,15],patterns=[...Array.from({length:5},(_,i)=>'continental-warm-pattern-'+(i+1)),'continental-runic-pattern-extended','continental-runic-pattern-expanded','continental-runic-unified-pattern'];
 let oldRunic=0,newRunic=0;
 for(const [i,id] of patterns.entries()){
  const p=patternPracticeRequired(rl,rune.runicPatterns[id]),gain=runicPreparationLearning(rl,6,1,0,orders[i])*(1+orders[i]/3);
  oldRunic+=Math.ceil(p/Math.floor(gain))*120/3600;newRunic+=Math.ceil(p/Math.floor(4*gain))*120/3600;
 }
 assert.ok(newRunic<oldRunic*0.26);
 // Each sovereign architectural principle now has its own actual native
 // glyph workload, in addition to the corresponding functioning proof.
 const grades=[1,2,3,4,6,8,12,16];let previousTotal=Infinity;
 for(const [index,aptitude] of grades.entries()){
  let previous=0,total=0;const marginal=[];
  for(let n=6;n<=16;n++){
   const glyph=runicOrderStudy(rl,n),g=rl.glyphs[glyph],order=n-1,t=rune.targets['runic-apex-study-order-'+n];
   assert.equal(g.minimum,order);assert.equal(t.runic.subject,glyph);assert.equal(t.runic.effort,4);
   const gain=Math.floor(4*runicPreparationLearning(rl,aptitude,1,0,order)*(1+order/3));
   const sessions=Math.ceil(g.study/gain);
   assert.ok(sessions>previous,JSON.stringify({aptitude,n,sessions,previous}));previous=sessions;total+=sessions;marginal.push(sessions);
  }
  assert.ok(total<previousTotal);previousTotal=total;
  ctx.diagnostic(JSON.stringify({discipline:'Runic sovereign glyph preparation',profile:['F','E','D','C','B','A','S','SS'][index],hours:Math.round(total/30),marginalHours:marginal.map(x=>Math.round(x/30))}));
 }
 const scholar=structuredClone(rune);scholar.runic.a.order=10;
 const lesson={...scholar.targets['runic-apex-study-order-11'],location:scholar.actors.a.location};
 const prepared=prepareRunic(scholar,{actorId:'a'},lesson);assert.equal(prepared.reason,undefined);assert.equal(prepared.action.seconds,120);assert.ok(prepared.gain>0);
 assert.equal(runicOrderStudy({...rl,masteryGrowth:undefined},11),null);
 ctx.diagnostic(JSON.stringify({reference:'B-grade authored formula/pattern practice only, no external achievements or recovery',arcane:{before:Math.round(oldArcane),after:Math.round(newArcane)},runic:{before:Math.round(oldRunic),after:Math.round(newRunic)}}));
 const baseCost=runicPracticeCost(rune,'a',rl,'practice-pattern',60),higher=structuredClone(rune);higher.runic.a.order=9;
 assert.ok(runicPracticeCost(higher,'a',rl,'practice-pattern',60)<baseCost);
 assert.equal(runicPracticeCost(higher,'a',rl,'inscribe',60),60);
 assert.equal(runicPracticeCost(higher,'a',rl,'study-glyph',60),runicPracticeCost(rune,'a',rl,'study-glyph',60));
 validate(rune);
 // Complete the entire early native comprehension benchmarks. Arcane
 // replenishes its own finite mana through real circulation; the Runic
 // test begins with a declared workshop study budget, not free study.
 for(const [key,source,target,prepare,required] of [
  ['arcane',s,{location:s.actors.a.location,progress:0,arcane:{...short.arcane,seconds:120,dc:1}},prepareArcane,al.principles.flame.study],
  ['runic',rune,{location:rune.actors.a.location,progress:0,runic:{...drill.runic,effort:4,seconds:120,dc:1}},prepareRunic,rl.glyphs['thermal-warm'].study]
 ]){
  let x=structuredClone(source);x.actors.a.attribute=100;
  if(key==='runic')x.actors.a.mana=20000;
  const id='paid-complete-'+key,subject=target[key].subject;x.targets[id]=target;
  const rest='paid-native-circulation';
  if(key==='arcane')x.targets[rest]={location:target.location,progress:0,arcane:{law:al.id??'foundation-arcane',kind:'circulate',effort:10,seconds:30,dc:1}};
  validate(x);
  const initial=structuredClone(x),native=initial[key].a,counts={study:0,recovery:0,manaSpent:0,manaRestored:0,studySeconds:0,recoverySeconds:0};
  for(let i=0;i<1000&&(x[key].a.study[subject]??0)<required;i++){
   let plan=prepare(x,{actorId:'a'},target),destination=id;
   assert.equal(plan.reason,undefined);
   if(x.actors.a.mana<plan.action.cost){
    assert.equal(key,'arcane','Declared Runic study budget exhausted');
    destination=rest;plan=prepareArcane(x,{actorId:'a'},x.targets[rest]);assert.equal(plan.reason,undefined);
   }
   const requested=Math.ceil((plan.sustainedRemaining??plan.gain)/plan.gain);
   const q={requestId:id+'-'+i,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:'a',intent:'cultivate-'+key,targetId:destination,...(requested>=2&&plan.sustainedRemaining?{inputs:{sustainedSessions:requested}}:{})};
   const done=q.inputs?resolveWithinTime(x,q,'player',x.time+30*86400,true):resolve(x,q,'player');
   assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);
   const sessions=done.result.sustained?.sessions??1,elapsed=done.state.time-x.time;
   assert.equal(elapsed,sessions*plan.action.seconds);
   if(destination===id){
    assert.equal(x.actors.a.mana-done.state.actors.a.mana,sessions*plan.action.cost);
    counts.study+=sessions;counts.studySeconds+=elapsed;counts.manaSpent+=sessions*plan.action.cost;
   }else{
    const recovered=done.state.actors.a.mana-x.actors.a.mana;assert.ok(recovered>0);
    counts.recovery+=sessions;counts.recoverySeconds+=elapsed;counts.manaRestored+=recovered;
   }
   x=done.state;
  }
  const after=x[key].a;assert.equal(after.study[subject],required);assert.equal(x.actors.a.mana,initial.actors.a.mana-counts.manaSpent+counts.manaRestored);
  if(key==='arcane'){assert.equal(after.circle,native.circle);assert.deepEqual(after.spells,native.spells);}
  else{assert.equal(after.order,native.order);assert.deepEqual(after.patterns,native.patterns);assert.deepEqual(x.runicArtifacts,initial.runicArtifacts);}
  assert.deepEqual(x.divinities,initial.divinities);validate(x);
  ctx.diagnostic(JSON.stringify({discipline:key,completeComprehension:subject,required,elapsed:x.time-initial.time,...counts}));
 }
});

test('steep Soul coherence depletion reduces real paid spiritual output, evasion, resistance and ward control before collapse',ctx=>{
 let s=createStartingWorld({campaignId:'soul-condition-combat',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 s.actors.a.attribute=100;
 const m=s.souls.a,l=s.soulLaws[m.law],location=s.actors.a.location,unformed=structuredClone(s);
 Object.assign(m,historicalSoul(s,'a',{stage:8,su:20}));
 developHistoricalSoul(s,'a',{stage:9,manifestationAnchors:{projection:'anchor-1'}});
 growEmbodiedHealth(unformed,s,'a');growEndurance(unformed,s,'a');
 const cap=soulView(s,'a').soul.maxCoherence;
 m.coherence=cap;m.su=soulView(s,'a').soul.capacity;
 assert.ok(cap>200);validate(s);
 const enemy='condition-peer',target={location,progress:0,context:{actorId:'a',description:'Paid local projected spiritual contact',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:m.law,minimum:9,su:6,form:'projection'},combat:{kind:'strike',opponent:enemy,damage:1,damageKind:'spiritual',scaling:'native',repeatable:true}};
 const r=resolve(s,{requestId:'register-condition-combat',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors:{[enemy]:{controller:'world',location,mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Spiritual training opponent'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}}},targets:{'condition-strike':target}}},'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const act=(state,id,intent='cultivate-soul')=>{
  const q={requestId:id+'-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId:id};
  const out=resolve(state,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);return {q,...out};
 };
 s=act(s,'elaris-soul-project-soul').state;
 const damaged=structuredClone(s);damaged.souls.a.coherence=Math.floor(cap/2);
 assert.equal(soulCombatCondition(s,'a'),100);assert.ok(damaged.souls.a.coherence>100);
 assert.ok(soulCombatCondition(damaged,'a')>=49&&soulCombatCondition(damaged,'a')<=50);
 const legacy=structuredClone(damaged);delete legacy.soulLaws[m.law].refinementRequirements;
 assert.equal(soulCombatCondition(legacy,'a'),100);
 const plan=x=>prepareSoulAccess(x,{actorId:'a'},target),p=plan(s),d=plan(damaged);
 assert.equal(p.reason,undefined);assert.equal(d.reason,undefined);assert.equal(d.su,p.su);
 const healthy=nativeOffense(s,'a',target,{soulAccess:p}),weak=nativeOffense(damaged,'a',target,{soulAccess:d});
 assert.ok(healthy.potentialDamage>weak.potentialDamage);
 assert.ok(nativeEvasion(s,'a','spiritual','soul')>nativeEvasion(damaged,'a','spiritual','soul'));
 assert.ok(intrinsicDurability(s,'a').spiritual>intrinsicDurability(damaged,'a').spiritual);
 const full=act(s,'condition-strike','attempt'),half=act(damaged,'condition-strike','attempt');
 assert.equal(full.result.soulUse.suDelta,half.result.soulUse.suDelta);
 assert.equal(full.result.combat.offense.potentialDamage,healthy.potentialDamage);
 assert.equal(half.result.combat.offense.potentialDamage,weak.potentialDamage);
 assert.equal(full.state.time-s.time,5);assert.equal(half.state.time-damaged.time,5);
 assert.deepEqual(resolve(half.state,half.q,'player').result,half.result);
 // Compare the same paid spiritual release against two lawful native
 // defenders, using their actual body and channel-specific resistance.
 const opponents=[];let encounter;
 for(const [system,stage,band] of [['martial',8,'matched-force'],['soul',8,'matched-force'],['martial',10,'advanced-contact'],['soul',9,'advanced-contact']]){
  const skill=system==='martial'?'martial':'soul',law='foundation-'+skill;
  const reg=resolve(s,{requestId:'enroll-spiritual-opponent-'+system+'-'+stage,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{[skill+'Enroll']:{[enemy]:{law,talent:{group:skill,disciplines:[skill],profile:'B'}}}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const state=reg.state,prior=structuredClone(state);
  if(system==='martial')Object.assign(state.martial[enemy],historicalMC01(state,enemy,{realm:stage,vital:100}));
  else{
   Object.assign(state.souls[enemy],historicalSoul(state,enemy,{stage:8,su:0}));
   if(stage===9)developHistoricalSoul(state,enemy,{stage:9,manifestationAnchors:{projection:'anchor-1'}});
   state.souls[enemy].coherence=soulView(state,enemy).soul.maxCoherence;
  }
  growEmbodiedHealth(prior,state,enemy);growEndurance(prior,state,enemy);validate(state);
  const defence=intrinsicDurability(state,enemy),hp=state.actors[enemy].living.health.hp;
  const hit=act(state,'condition-strike','attempt');
  assert.equal(hit.result.combat.offense.potentialDamage,full.result.combat.offense.potentialDamage);
  assert.equal(hit.result.soulUse.suDelta,full.result.soulUse.suDelta);
  assert.equal(hit.state.time-state.time,5);
  assert.ok(hit.state.actors[enemy].living.health.hp<hp);
  assert.deepEqual(resolve(hit.state,hit.q,'player').result,hit.result);
  if(system==='martial')assert.equal(hit.state.martial[enemy].vital,state.martial[enemy].vital);
  else assert.equal(hit.state.souls[enemy].su,state.souls[enemy].su);
  validate(hit.state);
  const damage=hp-hit.state.actors[enemy].living.health.hp;
  if(system==='martial'&&stage===10)encounter=structuredClone(state);
  opponents.push({system,stage,band,force:embodiedCapability(state,enemy).force,defence,hp,damage,percentHpLost:100*damage/hp,output:hit.result.combat.offense.potentialDamage,suSpent:-hit.result.soulUse.suDelta});
 }
 // First compare equal physical capability, not matching rank numbers.
 assert.equal(opponents[0].force,opponents[1].force);
 assert.equal(opponents[0].hp,opponents[1].hp);
 assert.equal(opponents[0].defence.spiritual,0);
 assert.ok(opponents[1].defence.spiritual>0);
 assert.ok(opponents[0].percentHpLost>opponents[1].percentHpLost);
 // At the second contact band, neither physique may have a tenfold HP
 // advantage merely from its native health conversion.
 assert.ok(opponents[2].hp/opponents[3].hp>0.5&&opponents[2].hp/opponents[3].hp<2);
 assert.ok(opponents[2].damage>opponents[3].damage);
 assert.ok(opponents.every(x=>x.percentHpLost>0&&x.percentHpLost<100));
 ctx.diagnostic(JSON.stringify({crossSystem:'Paid Soul projection, matched physical capability and advanced-contact bands; not full encounters',attacker:{force:embodiedCapability(s,'a').force,hp:s.actors.a.living.health.maxHp},opponents}));
 // The same lawful histories now act as independent combatants. Their
 // initial challenge is a one-time goal, not a scripted sequence of
 // reactions. Subsequent choices use actual observed hostile contact.
 const context=(actorId,seconds,cost=0)=>({actorId,description:'Local training encounter',seconds,cost,dc:1,uses:1,requiresKnowledge:[],successFacts:[]});
 const targets={
  'calibration-heavy-projection':{...structuredClone(encounter.targets['condition-strike']),context:{...encounter.targets['condition-strike'].context,seconds:8},combat:{...encounter.targets['condition-strike'].combat,tempo:'heavy'}},
  'calibration-soul-withdraw':{location,progress:0,context:context('a',3,1),combat:{kind:'reposition',from:{x:0,y:0},to:{x:-4,y:0},requires:['movement'],repeatable:true}},
  'calibration-soul-return':{location,progress:0,context:context('a',3,1),combat:{kind:'reposition',from:{x:-4,y:0},to:{x:0,y:0},requires:['movement'],repeatable:true}},
  'calibration-return':{location,progress:0,context:context(enemy,5),combat:{kind:'strike',opponent:'a',damage:12,damageKind:'kinetic',reach:2,repeatable:true}},
  'calibration-recover-a':{location,progress:0,context:context('a',10),combat:{kind:'recover',repeatable:true}},
  'calibration-recover-b':{location,progress:0,context:context(enemy,10),combat:{kind:'recover',repeatable:true}},
  'calibration-evade':{location,progress:0,context:context(enemy,3,1),combat:{kind:'guard',mode:'evade',repeatable:true}},
  'calibration-withdraw':{location,progress:0,context:context(enemy,3,1),combat:{kind:'reposition',from:{x:1,y:0},to:{x:5,y:0},repeatable:true}},
  'calibration-close':{location,progress:0,context:context(enemy,3,1),combat:{kind:'reposition',from:{x:5,y:0},to:{x:1,y:0},repeatable:true}}
 };
 const registration=resolve(encounter,{requestId:'register-adaptive-contact',campaignId:encounter.campaignId,expectedRevision:encounter.revision,rulesVersion:encounter.rulesVersion,intent:'gm-register',inputs:{targets}},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));encounter=registration.state;
 const agency=()=>({personality:{ambition:90,diligence:80,caution:20,compassion:30,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 for(const [i,id] of ['a',enemy].entries()){
  const actor=encounter.actors[id];actor.controller='world';actor.agency=agency();actor.attribute=100;
  actor.combatCoordinates={location,x:i,y:0};
  actor.living.health.stamina=actor.living.health.maxStamina;
 }
 // This is a disposable test branch, not a transfer of any campaign
 // character. The cloned player persona is intentionally not an NPC record.
 delete encounter.personas?.a;
 encounter.actors.a.agency.goals=[{id:'opening-contact',targetId:'condition-strike',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 validate(encounter);
 {
  // The investigator draws the escort out of reach, lets him disengage,
  // then presses the returning opponent with a real projected contact.
  let duel=structuredClone(encounter);const records=[],start=duel.time;
  const act=(id,targetId,intent='attempt')=>{const out=gmSceneAction(duel,id,'gm-soul-scene-'+records.length,intent,targetId);records.push({actor:id,target:targetId,seconds:out.state.time-duel.time,hit:out.result.combat?.hit,damage:out.result.combat?.damage??0,su:out.result.soulUse?.suDelta,position:out.state.actors[id].combatCoordinates});duel=out.state;return out.result;};
  const first=act('a','calibration-heavy-projection');assert.ok(first.soulUse.suDelta<0);assert.equal(first.combat.controlledOutput,undefined);
  const deadline=duel.actors.a.combatRecovery.until,stamina=duel.actors.a.living.health.stamina;
  assert.equal(duel.actors.a.combatRecovery.cause,'exertion');
  const escape=act('a','calibration-soul-withdraw');assert.equal(escape.combat.moved,true);
  assert.equal(duel.actors.a.combatCoordinates.x,-4);assert.ok(duel.actors.a.living.health.stamina<stamina);
  assert.equal(duel.actors.a.combatRecovery.until,deadline);assert.ok(duel.time<deadline);
  // Retreat is not an offensive recovery bypass.
  const blocked=prepareCombat(duel,{actorId:'a',intent:'attempt'},duel.targets['calibration-heavy-projection'],8,{soulAccess:prepareSoulAccess(duel,{actorId:'a'},duel.targets['calibration-heavy-projection'])});assert.equal(blocked.reason,'combat-recovering');
  if(duel.actors[enemy].living.health.hp){
   act(enemy,'calibration-withdraw');
   act(enemy,'calibration-recover-b');
   if(duel.actors.a.combatCoordinates?.x===-4)act('a','calibration-soul-return');
   if(duel.actors[enemy].combatCoordinates?.x===5)act(enemy,'calibration-close');
   if(duel.actors[enemy].combatCoordinates?.x===1)act(enemy,'calibration-return');
  }
  assert.deepEqual(duel.souls.a.proofs,encounter.souls.a.proofs);
  ctx.diagnostic(JSON.stringify({encounter:'GM-directed Soul pursuit and Martial return',elapsed:duel.time-start,records}));
 }
 const beforeCombat=encounter.time,contacts=[];
 // Longer autonomous exchange: actors choose their own maintenance,
 // attacks, retreat or disengagement; no scripted continuation.
 for(let i=0;i<36;i++){
  const id=i%2===0?'a':enemy;
  if(!encounter.actors[id].living.health.hp||!encounter.actors[id==='a'?enemy:'a'].living.health.hp)break;
  const q={requestId:'adaptive-contact-'+i,campaignId:encounter.campaignId,expectedRevision:encounter.revision,rulesVersion:encounter.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};
  const result=resolve(encounter,q,'world');
  if(result.result.status!=='committed'){contacts.push({actor:id,rejected:result.result.reason});continue;}
  assert.ok(result.state.time>encounter.time);
  const contact=result.result.combat;
  if(contact?.kind==='strike'&&contact.hit&&contact.impact?.output>0){
   const memory=result.state.actors[id].agency.memory.at(-1);
   assert.deepEqual(memory.strikeContact,{output:contact.impact.output,delivered:contact.impact.delivered});
   assert.equal(memory.actorId,id);
  }
  assert.deepEqual(resolve(result.state,q,'world').result,result.result);
  validate(result.state);
  const h=result.state.actors[id].living.health;
  contacts.push({actor:id,action:result.result.npcAction?.targetId,kind:result.result.combat?.kind??'native',success:result.result.success,damage:result.result.combat?.damage??0,elapsed:result.state.time-encounter.time,hp:h.hp,stamina:h.stamina,su:result.state.souls?.[id]?.su,vital:result.state.martial?.[id]?.vital,position:result.state.actors[id].combatCoordinates});
  encounter=result.state;
 }
 assert.ok(contacts.some(x=>x.actor==='a'&&x.action==='condition-strike'));
 assert.ok(contacts.some(x=>x.actor===enemy&&x.action),JSON.stringify(contacts));
 assert.ok(combatAwareness(encounter,enemy).history.length||encounter.actors[enemy].agency.memory.length);
 ctx.diagnostic(JSON.stringify({encounter:'Independent Soul projection and Martial physical response',elapsed:encounter.time-beforeCombat,contacts}));
 // A health-only change cannot change an undamaged current actor's
 // offensive tactical assessment. Use the prepared opening and witnessed
 // engagement rather than an invented enemy resistance profile.
 const scoreState=structuredClone(registration.state);
 scoreState.actors.a.agency=agency();
 const q={actorId:'a',intent:'attempt',targetId:'condition-strike'},g={targetId:'condition-strike',intent:'attempt'},scorePlan=prepareCombat(scoreState,q,scoreState.targets[g.targetId],5,{soulAccess:prepareSoulAccess(scoreState,q,scoreState.targets[g.targetId])});
 assert.equal(scorePlan.reason,undefined);
 const awareness={threats:new Map([[enemy,{actorId:enemy,kind:'kinetic',time:scoreState.time}]]),history:[],defences:[],trails:[]};
 const prepared={combat:scorePlan,action:{cost:0,seconds:5}};
 const oldScore=tacticalAdjustment(scoreState,'a',g,prepared,awareness);
 scoreState.actors.a.living.health.hp*=2;scoreState.actors.a.living.health.maxHp*=2;
 assert.equal(tacticalAdjustment(scoreState,'a',g,prepared,awareness),oldScore);
 // A prepared bodily strike is judged by its actual output too. Use the
 // same target, motive, timing and remembered contact for the comparison.
 const physical=structuredClone(scoreState);
 physical.targets['condition-strike']={...physical.targets['condition-strike'],combat:{kind:'strike',opponent:enemy,damage:12,damageKind:'kinetic',reach:2,repeatable:true}};
 delete physical.targets['condition-strike'].soulAccess;
 physical.actors.a.combatCoordinates={location,x:0,y:0};physical.actors[enemy].combatCoordinates={location,x:1,y:0};
 const strong=prepareCombat(physical,q,physical.targets['condition-strike'],5);
 assert.equal(strong.reason,undefined);
 const weakTarget={...physical.targets['condition-strike'],combat:{...physical.targets['condition-strike'].combat,forceCap:1}};
 const weakBody=prepareCombat(physical,q,weakTarget,5);
 assert.equal(weakBody.reason,undefined);
 assert.ok(strong.physical.onSuccess.damage>weakBody.physical.onSuccess.damage);
 assert.ok(tacticalAdjustment(physical,'a',g,{...prepared,combat:strong},awareness)>tacticalAdjustment(physical,'a',g,{...prepared,combat:weakBody},awareness));
 const lesson=damaged.targets['elaris-soul-stabilize'],recovery=prepareSoul(damaged,{actorId:'a'},lesson),definition=recoveryDefinition(damaged,'a',lesson);
 assert.equal(recovery.reason,undefined);assert.ok(recovery.gain>0);
 const urgency=recoveryUrgency(damaged,'a',definition,{soul:recovery});
 assert.ok(urgency>=Math.min(50,Math.ceil(400*recovery.gain/cap)));
 const recovered=act(damaged,'elaris-soul-stabilize').state;
 assert.ok(soulCombatCondition(recovered,'a')>soulCombatCondition(damaged,'a'));
 assert.equal(recovered.souls.a.su,damaged.souls.a.su-s.targets['elaris-soul-stabilize'].soul.su);
 assert.deepEqual(recovered.souls.a.proofs,damaged.souls.a.proofs);
 // Ward formation is paid, and the existing interception owner resolves
 // the same funded impact in both conditions without changing identity.
 const ready=act(s,'elaris-soul-ward').state,hurtWard=structuredClone(ready);
 hurtWard.souls.a.coherence=Math.floor(cap/2);
 const incoming={onSuccess:{damage:100000000,damageKind:'spiritual'}};
 const w=applySpiritualWard(ready,'a',{combatImpact:true},incoming,true),v=applySpiritualWard(hurtWard,'a',{combatImpact:true},incoming,true);
 assert.ok(w.report.absorbed>v.report.absorbed);assert.ok(w.report.suSpent>=v.report.suSpent);
 assert.equal(ready.souls.a.su,w.report.remaining);assert.equal(hurtWard.souls.a.su,v.report.remaining);
 ctx.diagnostic(JSON.stringify({coherenceCapacity:cap,damagedCoherence:damaged.souls.a.coherence,output:[healthy.potentialDamage,weak.potentialDamage],ward:[w.report.absorbed,v.report.absorbed],suCost:p.su}));
});

test('a secondary early Martial body cannot borrow mature Soul HP to bypass combat recovery limits',ctx=>{
 let s=createStartingWorld({campaignId:'hybrid-recovery-balance',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const a='a',before=structuredClone(s),m=s.souls[a];
 Object.assign(m,historicalSoul(s,a,{stage:8,su:20}));
 const anchors=m.open.filter(k=>k.startsWith('anchor-'));
 assert.ok(anchors.length>=3);
 developHistoricalSoul(s,a,{stage:12,manifestationAnchors:{projection:anchors[0],incarnation:anchors[1],split:anchors[2]}});
 m.coherence=soulView(s,a).soul.maxCoherence;
 growEmbodiedHealth(before,s,a);growEndurance(before,s,a);
 const h=s.actors[a].living.health;
 h.hp=Math.floor(h.maxHp/2);
 for(let i=0;i<3;i++)h.injuries.push({id:'old-anchor-wound-'+i,site:'soul-anchor',description:'Damaged spiritual anchor'});
 validate(s);
 const pure=naturalRecovery(s,a,10,true),quiet=naturalRecovery(s,a,10,false);
 assert.ok(pure>0);assert.ok(quiet>=pure);
 const enrollment={law:'foundation-martial',...(!s.actors[a].living.development.potential.some(g=>g.disciplines.includes('martial'))?{talent:{group:'martial',disciplines:['martial'],profile:'B'}}:{})};
 const target={location:s.actors[a].location,progress:0,context:{actorId:a,description:'Recover deliberately after a hostile exchange.',seconds:10,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
 const reg=resolve(s,{requestId:'enroll-secondary-martial',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{martialEnroll:{a:enrollment},targets:{'hybrid-recovery':target}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 Object.assign(s.martial[a],historicalMC01(s,a,{realm:9,vital:100}));
 validate(s);
 assert.equal(s.actors[a].living.health.maxHp,h.maxHp);
 const ownBody=embodiedCapability(s,a,'martial'),wholeBody=embodiedCapability(s,a);
 assert.ok(wholeBody.force>ownBody.force);
 const local={combat:{kind:'strike',damageKind:'kinetic',reach:2},martialUse:{application:'strike'}};
 assert.equal(nativeBodilyForce(s,a,local,'martial'),ownBody.force);
 const hybrid=naturalRecovery(s,a,10,true);
 assert.equal(hybrid,pure);
 assert.ok(naturalRecovery(s,a,10,false)>=quiet);
 const q={requestId:'hybrid-recovery',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,targetId:'hybrid-recovery',intent:'attempt'};
 const out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.state.actors[a].living.health.hp-s.actors[a].living.health.hp,hybrid);
 assert.equal(out.state.time-s.time,10);
 assert.deepEqual(out.state.souls[a],s.souls[a]);assert.deepEqual(out.state.martial[a],s.martial[a]);
 assert.deepEqual(out.state.actors[a].living.health.injuries,s.actors[a].living.health.injuries);
 assert.deepEqual(resolve(out.state,q,'player').result,out.result);validate(out.state);
 ctx.diagnostic(JSON.stringify({sharedHp:h.maxHp,damagedPrimaryRecovery:pure,hybridRecovery:hybrid,quietRecovery:naturalRecovery(s,a,10,false)}));
});

test('native professional mastery trajectory follows demonstrated work at every aptitude',ctx=>{
 const d={skills:['forging'],talent:{forging:'metalwork'},qualifications:[],levels:[{cp:0,title:'Smith'}]},state={economy:{masteryCurve:2}};
 let previous=Infinity;
 for(const profile of ['F','E','D','C','B','A','S','SS']){
  const actor={living:ordinaryHuman('Smith')};
  actor.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'metalwork',disciplines:['metalwork'],profile}]};
  const career={skills:['forging'],qualifications:[],cp:0,reputation:0},milestones={};
  let sessions=0,mastery=10;
  // Successful one-hour work at the next degree's challenge. This is
  // deliberately an uninterrupted opportunity estimate, not a biography.
  for(;mastery<100&&sessions<20000;){
   const challenge=[20,30,40,50,65,80,90,100].find(x=>x>mastery);
   const old=mastery;
   advanceMastery(career,['forging'],challenge,actor,d,state,{seconds:3600,success:true});
   sessions++;mastery=career.mastery?.forging??10;
   if(mastery>=challenge)milestones[challenge]=sessions;
   assert.ok(mastery>=old&&mastery<=challenge);
  }
  assert.equal(mastery,100);assert.ok(sessions<=previous);previous=sessions;
  assert.ok(sessions>=1000&&sessions<20000);
  const degrees=[20,30,40,50,65,80,90,100];
  for(let i=2;i<degrees.length;i++)assert.ok(milestones[degrees[i]]-milestones[degrees[i-1]]>=milestones[degrees[i-1]]-milestones[degrees[i-2]],JSON.stringify({profile,milestones}));
  ctx.diagnostic(JSON.stringify({discipline:'Profession',profile,reference:'actual mastery owner, successful one-hour next-degree work',milestoneHours:milestones,totalHours:sessions}));
 }
});

test('grouped Soul aptitude, congenital cognition and advanced instruction alter real native preparation',ctx=>{
 const base=createStartingWorld({campaignId:'soul-calibration-aptitudes',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const location=base.actors.a.location,profiles=['F','E','D','C','B','A','S','SS'],actors={},soulEnroll={};
 const agency={personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 for(const profile of profiles){
  const id='calibration-soul-'+profile;
  actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman(id),agency:structuredClone(agency)};
  soulEnroll[id]={law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile},focus:'spiritual-innovation'};
 }
 const r=resolve(base,{requestId:'register-aptitude-comparison',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors,soulEnroll}},'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));const s=r.state,l=s.soulLaws['foundation-soul'];
 const t={location,progress:0,soul:{law:'foundation-soul',kind:'study-refinement',seconds:120,cost:0,dc:8,su:1,effort:4}};
 const measure=(state,id)=>{
  const p=prepareSoul(state,{actorId:id},t);assert.equal(p.reason,undefined);assert.ok(p.gain>0);return p;
 };
 let previous=0;
 for(const profile of profiles){
  const id='calibration-soul-'+profile;
  s.souls[id]=historicalSoul(s,id,{stage:7,su:20});
  const plan=measure(s,id),initial=plan.gain;
  assert.ok(initial>=previous);previous=initial;
  let last=0,total=0;const hours=[];
  for(const [i,need] of l.refinementRequirements.entries()){
   const body={proofs:Array(7+i).fill('attained')};
   const gain=Math.floor((initial+4*Math.max(0,i-2)/8)*soulStudyThroughput(s,l,body,'refinement'));
   const h=Math.ceil((need-last)/gain)*plan.action.seconds/3600;
   total+=h;last=need;hours.push(Math.round(h));
  }
  ctx.diagnostic(JSON.stringify({discipline:'Soul',profile,focus:s.actors[id].living.development.potential.find(x=>x.disciplines.includes('soul-spiritual-innovation')).profile,initialGain:initial,refinementOnlyHours:Math.round(total),milestoneHours:hours}));
 }
 const id='calibration-soul-B',ordinary=measure(s,id),gifted=structuredClone(s),dev=gifted.actors[id].living.development;
 dev.ancestry.lineages.push('ten-thousand-minds');
 dev.constitutions.push({id:'ten-thousand-minds',nativeLaw:'soul-v1',origin:'inherited',lineage:'ten-thousand-minds',expression:'dormant'});
 validate(gifted);const supreme=measure(gifted,id);
 assert.ok(supreme.gain>=3*ordinary.gain);assert.equal(supreme.action.seconds,ordinary.action.seconds);assert.equal(supreme.p.su,ordinary.p.su);
 ctx.diagnostic(JSON.stringify({discipline:'Soul',inheritance:'ten-thousand-minds',ordinaryGain:ordinary.gain,supremeGain:supreme.gain,seconds:supreme.action.seconds}));
 // Parallel contemplation retains its simultaneous thought capacity,
 // but an authored one-second session cannot compress six effort units.
 const gift=l.traits['ten-thousand-minds'].gift;
 gifted.souls[id].essence=gift.essence;
 const parallel={location,progress:0,soul:{law:'foundation-soul',kind:'parallel-contemplation',subject:'ten-thousand-minds',seconds:1,cost:0,dc:1,su:gift.su}};
 const pr=prepareSoul(gifted,{actorId:id},parallel);
 assert.equal(pr.reason,undefined);assert.equal(pr.action.seconds,30*gift.amount);
 assert.equal(pr.p.su,gift.su);
 // The paid execution and receipt are covered in the actual player-owned
 // Supreme Soul regression; this cohort remains independent NPCs.
 // A teacher has actually reached the next cumulative benchmark, not
 // merely completed the initial Stage VIII refinement.
 s.souls[id]=historicalSoul(s,id,{stage:8,su:20});
 const mentor='calibration-soul-SS',m=s.souls[mentor]=historicalSoul(s,mentor,{stage:8,su:20});
 developHistoricalSoul(s,mentor,{stage:9,manifestationAnchors:{projection:'anchor-1'}});
 assert.ok(m.refinement>=soulStudyRequired(l,s.souls[id],'refinement'));
 assert.ok(nativeLesson(s,id,mentor,t));
 const underprepared=structuredClone(s);underprepared.souls[mentor].refinement=l.refinement;
 assert.equal(nativeLesson(underprepared,id,mentor,t),null);
 validate(s);
});

test('independently attained Arcane and Dimensional practitioners exchange paid native techniques with distinct reserves and congenital perception',ctx=>{
 const base=createStartingWorld({campaignId:'spatial-arcane-contact',playerName:'Witness',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const mage='contact-arcanist',spatial='contact-spatialist',anchor='continental-spatial-anchor-valedorn',landmark=base.dimensionalAnchors[anchor],location=landmark.location;
 const repertoire=['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance'];
 const manuals=repertoire.map(k=>base.arcaneSpells[k].manual).filter(Boolean);
 const agency=()=>({personality:{ambition:90,diligence:80,caution:25,compassion:30,sociability:35},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 const actor=(name,knowledge)=>({controller:'world',location,mana:0,attribute:50,proficiency:2,knowledge:[...new Set(knowledge)],living:ordinaryHuman(name),agency:agency()});
 const context=(actorId,seconds,cost=0)=>({actorId,description:'A local nonlethal exchange of attained applications.',seconds,cost,dc:1,uses:1,requiresKnowledge:[],successFacts:[]});
 const cast={location,progress:0,context:context(mage,6),arcaneUse:{spell:'academy-stable-lance',application:'heat'},combat:{kind:'strike',opponent:spatial,damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
 const fold={location,progress:0,context:{...context(spatial,4),requiresKnowledge:[landmark.fact]},dimensionalUse:{law:landmark.law,application:'fold',anchor},combat:{kind:'strike',opponent:mage,damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
 const inputs={
  actors:{[mage]:actor('A trained arcanist',manuals),[spatial]:actor('An independent spatial adept',[landmark.fact])},
  arcaneEnroll:{[mage]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}},
  dimensionalEnroll:{[spatial]:{law:landmark.law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'B'}}},
  targets:{'peer-arcane-cast':cast,'peer-spatial-fold':fold,
   'peer-spatial-counter':{...fold,combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}},
   'peer-arcane-committed':{...cast,combat:{...cast.combat,tempo:'committed'}},
   'peer-arcane-breath':{location,progress:0,context:context(mage,5),combat:{kind:'recover',repeatable:true}},
   'peer-arcane-evade':{location,progress:0,context:context(mage,3,1),combat:{kind:'guard',mode:'evade',repeatable:true}},
   'peer-spatial-evade':{location,progress:0,context:context(spatial,3,1),combat:{kind:'guard',mode:'evade',repeatable:true}},
   'peer-spatial-recover':{location,progress:0,dimensional:{law:landmark.law,kind:'recover',seconds:5,dc:8,effort:2}},
   'peer-spatial-stabilize':{location,progress:0,dimensional:{law:landmark.law,kind:'stabilize',seconds:5,dc:8,effort:2}},
   'peer-arcane-recover':{location,progress:0,arcane:{law:'foundation-arcane',kind:'circulate',seconds:5,dc:8,effort:2}},
   'peer-arcane-compressed-refill':{location,progress:0,arcane:{law:'foundation-arcane',kind:'circulate',seconds:1,dc:8,effort:20}},
   'peer-spatial-compressed-refill':{location,progress:0,dimensional:{law:landmark.law,kind:'recover',seconds:10,dc:8,effort:10}}}
 };
 const registered=resolve(base,{requestId:'register-spatial-arcane',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let s=registered.state;const before=structuredClone(s);
 Object.assign(s.arcane[mage],historicalArcane(s,mage,{circle:5,learnedSpells:repertoire,stability:s.arcaneLaws['foundation-arcane'].stability}));
 Object.assign(s.dimensional[spatial],historicalDimensional(s,spatial,{attainment:5,anchors:[anchor],sru:0,strain:0,integrity:s.dimensionalLaws[landmark.law].integrity}));
 s.actors[mage].mana=arcaneView(s,mage).arcane.capacity;
 s.dimensional[spatial].sru=dimensionalView(s,spatial).dimensional.resonance.capacity;
 // Both native specialists enter with their own ordinary mana budget.
 // Spatial stabilization consumes this reserve; no in-fight refill is granted.
 s.actors[spatial].mana=100;
 for(const [i,id] of [mage,spatial].entries()){
  growEmbodiedHealth(before,s,id);growEndurance(before,s,id);
  const h=s.actors[id].living.health;h.stamina=h.maxStamina;
  s.actors[id].combatCoordinates={location,x:i*2,y:0};
 }
 validate(s);
 // Native study on the same attained practitioners: a damaged circuit or
 // lattice reduces only acquired throughput, not the paid effort or the
 // actual completed studies. A foreign wound does not reduce it.
 for(const [id,system,planner,site] of [[mage,'arcane',prepareArcane,'mana-circuit'],[spatial,'dimensional',prepareDimensional,'spatial-lattice']]){
  const m=s[system][id],l=s[system+'Laws'][m.law];
  const subject=system==='arcane'?Object.keys(l.principles).find(k=>l.principles[k].minimum<=m.circle&&(m.study[k]??0)<l.principles[k].study):Object.keys(l.studyRequirements)[m.proofs.length-1];assert.ok(subject);
  const study={location,progress:0,[system]:{law:m.law,kind:system==='arcane'?'study-principle':'study',subject,effort:4,seconds:120,dc:1}};
  const ready=planner(s,{actorId:id},study);assert.equal(ready.reason,undefined);
  const injured=structuredClone(s);injured.actors[id].living.health.injuries.push({id:'training-architecture',site,description:'Damaged native structure'});
  const hurt=planner(injured,{actorId:id},study);assert.equal(hurt.reason,undefined);assert.ok(hurt.gain>0&&hurt.gain<ready.gain,JSON.stringify({system,ready:ready.gain,hurt:hurt.gain}));assert.deepEqual(hurt.action,ready.action);
  injured.actors[id].living.health.injuries[0].site=system==='arcane'?'spatial-lattice':'mana-circuit';assert.equal(planner(injured,{actorId:id},study).gain,ready.gain);
  ctx.diagnostic(JSON.stringify({discipline:system,ordinaryStudy:ready.gain,injuredStudy:hurt.gain,elapsed:ready.action.seconds}));
 }
 const plans=[[mage,cast,'arcane',{arcaneUse:prepareArcaneUse(s,{actorId:mage},cast)}],[spatial,fold,'dimensional',{dimensional:prepareDimensional(s,{actorId:spatial},fold)}]];
 const metrics=[];
 for(const [id,t,system,p] of plans){
  const plan=Object.values(p)[0];assert.equal(plan.reason,undefined);
  const output=nativeOffense(s,id,t,p);assert.equal(output.system,system);assert.ok(output.potentialDamage>0);
  const hp=s.actors[id].living.health.maxHp;
  const gifted=structuredClone(s),gift=system==='arcane'?'eyes-first-arcana':'heavens-spatial-eye',record=gifted.inheritanceCatalog[gift],dev=gifted.actors[id].living.development;
  dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:gift,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});validate(gifted);
  const gp=system==='arcane'?{arcaneUse:prepareArcaneUse(gifted,{actorId:id},t)}:{dimensional:prepareDimensional(gifted,{actorId:id},t)};
  assert.equal(Object.values(gp)[0].reason,undefined);
  const precision=deliveryPrecision(s,id,t,system,p),giftPrecision=deliveryPrecision(gifted,id,t,system,gp);
  assert.ok(giftPrecision>precision);
  metrics.push({system,force:embodiedCapability(s,id).force,hp,resistance:intrinsicDurability(s,id),output:output.potentialDamage,precision,gift,giftPrecision,paid:system==='arcane'?p.arcaneUse.cost:p.dimensional.sru});
 }
 assert.ok(metrics[0].hp/metrics[1].hp>0.5&&metrics[0].hp/metrics[1].hp<2);
 // Measure the completed fold against the old flow-only law on the exact
 // same attained lattice, including real expenditure and degraded control.
 const legacy=structuredClone(s);legacy.dimensionalLaws[landmark.law].studyRequirements.orientation=43199;
 const sp=prepareDimensional(s,{actorId:spatial},fold),old=nativeOffense(legacy,spatial,fold,{dimensional:sp});
 const full=nativeOffense(s,spatial,fold,{dimensional:sp});
 assert.ok(full.potentialDamage>old.potentialDamage);
 assert.equal(sp.sru,7);
 assert.ok(full.potentialDamage-metrics[0].resistance.magical>0);
 assert.ok((full.potentialDamage-metrics[0].resistance.magical)/(metrics[0].output-metrics[1].resistance.magical)>0.75);
 const lattice=structuredClone(s),latticeId='infinite-lattice-body',latticeEntry=lattice.inheritanceCatalog[latticeId],latticeDev=lattice.actors[spatial].living.development;
 latticeDev.ancestry.lineages.push(latticeEntry.lineage);latticeDev.constitutions.push({id:latticeId,nativeLaw:latticeEntry.nativeLaw,origin:'inherited',lineage:latticeEntry.lineage,expression:'dormant'});validate(lattice);
 const efficientFold=prepareDimensional(lattice,{actorId:spatial},fold);
 assert.equal(efficientFold.reason,undefined);assert.equal(efficientFold.sru,sp.sru);assert.ok(efficientFold.strain<sp.strain);assert.ok(nativeOffense(lattice,spatial,fold,{dimensional:efficientFold}).potentialDamage>full.potentialDamage);
 const worn=structuredClone(s);worn.dimensional[spatial].integrity=Math.floor(s.dimensional[spatial].integrity/2);worn.dimensional[spatial].strain=Math.floor(s.dimensionalLaws[landmark.law].strain/2);
 const wornPlan=prepareDimensional(worn,{actorId:spatial},fold);
 assert.equal(wornPlan.reason,undefined);
 assert.ok(nativeOffense(worn,spatial,fold,{dimensional:wornPlan}).potentialDamage<full.potentialDamage);
 // Prepared interception uses the same paid native geometry; it does
 // not grant a free ward or another roll.
 const counter={...fold,combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}};
 const counterPlan=prepareCombat(s,{actorId:spatial,intent:'attempt',targetId:'peer-spatial-fold'},counter,4,{dimensional:sp});
 assert.equal(counterPlan.reason,undefined);assert.equal(counterPlan.counter.capacity,full.bonus);
 ctx.diagnostic(JSON.stringify({comparison:'Arcane Circle V and Dimensional Attainment V; measured actual prepared capabilities, not equivalence of rank',metrics,priorFold:old.potentialDamage,currentFold:full.potentialDamage,counterCapacity:counterPlan.counter.capacity}));
 // Deliberately replace an existing paid guard through the same GM action
 // path. No refund, automatic ward or changed native proof is possible.
 for(const [id,key,art] of [[mage,'arcaneCast',{spell:'academy-stable-lance',application:'heat',investment:1}],[spatial,'spatialCast',{anchor,application:'fold',against:'magical',investment:1}]]){
  const settle=(state,choice,requestId)=>{const p=inspectCombatComposition(state,id,'gm',choice);assert.ok(p.ready,JSON.stringify(p));const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:p.intent,targetId:p.targetId,inputs:p.inputs},out=resolve(state,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);assert.deepEqual(resolve(out.state,q,'gm').result,out.result);return out;};
  const first=settle(s,{[key]:art},'guard-original-'+id);
  assert.equal(inspectCombatComposition(first.state,id,'gm',{[key]:art}).ready,false);
  const second=settle(first.state,{[key]:{...art,replace:true}},'guard-replaced-'+id);
  const reserve=state=>id===mage?state.actors[id].mana:state.dimensional[id].sru;
  assert.ok(reserve(first.state)<reserve(s));assert.ok(reserve(second.state)<reserve(first.state));
  assert.equal(second.state.actors[id].combatGuard.receipt,'guard-replaced-'+id);assert.deepEqual(second.state.history['guard-original-'+id],first.state.history['guard-original-'+id]);
  assert.equal(second.state.actors[id].combatGuard.counter.system,id===mage?'arcane':'dimensional');
 }
 // Measure each practitioner's strongest feasible investment in an existing mastered art, without an output cap.
 for(const [id,key,art] of [[mage,'arcaneCast',{spell:'academy-flame-lance',application:'heat',opponent:spatial,tempo:'heavy'}],[spatial,'spatialCast',{anchor,application:'fold',opponent:mage,tempo:'heavy'}]]){
  const trial=structuredClone(s);let offer,investment;
  for(const n of [4,3,2,1]){const p=inspectCombatComposition(trial,id,'gm',{[key]:{...art,investment:n}});if(p.ready){offer=p;investment=n;break;}}
  assert.ok(offer,`No funded native contact for ${id}`);
  const {paid:out,amount:spent}=id===mage
   ?checkCombatPrice(trial,id,offer.inputs.composition,'mana',s=>s.actors[id],'mana','full-native-'+id)
   :checkCombatPrice(trial,id,offer.inputs.composition,'SRU',s=>s.dimensional[id],'sru','full-native-'+id);
  assert.equal(out.result.combat?.controlledOutput,undefined);
  ctx.diagnostic(JSON.stringify({encounter:'uncapped funded contact',id,investment,spent,elapsed:out.state.time-trial.time,combat:out.result.combat}));
 }
 // A contested anchor: the arcanist buys time with a counter, the
 // cartographer chooses a funded fold, then braces and returns pressure.
 // Both can recuperate through their own native reserve owner.
 {
  let duel=structuredClone(s);const history=[],start=duel.time;
  const commit=(id,intent,targetId,inputs)=>{const out=gmSceneAction(duel,id,'gm-anchor-contest-'+history.length,intent,targetId,inputs);history.push({actor:id,target:targetId,kind:out.result.combat?.kind??intent,seconds:out.state.time-duel.time,output:out.result.combat?.offense?.potentialDamage,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,mana:out.state.actors[mage].mana-duel.actors[mage].mana,sru:out.state.dimensional[spatial].sru-duel.dimensional[spatial].sru});duel=out.state;return out.result;};
  const choose=(id,key,art,required=false)=>{
   for(const investment of [4,3,2,1]){
    const p=inspectCombatComposition(duel,id,'gm',{[key]:{...art,investment}});
    if(p.ready){const result=commit(id,p.intent,p.targetId,p.inputs);assert.equal(result.combat.controlledOutput,undefined);return result;}
   }
   assert.ok(!required,'Required native application not funded: '+key);
  };
  choose(mage,'arcaneCast',{spell:'academy-stable-lance',application:'heat'},true);
  choose(spatial,'spatialCast',{anchor,application:'fold',opponent:mage,tempo:'heavy'},true);
  if(duel.actors[mage].living.health.hp&&duel.actors[spatial].living.health.hp){
   choose(spatial,'spatialCast',{anchor,application:'fold',against:'magical'},true);
   choose(mage,'arcaneCast',{spell:'academy-flame-lance',application:'heat',opponent:spatial,tempo:'heavy'},true);
  }
  if(duel.actors[mage].living.health.hp&&duel.actors[spatial].living.health.hp){
   for(const [id,targetId,owner,intent] of [[spatial,'peer-spatial-stabilize',prepareDimensional,'cultivate-dimensional'],[spatial,'peer-spatial-recover',prepareDimensional,'cultivate-dimensional'],[mage,'peer-arcane-recover',prepareArcane,'cultivate-arcane']]){
    const p=owner(duel,{actorId:id},duel.targets[targetId]);if(!p.reason&&duel.actors[id].mana>=p.action.cost)commit(id,intent,targetId);
   }
   choose(mage,'arcaneCast',{spell:'academy-shaped-lance',application:'heat',opponent:spatial,tempo:'quick'});
   if(duel.actors[spatial].living.health.hp&&duel.actors[mage].living.health.hp)choose(spatial,'spatialCast',{anchor,application:'fold',opponent:mage,tempo:'committed'});
  }
  // Change the tactical choice after the first unguarded contacts:
  // shelter the anchor, replenish actual reserves, and resume only while
  // both practitioners can act. No additional health or reserve grant.
  if(duel.actors[mage].living.health.hp&&duel.actors[spatial].living.health.hp){
   for(const [id,targetId,owner,intent] of [[spatial,'peer-spatial-stabilize',prepareDimensional,'cultivate-dimensional'],[mage,'peer-arcane-recover',prepareArcane,'cultivate-arcane'],[spatial,'peer-spatial-recover',prepareDimensional,'cultivate-dimensional']]){
    const p=owner(duel,{actorId:id},duel.targets[targetId]);if(!p.reason&&duel.actors[id].mana>=p.action.cost)commit(id,intent,targetId);
   }
   choose(mage,'arcaneCast',{spell:'academy-stable-lance',application:'heat',replace:true});
   choose(spatial,'spatialCast',{anchor,application:'fold',against:'magical',replace:true});
   choose(spatial,'spatialCast',{anchor,application:'fold',opponent:mage,tempo:'heavy'});
   if(duel.actors[mage].living.health.hp&&duel.actors[spatial].living.health.hp)choose(mage,'arcaneCast',{spell:'academy-shaped-lance',application:'heat',opponent:spatial,tempo:'committed'});
  }
  assert.ok(history.some(e=>e.kind==='guard'));assert.ok(history.some(e=>e.kind==='strike'&&e.sru<0));
  assert.deepEqual(duel.dimensional[spatial].proofs,s.dimensional[spatial].proofs);
  assert.equal(duel.arcane[mage].circle,s.arcane[mage].circle);
  ctx.diagnostic(JSON.stringify({encounter:'GM-directed unrestricted contest for the bridge anchor',elapsed:duel.time-start,history,hp:[duel.actors[mage].living.health.hp,duel.actors[spatial].living.health.hp]}));
 }
 // Two Boundary Attainment specialists contest the same disclosed
 // local anchor. Their lattices and reserves are independent. Each
 // ward, fold, repair and renewed boundary is settled exactly once.
 {
  const ids=['boundary-keeper','boundary-challenger'],entity='boundary-encounter-peers',fact='fact-'+entity,law=landmark.law;
  const actors=Object.fromEntries(ids.map(id=>[id,actor(id,[landmark.fact,fact])]));
  const targets={};
  for(const id of ids){
   targets[id+'-boundary']={location,progress:0,dimensional:{law,kind:'raise-boundary',subject:anchor,seconds:5,dc:1}};
   targets[id+'-restore']={location,progress:0,dimensional:{law,kind:'stabilize',seconds:20,dc:1,effort:4}};
   targets[id+'-recover']={location,progress:0,dimensional:{law,kind:'recover',seconds:20,dc:1,effort:4}};
   targets[id+'-breath']={location,progress:0,context:context(id,10),combat:{kind:'recover',repeatable:true}};
  }
  const registered=resolve(s,{requestId:'register-boundary-contest',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors,entities:{[entity]:{kind:'object',name:'Encounter at the bridge anchor',summary:'Two practitioners have identified each other at the anchor.',links:ids.map(id=>({kind:'actor',id}))}},facts:{[fact]:{entityId:entity,text:'The two practitioners know whom they are facing.',kind:'fact',discovery:'narrative'}},dimensionalEnroll:Object.fromEntries(ids.map(id=>[id,{law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'B'}}])),targets}},'gm');
  assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
  let duel=registered.state;const prior=structuredClone(duel),l=duel.dimensionalLaws[law];
  for(const [i,id] of ids.entries()){
   Object.assign(duel.dimensional[id],historicalDimensional(duel,id,{attainment:7,anchors:[anchor],sru:0,strain:0,integrity:l.integrity}));
   duel.dimensional[id].sru=dimensionalView(duel,id).dimensional.resonance.capacity;
   duel.actors[id].mana=100;
   growEmbodiedHealth(prior,duel,id);growEndurance(prior,duel,id);
   duel.actors[id].combatCoordinates={location,x:2*i,y:0};
   duel.actors[id].living.health.stamina=duel.actors[id].living.health.maxStamina;
  }
  validate(duel);
  const start=duel.time,history=[],proofs=Object.fromEntries(ids.map(id=>[id,[...duel.dimensional[id].proofs]]));
  const alive=()=>ids.every(id=>duel.actors[id].living.health.hp>0);
  const act=(id,intent,targetId,inputs)=>{
   const old=duel,out=gmSceneAction(duel,id,'gm-boundary-contest-'+history.length,intent,targetId,inputs);duel=out.state;
   const before=old.dimensional[id],after=duel.dimensional[id],r=out.result;
   history.push({actor:id,kind:r.combat?.kind??duel.targets[targetId]?.dimensional?.kind,success:r.success,seconds:duel.time-old.time,sru:after.sru-before.sru,strain:after.strain-before.strain,integrity:after.integrity-before.integrity,mana:duel.actors[id].mana-old.actors[id].mana,output:r.combat?.offense?.potentialDamage,damage:r.combat?.damage??0,absorbed:r.combat?.counter?.absorbed??0,boundary:after.boundary?.until});
   return r;
  };
  const train=(id,suffix)=>{
   const target=id+suffix,p=prepareDimensional(duel,{actorId:id,targetId:target},duel.targets[target]);
   if(p.reason||duel.actors[id].mana<p.action.cost)return false;
   return act(id,'cultivate-dimensional',target).success===true;
  };
  const cast=(id,opponent,guard,tempo)=>{
   for(const investment of [4,3,2,1]){
    const art={anchor,application:'fold',investment,...(guard?{against:'magical',replace:true}:{opponent,tempo})};
    const p=inspectCombatComposition(duel,id,'gm',{spatialCast:art});
    if(p.ready){const result=act(id,p.intent,p.targetId,p.inputs);assert.equal(result.combat.controlledOutput,undefined);return result;}
   }
   return null;
  };
  // The keeper prepares their actual boundary; the challenger refuses
  // to rush through it unprotected and raises their own local field.
  for(const id of ids)assert.ok(train(id,'-boundary'));
  const [keeper,challenger]=ids;
  assert.ok(cast(keeper,challenger,true,'quick'));assert.ok(cast(challenger,keeper,false,'heavy'));
  if(alive()){cast(challenger,keeper,true,'quick');cast(keeper,challenger,false,'committed');}
  // After the first exchange the keeper buys space to repair damaged
  // lattice structure, then both contest the anchor again. Their
  // remaining resources and actual field lifetimes govern every choice.
  for(const [lead,defender] of [[keeper,challenger],[challenger,keeper],[keeper,challenger]]){
   if(!alive())break;
   const before=duel.time;
   for(const id of [defender,lead]){
    train(id,'-restore');train(id,'-recover');
    if((duel.dimensional[id].boundary?.until??0)<=duel.time)train(id,'-boundary');
   }
   cast(defender,lead,true,'quick');cast(lead,defender,false,'committed');
   if(alive()){cast(lead,defender,true,'quick');cast(defender,lead,false,'quick');}
   if(duel.time===before)break;
  }
  assert.ok(history.some(x=>x.kind==='raise-boundary'&&x.success&&x.sru<0));
  assert.ok(history.some(x=>x.kind==='strike'&&x.output>0&&x.sru<0));
  assert.ok(history.some(x=>x.kind==='guard'&&x.sru<0));
  assert.ok(history.some(x=>x.kind==='recover'&&x.sru>0));
  for(const id of ids)assert.deepEqual(duel.dimensional[id].proofs,proofs[id]);
  ctx.diagnostic(JSON.stringify({encounter:'GM attained Dimensional boundary contest and lattice renewal',elapsed:duel.time-start,history,hp:ids.map(id=>duel.actors[id].living.health.hp)}));
 }
 // Repeated controlled exchanges use the ordinary resolution owner. Start
 // from the same attained fixture, not fabricated HP loss or replenishment.
 let sustained=structuredClone(s);sustained.actors[spatial].mana=100;
 // The controlled comparison measures action mechanics, not choice ranking.
 // Controlled specimens use the ordinary direct-action path under separate
 // controllers, not a forced NPC turn. The autonomous specimen below keeps
 // its original agency, knowledge, choices and reaction eligibility.
 const controlled=()=>{const x=structuredClone(s);for(const id of [mage,spatial]){delete x.actors[id].agency;x.actors[id].controller='test-'+id;}return x;};
 sustained=controlled();sustained.actors[spatial].mana=100;
 const paid=[];
 const execute=(id,targetId,intent='attempt')=>{
  const q={requestId:'sustained-peer-'+paid.length,campaignId:sustained.campaignId,expectedRevision:sustained.revision,rulesVersion:sustained.rulesVersion,actorId:id,intent,targetId};
  const old=sustained,principal=old.actors[id].controller,out=resolve(old,q,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.ok(out.state.time>old.time);validate(out.state);assert.deepEqual(resolve(out.state,q,principal).result,out.result);
  sustained=out.state;
  const record={targetId,success:out.result.success,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,sru:sustained.dimensional[spatial].sru-old.dimensional[spatial].sru,mana:sustained.actors[mage].mana-old.actors[mage].mana,elapsed:sustained.time-old.time};
  paid.push(record);return record;
 };
 for(let i=0;i<4;i++){
  if(!sustained.actors[mage].living.health.hp||!sustained.actors[spatial].living.health.hp)break;
  const guard=execute(spatial,'peer-spatial-counter');assert.ok(guard.sru<0);
  const strike=execute(mage,'peer-arcane-cast');assert.ok(strike.mana<0);
  if(!sustained.actors[spatial].living.health.hp)break;
  const regain=execute(spatial,'peer-spatial-recover','cultivate-dimensional');if(regain.success)assert.ok(regain.sru>0);
  const circulate=execute(mage,'peer-arcane-recover','cultivate-arcane');if(circulate.success)assert.ok(circulate.mana>0);
 }
 assert.ok(paid.filter(x=>x.targetId==='peer-spatial-counter').length>=2);
 assert.ok(paid.some(x=>x.absorbed>0),JSON.stringify(paid));
 assert.ok(paid.some(x=>x.targetId==='peer-spatial-recover'&&x.sru>0));
 assert.ok(paid.some(x=>x.targetId==='peer-arcane-recover'&&x.mana>0));
 ctx.diagnostic(JSON.stringify({encounter:'Repeated funded spatial counters and real native reserve recovery',elapsed:sustained.time-s.time,paid}));
 // A real committed release leaves an exertion interval. Compare the
 // registered, feasible native circulation to a breath that only waits
 // out that same deadline; neither preview changes any resource.
 sustained=controlled();
 sustained.actors[mage].mana=plans[0][3].arcaneUse.cost+30;
 execute(spatial,'peer-spatial-fold');
 execute(mage,'peer-arcane-committed');
 const opening=sustained.actors[mage].combatRecovery;
 assert.equal(opening?.cause,'exertion');assert.equal(opening.until-sustained.time,5);
 // Score the two real prepared actions against a disposable tactical
 // specimen; do not claim the controlled player's receipts are NPC memory.
 const tactical=structuredClone(sustained);
 for(const id of [mage,spatial]){tactical.actors[id].controller='world';tactical.actors[id].agency=agency();}
 const observed={threats:new Map([[spatial,{actorId:spatial,kind:'magical',time:tactical.time}]]),history:[],defences:[],trails:[]};

 const recoveryTarget=tactical.targets['peer-arcane-recover'],recovery=prepareArcane(tactical,{actorId:mage},recoveryTarget);
 const breathTarget=tactical.targets['peer-arcane-breath'],breath=prepareCombat(tactical,{actorId:mage,intent:'attempt'},breathTarget,5);
 assert.equal(recovery.reason,undefined);assert.equal(breath.reason,undefined);
 assert.ok(recovery.gain>0);
 const regainScore=tacticalAdjustment(tactical,mage,{targetId:'peer-arcane-recover',intent:'cultivate-arcane'},{arcane:recovery,action:recovery.action},observed);
 const breathScore=tacticalAdjustment(tactical,mage,{targetId:'peer-arcane-breath',intent:'attempt'},{combat:breath,action:{seconds:5,cost:0}},observed);
 if(tactical.actors[mage].living.health.hp>0.75*tactical.actors[mage].living.health.maxHp)assert.ok(regainScore>breathScore);
 const refill=execute(mage,'peer-arcane-recover','cultivate-arcane');
 assert.ok(refill.success&&refill.mana>0);
 assert.equal(sustained.time,opening.until);
 ctx.diagnostic(JSON.stringify({encounter:'Actual paid exertion interval; separate read-only tactical comparison',regainScore,breathScore,refill}));
 // Refill actions declare actual effort, not an arbitrarily short duration.
 // Compare prepared yield/cost at identical effort, then commit the timed
 // transaction against the separate controlled specimen.
 sustained=controlled();sustained.actors[mage].mana=100;sustained.dimensional[spatial].sru=0;sustained.actors[spatial].mana=100;
 for(const [actor,id,key,prepare,seconds] of [[mage,'peer-arcane-compressed-refill','arcane',prepareArcane,40],[spatial,'peer-spatial-compressed-refill','dimensional',prepareDimensional,20]]){
  const target=sustained.targets[id],p=prepare(sustained,{actorId:actor},target);
  const q=prepare(sustained,{actorId:actor},{...target,[key]:{...target[key],seconds}});
  assert.equal(p.reason,undefined);assert.equal(p.action.seconds,seconds);assert.equal(p.gain,q.gain);assert.equal(p.action.cost,q.action.cost);
  const committed=execute(actor,id,'cultivate-'+key);
  assert.equal(committed.elapsed,seconds);assert.equal(committed.success,true);
  assert.ok(key==='arcane'?committed.mana>0:committed.sru>0);
 }


 s.actors[mage].agency.goals=[{id:'initial-challenge',targetId:'peer-arcane-cast',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 const start=s.time,contacts=[],stressed=structuredClone(s);
 for(let i=0;i<64;i++){
  const id=i%2===0?mage:spatial,other=id===mage?spatial:mage;
  if(!s.actors[id].living.health.hp||!s.actors[other].living.health.hp)break;
  const q={requestId:'spatial-arcane-turn-'+i,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(s,q,'world');
  if(out.result.status!=='committed'){contacts.push({id,rejected:out.result.reason});continue;}
  assert.ok(out.state.time>s.time);validate(out.state);assert.deepEqual(resolve(out.state,q,'world').result,out.result);
  const x=out.result;
  const applied=out.state.targets[x.npcAction?.targetId],sruDelta=out.state.dimensional[spatial].sru-s.dimensional[spatial].sru;
  contacts.push({id,action:x.npcAction?.targetId,kind:x.combat?.kind??'native',application:applied?.dimensionalUse?.application,success:x.success,damage:x.combat?.damage??0,mana:out.state.actors[mage].mana,sru:out.state.dimensional[spatial].sru,sruDelta,strain:out.state.dimensional[spatial].strain,strainDelta:out.state.dimensional[spatial].strain-s.dimensional[spatial].strain,integrity:out.state.dimensional[spatial].integrity,hp:[out.state.actors[mage].living.health.hp,out.state.actors[spatial].living.health.hp],elapsed:out.state.time-s.time});
  if(id===spatial&&applied?.dimensionalUse&&['strike','guard'].includes(x.combat?.kind))assert.ok(sruDelta<0);
  s=out.state;
 }
 assert.ok(contacts.some(x=>x.id===mage&&x.kind==='strike'));
 assert.ok(contacts.some(x=>x.id===spatial&&x.action),JSON.stringify(contacts));
 assert.ok(s.actors[spatial].agency.memory.some(x=>x.actorId===mage&&['attacked-hit','attacked-miss'].includes(x.outcome)));
 // Saturation fixture uses the original attained architecture and a
 // valid adverse operating condition. Compare actual prepared recovery
 // to the same action without the independently known blocked method.
 stressed.actors[mage].agency.goals=[];
 stressed.dimensional[spatial].strain=stressed.dimensionalLaws[landmark.law].strain;
 validate(stressed);
 const blocked=prepareDimensional(stressed,{actorId:spatial},fold);
 assert.equal(blocked.reason,'dimensional-strain');
 const target=stressed.targets['peer-spatial-stabilize'],repair=prepareDimensional(stressed,{actorId:spatial},target),definition=recoveryDefinition(stressed,spatial,target);
 assert.equal(repair.reason,undefined);assert.ok(repair.relief>0);
 const threat={threats:new Map([[mage,{actorId:mage,kind:'magical',time:stressed.time}]]),history:[],defences:[],trails:[]};
 assert.equal(recoveryUrgency(stressed,spatial,definition,{dimensional:repair}),100);
 const failure={target:fold,reason:blocked.reason};
 assert.ok(recoveryAddressesFailure(stressed,spatial,definition,threat.threats,failure));
 const goal={targetId:'peer-spatial-stabilize',intent:'cultivate-dimensional'},prepared={dimensional:repair,action:repair.action};
 const pressure=tacticalAdjustment(stressed,spatial,goal,prepared,threat);
 const blockedPressure=tacticalAdjustment(stressed,spatial,goal,prepared,{...threat,recoveryApplications:[failure]});
 assert.ok(blockedPressure>pressure);
 // One still-funded spatial release is not a healthy operating margin.
 // Use the exact prepared fold and restoration, not an invented future hit.
 const near=structuredClone(stressed);
 near.dimensional[spatial].strain=near.dimensionalLaws[landmark.law].strain-sp.strain;
 const lastFold=prepareDimensional(near,{actorId:spatial},fold),lastPlan={dimensional:lastFold,action:lastFold.action};
 assert.equal(lastFold.reason,undefined);assert.equal(fundingCeiling(near,spatial,lastPlan).uses,1);
 const earlyRepair=prepareDimensional(near,{actorId:spatial},target),early={dimensional:earlyRepair,action:earlyRepair.action};
 assert.equal(earlyRepair.reason,undefined);
 const saved=structuredClone(near),extra=recoveryFundingOpportunity(near,spatial,definition,early,[lastPlan]);
 assert.ok(extra>0);assert.deepEqual(near,saved);
 assert.ok(tacticalAdjustment(near,spatial,goal,early,{...threat,recoveryBudgets:[lastPlan]})>tacticalAdjustment(near,spatial,goal,early,threat));
 // Resolve the same restoration through its real transaction, without
 // changing the independently simulated encounter or its chosen actions.
 delete stressed.actors[spatial].agency;stressed.actors[spatial].controller='test-'+spatial;
 const recoveryRequest={requestId:'saturated-lattice-recovery',campaignId:stressed.campaignId,expectedRevision:stressed.revision,rulesVersion:stressed.rulesVersion,actorId:spatial,intent:goal.intent,targetId:goal.targetId};
 const restored=resolve(stressed,recoveryRequest,'test-'+spatial);
 assert.equal(restored.result.status,'committed',JSON.stringify(restored.result));assert.equal(restored.result.success,true);
 assert.equal(restored.state.time-stressed.time,repair.action.seconds);
 assert.equal(stressed.actors[spatial].mana-restored.state.actors[spatial].mana,repair.action.cost);
 assert.equal(stressed.dimensional[spatial].strain-restored.state.dimensional[spatial].strain,repair.relief);
 assert.equal(restored.state.dimensional[spatial].sru,stressed.dimensional[spatial].sru);
 assert.deepEqual(resolve(restored.state,recoveryRequest,'test-'+spatial).result,restored.result);
 validate(restored.state);
 ctx.diagnostic(JSON.stringify({encounter:'Independent Arcane and Dimensional practitioners',elapsed:s.time-start,stabilizations:contacts.filter(x=>x.id===spatial&&x.strainDelta<0).length,contacts}));
});

test('advanced Arcane releases and Soul domains sustain real GM-directed peer encounters with native renewal',async ctx=>{
 const {conventionalGuildCurriculum}=await import('./historical-eras.mjs');
 const base=createStartingWorld({campaignId:'advanced-native-manifestation-encounters',playerName:'Witness',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const location=base.actors.a.location,arcLaw='foundation-arcane',soulLaw='foundation-soul';
 const curriculum=conventionalGuildCurriculum(base,'arcane','B').find(x=>x.native.circle===13);
 assert.ok(curriculum,'complete historically attainable academy repertoire');
 const repertoire=curriculum.native.learnedSpells,spell=curriculum.native.milestones[13],manuals=repertoire.map(k=>base.arcaneSpells[k].manual).filter(Boolean),arcane=base.arcaneLaws[arcLaw],soul=base.soulLaws[soulLaw];
 const application=base.arcaneSpells[spell].components.map(k=>arcane.principles[k]).find(p=>p.kind==='essence'&&p.applications.length).applications[0];
 const mages=['release-keeper','release-challenger'],souls=['domain-keeper','domain-challenger'];
 const agency=(ambition,caution)=>({personality:{ambition,diligence:85,caution,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 const actor=(id,knowledge,i)=>({controller:'world',location,mana:0,attribute:100,proficiency:3,knowledge:[...new Set(knowledge)],living:ordinaryHuman(id),agency:agency(i%2?80:55,i%2?30:80)});
 const inputs={actors:{},arcaneEnroll:{},soulEnroll:{},targets:{},entities:{},facts:{}};
 // The two practitioners meet and identify their opponent before the
 // confrontation. Register only that knowledge; no forced hostility or
 // authorization to bypass an ordinary native gate is inferred.
 for(const [system,pair] of [['arcane',mages],['soul',souls]]){
  const entity='advanced-'+system+'-meeting',fact='fact-'+entity;
  inputs.entities[entity]={kind:'object',name:'Meeting of the '+system+' practitioners',summary:'Both participants were introduced in this local encounter.',links:pair.map(id=>({kind:'actor',id}))};
  inputs.facts[fact]={entityId:entity,text:'Both participants know whom they are facing.',kind:'fact',discovery:'narrative'};
 }
 const local=(id,system,fields)=>({location,progress:0,[system]:fields});
 for(const [i,id] of mages.entries()){
  inputs.actors[id]=actor(id,[...manuals,'fact-advanced-arcane-meeting'],i);inputs.arcaneEnroll[id]={law:arcLaw,talent:{group:'arcane',disciplines:['arcane'],profile:'B'}};
  inputs.targets[id+'-raise']=local(id,'arcane',{law:arcLaw,kind:'raise-release',subject:spell,seconds:8,dc:1});
  inputs.targets[id+'-replenish']=local(id,'arcane',{law:arcLaw,kind:'circulate',effort:10,seconds:30,dc:1});
 }
 for(const [i,id] of souls.entries()){
  inputs.actors[id]=actor(id,['fact-advanced-soul-meeting'],i);inputs.soulEnroll[id]={law:soulLaw,talent:{group:'soul',disciplines:['soul'],profile:'B'}};
  for(const [j,kind] of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'].entries())inputs.targets[id+'-'+kind]=local(id,'soul',{law:soulLaw,kind,su:soul.manifestation.costs[j],cost:0,seconds:4,dc:1,...(j<3?{subject:'anchor-'+(j+1)}:{})});
  inputs.targets[id+'-replenish']=local(id,'soul',{law:soulLaw,kind:'meditate',su:0,cost:0,effort:10,seconds:30,dc:1});
 }
 for(const id of [...mages,...souls])inputs.targets[id+'-recover']={location,progress:0,context:{actorId:id,description:'Recover from the actual exchange',seconds:10,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
 const reg=resolve(base,{requestId:'register-advanced-manifestation-peers',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
 const s=reg.state,prior=structuredClone(s);
 // Histories establish attained anatomy and mastered repertoire only.
 // Every presence, attack, ward and subsequent replenishment is live.
 for(const id of mages){
  Object.assign(s.arcane[id],historicalArcane(s,id,{circle:5,learnedSpells:repertoire.slice(0,5),stability:arcane.stability}));
  developHistoricalArcane(s,id,curriculum.native);
  s.arcane[id].stability=arcane.stability;
  s.actors[id].mana=arcaneView(s,id).arcane.capacity;
 }
 for(const id of souls){
  Object.assign(s.souls[id],historicalSoul(s,id,{stage:8,su:0}));
  developHistoricalSoul(s,id,{stage:12,manifestationAnchors:{projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'}});
  s.souls[id].su=soulView(s,id).soul.capacity;s.souls[id].coherence=soulView(s,id).soul.maxCoherence;
 }
 for(const pair of [mages,souls])for(const [i,id] of pair.entries()){
  growEmbodiedHealth(prior,s,id);growEndurance(prior,s,id);s.actors[id].living.health.stamina=s.actors[id].living.health.maxStamina;s.actors[id].combatCoordinates={location,x:2*i,y:0};
 }
 validate(s);
 for(const [system,pair] of [['arcane',mages],['soul',souls]]){
  let duel=structuredClone(s);const [keeper,challenger]=pair,start=duel.time,history=[],native=()=>system==='arcane'?duel.arcane:duel.souls,energy=id=>system==='arcane'?duel.actors[id].mana:duel.souls[id].su;
  const intent='cultivate-'+system,planner=system==='arcane'?prepareArcane:prepareSoul,alive=()=>pair.every(id=>duel.actors[id].living.health.hp>0);
  const act=(id,targetId,actionIntent=intent,inputs)=>{
   const old=duel,before=energy(id),out=gmSceneAction(duel,id,'advanced-'+system+'-'+history.length,actionIntent,targetId,inputs);duel=out.state;
   history.push({actor:id,targetId,kind:out.result.combat?.kind??actionIntent,success:out.result.success,seconds:duel.time-old.time,energy:energy(id)-before,output:out.result.combat?.offense?.potentialDamage,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,hp:pair.map(a=>duel.actors[a].living.health.hp)});
   return out.result;
  };
  const cultivate=(id,targetId,required=false)=>{
   const plan=planner(duel,{actorId:id},duel.targets[targetId]);
   if(plan.reason||duel.actors[id].mana<plan.action.cost){assert.ok(!required,JSON.stringify({targetId,plan}));return false;}
   const result=act(id,targetId);if(required)assert.equal(result.success,true,JSON.stringify(result));return result.success;
  };
  const renew=id=>{
   if(system==='arcane'){
    if(native()[id].advanced.release.until<=duel.time+10)cultivate(id,id+'-raise',native()[id].advanced.release.until<=duel.time);
   }else for(const [kind,form] of [['project-soul','projection'],['incarnate-soul','incarnation'],['split-soul','split'],['raise-soul-domain','domain']]){
    if(native()[id].manifestations[form].until<=duel.time)cultivate(id,id+'-'+kind);
   }
  };
  const choose=(id,opponent,guard,tempo='committed',required=false)=>{
   const key=system==='arcane'?'arcaneCast':'soulCast';
   // Arcane release has its own funded manifestation law, not direct
   // formula concentration. Soul domain access uses its permitted SU
   // investment tiers. Neither may invent a stronger composition.
   for(const investment of system==='arcane'?[1]:[4,3,2,1]){
    const art=system==='arcane'?{spell,application,manifestation:'release'}:{form:'domain'};
    const choice={[key]:{...art,...(guard?{replace:true}:{opponent,tempo}),investment}};
    const p=inspectCombatComposition(duel,id,'gm',choice);if(p.ready){const result=act(id,p.targetId,p.intent,p.inputs);assert.equal(result.combat.controlledOutput,undefined);return result;}
   }
   assert.ok(!required,JSON.stringify({system,id,guard,tempo}));
  };
  // The keeper sets a defence first, the challenger commits a release.
  // The keeper then responds, and the challenger pays for protection.
  renew(keeper);renew(challenger);
  assert.ok(system==='arcane'?native()[keeper].advanced.release.until>duel.time:native()[keeper].manifestations.domain.until>duel.time);
  if(system==='soul')checkCombatPrice(duel,keeper,{soulCast:{form:'domain',opponent:challenger,tempo:'quick',investment:2}},'SU',s=>s.souls[keeper],'su');
  choose(keeper,challenger,true,'committed',true);
  choose(challenger,keeper,false,'heavy',true);
  if(alive()){
   choose(challenger,keeper,true,'committed');
   choose(keeper,challenger,false,'committed');
  }
  // They negotiate space for recovery rather than repeat undefended
  // blows. Renew the actual expired presences from their own resources.
  // Each phase is a distinct GM decision, not an artificial fight timer.
  for(const phase of ['secure the threatened position','press after renewed protection','decide whether to withdraw']){
   if(!alive())break;
   for(const id of [keeper,challenger]){
    const breath=duel.targets[id+'-recover'],ready=prepareCombat(duel,{actorId:id,intent:'attempt'},breath,breath.context.seconds);
    if(!ready.reason)act(id,id+'-recover','attempt');
    cultivate(id,id+'-replenish');renew(id);
   }
   if(phase==='decide whether to withdraw'&&pair.some(id=>duel.actors[id].living.health.hp*3<duel.actors[id].living.health.maxHp))break;
   const defender=phase==='press after renewed protection'?challenger:keeper,attacker=defender===keeper?challenger:keeper;
   choose(defender,attacker,true);
   choose(attacker,defender,false,phase==='secure the threatened position'?'heavy':'committed');
   if(alive()){choose(attacker,defender,true);choose(defender,attacker,false,'quick');}
  }
  assert.ok(history.some(x=>x.kind==='strike'&&x.energy<0&&x.output>0));assert.ok(history.some(x=>x.kind==='guard'&&x.energy<0));assert.ok(history.some(x=>x.absorbed>0),JSON.stringify(history));
  for(const id of pair)if(system==='arcane')assert.equal(native()[id].circle,s.arcane[id].circle);else assert.deepEqual(native()[id].proofs,s.souls[id].proofs);
  ctx.diagnostic(JSON.stringify({encounter:'GM-directed advanced '+system+' personal manifestations',attainment:system==='arcane'?13:12,elapsed:duel.time-start,hp:pair.map(id=>duel.actors[id].living.health.hp),history}));
 }
});

test('matched bodily Genesis and Martial contact measures paid congenital and prepared adaptation rather than a free inherited ward',ctx=>{
 const base=createStartingWorld({campaignId:'genesis-martial-contact',playerName:'Witness',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const location=base.actors.a.location,gen='contact-genesis',mart='contact-martial',law='foundation-transmutation';
 const agency=()=>({personality:{ambition:90,diligence:80,caution:20,compassion:30,sociability:35},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 const actor=(name,attribute)=>({controller:'world',location,mana:100,attribute,proficiency:0,knowledge:[],living:ordinaryHuman(name),agency:agency()});
 const context=(actorId,seconds)=>({actorId,description:'Local nonlethal contact',seconds,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]});
 const attack={location,progress:0,context:context(mart,5),combat:{kind:'strike',opponent:gen,damage:12,damageKind:'kinetic',reach:2,repeatable:true}};
 const adapt={location,progress:0,transmutation:{law,kind:'activate-adaptation',subject:'kinetic',seconds:6,dc:1}};
 const registered=resolve(base,{requestId:'register-genesis-martial-contact',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[gen]:actor('Integrated Genesis adept',20),[mart]:actor('Martial contact practitioner',100)},transmutationEnroll:{[gen]:{law,talent:{group:'transmutation',disciplines:['transmutation'],profile:'B'}}},martialEnroll:{[mart]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}},targets:{'genesis-adapt-contact':adapt,'martial-genesis-strike':attack,'genesis-return-contact':{location,progress:0,context:context(gen,5),combat:{kind:'strike',opponent:mart,damage:12,damageKind:'kinetic',reach:2,repeatable:true}}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state,before=structuredClone(s);
 Object.assign(s.transmutation[gen],historicalGenesis(s,gen,{stage:8,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',gcu:0,metabolic:0,strain:0}));
 Object.assign(s.martial[mart],historicalMC01(s,mart,{realm:11,vital:100}));
 const v=transmutationView(s,gen).transmutation,m=s.transmutation[gen];m.gcu=v.charge.capacity;m.metabolic=v.metabolic.capacity;
 for(const [i,id] of [gen,mart].entries()){
  growEmbodiedHealth(before,s,id);growEndurance(before,s,id);
  const h=s.actors[id].living.health;h.stamina=h.maxStamina;s.actors[id].combatCoordinates={location,x:i,y:0};
 }
 {
  const subject=Object.keys(s.transmutationLaws[law].studyRequirements)[m.proofs.length-1],study={location,progress:0,transmutation:{law,kind:'study',subject,effort:4,seconds:120,dc:1}};
  const ordinary=prepareTransmutation(s,{actorId:gen},study);assert.equal(ordinary.reason,undefined);
  const injured=structuredClone(s);injured.actors[gen].living.health.injuries.push({id:'matrix-study-wound',site:'genesis-core',description:'Damaged biological matrix'});
  const hurt=prepareTransmutation(injured,{actorId:gen},study);assert.equal(hurt.reason,undefined);assert.ok(hurt.studyGain>0&&hurt.studyGain<ordinary.studyGain);assert.deepEqual(hurt.action,ordinary.action);assert.equal(hurt.gcu,ordinary.gcu);assert.equal(hurt.metabolic,ordinary.metabolic);
  ctx.diagnostic(JSON.stringify({discipline:'Genesis',ordinaryStudy:ordinary.studyGain,injuredStudy:hurt.studyGain,elapsed:ordinary.action.seconds}));
 }
 const goal=targetId=>({id:targetId,targetId,intent:targetId==='genesis-adapt-contact'?'cultivate-transmutation':'attempt',motive:'survival',priority:100,repeat:false,done:false});
 s.actors[mart].agency.goals=[goal('martial-genesis-strike')];validate(s);
 // Compare paid, GM-directed reinforcement allocations on disposable
 // copies of the same scene. No forced NPC turn, new rank or passive buff.
 {
  const x=structuredClone(s),m=x.martial[mart];
  const method=Object.entries(x.martialTechniques).find(([id,v])=>v.law===m.law&&v.applications.includes('reinforcement')&&!v.personalBlade&&(!v.sea||m.depth.sea)&&v.pathways.every(k=>m.open.includes(k)));
  assert.ok(method,'known conventional reinforcement technique');
  const [technique,def]=method;
  if(def.knowledge&&!x.actors[mart].knowledge.includes(def.knowledge))x.actors[mart].knowledge.push(def.knowledge);
  m.depth.techniques[technique]={practice:def.benchmark,proven:true};
  x.actors[mart].agency.goals=[];validate(x);
  const paid=(focus,output,seconds)=>{
   const composition={reinforce:{technique,focus,output,seconds}};
   const plan=inspectCombatComposition(x,mart,'gm',composition);assert.equal(plan.ready,true,JSON.stringify(plan));
   const q={requestId:'gm-reinforce-'+focus+'-'+output+'-'+seconds,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:mart,targetId:plan.targetId,intent:'attempt',inputs:{composition}};
   const out=resolve(x,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
   validate(out.state);assert.deepEqual(resolve(out.state,q,'gm').result,out.result);
   const effect=combatView(out.state,mart).combatReinforcement;
   assert.equal(effect.until-out.state.time,seconds);assert.deepEqual(effect.allocation,{focus,output,seconds});
   assert.equal(x.martial[mart].vital-out.state.martial[mart].vital,out.result.combat.reinforcement.vitalCost);
   assert.deepEqual(out.state.martial[mart].proofs,x.martial[mart].proofs);assert.deepEqual(out.state.divinities,x.divinities);
   assert.ok(manifestationResistance(out.state,mart,'kinetic')?.reinforcement);
   assert.equal(manifestationResistance(out.state,mart,'kinetic',seconds+1)?.reinforcement,undefined);
   return {effect,cost:out.result.combat.reinforcement.vitalCost};
  };
  const offense=paid('offense',1,12),defense=paid('defense',1,12),balanced=paid('balanced',1,24);
  assert.equal(offense.cost,defense.cost);assert.ok(offense.effect.addedForce>defense.effect.addedForce);
  assert.ok(defense.effect.addedResistance>offense.effect.addedResistance);assert.equal(balanced.cost,2*offense.cost);
  ctx.diagnostic(JSON.stringify({encounter:'GM-directed paid reinforcement allocation',offense,defense,balanced}));
 }
 // The Genesis adept consciously develops a defensive response before
 // meeting a full bodily strike. Both actors remain ordinary independent
 // world actors; the GM portrays their deliberate choices.
 {
  let duel=structuredClone(s);const history=[],start=duel.time;
  const act=(id,targetId,intent='attempt')=>{const old=duel,out=gmSceneAction(duel,id,'gm-biological-contact-'+history.length,intent,targetId);duel=out.state;history.push({actor:id,target:targetId,seconds:duel.time-old.time,damage:out.result.combat?.damage??0,gcu:duel.transmutation[gen].gcu-old.transmutation[gen].gcu,metabolic:duel.transmutation[gen].metabolic-old.transmutation[gen].metabolic});return out.result;};
  assert.equal(act(gen,'genesis-adapt-contact','cultivate-transmutation').success,true);
  const hit=act(mart,'martial-genesis-strike');assert.equal(hit.combat.controlledForce,undefined);
  if(duel.actors[gen].living.health.hp)act(gen,'genesis-return-contact');
  assert.ok(history[0].gcu<0&&history[0].metabolic<0);
  assert.deepEqual(duel.transmutation[gen].proofs,s.transmutation[gen].proofs);
  ctx.diagnostic(JSON.stringify({encounter:'GM-directed Genesis adaptation against full Martial contact',elapsed:duel.time-start,history}));
 }
 // A mature Genesis form must be paid and renewed during actual combat,
 // not represented only by an ordinary punch or passive regeneration.
 {
  const adept='formed-genesis-peer',partner='formed-genesis-partner',opponent='formed-martial-peer',entity='formed-genesis-history',fact='fact-'+entity;
  const actors={[adept]:actor('Metamorphic Genesis practitioner',100),[partner]:actor('Independent former symbiotic partner',100),[opponent]:actor('External-force Martial practitioner',100)};
  for(const id of [adept,partner,opponent])actors[id].knowledge=[fact];
  const targets={
   'formed-genesis-activate':{location,progress:0,transmutation:{law,kind:'activate-metamorphosis',subject:'resilience',seconds:6,dc:1}},
   'formed-genesis-paid-counter':{location,progress:0,context:context(adept,2),transmutationUse:{law,application:'metamorphic'},combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',repeatable:true}},
   'formed-genesis-regulate':{location,progress:0,transmutation:{law,kind:'regulate',amount:4,seconds:8,dc:1}},
   'formed-genesis-generate':{location,progress:0,transmutation:{law,kind:'generate-charge',amount:4,seconds:8,dc:1}},
   'formed-genesis-nourish':{location,progress:0,transmutation:{law,kind:'nourish',amount:4,seconds:8,dc:1}},
   'formed-genesis-breath':{location,progress:0,context:context(adept,10),combat:{kind:'recover',repeatable:true}},
   'formed-martial-breath':{location,progress:0,context:context(opponent,10),combat:{kind:'recover',repeatable:true}}
  };
  const enroll={law,talent:{group:'transmutation',disciplines:['transmutation'],profile:'B'}};
  const result=resolve(s,{requestId:'register-formed-genesis-peers',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors,entities:{[entity]:{kind:'object',name:'Closed symbiotic record',summary:'The former symbionts introduce themselves and the visiting martial practitioner; the historical collaboration creates no present obligation.',links:[adept,partner,opponent].map(id=>({kind:'actor',id}))}},facts:{[fact]:{entityId:entity,text:'The participants know one another and the documented earlier symbiotic work.',kind:'fact',discovery:'narrative'}},transmutationEnroll:{[adept]:enroll,[partner]:enroll},martialEnroll:{[opponent]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}},targets}},'gm');
  assert.equal(result.result.status,'committed',JSON.stringify(result.result));
  let duel=result.state;const prior=structuredClone(duel);
  Object.assign(duel.transmutation[adept],historicalGenesis(duel,adept,{stage:12,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:0,metabolic:0,strain:0,legacy:{fact,partner}},{registered:{facts:[fact],actors:[adept,partner]}}));
  Object.assign(duel.transmutation[partner],historicalGenesis(duel,partner,{stage:8,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',gcu:0,metabolic:0,strain:0}));
  // External Force is MC-01 Realm XVI, not XIV (Physique Integration).
  // Disclose the historically learned art before deriving its native
  // attained architecture; never add its proof after a failed preview.
  const external=duel.martialLaws[duel.martial[opponent].law].mc01.embodiment.external.technique;
  const manual=duel.martialTechniques[external].knowledge;
  if(manual&&!duel.actors[opponent].knowledge.includes(manual))duel.actors[opponent].knowledge.push(manual);
  Object.assign(duel.martial[opponent],historicalMC01(duel,opponent,{realm:16,vital:0}));
  duel.martial[opponent].vital=martialCapacity(duel,opponent);
  const vessel=transmutationView(duel,adept).transmutation;
  duel.transmutation[adept].gcu=vessel.charge.capacity;duel.transmutation[adept].metabolic=vessel.metabolic.capacity;
  for(const [i,id] of [adept,opponent].entries()){growEmbodiedHealth(prior,duel,id);growEndurance(prior,duel,id);duel.actors[id].combatCoordinates={location,x:i,y:0};duel.actors[id].living.health.stamina=duel.actors[id].living.health.maxStamina;}
  const nutrition=duel.transmutationLaws[law].nutrient;duel.goods.stocks[adept]??={};duel.goods.stocks[adept][nutrition]=24;
  const martial=duel.martial[opponent],method=duel.martialLaws[martial.law].mc01.embodiment.external.technique;
  const def=duel.martialTechniques[method];if(def.knowledge&&!duel.actors[opponent].knowledge.includes(def.knowledge))duel.actors[opponent].knowledge.push(def.knowledge);
  validate(duel);
  const start=duel.time,history=[];
  const act=(id,intent,targetId,inputs)=>{const before=duel,out=gmSceneAction(duel,id,'gm-formed-genesis-'+history.length,intent,targetId,inputs);duel=out.state;history.push({id,targetId,seconds:duel.time-before.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,output:out.result.combat?.offense?.potentialDamage,gcu:duel.transmutation[adept].gcu-before.transmutation[adept].gcu,metabolic:duel.transmutation[adept].metabolic-before.transmutation[adept].metabolic,form:duel.transmutation[adept].form?.remaining,vital:duel.martial[opponent].vital-before.martial[opponent].vital});return out.result;};
  const prep=(id,targetId,owner,intent)=>{const p=owner(duel,{actorId:id,targetId},duel.targets[targetId]);if(p.reason||duel.actors[id].mana<p.action.cost)return false;return act(id,intent,targetId).success===true;};
  const release=(id,key,art)=>{for(const investment of [4,3,2,1]){const p=inspectCombatComposition(duel,id,'gm',{[key]:{...art,investment}});if(p.ready){const r=act(id,p.intent,p.targetId,p.inputs);assert.equal(r.combat.controlledOutput,undefined);return true;}}return false;};
  assert.ok(prep(adept,'formed-genesis-activate',prepareTransmutation,'cultivate-transmutation'));
  // Reuse this already validated mature history to demonstrate bodily
  // interception. The sibling comparison is a separate live action,
  // so the actual duel does not begin with an unaccounted spent form.
  {
   const target=duel.targets['formed-genesis-paid-counter'],plan=prepareTransmutation(duel,{actorId:adept},target);assert.equal(plan.reason,undefined);
   const app={...target,combat:{kind:'strike',scaling:'native',damage:1,damageKind:'kinetic'}},power=nativeOffense(duel,adept,app,{transmutation:plan});assert.equal(power.reason,undefined);assert.ok(power.potentialDamage>power.bonus);
   const charge=registeredCombatPrice(duel,adept,'formed-genesis-paid-counter','GCU',plan.gcu);
   const metabolic=registeredCombatPrice(duel,adept,'formed-genesis-paid-counter','metabolic',plan.metabolic);
   const paid=gmSceneAction(duel,adept,'gm-genesis-mature-interception','attempt','formed-genesis-paid-counter');assert.equal(paid.result.success,true);
   assert.equal(paid.result.combat.counter.capacity,power.potentialDamage);assert.equal(paid.state.transmutation[adept].form.remaining,duel.transmutation[adept].form.remaining-1);
   assert.equal(duel.transmutation[adept].gcu-paid.state.transmutation[adept].gcu,charge);assert.equal(duel.transmutation[adept].metabolic-paid.state.transmutation[adept].metabolic,metabolic);
   assert.deepEqual(paid.state.transmutation[partner],duel.transmutation[partner]);assert.deepEqual(paid.state.transmutation[adept].proofs,duel.transmutation[adept].proofs);
   ctx.diagnostic(JSON.stringify({encounter:'GM paid mature Genesis metamorphic interception',nativeOutput:power.bonus,capacity:power.potentialDamage,charge,metabolic,formRemaining:paid.state.transmutation[adept].form.remaining}));
  }
  const proofs=[...duel.transmutation[adept].proofs];
  let activations=1;
  const opening=inspectCombatComposition(duel,opponent,'gm',{martialStrike:{technique:method,application:'projection',opponent:adept,tempo:'heavy',investment:1}});
  assert.ok(opening.ready,JSON.stringify({opening,realm:duel.martial[opponent].mc01,vital:duel.martial[opponent].vital}));
  checkCombatPrice(duel,opponent,opening.inputs.composition,'vital',s=>s.martial[opponent],'vital');
  checkCombatPrice(duel,adept,{genesisCombat:{opponent,tempo:'committed',investment:2}},'GCU',s=>s.transmutation[adept],'gcu');
  for(let wave=0;wave<5;wave++){
   if(!duel.actors[adept].living.health.hp||!duel.actors[opponent].living.health.hp)break;
   const before=duel.time,form=duel.transmutation[adept].form;
   if(!form?.remaining||form.until<=duel.time){
    prep(adept,'formed-genesis-regulate',prepareTransmutation,'cultivate-transmutation');
    prep(adept,'formed-genesis-nourish',prepareTransmutation,'cultivate-transmutation');
    prep(adept,'formed-genesis-generate',prepareTransmutation,'cultivate-transmutation');
    if(prep(adept,'formed-genesis-activate',prepareTransmutation,'cultivate-transmutation'))activations++;
   }
   if(duel.transmutation[adept].form?.remaining>1)release(adept,'genesisCombat',{});
   release(opponent,'martialStrike',{technique:method,application:'projection',opponent:adept,tempo:'heavy'});
   if(duel.actors[adept].living.health.hp&&duel.actors[opponent].living.health.hp)release(adept,'genesisCombat',{opponent,tempo:'committed'});
   for(const [id,targetId] of [[adept,'formed-genesis-breath'],[opponent,'formed-martial-breath']]){
    if(duel.actors[id].living.health.hp&&!prepareCombat(duel,{actorId:id,intent:'attempt'},duel.targets[targetId],10).reason)act(id,'attempt',targetId);
   }
   if(duel.time===before)break;
  }
  assert.ok(history.some(x=>x.output>0&&x.gcu<0),JSON.stringify(history));assert.ok(history.some(x=>x.output>0&&x.vital<0),JSON.stringify(history));
  assert.deepEqual(duel.transmutation[adept].proofs,proofs);
  ctx.diagnostic(JSON.stringify({encounter:'GM mature metamorphic Genesis and external-force Martial contest',elapsed:duel.time-start,activations,history,hp:[duel.actors[adept].living.health.hp,duel.actors[opponent].living.health.hp]}));
 }
 const bodies=[gen,mart].map(id=>({id,force:embodiedCapability(s,id).force,hp:s.actors[id].living.health.maxHp,resistance:intrinsicDurability(s,id)}));
 assert.ok(bodies[0].force/bodies[1].force>0.5&&bodies[0].force/bodies[1].force<2);
 const turn=(state,id,requestId)=>{
  const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,q,'world').result,out.result);return out;
 };
 const gifted=structuredClone(s),id='primordial-adaptive-bloodline',record=gifted.inheritanceCatalog[id],dev=gifted.actors[gen].living.development;
 dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});validate(gifted);
 const prepared=structuredClone(s);prepared.actors[gen].agency.goals=[goal('genesis-adapt-contact')];
 const activated=turn(prepared,gen,'activate-paid-genesis');assert.equal(activated.result.npcAction.targetId,'genesis-adapt-contact');assert.equal(activated.result.success,true);
 assert.equal(activated.state.transmutation[gen].adaptation.uses,3);assert.ok(activated.state.transmutation[gen].gcu<m.gcu);assert.ok(activated.state.transmutation[gen].metabolic<m.metabolic);
 const preparedGift=structuredClone(gifted);preparedGift.actors[gen].agency.goals=[goal('genesis-adapt-contact')];
 const giftedActivation=turn(preparedGift,gen,'activate-paid-inherited-genesis');assert.equal(giftedActivation.result.success,true);
 assert.equal(giftedActivation.state.transmutation[gen].adaptation.uses,3);
 // The distinct congenital Renewal Heart supports real deliberate recovery
 // from this same attained living body; it does not heal during attacks,
 // restore injuries, refill charge/metabolism or borrow a foreign body.
 const ordinary=structuredClone(s),renewal=structuredClone(s),heart='heart-of-unending-renewal',origin=renewal.inheritanceCatalog[heart],rd=renewal.actors[gen].living.development;
 rd.ancestry.lineages.push(origin.lineage);rd.constitutions.push({id:heart,nativeLaw:origin.nativeLaw,origin:'inherited',lineage:origin.lineage,expression:'dormant'});
 for(const state of [ordinary,renewal]){const h=state.actors[gen].living.health;h.hp=Math.floor(h.maxHp/2);validate(state);}
 const normal=naturalRecovery(ordinary,gen,10,true),exceptional=naturalRecovery(renewal,gen,10,true);
 assert.ok(exceptional>normal);assert.ok(naturalRecovery(renewal,gen,10,false)>=exceptional);
 const priorRecovery=structuredClone(renewal);
 assert.deepEqual(renewal,priorRecovery);
 ctx.diagnostic(JSON.stringify({discipline:'Genesis',inheritance:heart,ordinaryCombatRecovery:normal,congenitalCombatRecovery:exceptional,quietRecovery:naturalRecovery(renewal,gen,10,false)}));
 const drained=structuredClone(gifted);drained.transmutation[gen].gcu=0;validate(drained);
 const measurements=[];
 for(const [variant,state] of [['ordinary',s],['congenital',gifted],['prepared',activated.state],['congenital-prepared',giftedActivation.state],['congenital-drained',drained]]){
  const out=turn(state,mart,'martial-contact-'+variant),prior=state.transmutation[gen],next=out.state.transmutation[gen],h=state.actors[gen].living.health;
  assert.equal(out.result.npcAction.targetId,'martial-genesis-strike');assert.equal(out.result.success,true);
  const damage=h.hp-out.state.actors[gen].living.health.hp;
  measurements.push({variant,damage,percentHpLost:100*damage/h.maxHp,gcuSpent:prior.gcu-next.gcu,metabolicSpent:prior.metabolic-next.metabolic,strainGained:next.strain-prior.strain,adaptationUses:next.adaptation?.uses});
  assert.deepEqual(next.proofs,prior.proofs);
  if(!['ordinary','congenital-drained'].includes(variant)){assert.ok(next.gcu<prior.gcu);assert.ok(next.metabolic<prior.metabolic);assert.ok(next.strain>prior.strain);}
  if(['prepared','congenital-prepared'].includes(variant))assert.equal(next.adaptation.uses,2);
  else assert.equal(next.adaptation,undefined);
  if(variant==='congenital-drained'){assert.equal(next.gcu,0);assert.equal(next.metabolic,prior.metabolic);assert.equal(next.strain,prior.strain);}
  // Retaliation remains the independent defender's choice, not part of the
  // inherited protection receipt.
  const response=turn(out.state,gen,'genesis-response-'+variant);
  assert.ok(response.result.npcAction.targetId);assert.ok(response.state.time>out.state.time);
 }
 assert.ok(measurements[1].damage<measurements[0].damage*0.9);
 assert.ok(measurements[2].damage<measurements[0].damage);
 assert.ok(measurements[3].damage<Math.min(measurements[1].damage,measurements[2].damage));
 assert.equal(measurements[4].damage,measurements[0].damage);
 assert.equal(measurements[0].gcuSpent,0);
 ctx.diagnostic(JSON.stringify({comparison:'Martial Realm XI vs Genesis Stage VIII actual paid biological contact',bodies,measurements}));
 // A known available fist does not replace a disabled biological defence.
 // Use an independently witnessed contact, and the same real recovery
 // owners as the normal encounter, without manufacturing a new capability.
 const depleted=structuredClone(s);
 depleted.transmutation[gen].gcu=0;depleted.transmutation[gen].metabolic=0;
 const recover=(kind,amount)=>({location,progress:0,transmutation:{law,kind,amount,seconds:2*amount,dc:1}});
 depleted.targets['contact-nourish']=recover('nourish',4);
 depleted.targets['contact-generate']=recover('generate-charge',4);
 depleted.targets['contact-regulate']=recover('regulate',4);
 const nutrient=depleted.transmutationLaws[law].nutrient;
 depleted.goods.stocks[gen]??={};
 depleted.goods.stocks[gen][nutrient]=40; // finite supplies brought into the fixture
 validate(depleted);
 const hit=turn(depleted,mart,'contact-opening-pressure');
 let x=hit.state;
 const awareness=combatAwareness(x,gen);
 assert.ok(awareness.threats.has(mart));
 assert.equal(observedProtectivePreparation(x,gen,adapt,awareness.threats),'cultivate-transmutation');
 const missing=prepareTransmutation(x,{actorId:gen},adapt);assert.equal(missing.reason,'genesis-charge');
 const generate=x.targets['contact-generate'],food=x.targets['contact-nourish'],d=recoveryDefinition(x,gen,food);
 // Biological fuel and charge each require the declared effort interval.
 // Use a funded nourishment plan, then compare exact recovery time and
 // gain against an otherwise identical eight-second authored target.
 const compressedFood={...food,transmutation:{...food.transmutation,seconds:1}};
 const fed=prepareTransmutation(x,{actorId:gen},food),fastFood=prepareTransmutation(x,{actorId:gen},compressedFood);
 assert.equal(fed.reason,undefined);assert.equal(fastFood.reason,undefined);
 assert.equal(fastFood.action.seconds,8);assert.equal(fastFood.metabolicGain,fed.metabolicGain);assert.deepEqual(fastFood.consume,fed.consume);
 const app={target:adapt,reason:missing.reason,protective:true};
 assert.ok(recoveryAddressesFailure(x,gen,recoveryDefinition(x,gen,generate),awareness.threats,app));
 assert.equal(prepareTransmutation(x,{actorId:gen},generate).reason,'metabolic-reserve');
 const prerequisites=blockedRecoveryPrerequisites(x,gen,awareness.threats,[app],[['contact-generate',generate],['contact-nourish',food]],(id,t)=>prepareTransmutation(x,{actorId:gen},t));
 assert.ok(prerequisites.some(p=>p.reason==='metabolic-reserve'&&recoveryAddressesFailure(x,gen,d,awareness.threats,p)));
 assert.equal(observedProtectivePreparation(x,gen,adapt,new Map([[mart,{kind:'spiritual'}]])),null);
 assert.equal(observedProtectivePreparation(x,gen,{...adapt,secret:true},awareness.threats),null);
 // Allow normal independent choices, with no prescribed recovery sequence.
 // Record actual changes to finite nutrition, condition, charge and HP.
 const opening=x.time,initialStock=x.goods.stocks[gen][nutrient],steps=[];
 for(let i=0;i<24;i++){
  if(!x.actors[gen].living.health.hp||!x.actors[mart].living.health.hp)break;
  const who=i%2?mart:gen,old=x;
  const q={requestId:'contact-sustain-'+i,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:who,intent:'npc-turn',targetId:who},out=resolve(x,q,'world');
  if(out.result.status!=='committed')break;
  x=out.state;validate(x);assert.deepEqual(resolve(x,q,'world').result,out.result);
  assert.ok(x.time>old.time);
  assert.deepEqual(x.transmutation[gen].proofs,m.proofs);
  const prev=old.transmutation[gen],next=x.transmutation[gen];
  steps.push({actor:who,target:out.result.npcAction?.targetId,seconds:x.time-old.time,gcu:next.gcu-prev.gcu,metabolic:next.metabolic-prev.metabolic,strain:next.strain-prev.strain,food:(old.goods.stocks[gen][nutrient]??0)-(x.goods.stocks[gen][nutrient]??0),hp:x.actors[gen].living.health.hp});
 }
 assert.ok(steps.length>=2,JSON.stringify(steps));
 assert.ok((x.goods.stocks[gen][nutrient]??0)<=initialStock);
 ctx.diagnostic(JSON.stringify({encounter:'Independent Genesis maintenance under Martial pressure',elapsed:x.time-opening,initialStock,finalStock:x.goods.stocks[gen][nutrient]??0,steps}));
});

test('independent covenant harmony, sacred vessel and held divinity exchange paid applications without manufacturing permission',async ctx=>{
 const base=createStartingWorld({campaignId:'faith-contact-calibration',playerName:'Witness',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const sacred='faith-sacred-adept',cv='faith-covenant-adept',spirit='faith-independent-spirit',god='faith-divine-adept',custodian='faith-domain-custodian',domain='faith-local-domain',former='faith-prior-pact',pact='faith-current-pact',site='sacred-site-hearth',shrine=base.mysticismSites[site],patron=shrine.patron,location=shrine.location;
 const artisan='faith-runic-adept',rune='faith-runic-circuit',rf='fact-'+rune,rl='foundation-runic',design='continental-runic-pattern-expanded';
 const cl='foundation-covenant',ml=shrine.law,dl='foundation-godhood',sf='fact-'+spirit,df='fact-'+domain,pf='fact-'+pact,hf='fact-'+former;
 const agency=()=>({personality:{ambition:90,diligence:80,caution:15,compassion:35,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true});
 const actor=(name,knowledge,divine=false)=>({controller:'world',location,mana:1000,attribute:100,proficiency:2,knowledge,living:{...ordinaryHuman(name),...(divine?{origin:'divine'}:{})},agency:agency()});
 const context=(actorId,seconds,requiresKnowledge=[])=>({actorId,description:'A local paid application',seconds,cost:0,dc:1,uses:1,requiresKnowledge,successFacts:[]});
 const native=(system,law,kind,extra={},where=location)=>({location:where,progress:0,[system]:{law,kind,seconds:8,dc:1,...extra}});
 const strike=(actorId,opponent,seconds,application,damageKind,repeatable=true,knowledge=[])=>({location,progress:0,context:context(actorId,seconds,knowledge),...application,combat:{kind:'strike',opponent,damage:1,damageKind,scaling:'native',...(repeatable?{repeatable:true}:{})}});
 const pactDef={law:cl,initiator:cv,spirit,duration:360,terms:{initiator:3,spirit:4}};
 const entities={[spirit]:{kind:'spirit',name:'Independent wind spirit',summary:'An independent consenting spirit.',links:[{kind:'actor',id:spirit}]}};
 entities[rune]={kind:'object',name:'Established thermal circuit',summary:'The independent artisan’s known historical inscription.',links:[{kind:'actor',id:artisan}]};
 for(const id of [domain,former,pact])entities[id]={kind:'object',name:id,summary:'Local calibration record',links:[]};
 const facts=Object.fromEntries([spirit,domain,former,pact,rune].map(id=>['fact-'+id,{entityId:id,text:'Known '+id,kind:'fact',discovery:'narrative'}]));
 const targets={
  'faith-offer':native('covenant',cl,'offer-pact',{subject:pact}),
  'faith-accept':native('covenant',cl,'accept-pact',{subject:pact}),
  'faith-seal':native('covenant',cl,'seal-pact',{subject:pact}),
  'faith-contribute':native('covenant',cl,'contribute-resonance',{subject:pact}),
  'faith-harmony':strike(cv,god,4,{covenantUse:{law:cl,pact}},'spiritual',false,[pf]),
  'faith-petition':native('mysticism',ml,'petition',{site,purpose:'manifestation'}),
  'faith-answer':native('mysticism',ml,'answer',{site,subject:sacred},base.actors[patron].location),
  'faith-manifest':native('mysticism',ml,'manifest',{site}),
  'faith-sacred-cast':strike(sacred,god,5,{mysticismUse:{law:ml,site,mode:'manifestation',focus:3}},'magical',true,[shrine.fact]),
  'faith-divine-cast':strike(god,cv,5,{godhoodUse:{law:dl,domain,mode:'anchor'}},'magical',true,[df]),
  'faith-divine-sacred':strike(god,sacred,5,{godhoodUse:{law:dl,domain,mode:'anchor'}},'spiritual',true,[df]),
  'faith-runic-charge':native('runic',rl,'charge-core',{subject:rune,amount:20}),
  'faith-runic-cast':strike(artisan,god,2,{runicUse:{site:rune,application:'warm'}},'magical',true,[rf]),
  'faith-divine-runic':strike(god,artisan,5,{godhoodUse:{law:dl,domain,mode:'anchor'}},'magical',true,[df]),
  'faith-runic-guard':{location,progress:0,context:context(artisan,2,[rf]),runicUse:{site:rune,application:'warm'},combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}}
 };
 const enroll=(law,group)=>({law,talent:{group,disciplines:[group],profile:'B'}});
 const inputs={entities,facts,targets,
  actors:{[cv]:actor('Nexus adept',[sf,hf,pf]),[spirit]:actor('Independent spirit',[sf,hf,pf]),[sacred]:actor('Sacred vessel adept',[shrine.fact]),[god]:actor('Established divinity',[df],true),[custodian]:actor('Domain custodian',[df]),[artisan]:actor('Independent inscription architect',[rf])},
  divinities:{[god]:{origin:'traditional'}},spirits:{[spirit]:{fact:sf,axis:1,nature:'wind'}},
  runicEnroll:{[artisan]:{law:rl,talent:'B',focus:'inscription-control'}},runicSites:{[rune]:{location,pattern:design}},
  covenantEnroll:{[cv]:enroll(cl,'covenant'),[spirit]:enroll(cl,'covenant')},
  mysticismEnroll:{[sacred]:enroll(ml,'mysticism')},divineFirmamentEnroll:{[god]:enroll(dl,'godhood')},
  covenantPacts:{[former]:{...pactDef,fact:hf},[pact]:{...pactDef,fact:pf}},
  divineDomains:{[domain]:{law:dl,location,fact:df,custodian,concept:'hearth'}}};
 const registration=resolve(base,{requestId:'register-faith-contact',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));let s=registration.state;
 // These are declared pre-encounter personal histories on a disposable
 // fixture. The closed historical pact and recognised domain are newly
 // authored; no live permission, current charge or blessing is seeded.
 const before=structuredClone(s),history={registered:{actors:[cv,spirit,god,custodian,artisan],covenantPacts:[former,pact],divineDomains:[domain],targets:[],runicSites:[rune],entities:[rune]}};
 const {historicalRunic,prepareRunicUse,prepareRunic:prepareNetworkCharge,applyRunic:applyNetworkCharge}=await import('./runic.mjs');
 Object.assign(s.runic[artisan],historicalRunic(s,artisan,{order:9,learnedPatterns:[design],inscriptions:{[rune]:{charge:0}}},history,rf));
 Object.assign(s.covenant[spirit],historicalCovenant(s,spirit,{grade:1,spirit,cru:0,strain:0}));
 Object.assign(s.covenant[cv],historicalCovenant(s,cv,{grade:5,spirit,communionFact:sf,completedPact:former,cru:0,strain:0},history));
 Object.assign(s.mysticism[sacred],historicalMysticism(s,sacred,{consecration:6,site,charge:0}));
 Object.assign(s.divineFirmaments[god],historicalGodhood(s,god,{rank:4,domain,deu:0},history));
 s.covenant[cv].cru=Math.floor(covenantView(s,cv).covenant.resonance.capacity/2);
 s.covenant[spirit].cru=Math.floor(covenantView(s,spirit).covenant.resonance.capacity/2);
 s.mysticism[sacred].charge=mysticismView(s,sacred).mysticism.charge.capacity;
 s.divineFirmaments[god].deu=godhoodView(s,god).godhood.essence.capacity;
 for(const [i,id] of [cv,sacred,god,artisan].entries()){growEmbodiedHealth(before,s,id);growEndurance(before,s,id);s.actors[id].combatCoordinates={location,x:i,y:0};}
 validate(s);
 // A damaged personal nexus or consecrated vessel impairs study without
 // touching the spirit, existing assent, patron or sacred charge.
 for(const [id,system,planner,siteName,gainField] of [[cv,'covenant',prepareCovenant,'covenant-nexus','studyGain'],[sacred,'mysticism',prepareMysticism,'sacred-vessel','gain']]){
  const m=s[system][id],l=s[system+'Laws'][m.law],p=system==='covenant'?{kind:'study',subject:Object.keys(l.studyRequirements)[m.proofs.length-1],effort:4}:{kind:'study-liturgy',site,amount:4};
  const study={location,progress:0,[system]:{law:m.law,seconds:120,dc:1,...p}},ordinary=planner(s,{actorId:id},study);assert.equal(ordinary.reason,undefined);
  const injured=structuredClone(s);injured.actors[id].living.health.injuries.push({id:'study-native-wound',site:siteName,description:'Damaged native structure'});
  const hurt=planner(injured,{actorId:id},study);assert.equal(hurt.reason,undefined);assert.ok(hurt[gainField]>0&&hurt[gainField]<ordinary[gainField]);assert.deepEqual(hurt.action,ordinary.action);assert.equal(hurt.cru,ordinary.cru);assert.equal(hurt.charge,ordinary.charge);
  assert.deepEqual(injured.covenantPacts,s.covenantPacts);assert.deepEqual(injured.divinities,s.divinities);
  ctx.diagnostic(JSON.stringify({discipline:system,ordinaryStudy:ordinary[gainField],injuredStudy:hurt[gainField],elapsed:ordinary.action.seconds}));
 }
 {
  const {prepareRunicTrial}=await import('./runic-refinement.mjs');
  const l=s.runicLaws[rl],m=s.runic[artisan],pattern=s.runicPatterns[design],glyph=Object.keys(l.glyphs).find(k=>l.glyphs[k].kind==='modifier'&&!pattern.glyphs.includes(k)&&l.glyphs[k].minimum<=m.order&&(m.study[k]??0)<l.glyphs[k].study&&l.glyphs[k].study>=1000);assert.ok(glyph);
  const trial={...structuredClone(s.targets['faith-runic-cast']),runicTrial:{glyph,intensity:4}},q={actorId:artisan,intent:'attempt'},ordinary=prepareRunicTrial(s,q,trial);assert.equal(ordinary.reason,undefined);
  const worn=structuredClone(s);worn.runicArtifacts[rune].integrity=1;const hurt=prepareRunicTrial(worn,q,trial);assert.equal(hurt.reason,undefined);assert.ok(hurt.gain>0&&hurt.gain<ordinary.gain);assert.deepEqual(worn.runic[artisan],s.runic[artisan]);
  ctx.diagnostic(JSON.stringify({discipline:'Runic applied glyph insight',ordinaryStudy:ordinary.gain,wornStudy:hurt.gain}));
 }
 const faithPreparation=structuredClone(s);
 // Two independent sacred practitioners with their own attained vessel
 // and charge must obtain separate, actually settled manifestations.
 // Neither their rank nor the patron's approval belongs to the opponent.
 await ctx.test('independent sacred peers settle finite manifestations and fresh petitions',async ctx=>{
  const peer='faith-sacred-peer',other='faith-sacred-peer';
  const targets={
   'sacred-peer-petition':native('mysticism',ml,'petition',{site,purpose:'manifestation'}),
   'sacred-peer-answer':native('mysticism',ml,'answer',{site,subject:peer},base.actors[patron].location),
   'sacred-peer-decline':native('mysticism',ml,'decline',{site,subject:peer},base.actors[patron].location),
   'sacred-local-rite-recovery':native('mysticism',ml,'prepare-rite',{site,amount:4}),
   'sacred-peer-manifest':native('mysticism',ml,'manifest',{site})
  };
  for(const [id,opponent] of [[sacred,peer],[peer,sacred]]){
   const delivery={mysticismUse:{law:ml,site,mode:'manifestation',focus:3}};
   targets[id+'-personal-strike']=strike(id,opponent,5,delivery,'magical',true,[shrine.fact]);
   targets[id+'-personal-guard']={location,progress:0,context:context(id,5,[shrine.fact]),...delivery,combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}};
  }
  const reg=resolve(s,{requestId:'register-sacred-personal-peer',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors:{[peer]:actor('Independent sacred peer',[shrine.fact])},mysticismEnroll:{[peer]:enroll(ml,'mysticism')},targets}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let state=reg.state;
  const prior=structuredClone(state);
  Object.assign(state.mysticism[peer],historicalMysticism(state,peer,{consecration:6,site,charge:0}));
  state.mysticism[peer].charge=mysticismView(state,peer).mysticism.charge.capacity;
  growEmbodiedHealth(prior,state,peer);growEndurance(prior,state,peer);
  state.actors[peer].combatCoordinates={location,x:4,y:0};
  // This disposable encounter stages the patron's explicitly selected
  // replies as scene actions, not scheduled off-screen routine work.
  // The production routine gate and the patron's independent agency
  // remain unchanged.
  delete state.actors[patron].agency.routine;validate(state);
  const initial=structuredClone(state),opening=[],entries=[];
  const turn=(id,req,goal)=>{
   if(goal)state.actors[id].agency.goals=[{id:goal.targetId,...goal,motive:'survival',priority:100,repeat:false,done:false}];
   const q={requestId:req,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
   if(out.result.status!=='committed'){assert.ok(!goal,JSON.stringify(out.result));return {actor:id,rejected:out.result.reason};}
   if(goal){assert.equal(out.result.npcAction.targetId,goal.targetId);assert.equal(out.result.success,true,JSON.stringify(out.result));}
   const old=state;state=out.state;validate(state);assert.deepEqual(resolve(state,q,'world').result,out.result);
   assert.deepEqual(state.divinities,initial.divinities);
   // The patron is an independent actor, not a sacred resource pool.
   // Its own action may change its own Firmament, but neither personal
   // practitioner may draw it down or borrow an unearned divine proof.
   for(const [owner,firmament] of Object.entries(old.divineFirmaments))if(owner!==id||id!==patron)assert.deepEqual(state.divineFirmaments[owner],firmament);
   assert.deepEqual(state.covenantPacts,initial.covenantPacts);
   for(const k of [sacred,peer])assert.deepEqual(state.mysticism[k].proofs,initial.mysticism[k].proofs);
   return {actor:id,target:out.result.npcAction?.targetId,kind:out.result.combat?.kind??out.result.mysticism?.kind??'ordinary',seconds:state.time-old.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,charge:state.mysticism[id]?.charge-(old.mysticism[id]?.charge??0),uses:state.mysticism[id]?.manifestation?.remaining,request:state.mysticismRequests[id]?.status};
  };
  for(const [id,targetId] of [[sacred,'faith-petition'],[patron,'faith-answer'],[sacred,'faith-manifest'],[peer,'sacred-peer-petition'],[patron,'sacred-peer-answer'],[peer,'sacred-peer-manifest']]){
   opening.push(turn(id,'sacred-peer-opening-'+opening.length,{targetId,intent:'cultivate-mysticism'}));
  }
  for(const id of [sacred,peer])assert.ok(state.mysticism[id].manifestation.remaining>0);
  checkCombatPrice(state,peer,peer+'-personal-strike','sacred-charge',s=>s.mysticism[peer],'charge');
  {
   const {inspectCombatComposition}=await import('./engine.mjs'),{combatView,manifestationResistance}=await import('./combat.mjs');
   const branch=structuredClone(state),owner=peer,priorManifest=branch.mysticism[owner].manifestation,composition={reinforce:{sacred:site,focus:'defense',output:1,seconds:12}};
   const p=inspectCombatComposition(branch,owner,'gm',composition);assert.equal(p.ready,true,JSON.stringify(p));
   const q={requestId:'gm-sacred-reinforcement',campaignId:branch.campaignId,expectedRevision:branch.revision,rulesVersion:branch.rulesVersion,actorId:owner,intent:p.intent,targetId:p.targetId,inputs:p.inputs};
   const out=resolve(branch,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);
   const b=out.result.combat.reinforcement;assert.equal(b.system,'mysticism');assert.equal(b.channel,'spiritual');assert.equal(branch.mysticism[owner].charge-out.state.mysticism[owner].charge,b.chargeCost);
   assert.equal(priorManifest.remaining-out.state.mysticism[owner].manifestation.remaining,b.manifestationUses);
   assert.equal(combatView(out.state,owner).combatReinforcement.chargeCost,0);assert.ok(manifestationResistance(out.state,owner,'spiritual')?.reinforcement);
   assert.deepEqual(out.state.divineFirmaments,branch.divineFirmaments);assert.deepEqual(out.state.mysticismRequests,branch.mysticismRequests);assert.deepEqual(resolve(out.state,q,'gm').result,out.result);
   const dismissed=structuredClone(out.state);dismissed.mysticism[owner].manifestation.remaining=0;assert.equal(combatView(dismissed,owner).combatReinforcement,undefined);
   const direct=state=>{const p=inspectCombatComposition(state,owner,'gm',{sacredCast:{site,opponent:sacred,tempo:'quick',damageKind:'magical',investment:1}});assert.equal(p.ready,true,JSON.stringify(p));const q={requestId:'sacred-reinforced-strike',campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:owner,intent:p.intent,targetId:p.targetId,inputs:p.inputs},x=resolve(state,q,'gm');assert.equal(x.result.status,'committed',JSON.stringify(x.result));validate(x.state);assert.deepEqual(resolve(x.state,q,'gm').result,x.result);return x;};
   const plain=structuredClone(out.state);delete plain.actors[owner].combatReinforcement;
   const normal=direct(plain),focused=direct(out.state);
   assert.ok(focused.result.combat.reinforcedControl>0);
   assert.equal(normal.result.combat.reinforcedControl,undefined);
   assert.equal(focused.result.combat.offense.potentialDamage,normal.result.combat.offense.potentialDamage);
   assert.equal(focused.result.mysticism.chargeSpent,normal.result.mysticism.chargeSpent);
   assert.equal(out.state.mysticism[owner].charge-focused.state.mysticism[owner].charge,focused.result.mysticism.chargeSpent);
   assert.deepEqual(focused.state.divineFirmaments,out.state.divineFirmaments);
   assert.deepEqual(focused.state.mysticismRequests,out.state.mysticismRequests);
   // The same paid vessel concentration may defend its spiritual
   // channel, but cannot also raise the difficulty of a magical cast.
   // Both contacts are ordinary committed GM choices from identical
   // time, native reserves and independently settled manifestations.
   const incoming=(state,damageKind)=>{
    const p=inspectCombatComposition(state,sacred,'gm',{sacredCast:{site,opponent:owner,tempo:'quick',damageKind,investment:1}});
    assert.equal(p.ready,true,JSON.stringify(p));
    const q={requestId:'sacred-defensive-'+damageKind,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:sacred,intent:p.intent,targetId:p.targetId,inputs:p.inputs},x=resolve(state,q,'gm');
    assert.equal(x.result.status,'committed',JSON.stringify(x.result));validate(x.state);assert.deepEqual(resolve(x.state,q,'gm').result,x.result);
    return x.result;
   };
   const checks=[];
   for(const channel of ['magical','spiritual']){
    const normal=incoming(plain,channel),protectedContact=incoming(out.state,channel);
    assert.equal(protectedContact.combat.offense.potentialDamage,normal.combat.offense.potentialDamage);
    assert.equal(protectedContact.mysticism.chargeSpent,normal.mysticism.chargeSpent);
    if(channel==='magical')assert.equal(protectedContact.dc,normal.dc);
    else assert.ok(protectedContact.dc>normal.dc,JSON.stringify({protected:protectedContact.dc,plain:normal.dc}));
    checks.push({channel,plainDC:normal.dc,reinforcedDC:protectedContact.dc,output:normal.combat.offense.potentialDamage,charge:normal.mysticism.chargeSpent});
   }
   ctx.diagnostic(JSON.stringify({comparison:'Paid native concentration protects its own delivery channel',system:'mysticism',checks}));

  }
  {
   // A separate actual paid release and counter within its exertion window.
   {
    const branch=structuredClone(state),id=peer,p=inspectCombatComposition(branch,id,'gm',{sacredCast:{site,opponent:sacred,tempo:'heavy',damageKind:'magical',investment:1}});assert.ok(p.ready,JSON.stringify(p));
    const released=gmSceneAction(branch,id,'gm-sacred-exertion-release',p.intent,p.targetId,p.inputs),before=released.state;
    assert.equal(before.actors[id].combatRecovery?.cause,'exertion');
    const guard=inspectCombatComposition(before,id,'gm',{sacredCast:{site,against:'magical',investment:1}});assert.ok(guard.ready,JSON.stringify(guard));
    const defended=gmSceneAction(before,id,'gm-sacred-exertion-intercept',guard.intent,guard.targetId,guard.inputs);
    assert.ok(defended.result.combat.established);assert.ok(defended.state.mysticism[id].manifestation.remaining<before.mysticism[id].manifestation.remaining);
    assert.equal(defended.state.actors[id].combatRecovery.until,before.actors[id].combatRecovery.until);assert.deepEqual(defended.state.mysticismRequests,before.mysticismRequests);assert.deepEqual(defended.state.divineFirmaments,before.divineFirmaments);
    ctx.diagnostic(JSON.stringify({encounter:'GM sacred finite interception during exertion',elapsed:defended.state.time-before.time,remaining:defended.state.mysticism[id].manifestation.remaining,capacity:defended.result.combat.counter.capacity}));
   }
   // Two actual paid manifestations confront one another. The patron's
   // previous independently settled responses are left intact.
   let duel=structuredClone(state);const history=[],start=duel.time;
   const act=(id,targetId,intent='attempt',inputs)=>{const old=duel,out=gmSceneAction(duel,id,'gm-sacred-contest-'+history.length,intent,targetId,inputs);duel=out.state;const before=old.mysticism[id],after=duel.mysticism[id];history.push({actor:id,target:targetId,kind:out.result.combat?.kind??duel.targets[targetId]?.mysticism?.kind??intent,seconds:duel.time-old.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,...(before&&after?{charge:after.charge-before.charge,uses:after.manifestation?.remaining,usesSpent:(before.manifestation?.remaining??0)-(after.manifestation?.remaining??0)}:{}),request:duel.mysticismRequests[id]?.status});return out.result;};
   act(peer,peer+'-personal-guard');
   for(const [id,opponent] of [[sacred,peer],[peer,sacred]]){
    if(!duel.actors[id].living.health.hp||!duel.actors[opponent].living.health.hp)break;
    for(const investment of [4,3,2,1]){
     const p=inspectCombatComposition(duel,id,'gm',{sacredCast:{site,opponent,tempo:'quick',damageKind:'magical',investment}});
     if(p.ready){const out=act(id,p.targetId,p.intent,p.inputs);assert.equal(out.combat.controlledOutput,undefined);break;}
    }
   }
   // Continue the confrontation with actual finite manifestations and
   // freshly decided patron responses. No scripted consent is folded into
   // the casting action. The GM's patron portrayal is its own transaction.
   let renewed=0,declineChecked=false;
   const rite=(id,target)=>{const p=prepareMysticism(duel,{actorId:id,targetId:target},duel.targets[target]);if(p.reason||duel.actors[id].mana<p.action.cost)return false;const r=act(id,target,'cultivate-mysticism');return r.success===true;};
   const renew=id=>{
    const m=duel.mysticism[id],v=m.manifestation;
    if(v?.remaining>0&&v.until>duel.time)return false;
    const [petition,answer,manifest]=id===peer?['sacred-peer-petition','sacred-peer-answer','sacred-peer-manifest']:['faith-petition','faith-answer','faith-manifest'];
    if(!rite(id,petition))return false;
    assert.equal(duel.mysticismRequests[id].status,'pending');
    // A non-patron cannot accept someone else's request. A real refusal
    // on the disposable branch likewise creates no manifestation.
    if(id===peer&&!declineChecked){
     const request={requestId:'gm-wrong-patron',campaignId:duel.campaignId,expectedRevision:duel.revision,rulesVersion:duel.rulesVersion,actorId:sacred,intent:'cultivate-mysticism',targetId:answer};
     const refused=resolve(duel,request,'gm');assert.notEqual(refused.result.status,'committed');assert.deepEqual(refused.state,duel);
     const declined=gmSceneAction(duel,patron,'gm-sacred-decline','cultivate-mysticism','sacred-peer-decline');assert.equal(declined.state.mysticismRequests[id].status,'declined');assert.deepEqual(declined.state.mysticism[id],duel.mysticism[id]);declineChecked=true;
    }
    if(!rite(patron,answer))return false;
    assert.equal(duel.mysticismRequests[id].status,'approved');
    let p=prepareMysticism(duel,{actorId:id,targetId:manifest},duel.targets[manifest]);
    if(p.reason==='mysticism-charge'){if(!rite(id,'sacred-local-rite-recovery'))return false;p=prepareMysticism(duel,{actorId:id,targetId:manifest},duel.targets[manifest]);}
    if(p.reason||!rite(id,manifest))return false;
    assert.equal(duel.mysticismRequests[id].status,'spent');assert.ok(duel.mysticism[id].manifestation.remaining>0);renewed++;return true;
   };
   const release=(id,opponent,against)=>{
    for(const investment of [4,3,2,1]){
     const choice=against?{site,against,investment}:{site,opponent,tempo:'quick',damageKind:'magical',investment};
     const p=inspectCombatComposition(duel,id,'gm',{sacredCast:choice});if(p.ready){const r=act(id,p.targetId,p.intent,p.inputs);assert.equal(r.combat.controlledOutput,undefined);return true;}
    }
    return false;
   };
   // The two practitioners preserve their own charges and alternate
   // interception, attacking exposed openings and separately seeking a
   // replacement presence. Stop if no legal choice can progress the scene.
   for(let wave=0;wave<6;wave++){
    if(!duel.actors[sacred].living.health.hp||!duel.actors[peer].living.health.hp)break;
    const before=duel.time,lead=wave%2?peer:sacred,other=lead===peer?sacred:peer;
    for(const id of [lead,other]){const v=duel.mysticism[id].manifestation;if(!v?.remaining||v.until<=duel.time)renew(id);}
    if(duel.mysticism[other].manifestation?.remaining>1)release(other,lead,'magical');
    release(lead,other);
    if(duel.actors[other].living.health.hp&&duel.actors[lead].living.health.hp)release(other,lead);
    if(duel.time===before)break;
   }
   assert.ok(renewed>0,JSON.stringify({history,requests:duel.mysticismRequests}));assert.ok(declineChecked);
   assert.ok(history.some(x=>x.kind==='strike'&&x.usesSpent>0),JSON.stringify(history));
   assert.ok(history.filter(x=>['guard','strike'].includes(x.kind)).every(x=>x.usesSpent>0&&x.charge<=0));
   assert.deepEqual(duel.divinities,state.divinities);assert.deepEqual(duel.divineFirmaments,state.divineFirmaments);
   ctx.diagnostic(JSON.stringify({encounter:'GM-directed sacred manifestations, paid interception and counter-release',elapsed:duel.time-start,renewed,history,hp:[duel.actors[sacred].living.health.hp,duel.actors[peer].living.health.hp]}));
  }
  opening.push(turn(sacred,'sacred-peer-first-contact',{targetId:sacred+'-personal-strike',intent:'attempt'}));
  for(const id of [sacred,peer,patron])state.actors[id].agency.goals=state.actors[id].agency.goals.filter(g=>!g.done);
  // The scene patron has an explicit standing preference to consider
  // these two petitions; each reply still competes in its own NPC turn.
  for(const targetId of ['faith-answer','sacred-peer-answer'])state.actors[patron].agency.goals.push({id:'standing-'+targetId,targetId,intent:'cultivate-mysticism',motive:'duty',priority:90,repeat:true,done:false});
  validate(state);
  const start=state.time;let renewed=false;
  const {reactiveNativeGoal}=await import('./npc-combat.mjs');
  for(let i=0;i<64;i++){
   const id=i%2?sacred:peer,opponent=id===sacred?peer:sacred;
   if(!state.actors[id].living.health.hp||!state.actors[opponent].living.health.hp)break;
   const observed=combatAwareness(state,id);
   if(!observed.threats.has(opponent))continue;
   const petition=id===sacred?'faith-petition':'sacred-peer-petition';
   if(!renewed&&state.mysticismRequests[id]?.status==='spent'&&(!state.mysticism[id].manifestation.remaining||state.mysticism[id].manifestation.until<=state.time)&&[...observed.threats.values()].some(x=>['magical','spiritual'].includes(x.kind))){
    const goal=reactiveNativeGoal(state,id,petition,state.targets[petition],observed);
    assert.equal(goal?.intent,'cultivate-mysticism');
    // A controlled comparison pays a fresh request; the actual autonomous
    // encounter remains untouched and may choose another response.
    const branch=structuredClone(state);delete branch.actors[id].agency;branch.actors[id].controller='controlled-sacred-renewal';
    const plan=prepareMysticism(branch,{actorId:id},branch.targets[petition]);assert.equal(plan.reason,undefined);
    const q={requestId:'sacred-paid-renewal',campaignId:branch.campaignId,expectedRevision:branch.revision,rulesVersion:branch.rulesVersion,actorId:id,targetId:petition,intent:'cultivate-mysticism'};
    const out=resolve(branch,q,'controlled-sacred-renewal');
    assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
    assert.equal(out.state.mysticismRequests[id].status,'pending');assert.equal(branch.actors[id].mana-out.state.actors[id].mana,plan.action.cost);
    assert.deepEqual(out.state.mysticism[id].manifestation,branch.mysticism[id].manifestation);assert.deepEqual(out.state.divinities,branch.divinities);validate(out.state);
    ctx.diagnostic(JSON.stringify({encounter:'Paid sacred re-petition without new assent',actor:id,seconds:out.state.time-branch.time,mana:plan.action.cost}));renewed=true;
   }
   entries.push(turn(id,'sacred-peer-turn-'+i));
   // A pending prayer can motivate an actual independent answer; it
   // may also be declined or remain unanswered. No seeded second grant.
   if([sacred,peer].some(k=>state.mysticismRequests[k]?.status==='pending'&&state.mysticismRequests[k].until>state.time))entries.push(turn(patron,'sacred-peer-patron-'+i));
  }
  assert.ok(entries.some(x=>x.actor===other&&!x.rejected),JSON.stringify(entries));
  ctx.diagnostic(JSON.stringify({encounter:'Independent personal Divine Mysticism peer combat',elapsed:state.time-start,opening,entries,hp:[state.actors[sacred].living.health.hp,state.actors[peer].living.health.hp],charge:[state.mysticism[sacred].charge,state.mysticism[peer].charge],requests:[state.mysticismRequests[sacred],state.mysticismRequests[peer]]}));
 });
 // A personal-path peer encounter is distinct from divine interactions.
 // The second artisan has its own documented inscription, same native
 // order and aptitude focus; no shared core, divine power or fabricated
 // external consent. Independent tactical choices follow a real opening.
 await ctx.test('independent Runic peers use finite direct and dedicated ward circuits',async ctx=>{
  const peer='faith-runic-peer',peerRune='faith-peer-circuit',peerFact='fact-'+peerRune;
  const more={actors:{[peer]:actor('Independent formation peer',[peerFact])},runicEnroll:{[peer]:{law:rl,talent:'B',focus:'inscription-control'}},entities:{[peerRune]:{kind:'object',name:'Peer formation',summary:'Its own established historical inscription.',links:[{kind:'actor',id:peer}]}},facts:{[peerFact]:{entityId:peerRune,text:'Known personal circuit',kind:'fact',discovery:'narrative'}},runicSites:{[peerRune]:{location,pattern:design}},targets:{}};
  for(const [id,other,own,known] of [[artisan,peer,rune,rf],[peer,artisan,peerRune,peerFact]]){
   more.targets[id+'-peer-strike']=strike(id,other,2,{runicUse:{site:own,application:'warm'}},'magical',true,[known]);
   more.targets[id+'-peer-guard']={location,progress:0,context:context(id,2,[known]),runicUse:{site:own,application:'warm'},combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}};
   more.targets[id+'-peer-charge']=native('runic',rl,'charge-core',{subject:own,amount:20});
  }
  const reg=resolve(s,{requestId:'register-runic-personal-peer',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:more},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let state=reg.state;
  const prior=structuredClone(state);
  Object.assign(state.runic[peer],historicalRunic(state,peer,{order:9,learnedPatterns:[design],inscriptions:{[peerRune]:{charge:0}}},{registered:{runicSites:[peerRune],entities:[peerRune]}},peerFact));
  growEmbodiedHealth(prior,state,peer);growEndurance(prior,state,peer);
  state.actors[peer].combatCoordinates={location,x:4,y:0};validate(state);
  const initial=structuredClone(state),entries=[];let defensiveState=null;
  const {portableChargeCandidates}=await import('./runic.mjs');
  const candidate=portableChargeCandidates(state,peer).filter(x=>x.runic.subject===peerRune);
  assert.equal(candidate.length,2);assert.ok(candidate[1].runic.amount<candidate[0].runic.amount);
  assert.equal(candidate[1].runic.seconds,4);
  // An independently learned mana circuit can fund a real blocked
  // Runic release. Discover the unaffordable transfer without adding
  // it to ordinary payable choices or inventing free energy.
  {
   const hybrid=structuredClone(state);hybrid.actors[peer].mana=0;
   const reg=resolve(hybrid,{requestId:'register-peer-circulation',campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs:{arcaneEnroll:{[peer]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'B'}}}}},'gm');
   assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const x=reg.state;
   Object.assign(x.arcane[peer],historicalArcane(x,peer,{circle:0,learnedSpells:[]}));
   x.actors[peer].mana=0;delete x.actors[peer].agency;x.actors[peer].controller='controlled-peer-circulation';
   const target=x.targets[peer+'-peer-guard'],q={actorId:peer},threats=new Map([[artisan,{kind:'magical'}]]);
   const app={target,...prepareRunicUse(x,q,target)};
   assert.equal(app.reason,'runic-charge');assert.ok(app.fundingNeed.amount>1);
   assert.equal(portableChargeCandidates(x,peer).filter(t=>t.runic.subject===peerRune).length,0);
   const pending=portableChargeCandidates(x,peer,true).filter(t=>t.runic.subject===peerRune);
   assert.equal(pending.length,1);assert.ok(pending[0].runic.amount>=app.fundingNeed.amount);
   const circulation={location,progress:0,arcane:{law:'foundation-arcane',kind:'circulate',effort:10,seconds:30,dc:1}};
   x.targets['peer-dependency-circulation']=circulation;validate(x);
   const routes=state=>[...portableChargeCandidates(state,peer,true).filter(t=>t.runic.subject===peerRune).map((t,i)=>['peer-dependency-charge-'+i,t]),['peer-dependency-circulation',circulation]];
   const planner=state=>(id,t)=>{const p=t.runic?prepareNetworkCharge(state,q,t):prepareArcane(state,q,t);return p.reason?p:p.action.cost>state.actors[peer].mana?{reason:'resource'}:{action:p.action,[t.runic?'runic':'arcane']:p};};
   const dependency=state=>blockedRecoveryPrerequisites(state,peer,threats,[app],routes(state),planner(state));
   assert.ok(dependency(x).some(p=>p.reason==='resource'&&recoveryAddressesFailure(x,peer,recoveryDefinition(x,peer,circulation),threats,p)));
   const partial=structuredClone(x);partial.actors[peer].mana=1;
   assert.ok(dependency(partial).some(p=>p.reason==='resource'));
   const funded=structuredClone(x);funded.actors[peer].mana=pending[0].runic.amount;
   assert.equal(dependency(funded).length,0);
   const request={requestId:'peer-dependency-paid-circulation',campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:peer,intent:'cultivate-arcane',targetId:'peer-dependency-circulation'};
   const recovered=resolve(x,request,'controlled-peer-circulation');
   assert.equal(recovered.result.status,'committed',JSON.stringify(recovered.result));assert.equal(recovered.result.success,true);
   assert.ok(recovered.state.actors[peer].mana>0);assert.deepEqual(recovered.state.runic[peer],x.runic[peer]);assert.deepEqual(recovered.state.runicArtifacts[peerRune],x.runicArtifacts[peerRune]);
   assert.deepEqual(recovered.state.divinities,x.divinities);assert.deepEqual(resolve(recovered.state,request,'controlled-peer-circulation').result,recovered.result);validate(recovered.state);
  }
  // A final small transfer must not cost the entire full-core work
  // interval. Execute it on a disposable copy through the normal owner.
  {
   const low=structuredClone(state);low.actors[peer].mana=1;
   const small=portableChargeCandidates(low,peer).filter(x=>x.runic.subject===peerRune);
   assert.equal(small.length,1);assert.equal(small[0].runic.amount,1);assert.equal(small[0].runic.seconds,1);
   delete low.actors[peer].agency;low.actors[peer].controller='controlled-runic-peer';
   const targetId='faith-peer-small-recharge';low.targets[targetId]={...small[0],runic:{...small[0].runic,dc:1}};validate(low);
   const q={requestId:'faith-peer-small-recharge',campaignId:low.campaignId,expectedRevision:low.revision,rulesVersion:low.rulesVersion,actorId:peer,intent:'cultivate-runic',targetId};
   const paid=resolve(low,q,'controlled-runic-peer');assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.result.success,true);
   assert.equal(paid.state.time-low.time,1);assert.equal(paid.state.actors[peer].mana,0);assert.equal(paid.state.runicArtifacts[peerRune].charge,1);
   assert.deepEqual(resolve(paid.state,q,'controlled-runic-peer').result,paid.result);validate(paid.state);
  }
  // A defensive pattern is a different authored circuit, not a free
  // improvement to the warming circuit used in the original encounter.
  {
   const ward='faith-peer-ward',wardDesign='faith-peer-ward-design';
   const spec={...state.runicPatterns[design],name:'Reinforced peer interception',glyphs:['thermal-warm','thermal-cool','light-illuminate','reinforcement-3','stability-3']};
   const extra=resolve(state,{requestId:'register-peer-ward',campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs:{entities:{[ward]:{kind:'object',name:'Dedicated peer ward',summary:'A distinct historical defensive circuit.',links:[{kind:'actor',id:peer}]}},runicPatterns:{[wardDesign]:spec},runicSites:{[ward]:{location,pattern:wardDesign}}}},'gm');
   assert.equal(extra.result.status,'committed',JSON.stringify(extra.result));const x=extra.state;
   Object.assign(x.runic[peer],historicalRunic(x,peer,{order:9,learnedPatterns:[design,wardDesign],inscriptions:{[ward]:{charge:0}}},{registered:{runicSites:[ward],entities:[ward]}},peerFact));
   delete x.actors[peer].agency;x.actors[peer].controller='controlled-runic-ward';
   const recharge='faith-peer-ward-charge',guard='faith-peer-ward-guard';
   x.targets[recharge]=native('runic',rl,'charge-core',{subject:ward,amount:40});
   x.targets[guard]={...more.targets[peer+'-peer-guard'],runicUse:{site:ward,application:'warm'}};
   validate(x);
   const q={requestId:recharge,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:peer,intent:'cultivate-runic',targetId:recharge};
   const paid=resolve(x,q,'controlled-runic-ward');assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.result.success,true);
   const {prepareCounter,counterAbsorption}=await import('./combat-defense.mjs');
   const p=prepareRunicUse(paid.state,{actorId:peer},x.targets[guard]);assert.equal(p.reason,undefined);
   const attack={...x.targets[guard],combat:{kind:'strike',scaling:'native',damage:1,damageKind:'magical'}};
   const output=nativeOffense(paid.state,peer,attack,{runicUse:p});assert.equal(output.reason,undefined);
   const unallocated=nativeOffense(paid.state,peer,attack,{runicUse:p,runicGuard:true});assert.equal(unallocated.reason,undefined);
   assert.ok(output.bonus<unallocated.bonus);
   const counter=prepareCounter(paid.state,peer,x.targets[guard],{runicUse:p});assert.equal(counter.reason,undefined);assert.ok(counter.capacity>unallocated.bonus);
   assert.ok(counterAbsorption(counter,unallocated.bonus,'magical')>counterAbsorption({...counter,capacity:unallocated.bonus},unallocated.bonus,'magical'));
   const stored={...counter,reservoir:true,capacity:100};
   assert.equal(counterAbsorption(stored,60,'magical'),60);
   assert.equal(counterAbsorption(stored,180,'magical'),100);
   assert.equal(counterAbsorption(stored,180,'spiritual'),0);
   const debit=registeredCombatPrice(paid.state,peer,guard,'runic-charge',p.charge,'controlled-runic-ward');
   const result=resolve(paid.state,{...q,requestId:guard,expectedRevision:paid.state.revision,intent:'attempt',targetId:guard},'controlled-runic-ward');
   assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);
   assert.equal(result.state.runicArtifacts[ward].charge,paid.state.runicArtifacts[ward].charge-debit);
   assert.equal(result.state.runicArtifacts[ward].integrity,paid.state.runicArtifacts[ward].integrity-p.wear);
   assert.deepEqual(result.state.runicArtifacts[peerRune],paid.state.runicArtifacts[peerRune]);assert.deepEqual(result.state.divinities,state.divinities);validate(result.state);
   ctx.diagnostic(JSON.stringify({encounter:'Dedicated paid Runic interception',capacity:counter.capacity,offensiveOutput:output.bonus,unallocatedOutput:unallocated.bonus,absorbed:counterAbsorption(counter,unallocated.bonus,'magical'),charge:debit,wear:p.wear}));
   // The same paid defensive discharge survives multiple actual
   // matching contacts, within the lifetime earned by its stabilising design.
   // No repeated charge, wear, or new guard receipt is manufactured.
   {
    let z=structuredClone(result.state);
    delete z.actors[artisan].agency;z.actors[artisan].controller='controlled-ward-attacker';
    const charge='faith-ward-attacker-charge';z.targets[charge]=native('runic',rl,'charge-core',{subject:rune,amount:40});
    const action=(id,intent,requestId)=>{const req={requestId,campaignId:z.campaignId,expectedRevision:z.revision,rulesVersion:z.rulesVersion,actorId:artisan,intent,targetId:id},out=resolve(z,req,'controlled-ward-attacker');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,req,'controlled-ward-attacker').result,out.result);validate(out.state);z=out.state;return out.result;};
    const original=z.actors[peer].combatGuard;assert.equal(original.reserve,counter.capacity);assert.equal(original.until-z.time,60);
    const source=structuredClone(z.runicArtifacts[ward]);
    action(charge,'cultivate-runic','ward-attacker-charge');
    const contacts=[];
    for(let i=0;i<2;i++){
     const remaining=z.actors[peer].combatGuard.reserve,hit=action(artisan+'-peer-strike','attempt','ward-contact-'+i),absorbed=hit.combat.counter?.absorbed??0;
     assert.ok(absorbed>0);assert.equal(hit.combat.damage,0);assert.equal(z.actors[peer].combatGuard.reserve,remaining-absorbed);
     assert.equal(z.actors[peer].combatGuard.receipt,original.receipt);assert.deepEqual(z.runicArtifacts[ward],source);
     contacts.push({absorbed,remaining:z.actors[peer].combatGuard.reserve,damage:hit.combat.damage});
    }
    // A real twenty-second recharge takes this encounter beyond the old
    // thirty-second window; the original finite ward must still protect.
    z.targets[charge].runic.seconds=20;
    action(charge,'cultivate-runic','ward-attacker-renewal');
    assert.ok(z.time-result.state.time>30);assert.ok(z.time<original.until);
    const remaining=z.actors[peer].combatGuard.reserve,hit=action(artisan+'-peer-strike','attempt','ward-contact-after-renewal');
    const absorbed=hit.combat.counter?.absorbed??0;assert.ok(absorbed>0);assert.equal(hit.combat.damage,0);
    assert.equal(z.actors[peer].combatGuard.reserve,remaining-absorbed);assert.equal(z.actors[peer].combatGuard.receipt,original.receipt);assert.deepEqual(z.runicArtifacts[ward],source);
    contacts.push({absorbed,remaining:z.actors[peer].combatGuard.reserve,damage:hit.combat.damage});
    assert.deepEqual(z.divinities,result.state.divinities);
    ctx.diagnostic(JSON.stringify({encounter:'One paid Runic ward, multiple actual contacts',capacity:counter.capacity,contacts,elapsed:z.time-result.state.time}));
   }
   // Prepare the second owned ward separately on a disposable history.
   // Both peers fund their own apparatus and choose subsequent actions.
   const otherWard='faith-artisan-ward';
   const second=resolve(paid.state,{requestId:'register-artisan-ward',campaignId:paid.state.campaignId,expectedRevision:paid.state.revision,rulesVersion:paid.state.rulesVersion,intent:'gm-register',inputs:{entities:{[otherWard]:{kind:'object',name:'Artisan interception circuit',summary:'A distinct established defensive inscription.',links:[{kind:'actor',id:artisan}]}},runicSites:{[otherWard]:{location,pattern:wardDesign}}}},'gm');
   assert.equal(second.result.status,'committed',JSON.stringify(second.result));defensiveState=second.state;
   Object.assign(defensiveState.runic[artisan],historicalRunic(defensiveState,artisan,{order:9,learnedPatterns:[design,wardDesign],inscriptions:{[otherWard]:{charge:0}}},{registered:{runicSites:[otherWard],entities:[otherWard]}},rf));
   defensiveState.actors[peer].agency=agency();defensiveState.actors[peer].controller='world';
   defensiveState.targets['faith-artisan-ward-charge']=native('runic',rl,'charge-core',{subject:otherWard,amount:40});
   defensiveState.targets['faith-artisan-ward-guard']={...more.targets[artisan+'-peer-guard'],runicUse:{site:otherWard,application:'warm'}};
   validate(defensiveState);
  }
  const act=(id,targetId,intent)=>{
   state.actors[id].agency.goals=[{id:targetId,targetId,intent,motive:'survival',priority:100,repeat:false,done:false}];
   const q={requestId:'runic-peer-opening-'+entries.length,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,targetId);assert.equal(out.result.success,true,JSON.stringify(out.result));state=out.state;validate(state);entries.push({actor:id,target:targetId,opening:true});
  };
  act(artisan,artisan+'-peer-charge','cultivate-runic');act(peer,peer+'-peer-charge','cultivate-runic');
  checkCombatPrice(state,peer,peer+'-peer-strike','runic-charge',s=>s.runicArtifacts[peerRune],'charge');
  act(artisan,artisan+'-peer-strike','attempt');
  for(const id of [artisan,peer])state.actors[id].agency.goals=state.actors[id].agency.goals.filter(g=>!g.done);
  const start=state.time;
  for(let i=0;i<64;i++){
   const id=i%2?artisan:peer,other=id===artisan?peer:artisan;
   if(!state.actors[id].living.health.hp||!state.actors[other].living.health.hp)break;
   if(!combatAwareness(state,id).threats.has(other))continue;
   const q={requestId:'runic-peer-autonomous-'+i,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
   if(out.result.status!=='committed'){entries.push({actor:id,rejected:out.result.reason});continue;}
   const old=state,site=id===artisan?rune:peerRune;state=out.state;validate(state);
   assert.deepEqual(resolve(state,q,'world').result,out.result);
   assert.deepEqual(state.divinities,initial.divinities);
   for(const k of [artisan,peer])assert.equal(state.runic[k].order,initial.runic[k].order);
   entries.push({actor:id,target:out.result.npcAction?.targetId,kind:out.result.combat?.kind??'native',seconds:state.time-old.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,charge:state.runicArtifacts[site].charge-old.runicArtifacts[site].charge,wear:old.runicArtifacts[site].integrity-state.runicArtifacts[site].integrity,mana:state.actors[id].mana-old.actors[id].mana});
  }
  assert.ok(entries.some(x=>x.wear>0||x.charge>0),JSON.stringify(entries));
  ctx.diagnostic(JSON.stringify({encounter:'Independent personal Runic peer combat',elapsed:state.time-start,entries,hp:[state.actors[artisan].living.health.hp,state.actors[peer].living.health.hp],cores:[state.runicArtifacts[rune],state.runicArtifacts[peerRune]]}));
  // GM-selected formation duel: each artisan actually charges the
  // separate apparatus, intercepts, discharges and renews. Do not wait
  // for an autonomous score to decide whether an available ward is used.
  {
   let duel=structuredClone(defensiveState);const history=[],start=duel.time;
   const act=(id,targetId,intent='attempt')=>{const old=duel,out=gmSceneAction(duel,id,'gm-runic-contest-'+history.length,intent,targetId);duel=out.state;history.push({actor:id,target:targetId,seconds:duel.time-old.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,charge:out.result.runeUse?.chargeDelta,wear:out.result.runeUse?.integrityDelta});return out.result;};
   act(artisan,'faith-artisan-ward-charge','cultivate-runic');
   act(artisan,artisan+'-peer-charge','cultivate-runic');
   act(peer,peer+'-peer-charge','cultivate-runic');
   act(artisan,'faith-artisan-ward-guard');act(peer,'faith-peer-ward-guard');
   act(artisan,artisan+'-peer-strike');if(duel.actors[peer].living.health.hp)act(peer,peer+'-peer-strike');
   if(duel.actors[artisan].living.health.hp&&duel.actors[peer].living.health.hp){
    act(artisan,artisan+'-peer-charge','cultivate-runic');
    act(peer,peer+'-peer-charge','cultivate-runic');
    act(artisan,artisan+'-peer-strike');if(duel.actors[peer].living.health.hp)act(peer,peer+'-peer-strike');
   }
   // The two artisans switch to renewing their dedicated wards once the
   // original reservoir can no longer cover another known full discharge.
   // Each renewal is a real separately paid action on the existing core.
   if(duel.actors[artisan].living.health.hp&&duel.actors[peer].living.health.hp){
    for(const [id,ward] of [[artisan,'faith-artisan-ward'],[peer,'faith-peer-ward']]){
     const current=duel.actors[id].combatGuard;
     const target=duel.targets[ward+'-charge'];
     const plan=prepareNetworkCharge(duel,{actorId:id},target);
     if(!plan.reason&&duel.actors[id].mana>=plan.action.cost)act(id,ward+'-charge','cultivate-runic');
     const fresh=inspectCombatComposition(duel,id,'gm',{runicCast:{site:ward,application:'warm',against:'magical',investment:1,replace:true}});
     if(fresh.ready){const old=duel,out=gmSceneAction(duel,id,'gm-runic-renewed-'+history.length,fresh.intent,fresh.targetId,fresh.inputs);duel=out.state;assert.equal(out.result.success,true);assert.equal(out.result.combat.established,true);assert.equal(duel.actors[id].combatGuard.reserve,out.result.combat.counter.capacity);assert.notEqual(duel.actors[id].combatGuard.receipt,current?.receipt);history.push({actor:id,target:fresh.targetId,seconds:duel.time-old.time,damage:0,absorbed:0,renewal:true,capacity:out.result.combat.counter.capacity,charge:out.result.runeUse?.chargeDelta,wear:out.result.runeUse?.integrityDelta});}
     else if(!current||current.until<=duel.time){const p=prepareRunicUse(duel,{actorId:id},duel.targets[ward+'-guard']);if(!p.reason)act(id,ward+'-guard');}
    }
    for(const [id,other] of [[artisan,peer],[peer,artisan]]){
     if(!duel.actors[id].living.health.hp||!duel.actors[other].living.health.hp)break;
     const charge=id+'-peer-charge',plan=prepareNetworkCharge(duel,{actorId:id},duel.targets[charge]);
     if(!plan.reason&&duel.actors[id].mana>=plan.action.cost)act(id,charge,'cultivate-runic');
     const attack=duel.targets[id+'-peer-strike'],p=prepareRunicUse(duel,{actorId:id},attack);if(!p.reason)act(id,id+'-peer-strike');
    }
   }
   // Continue under actual resource pressure rather than resetting either
   // core. One architect presses an opening while the other can choose
   // a paid ward or a counterattack. Each round reverses initiative.
   const living=()=>[artisan,peer].every(id=>duel.actors[id].living.health.hp>0);
   const chargeCore=(id,targetId)=>{
    const p=prepareNetworkCharge(duel,{actorId:id},duel.targets[targetId]);
    if(p.reason||duel.actors[id].mana<p.action.cost)return false;
    act(id,targetId,'cultivate-runic');return true;
   };
   const contactReady=(id,targetId)=>{
    const t=duel.targets[targetId],p=prepareRunicUse(duel,{actorId:id},t);
    return !p.reason&&!prepareCombat(duel,{actorId:id,intent:'attempt',targetId},t,t.context.seconds,{runicUse:p}).reason;
   };
   for(let wave=0;wave<8&&living();wave++){
    const oldTime=duel.time,lead=wave%2?peer:artisan,other=lead===artisan?peer:artisan;
    const ward=other===artisan?'faith-artisan-ward':'faith-peer-ward',guard=duel.actors[other].combatGuard;
    if(!guard||guard.until<=duel.time||!guard.reserve){
     chargeCore(other,ward+'-charge');
     if(contactReady(other,ward+'-guard'))act(other,ward+'-guard');
    }
    for(const id of [lead,lead,other]){
     if(!living())break;
     const strikeId=id+'-peer-strike',p=prepareRunicUse(duel,{actorId:id},duel.targets[strikeId]);
     if(p.reason==='runic-charge')chargeCore(id,id+'-peer-charge');
     if(contactReady(id,strikeId))act(id,strikeId);
    }
    if(duel.time===oldTime)break;
   }
   assert.ok(history.some(x=>x.absorbed>0));assert.deepEqual(duel.divinities,defensiveState.divinities);
   ctx.diagnostic(JSON.stringify({encounter:'GM-directed independent Runic ward and offensive circuits',elapsed:duel.time-start,history,hp:[duel.actors[artisan].living.health.hp,duel.actors[peer].living.health.hp]}));
  }
  // Keep the original encounter as the unreinforced comparator.
  state=defensiveState;entries.length=0;
  act(artisan,'faith-artisan-ward-charge','cultivate-runic');
  act(artisan,artisan+'-peer-charge','cultivate-runic');act(peer,peer+'-peer-charge','cultivate-runic');act(artisan,artisan+'-peer-strike','attempt');
  for(const id of [artisan,peer])state.actors[id].agency.goals=state.actors[id].agency.goals.filter(g=>!g.done);
  const wardStart=state.time,sites=[rune,peerRune,'faith-artisan-ward','faith-peer-ward'];
  for(let i=0;i<64;i++){
   const id=i%2?artisan:peer,other=id===artisan?peer:artisan;
   if(!state.actors[id].living.health.hp||!state.actors[other].living.health.hp)break;
   if(!combatAwareness(state,id).threats.has(other))continue;
   const q={requestId:'runic-defensive-peer-'+i,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
   if(out.result.status!=='committed'){entries.push({actor:id,rejected:out.result.reason});continue;}
   const old=state;state=out.state;validate(state);assert.deepEqual(resolve(state,q,'world').result,out.result);
   assert.deepEqual(state.divinities,initial.divinities);
   for(const k of [artisan,peer])assert.equal(state.runic[k].order,initial.runic[k].order);
   entries.push({actor:id,target:out.result.npcAction?.targetId,kind:out.result.combat?.kind??'native',seconds:state.time-old.time,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,mana:state.actors[id].mana-old.actors[id].mana,cores:sites.flatMap(site=>{const a=old.runicArtifacts[site],b=state.runicArtifacts[site];return a.charge!==b.charge||a.integrity!==b.integrity?[{site,charge:b.charge-a.charge,wear:a.integrity-b.integrity}]:[];})});
  }
  assert.ok(entries.some(e=>!e.opening&&e.cores?.length),JSON.stringify(entries));
  ctx.diagnostic(JSON.stringify({encounter:'Independent personal Runic peer combat with dedicated wards',elapsed:state.time-wardStart,entries,hp:[state.actors[artisan].living.health.hp,state.actors[peer].living.health.hp],cores:sites.map(site=>({site,...state.runicArtifacts[site]}))}));
 });
 // On a separate disposable branch, use the ordinary historical
 // owners for a previously recognised satellite and a spent opposition
 // proof. No present divine grant, source refill or recognition is
 // created by the actual withdrawal and subsequent alignment exercise.
 {
  const satellite='faith-calibration-satellite',rival='faith-calibration-rival',rivalDomain='faith-rival-domain',satCustodian='faith-satellite-custodian',rivalCustodian='faith-rival-custodian';
  const elsewhere=location==='valedorn-academy'?'elaris-academy':'valedorn-academy';
  const satFact='fact-'+satellite,rivalFact='fact-'+rivalDomain;
  const keys=['faith-past-authority','faith-rival-authority','faith-past-opposition'];
  const more={entities:{},facts:{},actors:{[satCustodian]:{...actor('Satellite custodian',[satFact]),location:elsewhere},[rivalCustodian]:actor('Rival custodian',[rivalFact]),[rival]:actor('Former divine rival',[rivalFact],true)},divinities:{[rival]:{origin:'traditional'}},divineFirmamentEnroll:{[rival]:enroll(dl,'godhood')},divineDomains:{[satellite]:{law:dl,location:elsewhere,fact:satFact,custodian:satCustodian,concept:'hearth'},[rivalDomain]:{law:dl,location,fact:rivalFact,custodian:rivalCustodian,concept:'hearth'}},targets:{}};
  for(const [id,f] of [[satellite,satFact],[rivalDomain,rivalFact]]){
   more.entities[id]={kind:'object',name:id,summary:'Historical recognition',links:[]};
   more.facts[f]={entityId:id,text:'Recorded historical recognition',kind:'fact',discovery:'narrative'};
  }
   const contestEntity='faith-divine-peer-contest',contestFact='fact-'+contestEntity;
   more.entities[contestEntity]={kind:'object',name:'Disputed local divine authority',summary:'The two independently recognised deities know each other at the local domain.',links:[{kind:'actor',id:god},{kind:'actor',id:rival}]};
   more.facts[contestFact]={entityId:contestEntity,text:'The two present deities are known opponents.',kind:'fact',discovery:'narrative'};
  more.targets[keys[0]]={location,progress:0,context:context(god,5,[df]),godhoodUse:{law:dl,domain,mode:'authority'}};
  more.targets[keys[1]]={location,progress:0,context:context(rival,5,[rivalFact]),godhoodUse:{law:dl,domain:rivalDomain,mode:'authority'}};
  more.targets[keys[2]]=native('godhood',dl,'oppose-manifestation',{subject:domain,rival});
  const r=resolve(s,{requestId:'register-historical-network-fixture',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:more},'gm');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));
  let x=r.state;const initial=structuredClone(x),w={registered:{actors:[...history.registered.actors,satCustodian,rivalCustodian,rival],divineDomains:[domain,satellite,rivalDomain],targets:keys}};
  x.actors[god].knowledge.push(satFact);
  Object.assign(x.divineFirmaments[rival],historicalGodhood(x,rival,{rank:7,domain:rivalDomain,authorityMission:keys[1],deu:0},w));
  Object.assign(x.divineFirmaments[god],historicalGodhood(x,god,{rank:10,domain,satellite,authorityMission:keys[0],oppositionMission:keys[2],network:1000000,deu:0},w));
  for(const id of [god,rival]){growEmbodiedHealth(initial,x,id);growEndurance(initial,x,id);}
  x.actors[god].location=elsewhere;delete x.actors[god].combatCoordinates;
  x.actors[god].agency.goals=[];validate(x);
  const before=x.divineFirmaments[god],total=m=>m.deu+m.network.balance+m.reservoir.balance;
  const turn=(state,requestId)=>{
   const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:god,intent:'npc-turn',targetId:god},out=resolve(state,q,'world');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,q,'world').result,out.result);return out;
  };
  const first=turn(x,'withdraw-earned-network');
  assert.equal(first.result.godhood.kind,'withdraw-network',JSON.stringify(first.result));
  assert.equal(first.state.divineFirmaments[god].deu,1000000);assert.equal(first.state.divineFirmaments[god].network.balance,0);
  assert.equal(total(first.state.divineFirmaments[god]),total(before));assert.equal(first.state.time-x.time,5);
  const second=turn(first.state,'study-earned-network'),m=second.state.divineFirmaments[god];
  assert.equal(second.result.godhood.kind,'refine-firmament');assert.ok(m.alignment[10]>0);assert.ok(m.deu<1000000);
  assert.deepEqual(m.proofs,before.proofs);assert.deepEqual(m.open,before.open);assert.deepEqual(m.jurisdiction,before.jurisdiction);
  assert.deepEqual(second.state.divinities,x.divinities);assert.deepEqual(second.state.divineDomains,x.divineDomains);
  assert.deepEqual(second.state.divineEssenceSources,x.divineEssenceSources);
  const withdraw=first.state.targets[first.result.npcAction.targetId],outside=structuredClone(x);outside.actors[god].location=location;
  assert.ok(prepareGodhood(outside,{actorId:god},withdraw).reason);
  // A separate low-reserve branch can still undertake one unit of
  // personal alignment without an invented source or unpaid progress.
  const modest=structuredClone(x);modest.divineFirmaments[god].network.balance=0;modest.divineFirmaments[god].deu=30000;
  const one=turn(modest,'one-funded-alignment');
  assert.equal(one.result.godhood.kind,'refine-firmament');assert.equal(one.state.divineFirmaments[god].deu,0);
  assert.equal(one.state.time-modest.time,30);assert.ok(one.state.divineFirmaments[god].alignment[10]>0);
  assert.deepEqual(one.state.divineFirmaments[god].proofs,before.proofs);
  assert.deepEqual(one.state.divineEssenceSources,modest.divineEssenceSources);
  ctx.diagnostic(JSON.stringify({discipline:'Godhood',rank:10,withdrawal:1000000,alignment:m.alignment[10],deuSpent:1000000-m.deu,elapsed:second.state.time-x.time,oneEffortAlignment:one.state.divineFirmaments[god].alignment[10]}));
   // Matched Greater Gods: distinct recognised local domains, independent
   // reservoirs and finite manifestations. Begin from the registered
   // historical fixture, not the result of the network study above.
   {
    let duel=structuredClone(initial);
    const ids=[god,rival],domains={[god]:domain,[rival]:rivalDomain},actions=[];
    for(const [i,id] of ids.entries()){
     duel.actors[id].knowledge.push(contestFact);
     Object.assign(duel.divineFirmaments[id],historicalGodhood(duel,id,{rank:7,domain:domains[id],authorityMission:keys[i],deu:0},w));
     duel.divineFirmaments[id].deu=godhoodView(duel,id).godhood.essence.capacity;
     growEmbodiedHealth(initial,duel,id);growEndurance(initial,duel,id);
     duel.actors[id].combatCoordinates={location,x:i,y:0};
     duel.actors[id].living.health.stamina=duel.actors[id].living.health.maxStamina;
     for(const [suffix,kind,extra] of [['-manifest','manifest-authority',{}],['-deposit','deposit-domain',{amount:100000}],['-withdraw','withdraw-domain',{amount:100000}],['-dismiss','dismiss-authority',{}]]){
      duel.targets[id+suffix]=native('godhood',dl,kind,{subject:domains[id],...extra});
     }
    }
    validate(duel);
    const start=duel.time,baseline=structuredClone(duel),alive=()=>ids.every(id=>duel.actors[id].living.health.hp>0);
    const act=(id,intent,targetId,inputs)=>{
     const old=duel,out=gmSceneAction(duel,id,'gm-divine-peer-'+actions.length,intent,targetId,inputs);duel=out.state;
     const a=old.divineFirmaments[id],b=duel.divineFirmaments[id],r=out.result;
     actions.push({actor:id,target:targetId,kind:r.combat?.kind??duel.targets[targetId]?.godhood?.kind,success:r.success,seconds:duel.time-old.time,deu:b.deu-a.deu,reservoir:b.reservoir.balance-a.reservoir.balance,uses:b.manifestation.remaining,damage:r.combat?.damage??0,absorbed:r.combat?.counter?.absorbed??0});
     assert.deepEqual(duel.divineFirmaments[id===god?rival:god].proofs,baseline.divineFirmaments[id===god?rival:god].proofs);
     return r;
    };
    const rite=(id,suffix)=>{
     const target=id+suffix,p=prepareGodhood(duel,{actorId:id,targetId:target},duel.targets[target]);
     return !p.reason&&duel.actors[id].mana>=p.action.cost&&act(id,'cultivate-godhood',target).success===true;
    };
    const release=(id,other,guard)=>{
     const choice={domain:domains[id],mode:'manifestation',investment:1,...(guard?{against:'magical'}:{opponent:other,tempo:'quick',damageKind:'magical'})};
     const p=inspectCombatComposition(duel,id,'gm',{divineCast:choice});
     if(!p.ready)return false;
     const r=act(id,p.intent,p.targetId,p.inputs);assert.equal(r.combat.controlledOutput,undefined);return true;
    };
    for(const id of ids){assert.ok(rite(id,'-deposit'));assert.ok(rite(id,'-manifest'));}
    // Renew only when depleted or expired. Each counter uses the same
    // finite presence as the attack, not a parallel free manifestation.
    for(let wave=0;wave<12&&alive();wave++){
     const before=duel.time,lead=ids[wave%2],other=ids[1-wave%2];
     for(const id of ids){
      const v=duel.divineFirmaments[id].manifestation;
      if(!v.remaining||v.until<=duel.time)rite(id,'-manifest');
      if(wave===1)rite(id,'-withdraw');
     }
     release(other,lead,true);release(lead,other,false);
     if(alive()){release(lead,other,true);release(other,lead,false);}
     if(duel.time===before)break;
    }
    for(const id of ids){
     assert.ok(actions.some(x=>x.actor===id&&x.kind==='strike'&&x.deu<0),JSON.stringify(actions));
     assert.ok(actions.some(x=>x.actor===id&&x.kind==='guard'&&x.deu<0),JSON.stringify(actions));
    }
    assert.ok(actions.some(x=>x.kind==='withdraw-domain'&&x.deu>0&&x.reservoir===-x.deu),JSON.stringify(actions));
    assert.ok(actions.filter(x=>x.kind==='manifest-authority'&&x.success&&x.deu<0).length>2,JSON.stringify(actions));
    for(const id of ids)assert.deepEqual(duel.divineFirmaments[id].proofs,baseline.divineFirmaments[id].proofs);
    assert.deepEqual(duel.divinities,baseline.divinities);assert.deepEqual(duel.divineDomains,baseline.divineDomains);
    assert.deepEqual(duel.divineEssenceSources,baseline.divineEssenceSources);
    ctx.diagnostic(JSON.stringify({encounter:'GM Greater God peer manifestation and reservoir contest',elapsed:duel.time-start,history:actions,hp:ids.map(id=>duel.actors[id].living.health.hp)}));
   }
 }
 // Actual independent native treatments spend owned reserves, restore
 // exactly one recorded wound, and neither grant proof nor request assent.
 {
  const {applyCovenant}=await import('./covenant.mjs'),{applyMysticism}=await import('./mysticism.mjs'),{applyGodhood}=await import('./godhood.mjs');
  for(const [system,id,owner,kind,siteName,field,prepare,apply] of [
   ['covenant',cv,'covenant','restore-nexus','covenant-nexus','cru',prepareCovenant,applyCovenant],
   ['mysticism',sacred,'mysticism','restore-sacred-vessel','sacred-vessel','charge',prepareMysticism,applyMysticism],
   ['godhood',god,'divineFirmaments','restore-firmament','divine-firmament','deu',prepareGodhood,applyGodhood]
  ]){
   const x=structuredClone(s),m=x[owner][id],h=x.actors[id].living.health,q={actorId:id};
   h.injuries.push({id:'native-wound',site:siteName,description:'Disrupted native structure'},{id:'other-wound',site:'arm',description:'Ordinary injury'});
   const t=native(system,m.law,kind,{subject:'native-wound',seconds:60}),p=prepare(x,q,t);
   assert.equal(p.reason,undefined,system);assert.ok(p[field]>0,system);assert.equal(p.action.seconds,60);
   const gifted=structuredClone(x),giftId={covenant:'eternal-harmonic-heart',mysticism:'merciful-origin-bloodline',godhood:'unbroken-divine-origin'}[system],entry=gifted.inheritanceCatalog[giftId],dev=gifted.actors[id].living.development;
   dev.ancestry.lineages.push(entry.lineage);dev.constitutions.push({id:giftId,nativeLaw:entry.nativeLaw,origin:'inherited',lineage:entry.lineage,expression:'dormant'});
   const enhanced=prepare(gifted,q,t);assert.equal(enhanced.reason,undefined,system);assert.ok(enhanced[field]<p[field],system);assert.deepEqual(enhanced.action,p.action);
   const original=gifted[owner][id][field];gifted.actors[id].mana-=enhanced.action.cost;gifted.time+=enhanced.action.seconds;
   const repaired=apply(gifted,q,enhanced,true);assert.equal(repaired.restoredInjury,'native-wound');assert.equal(gifted[owner][id][field],original-enhanced[field]);assert.deepEqual(gifted[owner][id].proofs,m.proofs);validate(gifted);
   const old=m[field],proofs=[...m.proofs],before=structuredClone(x),failed=structuredClone(x);
   failed.actors[id].mana-=p.action.cost;failed.time+=p.action.seconds;apply(failed,q,p,false);
   assert.equal(failed[owner][id][field],old-p[field]);assert.equal(failed.actors[id].living.health.injuries.length,2);
   x.actors[id].mana-=p.action.cost;x.time+=p.action.seconds;const result=apply(x,q,p,true);
   assert.equal(result.restoredInjury,'native-wound');assert.equal(m[field],old-p[field]);assert.deepEqual(m.proofs,proofs);
   assert.equal(h.hp,before.actors[id].living.health.hp);assert.deepEqual(h.injuries.map(i=>i.id),['other-wound']);
   assert.deepEqual(x.mysticismRequests,before.mysticismRequests);assert.deepEqual(x.mysticismBlessings,before.mysticismBlessings);assert.deepEqual(x.covenantPacts,before.covenantPacts);
   assert.ok(prepare(x,q,t).reason);validate(x);validate(failed);
  }
 }
 // The congenital network conducts a real paid recharge faster, without
 // borrowing the donor's reserves or improving the core's stored capacity.
 {
  const x=structuredClone(s),id='infinite-resonance-network',record=x.inheritanceCatalog[id],dev=x.actors[artisan].living.development;
  dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});
  const q={actorId:artisan,targetId:'faith-runic-charge'},target=x.targets[q.targetId];
  const plain=prepareNetworkCharge(s,q,target),gifted=prepareNetworkCharge(x,q,target);
  assert.equal(plain.reason,undefined);assert.equal(gifted.reason,undefined);assert.equal(gifted.action.cost,plain.action.cost);
  assert.ok(gifted.action.seconds<plain.action.seconds);
  // Compare large compressed recharges against the very same core.
  // Resolve a genuine paid transaction on a separate controlled specimen.
  const z=structuredClone(x),core=z.runicLaws[rl].cores[z.runicPatterns[design].core],amount=3*core.throughput+1;
  const fast={...target,runic:{...target.runic,seconds:1,amount,dc:1}};
  const ordinary=prepareRunic(s,q,fast),enhanced=prepareRunic(z,q,fast);
  for(const p of [ordinary,enhanced]){assert.equal(p.reason,undefined);assert.equal(p.action.seconds,4);assert.equal(p.action.cost,amount);}
  z.targets['faith-large-recharge']=fast;
  delete z.actors[artisan].agency;z.actors[artisan].controller='test-runic';
  validate(z);
  const req={requestId:'faith-large-recharge',campaignId:z.campaignId,expectedRevision:z.revision,rulesVersion:z.rulesVersion,actorId:artisan,intent:'cultivate-runic',targetId:'faith-large-recharge'};
  const funded=resolve(z,req,'test-runic');
  assert.equal(funded.result.status,'committed',JSON.stringify(funded.result));assert.equal(funded.result.success,true);
  assert.equal(funded.state.time-z.time,4);assert.equal(z.actors[artisan].mana-funded.state.actors[artisan].mana,amount);
  assert.equal(funded.state.runicArtifacts[rune].charge-z.runicArtifacts[rune].charge,amount);
  assert.equal(funded.state.runicArtifacts[rune].integrity,z.runicArtifacts[rune].integrity);
  assert.deepEqual(resolve(funded.state,req,'test-runic').result,funded.result);validate(funded.state);
  const v=x.runicArtifacts[rune],beforeCharge=v.charge,integrity=v.integrity,mana=x.actors[artisan].mana,order=x.runic[artisan].order;
  x.actors[artisan].mana-=gifted.action.cost;x.time+=gifted.action.seconds;applyNetworkCharge(x,q,gifted,true);
  assert.equal(v.charge-beforeCharge,target.runic.amount);assert.equal(v.integrity,integrity);assert.equal(x.actors[artisan].mana,mana-gifted.action.cost);assert.equal(x.runic[artisan].order,order);validate(x);
 }
 // An independently attained Grade V practitioner earns the first
 // congenital heart evolution through the real native action. Compare
 // funded recovery at the same grade and field before/after the evolution,
 // on a separate branch of the disposable combat fixture.
 {
  const x=structuredClone(s),trait='eternal-harmonic-heart',record=x.inheritanceCatalog[trait],dev=x.actors[cv].living.development,law=x.covenant[cv].law;
  dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:trait,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});
  const defs={
   'heart-awaken':{location,progress:0,covenant:{law,kind:'awaken-covenant-trait',subject:trait,seconds:30,dc:1}},
   'heart-evolve':{location,progress:0,covenant:{law,kind:'evolve-covenant-trait',subject:trait,stage:1,seconds:30,dc:1}},
   'heart-resonate':{location,progress:0,covenant:{law,kind:'resonate',amount:2,seconds:30,dc:1}},
   'heart-regulate':{location,progress:0,covenant:{law,kind:'regulate',amount:2,seconds:30,dc:1}}
  };
  validate(x);
  const reg=resolve(x,{requestId:'register-heart-evolution',campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,intent:'gm-register',inputs:{targets:defs}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let state=reg.state;
  const action=(initial,targetId)=>{
   initial.actors[cv].agency.goals=[{id:targetId,targetId,intent:'cultivate-covenant',motive:'growth',priority:100,repeat:false,done:false}];
   const q={requestId:'paid-'+targetId,campaignId:initial.campaignId,expectedRevision:initial.revision,rulesVersion:initial.rulesVersion,actorId:cv,intent:'npc-turn',targetId:cv};
   const out=resolve(initial,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.npcAction.targetId,targetId);assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);return out.state;
  };
  state=action(state,'heart-awaken');
  const pre=structuredClone(state),proofs=[...state.covenant[cv].proofs],pacts=structuredClone(state.covenantPacts);
  const evolution=prepareCovenant(state,{actorId:cv},state.targets['heart-evolve']);assert.equal(evolution.reason,undefined);
  state=action(state,'heart-evolve');
  assert.equal(pre.covenant[cv].cru-state.covenant[cv].cru,evolution.cru);
  assert.deepEqual(state.covenant[cv].proofs,proofs);assert.deepEqual(state.covenantPacts,pacts);
  assert.deepEqual(state.covenant[cv].evolutions[trait],['harmony']);
  // Both comparisons have ample unfilled reserve and actual strain.
  for(const z of [pre,state]){z.covenant[cv].cru=0;z.covenant[cv].strain=Math.floor(z.covenantLaws[law].maxStrain/2);}
  const gain0=prepareCovenant(pre,{actorId:cv},pre.targets['heart-resonate']),gain1=prepareCovenant(state,{actorId:cv},state.targets['heart-resonate']);
  assert.equal(gain0.reason,undefined);assert.equal(gain1.reason,undefined);assert.ok(gain1.gain>gain0.gain);assert.equal(gain0.action.cost,gain1.action.cost);assert.equal(gain0.action.seconds,gain1.action.seconds);
  for(const [key,field,normal] of [['heart-resonate','gain',gain0],['heart-regulate','relief',prepareCovenant(pre,{actorId:cv},pre.targets['heart-regulate'])]]){
   const target=pre.targets[key],q={actorId:cv},fast=prepareCovenant(pre,q,{...target,covenant:{...target.covenant,seconds:1}});
   assert.equal(fast.reason,undefined);assert.equal(fast.action.seconds,4);assert.equal(fast[field],normal[field]);assert.equal(fast.action.cost,normal.action.cost);
  }
  const relief0=prepareCovenant(pre,{actorId:cv},pre.targets['heart-regulate']),relief1=prepareCovenant(state,{actorId:cv},state.targets['heart-regulate']);
  assert.equal(relief0.reason,undefined);assert.equal(relief1.reason,undefined);assert.ok(relief1.relief>=relief0.relief);assert.equal(relief0.action.cost,relief1.action.cost);
  const recovered=action(state,'heart-resonate');assert.equal(recovered.covenant[cv].cru,gain1.gain);assert.deepEqual(recovered.covenantPacts,pacts);assert.deepEqual(recovered.covenant[cv].proofs,proofs);
  ctx.diagnostic(JSON.stringify({discipline:'Covenant',inheritance:trait,grade:5,congenitalRecovery:gain0.gain,evolvedRecovery:gain1.gain,congenitalRelief:relief0.relief,evolvedRelief:relief1.relief}));
 }
 // The Sacred adept's own earned vessel evolution improves funded
 // preparation, without altering the patron or any current authorization.
 {
  const x=structuredClone(s),trait='heart-of-the-living-reliquary',record=x.inheritanceCatalog[trait],dev=x.actors[sacred].living.development;
  dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:trait,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});
  const defs={
   'reliquary-awaken':native('mysticism',ml,'awaken-mysticism-trait',{subject:trait}),
   'reliquary-evolve':native('mysticism',ml,'evolve-mysticism-trait',{subject:trait,stage:1}),
   'reliquary-prepare':native('mysticism',ml,'prepare-rite',{site,amount:2})
  };
  validate(x);
  const reg=resolve(x,{requestId:'register-reliquary-evolution',campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,intent:'gm-register',inputs:{targets:defs}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let state=reg.state;
  const action=(initial,targetId)=>{
   initial.actors[sacred].agency.goals=[{id:targetId,targetId,intent:'cultivate-mysticism',motive:'growth',priority:100,repeat:false,done:false}];
   const q={requestId:'paid-'+targetId,campaignId:initial.campaignId,expectedRevision:initial.revision,rulesVersion:initial.rulesVersion,actorId:sacred,intent:'npc-turn',targetId:sacred};
   const out=resolve(initial,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.npcAction.targetId,targetId);assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);return out.state;
  };
  state=action(state,'reliquary-awaken');
  const pre=structuredClone(state),proofs=[...state.mysticism[sacred].proofs],requests=structuredClone(state.mysticismRequests),blessings=structuredClone(state.mysticismBlessings);
  const evolution=prepareMysticism(state,{actorId:sacred},state.targets['reliquary-evolve']);assert.equal(evolution.reason,undefined);
  state=action(state,'reliquary-evolve');
  assert.equal(pre.mysticism[sacred].charge-state.mysticism[sacred].charge,evolution.charge);
  assert.equal(state.mysticism[sacred].evolutions[trait],1);assert.deepEqual(state.mysticism[sacred].proofs,proofs);
  for(const z of [pre,state])z.mysticism[sacred].charge=0;
  const q={actorId:sacred},old=prepareMysticism(pre,q,pre.targets['reliquary-prepare']),next=prepareMysticism(state,q,state.targets['reliquary-prepare']);
  assert.equal(old.reason,undefined);assert.equal(next.reason,undefined);assert.ok(next.gain>=old.gain*1.5);
  assert.equal(next.action.cost,old.action.cost);assert.equal(next.action.seconds,old.action.seconds);
  const target=state.targets['reliquary-prepare'],fast=prepareMysticism(state,q,{...target,mysticism:{...target.mysticism,seconds:1}});
  assert.equal(fast.reason,undefined);assert.equal(fast.action.seconds,4);assert.equal(fast.gain,next.gain);assert.equal(fast.action.cost,next.action.cost);
  const restored=action(state,'reliquary-prepare');
  assert.equal(restored.mysticism[sacred].charge,next.gain);assert.deepEqual(restored.mysticism[sacred].proofs,proofs);
  assert.deepEqual(restored.mysticismRequests,requests);assert.deepEqual(restored.mysticismBlessings,blessings);assert.deepEqual(restored.divinities,state.divinities);
  ctx.diagnostic(JSON.stringify({discipline:'Mysticism',inheritance:trait,consecration:6,congenitalRecovery:old.gain,evolvedRecovery:next.gain,mana:next.action.cost,seconds:next.action.seconds}));
 }
 const receipts=[];
 const turn=(state,id,requestId,goal)=>{
  // The preparatory actions are explicit independent NPC objectives.
  // Subsequent tactical response is selected without prescribing an action.
  if(goal)state.actors[id].agency.goals=[{id:goal.targetId,...goal,motive:'survival',priority:100,repeat:false,done:false}];
  const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},o=resolve(state,q,'world');
  assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(resolve(o.state,q,'world').result,o.result);
  if(goal){assert.equal(o.result.npcAction.targetId,goal.targetId);assert.equal(o.result.success,true,JSON.stringify(o.result));}
  receipts.push({actor:id,target:o.result.npcAction?.targetId,kind:o.result.combat?.kind,success:o.result.success,damage:o.result.combat?.damage,elapsed:o.state.time-state.time,hp:Object.fromEntries([cv,sacred,god,artisan].map(k=>[k,o.state.actors[k].living.health.hp])),...(o.result.runeUse?{runeUse:o.result.runeUse}:{}),...(o.result.combat?.interrupted?{interrupted:o.result.combat.interrupted}:{})});
  return o.state;
 };
 const execute=(id,targetId,intent)=>{s=turn(s,id,'faith-'+receipts.length,{targetId,intent});};
 for(const [id,key] of [[cv,'faith-offer'],[spirit,'faith-accept'],[cv,'faith-seal'],[spirit,'faith-contribute'],[cv,'faith-contribute']])execute(id,key,'cultivate-covenant');
 assert.equal(s.covenantPacts[pact].state.status,'fulfilled');
 const harmony=s.targets['faith-harmony'],prepared=prepareCovenant(s,{actorId:cv},harmony);assert.equal(prepared.reason,undefined);
 const {amount:harmonyCharge}=checkCombatPrice(s,cv,'faith-harmony','CRU',s=>s.covenant[cv],'cru');
 assert.ok(harmonyCharge>prepared.cru);
 const {fundingCeiling}=await import('./combat-endurance.mjs');
 const harmonyBudget={action:prepared.action,covenant:prepared};
 // A genuinely fulfilled local pact can be temporarily unfunded. A
 // prepared personal resonance action may restore funding, but cannot
 // restore consent or add another use.
 {
  const x=structuredClone(s);x.covenant[cv].cru=0;
  const q={actorId:cv},blocked=prepareCovenant(x,q,harmony);
  assert.equal(blocked.reason,'covenant-resonance');assert.deepEqual(blocked.fundingNeed,{resource:'CRU',amount:prepared.cru});
  const rite=native('covenant',cl,'resonate',{amount:4}),p=prepareCovenant(x,q,rite);
  assert.equal(p.reason,undefined);const d=recoveryDefinition(x,cv,rite),need={target:harmony,...blocked};
  const budget={action:p.action,covenant:p};assert.ok(p.gain>=blocked.fundingNeed.amount);
  assert.equal(recoveryFundingOpportunity(x,cv,d,budget,[],[need]),1);
  assert.equal(recoveryFundingOpportunity(x,cv,d,budget,[],[{...need,fundingNeed:{resource:'CRU',amount:p.gain+1}}]),0);
  x.covenantPacts[pact].state.channeled=true;
  assert.equal(prepareCovenant(x,q,harmony).fundingNeed,undefined);
 }
 const limit=fundingCeiling(s,cv,harmonyBudget);
 assert.equal(limit.uses,1);assert.ok(limit.limitedBy.some(x=>x.resource==='covenant-harmony-uses'&&x.site===pact));
 const expired=structuredClone(s);expired.time=expired.covenantPacts[pact].state.until+1;
 assert.equal(fundingCeiling(expired,cv,harmonyBudget).uses,0);
 const divine=s.targets['faith-divine-cast'],dp=prepareGodhood(s,{actorId:god},divine);assert.equal(dp.reason,undefined);
 const prior=structuredClone(s);execute(god,'faith-divine-cast','attempt');
 assert.equal(s.divineFirmaments[god].deu,prior.divineFirmaments[god].deu-dp.deu);
 assert.deepEqual(s.divinities,prior.divinities);
 const {reactiveCombatGoals}=await import('./npc-combat.mjs');
 assert.ok(reactiveCombatGoals(s,cv).some(g=>g.targetId==='faith-harmony'&&!g.repeat));
 const {availableTacticalApplication}=await import('./combat-routine.mjs');
 assert.equal(availableTacticalApplication(s,cv,harmony),true);
 const refused=structuredClone(s);refused.covenantPacts[pact].state.status='withdrawn';
 assert.equal(availableTacticalApplication(refused,cv,harmony),false);
 const metric=(id,target,plans)=>({force:embodiedCapability(s,id).force,hp:s.actors[id].living.health.maxHp,resistance:intrinsicDurability(s,id),output:nativeOffense(s,id,target,plans).potentialDamage});
 const metrics={covenant:{...metric(cv,harmony,{covenant:prepared}),cru:harmonyCharge},godhood:{...metric(god,divine,{godhood:dp}),deu:dp.deu}};
 // Compare the same paid local contact and attained body; no rank
 // equivalence is assumed. The finite harmony must be able to deliver
 // meaningful contact, without gaining additional uses or peer reserves.
 const legacyHarmony=structuredClone(s);legacyHarmony.covenantLaws[cl].studyRequirements.communication=28799;
 const beforeHarmony=nativeOffense(legacyHarmony,cv,harmony,{covenant:prepared});
 assert.ok(metrics.covenant.output>beforeHarmony.potentialDamage);
 assert.ok(metrics.covenant.output>metrics.godhood.resistance.spiritual);
 const stressed=structuredClone(s);stressed.covenant[cv].strain=Math.floor(stressed.covenantLaws[cl].maxStrain/2);
 assert.ok(nativeOffense(stressed,cv,harmony,{covenant:prepared}).potentialDamage<metrics.covenant.output);
 metrics.covenant.priorOutput=beforeHarmony.potentialDamage;
 // Record what the autonomous defender actually chose. Independently
 // approved harmony remains available even when it elects another action.
 s.actors[cv].agency.goals=[];s=turn(s,cv,'faith-autonomous-covenant');
 // Exercise a ready paid one-shot harmony in a separate contact branch
 // if the autonomous choice was different. No fake successful receipt.
 if(s.targets['faith-harmony'].context.uses===1){
  const c0=structuredClone(s);execute(cv,'faith-harmony','attempt');
  assert.equal(s.covenantPacts[pact].state.channeled,true);assert.ok(s.covenant[cv].cru<c0.covenant[cv].cru);
  assert.equal(c0.covenant[cv].cru-s.covenant[cv].cru,harmonyCharge);
 }
 assert.equal(s.targets['faith-harmony'].context.uses,0);
 assert.equal(availableTacticalApplication(s,cv,s.targets['faith-harmony']),false);
 assert.equal(fundingCeiling(s,cv,harmonyBudget).uses,0);
 assert.deepEqual(s.covenant[spirit],prior.covenant[spirit]);
 execute(sacred,'faith-petition','cultivate-mysticism');assert.equal(s.mysticismRequests[sacred].status,'pending');
 assert.equal(prepareMysticism(s,{actorId:sacred},s.targets['faith-manifest']).reason,'mysticism-capability');
 execute(patron,'faith-answer','cultivate-mysticism');assert.equal(s.mysticismRequests[sacred].status,'approved');
 {
  const depleted=structuredClone(s),manifest=depleted.targets['faith-manifest'];
  depleted.mysticism[sacred].charge=0;
  const rite=native('mysticism',ml,'prepare-rite',{site,amount:4}),threats=new Map([[god,{kind:'magical'}]]);
  const d=recoveryDefinition(depleted,sacred,rite),blocked=prepareMysticism(depleted,{actorId:sacred},manifest);
  assert.equal(blocked.reason,'mysticism-charge');
  assert.equal(observedProtectivePreparation(depleted,sacred,manifest,threats),'cultivate-mysticism');
  assert.ok(recoveryAddressesFailure(depleted,sacred,d,threats,{target:manifest,reason:blocked.reason}));
  const noConsent=structuredClone(depleted);noConsent.mysticismRequests[sacred].status='pending';
  assert.equal(observedProtectivePreparation(noConsent,sacred,manifest,threats),null);
  // A petition cannot justify repeated recovery for a manifestation that
  // the native owner will reject while one is already active.
  const active=structuredClone(depleted);
  active.mysticism[sacred].manifestation={site,until:active.time+20,remaining:1};
  assert.equal(prepareMysticism(active,{actorId:sacred},manifest).reason,'mysticism-capability');
  assert.equal(observedProtectivePreparation(active,sacred,manifest,threats),null);
  assert.equal(recoveryAddressesFailure(active,sacred,d,threats,{target:manifest,reason:blocked.reason}),false);
  assert.equal(observedProtectivePreparation(depleted,sacred,manifest,new Map([[god,{kind:'kinetic'}]])),null);
  const p=prepareMysticism(depleted,{actorId:sacred},rite);assert.equal(p.reason,undefined);assert.ok(p.gain>0);
  depleted.targets['faith-defensive-rite']=rite;
  delete depleted.actors[sacred].agency;depleted.actors[sacred].controller='test-sacred';
  validate(depleted);
  const q={requestId:'faith-defensive-rite',campaignId:depleted.campaignId,expectedRevision:depleted.revision,rulesVersion:depleted.rulesVersion,actorId:sacred,intent:'cultivate-mysticism',targetId:'faith-defensive-rite'};
  const out=resolve(depleted,q,'test-sacred');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.equal(out.state.mysticism[sacred].charge,p.gain);assert.equal(out.state.time-depleted.time,p.action.seconds);
  assert.equal(depleted.actors[sacred].mana-out.state.actors[sacred].mana,p.action.cost);
  assert.deepEqual(out.state.mysticismRequests,depleted.mysticismRequests);
  assert.deepEqual(out.state.divinities,depleted.divinities);
  assert.deepEqual(resolve(out.state,q,'test-sacred').result,out.result);validate(out.state);
 }
 execute(sacred,'faith-manifest','cultivate-mysticism');
 const cast=s.targets['faith-sacred-cast'],mp=prepareMysticism(s,{actorId:sacred},cast);
 assert.equal(mp.reason,undefined);
 const sacredCharge=registeredCombatPrice(s,sacred,'faith-sacred-cast','sacred-charge',mp.charge);
 metrics.mysticism={...metric(sacred,cast,{mysticism:mp}),charge:sacredCharge};
 // A living, already approved sacred expression has a finite charge
 // budget distinct from its remaining uses. Do not manufacture assent.
 {
  const x=structuredClone(s);x.mysticism[sacred].charge=0;
  const q={actorId:sacred},blocked=prepareMysticism(x,q,cast);
  assert.equal(blocked.reason,'mysticism-charge');assert.deepEqual(blocked.fundingNeed,{resource:'sacred-charge',amount:mp.charge});
  const rite=native('mysticism',ml,'prepare-rite',{site,amount:4}),p=prepareMysticism(x,q,rite);
  assert.equal(p.reason,undefined);const d=recoveryDefinition(x,sacred,rite),need={target:cast,...blocked};
  assert.ok(p.gain>=mp.charge);assert.equal(recoveryFundingOpportunity(x,sacred,d,{action:p.action,mysticism:p},[],[need]),1);
  x.mysticism[sacred].manifestation.remaining=0;
  assert.equal(prepareMysticism(x,q,cast).fundingNeed,undefined);
 }
 const old=structuredClone(s);execute(sacred,'faith-sacred-cast','attempt');
 assert.equal(s.mysticism[sacred].charge,old.mysticism[sacred].charge-sacredCharge);
 assert.equal(s.mysticism[sacred].manifestation.remaining,old.mysticism[sacred].manifestation.remaining-1);
 assert.deepEqual(s.divinities,old.divinities);
 // The Runic architect enters the same local encounter with a known
 // demonstrated design, initially empty. Actual charging and discharge
 // retain distinct material/energy owners rather than borrowing divine power.
 const mana=s.actors[artisan].mana;
 execute(artisan,'faith-runic-charge','cultivate-runic');
 assert.equal(s.actors[artisan].mana,mana-20);assert.equal(s.runicArtifacts[rune].charge,20);
 const runicTarget=s.targets['faith-runic-cast'],rp=prepareRunicUse(s,{actorId:artisan},runicTarget);
 assert.equal(rp.reason,undefined);
 const runeCharge=registeredCombatPrice(s,artisan,'faith-runic-cast','runic-charge',rp.charge);
 metrics.runic={...metric(artisan,runicTarget,{runicUse:rp}),charge:runeCharge,wear:rp.wear};
 const core=structuredClone(s.runicArtifacts[rune]);
 // Same paid inscription, a separate innate advantage cannot manufacture
 // additional charge, mastery or artifact damage merely by being inherited.
 const gifted=structuredClone(s),gift='heavens-inscription-hand',record=gifted.inheritanceCatalog[gift],dev=gifted.actors[artisan].living.development;
 dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:gift,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});validate(gifted);
 assert.deepEqual(gifted.runicArtifacts[rune],core);
 const gp=prepareRunicUse(gifted,{actorId:artisan},runicTarget);
 assert.equal(gp.reason,undefined);
 const precision=deliveryPrecision(s,artisan,runicTarget,'runic',{runicUse:rp}),giftPrecision=deliveryPrecision(gifted,artisan,runicTarget,'runic',{runicUse:gp});
 assert.ok(giftPrecision>precision);
 assert.equal(gp.charge,rp.charge);assert.equal(gp.wear,rp.wear);
 metrics.runic.precision=precision;
 const giftCharge=registeredCombatPrice(gifted,artisan,'faith-runic-cast','runic-charge',gp.charge);
 assert.equal(giftCharge,runeCharge);
 metrics.runic.gift={output:nativeOffense(gifted,artisan,runicTarget,{runicUse:gp}).potentialDamage,charge:giftCharge,wear:gp.wear,precision:giftPrecision};
 assert.equal(metrics.runic.gift.output,metrics.runic.output);
 // A real separately paid guard can intercept a divine application.
 // Compare its recorded contact, not a synthetic resistance bonus.
 const guardState=structuredClone(s),guardTarget=guardState.targets['faith-runic-guard'],guardPlan=prepareRunicUse(guardState,{actorId:artisan},guardTarget);
 assert.equal(guardPlan.reason,undefined);
 // The actual direct circuit planner distinguishes depleted charge from
 // physical wear. The recovery scorer must not spend mana on the wrong
 // resource or treat a repaired circuit as a replenished core.
 {
  const empty=structuredClone(guardState),broken=structuredClone(guardState),threats=new Map([[god,{kind:'magical'}]]);
  empty.runicArtifacts[rune].charge=0;
  broken.runicArtifacts[rune].integrity=0;
  const target=empty.targets['faith-runic-guard'],q={actorId:artisan};
  const recharge=empty.targets['faith-runic-charge'];
  const repair=native('runic',rl,'repair-artifact',{subject:rune});
  const a=recoveryDefinition(empty,artisan,recharge),b=recoveryDefinition(empty,artisan,repair);
  assert.equal(prepareRunicUse(empty,q,target).reason,'runic-charge');
  assert.equal(prepareRunicUse(broken,q,target).reason,'runic-integrity');
  const lack={target,...prepareRunicUse(empty,q,target)},wear={target,...prepareRunicUse(broken,q,target)};
  assert.equal(lack.fundingNeed.amount,guardPlan.charge);assert.equal(wear.fundingNeed.amount,guardPlan.wear);
  const funded=prepareNetworkCharge(empty,q,recharge);assert.equal(funded.reason,undefined);
  const recovery={action:funded.action,runic:funded};
  assert.equal(recoveryFundingOpportunity(empty,artisan,a,recovery,[],[lack]),1);
  assert.equal(recoveryFundingOpportunity(empty,artisan,a,recovery,[],[{...lack,fundingNeed:{...lack.fundingNeed,amount:21}}]),0);
  assert.equal(recoveryFundingOpportunity(empty,artisan,a,recovery,[],[wear]),0);
  assert.equal(recoveryFundingOpportunity(empty,artisan,{...a,site:'another-circuit'},recovery,[],[lack]),0);
  assert.ok(recoveryAddressesFailure(empty,artisan,a,threats,lack));
  assert.equal(recoveryAddressesFailure(empty,artisan,b,threats,lack),false);
  assert.ok(recoveryAddressesFailure(broken,artisan,b,threats,wear));
  assert.equal(recoveryAddressesFailure(broken,artisan,a,threats,wear),false);
 }
 const contact=(state,actorId,targetId,requestId)=>{
  state.actors[actorId].agency.goals=[{id:targetId,targetId,intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
  const q={requestId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};
  const out=resolve(state,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,targetId);validate(out.state);assert.deepEqual(resolve(out.state,q,'world').result,out.result);return out;
 };
 const guardCharge=registeredCombatPrice(guardState,artisan,'faith-runic-guard','runic-charge',guardPlan.charge);
 const guard=contact(guardState,artisan,'faith-runic-guard','faith-runic-defend');
 assert.equal(guard.result.success,true,JSON.stringify(guard.result));
 assert.equal(guard.state.runicArtifacts[rune].charge,core.charge-guardCharge);
 assert.equal(guard.state.runicArtifacts[rune].integrity,core.integrity-guardPlan.wear);
 const counter=guard.state.actors[artisan].combatGuard.counter;assert.equal(counter.system,'runic');assert.equal(counter.against,'magical');
 const incoming=contact(guard.state,god,'faith-divine-runic','faith-divine-vs-guard');
 assert.equal(incoming.result.combat.counter?.system,'runic');assert.equal(incoming.state.actors[artisan].combatGuard,undefined);
 assert.deepEqual(incoming.state.runicArtifacts[rune],guard.state.runicArtifacts[rune]);
 assert.equal(incoming.state.runic[artisan].order,9);
 ctx.diagnostic(JSON.stringify({encounter:'Paid Runic interception of Godhood',capacity:counter.capacity,hit:incoming.result.success,damage:incoming.result.combat.damage,absorbed:incoming.result.combat.counter.absorbed,roll:incoming.result.roll,total:incoming.result.total,dc:incoming.result.dc,charge:guardCharge,wear:guardPlan.wear}));
 // Controlled comparison: each principal spends only their existing
 // resources. This is not an instruction to the autonomous actors below.
 // Renewing the interception is a distinct committed action; no passive
 // charge, fabricated regeneration or renewed divine permission.
 {
  let state=structuredClone(incoming.state);
  for(const id of [god,artisan]){delete state.actors[id].agency;state.actors[id].controller='controlled-'+id;}
  validate(state);
  const start=state.time,initial=structuredClone(state),entries=[];
  const act=(id,targetId,intent='attempt')=>{
   const q={requestId:'faith-controlled-'+entries.length,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent,targetId},out=resolve(state,q,state.actors[id].controller);
   if(out.result.status!=='committed'){entries.push({id,targetId,rejected:out.result.reason});return false;}
   const before=state;state=out.state;validate(state);
   assert.deepEqual(resolve(state,q,state.actors[id].controller).result,out.result);
   const old=before.runicArtifacts[rune],next=state.runicArtifacts[rune];
   const record={id,targetId,seconds:state.time-before.time,success:out.result.success,charge:next.charge-old.charge,wear:old.integrity-next.integrity,mana:state.actors[artisan].mana-before.actors[artisan].mana,damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,essence:state.divineFirmaments[god].deu-before.divineFirmaments[god].deu};
   entries.push(record);
   assert.deepEqual(state.divinities,initial.divinities);
   assert.deepEqual(state.runic[artisan].study,initial.runic[artisan].study);
   if(record.charge>0){assert.equal(targetId,'faith-runic-charge');assert.equal(record.charge,-record.mana);}
   return true;
  };
  for(let i=0;i<24;i++){
   if(!state.actors[god].living.health.hp||!state.actors[artisan].living.health.hp)break;
   const p=prepareRunicUse(state,{actorId:artisan},state.targets['faith-runic-guard']);
   if(p.reason==='runic-charge'&&!act(artisan,'faith-runic-charge','cultivate-runic'))break;
   if(!act(artisan,'faith-runic-guard'))break;
   if(!act(god,'faith-divine-runic'))break;
   if(!state.actors[artisan].living.health.hp)break;
  }
  assert.ok(entries.some(x=>x.charge>0));assert.ok(entries.some(x=>x.wear>0));
  assert.ok(entries.some(x=>x.absorbed>0));
  ctx.diagnostic(JSON.stringify({encounter:'Controlled finite Runic interception and recharge',elapsed:state.time-start,entries,hp:[state.actors[artisan].living.health.hp,state.actors[god].living.health.hp]}));
 }
 // Continue this actual observed local encounter on its own branch.
 // Neither participant is given a new goal or a fresh core, domain or
 // source. Every chosen recharge, counter, attack and retreat is paid.
 {
  let state=incoming.state;
  for(const id of [god,artisan])state.actors[id].agency.goals=state.actors[id].agency.goals.filter(g=>!g.done);
  const start=state.time,entries=[];
  for(let i=0;i<32;i++){
   const id=i%2?god:artisan;
   if(!state.actors[id].living.health.hp||!state.actors[id===god?artisan:god].living.health.hp)break;
   if(!combatAwareness(state,id).threats.size)continue;
   const q={requestId:'faith-runic-sustained-'+i,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:id,intent:'npc-turn',targetId:id},out=resolve(state,q,'world');
   if(out.result.status!=='committed'){entries.push({actor:id,rejected:out.result.reason});continue;}
   const before=state,old=before.runicArtifacts[rune],next=out.state.runicArtifacts[rune];
   state=out.state;validate(state);assert.deepEqual(resolve(state,q,'world').result,out.result);
   assert.ok(state.time>before.time);
   assert.deepEqual(state.divinities,before.divinities);
   assert.equal(state.runic[artisan].order,before.runic[artisan].order);
   entries.push({actor:id,target:out.result.npcAction?.targetId,kind:out.result.combat?.kind??'native',damage:out.result.combat?.damage??0,charge:next.charge-old.charge,wear:old.integrity-next.integrity,essence:state.divineFirmaments[god].deu-before.divineFirmaments[god].deu,seconds:state.time-before.time,hp:[state.actors[artisan].living.health.hp,state.actors[god].living.health.hp]});
  }
  ctx.diagnostic(JSON.stringify({encounter:'Autonomous local Runic and divine continuation',elapsed:state.time-start,entries}));
 }
 execute(artisan,'faith-runic-cast','attempt');
 assert.equal(s.runicArtifacts[rune].charge,core.charge-runeCharge);
 assert.equal(s.runicArtifacts[rune].integrity,core.integrity-rp.wear);
 assert.equal(s.runic[artisan].order,9);
 // Several autonomous rounds exercise the remaining native reserves,
 // independently chosen defence, exhausted permissions and real outcomes.
 // These existing local recovery actions do not grant an extra pact,
 // manifestation, domain, artifact or source of divine essence.
 const maintenance={
  'faith-local-rite':native('mysticism',ml,'prepare-rite',{site,amount:4}),
  'faith-local-resonance':native('covenant',cl,'resonate',{amount:4}),
  'faith-local-regulation':native('covenant',cl,'regulate',{amount:4})
 };
 const registered=resolve(s,{requestId:'faith-maintenance-targets',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:maintenance}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const combatStart=s.time,permissionBefore=structuredClone(s.covenantPacts[pact].state),spiritBefore=structuredClone(s.covenant[spirit]);
 const independentStart=receipts.length;
 // The initial objectives are completed. Do not rewrite a participant's
 // goals every turn. Once no participant has a known local engagement,
 // ordinary cultivation is not part of the combat duration.
 for(const id of [god,artisan,sacred,cv])s.actors[id].agency.goals=s.actors[id].agency.goals.filter(g=>!g.done);
 for(const id of Array.from({length:6},()=>[god,artisan,sacred,cv]).flat()){
  if(![god,artisan,sacred,cv].some(a=>s.actors[a].living.health.hp&&combatAwareness(s,a).threats.size))break;
  if(!s.actors[id].living.health.hp||!combatAwareness(s,id).threats.size)continue;
  const q={requestId:'faith-collective-'+receipts.length+'-'+id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};
  const before=structuredClone(s),out=resolve(s,q,'world');
  if(out.result.status==='rejected'){
   // Spending a pact or exhausting an independent actor's options can
   // legitimately leave no feasible goal. Do not invent a replacement action.
   assert.equal(out.result.reason,'no-feasible-goal',JSON.stringify({actor:id,result:out.result}));
   assert.deepEqual(out.state,before);
   assert.equal(out.state.history[q.requestId],undefined);
   receipts.push({actor:id,kind:'idle',reason:out.result.reason,elapsed:0});
   continue;
  }
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  validate(out.state);assert.deepEqual(resolve(out.state,q,'world').result,out.result);
  receipts.push({actor:id,target:out.result.npcAction?.targetId,kind:out.result.combat?.kind??'native',success:out.result.success,damage:out.result.combat?.damage,elapsed:out.state.time-s.time,hp:Object.fromEntries([cv,sacred,god,artisan].map(k=>[k,out.state.actors[k].living.health.hp])),...(out.result.runeUse?{runeUse:out.result.runeUse}:{})});
  s=out.state;
 }
 assert.deepEqual(s.divinities,old.divinities);
 assert.deepEqual(s.covenant[spirit],spiritBefore);
 assert.equal(s.covenantPacts[pact].state.channeled,permissionBefore.channeled);
 const autonomous=receipts.slice(independentStart).filter(r=>r.kind!=='idle');
 ctx.diagnostic(JSON.stringify({comparison:'Independent Runic, Covenant, Mysticism and Godhood paid local contact',metrics,engagementWindow:s.time-combatStart,independentActions:autonomous.length,actualCombatActions:autonomous.filter(r=>['strike','area','guard','recover','reposition','control'].includes(r.kind)).length,receipts}));

 // Complete the next two Covenant grades through actual study, nexus
 // opening, individually funded pacts and exact independent permission.
 // No prepared rank, time gate, automatic agreement or deity grant.
 await ctx.test('current-law Covenant specificity and coordination earn Grades VI and VII through paid preparation and separate assent',()=>{
  let x=faithPreparation;
  for(const id of [cv,spirit]){
   delete x.actors[id].agency;x.actors[id].controller='controlled-'+id;x.actors[id].mana=20000;
  }
  const initial=structuredClone(x),law=x.covenantLaws[cl],counts={studySessions:0,studySeconds:0,positions:0,recovery:0,regulation:0,pactActions:0,manaSpent:0};
  const install=(id,kind,fields={},seconds=8)=>{x.targets[id]={location,progress:0,covenant:{law:cl,kind,seconds,dc:1,...fields}};return id;};
  const recover=install('advanced-covenant-resonate','resonate',{amount:4},30),regulate=install('advanced-covenant-regulate','regulate',{amount:4},30);
  const commit=(id,targetId,intent='cultivate-covenant',sessions=1)=>{
   const q={requestId:'advanced-covenant-'+x.revision,campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,actorId:id,intent,targetId,...(sessions>1?{inputs:{sustainedSessions:sessions}}:{})};
   const out=q.inputs?resolveWithinTime(x,q,x.actors[id].controller,x.time+30*86400,true):resolve(x,q,x.actors[id].controller);
   assert.equal(out.result.status,'committed',JSON.stringify({id,targetId,result:out.result}));assert.equal(out.result.success,true,JSON.stringify(out.result));
   const n=out.result.sustained?.sessions??1,elapsed=out.state.time-x.time;counts.manaSpent+=x.actors[id].mana-out.state.actors[id].mana;
   x=out.state;validate(x);assert.deepEqual((q.inputs?resolveWithinTime(x,q,x.actors[id].controller,x.time+30*86400,true):resolve(x,q,x.actors[id].controller)).result,out.result);
   return {n,elapsed,result:out.result};
  };
  const fund=(id,targetId)=>{
   for(let i=0;i<100;i++){
    const p=prepareCovenant(x,{actorId:id,targetId},x.targets[targetId]);
    if(!p.reason)return p;
    assert.ok(['covenant-resonance','covenant-strain'].includes(p.reason),JSON.stringify({id,targetId,p}));
    let route=p.reason==='covenant-strain'?regulate:recover;
    if(prepareCovenant(x,{actorId:id,targetId:route},x.targets[route]).reason==='covenant-strain')route=regulate;
    commit(id,route);counts[route===recover?'recovery':'regulation']++;
   }
   throw Error('native replenishment did not fund '+targetId);
  };
  const pay=(id,targetId)=>{fund(id,targetId);counts.pactActions++;return commit(id,targetId);};
  const open=subject=>{
   if(x.covenant[cv].open.includes(subject))return;
   for(const dep of law.positions[subject].requires)open(dep);
   const id=install('advanced-open-'+subject,'open-position',{subject});
   fund(cv,id);commit(cv,id);counts.positions++;
  };
  let specificityReference=0;
  const learn=(subject,groups)=>{
   for(const [group,n] of Object.entries(groups))for(let i=1;i<=n;i++)open(group+'-'+i);
   const id=install('advanced-study-'+subject,'study',{subject,effort:10},300),required=law.studyRequirements[subject],from=x.time,oldProofs=[...x.covenant[cv].proofs];
   const family=subject==='specificity'?'creativity':subject==='coordination'?'coordination':subject,profile=x.actors[cv].living.development.potential.find(g=>g.disciplines.includes('covenant-'+family))?.profile;
   const actualPreparation=fund(cv,id);assert.ok(actualPreparation.studyGain>0);
   const equalAptitude=Math.ceil(required/(10*covenantPreparationLearning(law,6,0,oldProofs.length)*covenantStudyThroughput(x,law,x.covenant[cv])));
   if(subject==='specificity')specificityReference=equalAptitude;else if(subject==='coordination')assert.ok(equalAptitude>specificityReference);
   ctx.diagnostic(JSON.stringify({discipline:'Covenant',subject,profile,actualStudyGain:actualPreparation.studyGain,equalBGradePreparationSessions:equalAptitude}));
   for(let i=0;i<1000&&(x.covenant[cv].study[subject]??0)<required;i++){
    const p=fund(cv,id),sessions=Math.max(1,Math.ceil((p.sustainedRemaining??p.studyGain)/p.studyGain)),old=x.covenant[cv].cru;
    const out=commit(cv,id,'cultivate-covenant',sessions);
    assert.equal(old-x.covenant[cv].cru,p.cru*out.n);assert.equal(out.elapsed,p.action.seconds*out.n);
    counts.studySessions+=out.n;counts.studySeconds+=out.elapsed;
   }
   assert.equal(x.covenant[cv].study[subject],required);assert.deepEqual(x.covenant[cv].proofs,oldProofs);
   ctx.diagnostic(JSON.stringify({discipline:'Covenant',completeComprehension:subject,required,elapsed:x.time-from,grade:oldProofs.length}));
  };
  const establish=(key)=>{
   for(const [id,kind] of [[cv,'offer-pact'],[spirit,'accept-pact'],[cv,'seal-pact'],[spirit,'contribute-resonance'],[cv,'contribute-resonance']])pay(id,install('advanced-'+key+'-'+kind,kind,{subject:key}));
   // Harmony is a finite contextual application, not a training action.
   const harmonyId='advanced-'+key+'-harmony';
   x.targets[harmonyId]={location,progress:0,context:context(cv,4,[x.covenantPacts[key].fact]),covenantUse:{law:cl,pact:key}};
   fund(cv,harmonyId);commit(cv,harmonyId,'attempt');counts.pactActions++;
   assert.equal(x.covenantPacts[key].state.channeled,true);
   for(const [id,kind] of [[cv,'propose-amendment'],[spirit,'accept-amendment'],[cv,'seal-amendment']])pay(id,install('advanced-'+key+'-'+kind,kind,{subject:key}));
   assert.equal(x.covenantPacts[key].state.extended,120);
  };
  validate(x);
  learn('specificity',{chamber:2,node:12,link:16});
  establish(pact);assert.equal(x.covenant[cv].proofs.length,6);
  // Explicitly close the previous live pact before the next prolonged
  // study, so no expiry or partner training shortcut can be hidden.
  pay(cv,install('advanced-end-first-pact','withdraw-pact',{subject:pact}));
  learn('coordination',{axis:4,chamber:3,link:24});
  const next='advanced-coordination-pact',fact='fact-'+next;
  const r=resolve(x,{requestId:'register-advanced-coordination-pact',campaignId:x.campaignId,expectedRevision:x.revision,rulesVersion:x.rulesVersion,intent:'gm-register',inputs:{entities:{[next]:{kind:'object',name:'Coordination pact',summary:'A new independently negotiated agreement.',links:[]}},facts:{[fact]:{entityId:next,text:'Known coordination agreement',kind:'fact',discovery:'narrative'}},covenantPacts:{[next]:{...pactDef,fact}}}},'gm');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));x=r.state;
  // Both are present and explicitly know the terms of the newly authored
  // agreement before either can offer or accept it.
  for(const id of [cv,spirit])x.actors[id].knowledge.push(fact);
  validate(x);establish(next);
  const use='advanced-coordination-proof',auth='advanced-coordination-authorize';
  x.targets[use]={location,progress:0,context:context(cv,4,[fact]),covenantUse:{law:cl,pact:next,mode:'cooperative'}};
  install(auth,'authorize-technique',{subject:next,target:use},4);validate(x);
  assert.equal(prepareCovenant(x,{actorId:cv,targetId:use},x.targets[use]).reason,'covenant-capability');
  fund(spirit,auth);const before=x.covenant[spirit].cru;pay(spirit,auth);assert.equal(x.covenantPacts[next].state.permission.target,use);
  assert.ok(x.covenant[spirit].cru<before);
  const spiritAfter=structuredClone(x.covenant[spirit]);fund(cv,use);commit(cv,use,'attempt');
  assert.equal(x.covenant[cv].proofs.length,7);assert.equal(x.covenantPacts[next].state.permission,undefined);assert.deepEqual(x.covenant[spirit],spiritAfter);
  assert.deepEqual(x.divinities,initial.divinities);assert.deepEqual(x.divineFirmaments,initial.divineFirmaments);validate(x);
  ctx.diagnostic(JSON.stringify({discipline:'Covenant',attainedGrade:7,elapsed:x.time-initial.time,...counts,proofs:x.covenant[cv].proofs}));
  // Restore the independent actors in this disposable fixture and use
  // authenticated GM choices for the actual encounter, including each
  // spirit's exact separately paid decision. Prior preparation remains
  // the actual earned sequence above, not a grant of extra attainment.
  for(const id of [cv,spirit]){x.actors[id].controller='world';x.actors[id].agency=agency();}
  validate(x);
   const sacredResponse='advanced-covenant-sacred-response';
   x.targets[sacredResponse]=strike(sacred,cv,5,{mysticismUse:{law:ml,site,mode:'manifestation',focus:3}},'spiritual',true,[shrine.fact]);
   validate(x);
   const responses=[];
  const attained=structuredClone(x),contacts=[];
  const gmCommit=(id,targetId,intent='cultivate-covenant')=>{const old=x,out=gmSceneAction(x,id,'gm-covenant-contact-'+x.revision,intent,targetId);x=out.state;assert.equal(out.result.success,true,JSON.stringify(out.result));return {result:out.result,elapsed:x.time-old.time};};
  const gmFund=(id,targetId)=>{for(let i=0;i<100;i++){const p=prepareCovenant(x,{actorId:id,targetId},x.targets[targetId]);if(!p.reason)return p;assert.ok(['covenant-resonance','covenant-strain'].includes(p.reason),JSON.stringify(p));let route=p.reason==='covenant-strain'?regulate:recover;if(prepareCovenant(x,{actorId:id,targetId:route},x.targets[route]).reason==='covenant-strain')route=regulate;gmCommit(id,route);}throw Error('native replenishment did not fund '+targetId);};
  // Test the Grade VII practitioner's sustained cooperative output
  // against a durable personal-path opponent. Each authorized release
  // is a separate settled attempt, never an extra spirit turn or grant.
  for(let i=0;i<3;i++){
   if(!x.actors[cv].living.health.hp||!x.actors[sacred].living.health.hp)break;
   const targetId='advanced-cooperative-contact-'+i,grantId=targetId+'-grant';
   x.targets[targetId]=strike(cv,sacred,i===0?8:4,{covenantUse:{law:cl,pact:next,mode:'cooperative'}},'spiritual',false,[fact]);
   if(i===0)x.targets[targetId].combat.tempo='heavy';
   install(grantId,'authorize-technique',{subject:next,target:targetId},4);validate(x);
   assert.equal(prepareCovenant(x,{actorId:cv,targetId},x.targets[targetId]).reason,'covenant-capability');
   const permission=gmFund(spirit,grantId),spiritReserve=x.covenant[spirit].cru;
   gmCommit(spirit,grantId);assert.equal(x.covenant[spirit].cru,spiritReserve-permission.cru);
   // Fund the immediate defence before the heavy release, rather than
   // assuming an unfunded recovery can fit inside its exertion window.
   if(i===0){
    while(x.covenant[spirit].cru<12)gmCommit(spirit,recover);
    if(x.covenant[cv].strain>0)gmCommit(cv,regulate);
    if(x.covenant[spirit].strain>0)gmCommit(spirit,regulate);
   }
   const plan=gmFund(cv,targetId);
   // Leave enough resonance for a second, separately authorised release
   // of the same technique. The native preparation alone omits flow cost.
   for(let attempt=0;attempt<20;attempt++){
    const quote=inspectNpcCombatPreparation(x,cv,'gm').combatOptions.find(o=>o.targetId===targetId);
    if(quote?.ready&&(i>0||x.covenant[cv].cru>=2*quote.expenditure.find(o=>o.resource==='CRU').amount))break;
    gmCommit(cv,recover);
   }
   const cru=registeredCombatPrice(x,cv,targetId,'CRU',plan.cru);
   const practitionerReserve=x.covenant[cv].cru,other=structuredClone(x.covenant[spirit]);
   const out=gmCommit(cv,targetId,'attempt');assert.equal(x.covenant[cv].cru,practitionerReserve-cru);
   assert.equal(x.covenantPacts[next].state.permission,undefined);
   assert.deepEqual(x.covenant[spirit],other);
   assert.deepEqual(x.covenant[cv].proofs,attained.covenant[cv].proofs);
   contacts.push({damage:out.result.combat?.damage??0,cru,spiritCru:permission.cru,elapsed:out.elapsed,hp:x.actors[sacred].living.health.hp});
   if(!x.actors[sacred].living.health.hp)break;
   if(i===0){
    const guard='advanced-cooperative-interception',authorization=guard+'-grant';
    x.targets[guard]={location,progress:0,context:context(cv,4,[fact]),covenantUse:{law:cl,pact:next,mode:'cooperative'},combat:{kind:'guard',mode:'counter',against:'spiritual',scaling:'native'}};
    install(authorization,'authorize-technique',{subject:next,target:guard},4);validate(x);
    assert.equal(prepareCovenant(x,{actorId:cv,targetId:guard},x.targets[guard]).reason,'covenant-capability');
    const deadline=x.actors[cv].combatRecovery.until;assert.equal(x.actors[cv].combatRecovery.cause,'exertion');
    const approved=prepareCovenant(x,{actorId:spirit,targetId:authorization},x.targets[authorization]),before=x.covenant[spirit].cru;assert.equal(approved.reason,undefined,JSON.stringify(approved));
    gmCommit(spirit,authorization);assert.equal(x.covenant[spirit].cru,before-approved.cru);
    const prepared=prepareCovenant(x,{actorId:cv,targetId:guard},x.targets[guard]),own=x.covenant[cv].cru;assert.equal(prepared.reason,undefined,JSON.stringify(prepared));
    assert.ok(x.time<deadline&&x.time+prepared.action.seconds<=deadline);
    const guardCru=registeredCombatPrice(x,cv,guard,'CRU',prepared.cru);
    const defended=gmCommit(cv,guard,'attempt');assert.ok(defended.result.combat.established);
    assert.equal(own-x.covenant[cv].cru,guardCru);assert.equal(x.covenantPacts[next].state.permission,undefined);
    assert.equal(x.actors[cv].combatRecovery.until,deadline);
    ctx.diagnostic(JSON.stringify({encounter:'GM cooperative interception during exertion',capacity:defended.result.combat.counter.capacity,cru:guardCru,spiritCru:approved.cru,elapsed:defended.elapsed}));
    // The practitioner has actually recuperated by the time the next
    // independently negotiated offensive grant can be used.
   }
    // The opponent chooses an independently authorised sacred response.
    // Preserve the original immediate exertion interception above; the
    // patron's assent and manifestation are separate real actions.
    if(x.actors[sacred].living.health.hp&&x.actors[cv].living.health.hp){
     const rite=(id,targetId)=>{
      const p=prepareMysticism(x,{actorId:id,targetId},x.targets[targetId]);
      if(p.reason||x.actors[id].mana<p.action.cost)return false;
      const out=gmSceneAction(x,id,'gm-covenant-opposition-'+x.revision,'cultivate-mysticism',targetId);x=out.state;return out.result.success===true;
     };
     const v=x.mysticism[sacred].manifestation;
     if(!v?.remaining||v.until<=x.time){
      if(rite(sacred,'faith-petition')&&rite(patron,'faith-answer'))rite(sacred,'faith-manifest');
     }
     const target=x.targets[sacredResponse],p=prepareMysticism(x,{actorId:sacred,targetId:sacredResponse},target);
     if(!p.reason&&!prepareCombat(x,{actorId:sacred,intent:'attempt',targetId:sacredResponse},target,target.context.seconds,{mysticism:p}).reason){
      const old=x,out=gmSceneAction(x,sacred,'gm-covenant-sacred-response-'+x.revision,'attempt',sacredResponse);x=out.state;
      responses.push({damage:out.result.combat?.damage??0,absorbed:out.result.combat?.counter?.absorbed??0,elapsed:x.time-old.time,usesSpent:old.mysticism[sacred].manifestation.remaining-x.mysticism[sacred].manifestation.remaining});
     }
    }
  }
  assert.ok(responses.some(r=>r.usesSpent>0),JSON.stringify({contacts,responses}));
  assert.deepEqual(x.divinities,attained.divinities);assert.deepEqual(x.divineFirmaments,attained.divineFirmaments);
  ctx.diagnostic(JSON.stringify({encounter:'Attained Grade VII repeated exact cooperative contacts',elapsed:x.time-attained.time,contacts,responses,hp:[x.actors[cv].living.health.hp,x.actors[sacred].living.health.hp]}));
 });
});

test('steep sacred and Firmament study distinguish every attained aptitude grade and preserve paid Supreme learning',ctx=>{
 const base=createStartingWorld({campaignId:'sacred-divine-aptitude-calibration',playerName:'Mira',region:'valedorn',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const site='sacred-site-hearth',d=base.mysticismSites[site],location=d.location,grades=['F','E','D','C','B','A','S','SS'];
 const agency={personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const actors={},mysticismEnroll={},divineFirmamentEnroll={},divinities={};
 const sacredTarget={location,progress:0,mysticism:{law:d.law,kind:'study-liturgy',site,amount:4,seconds:120,dc:1}};
 const divineTarget={location,progress:0,godhood:{law:'foundation-godhood',kind:'refine-firmament',amount:4,seconds:120,dc:1}};
 // Enroll each broad grade with several native focus choices, so the
 // actual specialist grade (including a saturated SS) is the comparator.
 for(const profile of grades){
  for(const [system,focus] of [['mysticism','mercy'],['mysticism','liturgy'],['godhood','authority'],['godhood','construction']]){
   const id=system+'-study-'+profile+'-'+focus;
   actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[d.fact],living:ordinaryHuman(id),agency:structuredClone(agency)};
   const enrollment={law:system==='mysticism'?d.law:'foundation-godhood',talent:{group:system,disciplines:[system],profile},focus};
   if(system==='mysticism')mysticismEnroll[id]=enrollment;
   else {actors[id].living.origin='divine';divinities[id]={origin:'traditional'};divineFirmamentEnroll[id]=enrollment;}
  }
 }
 const registered=resolve(base,{requestId:'register-sacred-divine-cohort',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors,mysticismEnroll,divineFirmamentEnroll,divinities,targets:{'calibrate-liturgy':sacredTarget,'calibrate-firmament':divineTarget}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state;
 for(const id of Object.keys(mysticismEnroll))Object.assign(s.mysticism[id],historicalMysticism(s,id,{consecration:1,site,charge:0}));
 for(const id of Object.keys(divineFirmamentEnroll))Object.assign(s.divineFirmaments[id],historicalGodhood(s,id,{rank:1,deu:100}));
 validate(s);
 for(const [system,ids,discipline,prepare,target,field,gift,targetId,intent] of [
 ['Mysticism',Object.keys(mysticismEnroll),'mysticism-liturgy',prepareMysticism,s.targets['calibrate-liturgy'],'mysticism','eyes-of-the-sacred-word','calibrate-liturgy','cultivate-mysticism'],
 ['Godhood',Object.keys(divineFirmamentEnroll),'godhood-construction',prepareGodhood,s.targets['calibrate-firmament'],'divineFirmaments','origin-of-first-firmament','calibrate-firmament','cultivate-godhood']
 ]){
  const rows={};
  for(const id of ids){
   const aptitude=s.actors[id].living.development.potential.find(g=>g.disciplines.includes(discipline)).profile;
   const p=prepare(s,{actorId:id,targetId},target);assert.equal(p.reason,undefined,JSON.stringify({id,p}));
   assert.equal(p.action.seconds,120);
   if(rows[aptitude])assert.equal(p.gain,rows[aptitude].gain);else rows[aptitude]={id,gain:p.gain};
  }
  let prior=0;for(const grade of grades){if(!rows[grade])continue;assert.ok(rows[grade].gain>prior,JSON.stringify({system,grade,rows}));prior=rows[grade].gain;}
  assert.ok(Object.keys(rows).length>=5);
  const id=rows.B?.id??rows[Object.keys(rows)[3]].id,ordinary=prepare(s,{actorId:id,targetId},target);
  const gifted=structuredClone(s),dev=gifted.actors[id].living.development,record=gifted.inheritanceCatalog[gift];
  dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:gift,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});
  validate(gifted);
  const exceptional=prepare(gifted,{actorId:id,targetId},target);assert.equal(exceptional.reason,undefined);
  assert.ok(exceptional.gain>=ordinary.gain*3);
  assert.equal(exceptional.action.cost,ordinary.action.cost);assert.equal(exceptional.action.seconds,ordinary.action.seconds);assert.equal(exceptional.deu,ordinary.deu);
  gifted.actors[id].agency.goals=[{id:targetId,targetId,intent,motive:'growth',priority:100,repeat:false,done:false}];
  const q={requestId:'paid-'+targetId,campaignId:s.campaignId,expectedRevision:gifted.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};
  const out=resolve(gifted,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,targetId);assert.equal(out.result.success,true);
  assert.equal(out.state.time-gifted.time,120);assert.deepEqual(out.state[field][id].proofs,gifted[field][id].proofs);
  assert.equal(system==='Mysticism'?out.result.mysticism.liturgyGain:out.result.godhood.alignmentGain,exceptional.gain);
  assert.deepEqual(out.state.divinities,gifted.divinities);assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);
  ctx.diagnostic(JSON.stringify({discipline:system,reference:'four-effort first attained study',gains:Object.fromEntries(Object.entries(rows).map(([grade,x])=>[grade,x.gain])),ordinary:ordinary.gain,supreme:exceptional.gain,elapsed:120}));
 }
});

test('acquired Martial circulation accelerates actual low-aptitude refinement and a congenital meridian gift still multiplies it',ctx=>{
 const base=createStartingWorld({campaignId:'earned-martial-circulation',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 const location=base.actors.a.location,law='foundation-martial',id='patient-meridian-student';
 const actor={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Patient meridian student'),agency:{personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const registered=resolve(base,{requestId:'register-patient-meridian-student',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs:{actors:{[id]:actor},martialEnroll:{[id]:{law,talent:{group:'martial',disciplines:['martial'],profile:'F'},focus:'physical-architecture'}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const s=registered.state;
 Object.assign(s.martial[id],historicalMC01(s,id,{realm:19,vital:1000}));
 const m=s.martial[id],l=s.martialLaws[law],key=m.open.find(k=>meridians.includes(k)&&meridianPracticeCap(l,m,k)-(m.depth.refined[k]??0)>1000);
 assert.ok(key);
 const targetId='patient-meridian-refinement',target={location,progress:0,martial:{law,kind:'refine-pathway',subject:key,effort:12,vitalCost:3,seconds:120,dc:1,cost:0}};
 const reg=resolve(s,{requestId:'register-patient-refinement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{[targetId]:target}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const state=reg.state;validate(state);
 const plan=prepareMartial(state,{actorId:id},target);assert.equal(plan.reason,undefined);
 assert.equal(state.actors[id].living.development.potential.find(g=>g.disciplines.includes('martial-vital-regulation')).profile,'F');
 assert.ok(plan.gain>=Math.floor(12*martialInternalPractice(l,1,19)));
 assert.ok(plan.gain>Math.floor(12*2.3));
 const gifted=structuredClone(state),gift='thousandfold-heavenly-meridian',record=gifted.inheritanceCatalog[gift],dev=gifted.actors[id].living.development;
 dev.ancestry.lineages.push(record.lineage);dev.constitutions.push({id:gift,nativeLaw:record.nativeLaw,origin:'inherited',lineage:record.lineage,expression:'dormant'});validate(gifted);
 const exceptional=prepareMartial(gifted,{actorId:id},target);assert.equal(exceptional.reason,undefined);assert.ok(exceptional.gain>=3*plan.gain);
 const injured=structuredClone(state);injured.actors[id].living.health.injuries.push({id:'training-wound',site:'meridian',description:'Damaged meridian'});
 const hurt=prepareMartial(injured,{actorId:id},target);assert.equal(hurt.reason,undefined);assert.ok(hurt.gain<plan.gain);assert.deepEqual(hurt.action,plan.action);
 const inheritedInjury=structuredClone(gifted);inheritedInjury.actors[id].living.health.injuries.push({id:'training-wound',site:'meridian',description:'Damaged meridian'});
 const injuredGift=prepareMartial(inheritedInjury,{actorId:id},target);assert.ok(injuredGift.gain>=3*hurt.gain-2);assert.ok(injuredGift.gain<exceptional.gain);
 for(const [label,initial,p] of [['ordinary',state,plan],['supreme',gifted,exceptional]]){
  initial.actors[id].agency.goals=[{id:targetId,targetId,intent:'cultivate-martial',motive:'growth',priority:100,repeat:false,done:false}];
  const q={requestId:'patient-refinement-'+label,campaignId:initial.campaignId,expectedRevision:initial.revision,rulesVersion:initial.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};
  const out=resolve(initial,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,targetId);assert.equal(out.result.success,true);
  assert.equal(out.state.time-initial.time,120);assert.equal(out.state.martial[id].vital,initial.martial[id].vital-p.p.vitalCost);
  assert.equal(out.state.martial[id].depth.refined[key]-(initial.martial[id].depth.refined[key]??0),p.gain);
  assert.deepEqual(out.state.martial[id].mc01,initial.martial[id].mc01);assert.deepEqual(out.state.martial[id].proofs,initial.martial[id].proofs);
  assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);
 }
 // Reuse the independently developed current-law practitioner for paid
 // reconstruction. The congenital gift matches the actual wounded structure.
 for(const site of ['meridian','dantian']){
  const ordinary=structuredClone(state),x=ordinary.actors[id].living.health;
  x.injuries.push({id:'native-repair-wound',site,description:'Disrupted native anatomy'},{id:'untreated-arm',site:'arm',description:'Ordinary injury'});
  const repair={location,progress:0,martial:{law,kind:'restore-meridian',subject:'native-repair-wound',seconds:60,dc:1,cost:4,vitalCost:12}},q={actorId:id};
  const baseline=prepareMartial(ordinary,q,repair);assert.equal(baseline.reason,undefined);assert.equal(baseline.p.vitalCost,12);
  for(const inherited of ['thousandfold-heavenly-meridian','nine-heavenly-dantian']){
   const s=structuredClone(ordinary),entry=s.inheritanceCatalog[inherited],d=s.actors[id].living.development;
   d.ancestry.lineages.push(entry.lineage);d.constitutions.push({id:inherited,nativeLaw:entry.nativeLaw,origin:'inherited',lineage:entry.lineage,expression:'dormant'});
   const m=s.martial[id],prior=structuredClone(m),h=s.actors[id].living.health,oldHp=h.hp,plan=prepareMartial(s,q,repair);
   assert.equal(plan.reason,undefined);assert.deepEqual(plan.action,baseline.action);
   const compatible=site==='meridian'?inherited==='thousandfold-heavenly-meridian':inherited==='nine-heavenly-dantian';
   assert.equal(plan.p.vitalCost,compatible?(site==='meridian'?6:9):12);
   const failed=structuredClone(s);failed.actors[id].mana-=plan.action.cost;failed.time+=plan.action.seconds;
   const failure=applyMartial(failed,q,plan,false);assert.equal(failure.restoredInjury,undefined);assert.equal(failed.martial[id].vital,prior.vital-plan.p.vitalCost);assert.equal(failed.actors[id].living.health.injuries.length,2);
   s.actors[id].mana-=plan.action.cost;s.time+=plan.action.seconds;
   const repaired=applyMartial(s,q,plan,true);assert.equal(repaired.restoredInjury,'native-repair-wound');
   assert.equal(m.vital,prior.vital-plan.p.vitalCost);assert.deepEqual(m.mc01,prior.mc01);assert.deepEqual(m.proofs,prior.proofs);
   assert.equal(h.hp,oldHp);assert.deepEqual(h.injuries.map(i=>i.id),['untreated-arm']);assert.ok(prepareMartial(s,q,repair).reason);
   validate(s);validate(failed);
  }
 }
 ctx.diagnostic(JSON.stringify({discipline:'Martial',realm:19,aptitude:'F',ordinaryGain:plan.gain,supremeGain:exceptional.gain,seconds:120,vital:plan.p.vitalCost,longevityFactor:embodiedVitality(state,id).longevityFactor}));
});


test('professional prerequisites connect actual skill, mastery and qualification goals without inventing unrelated training',()=>{
 const base={profession:'smithing',uses:5,minimumCP:0,requiresSkills:[],requiresQualifications:[],kind:'apprentice',cp:1};
 const job={...base,kind:'work',requiresSkills:['forging'],minimumMastery:{forging:'Competent'},requiresQualifications:['guild-smith']};
 const skill={...base,skill:'forging'},unrelated={...base,skill:'appraisal'};
 const career={cp:1,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:20}};
 assert.equal(professionalGoalDependency(undefined,skill,job),true);
 assert.equal(professionalGoalDependency(undefined,unrelated,job),false);
 const practice={...base,requiresSkills:['forging'],development:{skills:['forging'],challenge:30}};
 assert.equal(professionalGoalDependency(career,practice,job),true);
 assert.equal(professionalGoalDependency(career,{...practice,development:{skills:['forging'],challenge:20}},job),false);
 const exam={...base,kind:'qualify',qualification:'guild-smith',minimumMastery:{forging:30}};
 assert.equal(professionalGoalDependency(career,exam,job),false);
 const trained={...career,mastery:{forging:30}};
 assert.equal(professionalGoalDependency(trained,exam,job),true);
 assert.equal(professionalGoalDependency(trained,{...exam,qualification:'unrelated'},job),false);
 assert.equal(professionalGoalDependency({...trained,qualifications:['guild-smith']},exam,job),false);
 assert.equal(professionalGoalDependency(trained,{...practice,profession:'alchemy'},job),false);
 assert.equal(professionalGoalDependency(trained,{...exam,uses:0},job),false);
});

test('effective Covenant, Mysticism and Godhood marginal personal preparation remains progressively harder across aptitude',ctx=>{
 const s=prepareStartingWorld({campaignId:'remaining-native-workload',foundation:'authored'}).state;
 const cases=[
  {system:'Covenant',law:s.covenantLaws['foundation-covenant'],requirements:l=>Object.values(l.studyRequirements),prep:(l,a,r)=>covenantPreparationLearning(l,a,0,r),throughput:covenantStudyThroughput,aptitudes:[1,2,3,4,6,9,14,20],first:1,open:['core']},
  {system:'Mysticism',law:s.mysticismLaws['foundation-mysticism'],requirements:l=>l.liturgyRequirements,prep:(l,a,r)=>mysticismPreparationLearning(l,a,0,r),throughput:mysticismStudyThroughput,aptitudes:[1,1.5,2,2.5,3,4,5.5,7],first:0,open:[],patron:'reference'},
  {system:'Godhood',law:s.divineFirmamentLaws['foundation-godhood'],requirements:l=>l.alignmentRequirements,prep:godhoodPreparationLearning,throughput:godhoodStudyThroughput,aptitudes:[1,1.5,2,2.5,3,4,6,8],first:0,open:['spark']}
 ];
 for(const {system,law,requirements,prep,throughput,aptitudes,first,open,patron} of cases){
  let priorTotal=Infinity;
  for(const [j,aptitude] of aptitudes.entries()){
   let prior=0,total=0;
   const marginal=[];
   for(const [i,required] of requirements(law).entries()){
    const rank=i+first,m={open,proofs:Array(rank).fill('attained'),...(patron?{patron}:{})};
    const gain=Math.max(1,Math.floor(4*prep(law,aptitude,rank)*throughput(s,law,m)));
    const intervals=Math.ceil(required/gain);
    assert.ok(intervals>prior,JSON.stringify({system,aptitude,rank,intervals,prior}));
    // Supreme perception and sacred-word study remain dramatically faster,
    // but liturgy and personal network preparation must retain a rising
    // workload even under sustained extraordinary study efficiency.
    if(system==='Mysticism'&&i>0){const exceptionalGain=Math.max(1,Math.floor(4*prep(law,aptitude,rank)*throughput(s,law,m)*4));const priorRank=rank-1,priorState={open,proofs:Array(priorRank).fill('attained'),...(patron?{patron}:{})},priorExceptionalGain=Math.max(1,Math.floor(4*prep(law,aptitude,priorRank)*throughput(s,law,priorState)*4));assert.ok(Math.ceil(required/exceptionalGain)>Math.ceil(requirements(law)[i-1]/priorExceptionalGain));}
    prior=intervals;total+=intervals;marginal.push(intervals);
   }
   assert.ok(total<priorTotal,system);priorTotal=total;
   ctx.diagnostic(JSON.stringify({system,profile:['F','E','D','C','B','A','S','SS'][j],fourEffortIntervals:total,first:marginal[0],last:marginal.at(-1)}));
  }
 }
});
