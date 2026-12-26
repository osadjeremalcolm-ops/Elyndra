import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectFightingDevelopment,inspectCombatComposition,resolveCurrent,resolveScheduledNpcTurn,view,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {fightingStyleView} from './fighting-styles.mjs';
import {closeTraining} from './close-combat.mjs';

const school='fact-crosswind';
function yard(){
 const s=currentFixture('fighting-development');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Ferry worker');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 const agency={personality:{ambition:70,diligence:75,caution:60,sociability:60,compassion:50},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',agency};
 validate(s);
 return s;
}
function teach(s,actor='b',skill='unarmed',form='attack'){
 s.world.entities.court={kind:'manual',name:'Breakwater',summary:'Harbour school',links:[],revision:0};
 const opening={id:'step',name:'Crosswind',form,skill,seconds:120,role:'pupil',intensity:1,win:['turn'],loss:['catch']};
 const next={...opening,form:'evasion',skill:'footwork',intensity:2,win:[],loss:[]};
 s.world.facts[school]={kind:'fact',entityId:'court',discovery:'narrative',text:'Step across the boards',revision:0,
  method:{kind:'fighting',author:'a',name:'Breakwater',starts:['step'],limit:2,moves:[opening,
   {...next,id:'turn',name:'Turn at the stern'},{...next,id:'catch',name:'Catch the rope'}]}};
 s.actors[actor].knowledge.push(school);
 validate(s);return s;
}
const principal=id=>id==='a'?'player':'gm';
const preview=(s,id='a')=>inspectFightingDevelopment(s,id,principal(id)).options;
function act(s,actorId,choice,who=principal(actorId)){
 const {intent,targetId,inputs}=choice;
 const q={requestId:'practice-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  actorId,intent,targetId,...(inputs?{inputs}:{})};
 const before=structuredClone(s),out=resolveCurrent(s,q,who);
 assert.deepEqual(s,before);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 const again=JSON.parse(JSON.stringify(out.state));validate(again);
 const replay=resolveCurrent(again,q,who);
 assert.deepEqual(replay.result,out.result);assert.equal(replay.state,again);
 return out;
}
const turn=s=>act(s,'b',{intent:'npc-turn',targetId:'b'},'world');

test('practice quotes have a personal clock, cost, ownership and a single check',()=>{
 const s=yard(),before=structuredClone(s);
 assert.throws(()=>inspectFightingDevelopment(s,'a','gm'),/unauthorized/);
 assert.throws(()=>inspectFightingDevelopment(s,'b','player'),/unauthorized/);
 const plans=preview(s);
 assert.deepEqual(plans.map(x=>x.skill),['unarmed','footwork','wrestling']);
 assert.deepEqual(s,before);
 const x=plans[0],n=act(s,'a',x);
 assert.equal(n.result.check.skill,x.skill);
 assert.equal(n.state.time,x.seconds);
 assert.equal(x.stamina,2);
 assert.equal(n.state.actors.a.living.health.stamina,98);
 assert.equal(n.result.combat,undefined);
 assert.equal(closeTraining(n.state,'a',x.skill).practice,n.result.success?2:1);
 assert.notEqual(preview(n.state)[0].targetId,x.targetId);
 for(const [state,id] of [[n.state,'a'],[s,'b']]){
  const q={requestId:'reuse',actorId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
   expectedRevision:state.revision,intent:'attempt',targetId:x.targetId};
  const out=resolveCurrent(state,q,principal(id));
  assert.equal(out.result.status,'rejected');assert.equal(out.state,state);
 }
 assert.equal(act(s,'b',preview(s,'b')[1]).result.check.skill,'footwork');
});
test('a civilian with no practice signal is free to do nothing',()=>{
 const s=yard();
 const out=resolveCurrent(s,{requestId:'turn',campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  expectedRevision:0,actorId:'b',intent:'npc-turn',targetId:'b'},'world');
 assert.equal(out.result.reason,'no-feasible-goal');assert.equal(out.state,s);
});
test('a known curriculum branches on actual personal success or failure and consumes a prior step once',()=>{
 for(const success of [true,false]){
  const s=teach(yard());
  s.actors.b.attribute=success?38:10;
  if(!success)s.rng=1;
  assert.equal(preview(s,'a').some(x=>x.method),false);
  const first=turn(s),c=first.result.check;
  assert.equal(first.result.success,success);assert.equal(c.method.move,'step');
  const possible=preview(first.state,'b').filter(x=>x.method?.after);
  assert.equal(possible.length,1);assert.equal(possible[0].method.move,success?'turn':'catch');
  const second=turn(first.state);
  assert.equal(second.result.check.method.after,c.targetId);
  assert.equal(second.result.check.method.move,possible[0].method.move);
  assert.equal(preview(second.state,'b').some(x=>x.method?.after===c.targetId),false);
  const [m]=fightingStyleView(second.state,'b').fightingStyles[0].moves;
  assert.equal(m.proven,success);
  assert.equal(m.contacts,0);assert.equal(m.rank,0);
  if(!success)assert.equal(m.practice,1);
 }
});

test('solo practice cannot fill an opposed role, grant another path, or invent a weapon',()=>{
 const s=teach(yard(),'a','polearms'),x=s.world.facts[school].method.moves[0];
 const has=()=>preview(s).some(p=>p.method);
 assert.equal(has(),false);
 s.goods={items:{spear:{kind:'weapon',name:'Practice spear',functionalProperties:{'weapon-kinetic':3,'durability-max':10,'durability-wear':1}}},
  stocks:{a:{spear:1}},recipes:{},equipment:{a:{weapon:'spear'}}};
 assert.equal(has(),true);
 const choice=preview(s).find(p=>p.method);
 assert.equal(choice.item,'spear');
 x.system='runic';assert.equal(has(),false);
 delete x.system;
 Object.assign(x,{opposition:'wrestling',tie:[]});assert.equal(has(),false);
 delete x.opposition;delete x.tie;
 delete s.goods.equipment.a;
 const reply=resolveCurrent(s,{requestId:'lost',actorId:'a',intent:'attempt',targetId:choice.targetId,
  campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion},'player');
 assert.equal(reply.result.status,'rejected');assert.equal(reply.state,s);
});

test('a learned evasion can protect an ordinary pupil after a real attack without starting a feud',()=>{
 const s=teach(yard(),'b','footwork','evasion');
 s.actors.b.attribute=36;
 s.targets.match={location:'yard',progress:0,context:{actorId:'a',description:'Challenge',uses:1,seconds:2,dc:1,cost:0,
  requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'kinetic',tempo:'quick'}};
 const n=turn(s).state;
 const blow=inspectCombatComposition(n,'a','player',{unarmed:{opponent:'b',tempo:'quick'}});
 assert.ok(blow.ready);
 const after=act(n,'a',blow).state;
 assert.equal(preview(after,'b').length,0);
 const answer=turn(after);
 assert.equal(answer.result.combat.kind,'guard');
 assert.equal(answer.result.combat.style.move,'step');
 assert.equal(answer.result.combat.mode,'evade');
 assert.equal(answer.state.actors.b.agency.combatTactics,undefined);
 assert.equal(answer.state.actors.a.living.health.hp,n.actors.a.living.health.hp);
});
test('a private exercise can run alongside an unrelated scene only for a complete, stable interval',()=>{
 const s=teach(yard()),a=s.actors.b;
 a.location='ferry';a.agency.routine={interval:300,nextAt:0};
 const run=(time,change=()=>{})=>{
  const now=structuredClone(s);now.time=time;change(now);
  return resolveScheduledNpcTurn(now,'world',{parallelBefore:s,parallelFocus:'a',completeBy:time,occupied:new Map()});
 };
 assert.equal(run(119),null);
 assert.equal(run(120,n=>n.actors.b.living.health.stamina--),null);
 const out=run(120);
 assert.ok(out);
 assert.equal(out.result.check.method.move,'step');
 assert.equal(out.result.concurrent.startedAt,0);
 assert.equal(out.state.time,120);
 assert.equal(out.state.actors.b.living.health.stamina,98);
 validate(out.state);
});

test('training scenes offer usable challenges while ordinary dialogue keeps its existing options',async()=>{
 const {inspectSceneState,lockedGameplayOperation}=await import('./gameplay.mjs');
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const s=yard(),training=inspectSceneState(s,'player','a',{scene:'training'});
 const f=training.options.find(x=>x.kind==='fighting-practice'&&x.skill==='footwork');
 assert.ok(f.name);assert.equal(f.dc,undefined);
 assert.equal(inspectSceneState(s,'player','a',{scene:'dialogue'}).options?.some(x=>x.kind==='fighting-practice'),false);
 assert.deepEqual(inspectNpcCombatPreparation(s,'b','gm').fightingPractice,preview(s,'b'));
 const q={requestId:'work-on-turns',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  actorId:'a',intent:f.intent,targetId:f.targetId};
 const repeat=lockedGameplayOperation(s,q,'player',{worldTurns:0,repeat:2});
 assert.equal(repeat.result.reason,'activity-not-routine');
 assert.equal(repeat.state,s);
 const out=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(out.state.history[q.requestId].result.check.skill,'footwork');
 validate(out.state);
});

test('five different academy accounts inspire exercises only after acquisition',async()=>{
 const {countryLife,academyLife}=await import('./cultural-life.mjs');
 for(const [id,skill] of Object.entries({valedorn:'unarmed',asteria:'footwork',dravaryn:'footwork',lythria:'wrestling',elaris:'unarmed'})){
  const s=yard(),f='fact-culture-'+id+'-art';
  const b={actors:{b:s.actors.b},targets:{},facts:{}};
  countryLife(b,id,'b','b');
  s.world.entities[id]={name:id,kind:'kingdom',summary:'A neighbouring country',links:[],revision:0};
  s.world.facts[f]={...b.facts[f],revision:0};
  b.actors.b.knowledge=[];b.actors.b.agency.shareable=[];
  assert.equal(preview(s).some(x=>x.tradition),false);
  academyLife(b,id,'b',[]);
  b.actors.b.knowledge=[f];b.actors.b.agency.shareable=[f];
  const teacher=preview(s,'b').find(x=>x.tradition===f);
  assert.equal(teacher.skill,skill);
  s.targets.ask=b.targets['ask-'+id+'-expression'];
  const n=act(s,'a',{intent:'interact',targetId:'ask'}).state;
  const exercise=preview(n).find(x=>x.tradition===f);
  assert.equal(exercise.skill,skill);assert.equal(exercise.method,undefined);
  assert.deepEqual(fightingStyleView(n,'a'),{});
  const o=act(n,'a',exercise);
  assert.equal(o.result.check.skill,skill);
  assert.deepEqual(o.state.targets[exercise.targetId].context.requiresKnowledge,[f]);
  assert.deepEqual(fightingStyleView(o.state,'a'),{});
 }
});

test('a civilian can learn from being hit after the threat passes, without gaining a fighting method',()=>{
 const s=yard();
 s.actors.a.attribute=36;
 s.targets.bout={location:'yard',progress:0,context:{actorId:'a',description:'Challenge',uses:1,seconds:2,dc:1,cost:0,
  requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',tempo:'quick'}};
 const strike=inspectCombatComposition(s,'a','player',{unarmed:{opponent:'b',tempo:'quick'}});
 const hit=act(s,'a',strike);assert.ok(hit.result.combat.hit);
 assert.equal(preview(hit.state,'b').length,0);
 const breath=view(hit.state,'a','player').combatOptions.find(x=>x.kind==='recover');
 const recovered=act(hit.state,'a',{intent:'attempt',targetId:breath.targetId}).state;
 const later=act(recovered,'a',{intent:'wait',targetId:'wait-120'}).state;
 const response=turn(later);
 assert.equal(response.result.check.skill,'footwork');
 assert.equal(response.result.check.method,undefined);
 assert.ok(closeTraining(response.state,'b','footwork').practice>0);
 assert.deepEqual(fightingStyleView(response.state,'b'),{});
});

test('a certain demonstration establishes a movement once without repeated free training',()=>{
 const s=teach(yard()),a=s.actors.b;
 const m=s.world.facts[school].method;
 m.moves=m.moves.slice(0,1);m.moves[0].win=[];m.moves[0].loss=[];m.limit=1;
 a.attribute=40;
 const first=turn(s);
 assert.equal(first.result.roll,null);
 const later=act(first.state,'a',{intent:'wait',targetId:'wait-120'}).state;
 const next=resolveCurrent(later,{requestId:'again',actorId:'b',intent:'npc-turn',targetId:'b',
  expectedRevision:later.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion},'world');
 assert.equal(next.result.reason,'no-feasible-goal');
 const move=fightingStyleView(later,'b').fightingStyles[0].moves[0];
 assert.ok(move.proven);assert.equal(move.practice,0);
});
