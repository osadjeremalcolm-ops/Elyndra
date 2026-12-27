import assert from 'node:assert/strict';
import {test} from 'node:test';
import {currentFixture,inspectCombatComposition,inspectNpcCombatPreparation,resolveCurrent,validate,view} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {partyAgreements} from './adventurer-contracts.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';

function doAction(s,actorId,intent,targetId,inputs){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'ford-'+s.revision,expectedRevision:s.revision,
  actorId,intent,targetId,...(inputs?{inputs}:{})};
 const principal=s.actors[actorId].controller,o=resolveCurrent(s,q,principal),{result:r,state:t}=o;
 if(r.status==='committed'){
  assert.equal(t.time,s.time+r.elapsed);
  assert.equal(t.revision,s.revision+1);
  assert.deepEqual(resolveCurrent(t,q,principal).result,r);validate(t);
 }else assert.equal(t,s);
 return o;
}
function step(...args){
 const o=doAction(...args);assert.equal(o.result.status,'committed',o.result.reason);return o;
}
function crossing(){
 let s=currentFixture('ford');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Vale');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.foe={...structuredClone(s.actors.a),controller:'rival',attribute:90};
 s.actors.foe.combatCoordinates.x=2;
 const offer=(id,actorId,combat,description)=>s.targets[id]={location:'yard',progress:0,
  context:{actorId,description,dc:1,cost:2,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat};
 for(const id of ['b','c','d']){
  s.actors[id]={...structuredClone(s.actors.a),controller:'world',attribute:50,agency:{
   personality:{ambition:60,diligence:60,caution:id==='d'?90:50,compassion:80,sociability:70},
   relationships:{a:{trust:80,respect:40,affection:30,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30}},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
  s.actors[id].combatCoordinates.y=1;
  s.targets['ask-'+id]={location:'yard',progress:0,social:{npc:id,kind:'greet',seconds:2}};
 }
 for(const channel of ['kinetic','magical','spiritual'])
  offer(channel,'foe',{kind:'strike',opponent:'a',damageKind:channel,damage:20,repeatable:true},'Break the line');
 offer('lunge','a',{kind:'strike',opponent:'foe',damageKind:'kinetic',damage:9},'Strike at the elbow');
 offer('distract','c',{kind:'team',mode:'opening',mission:'lunge',requires:['movement']},'Draw the spearman’s eye');
 s.targets.path={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2,knowledge:'path-knowledge'}};
 for(const id of ['a','d'])s.actors[id].knowledge.push('path-knowledge');
 offer('exit','d',{kind:'team',mode:'withdrawal',mission:'path',ally:'a',requires:['movement']},'Keep the ford open');
 for(const id of ['b','c','d']){
  const o=step(s,'a','interact','ask-'+id,{purpose:'invite-party',utterance:'Cross the ford with me?'});
  assert.equal(o.result.social.party.kind,'accepted');s=o.state;
 }
 return s;
}
const strike=(s,k='kinetic')=>step(s,'foe','attempt',k);
const reply=(s,a)=>step(s,a,'npc-turn',a);
const brief=(s,a)=>inspectNpcCombatPreparation(s,a,'gm').tactics;
test('companions divide cover between channels, then leave an opening for the leader to use or decline',()=>{
 let s=crossing();
 assert.equal(brief(s,'b'),undefined);
 s=strike(s).state;
 const before=JSON.stringify(s),profile=brief(s,'b');
 assert.equal(profile.preferred.ally,'a');assert.equal(profile.preferred.against,'kinetic');
 assert.ok(profile.evidence.includes('witnessed-attack-on-ally'));assert.equal(JSON.stringify(s),before);
 const cover=reply(s,'b');
 assert.equal(cover.result.combat.mode,'cover');assert.equal(cover.result.staminaDelta,-5);
 s=cover.state;
 assert.equal(doAction(s,'b','npc-turn','b').result.reason,'routine-not-due');
 assert.equal(brief(s,'d'),undefined);
 const second=strike(s,'magical');assert.equal(second.result.combat.coordination?.cover,undefined);
 s=second.state;
 const options=brief(s,'c');
 assert.deepEqual([options.preferred,...options.alternatives].map(v=>v.against??v.mode),['magical','opening']);
 const secondCover=reply(s,'c');assert.equal(secondCover.result.combat.against,'magical');
 const sheltered=decodeCurrent(JSON.stringify(secondCover.state),s.campaignId);
 const hit=strike(sheltered);
 assert.equal(hit.result.combat.coordination.cover,'b');assert.equal(hit.result.combat.coordination.absorbed,5);
 assert.equal(hit.state.actors.b.combatTeam,undefined);
 const magic=strike(hit.state,'magical');assert.equal(magic.result.combat.coordination.cover,'c');
 const other=reply(cover.state,'c');assert.equal(other.result.combat.mode,'opening');
 assert.equal(other.state.targets.lunge.context.uses,1);
 const counter=step(other.state,'a','attempt','lunge');
 assert.equal(counter.result.combat.coordination.opening,'c');
 assert.equal(counter.result.combat.coordination.adjustment,-3);
 assert.equal(counter.state.actors.c.combatTeam,undefined);
 const wait=step(other.state,'a','wait','wait-31');
 assert.equal(step(wait.state,'a','attempt','lunge').result.combat.coordination,undefined);
});
test('after repeated witnessed hits another companion can protect a named route without moving the party',()=>{
 const s=strike(strike(crossing()).state).state;
 const screen=reply(s,'d');
 assert.equal(screen.result.combat.mode,'withdrawal');
 assert.equal(screen.state.actors.a.location,'yard');
 const escaped=step(screen.state,'a','move','path');
 assert.equal(escaped.result.withdrawal.provider,'d');
 assert.equal(escaped.state.actors.d.location,'yard');assert.equal(escaped.state.actors.a.location,'shelter');
});

test('sight, proximity, willingness, effort and missed windows constrain a companion’s response',()=>{
 const s=crossing();
 const blind=structuredClone(s);
 blind.actors.b.living.health.injuries=[{id:'eyes',site:'eyes',description:'Blinded',blocks:['perception']}];
 const unwitnessed=strike(blind).state;
 unwitnessed.actors.b.living.health.injuries=[];
 assert.equal(brief(unwitnessed,'b'),undefined);
 const controlled=structuredClone(s);
 controlled.targets.kinetic.combat.forceCap=1;
 assert.equal(brief(strike(controlled).state,'b'),undefined);
 const seen=strike(s).state;
 for(const change of [
  a=>a.combatCoordinates.y=9,
  a=>a.agency.combatTactics=false,
  a=>a.living.health.stamina=1,
  a=>a.living.health.hp=25,
  a=>a.living.health.injuries=[{id:'shin',site:'leg',description:'Pinned leg',blocks:['movement']}]
 ]){
  const n=structuredClone(seen);change(n.actors.b);
  assert.equal(brief(n,'b'),undefined);
  assert.equal(doAction(n,'b','npc-turn','b').result.status,'rejected');
 }
 const expired=step(seen,'a','wait','wait-91').state;
 assert.equal(brief(expired,'b'),undefined);
 const guarded=reply(seen,'b').state;
 const outOfRange=structuredClone(guarded);outOfRange.actors.b.combatCoordinates.y=9;
 assert.equal(strike(outOfRange).result.combat.coordination,undefined);
 const injured=structuredClone(guarded);
 injured.actors.b.living.health.injuries=[{id:'shin',site:'leg',description:'Pinned leg',blocks:['movement']}];
 assert.equal(strike(injured).result.combat.coordination,undefined);
 const old=step(guarded,'a','wait','wait-31').state;
 assert.equal(brief(old,'b'),undefined);
 assert.equal(strike(old).result.combat.coordination,undefined);
});
test('an undisclosed allied plan cannot prompt a response and ending cooperation cancels an opening',()=>{
 const guarded=reply(strike(crossing()).state,'b').state;
 const hidden=structuredClone(guarded);hidden.targets.lunge.secret=true;
 assert.equal(brief(hidden,'c'),undefined);
 const ready=reply(guarded,'c').state;
 const party=view(ready,'a','player').party.find(x=>x.other==='c');
 const ended=step(ready,'a','interact','ask-c',{purpose:'leave-party',agreement:party.agreement,utterance:'We part here.'}).state;
 assert.equal(view(ended,'c','world').combatTeam,undefined);
 assert.equal(step(ended,'a','attempt','lunge').result.combat.coordination?.opening,undefined);
});

function callExit(s,companion='d',route='path'){
 const before=JSON.stringify(s),quote=inspectCombatComposition(s,'a','player',{withdrawalCall:{companion,route}});
 assert.equal(JSON.stringify(s),before);
 assert.equal(quote.ready,true,quote.reason);
 return step(s,'a',quote.intent,quote.targetId,quote.inputs);
}
test('a paid call can redirect existing cover to one exit on a long journey without compelling either traveller',()=>{
 let s=crossing();
 delete s.targets.exit;
 s.targets.path.travel.seconds=10800;
 s.targets.dock={location:'yard',progress:0,travel:{to:'quay',seconds:600,cost:3}};
 const cover=reply(strike(s).state,'d');
 assert.equal(cover.result.combat.mode,'cover');
 const called=callExit(cover.state);
 assert.equal(called.result.elapsed,3);assert.equal(called.result.staminaDelta,-5);
 assert.equal(view(called.state,'d','world').combatTeam.mode,'cover');
 assert.equal(brief(called.state,'d').preferred.mission,'path');
 assert.ok(brief(called.state,'d').evidence.includes('withdrawal-requested'));
 const n=decodeCurrent(JSON.stringify(called.state),s.campaignId);
 const paid=reply(n,'d');
 assert.equal(paid.result.combat.mode,'withdrawal');assert.equal(paid.result.combat.requested,true);
 assert.equal(paid.result.staminaDelta,-5);assert.equal(paid.result.elapsed,3);
 assert.equal(paid.state.actors.a.combatTeam,undefined);
 assert.equal(paid.state.actors.d.location,'yard');
 assert.equal(paid.state.actors.a.location,'yard');
 const ready=decodeCurrent(JSON.stringify(paid.state),s.campaignId);
 const retreat=step(ready,'a','move','path');
 assert.equal(retreat.result.withdrawal.provider,'d');
 assert.equal(retreat.result.elapsed,10800);assert.equal(retreat.state.actors.a.mana,ready.actors.a.mana-1);
 assert.equal(retreat.state.actors.d.location,'yard');assert.equal(retreat.state.actors.d.combatTeam,undefined);
 assert.equal(step(ready,'a','move','dock').result.withdrawal,undefined);
 assert.equal(step(step(ready,'a','wait','wait-28').state,'a','move','path').result.withdrawal,undefined);
 assert.equal(step(step(ready,'a','wait','wait-27').state,'a','move','path').result.withdrawal.provider,'d');
 const resumed=step(ready,'a','attempt','lunge');
 assert.equal(resumed.state.actors.d.combatTeam,undefined);
 assert.equal(step(resumed.state,'a','move','path').result.withdrawal,undefined);
 assert.equal(step(n,'a','attempt','lunge').state.actors.a.combatTeam,undefined);
 const ended=step(ready,'a','interact','ask-d',{purpose:'leave-party',agreement:paid.result.combat.supportAgreement.slice(6),utterance:'Go your own way.'});
 assert.equal(step(ended.state,'a','move','path').result.withdrawal,undefined);
 for(const change of [d=>d.combatCoordinates.y=6,d=>d.living.health.injuries=[{id:'knee',site:'leg',description:'Pinned',blocks:['movement']}]]){
  const apart=structuredClone(ready);change(apart.actors.d);
  assert.equal(step(apart,'a','move','path').result.withdrawal,undefined);
 }
});

test('the call gives no knowledge, coercion or permanent entitlement to an escape',()=>{
 const base=crossing();delete base.targets.exit;
 assert.equal(brief(callExit(base).state,'d'),undefined);
 const seen=strike(base).state;
 for(const change of [
  s=>s.actors.d.combatCoordinates.y=6,
  s=>s.actors.d.living.health.injuries=[{id:'eyes',site:'eyes',description:'Blinded',blocks:['perception']}],
  s=>s.targets.path.secret=true,
  s=>s.actors.a.knowledge=s.actors.a.knowledge.filter(k=>k!=='path-knowledge')
 ]){
  const s=structuredClone(seen);change(s);
  assert.equal(inspectCombatComposition(s,'a','player',{withdrawalCall:{companion:'d',route:'path'}}).ready,false);
 }
 for(const change of [
  s=>s.actors.d.agency.personality.compassion=5,
  s=>s.actors.d.agency.combatTactics=false,
  s=>s.actors.d.knowledge=s.actors.d.knowledge.filter(k=>k!=='path-knowledge')
 ]){
  const s=structuredClone(seen);change(s);
  const called=callExit(s).state;
  assert.notEqual(brief(called,'d')?.preferred.mode,'withdrawal');
  assert.deepEqual(called.actors.d.knowledge,s.actors.d.knowledge);
 }
 const n=callExit(seen).state;
 const late=step(n,'a','wait','wait-31').state;
 assert.notEqual(brief(late,'d')?.preferred.mode,'withdrawal');
 assert.equal(step(n,'a','move','path').result.withdrawal,undefined);
});

test('a paid distress call can cover one injured companion without inventing an attack on the carrier',()=>{
 const group=crossing();
 delete group.targets.exit;
 const agreements=partyAgreements(group,'a');
 const pair=patient=>({patient,agreement:agreements.find(p=>p.companion===patient).id});
 for(const id of ['b','c']){
  group.actors[id].living.race='halfling';
  const t=group.targets['fall-'+id]=structuredClone(group.targets.magical);
  t.combat.opponent=id;t.combat.damage=1000;
 }
 const fell=(s,id)=>step(s,'foe','attempt','fall-'+id).state;
 const wound=fell(group,'b');
 assert.equal(wound.actors.b.living.health.hp,0);
 assert.equal(brief(wound,'d'),undefined);
 const called=callExit(wound);
 assert.equal(called.result.combat.extractionAgreement,pair('b').agreement);
 assert.ok(called.result.staminaDelta<0);
 const asked=called.state;
 const plan=brief(asked,'d');
 assert.equal(plan?.preferred.mode,'withdrawal');
 assert.equal(plan.preferred.ally,'a');assert.equal(plan.preferred.mission,'path');
 assert.ok(plan.evidence.includes('withdrawal-requested'));
 assert.ok(!plan.evidence.includes('witnessed-attack-on-ally'));
 assert.equal(asked.actors.d.agency.memory.at(-1).outcome,'party-withdrawal-call');
 const paid=reply(asked,'d');
 assert.ok(paid.result.staminaDelta<0);assert.equal(paid.result.elapsed,3);
 assert.equal(paid.result.combat.requested,true);
 const screened=decodeCurrent(JSON.stringify(paid.state),group.campaignId);
 assert.equal(step(screened,'a','move','path').result.withdrawal,undefined);
 const carry=(s,id)=>step(s,'a','move','path',{evacuate:pair(id)});
 const escaped=carry(screened,'b');
 assert.equal(escaped.result.withdrawal?.provider,'d');
 assert.equal(escaped.state.actors.b.location,'shelter');
 assert.equal(escaped.state.actors.d.location,'yard');
 assert.equal(escaped.state.actors.d.combatTeam,undefined);
 const another=fell(screened,'c');
 assert.equal(carry(another,'c').result.withdrawal,undefined);
 assert.equal(carry(another,'b').result.withdrawal.provider,'d');
 // A prior call cannot be repurposed, and a vague signal does not
 // choose whose stretcher to protect when two casualties are present.
 for(const s of [fell(callExit(group).state,'b'),callExit(fell(wound,'c')).state])
  assert.notEqual(brief(s,'d')?.preferred.mode,'withdrawal');
 for(const change of [
  s=>s.actors.b.agency.carePolicy='never',
  s=>s.actors.b.combatCoordinates.y=5,
  s=>s.actors.b.living.health.hp=2,
  s=>s.actors.d.agency.personality.compassion=5,
  s=>s.actors.d.knowledge=[]
 ]){
  const s=structuredClone(asked);change(s);
  assert.notEqual(brief(s,'d')?.preferred.mode,'withdrawal');
 }
});

test('a cautious partner can screen a sole known road under repeated attack without guessing between forks',()=>{
 const s=crossing();delete s.targets.exit;
 const seen=strike(strike(s).state).state;
 const help=reply(seen,'d');
 assert.equal(help.result.combat.mode,'withdrawal');
 assert.equal(help.result.combat.mission,'path');
 const fork=structuredClone(seen);
 fork.targets.west={location:'yard',progress:0,travel:{to:'quay',cost:1,seconds:30}};
 assert.equal(brief(fork,'d').preferred.mode,'cover');
 const west=reply(callExit(fork,'d','west').state,'d');
 assert.equal(west.result.combat.mission,'west');
});

test('a distant witness must pay for a real approach before choosing cover and can lose the opportunity',()=>{
 const start=crossing();start.actors.b.combatCoordinates.y=9;
 start.targets.rescue={location:'yard',progress:0,
  context:{actorId:'b',description:'Run down the stone bank.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'reposition',from:{x:0,y:9},to:{x:0,y:2},requires:['movement'],repeatable:true}};
 const seen=strike(start).state;
 const plan=brief(seen,'b');
 assert.equal(plan.preferred.kind,'reposition');assert.equal(plan.preferred.ally,'a');
 const move=reply(seen,'b');
 assert.ok(move.result.staminaDelta<0);assert.ok(move.result.elapsed>=3);
 assert.equal(move.result.npcAction.approach.ally,'a');assert.equal(move.state.actors.b.combatTeam,undefined);
 assert.equal(move.state.actors.b.combatCoordinates.y,2);
 const arrived=decodeCurrent(JSON.stringify(move.state),start.campaignId);
 assert.equal(strike(arrived).result.combat.coordination,undefined);
 assert.equal(reply(arrived,'b').result.combat.mode,'cover');
 const escaped=step(arrived,'a','move','path');
 assert.equal(brief(escaped.state,'b'),undefined);
 for(const change of [
  s=>s.targets.rescue.secret=true,
  s=>s.targets.rescue.context.seconds=32,
  s=>s.targets.rescue.combat.to.y=3,
  s=>s.actors.b.living.health.injuries=[{id:'shin',site:'leg',description:'Pinned',blocks:['movement']}]
 ]){
  const n=structuredClone(seen);change(n);assert.equal(brief(n,'b'),undefined);
 }
});

test('a wounded field companion weighs actual settlement healing before a new journey, without a free native refill',async()=>{
 const {ready,recruit,accepted,foe}=await import('./tidevault-fixture.mjs');
 const s=recruit(ready('martial')),a=s.actors.warden,h=a.living.health;
 const location=a.location,home='lythria-capital';
 h.hp=Math.ceil(h.maxHp*0.51);h.stamina-=100;
 s.martial.warden.vital-=15;
 h.injuries.push({id:'cut',site:'hand',description:'A cut across the palm',blocks:[]});
 s.targets.quiet={location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 s.targets.next={location,progress:0,travel:{to:home,cost:1,seconds:10800}};
 a.agency.goals=[{id:'cross',targetId:'next',intent:'move',motive:'duty',priority:70,repeat:false,done:false}];
 a.agency.routine.nextAt=s.time;
 validate(s);
 const proceed=n=>accepted(n,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
 const before=structuredClone(s);
 const rest=proceed(s);
 assert.equal(rest.result.npcAction.intent,'rest');
 assert.equal(rest.result.elapsed,1800);
 assert.ok(rest.result.health.hpDelta>0);assert.ok(rest.result.staminaDelta>0);
 assert.equal(rest.state.martial.warden.vital,s.martial.warden.vital);
 assert.deepEqual(rest.state.actors.warden.living.health.injuries,h.injuries);
 assert.equal(rest.state.actors[foe].living.health.hp,s.actors[foe].living.health.hp);
 assert.deepEqual(s,before);
 const blocked=structuredClone(s);
 blocked.actors.warden.living.health.injuries[0].blocks=['recovery'];
 assert.equal(proceed(blocked).result.npcAction.targetId,'next');
 const remote=structuredClone(s);remote.targets.quiet.location=home;
 assert.equal(proceed(remote).result.npcAction.targetId,'next');
});

test('a returning attacker needs fresh contact while the other assailant remains a threat',()=>{
 const start=crossing();
 start.actors.archer=structuredClone(start.actors.foe);
 start.actors.archer.combatCoordinates.y=-1;
 start.targets.shot=structuredClone(start.targets.magical);start.targets.shot.context.actorId='archer';
 start.targets.stairs={location:'yard',progress:0,travel:{to:'loft',cost:1,seconds:3}};
 start.targets.down={location:'loft',progress:0,travel:{to:'yard',cost:1,seconds:3}};
 let s=strike(strike(start).state).state;
 s=step(s,'archer','attempt','shot').state;
 assert.equal(brief(s,'d').preferred.mode,'withdrawal');
 s=step(s,'foe','move','stairs').state;
 assert.equal(brief(s,'d').preferred.against,'magical');
 const witness=s.actors.d.agency.memory.at(-1);
 assert.equal(witness.outcome,'combat-departure');assert.notEqual(witness.targetId,'stairs');
 s=step(s,'foe','move','down').state;
 const choice=brief(s,'d');
 assert.equal(choice.preferred.against,'magical');
 assert.ok(!choice.alternatives.some(v=>v.against==='kinetic'||v.mode==='withdrawal'));
 assert.equal(reply(s,'d').result.combat.against,'magical');
});

test('each of the eight disciplines can break contact at Tidevault and return at the real price of both roads',async ctx=>{
 const {ready,recruit,accepted,builds,foe}=await import('./tidevault-fixture.mjs');
 const {combatAwareness}=await import('./npc-combat.mjs');
 const keys=Object.keys(builds);
 assert.equal(keys.length,8);
 for(const key of keys){
  const s=ready(key),location=s.actors.a.location;
  s.targets.spray={location,progress:0,
   context:{actorId:foe,description:'Rake the stone causeway.',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent:'a',damageKind:'kinetic',damage:20,repeatable:true}};
  const start=recruit(s),route='road-tidevault-return';
  const {state:seen}=accepted(start,{actorId:foe,intent:'attempt',targetId:'spray'},'gm');
  const quote=inspectCombatComposition(seen,'a','player',{withdrawalCall:{companion:'warden',route}});
  assert.equal(quote.ready,true,key);
  const call=accepted(seen,{actorId:'a',intent:'attempt',targetId:quote.targetId,inputs:quote.inputs},'player');
  const screen=accepted(call.state,{actorId:'warden',intent:'npc-turn',targetId:'warden'},'world');
  assert.equal(screen.result.combat.mode,'withdrawal',key);
  assert.ok(call.result.staminaDelta<0&&screen.result.staminaDelta<0,key);
  const leave=accepted(screen.state,{actorId:'a',intent:'move',targetId:route},'player');
  assert.equal(leave.result.withdrawal.provider,'warden');
  assert.equal(leave.result.elapsed,10800);assert.equal(leave.state.actors.warden.location,location);
  // A successful exit never teaches the warning required to return.
  const warning=s.targets['road-tidevault'].travel.knowledge;
  assert.deepEqual(leave.state.actors.a.knowledge,seen.actors.a.knowledge);
  const informed=leave.state.actors.a.knowledge.includes(warning)?leave.state:
   accepted(leave.state,{intent:'gm-reveal',inputs:{actorId:'a',facts:[warning]}},'gm').state;
  const {state:back}=accepted(informed,{actorId:'a',intent:'move',targetId:'road-tidevault'},'player');
  assert.equal(back.time-seen.time,21606,key);
  assert.equal(back.actors.a.location,location);
  assert.equal(back.actors.a.living.health.hp,seen.actors.a.living.health.hp);
  assert.equal(back.actors.a.living.health.stamina,call.state.actors.a.living.health.stamina);
  assert.equal(back.actors.warden.combatTeam,undefined);
  assert.equal(combatAwareness(back,foe).threats.has('a'),false);
  validate(back);
 }
 ctx.diagnostic(keys.join(', '));
});
