import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {prepareStartingWorld} from './starting-world.mjs';
import {dimensionalStudyThroughput} from './dimensional.mjs';
import {genesisStudyThroughput} from './transmutation.mjs';
import {covenantStudyThroughput} from './covenant.mjs';
import {mysticismStudyThroughput} from './mysticism.mjs';
import {godhoodStudyThroughput} from './godhood.mjs';
import {arcaneStudyThroughput} from './arcane.mjs';
import {runicStudyThroughput} from './runic-refinement.mjs';
const s={embodiedAscension:true};
const first=o=>Object.values(o)[0];
function increasing(requirements, factor, offset=1){
 for(const base of [4,24,128,1280]){
  let previous=0;
  for(const [i,need] of requirements.entries()){
   const gain=Math.floor(base*factor(i+offset));
   assert.ok(Number.isSafeInteger(gain)&&gain>0);
   const effort=need/gain;
   assert.ok(effort>previous,JSON.stringify({i,base,need,gain,effort,previous}));
   previous=effort;
  }
 }
}
const body=(n,root)=>({proofs:Array(n).fill('attained'),open:[root],patron:'patron'});
test('comparable steep native study stays increasingly demanding at fixed aptitude and environment',()=>{
 const w=spatialLifeFoundation({progressionDifficulty:'high'}),f=faithFoundation({progressionDifficulty:'high'});
 const d=first(w.dimensionalLaws),g=first(w.transmutationLaws),c=first(f.covenantLaws);
 increasing(Object.values(d.studyRequirements),n=>dimensionalStudyThroughput(s,d,body(n,'nucleus-1')));
 increasing(Object.values(g.studyRequirements),n=>genesisStudyThroughput(s,g,body(n,'genesis-core')));
 increasing(Object.values(c.studyRequirements),n=>covenantStudyThroughput(s,c,body(n,'core')));
 const world=prepareStartingWorld({campaignId:'steep-flow',foundation:'authored'}).state;
 const m=first(world.mysticismLaws),v=first(world.divineFirmamentLaws);
 increasing(m.liturgyRequirements,n=>mysticismStudyThroughput(s,m,body(n,'vessel')),0);
 increasing(v.alignmentRequirements,n=>godhoodStudyThroughput(s,v,body(n,'spark')),0);
 const h=heritageFoundation({progressionDifficulty:'high'}),a=first(h.arcaneLaws),r=first(h.runicLaws);
 increasing(Array.from({length:21},(_,i)=>Math.round(a.mastery*a.masteryGrowth**i)),n=>arcaneStudyThroughput(s,a,{circle:n,open:['core']}),0);
 increasing(Array.from({length:16},(_,i)=>Math.round(r.mastery*r.masteryGrowth**i)),n=>runicStudyThroughput({...s,runic:{a:{order:n}}},'a',r),0);
});
test('old high-law study retains its previous rounding while the new laws smooth it',()=>{
 const w=spatialLifeFoundation({progressionDifficulty:'high'}),d=first(w.dimensionalLaws),g=first(w.transmutationLaws),c=first(faithFoundation({progressionDifficulty:'high'}).covenantLaws);
 for(const [l,fn,root,oldFloor] of [[d,dimensionalStudyThroughput,'nucleus-1',21600],[g,genesisStudyThroughput,'genesis-core',28800],[c,covenantStudyThroughput,'core',14400]]){
  const prior=structuredClone(l);prior.studyRequirements[Object.keys(prior.studyRequirements)[0]]=oldFloor;
  assert.equal(fn(s,prior,body(3,root)),1);
  assert.ok(fn(s,l,body(3,root))>1);
  assert.equal(fn(s,prior,body(4,root)),2);
 }
});
