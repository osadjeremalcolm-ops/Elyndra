import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonAt,validateLessons} from './living-lessons.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,civilisationContext} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {compactScene} from './gm-turn.mjs';
import {recoveryView} from './living-recovery.mjs';

test('A practical exercise can travel. It must have a pupil and match the work, even across disciplines',()=>{
 const s={time:100,actors:{a:{knowledge:['stair','reed']},b:{knowledge:['stair']}},
  homelandWorkshops:{originals:{stair:{revision:2,path:'martial',location:'bridge'},
   reed:{revision:4,path:'martial',location:'delta'}},pupils:{a:{gate:{martial:'reed'}}}},livingRecovery:{}};
 const read=(id,issue)=>lessonAt(s,id,'port',issue,'ordinary');
 assert.equal(read('a','displacement'),undefined);
 assert.equal(read('b','damage'),undefined);
 assert.deepEqual(read('a','damage'),{kind:'workshop',revision:4});
 const attend=fact=>({civic:{kind:'workshop-attend',subject:'gate',path:'martial',actorId:'a',fact}});
 const shift={elapsed:50,revision:3,civic:{kind:'recovery-prepare',actorId:'a',issue:'damage',path:'ordinary',
  location:'port',at:80,lesson:{kind:'workshop',revision:2}}};
 validateLessons(s,[attend('stair'),shift,attend('reed')]);
 assert.throws(()=>validateLessons(s,[shift,attend('stair')]));
 shift.civic.lesson.revision=4;
 assert.throws(()=>validateLessons(s,[attend('stair'),shift,attend('reed')]));
});

test('Checked readings are local, require a relevant method and never stack or promote a disputed story',()=>{
 const s={time:120,actors:{a:{knowledge:['edition','note','tale','source']}},world:{facts:{source:{kind:'belief'}}},
  nationalArchives:{editions:{charter:{form:'runic',fact:'edition'}},readers:{a:{charter:{at:10,location:'ford',revision:3}}}},
  legacyInquiry:{studies:{a:{note:{site:'ford',fact:'note',path:'runic',checkedBy:'b',checkedAt:90,checkedRevision:6}}}},
  generationLines:{heard:{a:{source:{source:'source',origin:'ford',fact:'tale',checkedAt:100,checkedRevision:7}}}}};
 const read=(where,path,t)=>lessonAt(s,'a',where,'rounds',path,t);
 assert.equal(read('hill','runic',120),undefined);
 assert.equal(read('ford','soul',120),undefined);
 assert.equal(read('ford','runic',5),undefined);
 assert.deepEqual(read('ford','runic',89),{kind:'archive',revision:3});
 assert.deepEqual(read('ford','runic',120),{kind:'inquiry',revision:6});
 s.world.facts.source.kind='fact';
 assert.deepEqual(read('ford','runic',120),{kind:'story',revision:7});
 s.actors.a.knowledge=['tale'];
 assert.equal(read('ford','runic',120),undefined);
});

test('Ironwatch links a personal account to a later paid shift only after comparison. Private chronology stays private',()=>{
 let s=createStartingWorld({campaignId:'district',playerName:'Lina',region:'dravaryn'});
 const teller='guild-adventurers-leader',source='fact-power-winterwatch';
 const q=()=>inspectGmContextState(s,'gm','a',{peoples:{history:true}}).peoples.history;
 assert.throws(()=>inspectGmContextState(s,'player','a',{peoples:{history:true}}));
 assert.throws(()=>inspectGmContextState(s,'gm','a',{peoples:{history:1}}));
 assert.ok(!inspectGmContextState(s,'gm','a',{peoples:{}}).peoples.history);
 const option=(id,kind,subject,path)=>civilisationContext(s,id).options.find(o=>
  o.kind===kind&&(!subject||o.subject===subject)&&o.path===path);
 const plan=()=>recoveryView(s,'a').options.find(o=>o.path==='ordinary');
 function pay(id,kind,k,path){
  const o=option(id,kind,k,path);assert.ok(o,'missing '+[id,kind,k,path]);
  const request={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
   requestId:'learning-'+s.revision,actorId:id,targetId:o.targetId,intent:'attempt'};
  const who=id==='a'?'player':'gm';
  const {state,result}=resolveCurrent(s,request,who);
  assert.equal(result.status,'committed',result.reason);
  assert.equal(result.roll,null);
  assert.equal(state.time-s.time,o.seconds);
  assert.equal(result.staminaDelta,-o.stamina);
  assert.equal(resolveCurrent(state,request,who).state,state);
  validate(state);s=state;
  return result;
 }
 const base=plan();
 pay(teller,'memory-study',source);
 pay('a','generation-ask',teller);
 pay(teller,'generation-tell',null,'ordinary');
 assert.ok(!compactScene(s,'a',{scene:'dialogue'}).civicLife.remembered);
 pay('a','generation-hear',teller);
 assert.equal(plan().lesson,undefined);
 assert.ok(!s.actors.a.knowledge.includes(source));
 pay('a','memory-study',source);
 assert.equal(plan().lesson,undefined);
 const check=pay('a','generation-compare',source);
 assert.equal(plan().capacity,base.capacity+Math.floor(base.capacity/4));
 assert.equal(plan().seconds,base.seconds);
 assert.equal(plan().stamina,base.stamina);
 assert.ok(!recoveryView(s,teller).options.some(o=>o.lesson));
 const r=pay('a','recovery-prepare',null,'ordinary');
 assert.match(JSON.stringify(gameplayActionWindows(r).windows),/Shelter routes/);
 assert.deepEqual(q().events.find(e=>e.revision===r.revision).lesson,{kind:'story',revision:check.revision});
 const saved=JSON.parse(JSON.stringify(s));validate(saved);
 const action=Object.values(saved.history).find(h=>h.result.revision===r.revision);
 action.result.civic.lesson.revision--;
 assert.throws(()=>validate(saved),/shelter lesson/);
});
