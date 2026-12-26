import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectCombatComposition,resolveCurrent,resolveEncounter,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {actionWindows,statusWindows} from './system-windows.mjs';

function yard(favoured='a'){
 const s=currentFixture('combinations');
 s.world=emptyWorld('gm');
 s.actors.b={...structuredClone(s.actors.a),controller:'visitor'};
 for(const [actorId,opponent] of [['a','b'],['b','a']]){
  const actor=s.actors[actorId];
  actor.attribute=actorId===favoured?60:8;
  actor.living=ordinaryHuman(actorId);
  actor.combatCoordinates={location:'yard',x:actorId==='a'?0:1,y:0};
  Object.assign(actor.living.health,{stamina:100,maxStamina:100,hp:100,maxHp:100});
  s.targets['bout-'+actorId]={location:'yard',progress:0,context:{actorId,description:'Open bout',uses:1,dc:1,cost:1,seconds:5,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',damage:1,damageKind:'kinetic',opponent}};
 }
 validate(s);return s;
}
function arm(s){
 s.goods={items:{blade:{kind:'weapon',name:'Practice blade',functionalProperties:{'weapon-kinetic':3,'durability-max':30,'durability-wear':1}}},
  stocks:{a:{blade:1}},recipes:{},equipment:{a:{weapon:'blade'}}};
}
const preview=(s,x,id='a')=>inspectCombatComposition(s,id,s.actors[id].controller,x);
const strike=(opponent='b',tempo='quick')=>({unarmed:{opponent,tempo}});
const feint=(carrier='unarmed')=>({feint:{opponent:'b',carrier}});
const follow=(from,mode,move=strike('b',mode==='finish'?'committed':'quick'))=>({...move,combination:{from,mode}});
function act(s,actorId,data){
 const q={requestId:'bout-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId,...data};
 const principal=s.actors[actorId].controller,before=structuredClone(s);
 const o=resolveCurrent(s,q,principal);
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 assert.deepEqual(s,before);validate(o.state);
 const saved=JSON.parse(JSON.stringify(o.state));validate(saved);
 const replay=resolveCurrent(saved,q,principal);
 assert.deepEqual(replay.result,o.result);assert.equal(replay.state,saved);
 return o;
}
function play(s,choice,id='a'){
 const before=structuredClone(s),p=preview(s,choice,id);
 assert.deepEqual(s,before);assert.ok(p.ready,JSON.stringify(p));
 const {intent,targetId,inputs}=p,o=act(s,id,{intent,targetId,inputs});
 assert.deepEqual(o.result.combat.combination,p.combination);
 assert.equal(o.state.time-s.time,p.seconds);
 assert.equal(s.actors[id].living.health.stamina-o.state.actors[id].living.health.stamina,p.expenditure.find(x=>x.resource==='stamina').amount);
 return o;
}
const openings=(s,id='a')=>view(s,id,s.actors[id].controller).combatOpenings??[];
test('a quick hit permits one paid continuation and one committed finish, each a fresh choice',()=>{
 const a=play(yard(),strike()),n=a.state;
 assert.ok(a.result.combat.damage>0);
 assert.deepEqual(openings(n).map(x=>x.mode),['press','switch']);
 assert.deepEqual(openings(n,'b'),[]);
 assert.match(JSON.stringify(statusWindows(view(n,'a','player'))),/Openings/);
 const press=follow(n.revision,'press');
 assert.equal(preview(n,strike()).ready,false);
 for(const wrong of [follow(n.revision,'finish'),follow(n.revision,'switch'),follow(n.revision,'press',strike('b','committed')),
  follow(n.revision+1,'press'),{...press,combination:{...press.combination,bonus:99}}])
  assert.equal(preview(n,wrong).ready,false);
 const b=play(n,press);
 assert.equal(b.result.combat.combination.step,2);
 assert.equal(b.result.combat.execution.repeatable,false);
 assert.match(JSON.stringify(actionWindows(b.result)),/Combination/);
 assert.equal(preview(b.state,press).ready,false);
 assert.deepEqual(openings(b.state).map(x=>x.mode),['finish']);
 const c=play(b.state,follow(b.state.revision,'finish'));
 assert.equal(c.result.combat.combination.step,3);
 assert.equal(c.state.actors.a.combatRecovery.until,c.state.time+9);
 assert.deepEqual(openings(c.state),[]);
 for(const mode of ['press','switch','finish'])assert.equal(preview(c.state,follow(c.state.revision,mode)).ready,false);
 assert.equal(c.state.actors.a.living.health.stamina,85);
 const unpaid=structuredClone(c.state);
 unpaid.history['bout-'+b.state.revision].result.combat.execution.expenditure=[];
 assert.throws(()=>validate(unpaid),/combination expenditure/);
 for(const [k,v] of [['bonus',999],['from',n.revision],['startedAt',n.time],['effort',0]]){
  const bad=structuredClone(c.state);
  bad.history['bout-'+b.state.revision].result.combat.combination[k]=v;
  assert.throws(()=>validate(bad));
 }
});

test('a weapon feint leaves a real guard and equipment intact until contact',()=>{
 const s=yard();
 assert.equal(preview(s,feint('weapon')).ready,false);
 arm(s);
 const n=play(s,{stance:'brace'},'b').state;
 const g=structuredClone(n.actors.b.combatGuard);assert.ok(g);
 const f=play(n,feint('weapon'));
 assert.equal(f.result.combat.established,true);
 assert.equal(f.state.actors.a.living.health.stamina,98);
 assert.deepEqual(f.state.actors.b.combatGuard,g);
 assert.deepEqual(f.state.goods,n.goods);
 assert.equal(f.state.actors.b.living.health.hp,n.actors.b.living.health.hp);
 assert.deepEqual(openings(f.state).map(x=>x.mode),['exploit']);
 assert.equal(preview(f.state,follow(f.state.revision,'press')).ready,false);
 const hit=play(f.state,follow(f.state.revision,'exploit'));
 assert.equal(hit.result.combat.combination.bonus,3);
 assert.ok(hit.result.combat.guard);
});

test('a read feint or missed attack gives only the defender a short reply',()=>{
 for(const choice of [feint(),strike()]){
  const initial=yard('b');if(choice.feint)initial.actors.b.attribute=24;
  const o=play(initial,choice),s=o.state;
  assert.equal(o.result.success,false);
  assert.deepEqual(openings(s),[]);
  assert.deepEqual(openings(s,'b').map(x=>x.mode),['riposte']);
  assert.equal(preview(s,follow(s.revision,'exploit')).ready,false);
  const reply=follow(s.revision,'riposte',strike('a')),r=play(s,reply,'b');
  assert.equal(r.result.combat.combination.from,s.revision);
  assert.equal(preview(r.state,reply,'b').ready,false);
  assert.deepEqual(openings(r.state,'b').map(x=>x.mode),['finish']);
 }
});

test('a real opening cannot override distance, exhaustion, expiry or a subsequent choice',()=>{
 const n=play(yard(),strike()).state,press=follow(n.revision,'press');
 for(const change of [s=>s.actors.b.combatCoordinates.x=4,s=>s.actors.a.living.health.stamina=3,s=>s.time=s.actors.a.combatRecovery.until]){
  const s=structuredClone(n);change(s);
  assert.equal(preview(s,press).ready,false);
  assert.deepEqual(openings(s),[]);
 }
 const stopped=play(n,{stance:'brace'},'b');
 assert.equal(preview(stopped.state,press).ready,false);
 assert.deepEqual(openings(stopped.state),[]);
});

test('a confident NPC can decide to riposte after a witnessed miss',()=>{
 const s=yard('b'),b=s.actors.b;
 b.controller='world';
 b.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:5,compassion:5,sociability:30},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'};
 const n=play(s,strike()).state;
 const reply=act(n,'b',{intent:'npc-turn',targetId:'b'});
 assert.equal(reply.result.combat?.combination?.mode,'riposte',JSON.stringify(reply.result));
 assert.equal(reply.result.combat.opponent,'a');
});

test('a quicker damaging response breaks a committed finish and charges the attempt once',()=>{
 const s=yard(),b=s.actors.b;
 b.attribute=60;s.rng=2;
 b.controller='world';
 b.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:5,compassion:5,sociability:30},
  relationships:{},goals:[{id:'return',intent:'attempt',targetId:'fast',motive:'survival',priority:100,repeat:true,done:false}],
  memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 s.targets.fast=structuredClone(s.targets['bout-b']);
 s.targets.fast.context.seconds=2;
 Object.assign(s.targets.fast.combat,{tempo:'quick',repeatable:true,damage:4});
 const first=play(s,strike()).state,n=play(first,follow(first.revision,'press')).state;
 const choice=follow(n.revision,'finish'),p=preview(n,choice);
 assert.ok(p.ready);
 const q={requestId:'finish',actorId:'a',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,
  intent:p.intent,targetId:p.targetId,inputs:p.inputs};
 const {result,state}=resolveEncounter(n,q,'player');
 assert.equal(result.status,'committed',JSON.stringify(result));
 const c=result.combat;
 assert.equal(c.interrupted,'combat-combination-broken',JSON.stringify(c));
 assert.equal(result.roll,null);
 assert.equal(c.combination.mode,'finish');
 assert.equal(c.exchange.reaction.kind,'strike');
 assert.equal(state.time,n.time+2);
 assert.equal(state.actors.b.living.health.hp,n.actors.b.living.health.hp);
 assert.equal(state.actors.a.living.health.stamina,n.actors.a.living.health.stamina-9);
 assert.equal(preview(state,choice).ready,false);
 validate(state);
 assert.deepEqual(resolveEncounter(state,q,'player'),{state,result});
});

import {compactScene} from './gm-turn.mjs';
test('combat scenes offer only ready continuations, with the actual costs and no automatic spending',()=>{
 const start=yard();arm(start);
 const first=play(start,strike()),s=first.state,before=structuredClone(s);
 const press=follow(s.revision,'press'),switching=follow(s.revision,'switch',{weapon:{opponent:'b',tempo:'quick'}});
 const scene=compactScene(s,'a',{scene:'combat',compositions:[press,press,follow(s.revision,'finish'),strike('secret')]});
 assert.deepEqual(scene.combatOpenings,openings(s));
 assert.ok(scene.status.windows.some(x=>x.kind==='combat-openings'));
 const offered=scene.options.filter(x=>x.kind==='combination');
 assert.equal(offered.length,2);
 for(const x of [press,switching]){
  const p=preview(s,x);
  const item=offered.find(k=>k.targetId===p.targetId);
  assert.ok(item?.ready);
  assert.deepEqual(item.inputs,p.inputs);
  assert.deepEqual(item.expenditure,p.expenditure);
  assert.equal(item.seconds,p.seconds);
 }
 assert.equal(scene.options.some(x=>x.inputs?.composition?.unarmed?.opponent==='secret'),false);
 const quiet=compactScene(s,'a',{scene:'dialogue',compositions:[press]});
 assert.equal(quiet.combatOpenings,undefined);
 assert.equal(quiet.options.some(x=>x.kind==='combination'),false);
 assert.deepEqual(s,before);
 const {intent,targetId,inputs}=offered.find(x=>x.combination.mode==='switch');
 const answer=act(s,'a',{intent,targetId,inputs});
 assert.equal(answer.result.combat.combination.mode,'switch');
 const after=compactScene(answer.state,'a',{scene:'combat',compositions:[switching]});
 assert.equal(after.options.some(x=>x.targetId===targetId),false);
 assert.throws(()=>compactScene(s,'a',{scene:'combat',compositions:[{unarmed:{opponent:'b',tempo:'quick',damage:8000}}]}));
});
test('an opening never invents a weapon and no unaffordable link can be chosen',()=>{
 const s=play(yard(),strike()).state;
 const available=()=>compactScene(s,'a',{scene:'combat'}).options.filter(x=>x.kind==='combination');
 assert.deepEqual(available().map(x=>x.combination.mode),['press']);
 s.actors.a.living.health.stamina=1;
 assert.deepEqual(available(),[]);
});
