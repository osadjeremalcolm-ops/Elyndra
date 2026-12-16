import {test} from 'node:test';
import assert from 'node:assert/strict';
import {martialPreparationLearning} from './martial-refinement.mjs';
import {arcanePreparationLearning} from './arcane.mjs';
import {soulPreparationLearning} from './soul.mjs';
import {runicPreparationLearning} from './runic-refinement.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {soulFoundation} from './world-native-integration.mjs';
test('native specialised preparation responds nonlinearly to aptitude without raising the ordinary floor or changing legacy laws',()=>{
 const high=martialProductionFoundation({progressionDifficulty:'high'}).martialLaws[martialWorldLaw],standard=martialProductionFoundation().martialLaws[martialWorldLaw];
 assert.equal(martialPreparationLearning(high,1),1);assert.equal(martialPreparationLearning(high,32),192);
 assert.equal(martialPreparationLearning(high,8,10),54);assert.equal(martialPreparationLearning(standard,8,10),18);
 const old=heritageFoundation(),laws=heritageFoundation({progressionDifficulty:'high'});
 const arc=laws.arcaneLaws['foundation-arcane'],run=laws.runicLaws['foundation-runic'];
 assert.equal(arcanePreparationLearning(arc,1,1),1);assert.equal(arcanePreparationLearning(arc,32,36),576);
 assert.equal(arcanePreparationLearning(old.arcaneLaws['foundation-arcane'],32,36),36);
 assert.equal(runicPreparationLearning(run,1,1),1);assert.equal(runicPreparationLearning(run,16,16,4),160);
 assert.equal(runicPreparationLearning(old.runicLaws['foundation-runic'],16,16,4),20);
 const soul=soulFoundation({progressionDifficulty:'high'}).find(x=>x.soulLaws).soulLaws['foundation-soul'];
 assert.equal(soulPreparationLearning(soul,1,0),1);assert.equal(soulPreparationLearning(soul,32,8),200);
 assert.ok(soulPreparationLearning(soul,32,8)>soulPreparationLearning(soul,8,8));
});

import {comprehensionContribution,nativeOffense} from './combat-offense.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {historicalDimensional,prepareDimensional} from './dimensional.mjs';
import {validate,view} from './engine.mjs';
test('increased preparation workloads do not multiply complete comprehension into raw combat output',()=>{
 const l=soulFoundation({progressionDifficulty:'high'}).find(x=>x.soulLaws).soulLaws['foundation-soul'];
 assert.equal(comprehensionContribution(l.resonance,l.resonance,30),30n);
 assert.equal(comprehensionContribution(l.refinement,l.refinement,32),32n);
 assert.equal(comprehensionContribution(Math.floor(l.resonance/2),l.resonance,30),15n);
 assert.equal(comprehensionContribution(0,l.refinement,32),0n);
 assert.equal(comprehensionContribution(Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER,48),48n);
});
test('high-law established spatial weaving uses bounded comprehension and retains actual paid native output',()=>{
 const s=createStartingWorld({campaignId:'study-combat-calibration',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'dimensional'},progressionDifficulty:'high'});
 const a='a',m=s.dimensional[a],l=s.dimensionalLaws[m.law],source=s.targets['spatial-weave-asteria'],anchor=source.dimensionalUse.anchor;
 // Native historical foundation derives actual required lattice and study
 // for an isolated already-attained practitioner; the combat plan is read-only.
 s.actors[a].location=source.location;
 const fact=s.dimensionalAnchors[anchor].fact;if(!s.actors[a].knowledge.includes(fact))s.actors[a].knowledge.push(fact);
 Object.assign(m,historicalDimensional(s,a,{attainment:4,anchors:[anchor]}));
 m.sru=view(s,a,'player').dimensional.resonance.capacity;validate(s);
 const t={...source,combat:{kind:'strike',damageKind:'magical',damage:10,scaling:'native'}};
 const p=prepareDimensional(s,{actorId:a},t);assert.equal(p.reason,undefined);
 const result=nativeOffense(s,a,t,{dimensional:p});
 assert.equal(result.reason,undefined);assert.ok(result.bonus>0);
 // Derive the exact expected contribution independently, retaining the
 // actual geometry, attained native scale and delivery profile.
 const full=8*l.study,required=l.studyRequirements.fabric;
 assert.ok(required>1000);assert.equal(comprehensionContribution(m.study.fabric,required,full),BigInt(full));
 const profile=refinedNative(s,a,t,'dimensional',{dimensional:p});
 const count=g=>m.open.filter(k=>l.positions[k].group===g).length;
 const geometry=100n+BigInt(full)+2n*BigInt(count('pathway'))+BigInt(count('junction'))/2n+BigInt(count('boundary'))/2n;
 const energy=BigInt(Math.max(5,p.sru)),raw=energy*geometry/100n+2n*BigInt(Math.max(0,p.modifier));
 const flow=dimensionalAscension(s,l,m),scale=dimensionalBodyScale(s,l,m);
 const release=m.proofs.includes('weave')&&scale!==null?BigInt(p.sru)*BigInt(Math.max(0,scale-flow))/3n:0n;
 const expected=scaleNativeBonus(raw,profile)*BigInt(flow)+release*BigInt(profile.condition??100)/100n;
 assert.equal(result.bonus,Number(expected));
 assert.equal(result.potentialDamage,Math.min(t.combat.damage,result.bonus+1)+result.bonus);
 assert.equal(m.sru,view(s,a,'player').dimensional.resonance.capacity);
});
import {refinedNative,scaleNativeBonus} from './native-combat-delivery.mjs';
import {dimensionalAscension,dimensionalBodyScale} from './dimensional-refinement.mjs';


import {historicalSoul} from './soul.mjs';
import {nativeEvasion} from './native-combat-delivery.mjs';
test('Soul evasion follows actual comprehension and attained perception rather than high-law workload units',()=>{
 const s=createStartingWorld({campaignId:'soul-evasion-calibration',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const a='a',m=s.souls[a],l=s.soulLaws[m.law];
 Object.assign(m,historicalSoul(s,a,{stage:2}));validate(s);
 assert.ok(l.groupedAptitude&&l.perception>=3600);
 const base=structuredClone(s);
 // Identical aptitude, anatomy, condition and earned perception; change
 // the workload unit only in this isolated read-only calculation fixture.
 base.soulLaws[m.law].groupedAptitude=false;base.soulLaws[m.law].perception=4;base.souls[a].perception=4;
 const evasion=state=>nativeEvasion(state,a,'spiritual','soul','soul');
 const expected=evasion(base);assert.ok(expected>0&&expected<30);
 assert.equal(evasion(s),expected);
 const studying=structuredClone(s);Object.assign(studying.souls[a],historicalSoul(studying,a,{stage:1}));
 studying.souls[a].perception=Math.floor(l.perception/2);validate(studying);
 const partial=structuredClone(studying);partial.soulLaws[m.law].groupedAptitude=false;partial.soulLaws[m.law].perception=4;partial.souls[a].perception=2;
 assert.equal(evasion(studying),evasion(partial));assert.ok(evasion(studying)<=expected);
 assert.equal(nativeEvasion(s,a,'spiritual','soul','soul',1),expected-1);
 const injured=structuredClone(s);injured.souls[a].coherence=50;
 assert.ok(evasion(injured)<expected);
 assert.equal(s.souls[a].perception,l.perception);validate(s);
});

import {prepareTracking} from './combat-pursuit.mjs';
test('Soul pursuit uses the same bounded learned perception as evasion',()=>{
 const s=createStartingWorld({campaignId:'soul-pursuit-calibration',playerName:'Mira',region:'elaris',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 const a='a',m=s.souls[a],l=s.soulLaws[m.law];Object.assign(m,historicalSoul(s,a,{stage:2}));validate(s);
 const b=Object.keys(s.actors).find(id=>id!==a&&s.actors[id].living);assert.ok(b);
 const route={location:s.actors[a].location,travel:{to:'elsewhere'}},target={location:route.location,context:{actorId:a,successFacts:[]},soulAccess:{form:'projection'},combat:{kind:'track',opponent:b,route:'test-route'}};
 s.targets['test-route']=route;
 // Isolated calculation fixture: actual native access is a prerequisite
 // supplied by the previous planner; no movement or trace is generated.
 const plan=state=>prepareTracking(state,{actorId:a},target,{soulAccess:{su:3}});
 assert.equal(plan(s).strength,6);
 const ordinary=structuredClone(s);ordinary.soulLaws[m.law].groupedAptitude=false;ordinary.soulLaws[m.law].perception=4;ordinary.souls[a].perception=4;
 assert.deepEqual(plan(s),plan(ordinary));
 const damaged=structuredClone(s);damaged.souls[a].integrity=50;assert.equal(plan(damaged).strength,3);
 const unready=structuredClone(s);unready.souls[a].perception--;assert.equal(plan(unready).reason,'tracking-capability');
 assert.equal(prepareTracking(s,{actorId:a},target,{}).reason,'tracking-capability');
});

import {conventionalMartialPreparationHours,conventionalGuildCurriculum,conventionalCovenantCurriculum,conventionalMysticismCurriculum} from './historical-eras.mjs';
import {martialRefinementProfiles} from './martial-refinement.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {arcaneBaseLearning} from './arcane.mjs';
import {soulBaseLearning} from './soul.mjs';
import {runicBaseLearning} from './runic-refinement.mjs';
import {dimensionalBaseLearning} from './dimensional.mjs';
import {genesisBaseLearning} from './transmutation.mjs';
import {covenantBaseLearning} from './covenant.mjs';
import {mysticismBaseLearning} from './mysticism.mjs';
import {covenantFamily} from './covenant-identity.mjs';
test('historical workload uses native preparation grades, full proof duration and no live attainment grant',ctx=>{
 const s=createStartingWorld({campaignId:'historical-native-cadence',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty:'high'});
 const l=s.martialLaws['foundation-martial'],rows=[];
 const grades=['F','E','D','C','B','A','S','SS'];
 for(const grade of grades){
  const hours=conventionalMartialPreparationHours(l,grade,undefined,s.martialTechniques);
  const gain=12*martialPreparationLearning(l,martialRefinementProfiles[grade][3]);
  let seconds=0;
  for(const [i,tissue] of ['flesh','tendon','bone','marrow','organ'].entries()){
   const t=s.targets['mc-condition-'+tissue].martial;
   seconds+=Math.ceil(l.benchmarks[tissue]/gain)*nativePreparationSeconds('martial',l,t)+s.targets['mc-prove-'+tissue].martial.seconds;
   assert.ok(Math.abs(hours[i+1]*3600-seconds)<1e-6);
  }
  assert.ok(Math.abs(hours[6]*3600-seconds-s.targets['mc-awaken'].martial.seconds)<1e-6);
  rows.push({grade,bodyFoundationHours:hours[6]});
 }
 const ml=s.mysticismLaws['foundation-mysticism'];
 for(const base of [arcaneBaseLearning,soulBaseLearning,runicBaseLearning,dimensionalBaseLearning,genesisBaseLearning,covenantBaseLearning,g=>mysticismBaseLearning(ml,g)]){
  assert.equal(base('F'),1);assert.ok(base('SS')>base('B')&&base('B')>base('F'));
 }
 assert.equal(covenantFamily('study',{subject:'world-manifestation'}),'environment');
 for(const [key,focus] of [['arcane','comprehension'],['soul','spiritual-perception'],['runic','glyph-comprehension'],['dimensional','perception'],['transmutation','regulation']]){
  const ordinary=conventionalGuildCurriculum(s,key,'F',focus),exceptional=conventionalGuildCurriculum(s,key,'SS',focus);
  assert.equal(ordinary.length,exceptional.length);assert.ok(ordinary.at(-1).hours>exceptional.at(-1).hours,key);
 }
 for(const curriculum of [g=>conventionalCovenantCurriculum(s,g,'communication',1,false,true),g=>conventionalMysticismCurriculum(s,g,'liturgy')]){
  const ordinary=curriculum('F'),exceptional=curriculum('SS');assert.ok(ordinary.at(-1).hours>exceptional.at(-1).hours);
  assert.ok(ordinary.every((x,i)=>i===0||x.hours>ordinary[i-1].hours));
 }
 validate(s);ctx.diagnostic(JSON.stringify(rows));
});
