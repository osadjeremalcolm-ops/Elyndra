import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {emptyWorld} from './world-registry.mjs';
import {fightingStyleView} from './fighting-styles.mjs';
import {closeTraining} from './close-combat.mjs';

const fact='fact-span',duration=120,interval=600;
function yard({book=false,sword=false}={}){
 const s=currentFixture('fighting-calendar');
 s.rng=123456789;s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 s.actors.pupil={controller:'world',location:'yard',mana:30,attribute:14,proficiency:2,knowledge:book?[]:[fact],
  living:ordinaryHuman('Pupil'),agency:{personality:{ambition:76,diligence:80,caution:42,compassion:40,sociability:60},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval,nextAt:0}}};
 Object.assign(s.actors.pupil.living.health,{stamina:100,maxStamina:100});
 s.world.entities.bridge={kind:'manual',name:'Moon on the bridge',summary:'Fighting by the ferry',links:[],revision:0};
 const move={id:'span',name:'The long span',role:'pupil',skill:sword?'swordsmanship':'unarmed',form:'attack',intensity:1,seconds:duration,win:[],loss:[]};
 s.world.facts[fact]={entityId:'bridge',kind:'fact',discovery:'narrative',revision:0,text:'Take the far end.',
  method:{kind:'fighting',author:'a',name:'Moon on the bridge',limit:1,starts:['span'],moves:[move]}};
 if(book||sword){
  const stock={},items={};
  if(book){stock.manual=1;items.manual={kind:'manual',name:'Moon on the bridge',manuscript:{facts:[fact],requiresKnowledge:[],seconds:60}};}
  if(sword){stock.blade=1;items.blade={kind:'weapon',name:'Practice sword',functionalProperties:{'weapon-kinetic':2,'durability-max':10,'durability-wear':1}};}
  s.goods={items,stocks:{pupil:stock},recipes:{}};
 }
 validate(s);return s;
}
function wait(s,seconds){
 const q={actorId:'a',expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  requestId:'wait-'+s.revision,intent:'wait',targetId:'wait-'+seconds};
 const options={maxSeconds:seconds,worldTurns:5,repeat:1};
 const before=structuredClone(s);
 const out=lockedGameplayOperation(s,q,'player',options);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(out.state.time,s.time+seconds);
 assert.deepEqual(s,before);
 assert.doesNotMatch(JSON.stringify(out.result),/fact-span|Moon on the bridge|The long span/);
 const saved=JSON.parse(JSON.stringify(out.state));validate(saved);
 const replay=lockedGameplayOperation(saved,q,'player',options);
 assert.deepEqual(replay.result,out.result);assert.deepEqual(replay.state,saved);
 return saved;
}
const events=s=>Object.values(s.history).map(h=>h.result).filter(r=>r.npcAction);
const move=s=>fightingStyleView(s,'pupil').fightingStyles[0].moves[0];
function noCredit(s){
 assert.equal(move(s).practice,0);
 assert.equal(move(s).proven,false);
 assert.equal(closeTraining(s,'pupil',move(s).skill).practice,0);
 assert.equal(s.actors.pupil.living.health.stamina,100);
 assert.deepEqual(events(s),[]);
 assert.equal(Object.keys(s.targets).some(id=>id.startsWith('fighting-practice-')),false);
}

test('a generated lesson across waits gives no advance and exactly matches the uninterrupted drill',()=>{
 const initial=yard(),first=wait(initial,43);
 noCredit(first);
 assert.equal(first.rng,initial.rng);
 assert.equal(first.actors.pupil.agency.routine.pending?.startedAt,0);
 const almost=wait(first,76);
 noCredit(almost);
 const split=wait(almost,1),whole=wait(initial,duration);
 for(const s of [split,whole]){
  const [r]=events(s);assert.equal(events(s).length,1);
  assert.equal(r.npcAction.intent,'attempt');
  assert.equal(r.check.method.fact,fact);
  assert.equal(r.check.method.move,'span');
  assert.ok(Number.isInteger(r.roll));
  assert.equal(r.concurrent.startedAt,0);assert.equal(r.concurrent.completedAt,duration);
  assert.equal(r.elapsed,duration);
  assert.equal(move(s).proven,r.success);
  assert.equal(move(s).practice,r.success?2:1);
  assert.equal(closeTraining(s,'pupil','unarmed').practice,move(s).practice);
  assert.ok(s.actors.pupil.living.health.stamina<100);
  assert.deepEqual(s.actors.pupil.agency.routine,{interval,nextAt:interval+duration});
 }
 assert.equal(split.rng,whole.rng);
 assert.equal(events(split)[0].roll,events(whole)[0].roll);
 assert.deepEqual(move(split),move(whole));
 assert.deepEqual(split.actors.pupil.living.health,whole.actors.pupil.living.health);
});

test('changing the effective skill invalidates carryover from an incomplete exercise',()=>{
 const start=wait(yard(),50);
 start.checkProfiles={pupil:{specialties:['unarmed']}};
 validate(start);
 const changed=wait(start,70);
 noCredit(changed);
 assert.equal(changed.actors.pupil.agency.routine.pending?.startedAt,50);
 const done=wait(changed,50);
 assert.equal(events(done).length,1);
 assert.equal(events(done)[0].concurrent.startedAt,50);
 assert.equal(events(done)[0].concurrent.completedAt,170);
 assert.ok(move(done).practice>0);
});

test('reading and equipping take separate turns before a real weapon lesson',()=>{
 const initial=yard({book:true,sword:true}),first=wait(initial,59);
 assert.deepEqual(first.actors.pupil.knowledge,[]);
 assert.deepEqual(fightingStyleView(first,'pupil'),{});
 const read=wait(first,1);
 assert.deepEqual(events(read).map(r=>r.npcAction.intent),['read']);
 assert.deepEqual(read.actors.pupil.knowledge,[fact]);
 assert.equal(move(read).proven,false);
 const ready=wait(read,interval+4);
 assert.equal(ready.goods.equipment?.pupil?.weapon,undefined);
 const armed=wait(ready,1);
 assert.equal(armed.goods.equipment.pupil.weapon,'blade');
 assert.equal(move(armed).practice,0);
 const end=wait(armed,interval+duration),whole=wait(initial,60+5+2*interval+duration);
 for(const s of [end,whole]){
  assert.deepEqual(events(s).map(r=>r.npcAction.intent),['read','equip','attempt']);
  assert.equal(events(s)[2].check.skill,'swordsmanship');
  assert.equal(move(s).practice,closeTraining(s,'pupil','swordsmanship').practice);
  assert.ok(move(s).practice>0);
 }
 assert.deepEqual(move(end),move(whole));
 assert.equal(end.rng,whole.rng);
});

test('a failed lesson costs the session and leaves a fresh attempt for the next routine',()=>{
 const s=yard();s.rng=1;
 const one=wait(s,duration),two=wait(one,interval+duration),both=wait(s,interval+2*duration);
 assert.equal(move(one).practice,1);
 assert.equal(move(one).proven,false);
 for(const state of [two,both]){
  const [a,b]=events(state);
  assert.equal(events(state).length,2);
  assert.equal(a.success,false);
  assert.equal(b.success,false);
  assert.notEqual(b.check.targetId,a.check.targetId);
  assert.equal(b.concurrent.startedAt,a.concurrent.completedAt+interval);
  assert.ok(state.actors.pupil.living.health.stamina<one.actors.pupil.living.health.stamina);
  assert.equal(move(state).practice,1);
  assert.equal(move(state).proven,false);
 }
 assert.equal(two.rng,both.rng);
 assert.deepEqual(events(two).map(r=>r.roll),events(both).map(r=>r.roll));
});

test('a previously registered portable manual and fitting can also finish across waits',()=>{
 const s=yard({book:true,sword:true});
 for(const [kind,item,seconds,uses] of [['read','manual',60,1],['equip','blade',5,1000]]){
  s.targets[kind+'-'+item]={location:'ferry',progress:0,portableItem:true,goods:{kind,item,cost:0,seconds,dc:0,uses}};
 }
 validate(s);
 const first=wait(s,59);
 assert.deepEqual(events(first),[]);
 const read=wait(first,1);
 assert.deepEqual(read.actors.pupil.knowledge,[fact]);
 const waiting=wait(read,interval+4);
 assert.equal(waiting.goods.equipment?.pupil?.weapon,undefined);
 const fitted=wait(waiting,1);
 assert.deepEqual(events(fitted).map(r=>r.npcAction.intent),['read','equip']);
 assert.equal(fitted.goods.equipment.pupil.weapon,'blade');
 assert.equal(move(fitted).practice,0);
});

test('losing a practice sword cancels unfinished weapon work without retroactive credit',()=>{
 const s=yard({sword:true});s.goods.equipment={pupil:{weapon:'blade'}};
 const held=wait(s,60);
 noCredit(held);
 assert.equal(held.actors.pupil.agency.routine.pending?.startedAt,0);
 // Model loss of the item between two independently resolved windows.
 held.goods.stocks.a=held.goods.stocks.pupil;
 held.goods.stocks.pupil={};held.goods.equipment={};
 validate(held);
 const empty=wait(held,60);
 noCredit(empty);
 empty.goods.stocks.pupil=empty.goods.stocks.a;
 empty.goods.stocks.a={};empty.goods.equipment={pupil:{weapon:'blade'}};
 validate(empty);
 const returned=wait(empty,60);
 noCredit(returned);
 assert.equal(returned.actors.pupil.agency.routine.pending?.startedAt,120);
 const trained=wait(returned,60);
 assert.equal(events(trained).length,1);
 assert.equal(events(trained)[0].concurrent.startedAt,120);
 assert.equal(events(trained)[0].concurrent.completedAt,240);
 assert.equal(events(trained)[0].check.skill,'swordsmanship');
 assert.ok(move(trained).practice>0);
});

function distantCourt(){
 const s=yard();
 const tutor=s.actors.tutor=structuredClone(s.actors.pupil);
 tutor.living.name='Instructor';delete tutor.agency.routine;
 tutor.agency.shareable=[fact];
 s.world.facts[fact].method.author='tutor';
 s.actors.pupil.knowledge=[];
 s.targets.ask={location:s.actors.pupil.location=tutor.location='ferry',progress:0,
  social:{kind:'request-knowledge',npc:'tutor',topic:fact,seconds:90}};
 validate(s);
 return s;
}

test('a distant pupil can request a lesson and practise later in the same wait',()=>{
 const s=distantCourt(),whole=wait(s,90+interval+duration);
 const almost=wait(wait(s,1),88);
 assert.deepEqual(events(almost),[]);
 assert.deepEqual(almost.actors.pupil.knowledge,[]);
 const taught=wait(almost,1);
 assert.equal(events(taught)[0].social.outcome,'shared');
 assert.equal(move(taught).proven,false);
 const split=wait(taught,interval+duration);
 for(const state of [whole,split]){
  const [lesson,attempt]=events(state);
  assert.deepEqual(events(state).map(r=>r.npcAction.intent),['interact','attempt']);
  assert.equal(lesson.concurrent.startedAt,0);
  assert.equal(lesson.concurrent.completedAt,90);
  assert.equal(attempt.concurrent.startedAt,90+interval);
  assert.equal(attempt.check.method.fact,fact);
  assert.equal(move(state).proven,attempt.success);
 }
 assert.deepEqual(move(split),move(whole));
 assert.equal(split.rng,whole.rng);
});

test('the same instructor cannot answer two pupils in one interval',()=>{
 const s=distantCourt();s.actors.rival=structuredClone(s.actors.pupil);
 const first=wait(s,90),both=wait(first,90);
 assert.equal(events(first).length,1);
 assert.equal(['pupil','rival'].filter(id=>first.actors[id].knowledge.includes(fact)).length,1);
 assert.deepEqual(events(both).map(x=>x.concurrent.startedAt),[0,90]);
 assert.deepEqual(events(both).map(x=>x.social.outcome),['shared','shared']);
 assert.deepEqual(events(wait(s,180)).map(x=>x.concurrent.startedAt),[0,90]);
});

test('an interrupted request rechecks the instructor’s willingness before any disclosure',()=>{
 const start=wait(distantCourt(),60);
 start.actors.tutor.agency.shareable=[];
 validate(start);
 const short=wait(start,30);
 assert.deepEqual(events(short),[]);
 assert.deepEqual(short.actors.pupil.knowledge,[]);
 const done=wait(short,60);
 assert.equal(events(done)[0].social.outcome,'declined');
 assert.equal(events(done)[0].concurrent.startedAt,60);
 assert.equal(events(wait(done,interval+duration)).length,1);
 assert.deepEqual(fightingStyleView(done,'pupil'),{});
});

test('a single quiet second can begin a distant drill before a longer wait',()=>{
 const s=yard();
 s.actors.pupil.location='ferry';
 const short=wait(s,1);
 noCredit(short);
 assert.equal(short.actors.pupil.agency.routine.pending?.startedAt,0);
 const split=wait(short,duration-1),whole=wait(s,duration);
 assert.equal(events(split).length,1);
 assert.equal(events(split)[0].concurrent.startedAt,0);
 assert.equal(events(split)[0].concurrent.completedAt,duration);
 assert.deepEqual(move(split),move(whole));
 assert.equal(split.rng,whole.rng);
 assert.deepEqual(split.actors.pupil.living.health,whole.actors.pupil.living.health);
});
