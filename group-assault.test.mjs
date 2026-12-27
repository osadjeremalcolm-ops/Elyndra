import assert from 'node:assert/strict';
import {test} from 'node:test';
import {currentFixture,resolveCurrent,inspectCombatComposition,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {continentalBeasts} from './starting-world-lives.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {nativeCapacity} from './personal-reserves.mjs';
const foe='leviathan-nhalor';
function turn(s,actorId,intent,targetId,inputs){
 const request={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'coast-'+s.revision,
   expectedRevision:s.revision,intent,...(actorId?{actorId,targetId}:{}),...(inputs?{inputs}:{})};
 const principal=actorId==='rival'?'rival':actorId==='a'?'player':intent==='npc-turn'?'world':'gm';
 const out=resolveCurrent(s,request,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,180));
 assert.deepEqual(resolveCurrent(out.state,request,principal).result,out.result);
 return out;
}
function coast(){
 let s=createStartingWorld({campaignId:'high-base',playerName:'Ash',region:'asteria',progressionDifficulty:'high'});
 const background=continentalBeasts(s);background.beastHistory[foe].band=8;
 s=turn(s,null,'gm-register',null,background).state;
 const location=s.actors[foe].location;
 const helper={location,controller:'world',attribute:50,proficiency:5,knowledge:[],living:ordinaryHuman('Jade'),mana:100,
  agency:{personality:{ambition:95,diligence:95,caution:45,compassion:65,sociability:75},
   relationships:{a:{trust:80,respect:65,affection:50,fear:0,resentment:0,loyalty:50,dependence:0,compatibility:60}},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
 Object.assign(helper.living.health,{stamina:100,maxStamina:100});
 const inputs={actors:{jade:helper}};
 inputs.targets={ask:{location,progress:0,social:{npc:'jade',kind:'greet',seconds:2}},
  lash:{location,progress:0,context:{actorId:foe,description:'Test the hull.',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
    combat:{kind:'strike',opponent:'a',damageKind:'kinetic',damage:20,repeatable:true}}};
 s=turn(s,null,'gm-register',null,inputs).state;
 const before=structuredClone(s),a=s.actors.a;
 a.attribute=s.actors[foe].attribute;a.proficiency=s.actors[foe].proficiency;
 registerMartial(s,{martialEnroll:{a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'B'}}}});
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:24,adaptedRealm:'glassreach-realm'}));
 s.martial.a.vital=nativeCapacity(s,'a','martial');growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');
 const h=a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 a.knowledge.push('fact-range-training-'+foe);a.location=location;
 for(const [x,id] of ['jade','a',foe].entries())s.actors[id].combatCoordinates={location,x,y:0};
 validate(s);
 const invite=turn(s,'a','interact','ask',{purpose:'invite-party',utterance:'Cross the winter sea with me?'});
 assert.equal(invite.result.social.party.kind,'accepted');
 return invite.state;
}
function blow(s,finish=false){
 const martialStrike={opponent:foe,tempo:finish?'heavy':'quick',investment:finish?2:1,
  technique:finish?'mc-primordial':'mc-external',application:finish?'primordial':'projection'};
 const p=inspectCombatComposition(s,'a','player',{martialStrike});assert.ok(p.ready,p.reason);
 return turn(s,'a',p.intent,p.targetId,p.inputs);
}
// Neither branch pre-registers a team manoeuvre or a finishing strike.
// Keep the enemy, costs, clock and investment the same in the two runs.
test('a witnessed stop lets a willing companion help breach Empyrean resistance once',ctx=>{
 const s=coast(),first=turn(s,foe,'attempt','lash');
 const seen=blow(first.state);
 assert.ok(seen.result.combat.hit);assert.equal(seen.result.combat.damage,0);
 const leader=seen.state.actors.a,brief=inspectNpcCombatPreparation(seen.state,'jade','gm').tactics;
 assert.equal(brief.preferred.mode,'opening');
 assert.equal(brief.preferred.opponent,foe);assert.equal(brief.preferred.against,'kinetic');
 assert.equal(brief.preferred.mission,undefined);
 const support=turn(seen.state,'jade','npc-turn','jade');
 assert.equal(support.result.combat.mode,'opening');
 assert.equal(support.result.staminaDelta,-5);assert.equal(support.result.elapsed,brief.preferred.seconds);
 assert.equal(support.state.actors[foe].living.health.hp,seen.state.actors[foe].living.health.hp);
 assert.equal(support.state.actors.a.living.health.stamina,leader.living.health.stamina);
 assert.equal(support.state.martial.a.vital,seen.state.martial.a.vital);
 const loaded=decodeCurrent(JSON.stringify(support.state),s.campaignId);
 const coordinated=blow(loaded,true),hit=coordinated.result.combat;
 assert.equal(hit.coordination.opening,'jade');
 assert.equal(hit.intrinsicProtection.breach.opportunity,'coordinated-opening');
 assert.equal(coordinated.state.actors.jade.combatTeam,undefined);
 assert.equal(coordinated.state.actors.jade.living.health.stamina,loaded.actors.jade.living.health.stamina);
 const alternative=structuredClone(seen.state);
 Object.assign(alternative.actors.jade.agency.personality,{diligence:50,ambition:20,caution:80});
 const cover=turn(alternative,'jade','npc-turn','jade');
 assert.equal(cover.result.combat.mode,'cover');assert.equal(cover.state.time,support.state.time);
 const solo=blow(cover.state,true),plain=solo.result.combat;
 assert.ok(plain.hit&&hit.hit&&hit.damage>plain.damage&&plain.damage>0);
 assert.equal(plain.impact.output,hit.impact.output);
 assert.equal(plain.targetId,hit.targetId);
 assert.equal(coordinated.result.techniqueUse.vitalDelta,solo.result.techniqueUse.vitalDelta);
 assert.ok(coordinated.result.techniqueUse.vitalDelta<0);
 ctx.diagnostic(JSON.stringify({plain:plain.damage,assisted:hit.damage,helper:support.result.staminaDelta,vital:coordinated.result.techniqueUse.vitalDelta}));
});

function road(){
 let s=currentFixture('road');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Lark');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.rival={...structuredClone(s.actors.a),controller:'rival',attribute:100};
 for(const id of ['jade','sun']){
  s.actors[id]={...structuredClone(s.actors.a),controller:'world',attribute:50,agency:{
   personality:{ambition:95,diligence:95,caution:50,compassion:65,sociability:70},
   relationships:{a:{trust:80,respect:40,affection:30,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30}},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
  s.targets['ask-'+id]={location:'yard',progress:0,social:{npc:id,kind:'greet',seconds:2}};
 }
 for(const [k,actorId,opponent,damageKind] of [['attack','rival','a','kinetic'],['cut','a','rival','kinetic'],['light','a','rival','magical']]){
  s.targets[k]={location:'yard',progress:0,context:{actorId,description:'Test the guard',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent,damageKind,damage:4,repeatable:true}};
 }
 s.actors.other=structuredClone(s.actors.rival);
 s.targets.other=structuredClone(s.targets.cut);s.targets.other.combat.opponent='other';
 for(const id of ['jade','sun'])s=turn(s,'a','interact','ask-'+id,{purpose:'invite-party',utterance:'Come with me?'}).state;
 return s;
}
const assault=s=>turn(s,'rival','attempt','attack').state;
const cut=s=>turn(s,'a','attempt','cut').state;
const prepare=(s,id='jade')=>inspectNpcCombatPreparation(s,id,'gm').tactics?.preferred?.mode;
test('the signal is scoped to the witnessed channel and opponent, consumed even on a miss and renewable after fresh pressure',()=>{
 const threatened=assault(road()),once=cut(threatened),twice=cut(once);
 assert.equal(prepare(once),'cover');assert.equal(prepare(twice),'opening');
 const paid=turn(twice,'jade','npc-turn','jade');
 assert.equal(prepare(paid.state,'sun'),'cover');
 const elsewhere=turn(paid.state,'a','attempt','other');
 assert.equal(elsewhere.result.combat.coordination,undefined);
 const other=turn(elsewhere.state,'a','attempt','light');
 assert.equal(other.result.combat.coordination,undefined);
 const hit=turn(other.state,'a','attempt','cut');
 assert.equal(hit.result.combat.hit,false);assert.equal(hit.result.combat.coordination.opening,'jade');
 assert.equal(hit.state.actors.jade.combatTeam,undefined);
 assert.equal(prepare(hit.state),undefined);
 const again=turn(cut(cut(assault(hit.state))),'jade','npc-turn','jade');
 assert.equal(again.result.combat.targetId,paid.result.combat.targetId);
 assert.equal(again.result.staminaDelta,-5);
});
test('unprovoked, unseen, undisclosed or controlled replies grant no opportunity and lost consent ends one',()=>{
 const start=road();
 assert.equal(prepare(cut(cut(start))),undefined);
 const after=assault(start);
 for(const hide of [
  s=>s.actors.jade.living.health.injuries=[{id:'ash',site:'eyes',description:'Blinded',blocks:['perception']}],
  s=>s.targets.cut.secret=true,
  s=>s.targets.cut.combat.forceCap=1
 ]){
  const n=structuredClone(after);hide(n);
  const state=cut(cut(n));
  state.actors.jade.living.health.injuries=[];
  assert.notEqual(prepare(state),'opening');
 }
 const paid=turn(cut(cut(after)),'jade','npc-turn','jade');
 const delayed=turn(paid.state,'a','wait','wait-31').state;
 assert.equal(turn(delayed,'a','attempt','cut').result.combat.coordination,undefined);
 for(const change of [
  s=>s.actors.jade.combatCoordinates.y=8,
  s=>s.actors.jade.living.health.injuries=[{id:'leg',site:'leg',description:'Pinned',blocks:['movement']}],
  s=>s.targets.cut.combat.forceCap=1,
  s=>s.actors.jade.agency.combatTactics=false
 ]){
  const n=structuredClone(paid.state);change(n);
  assert.equal(turn(n,'a','attempt','cut').result.combat.coordination,undefined);
 }
 const agreement=paid.result.combat.supportAgreement.slice(6);
 const released=turn(paid.state,'a','interact','ask-jade',{purpose:'leave-party',agreement,utterance:'We part here.'});
 assert.equal(turn(released.state,'a','attempt','cut').result.combat.coordination,undefined);
});

import {combatPassages} from './combat-timing.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {knownHostility} from './combat-pursuit.mjs';
function mutual(){
 const s=road();
 s.actors.a.attribute=100;s.actors.rival.attribute=20;
 s.actors.jade.agency.combatTactics=true;
 s.actors.sun.agency.combatTactics=true;
 s.actors.rival.combatCoordinates.x=1;
 s.actors.jade.combatCoordinates.y=1;
 s.actors.sun.combatCoordinates.y=-1;
 return s;
}
const pursuit=(s,id='jade')=>inspectNpcCombatPreparation(s,id,'gm').tactics?.preferred;
test('two volunteers make independent paid contacts after one reply, without creating a pursuit',()=>{
 const start=mutual(),alarm=assault(start);
 assert.equal(pursuit(alarm).mode,'cover');
 const s=cut(alarm);
 assert.ok(s.actors.rival.living.health.hp<alarm.actors.rival.living.health.hp);
 const preview=pursuit(s);
 assert.equal(preview.kind,'strike');
 assert.equal(preview.following,s.revision);
 const first=turn(s,'jade','npc-turn','jade');
 const saved=decodeCurrent(JSON.stringify(first.state),s.campaignId);
 assert.equal(pursuit(saved),undefined);
 assert.equal(combatAwareness(saved,'jade').threats.size,0);
 assert.equal(knownHostility(saved,'jade','rival'),false);
 assert.equal(pursuit(saved,'sun').following,s.revision);
 const second=turn(saved,'sun','npc-turn','sun');
 const read=ids=>combatPassages(second.state,ids,{afterRevision:start.revision,beats:[{throughRevision:second.state.revision,duration:'Until the line broke'}]}).beats[0];
 const all=read(['a','jade','sun','rival']);
 assert.equal(all.contacts.length,4);
 assert.equal(read(['rival']).contacts.some(x=>x.follow),false);
 for(const [actor,o] of [['jade',first],['sun',second]]){
  const hit=all.contacts.find(x=>x.actor===actor);
  assert.equal(hit.opponent,'rival');
  assert.deepEqual(hit.follow,{ally:'a',revision:s.revision});
  assert.ok(o.result.staminaDelta<0);
  assert.equal(all.resources.find(x=>x.actor===actor&&x.resource==='stamina').spent,-o.result.staminaDelta);
 }
 assert.equal(second.state.actors.a.living.health.stamina,s.actors.a.living.health.stamina);
});
test('companions reassess a public reply before volunteering to strike',()=>{
 const s=mutual(),hit=cut(assault(s));
 assert.equal(pursuit(cut(s))?.following,undefined);
 for(const alter of [
  n=>n.actors.jade.agency.combatTactics=false,
  n=>n.actors.jade.agency.personality.caution=100,
  n=>n.actors.jade.agency.relationships.a.trust=0,
  n=>n.actors.jade.living.health.stamina=1,
  n=>n.actors.jade.combatCoordinates.y=50,
  n=>n.actors.jade.living.health.injuries=[{id:'ash',site:'eyes',description:'Blinded',blocks:['perception']}]
 ]){
  const t=structuredClone(hit);alter(t);
  assert.equal(pursuit(t)?.following,undefined);
 }
 const hidden=structuredClone(s);hidden.targets.cut.secret=true;
 assert.equal(pursuit(cut(assault(hidden)))?.following,undefined);
 const practice=structuredClone(s);practice.targets.attack.combat.forceCap=1;
 assert.equal(pursuit(cut(assault(practice)))?.following,undefined);
 const elsewhere=turn(hit,'a','attempt','other').state;
 assert.equal(pursuit(elsewhere)?.following,undefined);
 const expired=turn(hit,'a','wait','wait-31').state;
 assert.equal(pursuit(expired)?.following,undefined);
 const released=turn(hit,'a','interact','ask-jade',{purpose:'leave-party',agreement:'coast-0',utterance:'Stand down.'});
 assert.equal(pursuit(released.state)?.following,undefined);
});
