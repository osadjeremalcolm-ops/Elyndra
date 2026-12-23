import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';
import {populationWeights} from './inheritance.mjs';
import {runGmBatch,reconcileGmBatch,compactScene} from './gm-turn.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

import {heritageFoundation} from './starting-world-heritage.mjs';
import {soulFoundation} from './world-native-integration.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {divineFoundation} from './starting-world-divine.mjs';
import {historicalSoul} from './soul.mjs';
import {historicalArcane} from './arcane.mjs';
import {historicalDimensional} from './dimensional.mjs';
import {historicalGenesis} from './transmutation.mjs';
import {historicalCovenant} from './covenant.mjs';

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
const enrolled=()=>{const s=setup();return resolve(s,join(s),'gm').state;};
function classBatch(s,units,options={}){
 const q={...lesson(s),requestId:'classroom-'+s.revision};
 if(units===1)delete q.inputs;else q.inputs.sustainedSessions=units;
 return {campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'player',action:q,options:{maxSeconds:120*units,...options}}]};
}
test('seven pupils share a single interval independently of the background budget',()=>{
 const n=enrolled();
 for(let i=0;i<6;i++){n.actors['peer'+i]=structuredClone(n.actors.b);n.martial['peer'+i]=structuredClone(n.martial.b);}
 const batch=classBatch(n,5,{worldTurns:1}),{state,result}=runGmBatch(n,batch);
 assert.equal(state.time,600);
 assert.deepEqual(result.grounding.learning.paths.map(p=>p.discipline),['martial']);
 assert.equal(result.grounding.learning.voices,undefined);
 const rows=result.steps[0].practiceReview;assert.equal(rows.length,7);
 for(const {actorId,requestId,sessions} of rows){
  assert.equal(sessions,5);assert.equal(state.actors[actorId].living.health.stamina,95);
  assert.equal(state.martial[actorId].training.flesh,480);assert.equal(state.history[requestId].result.concurrent.worldElapsed,0);
 }
 const confirmed=reconcileGmBatch(state,batch,'gm');assert.deepEqual(confirmed.steps[0].practiceReview,rows);
 assert.equal(runGmBatch(state,batch).state,state);
 batch.steps[0].options.worldTurns=2;
 assert.throws(()=>reconcileGmBatch(state,batch,'gm'),/conflict/);validate(state);
});
test('a pupil gets the same hour and costs across long, split and repeated short turns',()=>{
 const n=enrolled();
 const run=(s,k,options)=>runGmBatch(s,classBatch(s,k,options)).state;
 const read=s=>[s.time,s.martial.b.training.flesh,s.actors.b.living.health.stamina,s.actors.a.living.health.stamina];
 const full=run(n,30);assert.deepEqual(read(full),[3600,2880,70,70]);
 let split=n;for(let i=0;i<6;i++)split=run(split,5);
 assert.deepEqual(read(split),read(full));
 assert.deepEqual(read(run(n,1,{repeat:30,maxSeconds:4500})),read(full));
 assert.deepEqual(read(run(n,60)),[7200,5760,40,40]);validate(split);
});
test('distinguish same-place bystanders and allow different exercises only by invitation',()=>{
 const n=enrolled();n.targets.other={...structuredClone(n.targets.exercise),martial:{...n.targets.exercise.martial,effort:1}};
 n.actors.b.agency.goals[0].targetId='other';
 const batch=classBatch(n,5);
 assert.equal(runGmBatch(n,batch).state.martial.b.training.flesh,0);
 batch.steps[0].practiceWith={b:'other'};
 const {state,result}=runGmBatch(n,batch);
 assert.equal(state.martial.b.training.flesh,240);
 assert.equal(result.steps[0].practiceReview[0].sessions,5);
 assert.equal(reconcileGmBatch(state,batch,'gm').committed,1);
 batch.steps[0].practiceWith={};
 assert.throws(()=>reconcileGmBatch(state,batch,'gm'),/roster conflict/);
 assert.equal(runGmBatch(n,batch).state.martial.b.training.flesh,0);
});
test('continuous partial units accumulate only for unchanged study and stop at real cooldowns',()=>{
 const n=enrolled();n.targets.other=structuredClone(n.targets.exercise);
 n.targets.other.martial.seconds=180;n.actors.b.agency.goals[0].targetId='other';
 const run=s=>{const batch=classBatch(s,1);batch.steps[0].practiceWith={b:'other'};return runGmBatch(s,batch).state;};
 const first=run(n);assert.equal(first.martial.b.training.flesh,0);
 const second=run(first);assert.equal(second.actors.b.living.health.stamina,99);
 assert.equal(run(second).actors.b.living.health.stamina,98);
 const changed=structuredClone(first);changed.targets.other.martial.effort=1;
 assert.equal(run(changed).actors.b.living.health.stamina,100);
 const cool=enrolled();cool.actors.b.agency.goals[0].cooldown=3600;
 const lesson1=runGmBatch(cool,classBatch(cool,5)).state;
 assert.equal(lesson1.martial.b.training.flesh,96);
 assert.equal(runGmBatch(lesson1,classBatch(lesson1,5)).state.martial.b.training.flesh,96);
});
test('a tactical pupil can practise at peace and an occupied pupil keeps their choice',()=>{
 const n=enrolled();n.actors.b.agency.combatTactics=true;
 assert.equal(runGmBatch(n,classBatch(n,5,{maxSeconds:1200})).state.martial.b.training.flesh,480);
 const m=enrolled();m.targets.duty=structuredClone(m.targets.exercise);
 const a=m.actors.b.agency;a.personality.ambition=26;a.goals[0].priority=70;
 a.goals.push({...a.goals[0],targetId:'duty',motive:'duty',id:'duty',priority:100});
 const {state,result}=runGmBatch(m,classBatch(m,5));
 assert.equal(result.steps[0].practiceReview[0].stop,'other-choice');
 assert.equal(state.martial.b.training.flesh,0);assert.equal(state.actors.b.living.health.stamina,100);
});
test('ordinary first study draws once on commit, never on rejection, replay or NPC study',()=>{
 const s=setup(),{inputs,...q}=lesson(s),weights=s.inheritancePools['continental-martial'].weights;
 for(const k of Object.keys(weights))weights[k]=k==='ordinary'?1000000:0;
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=0;
 const denied=resolve(tired,q,'player');
 assert.equal(denied.result.reason,'stamina');assert.equal(denied.state.rng,s.rng);
 assert.equal(denied.state.inheritanceDraws?.a,undefined);assert.equal(denied.state.martial.a,undefined);
 const out=resolve(s,q,'player'),n=out.state;
 assert.equal(out.result.nativeEnrollment.discipline,'martial');
 assert.deepEqual(n.inheritanceDraws.a,[{pool:'continental-martial',trait:null,revision:n.revision}]);
 assert.equal(resolve(n,q,'player').state,n);
 const next=resolve(n,{...q,requestId:'practice-again',expectedRevision:n.revision},'player');
 assert.equal(next.result.status,'committed');assert.equal(next.state.rng,n.rng);
 assert.deepEqual(next.state.inheritanceDraws,n.inheritanceDraws);validate(next.state);
 const npc=structuredClone(s);delete npc.martial.b;npc.actors.b.living=ordinaryHuman('Peer');
 const peer=resolve(npc,{...q,actorId:'b',intent:'npc-turn',targetId:'b'},'world');
 assert.equal(peer.result.nativeEnrollment.discipline,'martial');
 assert.equal(peer.state.inheritanceDraws?.b,undefined);validate(peer.state);
});
test('mixed class carries across contiguous saved turns only, and a GM can end it',()=>{
 const n=enrolled();n.targets.peerWork=structuredClone(n.targets.exercise);
 n.actors.b.agency.goals[0].targetId='peerWork';
 const batch=classBatch(n,5);batch.steps[0].practiceWith={b:'peerWork'};
 const first=runGmBatch(n,batch),restored=JSON.parse(JSON.stringify(first.state));
 const row=first.result.steps[0].practiceReview[0];
 assert.equal(row.gain,480);
 assert.equal(row.expenditure.find(x=>x.resource==='stamina').amount,5);
 assert.equal(Object.hasOwn(restored.history[batch.steps[0].action.requestId].result,'practice'),false);
 row.expenditure.length=0;
 assert.ok(reconcileGmBatch(restored,batch,'gm').steps[0].practiceReview[0].expenditure.length);
 const continued=classBatch(restored,5);
 const out=runGmBatch(restored,continued);
 assert.equal(out.state.martial.b.training.flesh,960);
 assert.equal(reconcileGmBatch(out.state,continued,'gm').committed,1);
 continued.steps[0].practiceWith={};
 assert.equal(runGmBatch(restored,continued).state.martial.b.training.flesh,480);
});

const high={progressionDifficulty:'high'};
const heritage=heritageFoundation(high),spatial=spatialLifeFoundation(high);
for(const [key,defs,kind,terms,seed,baseline] of [
 ['soul',soulFoundation(high)[1],'study-perception',{cost:0,su:1,effort:1},historicalSoul,{stage:1,su:10}],
 ['arcane',heritage,'study-principle',{subject:'light',effort:1},historicalArcane,{circle:0,learnedSpells:[]}],
 ['runic',heritage,'study-glyph',{subject:'light-illuminate',effort:1}],
 ['dimensional',spatial,'study',{subject:'orientation',effort:1},historicalDimensional,{attainment:1,sru:10}],
 ['transmutation',spatial,'study',{subject:'vital',effort:1},historicalGenesis,{stage:1,gcu:10}],
 ['covenant',faithFoundation(high),'study',{subject:'communication',effort:1},historicalCovenant,{grade:1,spirit:'echo',cru:10}],
 ['mysticism',divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},high),'study-liturgy',{site:'shrine',amount:1}]
])test('independently paid shared study in '+key,()=>{
 const s=setup(),law='foundation-'+key,owner=key==='soul'?'souls':key;
 delete s.martial.b;s.actors.b.living=ordinaryHuman('Peer');
 const target={location:'yard',progress:0,[key]:{law,kind,seconds:120,dc:1,...terms}};
 const talent=key==='runic'?'B':{group:key,disciplines:[key],profile:'B'};
 const input={[key+'Laws']:defs[key+'Laws'],[key+'Enroll']:{a:{law,talent},b:{law,talent}},targets:{study:target}};
 if(key==='transmutation'||key==='runic')input.items=defs.items;
 if(key==='covenant'||key==='mysticism'){
  const divine=key==='mysticism';
  s.actors.echo={...structuredClone(s.actors.a),controller:'echo',knowledge:['fact-shrine']};
  s.world.entities.shrine={revision:s.revision,kind:divine?'site':'spirit',name:'Echo',summary:'Local presence',links:[{kind:'actor',id:'echo'}]};
  s.world.facts['fact-shrine']={revision:s.revision,kind:'fact',entityId:'shrine',text:'The students know the shrine.',discovery:'narrative'};
  for(const id of ['a','b'])s.actors[id].knowledge.push('fact-shrine');
  if(divine){s.actors.echo.living.origin='divine';s.divinities={echo:{origin:'traditional',revision:s.revision,dp:0}};input.mysticismSites={shrine:{law,location:'yard',patron:'echo',fact:'fact-shrine'}};}
  else input.spirits={echo:{fact:'fact-shrine',axis:1,nature:'wind'}};
 }
 const o=resolve(s,author(s,'study-site',input),'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,160));
 const n=o.state,intent='cultivate-'+key;
 for(const id of ['a','b'])if(seed)Object.assign(n[owner][id],seed(n,id,baseline));
 Object.assign(n.actors.b.agency.goals[0],{targetId:'study',intent});
 validate(n);
 const batch=classBatch(n,2);Object.assign(batch.steps[0].action,{targetId:'study',intent});
 const {state,result}=runGmBatch(n,batch);
 assert.equal(state.time,240,JSON.stringify(result).slice(0,210));
 assert.equal(result.steps[0].practiceReview[0]?.sessions,2,JSON.stringify(result.steps[0].practiceReview));
 assert.deepEqual(result.grounding.learning.paths.map(p=>p.discipline),[key]);
 const recalled=compactScene(JSON.parse(JSON.stringify(state)),'a').grounding;
 assert.deepEqual(recalled.learning.paths,result.grounding.learning.paths);
 const progress=m=>key==='soul'?m.perception:key==='mysticism'?m.liturgy[0]:m.study[terms.subject];
 const reserve={soul:'su',dimensional:'sru',transmutation:'gcu',covenant:'cru'}[key];
 for(const id of ['a','b']){
  const funds=x=>reserve?x[owner][id][reserve]:x.actors[id].mana;
  assert.equal(funds(n)-funds(state),key==='mysticism'?4:2);
  assert.ok(progress(state[owner][id])>0);
  assert.deepEqual(state[owner][id].proofs,n[owner][id].proofs);
 }
 validate(state);
});
test('the actual interval limits everyone and proof readiness stops only its owner',()=>{
 const n=enrolled();n.actors.a.living.health.stamina=2;
 const out=runGmBatch(n,classBatch(n,5));
 assert.equal(out.state.time,240);assert.equal(out.result.steps[0].practiceReview[0].sessions,2);
 const next=enrolled();
 const law=next.martialLaws[next.martial.b.law],threshold=law.benchmarks.flesh;
 next.martial.b.training.flesh=threshold-30;
 const paid=runGmBatch(next,classBatch(next,5));
 assert.equal(paid.state.martial.b.training.flesh,threshold);
 assert.equal(paid.state.actors.b.living.health.stamina,99);
 assert.deepEqual(paid.state.martial.b.proofs,[]);
 assert.equal(paid.state.actors.a.living.health.stamina,95);
 assert.equal(paid.result.steps[0].practiceReview[0].gain,30);
});
