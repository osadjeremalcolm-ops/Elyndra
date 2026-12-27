import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {ordinaryHuman} from './living-actor.mjs';

const whale='leviathan-nhalor',dragon='dragon-veyrath';
const world=createStartingWorld({campaignId:'beast-utilities',region:'dravaryn',playerName:'Visitor',progressionDifficulty:'high'});
const request=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'test-'+s.revision,...q});
const beastHistory={
 [dragon]:{band:3,branch:'pursuit',fact:'fact-old-flight'},
 [whale]:{band:8,branch:'shelter',form:'worldtide-leviathan',fact:'fact-old-tide'}
};
const facts=Object.fromEntries(Object.entries(beastHistory).map(([id,p])=>[p.fact,{entityId:'person-'+id,kind:'fact',discovery:'narrative',text:'Watchers recorded the prior attainment of '+id+'.'}]));
const {state:base,result:recorded}=resolveCurrent(world,request(world,{intent:'gm-register',inputs:{beastHistory,facts}}),'gm');
assert.equal(recorded.status,'committed',recorded.detail);
function encounter(id,realm=18){
 const s=structuredClone(base),location=s.actors[id].location;
 s.actors.a.location=location;
 s.actors.a.attribute=100;
 for(const [x,key] of [id,'a'].entries())s.actors[key].combatCoordinates={location,x:x*2,y:0};
 s.targets.lunge={location,progress:0,context:{actorId:'a',description:'Lunge at the flank',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:id,damageKind:'kinetic',damage:2,repeatable:true}};
 registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 const before=structuredClone(s);
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm,vital:100}));
 growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');
 const h=s.actors.a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 validate(s);return s;
}
function act(s,actorId,intent,targetId){
 const q=request(s,{actorId,intent,targetId}),principal=s.actors[actorId].controller;
 const {state:t,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);
 assert.equal(t.time,s.time+r.elapsed);
 assert.equal(t.actors[actorId].mana,s.actors[actorId].mana+r.manaDelta);
 if(intent==='npc-turn')assert.deepEqual(resolveCurrent(t,q,principal).result,r);
 return {t,r};
}
const hit=s=>act(s,'a','attempt','lunge');
const reply=(s,id)=>act(s,id,'npc-turn',id);
function recover({t,r}){
 const delay=r.evolvedAbility.readyAt-t.time;
 assert.ok(delay>0);
 return act(t,'a','wait','wait-'+delay).t;
}

for(const id of [whale,dragon])test(id+' reconsiders an expired or breached defence when the next strike comes',()=>{
 const first=hit(encounter(id)),snapshot=JSON.stringify(first.t);
 const look=inspectNpcCombatPreparation(first.t,id,'gm').tactics;
 assert.ok(look.alternatives.some(x=>x.kind==='strike'&&x.opponent==='a'));
 assert.ok(look.alternatives.every(x=>x.mode!==look.preferred.mode));
 assert.equal(JSON.stringify(first.t),snapshot);
 const guard=reply(first.t,id);
 assert.equal(look.preferred.method,guard.r.evolvedAbility.name);
 assert.ok(first.r.combat.hit);assert.equal(guard.r.combat.kind,'guard');
 assert.ok(guard.r.combat.established&&guard.r.staminaDelta<0);
 const second=hit(recover(guard)),e=second.t.actors[id].agency.memory.at(-1);
 if(id===whale){
  assert.ok(second.t.time>guard.t.actors[id].combatGuard.until);
  assert.equal(second.r.combat.guard,null);assert.equal(e.defence,undefined);
 }else{
  assert.equal(second.r.combat.guard,'evade');
  assert.ok(second.r.combat.damage>0);
  assert.deepEqual(e.defence,{mode:'evade',damage:second.r.combat.damage});
 }
 const plan=inspectNpcCombatPreparation(second.t,id,'gm').tactics;
 assert.equal(plan.preferred.kind,'strike');
 const {t,r}=reply(second.t,id);
 assert.equal(r.combat.kind,'strike');assert.equal(r.combat.opponent,'a');
 assert.ok(r.manaDelta<0||r.staminaDelta<0);
 assert.equal(r.elapsed,plan.preferred.seconds);
 validate(t);
});

test('a stopped kinetic attack leads to an independently paid magical attack against the same defender',()=>{
 const s=encounter(dragon,22);
 s.actors[dragon].attribute=100;s.actors.a.attribute=10;
 Object.assign(s.targets.lunge.combat,{damageKind:'magical',damage:1});
 const first=reply(hit(s).t,dragon),contact=first.r.combat.impact;
 assert.ok(first.r.combat.hit&&contact.output>0&&contact.delivered===0);
 assert.equal(first.t.targets[first.r.npcAction.targetId].combat.damageKind,'kinetic');
 const ready=hit(recover(first)).t;
 const next=reply(ready,dragon);
 assert.equal(next.t.targets[next.r.npcAction.targetId].combat.damageKind,'magical');
 assert.ok(next.r.manaDelta<0&&next.r.combat.damage>0);
 assert.equal(next.r.combat.opponent,'a');validate(next.t);
});

for(const id of [whale,dragon])test(id+' clears both assailants with a lateral withdrawal',()=>{
 const s=encounter(id),a=s.actors[id],location=a.location,h=a.living.health;
 h.hp=Math.floor(h.maxHp/4);
 s.actors.hunter={attribute:100,proficiency:0,living:ordinaryHuman('Hunter'),controller:'rival',location,knowledge:[],mana:60,combatCoordinates:{location,x:-2,y:0}};
 s.targets.other=structuredClone(s.targets.lunge);s.targets.other.context.actorId='hunter';
 const first=hit(s),second=act(first.t,'hunter','attempt','other');
 const expected=inspectNpcCombatPreparation(second.t,id,'gm').tactics.preferred;
 const {t,r}=reply(second.t,id),pos=t.actors[id].combatCoordinates;
 assert.equal(r.combat.kind,'reposition');
 assert.equal(pos.x,0);assert.ok(Math.abs(pos.y)>2);
 assert.deepEqual(expected.to,{x:pos.x,y:pos.y});
 assert.equal(r.evolvedAbility.name,id===whale?'Undertow Turn':'Banking Dive');
 assert.ok(r.staminaDelta<0);
 for(const [actorId,targetId] of [['a','lunge'],['hunter','other']]){
  const probe=resolveCurrent(t,request(t,{actorId,intent:'attempt',targetId}),t.actors[actorId].controller);
  assert.equal(probe.result.reason,'combat-out-of-reach');assert.equal(probe.state,t);
 }
 validate(t);
});

test('a second visitor can meet an ordinary tail strike during supernatural recovery, without transferring a lethal target',()=>{
 const s=encounter(whale),a=s.actors[whale],location=a.location;
 s.actors.hunter={attribute:100,proficiency:0,living:ordinaryHuman('Hunter'),controller:'rival',location,knowledge:[],mana:60,combatCoordinates:{location,x:-2,y:0}};
 s.targets.other=structuredClone(s.targets.lunge);s.targets.other.context.actorId='hunter';
 const body=state=>inspectNpcCombatPreparation(state,whale,'gm').beastOptions?.find(x=>!x.method&&x.opponent==='hunter');
 assert.equal(body(s),undefined);
 const first=act(s,'hunter','attempt','other').t;
 const scales=inspectNpcCombatPreparation(first,whale,'gm').beastOptions.find(x=>x.name==='Interlock Scales');
 const action=request(first,{actorId:whale,targetId:scales.targetId,intent:scales.intent});
 const {result:r0,state:t0}=resolveCurrent(first,action,'gm');
 assert.equal(r0.status,'committed',r0.reason);
 const guard={t:t0,r:r0};
 assert.equal(guard.r.combat.kind,'guard');
 const u=act(guard.t,'hunter','attempt','other').t,before=structuredClone(u.evolvedAbilities[whale]);
 assert.ok(before.readyAt>u.time);
 const quote=body(u);
 assert.ok(quote);
 const distant=structuredClone(u);distant.actors.hunter.combatCoordinates.x=-5;
 assert.equal(body(distant),undefined);
 const hurt=structuredClone(u);hurt.actors[whale].living.health.injuries=[{id:'torn',site:'tail',description:'Tail torn',blocks:['tail']}];
 assert.equal(body(hurt),undefined);
 const turn=reply(u,whale),{r,t}=turn;
 assert.equal(r.npcAction.targetId,quote.targetId);assert.equal(r.combat.opponent,'hunter');
 assert.ok(r.staminaDelta<0);
 const target=t.targets[quote.targetId];
 assert.equal(target.combat.fatal,false);
 assert.deepEqual(target.combat.requires,['tail']);
 assert.equal(t.targets['tidevault-retaliate'].combat.opponent,'a');
 assert.equal(t.targets['tidevault-retaliate'].combat.fatal,true);
 assert.deepEqual(t.evolvedAbilities[whale],before);
 assert.equal(body(t),undefined);
 const brief=inspectNpcCombatPreparation(t,whale,'gm');
 assert.equal(brief.recovery.natural.until,before.readyAt);
 assert.equal(brief.recovery.physical.cause,'exertion');
 assert.equal(brief.tactics,undefined);
 validate(t);
});
