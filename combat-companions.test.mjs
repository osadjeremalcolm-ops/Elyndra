import assert from 'node:assert/strict';
import {test} from 'node:test';
import {currentFixture,inspectNpcCombatPreparation,resolveCurrent,validate,view} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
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
