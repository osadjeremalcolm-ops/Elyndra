import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {controlProfile} from './combat.mjs';
import {inspectSceneState,lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';

function request(s,intent,targetId,inputs){
 return {requestId:'watch-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,actorId:'a',rulesVersion:s.rulesVersion,intent,targetId,...(inputs?{inputs}:{})};
}
function scene(){
 const s=currentFixture('bridge');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Keeper');
 for(const [id,name] of [['b','Guide'],['c','Undisclosed captain']]){
  s.actors[id]={controller:'world',location:'yard',attribute:15,proficiency:2,mana:80,knowledge:[],living:ordinaryHuman(name),agency:{
   personality:{ambition:80,diligence:80,caution:40,compassion:70,sociability:70},
   relationships:{a:{trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}
  }};
 }
 for(const [id,x] of [['a',0],['b',1],['c',2]]){
  s.actors[id].combatCoordinates={location:'yard',x,y:0};
  Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 }
 s.world.entities.guide={kind:'person',name:'Guide',summary:'A local guide',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.facts['fact-guide']={entityId:'guide',text:'The guide introduces herself.',kind:'fact',discovery:'narrative',revision:0};
 s.actors.a.knowledge.push('fact-guide');
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:5}};
 const invite=request(s,'interact','greet',{purpose:'invite-party',utterance:'Will you guide us over the river?'});
 const joined=lockedGameplayOperation(s,invite,'player',{worldTurns:0});
 assert.equal(joined.result.social.outcome,'accepted');return joined.state;
}
function control(s,actorId,mode,opponent){
 const {requires,cost,seconds}=controlProfile(mode),id='private-'+actorId+'-'+mode;
 s.targets[id]={location:'yard',progress:0,context:{actorId,description:'Private instruction',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'control',mode,opponent,requires,repeatable:true}};
 return id;
}
function due(s,id,targetId,intent='attempt'){
 const n=s.actors[id].agency;
 n.goals=[{id:targetId,targetId,intent,motive:'survival',priority:100,repeat:false,done:false}];n.routine.nextAt=s.time;
}
function watch(s,expected){
 const q=request(s,'wait','wait-1');
 const out=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 const report=out.state.history[q.requestId].result.gameplayParty;
 if(expected){
  assert.deepEqual(report,[{name:'Guide',revision:out.state.revision,status:'aftermath',outcome:expected}]);
  const panel=out.result.action.windows.find(x=>x.kind==='party-change');
  assert.equal(panel.tone,'neutral');assert.equal(panel.rows.length,1);assert.ok(panel.rows[0].value);
 }else assert.equal(report,undefined);
 assert.doesNotMatch(JSON.stringify(out.result),/private-|Undisclosed captain|Private instruction/);
 assert.deepEqual(lockedGameplayOperation(out.state,q,'player',{worldTurns:2}),out);
 validate(out.state);return out.state;
}
const blind=who=>who.living.health.injuries.push({id:'sight',site:'head',description:'Sight obscured',blocks:['perception']});

test('a party witness distinguishes a yielded companion, acceptance, release and treatment without learning the other identity',()=>{
 const start=scene();due(start,'b',control(start,'b','surrender','c'));
 const blocked=structuredClone(start);blind(blocked.actors.a);assert.ok(watch(blocked).actors.b.combatSurrender);
 const offered=watch(start,'offered-surrender');
 const spared=structuredClone(offered);due(spared,'c',control(spared,'c','spare','b'));
 assert.ok(!watch(spared,'spared').actors.b.combatHold);
 due(offered,'c',control(offered,'c','capture','b'));
 const held=watch(offered,'yielded-custody');assert.equal(held.actors.b.combatHold.phase,'captured');
 held.actors.b.agency.routine.nextAt=held.time+20;Object.assign(held.actors.c.agency.personality,{compassion:100,ambition:0});
 due(held,'c',control(held,'c','release','b'));
 const freed=watch(held,'released');assert.ok(!freed.actors.b.combatHold);
 freed.actors.b.living.health.hp=74;
 freed.targets.bandage={location:'yard',progress:0,healthCare:{kind:'treat',hp:10,cost:1,seconds:5,uses:1}};
 due(freed,'b','bandage','treat');
 assert.equal(watch(freed,'treated').actors.b.living.health.hp,84);
});

test('NPC witnesses keep their own local party evidence, and aftermath offers authorised ways to answer or release',()=>{
 const s=scene(),id=control(s,'c','surrender','a');due(s,'c',id);
 const response=st=>lockedGameplayOperation(st,request(st,'wait','wait-1'),'player',{worldTurns:1}).state;
 const memory=st=>st.actors.b.agency.memory.filter(e=>e.outcome.startsWith('party-'));
 for(const kind of ['remote','blind']){
  const hidden=structuredClone(s);
  if(kind==='remote'){hidden.actors.b.location='bank';delete hidden.actors.b.combatCoordinates;}
  else blind(hidden.actors.b);
  const n=response(hidden);assert.ok(n.actors.c.combatSurrender);assert.deepEqual(memory(n),[]);
 }
 const offered=response(s);assert.deepEqual(memory(offered).map(e=>[e.actorId,e.outcome]),[['a','party-received-offer']]);
 const view=st=>inspectSceneState(st,'player','a',{scene:'aftermath'});
 function answer(st,mode){
  const v=view(st).options.find(x=>x.mode===mode);assert.ok(v,mode);
  const req=request(st,v.intent,v.targetId,v.inputs),out=lockedGameplayOperation(st,req,'player',{worldTurns:0});
  assert.equal(out.result.status,'committed');assert.deepEqual(lockedGameplayOperation(out.state,req,'player',{worldTurns:0}),out);
  validate(out.state);return out.state;
 }
 const spared=answer(offered,'spare');assert.equal(memory(spared).at(-1).outcome,'party-accepted-yield');
 const held=answer(offered,'capture');assert.equal(memory(held).at(-1).outcome,'party-accepted-custody');
 assert.ok(view(held).status.windows.find(x=>x.kind==='combat-condition').rows.some(r=>r.label==='Custody'));
 const free=answer(held,'release');assert.equal(memory(free).at(-1).outcome,'party-freed-captive');
 assert.ok(!view(free).options.some(x=>['capture','release','spare'].includes(x.mode)));
 assert.deepEqual(free.actors.b.knowledge,s.actors.b.knowledge);
});

test('a player who yields regains the decision immediately after the other person grants quarter',()=>{
 const s=scene(),offer=control(s,'a','surrender','c');
 due(s,'c',control(s,'c','spare','a'));
 due(s,'b',control(s,'b','surrender','a'));s.actors.b.agency.routine.nextAt=s.time+2;
 const q=request(s,'attempt',offer),out=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(out.result.status,'committed');assert.equal(out.state.revision,s.revision+2);
 assert.deepEqual(out.state.history[q.requestId].result.gameplayControl,[{revision:out.state.revision,mode:'spare',established:true,acceptedSurrender:true}]);
 assert.ok(!out.state.actors.a.combatHold&&!out.state.actors.a.combatSurrender);
 const notice=out.result.action.windows.find(x=>x.kind==='incoming-control');
 assert.ok(notice.rows.some(x=>x.value==='Surrender accepted without custody'));assert.equal(notice.tone,'neutral');
 assert.equal(out.state.actors.b.agency.goals[0].done,false);
});
