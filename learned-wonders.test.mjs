import {understand} from './lineage-test-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,validate,nativeProgressionOptions} from './engine.mjs';
import {liveArcaneSetup,gm,q,step} from './arcane-test-fixture.mjs';
import {arcaneHeritage} from './arcane-identity.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {runicHeritage,withRunicIdentity} from './runic-identity.mjs';
import {registerRunic,candidateRunicLaw,prepareRunic,applyRunic} from './runic.mjs';
import {soulHeritage} from './soul-identity.mjs';
import {registerSoul,candidateSoulLaw,prepareSoul,applySoul,soulTransformationKinds} from './soul.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {wonder,wonderActions,validateWonder} from './learned-wonders.mjs';

const sets={arcane:arcaneHeritage(),soul:soulHeritage(2),runic:runicHeritage()};
const higher=key=>Object.keys(sets[key].inheritanceCatalog).filter(id=>['heavenly','divine','supreme'].includes(sets[key].inheritanceCatalog[id].grade));
function origin(key,id){
 const {lineage,nativeLaw}=sets[key].inheritanceCatalog[id],living=ordinaryHuman('Apprentice');
 living.development={ancestry:{lineages:[lineage]},constitutions:[{id,lineage,nativeLaw,origin:'inherited',expression:'dormant'}],potential:[]};
 return {time:0,actors:{a:{living,knowledge:[],location:'yard',mana:100}},inheritanceCatalog:sets[key].inheritanceCatalog};
}
function fixture(key,id){
 const s=key==='arcane'?liveArcaneSetup('SS',{trait:id,focus:'mana-architecture',evolution:2,steep:true}):origin(key,id);
 if(key==='soul'){
  const l={...candidateSoulLaw(2),traits:sets.soul.traits,aptitudes:true,groupedAptitude:true,perception:3600,resonance:3900,refinement:7200};
  registerSoul(s,{soulLaws:{l},soulEnroll:{a:{law:'l',focus:'spiritual-perception',talent:{group:'soul',disciplines:['soul'],profile:'A'}}}});
 }
 if(key==='runic'){
  const l=withRunicIdentity(candidateRunicLaw(2));l.groupedAptitude=true;l.mastery=960;
  l.materials.stone={durability:150};l.cores.stone={capacity:200,throughput:25};
  for(const g of Object.values(l.glyphs))g.study=200;
  registerRunic(s,{runicLaws:{l},runicEnroll:{a:{law:'l',talent:'A',focus:'glyph-comprehension'}}});
 }
 const m=s[key==='soul'?'souls':key].a,l=s[key+'Laws'][m.law];
 const c=s.actors.a.living.development.constitutions[0],t=(l.identity??l).traits[id];
 return {s,m,l,c,t};
}
// Local owner fixtures isolate the proof predicates. The transaction test
// below starts from an untrained person and uses genuine registration.
function trial(key,{s,m,l}){
 const actor=s.actors.a;actor.knowledge=['fact-manual','second','third'];
 if(key==='arcane'){
  m.circle=3;m.stability=60;m.barrier={remaining:64,until:s.time+100};
  m.open=['core','channel-1','junction-1','affinity-1','formation-1','channel-2','formation-2'];
  for(const k of ['flame','water','lance','focus','extend'])m.study[k]=l.principles[k].study;
  for(const k of ['spell-1','spell-2','spell-3'])m.spells[k]={proven:k!=='spell-3',practice:0};
 }else if(key==='runic'){
  m.order=4;
  const a=['thermal-warm','precision-1'],b=['thermal-warm','light-illuminate'],c=[...b,'precision-1'];
  s.runicPatterns={};s.runicSites={};s.runicArtifacts={};
  for(const [key,glyphs] of Object.entries({a,b,c})){
   s.runicPatterns[key]={law:m.law,glyphs,material:'stone',core:'stone'};
   m.patterns[key]=25;
   if(key==='c')continue;
   s.runicSites[key]={pattern:key,location:'yard'};
   s.runicArtifacts[key]={proven:true,owner:'a',creator:'a',integrity:75,charge:10};
  }
  s.runicPatterns.d={law:m.law,glyphs:['thermal-cool'],material:'stone',manual:'fact-manual'};
  for(const k of [...c,'precision-2'])m.study[k]=l.glyphs[k].study;
 }else{
  m.proofs=soulTransformationKinds.slice(0,7);m.su=12;m.essence=20;m.coherence=18;
  m.open=['seed-1',...['facet','channel','node','anchor'].flatMap(f=>Array.from({length:8},(_,i)=>f+'-'+(i+1)))];
  m.perception=l.perception;m.resonance=l.resonance;
 }
}
const native={arcane:[prepareArcane,applyArcane],runic:[prepareRunic,applyRunic],soul:[prepareSoul,applySoul]};
test('Every upper wonder has independent evidence, live scaling and a payable native action',()=>{
 const names=new Set(),conditions=new Set();
 for(const key of Object.keys(sets)){
  for(const id of higher(key)){
   const x=fixture(key,id),{s,m,l,c,t}=x,read=()=>wonder(s,'a',key,c,m,l,t);
   assert.equal(read().met,false,id);
   assert.equal(wonderActions(s,'a').length,0);
   const weak=read().scale;
   trial(key,x);
   const strong=read();
   assert.ok(strong.met,id);assert.ok(strong.scale.power>weak.power,id);
   names.add(strong.name);conditions.add(strong.condition);
   c.expression='expressed';
   const [prepare,apply]=native[key],{target}=wonderActions(s,'a')[0],q={actorId:'a'};
   assert.throws(()=>validateWonder(l,key,{...target[key],amount:1}),/invalid personal wonder/);
   c.expression='dormant';assert.ok(prepare(s,q,target).reason,id);
   c.expression='expressed';
   if(key==='soul'){m.integrity=85;m.consciousness=65;}
   const plan=prepare(s,q,target);
   assert.ok(plan.wonder,id+': '+plan.reason);
   const failed=structuredClone(s),result=apply(failed,q,plan,false);
   assert.equal(result.wonder.effect,undefined);
   if(key==='soul')assert.equal(failed.souls.a.su,m.su-target.soul.su);
   const before=structuredClone(s);
   const successful=apply(s,q,plan,true);
   assert.equal(successful.wonder.name,strong.name);assert.notDeepEqual(s,before,id);
   if(key==='soul')assert.ok(m.essence<=before.souls.a.essence&&m.consciousness<=m.integrity);
  }
 }
 assert.equal(names.size,33);assert.equal(conditions.size,33);
});
test('Moon-Tide Reversal spends stability in one resolved transaction and obeys replay',()=>{
 const trait='arcane-heritage-mana-architecture-heavenly';
 let s=liveArcaneSetup('SS',{trait,focus:'mana-architecture',evolution:2,steep:true});
 s=step(s,'ignite');
 assert.equal(resolve(s,q(s,'express'),'player').result.status,'rejected');
 for(const k of ['channel-1','node-1','junction-1'])s=step(s,k);
 assert.equal(s.lineageAwareness.a[trait].last.route,'natural');
 assert.equal(nativeProgressionOptions(s,'a','player').some(x=>x.kind==='invoke-arcane-wonder'),false);
 s=understand(s,trait);
 const option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='invoke-arcane-wonder');
 assert.equal(option.label,'Moon-Tide Reversal');
 assert.ok(option.expenditure.some(e=>e.resource==='stability'&&e.amount===2));
 const {target}=wonderActions(s,'a')[0];
 s=gm(s,{targets:{reversal:target}}).state;
 const request=q(s,'reversal'),r=resolve(s,request,'player');
 assert.equal(r.result.status,'committed');assert.ok(r.result.success);
 assert.equal(r.state.arcane.a.stability,s.arcane.a.stability-2);
 assert.equal(r.result.manaDelta,r.result.arcaneCultivation.wonder.effect.mana);
 assert.ok(r.result.manaDelta>0);
 assert.equal(r.state.time-s.time,18);
 const replay=resolve(r.state,request,'player');
 assert.equal(replay.state.revision,r.state.revision);assert.equal(replay.state.arcane.a.stability,r.state.arcane.a.stability);
 validate(r.state);
});

test('A maker may mend the local substrate, but cannot move charge or repair through a sale, host or broken plate',()=>{
 const id='origin-material-vessel',x=fixture('runic',id),{s,c}=x;
 trial('runic',x);c.expression='expressed';
 const {target}=wonderActions(s,'a')[0],q={actorId:'a'},piece=s.runicArtifacts.b;
 const before=structuredClone(s),plan=prepareRunic(s,q,target);
 assert.deepEqual(s,before);
 assert.equal(plan.wonder.effect.artifacts.length,2);
 assert.ok(plan.action.cost>0);
 for(const change of [{owner:'buyer'},{integrity:0},{creator:'other'},{proven:false}]){
  const tmp=structuredClone(s);Object.assign(tmp.runicArtifacts.b,change);
  assert.deepEqual(prepareRunic(tmp,q,target).wonder.effect.artifacts.map(x=>x.site),['a']);
 }
 s.runicSites.b.host='patient';s.runicSites.a.location='away';
 assert.ok(prepareRunic(s,q,target).reason);assert.equal(piece.integrity,75);
});
test('No unearned transformation, free essence or revival through a Soul wonder',()=>{
 const id='eternal-lotus',x=fixture('soul',id),{s,m,c}=x;
 trial('soul',x);c.expression='expressed';m.integrity=85;m.consciousness=55;
 const {target}=wonderActions(s,'a')[0],q={actorId:'a'};
 const old=structuredClone(m),plan=prepareSoul(s,q,target);
 const result=applySoul(s,q,plan,true);
 assert.equal(result.essenceDelta,-3);assert.equal(result.suDelta,-3);
 assert.deepEqual(m.proofs,old.proofs);assert.ok(m.integrity>old.integrity&&m.integrity<=100);
 assert.ok(m.consciousness>old.consciousness&&m.consciousness<=m.integrity);
 m.essence=0;assert.ok(prepareSoul(s,q,target).reason);
 m.essence=10;m.consciousness=0;assert.ok(prepareSoul(s,q,target).reason);
});
test('A diagram cannot expose a concealed manual, award a proof or silently master the final point',()=>{
 const id='eyes-first-arcana',x=fixture('arcane',id),{s,m,l,c}=x;
 trial('arcane',x);c.expression='expressed';
 const {target}=wonderActions(s,'a')[0],q={actorId:'a'};
 s.actors.a.knowledge=[];assert.ok(prepareArcane(s,q,target).reason);
 s.actors.a.knowledge.push('fact-manual');
 const plan=prepareArcane(s,q,target),known=structuredClone(s.actors.a.knowledge);
 applyArcane(s,q,plan,true);
 for(const {id} of plan.wonder.effect.study)assert.ok(m.study[id]<l.principles[id].study);
 assert.deepEqual(s.actors.a.knowledge,known);assert.equal(m.spells['spell-3'].proven,false);
});
