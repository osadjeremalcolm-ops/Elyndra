import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {gameplaySceneData,inspectCombatComposition,inspectLocalActions,resolveCurrent,resolveEncounter,validate,inspectNpcCombatPreparation,view} from './engine.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {accepted,builds,meeting,ready,recruit} from './tidevault-fixture.mjs';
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
const clinic='receiving-ward',healer='linden',dose='moonleaf-draught',dispensary='linden-dispensary';
function openWard(s,patient,route){
 const location=s.targets[route].travel.to;
 s.actors[healer]={location,controller:'world',attribute:25,proficiency:4,mana:100,knowledge:[],living:ordinaryHuman('Linden'),
  career:{alchemy:{cp:4,skills:['preparation'],qualifications:['field-alchemy'],reputation:1}},
  agency:{personality:{ambition:40,diligence:90,caution:50,compassion:90,sociability:40},relationships:{},goals:[],memory:[],
   consents:[],shareable:[],carePolicy:'open',routine:{interval:86400,nextAt:s.time+86400}}};
 const n=s.actors[patient].agency;
 if(n)n.relationships[healer]=structuredClone(n.relationships.a);
 s.economy.balances[healer]=0;
 s.goods.stocks[healer]={[dose]:1};
 s.targets[clinic]={location,progress:0,healthCare:{kind:'treat',patient,clinic:{healer},hp:20,cost:1,seconds:60,uses:1,
  consentWindow:3600,consentSeconds:3,medicine:{item:dose,amount:1},credential:{profession:'alchemy',qualification:'field-alchemy'}}};
}
// This walk-in has earlier consent and a shorter window, but can walk
// unaided. Two doses are available for one clinician and one bed.
const walkIn='first-patient',walkInCare='first-treatment',wardId='linden-infirmary';
function addWalkIn(s,route){
 const ward=s.targets[clinic];
 Object.assign(ward.healthCare.clinic,{ward:wardId,beds:1,observation:180});
 const living=ordinaryHuman('Ferry porter');living.health.hp=90;
 s.actors[walkIn]={location:ward.location,controller:'world',attribute:10,proficiency:1,mana:20,knowledge:[],living,
  agency:{personality:{ambition:40,diligence:60,caution:45,compassion:55,sociability:70},relationships:{},goals:[],
   memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.targets[walkInCare]=structuredClone(ward);
 Object.assign(s.targets[walkInCare].healthCare,{patient:walkIn,consentWindow:s.targets[route].travel.seconds+1800});
}
function secondAdmission(s,probe){
 const full=inspectNpcCombatPreparation(s,healer,'gm');
 assert.equal(full.clinicQueue.find(x=>x.targetId===walkInCare)?.status,'ward-full');
 assert.ok(!full.clinicOptions?.some(x=>x.targetId===walkInCare));
 assert.equal(s.actors[walkIn].living.health.hp,90);
 assert.equal(s.goods.stocks[dispensary][dose],1);
 assert.equal(s.targets[walkInCare].healthCare.uses,1);
 let n=s;
 if(probe){
  n=accepted(decodeCurrent(JSON.stringify(s),s.campaignId),{actorId:'a',intent:'wait',targetId:'wait-179'},'player').state;
  const q={campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,requestId:'last-second',
   actorId:healer,intent:'treat',targetId:walkInCare};
  const denied=resolveCurrent(n,q,'gm');
  assert.equal(denied.result.reason,'ward-full');assert.equal(denied.state,n);
  assert.equal(n.goods.stocks[dispensary][dose],1);
 }
 n=accepted(n,{actorId:'a',intent:'wait',targetId:probe?'wait-1':'wait-180'},'player').state;
 assert.equal(n.time,s.time+180);
 const {state:out,result:r}=accepted(n,{actorId:healer,intent:'npc-turn',targetId:healer},'world');
 assert.deepEqual(r.npcAction,{intent:'treat',targetId:walkInCare});
 assert.equal(r.health.patientId,walkIn);assert.equal(r.health.hpDelta,10);
 assert.equal(r.health.clinic.admittedAt,n.time);assert.equal(r.health.clinic.bed,1);
 assert.equal(out.goods.stocks[dispensary][dose],undefined);
 assert.equal(out.goods.stocks[healer][dose],1);assert.equal(out.goods.stocks.a[dose],1);
 assert.equal(out.actors[walkIn].living.health.hp,100);
 assert.equal(out.actors[walkIn].agency.consents.length,0);
 const patient=s.targets[clinic].healthCare.patient;
 assert.deepEqual(out.actors[patient].living.health,s.actors[patient].living.health);
 assert.deepEqual(personalReservoirs(out,patient),personalReservoirs(s,patient));
 return out;
}
function fieldRescue(start,actorId,patient,agreement,route,targetId,probe=false){
 const stocked=structuredClone(start),principal=actorId==='a'?'player':'gm';
 openWard(stocked,patient,route);
 // Across every native path and beast stage, the staffed ward has a
 // treasury and an empty shelf. The reverse rescues use personal stock.
 const institutional=actorId==='a';
 if(institutional){
  for(const key of [dispensary,'apothecary']){
   stocked.world.entities[key]={kind:'shop',name:key,summary:'A local dispensary.',revision:0,links:[]};
   stocked.economy.balances[key]=2;
  }
  stocked.organisations[dispensary]={roles:{member:{title:'Apprentice',rank:0,permissions:[]},
   leader:{title:'Dispensary steward',rank:1,permissions:['appoint','treasury']}},
   members:{[healer]:{role:'leader',joinedAt:0,standing:1}},entryRole:'member',open:true,objectives:{}};
  const ward=stocked.targets[clinic];
  ward.affiliation={id:dispensary,roles:['leader']};ward.healthCare.medicine.institution=dispensary;
  addWalkIn(stocked,route);
  stocked.goods.stocks[dispensary]={};stocked.goods.stocks.apothecary={[dose]:3};
  stocked.targets.restock={location:ward.location,progress:0,affiliation:{id:dispensary,roles:['leader']},
   goods:{kind:'buy',item:dose,quantity:2,price:2,vendor:'apothecary',uses:2,dc:0,cost:0,seconds:30,institution:{id:dispensary,wage:0}}};
 }
 // The separate unassisted branch retains the ordinary road. Here each
 // offered extraction must also fund a provisioned leg through to the ward.
 const leg=stocked.targets[route].travel,knowledge=stocked.targets['highmere-survey-out'].travel.knowledge;
 leg.knowledge=knowledge;
 leg.journey={supplies:{'drinking-water':1},fatigue:2};
 for(const id of [actorId,patient])if(!stocked.actors[id].knowledge.includes(knowledge))stocked.actors[id].knowledge.push(knowledge);
 Object.assign(stocked.goods.stocks[actorId],{[salve]:2,[dose]:1,'drinking-water':2});
 const grant=accepted(stocked,{actorId:'a',intent:'interact',targetId,inputs:{purpose:'request-evacuation',
  patient,agreement,route,medicine,clinic,utterance:patient==='a'?'Use wintermoss, then take me to Linden for moonleaf.':'May I use wintermoss and take you to Linden for moonleaf?'}},'player');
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
 let departure=n;
 if(institutional){
  const consent=accepted(n,{actorId:healer,intent:'request-care',targetId:walkInCare},'gm');
  assert.equal(consent.result.social.outcome,'accepted');departure=consent.state;
 }
 const arrived=evacuate(departure,actorId,patient,agreement,route);
 const trip=arrived.history['carry-'+departure.revision].result,handover=trip.movement.evacuation;
 assert.equal(trip.movement.journey.passenger.actorId,patient);
 assert.equal(trip.staminaDelta,-handover.stamina-2);
 assert.equal(arrived.goods.stocks[actorId]['drinking-water'],undefined);
 assert.deepEqual(arrived.goods.stocks[patient],n.goods.stocks[patient]);
 assert.equal(handover.handover,'received');assert.equal(handover.clinic,clinic);
 assert.ok(arrived.time<arrived.actors[healer].agency.routine.nextAt);
 let ready=arrived;
 if(institutional){
  const paid=accepted(arrived,{actorId:healer,intent:'npc-turn',targetId:healer},'world');
  assert.deepEqual(paid.result.npcAction,{intent:'buy',targetId:'restock'});
  ready=paid.state;
  assert.equal(ready.economy.balances[dispensary],0);assert.equal(ready.goods.stocks.apothecary[dose],1);
  assert.equal(ready.goods.stocks[dispensary][dose],2);assert.equal(ready.time,arrived.time+30);
  assert.deepEqual(ready.actors[patient].living.health,arrived.actors[patient].living.health);
  const queue=inspectNpcCombatPreparation(ready,healer,'gm').clinicQueue;
  assert.deepEqual(queue.map(x=>[x.targetId,x.urgency]),[[clinic,'urgent'],[walkInCare,'stable']]);
  assert.ok(ready.actors[walkIn].agency.consents[0].expiresAt<arrived.time+3600);
 }
 const {state:out,result:receipt}=accepted(ready,{actorId:healer,intent:'npc-turn',targetId:healer},'world');
 assert.deepEqual(receipt.npcAction,{intent:'treat',targetId:clinic});
 assert.deepEqual(receipt.health.clinic,{healer,arrival:arrived.time,agreement,stabilised:false,
  ...(institutional?{ward:wardId,bed:1,admittedAt:ready.time,until:out.time+180}:{})});
 assert.equal(receipt.health.patientId,patient);assert.equal(receipt.elapsed,60);assert.equal(receipt.health.hpDelta,20);
 assert.deepEqual(receipt.health.medicineConsumed,{item:dose,amount:1,...(institutional?{owner:dispensary}:{})});
 assert.equal(out.goods.stocks[healer][dose],institutional?1:undefined);assert.equal(out.goods.stocks[actorId][dose],1);
 assert.deepEqual(out.actors[patient].living.health,{...arrived.actors[patient].living.health,hp:c.hp+20});
 assert.deepEqual(personalReservoirs(out,patient),personalReservoirs(arrived,patient));
 return institutional?secondAdmission(out,probe):out;
}

test('all eight native paths can carry a fallen volunteer or stabilise and evacuate them for shared ward triage at Tidevault',()=>{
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
test('Instinct through Empyrean respect medicine, triage, ward capacity, consent, territory and burden in both roles',()=>{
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

test('field triage puts a critical companion before a more recent casualty who has regained consciousness',()=>{
 const group=recruit(recruit(ready('martial'),'lancer')),leader=group.actors.a;
 // The leader is an autonomous volunteer for this encounter. Each companion
 // agrees separately to the same road and dressing.
 leader.controller='world';leader.agency={personality:{ambition:60,diligence:85,caution:25,compassion:95,sociability:65},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:group.time+3600}};
 group.goods.stocks.a[salve]=1;
 raider(group,'warden');
 group.targets.secondBlast=structuredClone(group.targets.blast);
 group.targets.secondBlast.combat.opponent='lancer';
 // A separate healer has permission to tend the already injured lancer.
 openWard(group,'lancer',road);
 group.actors[healer].location=group.targets[clinic].location=leader.location;
 group.actors[healer].combatCoordinates={location:leader.location,x:0,y:-2};
 group.actors.lancer.living.health.hp--;
 let s=group;
 for(const patient of ['warden','lancer']){
  const {id:agreement,targetId}=partyAgreements(s,'a').find(p=>p.companion===patient);
  const grant=accepted(s,{actorId:'a',intent:'interact',targetId,inputs:{purpose:'request-evacuation',patient,medicine,agreement,route:road,
   utterance:'May I dress your wounds and carry you down the road if you fall?'}},'gm');
  assert.equal(grant.result.social.outcome,'accepted');s=grant.state;
 }
 const consent=accepted(s,{actorId:healer,intent:'request-care',targetId:clinic},'gm');
 assert.equal(consent.result.social.outcome,'accepted');
 const hurt=fall(fall(consent.state,'warden'),'lancer','secondBlast');
 s=accepted(hurt,{actorId:healer,intent:'treat',targetId:clinic},'gm').state;
 assert.deepEqual(s.actors.a.agency.memory.filter(e=>e.outcome==='party-collapse').map(e=>e.actorId),['warden','lancer']);
 const advice=inspectNpcCombatPreparation(s,'a','gm');
 const order=[['warden','critical'],['lancer','urgent']];
 assert.deepEqual(advice.fieldAidOptions.map(x=>[x.patient,x.urgency]),order);
 assert.deepEqual(advice.evacuationOptions.map(x=>[x.evacuation.patient,x.urgency]),order);
 assert.equal(advice.tactics.preferred.ally,'warden');
 const wrong=careRequest(s,'a','warden',advice.fieldAidOptions[1].inputs.fieldAid.agreement);
 const denied=resolveCurrent(s,wrong,'gm');
 assert.equal(denied.result.reason,'field-aid-agreement');assert.equal(denied.state,s);
 const reply=accepted(s,{actorId:'a',intent:'npc-turn',targetId:'a'},'world');
 assert.equal(reply.result.health.patientId,'warden');assert.equal(reply.state.actors.warden.living.health.hp,14);
 assert.equal(reply.result.health.fieldAid.stabilised,true);
 assert.equal(reply.state.goods.stocks.a[salve],undefined);
 assert.deepEqual(reply.state.actors.lancer.living.health,s.actors.lancer.living.health);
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

test('hospital handover after a long road pays for real supplies, brewing and a single treatment',()=>{
 const s=recruit(ready('martial')),agreement=partyAgreements(s,'a').find(x=>x.companion==='warden').id;
 const healer='guild-alchemists-leader',staff=s.actors[healer],patient='warden',location='elaris-capital';
 staff.career??={};
 staff.career.alchemy={cp:10,skills:['preparation'],qualifications:['field-alchemy'],mastery:{preparation:70},reputation:0};
 staff.attribute=50;
 Object.assign(staff.agency.personality,{compassion:85,diligence:90});
 s.targets.eastRoad={location:s.actors.a.location,progress:0,travel:{to:location,cost:1,seconds:7200,requires:['walk']}};
 s.targets.ward={location,progress:0,healthCare:{kind:'treat',clinic:{healer},patient,hp:20,cost:1,seconds:60,uses:2,
  consentWindow:3600,consentSeconds:3,medicine:{item:'moonleaf-draught',amount:1},credential:{profession:'alchemy',qualification:'field-alchemy'}}};
 raider(s,patient);
 const call=accepted(s,{actorId:'a',intent:'interact',targetId:'greetWarden',inputs:{purpose:'request-evacuation',
  patient,agreement,route:'eastRoad',clinic:'ward',utterance:'May I bring you to the guild healer for a moonleaf draught?'}},'player');
 assert.equal(call.result.social.outcome,'accepted');
 const fallen=fall(call.state,patient),carry=request(fallen,'a',patient,agreement,'eastRoad');
 const {state:arrival,result:r}=resolveCurrent(fallen,carry,'player');
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.movement.evacuation.handover,'received');
 assert.match(JSON.stringify(actionWindows(r)),/Received at clinic/);
 assert.equal(arrival.actors[patient].living.health.hp,0);
 assert.ok(r.elapsed>3600);
 const inspect=n=>inspectNpcCombatPreparation(n,healer,'gm').clinicOptions??[];
 const localOptions=inspectLocalActions(arrival,healer,'gm').options;
 const section=contextualWindows(view(arrival,healer,'world'),{scene:'aftermath',actorId:healer,localOptions}).windows.find(w=>w.kind==='clinic');
 assert.deepEqual(section.options,[{targetId:'buy-moonleaf',intent:'buy'}]);
 assert.equal(inspectLocalActions(arrival,'a','player').options.some(x=>x.kind==='clinic'),false);
 const absent=structuredClone(fallen);
 absent.actors[healer].location=absent.actors.a.location;
 const missed=resolveCurrent(absent,carry,'player');
 assert.equal(missed.result.movement.evacuation.handover,'unavailable');
 assert.equal(missed.state.actors[patient].location,location);
 assert.equal(inspect(missed.state).length,0);
 const brief=structuredClone(arrival);
 brief.targets.ward.healthCare.consentWindow=839;
 assert.deepEqual(inspect(brief),[]);
 const poor=structuredClone(arrival);
 poor.economy.balances[healer]=5;
 assert.deepEqual(inspect(poor),[]);
 const untrained=structuredClone(arrival);
 untrained.actors[healer].career.alchemy.qualifications=[];
 assert.deepEqual(inspect(untrained),[]);
 const invalid=structuredClone(arrival);
 invalid.targets.ward.healthCare.hp=2000;
 assert.throws(()=>validate(invalid),/invalid clinical dose/);
 let n=decodeCurrent(JSON.stringify(arrival),arrival.campaignId);
 const before=n.economy.balances[healer],expected=['buy-moonleaf','buy-medicine-solvent','buy-hunt-alchemy-tools','brew-moonleaf','ward'];
 for(const [index,targetId] of expected.entries()){
  const [step]=inspect(n);
  assert.equal(step?.targetId,targetId);
  assert.equal(step.expiresAt,arrival.time+3600);
  if(!index)assert.equal(step.supplySeconds,780);
  const q={actorId:healer,intent:'npc-turn',targetId:healer,campaignId:n.campaignId,rulesVersion:n.rulesVersion,
   expectedRevision:n.revision,requestId:'clinical-'+n.revision};
  const out=resolveCurrent(n,q,'world');
  assert.equal(out.result.status,'committed',out.result.reason);
  assert.equal(out.result.npcAction.targetId,targetId);
  assert.equal(out.result.success,true);
  n=out.state;
  assert.equal(n.actors[patient].living.health.hp,targetId==='ward'?20:0);
  if(targetId==='ward'){
   const replay=resolveCurrent(n,q,'world');
   assert.equal(replay.state,n);assert.deepEqual(replay.result,out.result);
   assert.match(JSON.stringify(actionWindows(out.result)),/Stabilised at clinic/);
   assert.deepEqual(out.result.health.clinic,{healer,arrival:arrival.time,agreement,stabilised:true});
  }
 }
 assert.equal(n.time-arrival.time,840);
 assert.equal(before-n.economy.balances[healer],6);
 assert.equal(n.goods.stocks[healer]['hunt-alchemy-tools'],1);
 assert.ok(!n.goods.stocks[healer]['moonleaf-draught']);
 assert.equal(n.targets.ward.healthCare.uses,1);
 assert.deepEqual(n.actors[patient].living.health,{...arrival.actors[patient].living.health,hp:20});
 assert.deepEqual(inspect(n),[]);
 const extra=structuredClone(n);
 extra.goods.stocks[healer]['moonleaf-draught']=1;
 const second=resolveCurrent(extra,{campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,
  requestId:'second-dose',actorId:healer,intent:'treat',targetId:'ward'},'gm');
 assert.equal(second.result.reason,'patient-consent-required');
 assert.equal(second.state,extra);
 const renewed=accepted(extra,{actorId:healer,intent:'request-care',targetId:'ward'},'gm');
 assert.equal(renewed.result.social.outcome,'accepted');
 assert.equal(inspect(renewed.state)[0]?.intent,'treat');
 const again=accepted(renewed.state,{actorId:healer,intent:'treat',targetId:'ward'},'gm');
 assert.equal(again.result.health.hpDelta,20);
 assert.equal(again.result.health.clinic.arrival,undefined);
 assert.deepEqual(inspect(again.state),[]);
});

test('the Glassreach gate must admit and fund both travellers through the last second of a rescue',()=>{
 const site='guild-glassreach-transit-out',route=site+'-passage',base=ready('dimensional');
 const gate=base.dimensionalGates[site],target=base.targets[route],location=target.location;
 // The existing practitioner has attuned both anchors and crossed this
 // rift. Start with three prepaid places in the local guild aperture.
 base.actors.a.location=location;
 base.actors.a.combatCoordinates.location=location;
 base.actors.a.knowledge.push(gate.fact);
 gate.supply={remaining:3,until:base.time+120};
 const s=recruit(base),patient='warden',agreement=partyAgreements(s,'a').find(x=>x.companion===patient).id;
 s.actors[patient].knowledge.push(gate.fact);
 raider(s,patient);
 const offer=accepted(s,{actorId:'a',intent:'interact',targetId:'greetWarden',inputs:{purpose:'request-evacuation',patient,agreement,route,
  utterance:'Shall I pay for both of us and carry you through the gate if you fall?'}},'player');
 assert.equal(offer.result.social.outcome,'accepted');
 const down=fall(offer.state,patient),health=down.actors[patient].living.health;
 const carry=n=>request(n,'a',patient,agreement,route);
 function refused(n,reason){
  const before=structuredClone(n.dimensionalGates[site].supply),cash=n.economy.balances.a;
  const out=resolveCurrent(n,carry(n),'player');
  assert.equal(out.result.status,'rejected');if(reason)assert.equal(out.result.reason,reason);
  assert.equal(out.state,n);assert.deepEqual(n.dimensionalGates[site].supply,before);assert.equal(n.economy.balances.a,cash);
  assert.equal(n.actors[patient].location,location);
 }
 refused(fall(s,patient),'evacuation-agreement'); // A standing party alone cannot authorise paid passage.
 const last=structuredClone(down);
 last.dimensionalGates[site].supply.remaining=1;
 refused(last,'dimensional-gate-access');
 const solo=accepted(last,{actorId:'a',intent:'move',targetId:route},'player');
 assert.deepEqual(solo.result.transit,{site,remaining:0,coinDelta:-gate.price});
 assert.equal(solo.state.actors[patient].location,location);
 const short=structuredClone(down);
 short.economy.balances.a=gate.price*2-1;
 refused(short,'funds');
 const unknown=structuredClone(down);
 unknown.actors[patient].knowledge=unknown.actors[patient].knowledge.filter(k=>k!==gate.fact);
 refused(unknown);
 const offerAt=n=>view(n,'a','player').evacuationOptions?.find(x=>x.targetId===route);
 assert.equal(offerAt(short),undefined);
 const preview=offerAt(down);
 assert.deepEqual(preview?.gate,{fee:2*gate.price,travellers:2});
 const {view:v,local:{options:localOptions}}=gameplaySceneData(down,'a','player',{local:true,scene:'aftermath'});
 const panel=contextualWindows(v,{scene:'aftermath',actorId:'a',localOptions}).windows.find(w=>w.kind==='battlefield-evacuation');
 assert.match(JSON.stringify(panel),/Total gate fare/);
 const q=carry(down),{result:r,state:n}=resolveCurrent(down,q,'player');
 assert.equal(r.elapsed,preview.seconds);
 assert.equal(r.status,'committed',r.reason);
 assert.ok(r.elapsed>target.travel.seconds);
 assert.deepEqual(r.transit,{site,travellers:2,remaining:1,coinDelta:-2*gate.price});
 assert.match(JSON.stringify(actionWindows(r)),/Gate places spent/);
 assert.equal(n.actors.a.mana,down.actors.a.mana-2*target.travel.cost);
 assert.equal(n.dimensionalGates[site].supply.remaining,1);
 const b=n.economy.balances,prior=down.economy.balances;
 assert.equal(b.a,prior.a-2*gate.price);
 assert.equal(b[gate.organisation],prior[gate.organisation]+2*gate.price);
 assert.equal(b[patient],prior[patient]);
 assert.deepEqual(n.actors[patient].living.health,health);
 for(const actor of [patient,'a'])assert.equal(n.actors[actor].location,target.travel.to);
 const replay=resolveCurrent(n,q,'player');
 assert.equal(replay.state,n);assert.deepEqual(replay.result,r);
 const closing=structuredClone(down);
 closing.dimensionalGates[site].supply.until=down.time+r.elapsed-1;
 refused(closing,'dimensional-gate-access');
 closing.dimensionalGates[site].supply.until++;
 assert.equal(resolveCurrent(closing,q,'player').result.status,'committed');
 validate(n);
});

// Both passages start with the same obstruction. The patron or the
// already formed network decides who may actually cross.
function obstructedExit(path){
 const s=meeting(path),region='rootwater-echo-region',to='west-landing';
 if(path==='covenant'){
  const n=s.covenantNetworks[s.covenant.a.network];
  s.worldScopes[region].locations.push(to);
  s.actors.a.location=n.location;
  for(const pact of n.pacts)s.actors[s.covenantPacts[pact].spirit].location=n.location;
 }
 const location=s.actors.a.location;
 s.actors.a.combatCoordinates={location,x:0,y:0};
 s.targets.stones={location,progress:0,context:{actorId:'a',description:'Clear the fallen arch.',seconds:30,
  cost:1,dc:10,uses:1,requiresKnowledge:[],successFacts:[]}};
 const group=recruit(s),knowledge='fact-warden';
 if(!group.actors.a.knowledge.includes(knowledge))group.actors.a.knowledge.push(knowledge);
 group.targets.cross={location,progress:0,travel:{to,requiresCompletion:'stones',knowledge,cost:1,seconds:30,requires:['walk']}};
 raider(group,'warden');
 return group;
}
function promisePassage(group){
 const patient='warden',route='cross',agreement=partyAgreements(group,'a').find(x=>x.companion===patient).id;
 const call=accepted(group,{actorId:'a',intent:'interact',targetId:'greetWarden',inputs:{purpose:'request-evacuation',
  patient,agreement,route,utterance:'If you fall, will you let me carry you across the arch?'}},'player');
 assert.equal(call.result.social.outcome,'accepted');
 const s=fall(call.state,patient),move=request(s,'a',patient,agreement,route);
 return {s,move};
}
function blockedCrossing(s,move,reason){
 const out=resolveCurrent(s,move,'player');
 assert.equal(out.result.status,'rejected');
 assert.equal(out.result.reason,reason);
 assert.equal(out.state,s);
}
test('a Covenant procession must sustain two crossings through the loaded arrival',()=>{
 const group=obstructedExit('covenant'),region='rootwater-echo-region',network=group.covenant.a.network;
 group.covenantFields={[region]:{mode:'resonant',owner:'a',network,scope:region,
  passage:{route:'cross',name:'The Drowned Ark',appearance:'Ghosts turn their shields into a deck.',
   remaining:2,crossings:0,until:group.time+130}}};
 const {s,move}=promisePassage(group);
 const {state:n,result:r}=resolveCurrent(s,move,'player');
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.movement.covenantPassage.travellers,2);
 assert.equal(n.covenantFields[region].passage.remaining,0);
 assert.equal(n.covenantFields[region].passage.crossings,2);
 assert.equal(n.actors.warden.location,'west-landing');
 assert.equal(n.actors.warden.living.health.hp,0);
 assert.equal(n.targets.stones.progress,0);
 assert.equal(resolveCurrent(n,move,'player').state,n);
 const last=structuredClone(s);
 last.covenantFields[region].passage.remaining=1;
 blockedCrossing(last,move,'covenant-passage-unavailable');
 const early=structuredClone(s),pact=early.covenantNetworks[network].pacts[0];
 early.covenantPacts[pact].state.until=s.time+r.elapsed-1;
 blockedCrossing(early,move,'covenant-passage-unavailable');
 const short=structuredClone(s);
 short.covenantFields[region].passage.until=s.time+r.elapsed-1;
 blockedCrossing(short,move,'covenant-passage-unavailable');
 short.covenantFields[region].passage.until++;
 assert.equal(resolveCurrent(short,move,'player').result.status,'committed');
});
test('a sacred bridge admits the named casualty with the intercessor and spends two uses',()=>{
 const group=obstructedExit('mysticism'),m=group.mysticism.a,site=m.site;
 const form=(name,capability,extra={})=>({location:group.actors.a.location,progress:1,
  mysticism:{kind:'manifest',site,law:m.law,seconds:8,dc:1,
   expression:{owner:'a',name,appearance:'A gleaming stair unfolds from each footfall.',capability,...extra}}});
 group.targets.stair=form('White Stair','climb-rock');
 group.targets.span=form('Stair Above the Sea','bridge',{route:'cross',evolves:'stair',traveller:'warden'});
 m.manifestation={site,mission:'span',remaining:2,until:group.time+120};
 group.mysticismBlessings={...group.mysticismBlessings,warden:{source:'a',site,status:'spent',until:group.time,modifier:1}};
 const {s,move}=promisePassage(group);
 const {state:n,result:r}=resolveCurrent(s,move,'player');
 assert.equal(r.status,'committed',r.reason);
 assert.equal(r.movement.sacredTraversal.travellers,2);
 assert.equal(n.mysticism.a.manifestation.remaining,0);
 assert.equal(n.actors.warden.location,'west-landing');
 assert.equal(n.targets.stones.progress,0);
 assert.deepEqual(n.actors.warden.living.health,s.actors.warden.living.health);
 const solo=structuredClone(s);
 delete solo.targets.span.mysticism.expression.traveller;
 blockedCrossing(solo,move,'route-obstructed');
 const short=structuredClone(s);
 short.mysticism.a.manifestation.until=s.time+r.elapsed-1;
 blockedCrossing(short,move,'manifestation-expiring');
 const last=structuredClone(s);
 last.mysticism.a.manifestation.remaining=1;
 blockedCrossing(last,move,'route-obstructed');
});
