import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate} from './engine.mjs';
import {gmPlayerStep} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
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

const day=86400,high={progressionDifficulty:'high'};
const heritage=heritageFoundation(high),spatial=spatialLifeFoundation(high);
const divine=divineFoundation({batch:()=>({entities:{},facts:{}}),entity:()=>({}),fact:()=>({})},high);
// The same native laws as the shared classroom, but the player is elsewhere.
// The scheduler must choose the student's goal, without a practiceWith roster.
const courses=[
 ['martial',martialProductionFoundation(high),{kind:'condition',subject:'flesh',effort:2,cost:0,vitalCost:0}],
 ['arcane',heritage,{kind:'study-principle',subject:'light',effort:1},historicalArcane,{circle:0,learnedSpells:[]}],
 ['soul',soulFoundation(high)[1],{kind:'study-perception',cost:0,su:1,effort:1},historicalSoul,{stage:1,su:10},'su'],
 ['runic',heritage,{kind:'study-glyph',subject:'light-illuminate',effort:1}],
 ['dimensional',spatial,{kind:'study',subject:'orientation',effort:1},historicalDimensional,{attainment:1,sru:10},'sru'],
 ['transmutation',spatial,{kind:'study',subject:'vital',effort:1},historicalGenesis,{stage:1,gcu:10},'gcu'],
 ['covenant',faithFoundation(high),{kind:'study',subject:'communication',effort:1},historicalCovenant,{grade:1,spirit:'echo',cru:10},'cru'],
 ['mysticism',divine,{kind:'study-liturgy',site:'shrine',amount:1}]
];
function school([key,defs,terms,seed,baseline,reserve],{profile='B',funds=3,cooldown}={}){
 const s=currentFixture('quiet-'+key),location='school',law='foundation-'+key;
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 s.actors.b={...structuredClone(s.actors.a),location,controller:'world',living:ordinaryHuman('Student'),agency:{
  personality:{ambition:90,diligence:90,caution:30,compassion:30,sociability:50},relationships:{},goals:[],
  // In the funding case a single daily study block isolates spending from
  // later choices such as Soul meditation. The cooldown case stays active.
  memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:cooldown?3600:day,nextAt:0}}};
 Object.assign(s.actors.b.living.health,{stamina:100,maxStamina:100});
 const talent=key==='runic'?profile:{group:key,disciplines:[key],profile};
 const inputs={[key+'Laws']:defs[key+'Laws'],[key+'Enroll']:{b:{law,talent}},
  targets:{study:{location,progress:0,[key]:{law,seconds:120,dc:1,...terms}}}};
 if(key==='martial')Object.assign(inputs,defs);
 if(key==='transmutation'||key==='runic')inputs.items=defs.items;
 if(key==='covenant'||key==='mysticism'){
  const sacred=key==='mysticism';
  const echo={...structuredClone(s.actors.b),living:ordinaryHuman('Echo'),knowledge:['fact-shrine']};
  delete echo.agency.routine;
  inputs.actors={echo};
  inputs.entities={shrine:{kind:sacred?'site':'spirit',name:'Echo',summary:'Local presence',links:[{kind:'actor',id:'echo'}]}};
  inputs.facts={'fact-shrine':{kind:'fact',entityId:'shrine',text:'Local shrine.',discovery:'narrative'}};
  if(sacred){
   echo.living.origin='divine';inputs.divinities={echo:{origin:'traditional'}};
   inputs.mysticismSites={shrine:{law,location,patron:'echo',fact:'fact-shrine'}};
  }else inputs.spirits={echo:{fact:'fact-shrine',axis:1,nature:'wind'}};
 }
 const {state:n,result}=resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:0,
  requestId:'setup',intent:'gm-register',inputs},'gm');
 assert.equal(result.status,'committed',JSON.stringify(result).slice(0,220));
 const owner=key==='soul'?'souls':key,student=n.actors.b;
 if(inputs.actors)student.knowledge.push('fact-shrine');
 if(seed)Object.assign(n[owner].b,seed(n,'b',baseline));
 if(reserve)n[owner].b[reserve]=funds;
 else if(key==='martial')student.living.health.stamina=funds;
 else student.mana=funds*(key==='mysticism'?2:1);
 student.agency.goals.push({id:'learn',targetId:'study',intent:'cultivate-'+key,motive:'growth',
  priority:100,repeat:true,done:false,...(cooldown?{cooldown}:{})});
 validate(n);return n;
}
function passage(s){
 const q={requestId:'day',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  actorId:'a',intent:'wait',targetId:'wait-period-'+day};
 const {state,result}=gmPlayerStep(s,q,'player',{maxSeconds:day,worldTurns:1});
 assert.equal(result.status,'committed',result.reason);
 validate(state);assert.equal(state.time,s.time+day);
 assert.deepEqual(state.actors.a,s.actors.a);
 return state;
}
for(const course of courses){
 const [key,,terms,,,reserve]=course,owner=key==='soul'?'souls':key;
 const funds=s=>reserve?s[owner].b[reserve]:key==='martial'?s.actors.b.living.health.stamina:s.actors.b.mana;
 const gain=s=>{const m=s[owner].b;return (key==='martial'?m.training.flesh:key==='soul'?m.perception:key==='mysticism'?m.liturgy?.[0]:m.study[terms.subject])??0;};
 test('the calendar prices '+key+' practice against this NPC’s own recovery',()=>{
  const start=school(course),tired=structuredClone(start);
  tired.actors.b.practiceLoad={at:tired.time,load:57600};
  const rested=passage(start),spent=passage(tired);
  assert.ok(gain(spent)>0&&gain(spent)<gain(rested));
  assert.equal(funds(rested),funds(spent));assert.equal(spent.targets.study.progress,3);
  assert.ok(spent.actors.b.practiceLoad.at<=spent.time);
  assert.equal(spent.actors.a.practiceLoad,undefined);
 });
 test('quiet day preserves '+key+' aptitude and spends only funded sessions',()=>{
  function trained(profile){
   const before=school(course,{profile}),after=passage(before);
   assert.equal(after.targets.study.progress,3);
   assert.equal(funds(after),0);
   assert.deepEqual(after[owner].b.proofs,before[owner].b.proofs);
   return gain(after)-gain(before);
  }
  const ordinary=trained('B'),exceptional=trained('SS');
  assert.ok(ordinary>0);
  assert.ok(exceptional>ordinary);
 });
 test('quiet day revisits '+key+' practice only after an eight-hour cooldown',()=>{
  const cooldown=8*3600,before=school(course,{funds:10,cooldown}),after=passage(before);
  const sessions=Object.values(after.history).map(h=>h.result).filter(r=>r.npcAction?.targetId==='study');
  assert.ok(sessions.length>=2&&sessions.length<=3,'expected 2 or 3 sessions, got '+sessions.length);
  assert.equal(after.targets.study.progress,sessions.length);
  assert.equal(funds(before)-funds(after),sessions.length*(key==='mysticism'?2:1));
  assert.ok(gain(after)>gain(before));
  assert.deepEqual(after[owner].b.proofs,before[owner].b.proofs);
  let eligible=before.time;
  for(const r of sessions){
   assert.equal(r.elapsed,120);
   assert.equal(r.sustained,undefined);
   assert.ok(r.concurrent.startedAt>=eligible);
   assert.ok(r.concurrent.completedAt<=after.time);
   eligible=r.concurrent.completedAt+cooldown;
  }
 });
}

for(const course of courses)test('a split '+course[0]+' session keeps its original spending and rest interval',()=>{
 const before=school(course,{}),whole=passage(before);
 let current=structuredClone(before);
 for(const seconds of [180,180,day-360]){
  const q={actorId:'a',requestId:'partial-'+current.time,campaignId:current.campaignId,rulesVersion:current.rulesVersion,
   expectedRevision:current.revision,intent:'wait',targetId:(seconds>3600?'wait-period-':'wait-')+seconds};
  const out=gmPlayerStep(current,q,'player',{maxSeconds:seconds,worldTurns:1});
  assert.equal(out.result.status,'committed',out.result.reason);
  validate(out.state);current=JSON.parse(JSON.stringify(out.state));
  if(current.time===before.time+180)assert.equal(current.targets.study.progress,1);
 }
 const owner=course[0]==='soul'?'souls':course[0];
 assert.equal(current.targets.study.progress,whole.targets.study.progress);
 assert.equal(current.actors.b.agency.routine.nextAt,whole.actors.b.agency.routine.nextAt);
 assert.equal(current.actors.b.mana,whole.actors.b.mana);
 assert.deepEqual(current.actors.b.living.health,whole.actors.b.living.health);
 assert.deepEqual(current[owner].b,whole[owner].b);
});
test('an idle practitioner reconsiders after recovery within the same long skip',()=>{
 const start=school(courses[0]),b=start.actors.b;
 b.agency.goals=[];b.practiceLoad={at:start.time,load:57600};
 Object.assign(b.agency.personality,{ambition:25,diligence:25,caution:90});
 const whole=passage(start);
 let split=start;
 for(const id of ['morning','evening']){
  const q={requestId:id,campaignId:split.campaignId,rulesVersion:split.rulesVersion,expectedRevision:split.revision,
   actorId:'a',intent:'wait',targetId:'wait-period-43200'};
  const out=gmPlayerStep(split,q,'player',{maxSeconds:43200,worldTurns:1});
  assert.equal(out.result.status,'committed',out.result.reason);
  split=out.state;
 }
 assert.equal(whole.targets.study.progress,3);
 assert.deepEqual(whole.martial.b,split.martial.b);
 assert.deepEqual(whole.actors.b.practiceLoad,split.actors.b.practiceLoad);
});
