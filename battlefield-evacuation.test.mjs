import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {inspectLocalActions,resolveCurrent,resolveEncounter,validate,inspectNpcCombatPreparation,view} from './engine.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {accepted,builds,ready,recruit} from './tidevault-fixture.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {partyAgreements} from './adventurer-contracts.mjs';
import {beastBand,beastStages} from './beast-ranks.mjs';
import {personalReservoirs} from './personal-reserves.mjs';
import {embodiedCapability} from './native-durability.mjs';

const dragon='dragon-veyrath',greet='greet-'+dragon,exit='scree-path';
function raider(s,patient){
 const location=s.actors[patient].location;
 s.actors.raider={location,controller:'world',attribute:200,proficiency:99,mana:100,knowledge:[],living:ordinaryHuman('Raider'),
  agency:{personality:{ambition:40,diligence:70,caution:40,compassion:40,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 if(s.actors[patient].combatCoordinates)s.actors.raider.combatCoordinates={location,x:1,y:1};
 s.targets.blast={location,progress:0,
  context:{actorId:'raider',description:'Bury the sentry in an avalanche of stone.',cost:1,dc:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:patient,damageKind:'magical',damage:100000000,
   injury:{site:'leg',description:'Crushed under fallen stone.',blocks:['movement','walk']}}};
}
// A real, nonfatal strike after recruitment. Neither zero HP nor an injury
// is inserted into the travelling agreement or the movement request.
function fall(s,patient,targetId='blast'){
 const {state,result}=accepted(s,{actorId:'raider',intent:'attempt',targetId},'gm');
 assert.ok(result.combat.hit,patient);
 assert.equal(state.actors[patient].living.health.hp,0,patient);
 assert.equal(state.lifecycles?.[patient]?.death,undefined);
 assert.ok(state.actors[patient].living.health.injuries.some(i=>i.blocks?.includes('movement')));
 return state;
}
function request(s,actorId,patient,agreement,targetId){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'carry-'+s.revision,
  actorId,intent:'move',targetId,inputs:{evacuate:{patient,agreement}}};
}
function evacuate(s,actorId,patient,agreement,targetId){
 const q=request(s,actorId,patient,agreement,targetId);
 const principal=actorId==='a'?'player':'gm';
 const {state:n,result:r}=resolveCurrent(s,q,principal);
 const capacity=embodiedCapability(s,actorId).loadKg;
 assert.equal(r.status,'committed',JSON.stringify({actorId,patient,capacity,reason:r.reason,detail:r.detail}));
 const e=r.movement.evacuation,t=s.targets[targetId].travel;
 assert.equal(e.patient,patient);assert.equal(e.agreement,agreement);
 assert.ok(e.bodyKg>0&&e.bodyKg<=capacity);assert.equal(e.capacityKg,capacity);
 assert.ok(e.stamina>0);assert.ok(r.staminaDelta<=-e.stamina);
 assert.equal(n.actors[actorId].living.health.stamina,s.actors[actorId].living.health.stamina+r.staminaDelta);
 assert.equal(n.time-s.time,r.elapsed);assert.equal(e.liftSeconds,3);
 assert.equal(r.elapsed,t.seconds+e.liftSeconds+e.extraSeconds);
 assert.equal(n.actors[actorId].mana,s.actors[actorId].mana-t.cost);
 assert.equal(n.actors[actorId].living.health.hp,s.actors[actorId].living.health.hp);
 assert.equal(n.revision,s.revision+1);
 for(const id of [actorId,patient]){
  assert.equal(n.actors[id].location,t.to);assert.equal(n.actors[id].combatCoordinates,undefined);
 }
 assert.equal(n.actors.raider.location,s.actors[patient].location);
 assert.deepEqual(n.actors[patient].living.health,s.actors[patient].living.health);
 assert.equal(n.actors[patient].mana,s.actors[patient].mana);
 assert.deepEqual(personalReservoirs(n,patient),personalReservoirs(s,patient));
 assert.equal(n.lifecycles?.[patient]?.death,undefined);
 validate(n);
 const replay=resolveCurrent(n,q,principal);assert.equal(replay.state,n);assert.deepEqual(replay.result,r);
 return n;
}

test('all eight native paths can pay to carry a fallen volunteer out of Tidevault',()=>{
 const paths=Object.keys(builds);
 assert.equal(paths.length,8);
 for(const key of paths){
  const group=recruit(ready(key)),agreement=partyAgreements(group,'a').find(x=>x.companion==='warden').id;
  raider(group,'warden');
  const wounded=fall(group,'warden');
  const route='road-tidevault-return',back=evacuate(wounded,'a','warden',agreement,route);
  assert.deepEqual(personalReservoirs(back,'a'),personalReservoirs(wounded,'a'));
  if(key==='runic')assert.equal(back.runicArtifacts.plate.charge,wounded.runicArtifacts.plate.charge);
  if(key==='martial'){
   decodeCurrent(JSON.stringify(back),back.campaignId);
   const exhausted=structuredClone(wounded);
   exhausted.actors.a.living.health.stamina=0;
   const stopped=resolveCurrent(exhausted,request(exhausted,'a','warden',agreement,route),'player');
   assert.equal(stopped.result.reason,'stamina');assert.equal(stopped.state,exhausted);
   for(const remote of [false,true]){
    const separated=structuredClone(wounded),ally=separated.actors.warden;
    if(remote){ally.location='lythria-capital';delete ally.combatCoordinates;}
    else ally.combatCoordinates={location:ally.location,x:9,y:0};
    const denial=resolveCurrent(separated,request(separated,'a','warden',agreement,route),'player');
    assert.equal(denial.result.reason,remote?'evacuation-agreement':'evacuation-reach');
    assert.equal(denial.state,separated);
   }
  }
 }
});

function roost(){
 const s=createStartingWorld({campaignId:'snowline',region:'asteria',playerName:'Finch',progressionDifficulty:'high'});
 const ally=s.actors[dragon],location=ally.location;
 ally.agency.relationships.a={trust:90,respect:60,affection:50,fear:0,resentment:0,loyalty:50,dependence:0,compatibility:50};
 s.actors.a.career={'beast-training':{cp:10,skills:['handling'],qualifications:[],reputation:1}};
 s.worldScopes[ally.wildlife.region].locations.push('scree-shelter');
 s.targets[exit]={location,progress:0,travel:{to:'scree-shelter',cost:1,seconds:30,requires:['walk']}};
 const earlier=structuredClone(s);
 builds.martial(s);growEndurance(earlier,s,'a');growEmbodiedHealth(earlier,s,'a');
 const h=s.actors.a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
 raider(s,dragon);
 s.targets.rockslide=structuredClone(s.targets.blast);
 s.targets.rockslide.combat.opponent='a';
 validate(s);
 return s;
}
function pair(base,band){
 const fact='fact-old-flight';
 const inputs={facts:{[fact]:{entityId:'person-'+dragon,kind:'fact',discovery:'narrative',text:'Veyrath survived the falling peaks.'}},
  beastHistory:{[dragon]:{band,fact,...(band>=2?{branch:'pursuit'}:{})}}};
 const s=band?accepted(base,{intent:'gm-register',inputs},'gm').state:structuredClone(base);
 s.actors.a.location=s.actors[dragon].location;
 const purpose=band?'invite-party':'bond-beast';
 const {state,result}=accepted(s,{actorId:'a',intent:'interact',targetId:greet,inputs:{purpose,utterance:'Will you cross the pass with me?'}},'player');
 assert.equal(result.social.party.kind,'accepted');
 return {s:state,agreement:result.social.party.id};
}
test('Instinct through Empyrean respect the same consent, territory and burden rules in either direction',()=>{
 const base=roost();
 assert.equal(beastStages.length,9);
 for(const band of beastStages.keys()){
  const {s,agreement}=pair(base,band);
  const wounded=fall(s,dragon);
  const back=evacuate(wounded,'a',dragon,agreement,exit);
  assert.equal(beastBand(back,dragon),band);
  assert.deepEqual(back.actors[dragon].wildlife,wounded.actors[dragon].wildlife);

  // On a separate branch the player asks in advance. The beast's own
  // functional load determines whether it can actually honour the request.
  const grant=accepted(s,{actorId:'a',intent:'interact',targetId:greet,
   inputs:{purpose:'request-evacuation',patient:'a',agreement,route:exit,utterance:'Take me down the scree if I fall.'}},'player');
  assert.equal(grant.result.social.outcome,'accepted');
  const fallen=fall(grant.state,'a','rockslide');
  const capacity=embodiedCapability(fallen,dragon).loadKg;
  if(capacity<75){
   const q=request(fallen,dragon,'a',agreement,exit);
   const refusal=resolveCurrent(fallen,q,'gm');
   assert.equal(refusal.result.reason,'evacuation-load');assert.equal(refusal.state,fallen);
  }else{
   const rescued=evacuate(fallen,dragon,'a',agreement,exit);
   assert.equal(beastBand(rescued,dragon),band);
  }
 }
});

const road='road-tidevault-return';
test('a prior promise lets a witness interrupt her routine to evacuate the player, once',()=>{
 const group=recruit(ready('martial')),agreement=partyAgreements(group,'a')[0].id;
 raider(group,'a');
 const call=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',
  inputs:{purpose:'request-evacuation',agreement,patient:'a',route:road,utterance:'If I fall, carry me back down this road.'}},'player');
 assert.equal(call.result.social.outcome,'accepted');
 const s=fall(call.state,'a'),before=JSON.stringify(s);
 assert.ok(s.time<s.actors.warden.agency.routine.nextAt);
 const advice=inspectNpcCombatPreparation(s,'warden','gm');
 assert.equal(advice.evacuationOptions?.[0].targetId,road);
 assert.equal(advice.tactics?.preferred.kind,'evacuate');
 assert.equal(JSON.stringify(s)===before,true);
 const reply=accepted(s,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
 assert.equal(reply.result.movement.evacuation.patient,'a');
 assert.equal(reply.state.actors.a.location,s.targets[road].travel.to);
 assert.deepEqual(reply.state.actors.a.living.health,s.actors.a.living.health);
 assert.equal(inspectNpcCombatPreparation(reply.state,'warden','gm').evacuationOptions,undefined);
});

test('paid interception stops a lift in place unless another companion screens the exit',()=>{
 const group=recruit(recruit(ready('martial')),'lancer');
 const agreement=partyAgreements(group,'a').find(x=>x.companion==='warden').id;
 raider(group,'warden');
 const location=group.actors.a.location;
 for(const [key,actorId,def] of [['block','raider',{kind:'position',mode:'intercept',opponent:'a'}],
  ['shield','lancer',{kind:'team',mode:'withdrawal',ally:'a'}]]){
  group.targets[key]={location,progress:0,context:{actorId,description:key==='block'?'Cut off the crossing.':'Cover the crossing.',
   cost:1,dc:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...def,mission:road,requires:['movement']}};
 }
 const wounded=fall(group,'warden');
 const block=accepted(wounded,{actorId:'raider',intent:'attempt',targetId:'block'},'gm');
 assert.ok(block.result.success);
 const s=block.state,q=request(s,'a','warden',agreement,road);
 // A pre-existing fragment of scheduled work must neither strand a
 // patient nor follow them to a new location.
 const routine=s.actors.warden.agency.routine;
 routine.nextAt=1;routine.pending={startedAt:2,through:3,signature:'0'.repeat(64)};
 const v=view(s,'a','player'),localOptions=inspectLocalActions(s,'a','player').options;
 assert.deepEqual(v.evacuationOptions,view(wounded,'a','player').evacuationOptions);
 const window=contextualWindows(v,{scene:'combat',actorId:'a',localOptions}).windows.find(w=>w.kind==='battlefield-evacuation');
 assert.deepEqual(window.options.find(x=>x.targetId===road).inputs,q.inputs);
 const {state:n,result:r}=resolveCurrent(s,q,'player');
 assert.equal(r.status,'committed',r.reason);assert.equal(r.success,false);
 assert.equal(r.evacuation.interrupted,'interception');assert.equal(r.interception.provider,'raider');
 assert.match(JSON.stringify(actionWindows(r)),/Both remained at the scene/);
 assert.equal(r.elapsed,3);assert.equal(r.manaDelta,0);assert.ok(r.staminaDelta<0);
 assert.equal(r.movement,undefined);assert.equal(n.actors.raider.combatPosition,undefined);
 assert.equal(n.targets[road].progress,s.targets[road].progress);
 assert.deepEqual(n.actors.warden.agency.routine.pending,routine.pending);
 for(const id of ['a','warden'])assert.equal(n.actors[id].location,location);
 assert.deepEqual(n.actors.warden.living.health,s.actors.warden.living.health);
 assert.deepEqual(resolveCurrent(n,q,'player').result,r);
 evacuate(n,'a','warden',agreement,road);
 const covered=accepted(s,{actorId:'lancer',intent:'attempt',targetId:'shield'},'gm');
 assert.ok(covered.result.success);
 const safe=accepted(covered.state,request(covered.state,'a','warden',agreement,road),'player');
 assert.match(JSON.stringify(actionWindows(safe.result)),/Companion arrived with carrier/);
 assert.equal(safe.state.actors.warden.agency.routine.pending,undefined);
 assert.equal(safe.result.withdrawal.provider,'lancer');assert.equal(safe.result.movement.evacuation.patient,'warden');
 for(const id of ['a','warden'])assert.equal(safe.state.actors[id].location,s.targets[road].travel.to);
});

test('a damaging strike during the lift leaves both travellers at the origin and charges no road toll',()=>{
 const group=recruit(ready('martial')),agreement=partyAgreements(group,'a')[0].id;
 raider(group,'warden');
 Object.assign(group.actors.raider.agency,{combatTactics:true,routine:{interval:3600,nextAt:3600},
  goals:[{id:'lash',intent:'attempt',targetId:'lash',motive:'survival',priority:100,repeat:false,done:false}]});
 for(const [target,actorId,opponent,damage] of [['lash','raider','a',100000000],['challenge','a','raider',1]]){
  group.targets[target]={location:group.actors.a.location,progress:0,context:{actorId,description:'Strike across the shoulder.',
   cost:1,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damageKind:'kinetic',damage,repeatable:true}};
 }
 const clash=accepted(group,{actorId:'a',intent:'attempt',targetId:'challenge'},'player');
 const s=fall(clash.state,'warden'),q=request(s,'a','warden',agreement,road);
 // The same opening with a weaker blow is fully absorbed. Its two
 // seconds overlap the lift and neither participant pays twice.
 const glancing=structuredClone(s);
 glancing.targets.lash.combat.damage=100000;
 const absorbed=resolveEncounter(glancing,q,'player');
 assert.equal(absorbed.result.nativeExchange.reaction.damage,0);
 assert.equal(absorbed.result.movement.evacuation.patient,'warden');
 assert.equal(absorbed.state.time-s.time,s.targets[road].travel.seconds+3);
 const {state:n,result:r}=resolveEncounter(s,q,'player');
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.nativeExchange?.reaction.actorId,'raider');
 assert.ok(r.nativeExchange.reaction.damage>0);
 assert.equal(r.evacuation?.interrupted,'evacuation-interrupted');
 assert.equal(n.time-s.time,2);assert.equal(r.manaDelta,0);assert.ok(r.staminaDelta<0);
 for(const id of ['a','warden'])assert.equal(n.actors[id].location,s.actors[id].location);
 assert.deepEqual(resolveEncounter(n,q,'player').result,r);
 validate(n);
});

test('a witness out of reach must first spend a separate action approaching the casualty',()=>{
 const group=recruit(ready('martial')),agreement=partyAgreements(group,'a')[0].id;
 raider(group,'a');
 const call=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',
  inputs:{purpose:'request-evacuation',agreement,patient:'a',route:road,utterance:'Get me down the road if I fall.'}},'player');
 const spaced=call.state;
 spaced.actors.warden.combatCoordinates.y=9;
 spaced.targets.bank={location:spaced.actors.a.location,progress:0,
  context:{actorId:'warden',description:'Run along the sea wall.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'reposition',from:{x:0,y:9},to:{x:0,y:2},requires:['movement'],repeatable:true}};
 const s=fall(spaced,'a');
 const respond=n=>accepted(n,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
 const step=respond(s);
 assert.equal(step.result.npcAction.approach.ally,'a');
 assert.ok(step.result.staminaDelta<0);
 assert.equal(step.state.actors.a.location,s.actors.a.location);
 assert.ok(step.result.elapsed>=3);
 const back=respond(step.state);
 assert.equal(back.result.movement.evacuation.patient,'a');
 assert.equal(back.state.actors.a.location,s.targets[road].travel.to);
});
