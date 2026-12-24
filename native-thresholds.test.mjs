import {test} from 'node:test';
import assert from 'node:assert/strict';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {academyNativeFoundation} from './starting-world-academy-paths.mjs';
import {soulFoundation,advancedArcaneSpells,runicWorkshop,runicHigherWorkshop} from './world-native-integration.mjs';
import {arcaneApexCurriculum,runicApexWorkshop} from './world-native-apex.mjs';
import {conventionalGuildCurriculum} from './historical-eras.mjs';
import {arcaneBaseLearning,arcaneCirclePrinciple,arcanePreparationLearning,arcaneStudyThroughput,spellPracticeRequired} from './arcane.mjs';
import {runicBaseLearning,patternPracticeRequired,runicOrderStudy,runicPreparationLearning,runicStudyThroughput} from './runic-refinement.mjs';
import {soulBaseLearning,soulPreparationLearning,soulStudyThroughput} from './soul.mjs';
import {soulRefinementRequired} from './soul-refinement.mjs';
import {nativeStudyLimit,nativePreparationSeconds} from './native-development.mjs';

const high={progressionDifficulty:'high'};
const h={entity:()=>({}),link:()=>({}),route:()=>({}),batch:()=>({entities:{},accounts:[],stocks:{},targets:{}})};
const s={embodiedAscension:true,targets:{},...heritageFoundation(high),...soulFoundation(high)[1],
 arcaneSpells:{...academyNativeFoundation().arcaneSpells,...advancedArcaneSpells(),
  'academy-focused-lance':{law:'foundation-arcane',name:'Focused Flame Lance',components:['flame','lance','focus'],seconds:3}},
 runicPatterns:{...runicWorkshop(h,true).runicPatterns,...runicHigherWorkshop(h,true).runicPatterns,...runicApexWorkshop(h,true).runicPatterns}};
Object.assign(s.arcaneSpells,arcaneApexCurriculum(s,h)[0].arcaneSpells);

// Guild biographies stop before the actor needs personal evidence. Measure
// only the additional study there, without granting proofs or an artifact.
function costs(system,grade,apex){
 const route=conventionalGuildCurriculum(s,system,grade).filter(x=>x.native.circle!==0&&x.native.order!==0);
 const hours=[0,...route.map(({hours},i)=>hours-(route[i-1]?.hours??0))];
 const law=s[system+'Laws']['foundation-'+system];
 for(let stage=hours.length;stage<=apex;stage++){
  const prior=stage-1;
  function work(kind,required,rate,effort=6){
   const seconds=nativePreparationSeconds(system,law,{kind,effort,seconds:1});
   return Math.ceil(required/Math.floor(effort*rate))*seconds/3600;
  }
  if(system==='arcane'){
   const b=arcaneBaseLearning(grade),spell=s.arcaneSpells['academy-circuit-'+stage];
   const rate=arcanePreparationLearning(law,b,b,prior)*arcaneStudyThroughput(s,law,{circle:prior,open:['core']});
   const subject=arcaneCirclePrinciple(law,stage);
   assert.ok(spell.components.includes(subject));
   hours.push(work('study-principle',law.principles[subject].study,rate)+work('practice-spell',spellPracticeRequired(law,spell),rate));
  }else if(system==='soul'){
   const rate=soulPreparationLearning(law,soulBaseLearning(grade),0,prior)*soulStudyThroughput(s,law,{proofs:Array(prior).fill('attained')},'refinement');
   hours.push(work('study-refinement',soulRefinementRequired(law,stage)-soulRefinementRequired(law,prior),rate));
  }else{
   const rate=runicPreparationLearning(law,runicBaseLearning(grade),1,0,prior)*runicStudyThroughput({runic:{b:{order:prior}}},'b',law);
   let added=work('study-glyph',law.glyphs[runicOrderStudy(law,stage)].study,rate,4);
   if(stage===16)added+=work('study-glyph',law.glyphs['light-dim'].study,rate,4)+
    work('practice-pattern',patternPracticeRequired(law,s.runicPatterns['continental-runic-unified-pattern']),rate,4);
   hours.push(added);
  }
 }
 return hours;
}

for(const [system,apex,transitions] of [
 ['arcane',20,[8,11,13,16,19]],['soul',18,[9,12,15,18]],['runic',16,[8,11,14]]
])test(system+' thresholds remain distinct after aptitude and earned throughput',()=>{
 let previous=Infinity;
 for(const grade of ['C','B','A','SS']){
  const hours=costs(system,grade,apex),total=hours.reduce((a,b)=>a+b);
  assert.equal(hours.length,apex+1);
  assert.ok(total<previous);
  previous=total;
  if(grade==='A')assert.ok(total>400_000&&total<3_000_000);
  for(const n of transitions){
   assert.ok(hours[n]>2.5*hours[n-1],system+' '+n);
   if(n<apex)assert.ok(hours[n+1]>hours[n]&&hours[n+1]<2.5*hours[n],system+' after '+n);
  }
 }
});

test('fresh study requirements preserve entry work and fit native records',()=>{
 const a=s.arcaneLaws['foundation-arcane'],r=s.runicLaws['foundation-runic'],l=s.soulLaws['foundation-soul'];
 assert.deepEqual([a.principles.flame.study,r.glyphs['thermal-warm'].study,l.perception,l.refinement],[1440,1920,7200,230400]);
 for(const n of [...Object.values(a.principles).map(p=>p.study),...Object.values(r.glyphs).map(g=>g.study),...l.refinementRequirements]){
  assert.ok(Number.isSafeInteger(n)&&n>0&&n<=nativeStudyLimit);
 }
});
