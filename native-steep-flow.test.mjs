import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {prepareStartingWorld} from './starting-world.mjs';
import {dimensionalStudyThroughput} from './dimensional.mjs';
import {genesisStudyThroughput} from './transmutation.mjs';
import {covenantStudyThroughput} from './covenant.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
import {mysticismAscension} from './mysticism-refinement.mjs';
import {mysticismStudyThroughput} from './mysticism.mjs';
import {godhoodStudyThroughput} from './godhood.mjs';
import {arcaneStudyThroughput} from './arcane.mjs';
import {runicStudyThroughput} from './runic-refinement.mjs';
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
 const codex='living-codex-of-creation',heritage='runic-heritage-glyph-comprehension-rare';
 const m={law:'ra',order:2,study:{},patterns:{}};
 const a={knowledge:['manual'],living:{health:{hp:100},development:{potential:[{disciplines:['runic-glyph-comprehension'],profile:'C'}],constitutions:[{id:codex,nativeLaw:'runic-v1',expression:'expressed'},{id:heritage,nativeLaw:'runic-v1',expression:'expressed'}]}}};
 return {runic:{a:m},runicLaws:{ra:l},actors:{a},runicPatterns:{lamp:{law:'ra',manual:'manual',glyphs:['light-illuminate','thermal-cool']}},runicSites:{artifact:{pattern:'lamp'}},runicArtifacts:{artifact:{owner:'a',creator:'a',proven:true}},goods:{stocks:{a:{}}},targets:{}};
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
