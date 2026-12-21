import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {historicalSoul,developHistoricalSoul} from './soul.mjs';
import {compactScene} from './gm-turn.mjs';
import {historicalDimensional,prepareDimensional} from './dimensional.mjs';
import {historicalGenesis,prepareTransmutation} from './transmutation.mjs';
import {prepareCovenant,historicalCovenant} from './covenant.mjs';
const make=(discipline,region)=>createStartingWorld({campaignId:'structural-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function step(s,intent,targetId){const r=resolve(s,{requestId:'structural-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));return r.state;}
const demonstrations=(s,discipline)=>nativeProgressionOptions(s,'a','player').filter(x=>x.intent==='attempt'&&x.discipline===discipline);
test('training choices distinguish entry routes and quote a dormant constitution without naming it',()=>{
 const s=createStartingWorld({campaignId:'opening-runic',playerName:'Iren',playerAge:21,region:'asteria',
  creation:{origin:'commoner',discipline:'runic'},progressionDifficulty:'high'});
 const before=JSON.stringify(s),choices=nativeProgressionOptions(s,'a','player'),scene=compactScene(s,'a',{scene:'training'});
 const entries=choices.filter(x=>x.kind==='awaken'&&x.source==='local-enrollment');
 assert.equal(entries.length,2);assert.equal(new Set(entries.map(x=>x.name)).size,2);
 for(const x of entries)assert.ok(x.name.toLowerCase().includes(x.discipline));
 const gift=choices.find(x=>x.source==='inheritance'&&x.intent==='cultivate-runic');
 assert.ok(gift);assert.equal(gift.seconds,60);assert.equal(gift.manaCost,4);
 assert.deepEqual(gift.expenditure,[{resource:'mana',amount:4,owner:'actor'}]);
 const trait=s.targets[gift.targetId].runic.subject;
 assert.ok(!JSON.stringify(gift).includes(trait));assert.ok(!gift.name.includes(s.inheritanceCatalog[trait].name));
 for(const x of [...entries,gift])assert.deepEqual(scene.options.filter(o=>o.targetId===x.targetId),[x]);
 assert.ok(before===JSON.stringify(s));
 const after=step(s,gift.intent,gift.targetId);
 assert.equal(after.time-s.time,gift.seconds);assert.equal(s.actors.a.mana-after.actors.a.mana,gift.manaCost);
 assert.ok(!nativeProgressionOptions(after,'a','player').some(o=>o.targetId===gift.targetId));
});
test('Soul condensation quotes both paid reserves and keeps separate local essence sources selectable',()=>{
 const s=make('soul','elaris');
 s.souls.a=historicalSoul(s,'a',{stage:4,su:20,essence:20});
 developHistoricalSoul(s,'a',{stage:4,prepareNext:true});s.actors.a.attribute=100;validate(s);
 const choices=nativeProgressionOptions(s,'a','player'),scene=compactScene(s,'a',{scene:'training'});
 const sources=choices.filter(x=>x.kind==='gather-essence');
 assert.equal(sources.length,2);assert.equal(new Set(sources.map(x=>x.name)).size,2);
 const offer=choices.find(x=>x.kind==='condense');assert.ok(offer);
 for(const x of [...sources,offer])assert.deepEqual(scene.options.filter(o=>o.targetId===x.targetId),[x]);
 const after=step(s,offer.intent,offer.targetId);
 assert.deepEqual(offer.expenditure,[{resource:'SU',amount:s.souls.a.su-after.souls.a.su,owner:'actor'},
  {resource:'soul-essence',amount:s.souls.a.essence-after.souls.a.essence,owner:'actor'}]);
 const depleted=structuredClone(s);depleted.souls.a.essence=0;
 assert.ok(!nativeProgressionOptions(depleted,'a','player').some(x=>x.targetId===offer.targetId));
});
test('local Genesis enrolment offers only an affordable, known, personal exercise without registering the reader',()=>{
 let s=make('none','elaris');
 const before=JSON.stringify(s),[intro]=demonstrations(s,'transmutation');
 assert.equal(intro.source,'local-enrollment');assert.equal(intro.kind,'perceive');
 assert.equal(s.transmutation?.a,undefined);assert.ok(JSON.stringify(s)===before);
 assert.deepEqual(intro.expenditure,[{resource:'mana',amount:2,owner:'actor'}]);
 for(const field of ['dc','roll','success','successFacts','requiresKnowledge'])assert.ok(!Object.hasOwn(intro,field));
 const a=s.actors.a,mana=a.mana,t=s.targets[intro.targetId];
 a.mana=intro.manaCost-1;assert.deepEqual(demonstrations(s,'transmutation'),[]);a.mana=mana;
 const fact=Object.keys(s.world.facts).find(k=>!a.knowledge.includes(k));assert.ok(fact);
 t.context.requiresKnowledge.push(fact);assert.deepEqual(demonstrations(s,'transmutation'),[]);t.context.requiresKnowledge.pop();
 a.attribute=100;
 s=step(s,intro.intent,intro.targetId);
 assert.deepEqual(s.transmutation.a.proofs,['perception']);assert.deepEqual(demonstrations(s,'transmutation'),[]);
 validate(s);
});
test('an unsuccessful Genesis exercise spends its opportunity and only a fresh one can offer another proof',()=>{
 let s=make('transmutation','elaris');
 const targetId='genesis-perceive',lesson=structuredClone(s.targets[targetId]);
 s.targets[targetId].context.dc=22;
 const [offer]=demonstrations(s,'transmutation');assert.equal(offer.uses,1);
 const scope={campaignId:s.campaignId,rulesVersion:s.rulesVersion},request={...scope,requestId:'missed-perception',expectedRevision:s.revision,actorId:'a',intent:offer.intent,targetId};
 const failed=resolve(s,request,'player');
 assert.equal(failed.result.status,'committed');assert.equal(failed.result.success,false);
 assert.equal(failed.state.actors.a.mana,s.actors.a.mana-offer.manaCost);assert.equal(failed.state.time,s.time+offer.seconds);
 s=failed.state;assert.deepEqual(s.transmutation.a.proofs,[]);assert.deepEqual(demonstrations(s,'transmutation'),[]);
 assert.deepEqual(resolve(s,request,'player'),failed);
 const next=resolve(s,{...scope,requestId:'later-exercise',expectedRevision:s.revision,intent:'gm-register',inputs:{targets:{'garden-practice':lesson}}},'gm');
 assert.equal(next.result.status,'committed',next.result.detail);
 assert.deepEqual(demonstrations(next.state,'transmutation').map(x=>x.targetId),['garden-practice']);
 assert.equal(next.state.targets[targetId].context.uses,0);
});
test('high spatial orientation requires every facet as well as comprehension',()=>{
 let s=make('dimensional','asteria');s.actors.a.attribute=100;s=step(s,'cultivate-dimensional','spatial-awaken');
 let m=s.dimensional.a,l=s.dimensionalLaws[m.law];
 // Isolate the completed-study fixture and prerequisite lattice; the final
 // six openings and actual orientation proof are resolved normally.
 const h=historicalDimensional(s,'a',{attainment:2});
 m.open=h.open.filter(k=>!/^facet-(?:[7-9]|1[012])$/.test(k));m.study=h.study;
 m.sru=view(s,'a','player').dimensional.resonance.capacity;validate(s);
 assert.equal(prepareDimensional(s,{actorId:'a'},s.targets['spatial-orient']).reason,'dimensional-capability');
 assert.deepEqual(demonstrations(s,'dimensional'),[]);
 for(let i=7;i<=12;i++){
  const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].dimensional?.kind==='open-position'&&s.targets[id].dimensional.subject==='facet-'+i);
  assert.ok(id);s=step(s,'cultivate-dimensional',id);
 }
 assert.equal(s.dimensional.a.proofs.length,1);
 const options=demonstrations(s,'dimensional');assert.equal(options.length,1);
 const [orient]=options;assert.equal(orient.kind,'orient');assert.equal(orient.source,'registered');
 const before=s.dimensional.a.sru;
 s=step(s,orient.intent,orient.targetId);assert.equal(s.dimensional.a.proofs.length,2);
 assert.equal(s.dimensional.a.sru,before-orient.expenditure.find(x=>x.resource==='SRU').amount);
 assert.deepEqual(demonstrations(s,'dimensional'),[]);validate(s);
});
test('Genesis attunement requires both complete channel sets and historical foundations obey the same law',()=>{
 let s=make('transmutation','elaris');s.actors.a.attribute=100;s=step(s,'attempt','genesis-perceive');
 const m=s.transmutation.a,l=s.transmutationLaws[m.law],h=historicalGenesis(s,'a',{stage:2});
 m.open=h.open.filter(k=>!k.endsWith('channel-3')&&!k.endsWith('channel-4'));m.study=h.study;m.gcu=view(s,'a','player').transmutation.charge.capacity;m.metabolic=view(s,'a','player').transmutation.metabolic.capacity;validate(s);
 assert.equal(prepareTransmutation(s,{actorId:'a'},s.targets['genesis-attune']).reason,'genesis-capability');
 for(const axis of ['cellular','metabolic'])for(const i of [3,4]){
  const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].transmutation?.kind==='open-position'&&s.targets[id].transmutation.subject===axis+'-channel-'+i);
  assert.ok(id);s=step(s,'cultivate-transmutation',id);
 }
 s=step(s,'cultivate-transmutation','genesis-attune');assert.equal(s.transmutation.a.proofs.length,2);validate(s);
 assert.deepEqual(demonstrations(s,'transmutation'),[]);
 // Supply study and structure for the next gate, leaving its proof unearned.
 const ready=historicalGenesis(s,'a',{stage:3}),student=s.transmutation.a;
 student.open=ready.open;student.study=ready.study;student.gcu=0;student.metabolic=4;
 assert.deepEqual(demonstrations(s,'transmutation'),[]);
 student.gcu=10;
 const [cellular]=demonstrations(s,'transmutation');assert.equal(cellular.kind,'cellular');
 // An otherwise identical research target belongs to the research view.
 const exercise=s.targets[cellular.targetId],plain=exercise.context;
 const known=s.actors.a.knowledge.find(k=>Object.hasOwn(s.world.facts,k));
 const discovery=Object.keys(s.world.facts).find(k=>s.world.facts[k].discovery==='resolved'&&!s.actors.a.knowledge.includes(k));
 assert.ok(known&&discovery);
 exercise.context={...plain,requiresKnowledge:[known],successFacts:[discovery],research:{tools:{},samples:{}}};
 assert.deepEqual(demonstrations(s,'transmutation'),[]);exercise.context=plain;
 const cost=cellular.expenditure.find(x=>x.resource==='GCU').amount;
 s=step(s,cellular.intent,cellular.targetId);
 assert.equal(s.transmutation.a.gcu,10-cost);assert.equal(s.transmutation.a.proofs.at(-1),'cellular');
 assert.deepEqual(demonstrations(s,'transmutation'),[]);
 for(let stage=2;stage<=5;stage++){const state=historicalGenesis(s,'a',{stage,...(stage===5?{organ:'heart'}:{})});assert.equal(state.proofs.length,stage);assert.ok(state.open.length>=h.open.length);}
});
test('Covenant preparation exposes higher nexus needs without granting a spirit response or pact',()=>{
 let s=make('covenant','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-covenant','root-perceive');
 const m=s.covenant.a,l=s.covenantLaws[m.law];
 m.open.push(...Array.from({length:4},(_,i)=>'facet-'+(i+1)));m.study.communication=l.studyRequirements.communication;
 assert.deepEqual(view(s,'a','player').covenant.nextNexus,{facet:{required:8,current:4}});
 const receive={location:s.actors.a.location,progress:0,covenant:{law:m.law,kind:'receive-communion',seconds:8,dc:1,subject:m.perceived}};
 assert.equal(prepareCovenant(s,{actorId:'a'},receive).reason,'covenant-capability');
 m.open.push(...Array.from({length:4},(_,i)=>'facet-'+(i+5)));validate(s);
 assert.equal(prepareCovenant(s,{actorId:'a'},receive).reason,'covenant-capability');
 assert.equal(s.covenantPacts['root-player-pact'].state,undefined);
});

import {dimensionalAscension} from './dimensional-refinement.mjs';
import {genesisAscension} from './transmutation-refinement.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
test('attained high-law spatial, Genesis and Covenant study uses paid native circulation without granting a proof',()=>{
 const scenarios=[
  {discipline:'dimensional',region:'asteria',owner:'dimensional',laws:'dimensionalLaws',prepare:prepareDimensional,flow:dimensionalAscension,resource:'sru',gain:'gain',subject:'folding',historical:(s)=>historicalDimensional(s,'a',{attainment:4})},
  {discipline:'transmutation',region:'elaris',owner:'transmutation',laws:'transmutationLaws',prepare:prepareTransmutation,flow:genesisAscension,resource:'gcu',gain:'studyGain',subject:'organ',historical:(s)=>historicalGenesis(s,'a',{stage:4})},
  {discipline:'covenant',region:'elaris',owner:'covenant',laws:'covenantLaws',prepare:prepareCovenant,flow:covenantAscension,resource:'cru',gain:'studyGain',subject:'harmony',historical:(s)=>{
   // Declared past acquaintance and closed agreement in a disposable
   // fixture. No active consent, channel, resource or proof is supplied
   // by the study action itself.
   const spirit='root-echo',completedPact='root-player-pact',fact=s.spirits[spirit].fact,terms=s.covenantPacts[completedPact].fact;
   for(const a of ['a',spirit])for(const k of [fact,terms])if(!s.actors[a].knowledge.includes(k))s.actors[a].knowledge.push(k);
   return historicalCovenant(s,'a',{grade:4,spirit,communionFact:fact,completedPact},{registered:{actors:[spirit],covenantPacts:[completedPact]}});
  }}
 ];
 for(const x of scenarios){
  let s=make(x.discipline,x.region);const a='a',m=s[x.owner][a],l=s[x.laws][m.law];
  s.actors[a].attribute=100;Object.assign(m,x.historical(s));m[x.resource]=10;
  const id=Object.keys(s.targets).find(k=>s.targets[k].location===s.actors[a].location&&s.targets[k][x.owner]?.kind==='study'&&s.targets[k][x.owner].subject===x.subject);
  assert.ok(id,x.discipline+' local curriculum');
  // At fourth attainment the unrounded preparation bonus is 3/8 per
  // effort for Genesis and 3/10 for Spatial and Covenant. Use whole
  // units before applying the steep law so the final floor is exact.
  const target=s.targets[id],exercise=target[x.owner];
  exercise.effort=x.owner==='transmutation'?8:10;exercise.seconds=Math.max(exercise.seconds,exercise.effort);validate(s);
  const q={actorId:a},p=x.prepare(s,q,target),old=structuredClone(s);delete old.embodiedAscension;
  const ordinary=x.prepare(old,q,target),factor=x.flow(s,l,m)**(x.owner==='dimensional'?0.75:0.7);
  assert.ok(factor>1,x.discipline);assert.equal(p.reason,undefined,JSON.stringify(p));assert.equal(ordinary.reason,undefined);
  assert.equal(p[x.gain],Math.floor(ordinary[x.gain]*factor),x.discipline);
  assert.equal(p[x.resource],ordinary[x.resource]);assert.equal(p.action.seconds,ordinary.action.seconds);assert.equal(p.action.cost,ordinary.action.cost);
  const before=m[x.resource],proofs=[...m.proofs],study=m.study[x.subject]??0;
  s=step(s,'cultivate-'+x.discipline,id);
  assert.equal(s[x.owner][a][x.resource],before-p[x.resource]);assert.deepEqual(s[x.owner][a].proofs,proofs);assert.equal(s[x.owner][a].study[x.subject],study+p[x.gain]);validate(s);
  if(x.discipline==='covenant')assert.equal(s.covenantPacts['root-player-pact'].state.status,'closed');
 }
});
