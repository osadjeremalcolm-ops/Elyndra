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
