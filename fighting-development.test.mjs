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
 const quiet=act(response.state,'a',{intent:'wait',targetId:'wait-120'}).state;
 const follow=resolveCurrent(quiet,{requestId:'choice',actorId:'b',intent:'npc-turn',targetId:'b',
  expectedRevision:quiet.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion},'world');
 assert.equal(follow.result.reason,'no-feasible-goal');
 assert.equal(follow.state,quiet);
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

test('a skilled pupil can tackle a harder variant without moving the original mark',()=>{
 const s=yard();s.actors.b.attribute=34;
 s.checkProfiles={b:{specialties:['unarmed']}};
 const before=structuredClone(s);
 const options=preview(s,'b').filter(v=>v.skill==='unarmed');
 assert.deepEqual(s,before);
 assert.deepEqual(options.map(x=>[x.dc,x.seconds,x.effort]),[[12,120,'moderate'],[22,300,'heavy']]);
 const [base,challenge]=options;
 assert.notEqual(base.description,challenge.description);
 const routine=act(s,'b',base);
 assert.equal(routine.result.roll,null);
 assert.equal(routine.state.rng,s.rng);
 assert.equal(closeTraining(routine.state,'b','unarmed').practice,0);
 const choice=turn(s);
 assert.equal(choice.result.npcAction.targetId,challenge.targetId);
 assert.equal(choice.result.dc,22);
 assert.equal(choice.result.check.modifier,14);
 assert.ok(Number.isInteger(choice.result.roll));
 assert.equal(choice.result.elapsed,300);
 assert.equal(choice.state.actors.b.living.health.stamina,100-challenge.stamina);
 assert.equal(closeTraining(choice.state,'b','unarmed').practice,choice.result.success?2:1);
});

test('a gifted pupil blocked on Master Balance can still earn practice without farming certain results',()=>{
 const s=teach(yard()),b=s.actors.b;
 s.world.facts[school].method.moves[0].foundations={mandatory:{skills:{balance:'Master'}}};
 b.attribute=48;
 s.checkProfiles={b:{specialties:['balance']}};
 const [routine,challenge]=preview(s,'b').filter(v=>v.skill==='balance');
 assert.equal(routine.dc,12);
 assert.equal(act(s,'b',routine).result.roll,null);
 assert.equal(challenge.dc,30);
 assert.notEqual(routine.description,challenge.description);
 const choice=turn(s),r=choice.result;
 assert.equal(r.npcAction.targetId,challenge.targetId);
 assert.equal(r.check.modifier,21);
 assert.ok(Number.isInteger(r.roll));
 assert.equal(r.check.learning.gained,r.success?2:1);
 assert.equal(r.elapsed,challenge.seconds);
 assert.equal(choice.state.actors.b.living.health.stamina,100-challenge.stamina);
 assert.equal(fightingStyleView(choice.state,'b').fightingStyles[0].moves[0].foundation.ready,false);
 // At +37 even the last solo drill is certain. Keep the voluntary
 // option, but do not spend an NPC turn chasing its nonexistent award.
 b.attribute=80;
 const hardest=preview(s,'b').filter(v=>v.skill==='balance').at(-1);
 assert.equal(hardest.dc,38);
 assert.equal(act(s,'b',hardest).result.roll,null);
 const blocked=resolveCurrent(s,{requestId:'too-easy',actorId:'b',intent:'npc-turn',targetId:'b',
  expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion},'world');
 assert.equal(blocked.result.reason,'no-feasible-goal');
 assert.equal(blocked.state,s);
});

test('a proven entrance can lead to new work but cannot feed an automatic cycle',()=>{
 const s=teach(yard());
 s.actors.b.attribute=40;
 const rules=s.world.facts[school].method;
 rules.limit=10;
 rules.moves[1].win=['step'];
 const first=turn(s);
 assert.equal(first.result.roll,null);
 const next=turn(first.state);
 assert.equal(next.result.check.method.move,'turn');
 assert.deepEqual(next.result.check.method.next,['step']);
 const later=act(next.state,'a',{intent:'wait',targetId:'wait-120'}).state;
 assert.ok(preview(later,'b').some(x=>x.method?.after===next.result.check.targetId));
 const out=resolveCurrent(later,{requestId:'repeat',actorId:'b',intent:'npc-turn',targetId:'b',
  expectedRevision:later.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion},'world');
 assert.equal(out.result.reason,'no-feasible-goal');
 assert.equal(out.state,later);
 const [entry,turning,remedy]=fightingStyleView(later,'b').fightingStyles[0].moves;
 assert.ok(entry.proven&&turning.proven);
 assert.equal(remedy.proven,false);
 assert.equal(entry.practice,0);
});

test('two failed attempts can lead a pupil back to the fundamentals without proving a form',()=>{
 const s=teach(yard()),m=s.world.facts[school].method;
 m.moves=m.moves.slice(0,1);m.moves[0].win=[];m.moves[0].loss=[];m.limit=1;
 s.rng=1;
 const onward=n=>act(n,'a',{intent:'wait',targetId:'wait-120'}).state;
 const first=turn(s),second=turn(onward(first.state));
 for(const lesson of [first,second]){
  assert.equal(lesson.result.success,false);
  assert.equal(lesson.result.check.method.move,'step');
 }
 const third=turn(onward(second.state));
 assert.equal(third.result.check.method,undefined);
 assert.equal(third.result.check.skill,'unarmed');
 const [move]=fightingStyleView(third.state,'b').fightingStyles[0].moves;
 assert.equal(move.proven,false);
 assert.equal(move.practice,1);
 assert.equal(turn(onward(third.state)).result.check.method.move,'step');
});

test('a voluntary lesson competes with actual duties, prior exertion and injuries',()=>{
 const s=teach(yard());
 const b=s.actors.b;
 b.agency.goals.push({id:'shift',targetId:'stone',intent:'practice',motive:'duty',priority:55,done:false,repeat:false});
 assert.equal(turn(s).result.check.method.move,'step');
 for(const change of [
  a=>{a.living.health.stamina=51;},
  a=>{a.practiceLoad={at:0,load:50000};},
  a=>{a.living.health.hp=84;a.living.health.injuries.push({id:'bruise',site:'arm',description:'Bruise'});},
  a=>{a.agency.goals[0].priority=100;},
 ]){
  const copy=structuredClone(s);
  change(copy.actors.b);
  assert.ok(preview(copy,'b').some(x=>x.method));
  const out=turn(copy);
  assert.equal(out.result.npcAction.targetId,'stone');
  assert.equal(out.result.check,undefined);
  assert.equal(fightingStyleView(out.state,'b').fightingStyles[0].moves[0].practice,0);
 }
});

test('a blocked grip cannot be bypassed by a harder drill or a familiar school',()=>{
 const s=teach(yard());
 s.actors.b.attribute=34;
 s.actors.b.living.health.injuries.push({id:'hand',site:'hand',description:'Sprain',blocks:['grip']});
 assert.deepEqual([...new Set(preview(s,'b').map(x=>x.skill))],['footwork']);
 const out=resolveCurrent(s,{requestId:'blocked',actorId:'b',intent:'npc-turn',targetId:'b',
  expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion},'world');
 assert.equal(out.result.reason,'no-feasible-goal');
 assert.equal(out.state,s);
});

test('advancing a slow skill leaves a reachable exercise alongside the new challenge',()=>{
 let s=yard();
 s.checkProfiles={a:{attributes:{dexterity:4}}};
 const unarmed=s=>preview(s).filter(x=>x.skill==='unarmed');
 const base=unarmed(s)[0];
 for(let i=0;i<32&&closeTraining(s,'a','unarmed').practice<10;i++){
  const x=unarmed(s)[0];
  assert.equal(x.dc,12);
  s=act(s,'a',x).state;
 }
 const [advanced,alternative]=unarmed(s);
 assert.equal(advanced.dc,15);
 assert.equal(advanced.seconds,180);
 assert.equal(alternative.dc,12);
 assert.equal(alternative.description,base.description);
 assert.equal(alternative.seconds,base.seconds);
 const [newChallenge,knownChallenge]=[advanced,alternative].map(x=>act(s,'a',x).result);
 assert.equal(newChallenge.check.modifier,-1);
 assert.equal(newChallenge.check.modifier,knownChallenge.check.modifier);
 assert.equal(newChallenge.dc-knownChallenge.dc,3);
});

test('the next style rank waits for real contact even when more solo work is possible',()=>{
 let s=teach(yard());
 const m=s.world.facts[school].method;
 m.moves=m.moves.slice(0,1);m.moves[0].win=[];m.moves[0].loss=[];m.limit=1;
 const status=()=>fightingStyleView(s,'b').fightingStyles[0].moves[0];
 for(let i=0;i<24&&status().practice<10;i++){
  const out=turn(s);
  s=act(out.state,'a',{intent:'wait',targetId:'wait-120'}).state;
 }
 const ready=status();
 assert.ok(ready.practice>=10);
 assert.equal(ready.proven,true);
 assert.equal(ready.rank,0);
 assert.equal(ready.contacts,0);
 assert.ok(preview(s,'b').some(x=>x.method?.move==='step'));
 const next=turn(s);
 assert.equal(next.result.check.skill,'unarmed');
 assert.equal(next.result.check.method,undefined);
 s=next.state;
 assert.deepEqual(status(),ready);
});
