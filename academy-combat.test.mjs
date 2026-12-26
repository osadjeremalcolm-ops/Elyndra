import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {embodiedCapability} from './native-durability.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,inspectCombatComposition,inspectFightingDevelopment} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {registerArenaMatches} from './academy-arena.mjs';
import {addFoundationArena,ARENA_FACT} from './starting-world-arenas.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {combatOpenings} from './combat-combinations.mjs';
import {closeTraining} from './close-combat.mjs';

const match='valedorn-opening-bout',pupils=['b','c'];
const relationship=()=>({trust:60,respect:10,affection:5,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0});
function register(s,inputs){
 const o=resolve(s,{requestId:'add-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 return o.state;
}
function academy(veteran=false){
 let s=currentFixture('supervised');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Faculty chair');
 for(const id of pupils){
  const student={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Pupil '+id),
   agency:{personality:{ambition:70,diligence:60,caution:20,sociability:50,compassion:50},
    relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
  Object.assign(student.living.health,{stamina:100,maxStamina:100});
  if(veteran&&id==='b'){
   s=register(s,martialProductionFoundation());
   student.knowledge=['fact-b'];
   s=register(s,{actors:{b:student},entities:{b:{kind:'person',name:'Veteran pupil',summary:'Returning pupil',links:[{kind:'actor',id:'b'}]}},
     facts:{'fact-b':{entityId:'b',text:'A martial career',kind:'fact',discovery:'narrative'}},
     lifecycles:{b:{ageSeconds:30*31536000}},
     martialEnroll:{b:{law:martialWorldLaw,talent:{group:'body',disciplines:['martial'],profile:'B'}}},
     historicalAttainment:{b:{fact:'fact-b',native:{martial:{realm:11,vital:1000}}}}});
  }else s.actors[id]=student;
  s.actors[id].agency.relationships[id==='b'?'c':'b']=relationship();
 }
 s.world.entities.yard={kind:'academy',name:'Valedorn Academy',summary:'The academy court',links:[],revision:0};
 s.world.facts[ARENA_FACT]={entityId:'yard',kind:'fact',discovery:'narrative',text:'Supervised student bouts',revision:0};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,c:0,yard:0},professions:{}};
 s.organisations={yard:{roles:{leader:{title:'Professor',rank:1,permissions:['appoint']},
  member:{title:'Student',rank:0,permissions:[]}},members:{a:{role:'leader',joinedAt:0,standing:0},
   b:{role:'member',joinedAt:0,standing:0},c:{role:'member',joinedAt:0,standing:0}},entryRole:'member',
  open:true,objectives:{},academy:{tuition:0,capacity:5,paths:[{kind:'open'}],
   audit:{faculty:80,training:80,resources:80,opportunities:80,studentSupport:80}}}};
 const b={actors:s.actors,targets:s.targets};
 addFoundationArena(b,'valedorn','yard',pupils,'a');
 registerArenaMatches(s,b);
 s.time=3600;
 validate(s);
 return s;
}
const actions=(s,id)=>s.arenaMatches[match].actions[id];
const drills=(s,id)=>inspectFightingDevelopment(s,id,'gm').options;
function act(s,id){
 const q={actorId:id,intent:'npc-turn',targetId:id,requestId:'arena-'+s.revision,campaignId:s.campaignId,
  expectedRevision:s.revision,rulesVersion:s.rulesVersion};
 const o=resolve(s,q,'world');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 validate(o.state);
 const replay=resolve(o.state,q,'world');
 assert.equal(replay.state,o.state);
 assert.deepEqual(replay.result,o.result);
 return o;
}

function accept(s){
 for(const id of pupils){
  const o=act(s,id);
  assert.equal(o.result.arena.kind,'accept');
  s=o.state;
 }
 return s;
}
function free(s,expected){
 for(const actor of pupils)assert.equal(drills(s,actor).length>0,expected,actor);
}
test('a court reserves its participants only while a supervised, mutually agreed exchange is due',()=>{
 for(const standingInvitation of [true,false]){
  let s=academy();
  if(!standingInvitation)for(const id of pupils)s.actors[id].agency.goals=[];
  free(s,true);
  s=act(s,'b').state;
  assert.ok(s.arenaMatches[match].accepted.b);
  assert.equal(s.arenaMatches[match].accepted.c,undefined);
  free(s,true);
  s=act(s,'c').state;
  free(s,false);
  const absent=structuredClone(s);
  absent.actors.a.location='elsewhere';
  free(absent,true);
  const expired=structuredClone(s);
  expired.time=expired.arenaMatches[match].closesAt;
  free(expired,true);
  const withdrawal=actions(s,'b').withdraw;
  s.actors.b.agency.goals=[{id:'withdraw',intent:'attempt',targetId:withdrawal,motive:'survival',priority:100,done:false,repeat:false}];
  const o=act(s,'b');
  assert.equal(o.result.arena.status,'cancelled');
  assert.deepEqual(o.state.arenaMatches[match].exchanges,{});
  free(o.state,true);
 }
});

test('a scored miss spends the exchange and informs practice without revoking trust or care permission',()=>{
 let s=academy();
 s.actors.c.living.health.hp=82;
 s.targets.clinic={location:'yard',progress:0,healthCare:{kind:'treat',patient:'c',hp:20,cost:2,seconds:5,uses:2,
  consentWindow:900,consentSeconds:2}};
 s=act(s,'b').state;
 s.actors.b.agency.goals.push({id:'care',intent:'request-care',targetId:'clinic',motive:'survival',priority:100,done:false,repeat:false});
 const care=act(s,'b');
 assert.equal(care.result.social.outcome,'accepted');
 const grants=care.state.actors.c.agency.consents;
 assert.equal(grants.length,1);
 s=act(care.state,'c').state;
 const original=pupils.map(id=>s.actors[id].agency.relationships);
 s.rng=0;
 const miss=act(s,'b');
 assert.equal(miss.result.combat.hit,false);
 assert.equal(miss.result.arena.damage,0);
 assert.equal(miss.result.combat.fighting.learning.gained,1);
 s=miss.state;
 assert.equal(s.actors.b.agency.goals.find(g=>g.targetId===actions(s,'b').strike).done,true);
 assert.equal(s.targets[actions(s,'b').strike].context.uses,0);
 assert.equal(s.actors.b.agency.memory.at(-1).outcome,'arena-miss');
 assert.equal(s.actors.c.agency.memory.at(-1).outcome,'arena-evaded');
 free(s,false);
 s.rng=3;
 const hit=act(s,'c');
 assert.equal(hit.result.arena.status,'complete');
 assert.equal(hit.result.combat.hit,true);
 assert.equal(hit.result.combat.fighting.learning.gained,2);
 s=JSON.parse(JSON.stringify(hit.state));
 validate(s);
 assert.equal(s.actors.b.agency.memory.at(-1).outcome,'arena-hit-received');
 assert.equal(s.actors.c.agency.memory.at(-1).outcome,'arena-hit');
 assert.deepEqual(s.actors.c.agency.consents,grants);
 assert.deepEqual(pupils.map(id=>s.actors[id].agency.relationships),original);
 for(const id of pupils)assert.equal(combatAwareness(s,id).threats.size,0);
 assert.equal(closeTraining(s,'b','unarmed').practice,1);
 assert.equal(closeTraining(s,'c','unarmed').practice,2);
 free(s,true);
 // Older campaign entries recorded this exact point as an assault.
 // Reinterpret only the confirmed arena contact, retaining the memory.
 const earlier=structuredClone(s);
 earlier.actors.b.agency.memory.at(-1).outcome='attacked-hit';
 validate(earlier);
 assert.equal(combatAwareness(earlier,'b').threats.size,0);
 const lesson=act(s,'b');
 assert.equal(lesson.result.check.skill,'unarmed');
 assert.equal(lesson.result.combat,undefined);
 // The same people in a separate hostile exchange must still react.
 s=lesson.state;
 s.targets.ambush={location:'yard',progress:0,context:{actorId:'b',description:'Attack outside competition',
  seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'c',damage:5,damageKind:'kinetic'}};
 s.actors.b.agency.goals.push({id:'later',intent:'attempt',targetId:'ambush',motive:'survival',priority:100,repeat:false,done:false});
 const assault=act(s,'b');
 assert.equal(assault.result.arena,undefined);
 const target=assault.state.actors.c.agency;
 assert.equal(target.consents.length,0);
 assert.ok(target.relationships.b.trust<original[1].b.trust);
 assert.equal(combatAwareness(assault.state,'c').threats.has('b'),true);
 assert.deepEqual(drills(assault.state,'c'),[]);
});

test('neither a scoring hit nor a missed point grants an unsupervised follow-up',()=>{
 for(const seed of [0,3]){
  const s=academy();
  s.targets[actions(s,'b').strike].combat.tempo='quick';
  const n=accept(s);
  n.rng=seed;
  const {state,result}=act(n,'b');
  assert.equal(result.combat.hit,seed===3);
  assert.equal(state.actors.b.combatRecovery.cause,'exertion');
  const [id,opponent,mode]=seed?['b','c','press']:['c','b','riposte'];
  assert.deepEqual(combatOpenings(state,id,opponent),[]);
  const attack={unarmed:{opponent,tempo:'quick'}};
  const p=inspectCombatComposition(state,id,'gm',{...attack,combination:{mode,from:result.revision}});
  assert.equal(p.ready,false);
 }
});

test('a powerful pupil regulates actual bodily force before a point is delivered',()=>{
 for(const limit of [undefined,1]){
  const s=academy(true),target=s.targets[actions(s,'b').strike];
  if(limit)target.combat.forceCap=limit;
  assert.ok(embodiedCapability(s,'b').force>2);
  const n=accept(s),hp=n.actors.c.living.health.hp;
  const {result,state}=act(n,'b'),force=limit??2;
  assert.equal(result.combat.hit,true);
  assert.deepEqual(result.combat.controlledForce,{cap:force,expressed:force,output:force*target.combat.damage});
  assert.equal(result.arena.damage,force*target.combat.damage);
  assert.equal(state.actors.c.living.health.hp,hp-result.arena.damage);
  assert.ok(result.staminaDelta<0);
  assert.equal(embodiedCapability(state,'b').force,embodiedCapability(s,'b').force);
 }
});
