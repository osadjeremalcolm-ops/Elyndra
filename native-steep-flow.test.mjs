import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {prepareStartingWorld} from './starting-world.mjs';
import {dimensionalBaseLearning,dimensionalStudyThroughput,dimensionalPreparationLearning} from './dimensional.mjs';
import {genesisBaseLearning,genesisStudyThroughput,genesisPreparationLearning} from './transmutation.mjs';
import {covenantStudyThroughput,covenantPreparationLearning} from './covenant.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
import {mysticismAscension} from './mysticism-refinement.mjs';
import {mysticismStudyThroughput,mysticismPreparationLearning} from './mysticism.mjs';
import {godhoodStudyThroughput,godhoodPreparationLearning} from './godhood.mjs';
import {arcaneBaseLearning,arcaneStudyThroughput,arcanePreparationLearning,arcaneCirclePrinciple} from './arcane.mjs';
import {runicBaseLearning,runicStudyThroughput,runicPreparationLearning,runicOrderStudy} from './runic-refinement.mjs';
import {soulBaseLearning,soulPreparationLearning,soulStudyThroughput} from './soul.mjs';
import {soulStudyAt} from './soul-refinement.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {conventionalMartialPreparationHours,conventionalCovenantCurriculum,conventionalMysticismCurriculum} from './historical-eras.mjs';
const s={embodiedAscension:true};
const first=o=>Object.values(o)[0];
function increasing(requirements, factor, offset=1, report){
 for(const base of [4,24,128,1280]){
  let previous=0,total=0;const hours=[];
  for(const [i,need] of requirements.entries()){
   const gain=Math.floor(base*factor(i+offset));
   assert.ok(Number.isSafeInteger(gain)&&gain>0);
   const effort=need/gain;
   assert.ok(effort>previous,JSON.stringify({i,base,need,gain,effort,previous}));
   previous=effort;
   const h=Math.ceil(effort)/30;total+=h;hours.push(Math.round(h));
  }
  if(report)report({reference:'normalized initial gain per 120-second study session; not complete advancement',baseGain:base,milestoneHours:hours,totalHours:Math.round(total)});
 }
}
const body=(n,root)=>({proofs:Array(n).fill('attained'),open:[root],patron:'patron'});
test('comparable steep native study stays increasingly demanding at fixed aptitude and environment',ctx=>{
 const report=discipline=>v=>ctx.diagnostic(JSON.stringify({discipline,...v}));
 const w=spatialLifeFoundation({progressionDifficulty:'high'}),f=faithFoundation({progressionDifficulty:'high'});
 const d=first(w.dimensionalLaws),g=first(w.transmutationLaws),c=first(f.covenantLaws);
 increasing(Object.values(d.studyRequirements),n=>dimensionalStudyThroughput(s,d,body(n,'nucleus-1')),1,report('Dimensional'));
 increasing(Object.values(g.studyRequirements),n=>genesisStudyThroughput(s,g,body(n,'genesis-core')),1,report('Genesis'));
 increasing(Object.values(c.studyRequirements),n=>covenantStudyThroughput(s,c,body(n,'core')),1,report('Covenant'));
 const world=prepareStartingWorld({campaignId:'steep-flow',foundation:'authored'}).state;
 const m=first(world.mysticismLaws),v=first(world.divineFirmamentLaws);
 increasing(m.liturgyRequirements,n=>mysticismStudyThroughput(s,m,body(n,'vessel')),0,report('Mysticism'));
 increasing(v.alignmentRequirements,n=>godhoodStudyThroughput(s,v,body(n,'spark')),0,report('Godhood'));
 const h=heritageFoundation({progressionDifficulty:'high'}),a=first(h.arcaneLaws),r=first(h.runicLaws);
 increasing(Array.from({length:21},(_,i)=>Math.round(a.mastery*a.masteryGrowth**i)),n=>arcaneStudyThroughput(s,a,{circle:n,open:['core']}),0,report('Arcane reference mastery'));
 increasing(Array.from({length:16},(_,i)=>Math.round(r.mastery*r.masteryGrowth**i)),n=>runicStudyThroughput({...s,runic:{a:{order:n}}},'a',r),0,report('Runic reference mastery'));
});
test('late study alone remains substantial for an exceptional practitioner after earned throughput',ctx=>{
 const world=prepareStartingWorld({campaignId:'late-study',foundation:'authored'}).state;
 const a=first(world.arcaneLaws),r=first(world.runicLaws),soul=first(world.soulLaws);
 const d=first(world.dimensionalLaws),g=first(world.transmutationLaws),v=first(world.divineFirmamentLaws);
 // A scale check on the final five milestones only. Count successful work
 // at the preceding rank. No inheritance, extra facilities, failures or
 // waiting. Exclude optional work, spell practice and infrastructure here.
 const hours=(system,l,kind,effort,units,rate)=>{
  const seconds=nativePreparationSeconds(system,l,{kind,effort,amount:effort,seconds:1});
  const gain=Math.floor(effort*rate);
  assert.ok(Number.isSafeInteger(units)&&units>0&&gain>0,system);
  return Math.ceil(units/gain)*seconds/3600;
 };
 const tail=(length,measure)=>Array.from({length:5},(_,i)=>measure(length-5+i));
 const fromCumulative=values=>tail(values.length,i=>values[i]-values[i-1]);
 const spatial=(id,l,root,aptitude,learning,flow)=>{
  const costs=Object.values(l.studyRequirements);
  return tail(costs.length,i=>hours(id,l,'study',4,costs[i],learning(l,aptitude,0,i+1)*flow(world,l,body(i+1,root))));
 };
 const arcane=arcaneBaseLearning('SS'),runic=runicBaseLearning('SS'),spirit=soulBaseLearning('SS');
 const series={
  martial:fromCumulative(conventionalMartialPreparationHours(first(world.martialLaws),'SS',undefined,world.martialTechniques)),
  arcane:tail(20,i=>hours('arcane',a,'study-principle',6,a.principles[arcaneCirclePrinciple(a,i+1)].study,
   arcanePreparationLearning(a,arcane,arcane,i)*arcaneStudyThroughput(world,a,{circle:i,open:['core']}))),
  runic:tail(r.maxOrder,i=>hours('runic',r,'study-glyph',4,r.glyphs[runicOrderStudy(r,i+1)].study,
   runicPreparationLearning(r,runic,1,0,i)*runicStudyThroughput({runic:{artisan:{order:i}}},'artisan',r))),
  soul:tail(18,i=>hours('soul',soul,'study-refinement',6,soulStudyAt(soul,'refinement',i+1)-soulStudyAt(soul,'refinement',i),
   soulPreparationLearning(soul,spirit,0,i)*soulStudyThroughput(world,soul,body(i,'core'),'refinement'))),
  dimensional:spatial('dimensional',d,'nucleus-1',dimensionalBaseLearning('SS'),dimensionalPreparationLearning,dimensionalStudyThroughput),
  genesis:spatial('transmutation',g,'genesis-core',genesisBaseLearning('SS'),genesisPreparationLearning,genesisStudyThroughput),
  covenant:fromCumulative(conventionalCovenantCurriculum(world,'SS',undefined,1,false,true).map(x=>x.hours)),
  mysticism:fromCumulative(conventionalMysticismCurriculum(world,'SS').map(x=>x.hours)),
  godhood:tail(v.maxRank,i=>hours('godhood',v,'refine-firmament',4,v.alignmentRequirements[i],
   godhoodPreparationLearning(v,8,i)*godhoodStudyThroughput(world,v,body(i,'spark'))))
 };
 for(const [system,steps] of Object.entries(series)){
  assert.ok(steps.every((v,i)=>Number.isFinite(v)&&v>(steps[i-1]??0)),JSON.stringify({system,steps}));
  const total=steps.reduce((a,b)=>a+b,0);
  // Loose workload bounds detect a return to single-digit years or
  // double compounding. They are never consulted when resolving play.
  assert.ok(total>150_000&&total<750_000,JSON.stringify({system,total}));
  assert.ok(total-steps.at(-1)>60_000,system);
  ctx.diagnostic(JSON.stringify({system,lastFiveHours:steps.map(Math.round)}));
 }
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


import {prepareIdentity,applyIdentity} from './runic-identity.mjs';
import {prepareRunicTrial,applyRunicTrial,refinedStudyGain} from './runic-refinement.mjs';
function appliedRunicState(){
 const l=structuredClone(first(heritageFoundation({progressionDifficulty:'high'}).runicLaws));
 const material='continental-inscription-plate',integrity=l.materials[material].durability;
 const codex='living-codex-of-creation',heritage='runic-heritage-glyph-comprehension-rare';
 const m={law:'ra',order:2,study:{},patterns:{}};
 const a={knowledge:['manual'],living:{health:{hp:100},development:{potential:[{disciplines:['runic-glyph-comprehension'],profile:'C'}],constitutions:[{id:codex,nativeLaw:'runic-v1',expression:'expressed'},{id:heritage,nativeLaw:'runic-v1',expression:'expressed'}]}}};
 return {runic:{a:m},runicLaws:{ra:l},actors:{a},runicPatterns:{lamp:{law:'ra',material,manual:'manual',glyphs:['light-illuminate','thermal-cool']}},runicSites:{artifact:{pattern:'lamp'}},runicArtifacts:{artifact:{owner:'a',creator:'a',proven:true,integrity}},goods:{stocks:{a:{}}},targets:{}};
}
test('non-congenital codex study retains earned order efficiency but commits whole glyph insight only',()=>{
 const s=appliedRunicState(),m=s.runic.a,l=s.runicLaws.ra,q={actorId:'a'},t={runic:{law:'ra',kind:'study-codex',subject:'lamp',seconds:120,dc:1}};
 const p=prepareIdentity(s,q,t,l,m);assert.equal(p.reason,undefined);assert.equal(p.action.cost,3);
 const raw=refinedStudyGain(s,'a',l,'study-codex',1,3);
 assert.ok(!Number.isInteger(raw));
 applyIdentity(s,q,p,true);
 for(const k of s.runicPatterns.lamp.glyphs){assert.equal(m.study[k],Math.floor(raw));assert.ok(Number.isSafeInteger(m.study[k]));}
 assert.equal(m.order,2);assert.deepEqual(m.patterns,{});
});
test('finite applied Runic research uses attained order and inherited comprehension without granting a pattern or order',()=>{
 const s=appliedRunicState(),m=s.runic.a,l=s.runicLaws.ra,q={actorId:'a',intent:'attempt',targetId:'trial'},t={context:{actorId:'a',uses:1},progress:0,runicUse:{site:'artifact'},runicTrial:{glyph:'precision-1',intensity:2}};
 s.targets.trial=t;const p=prepareRunicTrial(s,q,t),raw=2*refinedStudyGain(s,'a',l,'study-glyph',1,3);
 assert.equal(p.gain,Math.floor(raw));assert.ok(Number.isSafeInteger(p.gain));
 const worn=structuredClone(s);worn.runicArtifacts.artifact.integrity/=2;
 const reduced=prepareRunicTrial(worn,q,worn.targets.trial);
 assert.ok(reduced.gain>0&&reduced.gain<p.gain);
 const old=structuredClone(s);delete old.runicLaws.ra.masteryGrowth;
 assert.equal(prepareRunicTrial(old,q,old.targets.trial).gain,16);
 assert.ok(p.gain>16);
 const novice=structuredClone(s);novice.runic.a.order=0;assert.equal(prepareRunicTrial(novice,q,novice.targets.trial).reason,'runic-capability');
 assert.equal(applyRunicTrial(s,q,p,true),null);
 t.context.uses=0;t.progress=1;assert.equal(applyRunicTrial(s,q,p,true).gain,p.gain);assert.equal(m.study['precision-1'],p.gain);assert.equal(m.order,2);assert.deepEqual(m.patterns,{});assert.equal(prepareRunicTrial(s,q,t).reason,'runic-capability');
 const near=appliedRunicState();near.targets.trial={...structuredClone(t),progress:0};const n=near.runic.a;n.study['precision-1']=near.runicLaws.ra.glyphs['precision-1'].study-2;
 const receipt=applyRunicTrial(near,q,p,false,{total:9,dc:10});assert.equal(receipt.gain,1);assert.equal(receipt.learnedFromFailure,true);assert.equal(n.study['precision-1'],near.runicLaws.ra.glyphs['precision-1'].study-1);assert.equal(applyRunicTrial(near,q,p,false,{total:9,dc:10,interrupted:true}),null);
});

test('mature resonance and sacred circulation reduce actual marginal study effort without flattening advancement',ctx=>{
 const c=first(faithFoundation({progressionDifficulty:'high'}).covenantLaws),world=prepareStartingWorld({campaignId:'sacred-resonance-calibration',foundation:'authored'}).state,m=first(world.mysticismLaws);
 for(const [discipline,l,requirements,fn,flow,root,offset] of [
  ['Covenant',c,Object.values(c.studyRequirements),covenantStudyThroughput,covenantAscension,'core',1],
  ['Mysticism',m,m.liturgyRequirements,mysticismStudyThroughput,mysticismAscension,'vessel',0]
 ]){
  for(const base of [4,24,128,1280]){
   let prior=0,oldHours=0,newHours=0;
   for(const [i,need] of requirements.entries()){
    const b=body(i+offset,root),gain=Math.floor(base*fn(s,l,b)),old=Math.floor(base*Math.sqrt(flow(s,l,b))),effort=need/gain;
    assert.ok(effort>prior);assert.ok(gain>=old);if(i===0)assert.equal(gain,old);
    oldHours+=Math.ceil(need/old)/30;newHours+=Math.ceil(effort)/30;prior=effort;
   }
   assert.ok(newHours<oldHours*0.65&&newHours>oldHours*0.35);
   ctx.diagnostic(JSON.stringify({discipline,baseGain:base,oldHours:Math.round(oldHours),newHours:Math.round(newHours)}));
  }
 }
});

test('earned native preparation helps ordinary specialists without flattening marginal difficulty or exceptional aptitude',ctx=>{
 const world=prepareStartingWorld({campaignId:'acquired-native-study',foundation:'authored'}).state;
 const a=world.arcaneLaws['foundation-arcane'],r=world.runicLaws['foundation-runic'],so=world.soulLaws['foundation-soul'],d=world.dimensionalLaws['foundation-dimensional'],g=world.transmutationLaws['foundation-transmutation'],c=world.covenantLaws['foundation-covenant'];
 const my=world.mysticismLaws['foundation-mysticism'],gd=world.divineFirmamentLaws['foundation-godhood'];
 const cases=[
 ['Arcane',Array.from({length:21},(_,i)=>Math.round(a.mastery*a.masteryGrowth**i)),(v,i,earned)=>arcanePreparationLearning(a,v,v,earned?i:0)*arcaneStudyThroughput(world,a,{circle:i,open:['core']})],
 ['Runic',Array.from({length:16},(_,i)=>Math.round(r.mastery*r.masteryGrowth**i)),(v,i,earned)=>runicPreparationLearning(r,v,v,0,earned?i:0)*runicStudyThroughput({...world,runic:{a:{order:i}}},'a',r)],
 ['Soul',so.refinementRequirements.map((v,i)=>v-(so.refinementRequirements[i-1]??0)),(v,i,earned)=>soulPreparationLearning(so,v,0,earned?i+7:7)*soulStudyThroughput(world,so,body(i+7,'seed-1'),'refinement')],
 ['Dimensional',Object.values(d.studyRequirements),(v,i,earned)=>dimensionalPreparationLearning(d,v,0,earned?i+1:1)*dimensionalStudyThroughput(world,d,body(i+1,'nucleus-1'))],
 ['Genesis',Object.values(g.studyRequirements),(v,i,earned)=>genesisPreparationLearning(g,v,0,earned?i+1:1)*genesisStudyThroughput(world,g,body(i+1,'genesis-core'))],
 ['Covenant',Object.values(c.studyRequirements),(v,i,earned)=>covenantPreparationLearning(c,v,0,earned?i+1:1)*covenantStudyThroughput(world,c,body(i+1,'core'))],
 ['Mysticism',my.liturgyRequirements,(v,i,earned)=>mysticismPreparationLearning(my,v,0,earned?i:0)*mysticismStudyThroughput(world,my,body(i,'vessel'))],
 ['Godhood',gd.alignmentRequirements,(v,i,earned)=>godhoodPreparationLearning(gd,v,earned?i:0)*godhoodStudyThroughput(world,gd,body(i,'spark'))]
 ];
 for(const [discipline,needs,rate] of cases){
  const totals=[];
  const aptitudes=discipline==='Mysticism'?[1,1.5,2,2.5,3,4,5.5,7]:discipline==='Godhood'?[1,1.5,2,2.5,3,4,6,8]:discipline==='Runic'?[1,2,3,4,6,8,12,16]:['Dimensional','Genesis','Covenant'].includes(discipline)?[1,2,3,4,6,9,14,20]:[1,2,3,5,8,12,20,32];
  for(const aptitude of aptitudes){
   let old=0,now=0,prior=0;
   for(const [i,need] of needs.entries()){
    const previous=Math.floor(4*rate(aptitude,i,false)),gain=Math.floor(4*rate(aptitude,i,true));
    assert.ok(gain>=previous&&gain>0);if(i===0)assert.equal(gain,previous);
    const sessions=need/gain;
    assert.ok(sessions>prior,JSON.stringify({discipline,aptitude,i,sessions,prior}));
    prior=sessions;old+=Math.ceil(need/previous)/30;now+=Math.ceil(sessions)/30;
   }
   totals.push({aptitude,previous:Math.round(old),revised:Math.round(now),ratio:now/old});
  }
  assert.ok(totals[0].ratio<totals.at(-1).ratio);
  assert.ok(totals[0].revised>totals.at(-1).revised*5);
  ctx.diagnostic(JSON.stringify({discipline,reference:'four-effort native preparation only; no recovery or breakthrough',totals}));
 }
 assert.equal(arcanePreparationLearning({...a,masteryGrowth:undefined},1,1,20),1);
 assert.equal(runicPreparationLearning({...r,masteryGrowth:undefined},1,1,0,15),1);
 assert.equal(soulPreparationLearning({...so,perception:3600},1,0,18),1);
 assert.equal(dimensionalPreparationLearning({...d,studyRequirements:undefined},1,0,19),1);
 assert.equal(genesisPreparationLearning({...g,studyRequirements:undefined},1,0,17),1);
 assert.equal(covenantPreparationLearning({...c,studyRequirements:undefined},1,0,15),1);
 assert.equal(mysticismPreparationLearning({...my,liturgyRequirements:[1800]},1,0,17),1);
 assert.equal(godhoodPreparationLearning({...gd,alignmentRequirements:[2400]},1,15),1);
});
