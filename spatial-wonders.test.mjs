import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryHuman} from './living-actor.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {registerMartial,prepareMartial,applyMartial,validateMartial} from './martial.mjs';
import {heritageProtection} from './martial-heritage.mjs';
import {candidateDimensionalLaw,withApexDimensional,withIntermediateDimensional,withAdvancedDimensional,withDimensionalProgressionDifficulty,registerDimensional,validateDimensional,prepareDimensional,applyDimensional} from './dimensional.mjs';
import {withDimensionalIdentity,dimensionalHeritage} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
import {wonder,wonderActions} from './spatial-wonders.mjs';
const foundation=martialProductionFoundation({progressionDifficulty:'high'});
const space=withDimensionalProgressionDifficulty(withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))),'high');
const q={actorId:'a'};
function init(id){
 const dim=dimensionalHeritage(),key=dim.traits[id]?'dimensional':'martial',law=key==='martial'?martialWorldLaw:'test';
 const s={...structuredClone(foundation),embodiedAscension:true,actors:{a:{living:ordinaryHuman('Nova'),knowledge:[],location:'court'}},dimensionalLaws:{test:space},targets:{},time:1};
 Object.assign(s.inheritanceCatalog,dim.inheritanceCatalog);Object.assign(s.supremeInheritances,dim.supremeInheritances);
 const {lineage,nativeLaw}=s.inheritanceCatalog[id];
 s.actors.a.living.development={ancestry:{lineages:[lineage]},constitutions:[{id,nativeLaw,origin:'inherited',lineage,expression:'dormant'}],potential:[]};
 const martial=key==='martial',l=s[key+'Laws'][law],t=(l.identity?.traits??l.traits)[id];
 const enroll=martial?registerMartial:registerDimensional;
 enroll(s,{[key+'Enroll']:{a:{law,focus:martial?'physical-architecture':'perception',talent:{group:'group',disciplines:[key],profile:'A'}}}});
 const m=s[key].a,c=()=>s.actors.a.living.development.constitutions[0];
 const read=()=>wonder(s,'a',key,c(),m,l,t);
 const prepare=p=>(martial?prepareMartial:prepareDimensional)(s,q,{location:'court',[key]:{law,seconds:60,dc:8,...(martial?{vitalCost:0,cost:0}:{}),...p}});
 const use=(p,success=true)=>{
  const plan=prepare(p);assert.equal(plan.reason,undefined,p.kind+' '+plan.reason);
  s.time+=plan.action.seconds;
  return (martial?applyMartial:applyDimensional)(s,q,plan,success);
 };
 return {s,m,l,read,use,prepare};
}

test('Seventeen body and twenty-four spatial lineages have different names and evidence. Empty anatomy is insufficient.',()=>{
 const names=new Set(),gates=new Set();
 for(const [id,d] of Object.entries({...foundation.inheritanceCatalog,...dimensionalHeritage().inheritanceCatalog})){
  if(!['heavenly','divine','supreme'].includes(d.grade))continue;
  const {s,read}=init(id),w=read();
  assert.ok(w,id);assert.equal(w.met,false,id);
  assert.deepEqual(wonderActions(s,'a'),[]);
  names.add(w.name);gates.add(w.condition);
 }
 assert.equal(names.size,41);assert.equal(gates.size,41);
});
test('Pillar redirects actual contact before Vital. Scaling, legality, attempt costs, serialization and one-use limit survive.',()=>{
 const id='heritage-bone-heavenly',{s,m,l,read,use,prepare}=init(id);
 const incoming=damageKind=>heritageProtection(s,'a',{}, {onSuccess:{damage:68,damageKind}},true);
 const start=incoming('kinetic').absorbed;
 for(const subject of ['flesh','tendon','bone']){
  while(m.training[subject]<l.benchmarks[subject])use({kind:'condition',subject,effort:100});
  use({kind:'prove',subject});
 }
 assert.ok(incoming('kinetic').absorbed>start);assert.equal(incoming('kinetic').wonder,undefined);
 assert.ok(read().met);use({kind:'awaken-trait',subject:id});
 const hit=incoming('kinetic'),action=wonderActions(s,'a')[0].target.martial;
 assert.equal(m.awake,false);
 assert.equal(prepare(action).action.cost,4);
 assert.ok(prepare({...action,cost:0}).reason);
 use(action,false);assert.equal(m.concentration,undefined);
 use(action);assert.ok(prepare(action).reason);validateMartial(structuredClone(s));
 assert.equal(incoming('magical').absorbed,0);assert.ok(m.concentration);
 const surge=incoming('kinetic');
 assert.ok(surge.absorbed>hit.absorbed);assert.equal(surge.wonder.concentrated,true);
 assert.equal(incoming('kinetic').absorbed,hit.absorbed);
 use(action);s.time=m.concentration.until;assert.equal(incoming('kinetic').absorbed,hit.absorbed);
 m.concentration.until+=99999;assert.throws(()=>validateMartial(s),/martial wonder/);
});
test('Infinite Lattice requires real opposing facets. Paid alignment draws breath and never opens extra positions.',()=>{
 const id='infinite-lattice-body',{s,m,read,use,prepare}=init(id);
 use({kind:'awaken'});
 const awaken={kind:'awaken-dimensional-trait',subject:id};
 const open=subject=>use({kind:'open-position',subject});
 open('axis-1');open('axis-4');open('facet-1');
 assert.equal(read().met,false);assert.ok(prepare(awaken).reason);
 open('facet-4');assert.ok(read().met);
 use(awaken);
 const action=wonderActions(s,'a')[0].target.dimensional,before=m.sru;
 const receipt=use(action);assert.equal(m.sru,before-6);assert.equal(receipt.wonder.name,read().name);
 assert.ok(prepare(action).reason);validateDimensional(structuredClone(s));
 const h=s.actors.a.living.health;h.stamina=10;h.maxStamina=100;
 const n=m.open.length,result=use({kind:'align-lattice-pair',subject:'axis-2',other:'facet-2'});
 assert.equal(result.wonder.concentrated,true);
 assert.equal(m.open.length,n+2);assert.ok(h.stamina>10);
 validateDimensional(s);
});

// Native historical builders supply the conventional anatomy for the
// eligibility matrix. A separate living progression above earns the proofs.
import {historicalMC01} from './martial-mc01.mjs';
import {historicalDimensional} from './dimensional.mjs';
test('All 41 tests have a conventional witness. Expression survives changing conditions and invocations pay once.',()=>{
 for(const [id,d] of Object.entries({...foundation.inheritanceCatalog,...dimensionalHeritage().inheritanceCatalog})){
  if(!['heavenly','divine','supreme'].includes(d.grade))continue;
  const {s,m,read,use,prepare}=init(id),initial=read().scale.pressure;
  const martial=d.nativeLaw==='martial-v1';
  if(martial){
   Object.assign(m,historicalMC01(s,'a',{realm:10,meridians:216,refined:216,vital:100}),{assessed:true});
  }else{
   const anchors=['north','south','west'];
   s.dimensionalAnchors=Object.fromEntries(anchors.map(k=>[k,{law:m.law,fact:k,location:'court'}]));
   s.actors.a.knowledge.push(...anchors);
   Object.assign(m,historicalDimensional(s,'a',{attainment:12,anchors,pocket:'pocket',riftHistory:['passage'],sru:100}),
    {boundary:{anchor:'north',strength:6,until:s.time+30}});
  }
  assert.ok(read().met,id);assert.ok(read().scale.pressure>initial);
  use({kind:martial?'awaken-trait':'awaken-dimensional-trait',subject:id});
  const key=martial?'martial':'dimensional',resource=martial?'vital':'sru';
  const p=wonderActions(s,'a')[0].target[key],before=m[resource];
  use(p,false);assert.equal(m[resource],before-6,id);
  assert.equal(m.concentration,undefined,id);
  assert.equal(use(p).wonder.name,read().name,id);
  assert.equal(m[resource],before-12,id);
  assert.ok(prepare(p).reason,id);
 }
});
