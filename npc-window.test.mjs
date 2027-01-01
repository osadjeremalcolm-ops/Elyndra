import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,nextNpcTurn,resolveScheduledNpcTurn} from './engine.mjs';
import {employerMemberships} from './npc-livelihood.mjs';
import {calendarTargetView} from './validation-targets.mjs';
import {goalRanking} from './npc-agency.mjs';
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

test('a closed window leaves nearby actors due and preserves both edges of a move',()=>{
 const prior=currentFixture('crossing');
 const old=prior.actors.a.location;
 for(const [id,location] of [['b',old],['c','gate'],['d','docks']]){
  prior.actors[id]={controller:'world',location,attribute:15,proficiency:2,mana:100,knowledge:[],living:ordinaryHuman('Pupil '+id),
   agency:agency([{id:'practice',targetId:id,intent:'practice',motive:'growth',priority:100,repeat:true,done:false}])};
  prior.targets[id]={location,progress:0};
 }
 const now=structuredClone(prior);
 now.actors.a.location='gate';
 now.time=22;
 const opts={focusActor:'a',parallelFocus:'a',parallelBefore:prior,completeBy:22,deferred:new Map(),occupied:new Map()};
 const before=JSON.stringify([prior,now]);
 assert.equal(nextNpcTurn(now,'world',{...opts,parallelBefore:now}),null);
 assert.equal(nextNpcTurn(now,'world',{...opts,parallelFocus:undefined}),null);
 assert.equal(nextNpcTurn(now,'world',opts).actorId,'d');
 assert.equal(nextNpcTurn(now,'world',{...opts,completeBy:1000}).actorId,'c');
 const beforeArrival=structuredClone(prior);delete beforeArrival.actors.d;
 assert.equal(nextNpcTurn(now,'world',{...opts,parallelBefore:beforeArrival}),null);
 assert.deepEqual([...opts.deferred],[]);
 assert.deepEqual([...opts.occupied],[]);
 assert.equal(JSON.stringify([prior,now]),before);
});

test('membership lookups keep registration order and never carry authority into a later decision',()=>{
 const first={members:{b:{role:'worker'}}},second={members:{b:{role:'owner'},c:{role:'clerk'}}};
 const s={targets:{},organisations:{guild:first,clinic:second}};
 const view=calendarTargetView(),one=view(s);
 assert.deepEqual(employerMemberships(one,'b'),['guild','clinic']);
 assert.deepEqual(employerMemberships(one,'c'),['clinic']);
 delete first.members.b;
 second.members.d={role:'student'};
 const two=view(s);
 assert.deepEqual(employerMemberships(two,'b'),['clinic']);
 assert.deepEqual(employerMemberships(two,'d'),['clinic']);
 assert.deepEqual(employerMemberships(two,'b'),employerMemberships(s,'b'));
});

test('a repeated growth assessment preserves tied priorities and observes changes on a fresh choice',()=>{
 const s=currentFixture('standing');
 const goals=['z','a'].map(id=>({id,targetId:'stone',intent:'practice',motive:'growth',priority:25,repeat:true,done:false}));
 Object.assign(s.actors.a,{controller:'world',agency:agency(goals),living:ordinaryHuman('Student')});
 const rank=goalRanking(s,'a');
 assert.deepEqual(rank().map(g=>g.id),['a','z']);
 assert.deepEqual(rank(null,[],{}).map(g=>g.id),['a','z']);
 goals[1].done=true;
 assert.deepEqual(goalRanking(s,'a')().map(g=>g.id),['z']);
});
