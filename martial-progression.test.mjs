import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {gmPlayerStep} from './gameplay.mjs';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';
import {conventionalMartialPreparationHours as hours} from './historical-eras.mjs';
import {practiceCondition,practiceLoad} from './practice-recovery.mjs';
import {tissuePractice} from './martial-refinement.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {compactScene} from './gm-turn.mjs';
import {goalScore} from './npc-agency.mjs';

const foundation=martialProductionFoundation({progressionDifficulty:'high'});
const l=foundation.martialLaws[law];
test('physical foundations accelerate only the next tissue and preserve the full awakening work',()=>{
 assert.deepEqual(l.benchmarks,{flesh:28800,tendon:57600,bone:115200,marrow:230400,organ:460800});
 const proofs=[];
 for(const [i,k] of Object.keys(l.benchmarks).entries()){
  assert.equal(tissuePractice(l,k,120,[]),120);
  assert.equal(tissuePractice(l,k,120,proofs),120+72*i);
  proofs.push(k);
 }
 const a=hours(l,'A',undefined,foundation.martialTechniques);
 assert.deepEqual(a.slice(1,7).map(n=>n.toFixed(2)),['1.68','3.80','6.42','9.80','14.15','19.55']);
 assert.ok(a[6]-a[5]>5);
});
test('martial transitions compound in waves even after channel throughput and talent',()=>{
 let previous=Infinity;
 for(const profile of ['C','A','SS']){
  const h=hours(l,profile,undefined,foundation.martialTechniques);
  const work=h.map((v,i)=>v-h[i-1]);
  for(const stage of [8,10,13,17,20,23]){
   assert.ok(work[stage]>work[stage-1]*2.5);
   assert.ok(work[stage+1]<work[stage]*2);
  }
  assert.ok(h[24]>400000&&h[24]<previous);
  previous=h[24];
 }
});
function yard(){
 const s=currentFixture('conditioning');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Student');
 Object.assign(s.actors.a.living.health,{stamina:400,maxStamina:400});
 const exercise={location:'yard',progress:0,martial:{law,kind:'condition',subject:'flesh',effort:12,cost:0,vitalCost:0,seconds:120,dc:1}};
 const rest=(seconds,amount)=>({location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds,uses:1,manaRecovery:{amount,ceiling:100}}});
 const out=resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:0,requestId:'start',intent:'gm-register',inputs:{...foundation,
  targets:{exercise,break:rest(900,12),sleep:rest(28800,25)},martialEnroll:{a:{law,talent:{group:'martial',disciplines:['martial'],profile:'B'}}}}},'gm');
 assert.equal(out.result.status,'committed',out.result.reason);return out.state;
}
function play(s,n){
 const study=Number.isInteger(n),targetId=study?'exercise':n;
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:'a',requestId:'act-'+s.revision,
  targetId,intent:study?'cultivate-martial':'rest',...(study&&n>1?{inputs:{sustainedSessions:n}}:{})};
 const out=gmPlayerStep(s,q,'player',{maxSeconds:study?n*120:s.targets[n].healthCare.seconds,worldTurns:1});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,250));
 validate(out.state);return out.state;
}
test('dividing paid practice does not reset fatigue or change gain, time or expenditure',()=>{
 const s=yard(),one=play(s,1),unit=one.martial.a.training.flesh;
 const folded=play(s,60),split=[22,1,2,18,9,8].reduce(play,s);
 assert.deepEqual(folded.actors.a.practiceLoad,split.actors.a.practiceLoad);
 assert.equal(folded.time,7200);assert.equal(folded.time,split.time);
 assert.deepEqual(folded.actors.a.living.health,split.actors.a.living.health);
 const work=folded.martial.a.training.flesh;
 assert.equal(work,split.martial.a.training.flesh);
 assert.ok(work<60*unit&&work>23*unit);
 assert.equal(practiceCondition(folded.actors.a,folded.time).retentionPercent,30);
 const record=folded.history['act-'+s.revision].result;
 assert.match(JSON.stringify(gameplayActionWindows(record)),/Practice efficiency/);
 const recall=compactScene(folded,'a',{learning:{discipline:'martial'}}).grounding.learning;
 assert.equal(recall.practiceCondition.retentionPercent,30);
 const tired=play(folded,1);
 assert.ok(tired.martial.a.training.flesh>work);
 assert.ok(tired.martial.a.training.flesh<work+unit);
});
test('a short rest restores stamina independently of training fatigue, sleep and elapsed time release it',()=>{
 const s=play(yard(),42),short=play(s,'break');
 assert.ok(short.actors.a.living.health.stamina>s.actors.a.living.health.stamina);
 assert.equal(practiceLoad(short.actors.a,short.time),42*120*8-1800);
 assert.equal(practiceLoad(short.actors.a,short.time+86400),0);
 const fresh=play(short,'sleep');assert.equal(fresh.actors.a.practiceLoad,undefined);
 assert.equal(play(fresh,1).martial.a.training.flesh-fresh.martial.a.training.flesh,play(yard(),1).martial.a.training.flesh);
 s.actors.a.practiceLoad.at++;
 assert.throws(()=>validate(s),/practice load/);
});
test('fatigue shifts an NPC’s preferences while independent commitments keep their priority',()=>{
 const s=yard(),a=s.actors.a;
 a.agency={personality:{ambition:75,diligence:55,caution:80,compassion:50,sociability:50}};
 const preferences=()=>[
  {targetId:'exercise',intent:'cultivate-martial',motive:'growth'},
  {targetId:'break',intent:'rest',motive:'survival'},
  {targetId:'exercise',intent:'cultivate-martial',motive:'duty'}
 ].map(goal=>goalScore(s,'a',{...goal,priority:50}));
 const initial=preferences();a.practiceLoad={at:s.time,load:57600};
 const fatigued=preferences();
 assert.ok(fatigued[0]<initial[0]&&fatigued[1]>initial[1]);
 assert.equal(fatigued[2],initial[2]);
 s.time+=86400;assert.deepEqual(preferences(),initial);
});
