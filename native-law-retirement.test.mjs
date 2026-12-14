import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld,prepareStartingWorld} from './starting-world.mjs';
import {currentFixture,currentRulesReason,resolve,resolveCurrent,resolveGenesisDefinition,validate} from './engine.mjs';
import {runGmBatch} from './gm-turn.mjs';
import {prepare} from './bridge.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {currentArcaneSetup,liveArcaneSetup} from './arcane-test-fixture.mjs';
import {decode,decodeCurrent} from './cloud-adapter.mjs';
import {lockedGameplayOperation,inspectProgression} from './gameplay.mjs';

const removeProgression={
 martialLaws:l=>delete l.mc01.refinementMinima,
 arcaneLaws:l=>{l.mastery=24;},
 soulLaws:l=>delete l.foundationAnatomy,
 runicLaws:l=>{l.mastery=24;},
 dimensionalLaws:l=>{delete l.studyRequirements;delete l.latticeRequirements;},
 transmutationLaws:l=>{delete l.studyRequirements;delete l.foundationMatrix;},
 covenantLaws:l=>{delete l.studyRequirements;delete l.foundationNexus;},
 mysticismLaws:l=>{delete l.liturgyRequirements;delete l.breakthroughChargePercent;},
 divineFirmamentLaws:l=>{delete l.alignmentRequirements;delete l.openingMultipliers;}
};
const authored=()=>prepareStartingWorld({campaignId:'native-current',foundation:'authored',seed:1}).state;

test('all nine default authored production laws are current',()=>{
 const s=authored();validate(s);assert.equal(currentRulesReason(s),null);
 for(const k of Object.keys(removeProgression))for(const l of Object.values(s[k]))assert.equal(l.groupedAptitude,true,k);
});
test('obsolete and hybrid laws cannot enter a current campaign, even unused',()=>{
 const s=authored();const before=JSON.stringify(s);
 for(const [k,remove] of Object.entries(removeProgression)){
  for(const change of [l=>delete l.groupedAptitude,remove]){
   const l=structuredClone(Object.values(s[k])[0]);change(l);
   const registered={...s,[k]:{...s[k],obsolete:l}};
   assert.equal(currentRulesReason(registered),'legacy-native-law',k);
   assert.equal(runGmBatch(registered,{}).result.reason,'legacy-native-law',k);
   const out=resolveCurrent(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'reject-old-law',intent:'gm-register',inputs:{[k]:{obsolete:l}}},'gm');
   assert.equal(out.state,s,k);assert.equal(out.result.reason,'legacy-native-law',k);
  }
 }
 assert.equal(JSON.stringify(s),before);
});
test('public genesis rejects explicit superseded progression mode',()=>{
 for(const f of [createStartingWorld,prepareStartingWorld])assert.throws(()=>f({campaignId:'native-retired',progressionDifficulty:'standard'}),/legacy-native-law/);
});
test('abundant-era Runic instruction and sponsorship retain native effort duration',()=>{
 const s=prepareStartingWorld({campaignId:'native-abundant',seed:489137,worldRegion:'asteria',era:'enlightenment'}).state;validate(s);assert.equal(currentRulesReason(s),null);
 for(const t of Object.values(s.targets))if(t.runic?.kind==='study-glyph'&&t.runic.effort!==undefined)assert.ok(t.runic.seconds>=30*t.runic.effort);
 assert.equal(s.targets['valedorn-patron-runic-training'].runic.effort,8);
});
test('default continental staged and direct genesis are current',()=>{
 const staged=prepareStartingWorld({campaignId:'native-staged',seed:1,worldRegion:'valedorn'}).state;
 const direct=createStartingWorld({campaignId:'native-direct',seed:1,playerName:'Test',region:'valedorn',playerAge:18});
 for(const s of [staged,direct]){validate(s);assert.equal(currentRulesReason(s),null);for(const k of Object.keys(removeProgression))for(const l of Object.values(s[k]))assert.equal(l.groupedAptitude,true,k);}
});

test('legacy definitions remain usable only in isolated low-level compatibility resolution',()=>{
 const s=currentFixture('isolated-legacy');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Test');
 const q={requestId:'historical-fixture',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{arcaneLaws:{old:candidateArcaneLaw()}}};
 const before=JSON.stringify(s),old=resolve(s,q,'gm');assert.equal(old.result.status,'committed');assert.equal(currentRulesReason(old.state),'legacy-native-law');
 const live=resolveCurrent(s,q,'gm');assert.equal(live.result.reason,'legacy-native-law');assert.equal(live.state,s);
 assert.equal(prepare({revision:'0',text:before},q,'gm').result.reason,'legacy-native-law');
 const b=runGmBatch(s,{campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'gm',action:q}]});assert.equal(b.state,s);assert.equal(b.result.steps[0].reason,'legacy-native-law');
 assert.equal(resolveCurrent(old.state,{...q,requestId:'another',expectedRevision:old.state.revision},'gm').result.reason,'legacy-native-law');
 assert.equal(JSON.stringify(s),before);
});

test('a real retired aptitude distribution cannot enter current gameplay or genesis',()=>{
 const historical=currentArcaneSetup('B',{focus:'circulation'}),live=liveArcaneSetup('B',{focus:'circulation'});
 validate(historical);validate(live);
 const oldPotential=historical.actors.a.living.development.potential,newPotential=live.actors.a.living.development.potential;
 const oldText=JSON.stringify(historical);
 assert.notDeepEqual(oldPotential,newPotential);
 assert.deepEqual(decode(oldText,historical.campaignId),historical);
 assert.throws(()=>decodeCurrent(oldText,historical.campaignId),/legacy-native-law/);
 const snapshot={text:oldText,revision:String(historical.revision)};
 assert.throws(()=>inspectProgression(snapshot,historical.campaignId,'player','a'),/legacy-native-law/);
 const request={requestId:'retired-ignite',campaignId:historical.campaignId,expectedRevision:historical.revision,rulesVersion:historical.rulesVersion,actorId:'a',intent:'cultivate-arcane',targetId:'ignite'};
 const refused=lockedGameplayOperation(historical,request,'player',{worldTurns:0});
 assert.equal(refused.state,historical);assert.equal(refused.result.reason,'legacy-native-law');
 const gmRequest={requestId:'retired-genesis',campaignId:historical.campaignId,expectedRevision:historical.revision,rulesVersion:historical.rulesVersion,intent:'gm-register',inputs:{}};
 assert.throws(()=>resolveGenesisDefinition(historical,gmRequest,'gm'),/legacy-native-law/);
 assert.equal(JSON.stringify(historical),oldText);
 // A current law marker is not permission to import an old grade vector.
 const mixed=structuredClone(live);mixed.actors.a.living.development.potential=structuredClone(oldPotential);
 assert.throws(()=>validate(mixed),/invalid correlated arcane aptitude/);
 const accepted=resolveCurrent(live,{...request,expectedRevision:live.revision},'player');
 assert.equal(accepted.result.status,'committed');assert.equal(accepted.result.success,true);
 assert.deepEqual(accepted.state.actors.a.living.development.potential,newPotential);
});

test('dormant current native potential is checked before enrollment, registration and publication',()=>{
 const historical=currentArcaneSetup('B',{focus:'circulation'}),live=liveArcaneSetup('B',{focus:'circulation'});
 const oldPotential=structuredClone(historical.actors.a.living.development.potential),newPotential=structuredClone(live.actors.a.living.development.potential);
 const development=potential=>({ancestry:{lineages:[]},constitutions:[],potential:structuredClone(potential)});
 const state=currentFixture('dormant-aptitude');state.world=emptyWorld('gm');state.actors.a.living=ordinaryHuman('Observer');
 const dormant=structuredClone(state);dormant.actors.a.living.development=development(oldPotential);
 // Historical structure alone is valid: there is no enrolled Arcane owner
 // to validate the family vector. The current publication boundary must refuse it.
 validate(dormant);assert.equal(currentRulesReason(dormant),'invalid-native-aptitude');
 assert.throws(()=>decodeCurrent(JSON.stringify(dormant),dormant.campaignId),/invalid-native-aptitude/);
 assert.throws(()=>inspectProgression({text:JSON.stringify(dormant),revision:'0'},dormant.campaignId,'player','a'),/invalid-native-aptitude/);
 const npc={controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:[],living:{...ordinaryHuman('Dormant practitioner'),development:development(oldPotential)},agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 const q={campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,requestId:'dormant-authoring',intent:'gm-register',inputs:{actors:{student:npc}}};
 const before=JSON.stringify(state),refused=resolveCurrent(state,q,'gm');
 assert.equal(refused.result.reason,'invalid-native-aptitude');assert.equal(refused.state,state);
 assert.throws(()=>resolveGenesisDefinition(state,q,'gm'),/invalid-native-aptitude/);assert.equal(JSON.stringify(state),before);
 // Correctly grouped dormant potential is preserved, never drawn again.
 const valid=structuredClone(q);valid.inputs.actors.student.living.development=development(newPotential);
 const accepted=resolveCurrent(state,valid,'gm');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));
 assert.deepEqual(accepted.state.actors.student.living.development.potential,newPotential);assert.equal(accepted.state.rng,state.rng);
 assert.equal(currentRulesReason(accepted.state),null);assert.deepEqual(resolveCurrent(accepted.state,valid,'gm').result,accepted.result);
 const families={martial:'martial-physical-architecture',soul:'soul-origin-architecture',arcane:'arcane-mana-architecture',runic:'runic-glyph-comprehension',dimensional:'dimensional-perception',transmutation:'genesis-perception',covenant:'covenant-perception',mysticism:'mysticism-vessel',godhood:'godhood-origin'};
 for(const [system,family] of Object.entries(families)){
  const s=structuredClone(state);s.actors.a.living.development=development([{group:'broad',disciplines:[system],profile:'B'}]);
  assert.equal(currentRulesReason(s),null,system);
  s.actors.a.living.development.potential[0].profile='retired-rank';assert.equal(currentRulesReason(s),'invalid-native-aptitude',system);
  s.actors.a.living.development.potential[0].profile='B';s.actors.a.living.development.potential.push({group:family,disciplines:[family],profile:'B'});
  assert.equal(currentRulesReason(s),'invalid-native-aptitude',system);
 }
 const shared=structuredClone(state);shared.actors.a.living.development=development([{group:'spiritual',disciplines:['soul','covenant'],profile:'A'},{group:'ordinary-craft',disciplines:['smithing'],profile:'apprentice'}]);
 assert.equal(currentRulesReason(shared),null);validate(shared);
});

test('current genesis rejects an incompatible dormant family created through native enrollment before historical attainment',()=>{
 const live=liveArcaneSetup('B',{focus:'circulation'}),state=currentFixture('current-enrollment-boundary');
 state.world=emptyWorld('gm');state.actors.a.living=ordinaryHuman('New practitioner');
 const q={requestId:'mixed-native-entry',campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,intent:'gm-register',inputs:{arcaneLaws:{ac:structuredClone(live.arcaneLaws.ac)},arcaneEnroll:{a:{law:'ac',focus:'circulation',talent:{group:'magic',disciplines:['arcane','soul-spiritual-perception'],profile:'B'}}}}};
 const before=JSON.stringify(state);
 // Structural low-level registration knows only the enrolled Arcane law.
 // It creates a dormant Soul family with no broad Soul grade.
 const old=resolve(state,q,'gm');assert.equal(old.result.status,'committed',JSON.stringify(old.result));validate(old.state);
 assert.equal(currentRulesReason(old.state),'invalid-native-aptitude');
 const refused=resolveCurrent(state,q,'gm');assert.equal(refused.result.reason,'invalid-native-aptitude');assert.equal(refused.state,state);assert.equal(JSON.stringify(state),before);
 assert.throws(()=>resolveGenesisDefinition(structuredClone(state),q,'gm'),/invalid-native-aptitude/);
 for(const field of ['historicalTraining','historicalAttainment']){
  const invalid={...q,inputs:{...q.inputs,[field]:null}};
  const blocked=resolveCurrent(state,invalid,'gm');assert.equal(blocked.result.reason,'invalid-native-aptitude',field);assert.equal(blocked.state,state);
 }
 // Genuine shared broad groups remain valid. Existing native families
 // are drawn by their owner, not copied into an unrelated discipline.
 const valid=structuredClone(q);valid.inputs.arcaneEnroll.a.talent.disciplines=['arcane','soul'];
 const accepted=resolveCurrent(state,valid,'gm');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(currentRulesReason(accepted.state),null);
 assert.deepEqual(accepted.state.actors.a.living.development.potential[0],valid.inputs.arcaneEnroll.a.talent);
 const authored=resolveGenesisDefinition(structuredClone(state),valid,'gm');assert.equal(currentRulesReason(authored.state),null);validate(authored.state);
 assert.deepEqual(authored.state.actors.a.living.development.potential,accepted.state.actors.a.living.development.potential);
 assert.equal(JSON.stringify(state),before);
});
