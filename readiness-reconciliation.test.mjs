import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {nativeCapacity} from './personal-reserves.mjs';

const request=(s,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'private-'+s.revision,
 expectedRevision:s.revision,intent:'gm-register',inputs});
function setup(){
 const s=currentFixture('reserves');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Visitor');
 const b={actors:{},entities:{},facts:{},lifecycles:{},martialEnroll:{},historicalAttainment:{},
   ...martialProductionFoundation({progressionDifficulty:'high'})};
 for(const [id,opening] of [['elder',{vital:100}],['guard',{vital:0}],['master',{}]]){
  const fact='fact-'+id,person='person-'+id,context='fact-aim-'+id;
  b.actors[id]={controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,living:ordinaryHuman(id),
   knowledge:[fact,context],agency:{personality:{ambition:72,diligence:65,caution:47,sociability:36,compassion:51},
   relationships:{},consents:[],shareable:[],memory:[],carePolicy:'trusted',goals:[],routine:{interval:3600,nextAt:0}}};
  b.entities[person]={kind:'person',name:id,summary:'A local maker.',links:[{kind:'actor',id}]};
  b.facts[fact]={kind:'fact',discovery:'narrative',entityId:person,text:'Trained for a hundred years at the mountain pass.'};
  b.facts[context]={...b.facts[fact],text:'Travels ready for an ambush at the river.'};
  b.lifecycles[id]={ageSeconds:150*31536000};
  b.martialEnroll[id]={law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'SS'}};
  b.historicalAttainment[id]={fact,native:{martial:{realm:20,...opening}}};
 }
 const q=request(s,b),out=resolveCurrent(s,q,'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,180));
 return {s:out.state,source:q.requestId};
}
const ask=(s,...openings)=>request(s,{reconcileReadiness:{openings}});
const row=source=>({id:'elder',path:'martial',source,context:'fact-aim-elder',current:100,old:100,percent:88});
test('new attained lives respect authored sums including zero and cannot be reclassified as legacy',()=>{
 const {s,source}=setup();
 assert.equal(s.martial.guard.vital,0);assert.equal(s.martial.elder.vital,100);
 assert.equal(s.martial.master.vital,nativeCapacity(s,'master','martial'));
 assert.ok(s.martial.master.vital>100000);
 assert.equal(resolveCurrent(s,ask(s,row(source)),'gm').result.status,'rejected');
});
test('one private correction keeps net spending, rejects stale, unrelated, duplicate and unauthorised rows atomically',()=>{
 const {s,source}=setup();
 // Emulate an older receipt with no opening marker and 84 already paid.
 delete s.history[source].result.world.historicalAttainment.elder.openingRecorded;
 s.martial.elder.vital=16;validate(s);
 const seen=structuredClone(s),x={...row(source),current:16},q=ask(s,x);
 assert.equal(resolveCurrent(s,q,'player').result.status,'rejected');
 for(const changes of [{current:15},{id:'a'},{context:'fact-aim-guard'},{old:0},{percent:101},{source:'missing'},{path:'runic'}]){
  const bad={...x,...changes};
  assert.equal(resolveCurrent(s,ask(s,bad),'gm').result.status,'rejected');
 }
 assert.equal(resolveCurrent(s,ask(s,x,x),'gm').result.status,'rejected');
 const {state:t,result:r}=resolveCurrent(s,q,'gm');
 assert.equal(r.status,'committed');assert.equal(r.elapsed,0);
 const value=Math.floor(nativeCapacity(s,'elder','martial')*88/100)-84;
 assert.equal(t.martial.elder.vital,value);assert.equal(t.martial.guard.vital,0);
 assert.equal(t.rng,s.rng);assert.equal(t.time,s.time);
 assert.deepEqual(t.history[source],s.history[source]);assert.deepEqual(t.actors,s.actors);
 assert.deepEqual(resolveCurrent(t,q,'gm').result,r);
 assert.equal(resolveCurrent(t,ask(t,{...x,current:value}),'gm').result.status,'rejected');
 assert.deepEqual(s,seen);validate(t);
});
