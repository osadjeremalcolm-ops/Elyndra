import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectCombatComposition,inspectNpcCombatPreparation,nextNpcTurn,resolve,resolveScheduledNpcTurn,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {activeControl} from './combat.mjs';
import {knownHostility,pursuitTrails} from './combat-pursuit.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {inspectSceneState} from './gameplay.mjs';

function scene(){
 const s=currentFixture('river-road');s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Witness');s.actors.a.attribute=90;
 for(const id of ['scout','guard']){
  s.actors[id]={controller:'world',location:'yard',attribute:30,proficiency:2,mana:10,knowledge:['road-map'],living:ordinaryHuman(id),
   agency:{combatTactics:true,personality:{ambition:35,caution:65,compassion:95,diligence:50,sociability:45},routine:{interval:1,nextAt:0},
    relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 }
 for(const [i,id] of ['a','scout','guard'].entries()){
  s.actors[id].combatCoordinates={location:'yard',x:i,y:0};
  Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 }
 for(const [id,actorId,opponent] of [['blow','guard','scout'],['return','scout','guard'],['other','a','scout']]){
  s.targets[id]={location:'yard',progress:0,context:{actorId,description:'Strike',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent,damage:10,damageKind:'kinetic',repeatable:true}};
 }
 s.targets.road={location:'yard',progress:0,travel:{to:'shelter',knowledge:'road-map',cost:3,seconds:5}};
 s.targets.secretWay={location:'yard',progress:0,travel:{to:'unknown',knowledge:'other-map',cost:1,seconds:1}};
 validate(s);return s;
}
const focus={encounterOnly:true,focusActor:'scout'};
const turn=s=>resolveScheduledNpcTurn(s,'world',focus);
function committed(o){
 assert.equal(o?.result.status,'committed',JSON.stringify(o?.result));validate(o.state);return o.state;
}
function act(s,actorId,targetId,inputs,principal='gm'){
 return resolve(s,{requestId:'choice-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId,targetId,intent:'attempt',...(inputs?{inputs}:{})},principal);
}
const preview=(s,id,mode,opponent)=>inspectCombatComposition(s,id,'gm',{control:{mode,opponent}});
function control(s,id,mode,opponent){
 const p=preview(s,id,mode,opponent);assert.ok(p.ready,JSON.stringify(p));return committed(act(s,id,p.targetId,p.inputs));
}

test('after offering surrender the player can choose to stay in custody for one decision',()=>{
 const s=scene(),p=inspectCombatComposition(s,'a','player',{control:{mode:'surrender',opponent:'scout'}});
 const yielded=committed(act(s,'a',p.targetId,p.inputs,'player')),held=control(yielded,'scout','capture','a');
 const opt=inspectSceneState(held,'player','a',{scene:'aftermath'}).options.find(x=>x.kind==='remain-in-custody');
 assert.equal(opt?.targetId,'wait-1');
 const q={requestId:'still',campaignId:held.campaignId,rulesVersion:held.rulesVersion,expectedRevision:held.revision,actorId:'a',intent:'wait',targetId:opt.targetId};
 const after=committed(resolve(held,q,'player'));
 assert.equal(activeControl(after,'a').phase,'captured');assert.equal(after.time,held.time+1);
 assert.equal(resolve(held,{...q,targetId:'wait-60'},'player').result.reason,'combat-held');
});
const guide=s=>inspectGmContextState(s,'gm','a',{combat:true,actorIds:['guard','scout'],pacing:{afterRevision:0,beats:[{throughRevision:s.revision,duration:'After the blades fall'}]}}).combatGuide.beats[0];

test('granting quarter settles only that pair, enables a paid withdrawal, and leaves no old pursuit',()=>{
 const engaged=committed(act(scene(),'guard','blow'));
 assert.ok(knownHostility(engaged,'scout','guard'));
 const offered=control(engaged,'scout','surrender','guard'),before=structuredClone(offered);
 const report=inspectNpcCombatPreparation(offered,'guard','gm');
 assert.ok(report.combatSurrenderOffers.some(x=>x.opponent==='scout'));
 assert.equal(report.tactics.preferred.mode,'spare');
 assert.deepEqual(offered,before);
 const request=nextNpcTurn(offered,'world',focus),answer=turn(offered),peace=committed(answer);
 assert.equal(answer.result.combat.mode,'spare');assert.equal(answer.result.roll,null);
 assert.equal(answer.result.staminaDelta??0,0);assert.equal(answer.result.elapsed,1);
 assert.equal(peace.actors.scout.combatSurrender,undefined);assert.equal(activeControl(peace,'scout'),null);
 assert.deepEqual(resolve(peace,request,'world'),answer);
 assert.equal(preview(peace,'guard','spare','scout').ready,false);
 assert.equal(knownHostility(peace,'scout','guard'),false);
 assert.equal(combatAwareness(peace,'scout').threats.size,0);
 const hostile=committed(act(peace,'guard','blow'));
 assert.ok(combatAwareness(hostile,'scout').threats.has('guard'));
 assert.ok(knownHostility(hostile,'scout','guard'));
 const withdraw=turn(JSON.parse(JSON.stringify(peace))),away=committed(withdraw);
 assert.equal(withdraw.result.npcAction.targetId,'road');
 assert.equal(away.actors.scout.location,'shelter');assert.equal(away.time-peace.time,5);
 assert.equal(away.actors.scout.mana,7);assert.equal(away.actors.guard.location,'yard');
 assert.deepEqual(pursuitTrails(away,'guard'),[]);
 assert.deepEqual(guide(away).turningPoints.map(x=>x.event).slice(-2),['spare','withdrawal']);
});

test('a willing captive can stay still and be released, a hostile captive can still try to escape',()=>{
 const s=scene();s.actors.scout.living.health.hp=15;
 Object.assign(s.actors.guard.agency.personality,{compassion:40,caution:85,ambition:75});
 const offered=control(s,'scout','surrender','guard');
 const capture=turn(offered),held=committed(capture);
 assert.equal(capture.result.combat.mode,'capture');assert.equal(capture.result.combat.acceptedSurrender,true);
 assert.ok(inspectNpcCombatPreparation(held,'scout','gm').combatHold.acceptedSurrender);
 assert.equal(turn(held),null);
 const hostile=structuredClone(held);
 Object.assign(hostile.actors.scout.agency.personality,{caution:0,ambition:100,diligence:0});
 const escape=turn(hostile);committed(escape);assert.equal(escape.result.combat.mode,'escape');
 assert.ok(escape.result.staminaDelta<0);
 const waiting=structuredClone(held);waiting.time++;
 waiting.actors.guard.agency.personality.compassion=100;
 const freed=turn(waiting),end=committed(freed);
 assert.equal(freed.result.combat.mode,'release');assert.equal(activeControl(end,'scout'),null);
 assert.equal(end.actors.scout.living.health.hp,15);
 assert.equal(guide(end).turningPoints.find(x=>x.event==='capture').acceptedSurrender,true);
});

test('a live offer is addressed, revocable, and cannot erase a different assault',()=>{
 const fresh=scene();
 assert.equal(preview(fresh,'guard','spare','scout').ready,false);
 const attacked=committed(act(fresh,'a','other',undefined,'player'));
 const offer=control(attacked,'scout','surrender','guard');
 assert.equal(preview(offer,'scout','spare','guard').ready,false);
 const expired=structuredClone(offer);expired.time=offer.actors.scout.combatSurrender.until;
 assert.equal(preview(expired,'guard','spare','scout').ready,false);
 const granted=control(offer,'guard','spare','scout');
 assert.deepEqual([...combatAwareness(granted,'scout').threats.keys()],['a']);
 const rejected=committed(act(offer,'guard','blow'));
 assert.equal(rejected.actors.scout.combatSurrender,undefined);
 assert.equal(preview(rejected,'guard','spare','scout').ready,false);
 assert.ok(combatAwareness(rejected,'scout').threats.has('guard'));
});
