import test from 'node:test';
import assert from 'node:assert/strict';
import {lineageSignature,guideLineage,settleLineage,guideSacredLineage} from './native-lineage-effects.mjs';
import {dimensionalHeritage} from './dimensional-identity.mjs';
import {genesisHeritage} from './transmutation-identity.mjs';
import {covenantHeritage,covenantSilenceResistance} from './covenant-identity.mjs';
import {mysticismHeritage} from './mysticism-identity.mjs';
import {candidateDimensionalLaw,prepareDimensional,applyDimensional} from './dimensional.mjs';
import {candidateTransmutationLaw,prepareTransmutation,applyTransmutation} from './transmutation.mjs';
import {candidateCovenantLaw,prepareCovenant,applyCovenant} from './covenant.mjs';
import {candidateMysticismLaw,prepareMysticism,applyMysticism} from './mysticism.mjs';
import {personalGiftCandidates} from './inheritance-training.mjs';
const owners={dimensional:[dimensionalHeritage,candidateDimensionalLaw,prepareDimensional,applyDimensional],
 transmutation:[genesisHeritage,candidateTransmutationLaw,prepareTransmutation,applyTransmutation],
 covenant:[covenantHeritage,candidateCovenantLaw,prepareCovenant,applyCovenant],
 mysticism:[mysticismHeritage,candidateMysticismLaw,prepareMysticism,applyMysticism]};
const q={actorId:'a'};
function setup(key,family,grade='heavenly',n=2){
 const [build,base,prepare,apply]=owners[key],{traits,inheritanceCatalog}=build();
 const id=Object.keys(traits).find(k=>traits[k].family===family&&inheritanceCatalog[k].grade===grade);
 const {nativeLaw,lineage}=inheritanceCatalog[id],c={id,nativeLaw,lineage,origin:'inherited',expression:'expressed'};
 const l={...base('food','wood'),identity:{traits}},m={law:'law',proofs:Array(10).fill('earned'),study:{},open:[],strain:6,sru:14,integrity:20,anchors:[],cru:12,gcu:12,metabolic:12,charge:12};
 const potential=[{disciplines:[key],profile:'A'},...new Set(Object.values(traits).map(t=>key+'-'+t.family))].map(x=>typeof x==='string'?{disciplines:[x],profile:'A'}:x);
 const a={location:'yard',knowledge:[],living:{health:{hp:12,maxHp:100,injuries:[]},development:{constitutions:[c],potential}}};
 if(n)m[key==='dimensional'?'architecture':'evolutions']={[id]:key==='mysticism'?n:traits[id].stages.slice(0,n).map(d=>d.proof)};
 const s={time:100,actors:{a},targets:{},[key]:{a:m},[key+'Laws']:{law:l},inheritanceCatalog};
 return {s,m,l,c,plan:target=>prepare(s,q,target),commit:(p,ok)=>apply(s,q,p,ok)};
}
test('all four catalogues have concrete family triggers and earned responses',()=>{
 let count=0,families=0;
 for(const [key,[build]] of Object.entries(owners)){
  const {traits,inheritanceCatalog}=build(),seen=new Set();
  for(const [id,t] of Object.entries(traits)){
   const d=lineageSignature(key,t.family);assert.ok(d.actions.length&&d.expressed&&d.first&&d.second);
   const {s,c}=setup(key,t.family,inheritanceCatalog[id].grade,0);
   const p={kind:d.actions[0],action:{dc:8,seconds:2},modifier:0};
   c.expression='dormant';
   const before=JSON.stringify(s);
   assert.equal(guideLineage(s,'a',key,p).modifier,1);
   assert.deepEqual(settleLineage(s,'a',key,p,true,[],()=>99),{});
   assert.equal(JSON.stringify(s),before);
   c.origin='acquired';assert.equal(guideLineage(s,'a',key,{...p,modifier:0}).modifier,0);
   count++;seen.add(t.family);
  }
  families+=seen.size;
 }
 assert.equal(count,275);assert.equal(families,36);
});
for(const [key,family,root,group,resource] of [
 ['dimensional','lattice','nucleus-1','axis','sru'],
 ['transmutation','architecture','genesis-core','cellular','gcu'],
 ['covenant','architecture','core','facet','cru']
])test(key+' earned pair checks prerequisites, spends once and never opens on failure',()=>{
 const {s,m,l,c,plan,commit}=setup(key,family);
 m.open.push(root);if(key==='transmutation')m.open.push('cellular-axis');
 const target=personalGiftCandidates(s,'a').find(x=>x.target[key].subject.startsWith(group+'-')).target;
 const v=target[key],a=l.positions[v.subject],b=l.positions[v.other];
 assert.equal(a.axis??a.group,b.axis??b.group);
 const staged=(m.architecture??m.evolutions)[c.id],proof=staged.pop();
 assert.ok(plan(target).reason);staged.push(proof);
 const saved=m[resource];m[resource]=0;assert.ok(plan(target).reason);m[resource]=saved;
 const before=JSON.stringify(s),p=plan(target);assert.equal(p.reason,undefined);assert.equal(JSON.stringify(s),before);
 commit(p,false);assert.equal(m[resource],saved-p[resource]);assert.ok(!m.open.includes(v.subject));
 const again=plan(target);assert.equal(again.reason,undefined);
 commit(again,true);assert.ok(m.open.includes(v.subject)&&m.open.includes(v.other));assert.ok(plan(target).reason);
});
test('only evolved liturgy discerns an unknown local sacred site',()=>{
 const {s,c,m,plan,commit}=setup('mysticism','liturgy');
 s.mysticismSites={shrine:{law:'law',fact:'shrine-fact',location:'yard',patron:'patron'}};
 m.patron='patron';const target=personalGiftCandidates(s,'a')[0].target;
 m.evolutions[c.id]=1;assert.ok(plan(target).reason);m.evolutions[c.id]=2;
 const p=plan(target);assert.equal(p.reason,undefined);
 commit(p,true);assert.deepEqual(s.actors.a.knowledge,['shrine-fact']);assert.ok(plan(target).reason);
});
test('recovering charge respects spent power, failures and finite resources',()=>{
 const {s,m}=setup('transmutation','regulation');
 const p={kind:'regulate',action:{dc:8,seconds:8},relief:4};
 settleLineage(s,'a','transmutation',p,false,[],()=>13);assert.equal(m.gcu,12);
 settleLineage(s,'a','transmutation',p,true,[],()=>13);assert.equal(m.gcu,13);
 const vow=setup('covenant','conduit');assert.equal(covenantSilenceResistance(vow.s,'a'),2);
 vow.m.evolutions[vow.c.id].pop();assert.equal(covenantSilenceResistance(vow.s,'a'),1);
});
test('healing is confined to the accepted patient, no additional recipient',()=>{
 const {s}=setup('mysticism','mercy');
 s.actors.b={living:{health:{hp:19,maxHp:30}}};
 const p={kind:'perform-miracle',modifier:0,heal:10,patient:'b',action:{dc:8}};
 assert.equal(guideSacredLineage(s,'a',p).heal,11);
 assert.equal(guideSacredLineage(s,'a',{...p,heal:10,source:'b'}).heal,10);
 assert.equal(s.actors.b.living.health.hp,19);
});
test('evolved adaptation needs a modified healthy second pair and cannot repeat the activation',()=>{
 const {m,l,plan,commit}=setup('transmutation','adaptation');l.maxStage=17;
 m.proofs[7]='adaptation';m.adaptationProof='kinetic';m.integrated=['bone','muscle'];
 m.modifications=['bone','muscle','immune'];
 const target={location:'yard',transmutation:{law:'law',kind:'activate-adaptation',seconds:6,dc:8,subject:'magical'}};
 assert.ok(plan(target).reason);
 m.modifications.push('brain');
 const prepared=plan(target);
 assert.equal(prepared.reason,undefined);
 assert.equal(prepared.parallelAdaptation.uses,1);
 commit(prepared,true);
 assert.equal(m.parallelAdaptation.mode,'magical');
 assert.equal(m.adaptationProof,'kinetic');
 assert.ok(plan(target).reason);
});
test('harmonizing requires the actual bearer and limits lesser veins to a single measure',()=>{
 const {s,c,plan}=setup('dimensional','resonance');
 const target=personalGiftCandidates(s,'a').find(x=>x.target.dimensional.kind==='harmonize-resonance').target;
 assert.equal(target.dimensional.subject,c.id);assert.equal(plan(target).reason,undefined);
 target.dimensional.amount=2;assert.ok(plan(target).reason);
 target.dimensional.amount=1;target.dimensional.subject='origin-resonance-vessel';assert.ok(plan(target).reason);
});
test('practical learning is capped at the accessible subject and cannot award a proof',()=>{
 const {m,l,s}=setup('transmutation','perception');
 m.proofs=['perception'];l.studyRequirements={vital:40,cellular:80};m.study.vital=35;
 const p={kind:'perceive',action:{dc:8,seconds:10},strain:1};
 const before=structuredClone(m.proofs),r=settleLineage(s,'a','transmutation',p,false,['vital','cellular'],()=>100);
 assert.deepEqual(r.lineageResponse.practice,{subject:'vital',gain:5});
 assert.deepEqual(m.study,{vital:40});assert.deepEqual(m.proofs,before);
 settleLineage(s,'a','transmutation',p,true,['vital','cellular'],()=>100);
 assert.deepEqual(m.study,{vital:40});assert.deepEqual(m.proofs,before);
});
test('transfer and breakthrough payments are never recovered, nor is a borrowed domain',()=>{
 const {s,m}=setup('mysticism','sanctuary');
 const p={kind:'use-domain',action:{dc:8,seconds:6},charge:12};
 for(const extra of [{sacredProof:true},{source:'other'},{intensiveCultivation:true},{contribute:{}}]){
  settleLineage(s,'a','mysticism',{...p,...extra},true,[],()=>40);
  assert.equal(m.charge,12);
 }
 const r=settleLineage(s,'a','mysticism',p,true,[],()=>40);
 assert.equal(m.charge,15);assert.equal(r.lineageResponse.reclaimed,3);
});
