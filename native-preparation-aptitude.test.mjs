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
import {validate,view,resolve,inspectCombatComposition} from './engine.mjs';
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

import {ordinaryHuman} from './living-actor.mjs';
import {intrinsicDurability} from './native-durability.mjs';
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

import {historicalPracticeHours,historicalGuildMartialRealm,historicalSpatialRoute,historicalGuildCurriculum,conventionalMartialPreparationHours,conventionalGuildCurriculum,conventionalCovenantCurriculum,conventionalMysticismCurriculum} from './historical-eras.mjs';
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
  const atProof=[28800,57600,97920,161280,253440];
  let seconds=0,full=0;
  for(const [i,tissue] of ['flesh','tendon','bone','marrow','organ'].entries()){
   const t=s.targets['mc-condition-'+tissue].martial;
   const duration=nativePreparationSeconds('martial',l,t),proof=s.targets['mc-prove-'+tissue].martial.seconds;
   seconds+=Math.ceil(atProof[i]/gain)*duration+proof;
   full+=Math.ceil(l.benchmarks[tissue]/gain)*duration+proof;
   assert.ok(Math.abs(hours[i+1]*3600-seconds)<1e-6);
  }
  assert.ok(Math.abs(hours[6]*3600-full-s.targets['mc-awaken'].martial.seconds)<1e-6);
  const route=historicalSpatialRoute(s,s.dimensionalAnchors['continental-spatial-anchor-valedorn'].location);
  assert.equal(route.anchors.length,2);
  const curricula={martial:hours};
  for(const system of ['soul','arcane','runic','dimensional','transmutation']){
   curricula[system]=[0,...conventionalGuildCurriculum(s,system,grade,undefined,route).map(e=>e.hours)];
  }
  // These two estimates are conditional on independent permissions and
  // rites. They describe personal preparation only, never a live grant.
  curricula.covenant=[0,...conventionalCovenantCurriculum(s,grade,undefined,1,false,true).map(e=>e.hours)];
  curricula.mysticism=[0,...conventionalMysticismCurriculum(s,grade).map(e=>e.hours)];
  for(const [system,series] of Object.entries(curricula))for(let i=2;i<series.length;i++){
   const step=series[i]-series[i-1],prior=series[i-1]-series[i-2];
   assert.ok(step>prior,JSON.stringify({grade,system,stage:i,step,prior}));
  }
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

test('a young prodigy can surpass a working lifetime while remaining well below world-scale power',()=>{
 const s=createStartingWorld({campaignId:'earned-careers',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'soul'}});
 const l=s.martialLaws['foundation-martial'],techniques=s.martialTechniques;
 const practice=(grade,hours)=>({
  martial:historicalGuildMartialRealm(l,grade,hours,24,undefined,techniques),
  arcane:historicalGuildCurriculum(s,'arcane',grade,hours).circle,
  soul:historicalGuildCurriculum(s,'soul',grade,hours).stage,
  covenant:conventionalCovenantCurriculum(s,grade,undefined,1,false,true).filter(x=>x.hours<=hours).length,
  mysticism:conventionalMysticismCurriculum(s,grade).filter(x=>x.hours<=hours).length
 });
 // Each entry is a separately dedicated specialist. Conditional studies
 // still cannot confer pact consent, a patron, or a higher local route.
 const career=historicalPracticeHours(40,{}),intensive=10*365*4;
 const veteran=practice('B',career),peer=practice('B',intensive),prodigy=practice('SS',intensive);
 assert.deepEqual(veteran,{martial:13,arcane:12,soul:10,covenant:8,mysticism:10});
 const limits={martial:23,arcane:19,soul:16,covenant:14,mysticism:16};
 for(const key of Object.keys(limits)){
  assert.ok(veteran[key]<=peer[key]&&peer[key]<prodigy[key],key);
  assert.ok(prodigy[key]<limits[key]-2,key);
 }
 assert.equal(historicalGuildMartialRealm(l,'SS',0,24,undefined,techniques),0);
 assert.equal(s.arcane?.a,undefined);
 assert.equal(s.souls.a.proofs.length,0);
});

test('funded spells and spatial defence follow actual training, access and disparity at three work budgets',ctx=>{
 const exchanges=[];
 for(const [hours,circle,attainment] of [[100,4,4],[400,8,7],[3000,11,7]]){
  const base=createStartingWorld({campaignId:'weave-lance',region:'valedorn',playerName:'Witness',creation:{origin:'commoner',discipline:'soul'}});
  const anchor='continental-spatial-anchor-valedorn',location=base.dimensionalAnchors[anchor].location,route=historicalSpatialRoute(base,location);
  const mage='mage',weaver='weaver',facts=['fact-mage','fact-weaver'];
  const inputs={actors:{},entities:{},facts:{},lifecycles:{},historicalAttainment:{}};
  for(const [id,system] of [[mage,'arcane'],[weaver,'dimensional']]){
   const fact='fact-'+id,native=historicalGuildCurriculum(base,system,'B',hours,Infinity,undefined,route);
   const known=id===mage?native.learnedSpells.map(k=>base.arcaneSpells[k].manual):native.anchors.map(k=>base.dimensionalAnchors[k].fact);
   inputs.actors[id]={controller:'world',location,attribute:75,proficiency:2,mana:100,knowledge:[...new Set([...facts,...known.filter(Boolean)])],living:ordinaryHuman(id),agency:{personality:{ambition:55,diligence:70,caution:55,compassion:60,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true}};
   inputs.entities[id]={kind:'person',name:id,summary:'Local practitioner '+id,links:[{kind:'actor',id}]};
   inputs.facts[fact]={entityId:id,text:'Trained in '+system,kind:'fact',discovery:'narrative'};
   inputs.lifecycles[id]={ageSeconds:40*31536000};
   inputs[system+'Enroll']={[id]:{law:'foundation-'+system,talent:{group:system,disciplines:[system],profile:'B'}}};
   if(id===weaver)native.sru=40;
   inputs.historicalAttainment[id]={fact,native:{[system]:native}};
  }
  const q={campaignId:base.campaignId,rulesVersion:base.rulesVersion,requestId:'history',expectedRevision:base.revision,intent:'gm-register',inputs};
  const result=resolve(base,q,'gm');assert.equal(result.result.status,'committed',JSON.stringify(result.result));
  const s=result.state;validate(s);
  // A historical proof of sustained magic is not a present sustaining action.
  const spells=inputs.historicalAttainment[mage].native.arcane.learnedSpells;
  const spell=spells.findLast(k=>!s.arcaneSpells[k].sustained);
  const weave={anchor,application:'weave',investment:2};
  const guard={spatialCast:{...weave,against:'magical'}},cast={arcaneCast:{spell,application:'heat',investment:2,opponent:weaver,tempo:'committed'}};
  const reply={spatialCast:{...weave,opponent:mage,tempo:'committed'}};
  assert.equal(s.arcane[mage].circle,circle);assert.equal(s.dimensional[weaver].proofs.length,attainment);
  assert.equal(s.dimensional[weaver].open.some(k=>k.startsWith('boundary-')),attainment===7);
  if(circle===8){
   assert.notEqual(spell,spells.at(-1));
   const sustained={arcaneCast:{...cast.arcaneCast,spell:spells.at(-1),investment:1}};
   assert.equal(inspectCombatComposition(s,mage,'gm',sustained).ready,false);
  }
  const resistance=intrinsicDurability(s,weaver).magical;
  assert.ok(resistance>0);
  const worn=structuredClone(s);worn.dimensional[weaver].integrity=Math.floor(s.dimensional[weaver].integrity/2);
  assert.ok(intrinsicDurability(worn,weaver).magical<resistance);
  if(attainment===4){
   const prior=structuredClone(s);
   Object.assign(prior.dimensional[weaver],historicalDimensional(prior,weaver,{attainment:3,anchors:[anchor]}));
   assert.equal(intrinsicDurability(prior,weaver).magical,undefined);
   assert.equal(inspectCombatComposition(prior,weaver,'gm',guard).ready,false);
   assert.equal(inspectCombatComposition(s,weaver,'gm',{spatialCast:{...guard.spatialCast,investment:3}}).ready,false);
   const spent=structuredClone(s);spent.dimensional[weaver].sru=9;
   assert.equal(inspectCombatComposition(spent,weaver,'gm',guard).reason,'spatial-resonance');
   const exhausted=structuredClone(s);exhausted.dimensional[weaver].strain=s.dimensionalLaws['foundation-dimensional'].strain-3;
   assert.equal(inspectCombatComposition(exhausted,weaver,'gm',guard).reason,'dimensional-strain');
  }
  let state=s;
  const act=(actorId,choice)=>{
   const before=state,plan=inspectCombatComposition(before,actorId,'gm',choice);
   assert.ok(plan.ready,JSON.stringify(plan));
   if(choice===guard)assert.ok(plan.preparedCounter.capacity>0);
   else assert.equal(plan.preparedCounter,undefined,'opposing counter is private until contact');
   const request={campaignId:before.campaignId,rulesVersion:before.rulesVersion,expectedRevision:before.revision,
    requestId:'engage-'+before.revision,actorId,intent:plan.intent,targetId:plan.targetId,inputs:plan.inputs};
   const out=resolve(before,request,'gm');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));state=out.state;
   assert.deepEqual(resolve(state,request,'gm').result,out.result);
   assert.equal(state.time-before.time,plan.seconds);
   assert.equal(before.actors[actorId].mana-state.actors[actorId].mana,plan.expenditure.find(x=>x.resource==='mana').amount);
   if(actorId===weaver){
    assert.equal(before.dimensional[weaver].sru-state.dimensional[weaver].sru,10);
    assert.equal(state.dimensional[weaver].strain-before.dimensional[weaver].strain,4);
   }
   validate(state);return out.result.combat;
  };
  const defence=act(weaver,guard),hit=act(mage,cast),answer=act(weaver,reply);
  assert.ok(hit.counter.absorbed>0&&hit.counter.absorbed<=defence.counter.capacity);
  assert.ok(hit.intrinsicProtection.absorbed>0&&hit.damage>0);
  assert.equal(hit.counter.absorbed+hit.intrinsicProtection.absorbed+hit.damage,hit.impact.output);
  if(attainment===4){
   assert.ok(hit.intrinsicProtection.dispersed>0&&answer.opening&&answer.damage>0);
   assert.equal(state.dimensional[weaver].proofs.includes('fold'),false);
  }
  const hp=s.actors[weaver].living.health.hp;
  assert.equal(state.actors[weaver].living.health.hp,hp-hit.damage);
  exchanges.push({hours,spell,hp,resistance,impact:hit.impact,reply:answer.impact??null});
 }
 // The two-anchor local course ends at Boundary. Additional hours alone
 // cannot fabricate a pocket or keep pace with further earned Circles.
 const [early,matched,outgrown]=exchanges;
 assert.ok(early.impact.delivered<early.hp/2&&matched.impact.delivered<matched.hp/2);
 assert.equal(matched.resistance,outgrown.resistance);
 assert.equal(matched.impact.guardAndCover,outgrown.impact.guardAndCover);
 assert.ok(outgrown.impact.delivered>outgrown.hp/2);
 ctx.diagnostic(JSON.stringify(exchanges));
});
