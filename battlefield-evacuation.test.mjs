import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {gameplaySceneData,inspectCombatComposition,inspectLocalActions,resolveCurrent,resolveEncounter,validate,inspectNpcCombatPreparation,view} from './engine.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {accepted,builds,ready,recruit} from './tidevault-fixture.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {conditioning,effortUnit,growEmbodiedHealth,growEndurance} from './physical-health.mjs';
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

// A separate branch from the same invitation. The carer has two real
// doses, so a second treatment can fail on authority rather than stock.
const medicine='use-wintermoss-salve',salve='wintermoss-salve';
function careRequest(s,actorId,patient,agreement,targetId=medicine){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'aid-'+s.revision,
  actorId,intent:'treat',targetId,inputs:{fieldAid:{patient,agreement}}};
}
function fieldRescue(start,actorId,patient,agreement,route,targetId,probe=false){
 const stocked=structuredClone(start),principal=actorId==='a'?'player':'gm';
 Object.assign(stocked.goods.stocks[actorId],{[salve]:2,'moonleaf-draught':1});
 const grant=accepted(stocked,{actorId:'a',intent:'interact',targetId,inputs:{purpose:'request-evacuation',
  patient,agreement,route,medicine,utterance:patient==='a'?'Use the wintermoss on me first, then carry me out.':'May I use wintermoss before carrying you out?'}},'player');
 assert.equal(grant.result.social.outcome,'accepted');
 const s=fall(grant.state,patient,patient==='a'?'rockslide':'blast');
 const q=careRequest(s,actorId,patient,agreement);
 function refused(before,action,reason='field-aid-agreement'){
  const out=resolveCurrent(before,action,principal);
  assert.equal(out.result.status,'rejected');assert.equal(out.result.reason,reason);assert.equal(out.state,before);
 }
 if(probe){
  const noPromise=fall(stocked,patient);
  refused(noPromise,careRequest(noPromise,actorId,patient,agreement));
  refused(s,careRequest(s,actorId,patient,agreement,'use-moonleaf-draught'));
  const empty=structuredClone(s);delete empty.goods.stocks[actorId][salve];
  refused(empty,q,'medicine-stock');
  const distant=structuredClone(s);distant.actors[patient].combatCoordinates.y=9;
  refused(distant,q,'field-aid-reach');
 }
 const {state:n,result:r}=resolveCurrent(s,q,principal),c=s.targets[medicine].healthCare;
 assert.equal(r.status,'committed',JSON.stringify({actorId,patient,reason:r.reason,detail:r.detail}));
 assert.equal(r.success,true);
 assert.deepEqual(r.health.fieldAid,{agreement,medicine,route,stabilised:true});
 assert.equal(r.health.patientId,patient);assert.equal(r.health.incapacitated,false);
 assert.equal(r.health.hpDelta,c.hp);assert.equal(r.elapsed,c.seconds);
 assert.equal(n.time-s.time,c.seconds);assert.equal(n.revision,s.revision+1);
 // A short treatment accrues moderate effort even before a full point
 // of stamina is deducted.
 const before=s.actors[actorId].living.health,after=n.actors[actorId].living.health;
 const spent=(before.stamina-after.stamina)*effortUnit+(after.effortRemainder??0)-(before.effortRemainder??0);
 assert.equal(spent,2*c.seconds*(10-conditioning(s,actorId)));
 assert.deepEqual(r.health.medicineConsumed,{item:salve,amount:1});
 assert.equal(n.goods.stocks[actorId][salve],1);
 assert.equal(n.goods.stocks[actorId]['moonleaf-draught'],1);
 assert.equal(n.targets[medicine].healthCare.uses,c.uses-1);
 assert.deepEqual(n.actors[patient].living.health,{...s.actors[patient].living.health,hp:c.hp});
 for(const id of [actorId,patient]){
  assert.equal(n.actors[id].location,s.actors[id].location);
  assert.equal(n.actors[id].mana,s.actors[id].mana);
  assert.deepEqual(personalReservoirs(n,id),personalReservoirs(s,id));
 }
 if(s.runicArtifacts?.plate)assert.equal(n.runicArtifacts.plate.charge,s.runicArtifacts.plate.charge);
 const replay=resolveCurrent(n,q,principal);
 assert.equal(replay.state,n);assert.deepEqual(replay.result,r);
 refused(n,careRequest(n,actorId,patient,agreement));
 // Regaining consciousness did not repair the leg. The separate
 // permission for that route still works and the carry costs once.
 if(actorId===dragon&&beastBand(n,dragon)===0){
  refused(n,request(n,actorId,patient,agreement,route),'evacuation-load');
  return n;
 }
 return evacuate(n,actorId,patient,agreement,route);
}

test('all eight native paths can carry a fallen volunteer or treat then evacuate them at Tidevault',()=>{
 const paths=Object.keys(builds);
 assert.equal(paths.length,8);
 for(const key of paths){
  const group=recruit(ready(key)),agreement=partyAgreements(group,'a').find(x=>x.companion==='warden').id;
  raider(group,'warden');
  const wounded=fall(group,'warden');
  const route='road-tidevault-return',back=evacuate(wounded,'a','warden',agreement,route);
  assert.deepEqual(personalReservoirs(back,'a'),personalReservoirs(wounded,'a'));
  if(key==='runic')assert.equal(back.runicArtifacts.plate.charge,wounded.runicArtifacts.plate.charge);
  const aided=fieldRescue(group,'a','warden',agreement,route,'greetWarden',key==='martial');
  if(key==='martial'){
   decodeCurrent(JSON.stringify(aided),aided.campaignId);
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
test('Instinct through Empyrean respect medicine, consent, territory and burden in both roles',()=>{
 const base=roost();
 assert.equal(beastStages.length,9);
 for(const band of beastStages.keys()){
  const {s,agreement}=pair(base,band);
  const wounded=fall(s,dragon);
  const back=evacuate(wounded,'a',dragon,agreement,exit);
  assert.equal(beastBand(back,dragon),band);
  assert.deepEqual(back.actors[dragon].wildlife,wounded.actors[dragon].wildlife);

  const aided=fieldRescue(s,'a',dragon,agreement,exit,greet);
  assert.equal(beastBand(aided,dragon),band);
  assert.deepEqual(aided.actors[dragon].wildlife,s.actors[dragon].wildlife);
  fieldRescue(s,dragon,'a',agreement,exit,greet);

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

function contest(medical=false){
 const group=recruit(ready('martial')),agreement=partyAgreements(group,'a')[0].id;
 raider(group,'warden');
 Object.assign(group.actors.raider.agency,{combatTactics:true,routine:{interval:3600,nextAt:3600},
  goals:[{id:'lash',intent:'attempt',targetId:'lash',motive:'survival',priority:100,repeat:false,done:false}]});
 for(const [target,actorId,opponent,damage] of [['lash','raider','a',100000000],['challenge','a','raider',1]]){
  group.targets[target]={location:group.actors.a.location,progress:0,context:{actorId,description:'Strike across the shoulder.',
   cost:1,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damageKind:'kinetic',damage,repeatable:true}};
 }
 let start=group;
 if(medical){
  group.goods.stocks.a[salve]=1;
  start=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',inputs:{purpose:'request-evacuation',
   patient:'warden',agreement,route:road,medicine,utterance:'May I apply the salve and carry you out?'}},'player').state;
 }
 const clash=accepted(start,{actorId:'a',intent:'attempt',targetId:'challenge'},'player');
 return {s:fall(clash.state,'warden'),agreement};
}
test('a damaging strike during the lift leaves both travellers at the origin and charges no road toll',()=>{
 const {s,agreement}=contest(),q=request(s,'a','warden',agreement,road);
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

test('a field dressing can be interrupted, or finish on time after an absorbed response',()=>{
 const {s,agreement}=contest(true),q=careRequest(s,'a','warden',agreement);
 const {view:v,local:{options:localOptions}}=gameplaySceneData(s,'a','player',{local:true,scene:'combat'});
 const {windows}=contextualWindows(v,{scene:'combat',actorId:'a',localOptions});
 assert.deepEqual(windows.find(w=>w.kind==='field-aid').options[0].inputs,q.inputs);
 const {state:n,result:r}=resolveEncounter(s,q,'player');
 assert.equal(r.nativeExchange.reaction.actorId,'raider');
 assert.ok(r.nativeExchange.reaction.damage>0);
 assert.equal(r.fieldAid?.interrupted,'field-aid-interrupted');
 assert.equal(r.success,false);assert.equal(r.health,undefined);
 assert.equal(n.time-s.time,2);
 assert.equal(n.goods.stocks.a[salve],1);
 assert.deepEqual(n.targets[medicine],s.targets[medicine]);
 assert.deepEqual(n.actors.warden.living.health,s.actors.warden.living.health);
 assert.match(JSON.stringify(actionWindows(r)),/Treatment interrupted/);
 assert.deepEqual(resolveEncounter(n,q,'player').result,r);
 validate(n);

 const shielded=structuredClone(s);
 shielded.targets.lash.combat.damage=100000;
 const completed=resolveEncounter(shielded,q,'player');
 assert.equal(completed.result.nativeExchange.reaction.damage,0);
 assert.equal(completed.state.time-s.time,30);
 assert.equal(completed.result.health.hpDelta,14);
 assert.equal(completed.state.goods.stocks.a[salve],undefined);
 assert.match(JSON.stringify(actionWindows(completed.result)),/Casualty stabilised/);
 validate(completed.state);
});

test('a willing companion chooses a dose and separately rechecks the exit after stabilisation',()=>{
 const group=recruit(ready('martial')),agreement=partyAgreements(group,'a')[0].id;
 raider(group,'a');
 group.goods.stocks.warden={[salve]:1};
 const call=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',
  inputs:{purpose:'request-evacuation',agreement,patient:'a',route:road,medicine,utterance:'Use the salve if I fall, then get me off this beach.'}},'player');
 const s=fall(call.state,'a');
 const act=state=>accepted(state,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
 const brief=state=>inspectNpcCombatPreparation(state,'warden','gm');
 assert.equal(brief(s).tactics?.preferred.kind,'field-aid');
 const spent=structuredClone(s);delete spent.goods.stocks.warden[salve];
 assert.equal(brief(spent).tactics.preferred.kind,'evacuate');
 const treated=act(s);
 assert.equal(treated.result.health.fieldAid.stabilised,true);
 assert.equal(treated.state.actors.a.living.health.hp,14);
 assert.equal(treated.state.actors.a.location,s.actors.a.location);
 const resumed=decodeCurrent(JSON.stringify(treated.state),s.campaignId);
 assert.equal(brief(resumed).fieldAidOptions,undefined);
 assert.equal(brief(resumed).tactics?.preferred.kind,'evacuate');
 const stopped=structuredClone(resumed);stopped.actors.warden.living.health.stamina=0;
 assert.equal(brief(stopped).evacuationOptions,undefined);
 const carried=act(resumed);
 assert.equal(carried.result.movement.evacuation.patient,'a');
 assert.equal(carried.state.actors.a.location,s.targets[road].travel.to);
 assert.deepEqual(carried.state.actors.a.living.health,treated.state.actors.a.living.health);
});

test('stabilisation, a third companion’s screen and extraction each settle once on the same clock',()=>{
 const group=recruit(recruit(ready('martial')),'lancer');
 const agreement=partyAgreements(group,'a').find(p=>p.companion==='warden').id;
 raider(group,'warden');
 group.goods.stocks.a[salve]=1;
 const grant=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',
  inputs:{purpose:'request-evacuation',patient:'warden',medicine,agreement,route:road,utterance:'Salve first, then the coast road?'}},'player');
 const s=fall(grant.state,'warden');
 const treated=accepted(s,careRequest(s,'a','warden',agreement),'player');
 const call=inspectCombatComposition(treated.state,'a','player',{withdrawalCall:{companion:'lancer',route:road}});
 assert.equal(call.ready,true);
 const signal=accepted(treated.state,{actorId:'a',intent:call.intent,targetId:call.targetId,inputs:call.inputs},'player');
 assert.equal(signal.result.combat.extractionAgreement,agreement);
 const helper=accepted(signal.state,{actorId:'lancer',intent:'npc-turn',targetId:'lancer'},'world');
 assert.equal(helper.result.combat.mode,'withdrawal');
 assert.equal(helper.result.combat.extractionCall,signal.state.actors.a.combatTeam.receipt);
 const q=request(helper.state,'a','warden',agreement,road);
 const {state:n,result:r}=resolveEncounter(helper.state,q,'player');
 assert.equal(r.withdrawal?.provider,'lancer');
 assert.equal(n.actors.lancer.location,s.actors.a.location);
 assert.equal(n.time-s.time,30+3+3+3+s.targets[road].travel.seconds);
 assert.equal(n.actors.warden.location,n.actors.a.location);
 assert.equal(n.actors.warden.living.health.hp,14);
 assert.deepEqual(n.actors.warden.living.health.injuries,s.actors.warden.living.health.injuries);
 assert.equal(n.goods.stocks.a[salve],undefined);
 assert.deepEqual(resolveEncounter(n,q,'player').result,r);
 validate(n);
});
