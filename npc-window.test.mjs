import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,nextNpcTurn,resolveScheduledNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';

function agency(goals=[]){
 return {personality:{ambition:90,diligence:90,caution:20,compassion:20,sociability:20},
  relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
}

test('a short parallel window rechecks the old and current site and records only the first fitting choice',()=>{
 const prior=currentFixture('window');
 for(const id of ['b','c']){
  prior.actors[id]={controller:'world',location:'docks',attribute:15,proficiency:2,mana:100,knowledge:[],living:ordinaryHuman('Pupil '+id),
   agency:agency([{id:'practice',targetId:id,intent:'practice',motive:'growth',priority:100,repeat:true,done:false}])};
  prior.targets[id]={location:'docks',progress:0};
 }
 const now=structuredClone(prior);
 now.time=22;
 const options={focusActor:'a',parallelFocus:'a',parallelBefore:prior,completeBy:22,deferred:new Map(),occupied:new Map()};
 assert.equal(nextNpcTurn(now,'world',options).actorId,'b');
 prior.targets.b.location='elsewhere';
 const source=JSON.stringify([prior,now]);
 const req=nextNpcTurn(now,'world',options);
 assert.equal(req.actorId,'c');
 const {state,result}=resolveScheduledNpcTurn(now,'world',options);
 assert.equal(result.status,'committed');
 assert.equal(result.npcAction.targetId,'c');
 assert.equal(state.time,22);
 assert.equal(state.revision,1);
 assert.deepEqual(state.actors.b,now.actors.b);
 assert.equal(JSON.stringify([prior,now]),source);
 validate(state);
 prior.targets.c.location='elsewhere';
 assert.equal(nextNpcTurn(now,'world',options),null);
});

test('scheduled native previews leave no speculative definition and match direct selection and payment',()=>{
 const start=currentFixture('native');start.world=emptyWorld('gm');
 Object.assign(start.actors.a,{attribute:100,living:ordinaryHuman('Pupil')});
 const law='foundation-dimensional',def=spatialLifeFoundation({progressionDifficulty:'high'}).dimensionalLaws[law];
 const offer=(kind,fields={},location='yard')=>({location,progress:0,dimensional:{law,kind,seconds:8,dc:1,...fields}});
 const inputs={dimensionalLaws:{[law]:def},dimensionalEnroll:{a:{law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'F'}}},
  targets:{awaken:offer('awaken'),recover:offer('recover',{effort:6}),open:offer('open-position',{subject:'axis-1'},'away')}};
 const request={rulesVersion:start.rulesVersion,campaignId:start.campaignId};
 const registered=resolve(start,{...request,requestId:'lessons',expectedRevision:0,intent:'gm-register',inputs},'gm');
 assert.equal(registered.result.status,'committed');
 const {state:s}=resolve(registered.state,{...request,requestId:'awaken',expectedRevision:1,actorId:'a',targetId:'awaken',intent:'cultivate-dimensional'},'player');
 s.dimensional.a.study.orientation=def.studyRequirements.orientation;
 Object.assign(s.actors.a,{controller:'world',agency:agency()});
 const original=JSON.stringify(s);
 assert.equal(nextNpcTurn(s,'world',{completeBy:s.time+1}),null);
 const q=nextNpcTurn(s,'world'),direct=resolve(s,q,'world'),selected=resolveScheduledNpcTurn(s,'world');
 assert.deepEqual(selected,direct);
 assert.match(selected.result.npcAction.targetId,/^native-training-/);
 assert.ok(selected.state.dimensional.a.open.includes('axis-1'));
 assert.ok(selected.state.dimensional.a.sru<s.dimensional.a.sru);
 assert.equal(JSON.stringify(s),original);
 validate(selected.state);
});
