import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld,prepareStartingWorld} from './starting-world.mjs';
import {currentRulesReason,resolve,validate} from './engine.mjs';
import {runGmBatch} from './gm-turn.mjs';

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
   const out=resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'reject-old-law',intent:'gm-register',inputs:{[k]:{obsolete:l}}},'gm');
   assert.equal(out.state,s,k);assert.equal(out.result.reason,'legacy-native-law',k);
  }
 }
 assert.equal(JSON.stringify(s),before);
});
test('public genesis rejects explicit superseded progression mode',()=>{
 for(const f of [createStartingWorld,prepareStartingWorld])assert.throws(()=>f({campaignId:'native-retired',progressionDifficulty:'standard'}),/legacy-native-law/);
});
test('default continental staged and direct genesis are current',()=>{
 const staged=prepareStartingWorld({campaignId:'native-staged',seed:1,worldRegion:'valedorn'}).state;
 const direct=createStartingWorld({campaignId:'native-direct',seed:1,playerName:'Test',region:'valedorn',playerAge:18});
 for(const s of [staged,direct]){validate(s);assert.equal(currentRulesReason(s),null);for(const k of Object.keys(removeProgression))for(const l of Object.values(s[k]))assert.equal(l.groupedAptitude,true,k);}
});
