import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liveArcaneSetup,step} from './arcane-test-fixture.mjs';
import {currentFixture,resolve,validate,nativeProgressionOptions} from './engine.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {nativeOpportunity} from './native-opportunities.mjs';
import {fitNativePractice,nativePreparationSeconds} from './native-development.mjs';

const arcane=(profile='F')=>liveArcaneSetup(profile,{focus:'affinity',steep:true});
const draft=(s,commands,actorId='a')=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId,expectedRevision:s.revision,commands});
const request=(s,requestId)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId});
const spec={system:'arcane',source:'fact-dream',seconds:40};
const flame={...spec,targetId:'study-flame',requestId:'through-the-door'};
function remember(s){
 const {commands,...base}=draft(s);
 return runGmBatch(s,{...base,accounts:[{requestId:'remember',factId:spec.source,entityId:'manual',
  text:'In the dream the flame curled under a door.',witnesses:{a:'kept-dream'}}]}).state;
}

test('a private dream gives no knowledge of a real manual and cannot skip ignition, shorten it or set its outcome',()=>{
 const s=remember(arcane());
 assert.deepEqual(s.actors.a.knowledge,['fact-dream']);
 for(const change of [{source:'fact-manual'},{event:'rumour'},{system:'soul'}, {actorId:'stranger'}])
  assert.deepEqual(nativeOpportunity(s,'a',{...spec,...change}),{ready:false,reason:'no-local-opportunity'});
 for(const change of [{dc:1},{gain:99},{seconds:-1},{seconds:1.5},{actorId:'constructor'},{system:'prototype'},{requestId:'unused'}])
  assert.throws(()=>nativeOpportunity(s,'a',{...spec,...change}),/invalid native opportunity/);
 assert.equal(nativeOpportunity(s,'a',flame).ready,false);
 const ignite={...spec,targetId:'ignite',requestId:'first-fire'};
 assert.equal(nativeOpportunity(s,'a',{...ignite,seconds:1}).reason,'insufficient-time');
 const p=nativeOpportunity(s,'a',ignite);
 assert.deepEqual(p.commands[0].inputs.targets[p.quote.targetId].arcane,s.targets.ignite.arcane);
 assert.equal(p.quote.seconds,s.targets.ignite.arcane.seconds);
 assert.equal(s.arcane.a.circle,-1);
 const out=runGmBatch(s,draft(s,p.commands));
 assert.equal(out.result.stop,'complete');
 assert.equal(out.state.arcane.a.circle,0);
 assert.equal(out.state.time-s.time,p.quote.seconds);
 assert.equal(nativeOpportunity(out.state,'a',ignite).ready,false);
 validate(out.state);
});

test('a fleeting chance fits real units, talent and mana once; replay, alternative duration and private quotes do not duplicate it',()=>{
 for(const profile of ['F','SS']){
  const s=remember(step(arcane(profile),'ignite')),prior=JSON.stringify(s);
  const option=nativeOpportunity(s,'a',spec).options.find(x=>x.targetId===flame.targetId);
  assert.ok(option.needsFit);assert.equal(option.seconds,200);
  assert.equal(nativeOpportunity(s,'a',{...flame,seconds:19}).reason,'insufficient-time');
  const p=nativeOpportunity(s,'a',flame);
  const preview=nativeOpportunity(s,'a',{...spec,targetId:flame.targetId});
  assert.deepEqual(preview.quote,p.quote);assert.equal(preview.commands,undefined);
  assert.equal(JSON.stringify(s),prior);
  assert.equal(p.quote.seconds,40);assert.equal(p.quote.manaCost,1);
  assert.equal(p.commands[0].inputs.targets[p.quote.targetId].arcane.effort,2);
  const batch=draft(s,p.commands),out=runGmBatch(s,batch),state=JSON.parse(JSON.stringify(out.state));
  validate(state);
  assert.equal(out.result.stop,'complete');assert.equal(state.time-s.time,40);
  assert.equal(state.actors.a.mana,s.actors.a.mana-p.quote.manaCost);
  assert.equal(state.arcane.a.study.flame,p.quote.preparation.gain);
  assert.equal(state.arcane.a.study.flame,profile==='F'?4:720);
  assert.equal(state.targets[p.quote.targetId].opportunity.uses,0);
  assert.equal(reconcileGmBatch(state,batch,'gm').status,'confirmed');
  assert.equal(nativeOpportunity(state,'a',{...flame,seconds:120,requestId:'again'}).ready,false);
  assert.equal(nativeProgressionOptions(state,'a','player').some(x=>x.targetId===p.quote.targetId),false);
  assert.equal(JSON.stringify(s),prior);
 }
});

test('a co-located NPC keeps a personal opportunity even if somebody else knows the story, with uptake left to that NPC',()=>{
 const s=remember(step(arcane(),'ignite'));
 s.actors.observer=structuredClone(s.actors.a);s.actors.observer.living.name='Watcher';
 s.arcane.observer=structuredClone(s.arcane.a);
 Object.assign(s.actors.a,{controller:'world',agency:{personality:{ambition:90,diligence:90,caution:20,compassion:20,sociability:20},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
 validate(s);
 const p=nativeOpportunity(s,'observer',{actorId:'a',...flame});
 assert.equal(p.independent,true);
 assert.deepEqual(p.commands.map(x=>x.intent),['gm-register']);
 assert.equal(JSON.stringify(p).includes('curled under a door'),false);
 const out=runGmBatch(s,draft(s,p.commands,'observer'));
 assert.equal(out.result.stop,'complete');assert.equal(out.state.time,s.time);assert.deepEqual(out.state.actors.a,s.actors.a);
 const target=out.state.targets[p.quote.targetId];
 assert.equal(target.opportunity.actorId,'a');
 assert.ok(nativeProgressionOptions(out.state,'a','gm').some(x=>x.targetId===p.quote.targetId));
 assert.equal(nativeProgressionOptions(out.state,'observer','player').some(x=>x.targetId===p.quote.targetId),false);
 const theft=resolve(out.state,{...request(out.state,'mine'),actorId:'observer',intent:p.quote.intent,targetId:p.quote.targetId},'player');
 assert.equal(theft.result.reason,'opportunity-unavailable');
 const remote=structuredClone(out.state);remote.actors.a.location='elsewhere';
 assert.equal(nativeOpportunity(remote,'observer',{actorId:'a',...flame}).ready,false);
});

test('an actual local event limits preparation and early resolution cancels even a registered chance',()=>{
 const s=remember(arcane());
 s.actors.a.knowledge.push('fact-manual');
 s.goods={items:{oil:{name:'Lamp oil',kind:'material'}},stocks:{a:{oil:2},mechanism:{}},recipes:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,mechanism:20},professions:{}};
 const inputs={targets:{delivery:{location:'yard',progress:0,goods:{kind:'sell',cost:0,seconds:1,dc:0,uses:1,
  item:'oil',quantity:1,vendor:'mechanism',price:1,requiresKnowledge:['fact-manual']}}},
  worldEventLaws:{flicker:{name:'The lamp burns low',location:'yard',fact:'fact-manual',stockOwner:'mechanism',
   item:'oil',threshold:1,duration:60,response:'delivery'}}};
 const reg=resolve(s,{...request(s,'low-flame'),intent:'gm-register',inputs},'gm');
 const fire={...flame,seconds:300,event:'flicker'};
 assert.equal(nativeOpportunity(reg.state,'a',fire).ready,false);
 const g=step(reg.state,'ignite');
 assert.equal(g.worldEvents.flicker.status,'open');
 const p=nativeOpportunity(g,'a',fire);
 assert.equal(p.quote.seconds,60);assert.equal(p.quote.closesAt,g.worldEvents.flicker.closesAt);
 const {state}=runGmBatch(g,draft(g,p.commands.slice(0,1)));
 const absent=structuredClone(state);absent.actors.a.knowledge=[spec.source];
 assert.equal(nativeOpportunity(absent,'a',fire).reason,'no-local-opportunity');
 const use={actorId:'a',intent:p.quote.intent,targetId:p.quote.targetId};
 assert.equal(resolve(absent,{...request(absent,'blind'),...use},'player').result.reason,'opportunity-unavailable');
 const supplied=resolve(state,{...request(state,'sold'),intent:'sell',targetId:'delivery',actorId:'a'},'player').state;
 assert.equal(supplied.worldEvents.flicker.status,'resolved');
 assert.equal(supplied.time-state.time,1);
 const late=resolve(supplied,{...request(supplied,'late'),...use},'player');
 assert.equal(late.result.reason,'opportunity-unavailable');
 assert.deepEqual(late.state,supplied);
 const now=runGmBatch(g,draft(g,p.commands)).state;
 assert.equal(now.time,g.worldEvents.flicker.closesAt);
 assert.equal(now.worldEvents.flicker.status,'expired');
 assert.equal(now.arcane.a.study.flame,p.quote.preparation.gain);
 validate(now);
});

test('a witnessed changing threshold can prompt real spatial work or the current native opening at its full price',()=>{
 const start=currentFixture('native');start.world=emptyWorld('gm');
 Object.assign(start.actors.a,{attribute:100,living:ordinaryHuman('Pupil')});
 const law='foundation-dimensional',def=spatialLifeFoundation({progressionDifficulty:'high'}).dimensionalLaws[law];
 const offer=(kind,fields={},location='yard')=>({location,progress:0,dimensional:{law,kind,seconds:8,dc:1,...fields}});
 const inputs={dimensionalLaws:{[law]:def},dimensionalEnroll:{a:{law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'F'}}},
  targets:{awaken:offer('awaken'),recover:offer('recover',{effort:6}),open:offer('open-position',{subject:'axis-1'},'away')},
  entities:{yard:{kind:'site',name:'Old gate',summary:'A gate',links:[]}},
  facts:{'fact-gate':{entityId:'yard',kind:'fact',discovery:'narrative',text:'The threshold was lost in blue light.'}}};
 const registered=resolve(start,{...request(start,'lessons'),intent:'gm-register',inputs},'gm');
 const {state:s}=resolve(registered.state,{...request(registered.state,'awaken'),actorId:'a',targetId:'awaken',intent:'cultivate-dimensional'},'player');
 s.actors.a.knowledge.push('fact-gate');
 const context={system:'dimensional',source:'fact-gate',seconds:60};
 const options=nativeOpportunity(s,'a',context).options;
 const study=options.find(x=>x.kind==='study'&&x.subject==='orientation'),opening=options.find(x=>x.subject==='axis-1');
 assert.ok(study.needsFit);assert.equal(study.source,'contextual');
 const p=nativeOpportunity(s,'a',{...context,targetId:study.targetId,requestId:'study-at-gate'});
 const studyResult=runGmBatch(s,draft(s,p.commands));
 assert.equal(studyResult.result.stop,'complete');assert.equal(studyResult.state.time-s.time,60);
 assert.equal(studyResult.state.dimensional.a.study.orientation,p.quote.preparation.gain);
 assert.deepEqual(studyResult.state.dimensional.a.open,s.dimensional.a.open);
 const trial=nativeOpportunity(s,'a',{...context,targetId:opening.targetId,requestId:'follow-the-light'});
 assert.deepEqual(trial.quote.expenditure,opening.expenditure);
 const crossed=runGmBatch(s,draft(s,trial.commands));
 assert.equal(crossed.result.stop,'complete');
 assert.ok(crossed.state.dimensional.a.open.includes('axis-1'));
 assert.equal(crossed.state.dimensional.a.sru,s.dimensional.a.sru-2);
 assert.equal(crossed.state.dimensional.a.strain,s.dimensional.a.strain+1);
 assert.deepEqual(crossed.state.dimensional.a.study,{});
});

test('the same sight offers conditioning to a beginner and the real Flesh Tempering proof to a prepared body',()=>{
 const start=currentFixture('court');start.world=emptyWorld('gm');
 Object.assign(start.actors.a,{attribute:100,living:ordinaryHuman('Pupil')});
 const law=martialWorldLaw,{martialLaws,martialTechniques}=martialProductionFoundation({progressionDifficulty:'high'});
 const inputs={martialLaws,martialTechniques,martialEnroll:{a:{law,talent:{group:'body',disciplines:['martial'],profile:'C'},focus:'motor-coordination'}},
  entities:{yard:{kind:'place',name:'North court',summary:'Quiet',links:[]}},
  facts:{'fact-leaf':{entityId:'yard',text:'A leaf rode the ripples of a falling drop.',kind:'fact',discovery:'narrative'}}};
 const {state:s}=resolve(start,{...request(start,'begin'),intent:'gm-register',inputs},'gm');
 s.actors.a.knowledge.push('fact-leaf');
 const context={system:'martial',source:'fact-leaf',seconds:60};
 const first=nativeOpportunity(s,'a',context).options;
 assert.deepEqual(first.map(x=>x.kind),['condition']);
 const chance=nativeOpportunity(s,'a',{...context,targetId:first[0].targetId,requestId:'short-leap'});
 const practice=runGmBatch(s,draft(s,chance.commands)).state;
 assert.equal(practice.martial.a.training.flesh,first[0].preparation.gain/2);
 assert.deepEqual(practice.martial.a.proofs,[]);
 const ready=structuredClone(s),definition=martialLaws[law];
 ready.martial.a.training.flesh=definition.benchmarks.flesh;
 const [next]=nativeOpportunity(ready,'a',context).options;
 assert.equal(next.kind,'prove');assert.equal(next.subject,'flesh');
 assert.equal(nativeOpportunity(s,'a',{...context,targetId:next.targetId}).ready,false);
 const trial=nativeOpportunity(ready,'a',{...context,targetId:next.targetId,requestId:'leap'});
 const success=runGmBatch(ready,draft(ready,trial.commands)).state;
 const direct=resolve(ready,{...request(ready,'ordinary-proof'),actorId:'a',intent:next.intent,targetId:next.targetId},'player').state;
 assert.deepEqual(success.martial.a.proofs,['flesh']);
 assert.deepEqual(success.martial.a,direct.martial.a);
 assert.ok(success.actors.a.living.health.maxHp>ready.actors.a.living.health.maxHp);
 assert.deepEqual(success.actors.a.living.health,direct.actors.a.living.health);
 assert.equal(success.time-ready.time,next.seconds);
 validate(success);
});

test('all eight paths and Godhood retain their own effort cadence and fixed terms; transformations are never shortened',()=>{
 for(const [system,kind,law,cadence] of [
  ['martial','condition',{mc01:{refinementDepthPercent:100}},10],['arcane','study-principle',{masteryGrowth:true},20],
  ['soul','study-perception',{perception:7200,refinementRequirements:{}},30],['runic','study-glyph',{masteryGrowth:true},30],
  ['dimensional','study',{studyRequirements:{orientation:43200}},30],['transmutation','study',{studyRequirements:{vital:57600}},30],
  ['covenant','study',{studyRequirements:{communication:28800}},30],['mysticism','study-liturgy',{liturgyRequirements:[3600]},30],
  ['godhood','refine-firmament',{alignmentRequirements:[4800]},30]
 ]){
  const unit=system==='mysticism'||system==='godhood'?'amount':'effort';
  const t={kind,seconds:4,[unit]:4,dc:17,cost:3},seconds=nativePreparationSeconds(system,law,t);
  assert.equal(seconds,cadence*4);
  const part=fitNativePractice(system,t,seconds,2*cadence+1);
  assert.deepEqual(part,{...t,[unit]:2,seconds:2*cadence});
  assert.equal(nativePreparationSeconds(system,law,part),part.seconds);
  assert.equal(fitNativePractice(system,t,seconds,cadence-1),undefined);
  assert.equal(fitNativePractice(system,{...t,seconds:200},200,49),undefined);
  assert.equal(fitNativePractice(system,{...t,kind:'prove'},seconds,seconds-1),undefined);
 }
});
