import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeFoundations} from './native-foundations.mjs';
import {validRequirements,registerTechniqueRequirements,prepareFoundations} from './technique-requirements.mjs';

// Relevant portions of native records. The engine still validates whole
// actions, pays their costs and applies the normal proficiency checks.
const state={
 martialTechniques:{
  step:{pathways:['primary'],vitalCost:3,applications:['kick']},
  rush:{pathways:['primary','muscular'],vitalCost:4,applications:['kick','strike']},
  intent:{pathways:['primary','muscular','organ'],sea:true,vitalCost:12,applications:['intent']}
 },
 arcaneLaws:{law:{principles:{
  fire:{kind:'essence',minimum:1},light:{kind:'essence',minimum:1},
  lance:{kind:'form',minimum:1},field:{kind:'form',minimum:8}
 }}},
 arcaneSpells:{
  spark:{law:'law',components:['fire','lance']},
  beam:{law:'law',components:['fire','light','lance']},
  sun:{law:'law',components:['fire','light','field'],sustained:true}
 },
 runicLaws:{law:{glyphs:{
  heat:{kind:'root',minimum:0},light:{kind:'root',minimum:1},seal:{kind:'root',minimum:7}
 }}},
 runicPatterns:{
  warmth:{law:'law',glyphs:['heat']},
  lamp:{law:'law',glyphs:['heat','light']},
  ward:{law:'law',glyphs:['light','seal'],core:'stone'}
 },
 runicSites:{first:{pattern:'lamp'},second:{pattern:'lamp'}}
};
const read=(t,q,s=state)=>nativeFoundations(s,'student',t,q);
const study=(name,kind,subject)=>({[name]:{kind,subject}});
const original=kind=>'original-'+kind+'-'+'0123456789abcdef'.repeat(2);

test('each discipline has soft entry, intermediate and advanced demands in its own skills',()=>{
 const examples={
  martial:['step','rush','intent'].map(k=>study('martial','study-technique',k)),
  arcane:['spark','beam','sun'].map(k=>study('arcane','practice-spell',k)),
  runic:['warmth','lamp','ward'].map(k=>study('runic','draft-pattern',k)),
  soul:[{minimum:2},{minimum:3},{minimum:9,form:'projection'}].map(soulAccess=>({soulAccess})),
  dimensional:['orient','weave','fold'].map(application=>({dimensionalUse:{application}})),
  transmutation:['perceive','cellular','metamorphic'].map(application=>({transmutationUse:{application}})),
  covenant:[{pact:'pair'},{mode:'projection'},{mode:'embodiment'}].map(covenantUse=>({covenantUse})),
  mysticism:[1,2,3].map(focus=>({mysticismUse:{mode:'manifestation',focus}}))
 };
 for(const [system,targets] of Object.entries(examples)){
  for(const [index,t] of targets.entries()){
   const x=read(t),r=x.requirements;
   assert.equal(x.system,system);
   assert.equal(x.complexity,index+1);
   assert.ok(validRequirements(r,system),system);
   assert.equal(r.mandatory,undefined);
   if(!index){
    assert.equal(r.recommended,undefined);
    assert.deepEqual(Object.values(r.supporting.resources),[2]);
   }else{
    assert.deepEqual(Object.values(r.recommended.resources),[index]);
    assert.deepEqual(Object.values(r.supporting.skills),[index+1]);
    if(index===2)assert.ok(r.recommended.quality);
   }
  }
 }
 assert.equal(read(examples.martial[1]).requirements.recommended.skills.balance,1);
 assert.equal(read(examples.martial[1]).requirements.supporting.skills.footwork,2);
 assert.equal(read(examples.martial[2]).requirements.supporting.skills.concentration,3);
 assert.equal(read(examples.arcane[1]).requirements.recommended.resources.parallel,1);
});

test('spell, technique and inscription retain their identity from study to application',()=>{
 const groups=[
  ['rush',study('martial','study-technique','rush'),study('martial','prove-technique','rush'),{martialUse:{technique:'rush'}}],
  ['beam',study('arcane','weave-spell','beam'),study('arcane','prove-spell','beam'),{arcaneUse:{spell:'beam'}}],
  ['lamp',study('runic','practice-pattern','lamp'),study('runic','inscribe','first'),{runicUse:{site:'second'}}]
 ];
 for(const [id,...targets] of groups){
  const profiles=targets.map(t=>read(t));
  assert.ok(profiles.every(x=>x.subject===id&&x.complexity===2));
  assert.deepEqual(profiles.map(x=>x.phase),['learn','prove','use']);
 }
 assert.equal(read(groups[2][2]).requirements.recommended.resources.harmonisation,1);
 assert.equal(read(groups[2][3]).requirements.recommended.resources.activation,1);
});

test('received manuals, independent proofs, applied requests and combat use retain the same method',()=>{
 const methods={
  soul:{soulAccess:{minimum:9,form:'projection',focus:['attention','memory']}},
  spatial:{dimensionalUse:{application:'fold',routing:['junction-1','junction-2']}},
  genesis:{transmutationUse:{application:'metamorphic',coupling:{node:'cellular-node-1',channel:'metabolic-channel-1'}}},
  mystic:{mysticismUse:{mode:'manifestation',focus:3}}
 };
 for(const [kind,t] of Object.entries(methods)){
  const id=original(kind),manual='fact-'+id,proof=manual+'-proven';
  const demonstration={...t,context:{actorId:'student',requiresKnowledge:[manual],successFacts:[proof]}};
  const combat={...t,combat:{kind:'strike'},context:{requiresKnowledge:[manual,proof]}};
  const p=read(demonstration);
  assert.equal(p.phase,'prove');
  assert.equal(p.subject,id);
  const expected=structuredClone({...p,phase:'use'});
  expected.requirements.recommended.quality.stability=50;
  expected.requirements.supporting.quality=kind==='mystic'?{affinity:75}:{potency:110};
  assert.deepEqual(read(combat),expected);
  expected.requirements.supporting.quality=kind==='mystic'?{affinity:75}:{throughput:112};
  assert.deepEqual(read(t,{inputs:{[kind+'MethodApplication']:id}}),expected);
  assert.equal(read(t).subject,undefined);
 }
 const id=original('soul'),s={targets:{[id+'-prove']:methods.soul}};
 assert.equal(read(study('soul','manifest-soul-vessel',id),undefined,s).subject,id);
});

test('a covenant manual does not authorise a spirit or substitute for its proof',()=>{
 const id=original('covenant'),fact='fact-'+id;
 const covenantUse={pact:'pair',mode:'cooperative',focus:2,method:id};
 const draft={context:{actorId:'student',successFacts:[fact]}};
 const show={context:{actorId:'student',successFacts:[fact+'-proven']},covenantUse};
 const s={targets:{[id+'-prove']:show}};
 const subjects=[draft,show,{covenantUse}].map(t=>read(t,undefined,s));
 assert.deepEqual(subjects.map(x=>x.phase),['learn','prove','use']);
 assert.ok(subjects.every(x=>x.subject===id));
 assert.equal(nativeFoundations(s,'spirit',draft),undefined);
 assert.equal(read(draft),undefined);
 assert.equal(read(study('covenant','authorize-technique','pair')),undefined);
});

test('a named floor follows the proven method and cannot bind ordinary activities',()=>{
 const id=original('spatial'),proof='fact-'+id+'-proven';
 const t={dimensionalUse:{application:'fold',routing:['junction-1','junction-2']},context:{successFacts:[proof]}};
 const ordinary={dimensionalUse:{application:'fold'},context:{requiresKnowledge:[proof]}};
 const s={targets:{show:t,ordinary},actors:{student:{}},history:[]};
 const phases={use:{mandatory:{resources:{anchoring:3}}}};
 assert.throws(()=>registerTechniqueRequirements(s,{ordinary:phases}));
 registerTechniqueRequirements(s,{show:phases});
 const q={actorId:'student',intent:'attempt',inputs:{spatialMethodApplication:id}};
 assert.equal(prepareFoundations(s,q,{dimensionalUse:t.dimensionalUse}).reason,'technique-foundation');
 assert.equal(read(ordinary).subject,undefined);
});

test('unrelated checks, passive benefits, stage gates and decisions receive no technique',()=>{
 const skip=[{}, {context:{description:'Practice spell and focus'}},
  study('martial','condition','flesh'),study('martial','prove','flesh'),study('arcane','advance-circle'),
  study('soul','meditate'),study('dimensional','study','orientation'),study('transmutation','regulate'),
  study('runic','charge-core','first'),study('covenant','resonate'),study('mysticism','answer','student'),
  {covenantUse:{mode:'spirit-ward'}},{mysticismUse:{site:'square'}},
  {mysticismUse:{mode:'sanctified'}},{mysticismUse:{mode:'domain'}},{godhoodUse:{mode:'anchor'}}];
 for(const t of skip)assert.equal(read(t),undefined,JSON.stringify(t));
});

test('demanding deliveries distinguish precision, endurance, coordination and turbulence',()=>{
 const ordinary=read({arcaneUse:{spell:'beam'}}).requirements;
 assert.deepEqual(ordinary.supporting.quality,{throughput:112});
 assert.equal(ordinary.recommended.quality.stability,50);
 assert.deepEqual(read({arcaneUse:{spell:'beam'},combat:{kind:'strike'}}).requirements.supporting.quality,{potency:110});
 assert.deepEqual(read(study('arcane','sustain-spell','beam')).requirements.supporting.quality,{recovery:110});
 assert.deepEqual(read({covenantUse:{mode:'network'}}).requirements.supporting.quality,{affinity:75});
 assert.equal(read({arcaneUse:{spell:'spark'}}).requirements.supporting.quality,undefined);
});
