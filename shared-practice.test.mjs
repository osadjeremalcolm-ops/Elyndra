import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';
import {populationWeights} from './inheritance.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const author=(s,requestId,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId,intent:'gm-register',inputs});
const enrollment=profile=>({law,talent:{group:'martial',disciplines:['martial'],profile},focus:'vital-architecture'});
function setup(){
 const s=currentFixture('classroom');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Student');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Peer'),agency:{
  personality:{ambition:90,diligence:90,caution:30,compassion:30,sociability:50},relationships:{},goals:[],
  memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 for(const a of ['a','b'])Object.assign(s.actors[a].living.health,{stamina:100,maxStamina:100});
 const foundation=martialProductionFoundation({progressionDifficulty:'high'});
 const t={location:'yard',progress:0,martial:{law,kind:'condition',subject:'flesh',effort:2,cost:0,vitalCost:0,seconds:120,dc:1}};
 const pool={nativeLaw:'martial-v1',traits:Object.keys(foundation.inheritanceCatalog),weights:{...populationWeights}};
 const o=resolve(s,author(s,'setup',{...foundation,inheritancePools:{'continental-martial':pool},targets:{exercise:t},martialEnroll:{b:enrollment('A')}}),'gm');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));o.state.actors.b.agency.goals.push({id:'study',targetId:'exercise',intent:'cultivate-martial',motive:'growth',priority:100,repeat:true,done:false});return o.state;
}
const join=s=>author(s,'late',{martialEnroll:{a:enrollment('B')}});
const lesson=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'practice',expectedRevision:s.revision,actorId:'a',intent:'cultivate-martial',targetId:'exercise',inputs:{sustainedSessions:5}});
const play=(s,q=lesson(s))=>lockedGameplayOperation(s,q,'player',{worldTurns:1,maxSeconds:600});
test('late first enrollment leaves a single inheritance record even for an ordinary outcome',()=>{
 const s=setup(),q=join(s),weights=s.inheritancePools['continental-martial'].weights;
 for(const k of Object.keys(weights))weights[k]=k==='ordinary'?1000000:0;
 const out=resolve(s,q,'gm');assert.equal(out.state.inheritanceDraws.a[0].trait,null);assert.equal(out.result.status,'committed');
 assert.deepEqual(out.state.inheritanceDraws.a.map(x=>x.pool),['continental-martial']);
 assert.equal(out.state.inheritanceDraws.b,undefined);
 const replay=resolve(out.state,q,'gm');assert.equal(replay.state,out.state);validate(replay.state);
});
test('a due peer funds their own practice in one classroom interval',()=>{
 const start=setup(),s=resolve(start,join(start),'gm').state,q=lesson(s),out=play(s,q);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(out.state.time,600);assert.ok(out.state.martial.b.training.flesh>out.state.martial.a.training.flesh);
 assert.equal(out.state.actors.b.living.health.stamina,95);
 const r=Object.values(out.state.history).find(h=>h.result.concurrent)?.result;
 assert.equal(r.sustained.sessions,5);assert.equal(r.concurrent.worldElapsed,0);
 assert.equal(play(out.state,q).state.martial.b.training.flesh,out.state.martial.b.training.flesh);validate(out.state);
});
test('a class does not train a peer before they are due',()=>{
 const s=setup(),n=resolve(s,join(s),'gm').state;n.actors.b.agency.routine.nextAt=700;
 const out=play(n);assert.equal(out.state.time,600);assert.equal(out.state.martial.b.training.flesh,0);validate(out.state);
});
test('practice stops at personal stamina and does not borrow an earlier start',()=>{
 for(const [stamina,nextAt] of [[2,0],[100,360]]){
  const s=setup(),n=resolve(s,join(s),'gm').state;
  n.actors.b.living.health.stamina=stamina;n.actors.b.agency.routine.nextAt=nextAt;
  const out=play(n);assert.equal(out.state.time,600);
  assert.equal(out.state.actors.b.living.health.stamina,stamina-2);
  assert.equal(out.state.actors.a.living.health.stamina,95);validate(out.state);
 }
});
test('GM class budget follows existing goals, respects explicit limits and reconciles once',()=>{
 const s=setup();s.actors.peer=structuredClone(s.actors.b);s.martial.peer=structuredClone(s.martial.b);
 const n=resolve(s,join(s),'gm').state;
 const batch={campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[{principal:'player',action:lesson(n),options:{maxSeconds:600}}]};
 const {state,result}=runGmBatch(n,batch);
 assert.equal(state.time,600,JSON.stringify(result).slice(0,260));
 assert.equal(state.actors.b.living.health.stamina,95);assert.equal(state.actors.peer.living.health.stamina,95);
 const confirmed=reconcileGmBatch(state,batch,'gm');assert.equal(confirmed.committed,1);
 assert.ok(confirmed.steps[0].practiceReview);
 batch.steps[0].options.worldTurns=1;
 assert.throws(()=>reconcileGmBatch(state,batch,'gm'),/conflict/);
 const limited=runGmBatch(n,batch).state;
 assert.equal(limited.actors.b.living.health.stamina+limited.actors.peer.living.health.stamina,195);
 validate(limited);
});
