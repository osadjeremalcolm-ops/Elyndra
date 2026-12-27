import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {beastBand,beastStages} from './beast-ranks.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {embodiedCapability} from './native-durability.mjs';

const dragon='dragon-veyrath',fact='fact-old-flight';
const world=createStartingWorld({campaignId:'cliff-watch',region:'dravaryn',playerName:'Visitor',progressionDifficulty:'high'});
const request=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'test-'+s.revision,...q});
const realmByBand=[1,3,6,9,13,16,18,21,22];
function meeting(band,distance=2,beast=dragon,realm=realmByBand[band]){
 const inputs={facts:{[fact]:{entityId:'person-'+beast,kind:'fact',discovery:'narrative',text:'Encountered the hunter at the edge of its territory.'}},
  beastHistory:{[beast]:{band,fact,...(band>=2?beast===dragon?{branch:'pursuit'}:{branch:'shelter',form:'worldtide-leviathan'}:{})}}};
 const attempt=band?resolveCurrent(world,request(world,{intent:'gm-register',inputs}),'gm'):{state:structuredClone(world)};
 if(band)assert.equal(attempt.result.status,'committed',attempt.result.detail);
 const s=attempt.state,location=s.actors[beast].location;
 s.actors.a.location=location;
 s.actors.a.attribute=100;
 s.actors.a.combatCoordinates={location,x:distance,y:0};
 s.actors[beast].combatCoordinates={location,x:0,y:0};
 registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 const before=structuredClone(s);
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm}));
 growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');
 const h=s.actors.a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 // Normalise the incoming load before mitigation. Only damage actually
 // received, not this fixture's pre-defence output, is available to the NPC.
 const damage=Math.floor(s.actors[beast].living.health.maxHp/6/embodiedCapability(s,'a').force);
 s.targets.line={location,progress:0,context:{actorId:'a',description:'Cast an iron harpoon',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:beast,damageKind:'kinetic',damage,repeatable:true,reach:34}};
 validate(s);return s;
}
function act(s,actorId,intent,targetId,principal=s.actors[actorId].controller){
 const q=request(s,{actorId,intent,targetId});
 const {state:t,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);
 assert.equal(t.time,s.time+r.elapsed);
 assert.equal(t.actors[actorId].mana,s.actors[actorId].mana+r.manaDelta);
 if(intent==='npc-turn'){
  if(r.combat?.kind==='recover')assert.ok(r.staminaDelta>0||r.combat.hpGain>0);
  else assert.ok(r.manaDelta<0||r.staminaDelta<0);
  assert.equal(t.actors[actorId].living.health.stamina,s.actors[actorId].living.health.stamina+(r.staminaDelta??0));
  const replay=resolveCurrent(t,q,principal);
  assert.deepEqual(replay.result,r);assert.equal(replay.state,t);
 }
 return {t,r};
}
const hit=s=>act(s,'a','attempt','line').t;
const reply=s=>act(s,dragon,'npc-turn',dragon);
const view=s=>inspectNpcCombatPreparation(s,dragon,'gm');

for(const [band,name] of beastStages.entries())test(name+' pays for a response after three witnessed attacks',()=>{
 const first=hit(meeting(band));
 const pressed=hit(hit(first));
 const wounds=pressed.actors[dragon].agency.memory.filter(x=>x.actorId==='a'&&x.harmTaken>0);
 assert.equal(wounds.length,3);
 const {t,r}=reply(pressed);
 assert.equal(beastBand(t,dragon),band);
 if(band===2){
  // Three glancing blows combined still cost less than one percent.
  assert.ok(wounds.reduce((n,e)=>n+e.harmTaken,0)<t.actors[dragon].living.health.maxHp/100);
  assert.equal(r.combat.kind,'guard');
 }else{
  assert.equal(r.combat.kind,'strike');assert.equal(r.combat.opponent,'a');
  if(band>=3)assert.ok(r.evolvedAbility?.readyAt>t.time);
 }
 if(band===8){
  assert.equal(view(first).tactics.preferred.mode,'evade');
  assert.equal(r.evolvedAbility.name,'Daybreak Fang');
  const quiet=act(pressed,'a','wait','wait-91').t;
  assert.equal(reply(hit(quiet)).r.combat.kind,'guard');
 }
});

test('an Empyrean at range keeps enough mana for another substantial release',()=>{
 const s=meeting(8,34);
 const pressed=hit(hit(hit(s)));
 const short=structuredClone(pressed);
 short.actors[dragon].mana=30;
 pressed.actors[dragon].mana=31;
 const method='Voice of the Old Range';
 // Both can afford the 19 mana strike. Only the latter can pay for a
 // fresh 12 mana projection after it. A triggered action is still optional.
 assert.ok(view(short).beastOptions.some(x=>x.name===method));
 const saved=reply(short);
 assert.equal(saved.r.combat.kind,'guard');assert.equal(saved.t.actors[dragon].mana,30);
 const full=view(pressed);
 assert.equal(full.tactics.preferred.method,method);
 assert.ok(full.tactics.preferred.delivery.amount>0);
 assert.equal(full.tactics.preferred.delivery.scope,'before-defence');
 const {t,r}=reply(pressed);
 assert.equal(r.evolvedAbility.name,method);assert.equal(r.manaDelta,-19);
 assert.equal(t.actors[dragon].mana,12);
 assert.ok(!view(t).beastOptions?.some(x=>x.name==='Polar Curtain'));
 const ready=act(t,'a','wait','wait-'+(r.evolvedAbility.readyAt-t.time)).t;
 const again=hit(ready);
 const opportunity=view(again).beastOptions.find(x=>x.name==='Polar Curtain');
 assert.ok(opportunity);
 const second=act(again,dragon,opportunity.intent,opportunity.targetId,'gm');
 assert.equal(second.r.manaDelta,-12);
 assert.equal(second.t.actors[dragon].mana,0);
 assert.equal(second.r.combat.opponent,'a');validate(second.t);
});

test('a winded leviathan recovers the last second then switches channels after missed tail strikes',()=>{
 const beast='leviathan-nhalor',s=meeting(8,2,beast),h=s.actors[beast].living.health;
 h.stamina=Math.floor(h.maxStamina*0.6);
 h.hp=Math.floor(h.maxHp*0.9);
 s.targets.line.combat.damage=1;
 s.targets.tap=structuredClone(s.targets.line);
 Object.assign(s.targets.tap.context,{description:'Quick jab',seconds:2});
 const react=(state,swift=false)=>{
  const incoming=act(state,'a','attempt',swift?'tap':'line').t;
  return act(incoming,beast,'npc-turn',beast);
 };
 const guard=react(s);
 assert.equal(guard.r.evolvedAbility.name,'Interlock Scales');
 const first=react(guard.t,true),second=react(first.t);
 for(const {r} of [first,second]){
  assert.equal(r.combat.kind,'strike');
  assert.equal(r.combat.hit,false);
 }
 const rest=react(second.t,true),short=react(rest.t);
 for(const x of [rest,short])assert.equal(x.r.combat.kind,'recover');
 assert.equal(rest.r.elapsed,10);assert.equal(short.r.elapsed,1);
 assert.ok(short.r.combat.hpGain>0);assert.equal(short.r.staminaDelta??0,0);
 assert.equal(short.t.time,guard.r.evolvedAbility.readyAt);
 assert.deepEqual(short.t.evolvedAbilities[beast],guard.t.evolvedAbilities[beast]);
 const reply=react(short.t);
 assert.equal(reply.r.evolvedAbility.name,'Voice of the Old Range');
 assert.equal(reply.r.manaDelta,-19);validate(reply.t);
});

test('a successful rupture does not erase missed tail strikes or prejudice a fresh opponent',()=>{
 const beast='leviathan-nhalor',s=meeting(4,2,beast,20);
 s.actors[beast].living.health.hp-=150000;
 s.targets.line.combat.damage=1;s.targets.line.context.seconds=10;
 s.actors.a.attribute=18;
 const respond=v=>act(hit(v),beast,'npc-turn',beast);
 const guard=respond(s),first=respond(guard.t),second=respond(first.t);
 for(const x of [first,second]){
  assert.equal(x.r.npcAction.targetId,'tidevault-retaliate');
  assert.equal(x.r.combat.hit,false);
 }
 const {t,r}=respond(second.t);
 assert.equal(r.evolvedAbility.name,'Worldtide Rupture');
 assert.ok(r.combat.hit&&r.combat.damage>0);
 // Both pauses pay real time under renewed pressure. The second is
 // worthwhile for healing alone once stamina has already recovered.
 const pause=respond(t),again=respond(pause.t);
 for(const x of [pause,again]){
  assert.equal(x.r.combat.kind,'recover');assert.equal(x.r.elapsed,10);
  assert.ok(x.r.combat.hpGain>0);assert.equal(x.r.manaDelta,0);
  assert.deepEqual(x.t.evolvedAbilities[beast],t.evolvedAbilities[beast]);
 }
 assert.ok(pause.r.staminaDelta>0);assert.equal(again.r.staminaDelta??0,0);
 const until=r.evolvedAbility.readyAt;
 const ready=act(again.t,'a','wait','wait-'+(until-again.t.time)).t;
 assert.equal(respond(ready).r.combat.kind,'guard');
 // Replay from immediately after the rupture with a second hunter.
 // Their position and exposure make the ordinary tail a fresh option.
 const v=structuredClone(t),location=v.actors.a.location;
 v.actors.hunter={attribute:100,proficiency:0,living:ordinaryHuman('Hunter'),controller:'rival',location,knowledge:[],mana:60,combatCoordinates:{location,x:-2,y:0}};
 v.targets.other=structuredClone(v.targets.line);v.targets.other.context.actorId='hunter';
 const incoming=act(v,'hunter','attempt','other').t;
 const counter=act(incoming,beast,'npc-turn',beast);
 assert.equal(counter.r.combat.kind,'strike');assert.equal(counter.r.combat.opponent,'hunter');
 assert.deepEqual(counter.t.targets[counter.r.npcAction.targetId].combat.requires,['tail']);
 validate(counter.t);validate(again.t);
});
