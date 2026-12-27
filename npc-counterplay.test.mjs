import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectNpcCombatPreparation} from './engine.mjs';
import {combatAwareness,responseOpponents,setbacks,tacticalAdjustment,personalStyleAdjustment,practisedPreference,repeatedMiss} from './npc-combat.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
function setup(){
 const s=currentFixture('quarry');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Dagger');s.actors.a.attribute=84;
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:26,living:ordinaryHuman('Wren'),
  agency:{combatTactics:true,personality:{ambition:53,diligence:81,caution:58,sociability:32,compassion:52},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 for(const x of Object.values(s.actors))Object.assign(x.living.health,{stamina:100,maxStamina:100});
 for(const [id,damage] of [['first',20],['second',22]]){
  s.targets[id]={location:'yard',progress:0,context:{actorId:'a',description:'An ambush at the quay',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent:'b',damageKind:'kinetic',damage,...(id==='first'?{}:{tempo:'committed'})}};
 }
 validate(s);return s;
}
function q(s,actorId,targetId,intent='attempt'){return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'quay-'+s.revision,actorId,targetId,intent};}
function act(s,id){
 const defending=id==='b',request=q(s,defending?'b':'a',id,defending?'npc-turn':'attempt'),principal=defending?'world':'player';
 const {state,result}=resolveCurrent(s,request,principal);
 assert.equal(result.status,'committed',result.reason??result.detail);
 validate(state);
 const replay=resolveCurrent(state,request,principal);
 assert.deepEqual(replay.result,result);assert.equal(replay.state,state);
 return {state,result};
}
const replies=s=>responseOpponents(s,'b',combatAwareness(s,'b'));
test('a cautious defender can take a paid opening after repeated wounds without starting a new assault',()=>{
 const first=act(setup(),'first').state;
 assert.deepEqual(replies(first),[]);
 const brace=act(first,'b');
 assert.equal(brace.result.combat.guard??brace.result.combat.mode,'brace');
 const {state:s,result}=act(brace.state,'second');
 assert.equal(result.combat.guard,'brace');assert.ok(result.combat.damage>0);
 assert.deepEqual(replies(s),['a']);
 const before=JSON.stringify(s),brief=inspectNpcCombatPreparation(s,'b','gm').tactics;
 assert.equal(brief.preferred.kind,'strike');assert.equal(brief.preferred.opponent,'a');
 assert.ok(brief.alternatives.some(x=>x.kind==='guard'));
 assert.equal(before,JSON.stringify(s));
 const reply=act(s,'b');
 assert.equal(reply.result.combat.kind,'strike');
 assert.equal(reply.result.combat.opponent,'a');
 assert.ok(reply.result.staminaDelta<0);
 assert.equal(reply.state.time-s.time,brief.preferred.seconds);
 assert.ok(s.actors.a.combatRecovery.until>=reply.state.time);
 assert.deepEqual(replies(reply.state),[]);
});
test('injury pressure belongs to one opponent and ends on restraint, an offer to yield or departure',()=>{
 const s=act(act(setup(),'first').state,'second').state;
 assert.deepEqual(replies(s),['a']);
 const demonstration=structuredClone(s);demonstration.targets.second.combat.forceCap=1;
 assert.deepEqual(replies(demonstration),[]);
 const fleeing=structuredClone(s);fleeing.actors.a.location='road';
 assert.deepEqual(replies(fleeing),[]);
 const waiting=structuredClone(s);waiting.time+=91;
 assert.deepEqual(replies(waiting),[]);
 const yielding=structuredClone(s);yielding.actors.a.combatSurrender={recipient:'b',until:s.time+4};
 assert.deepEqual(replies(yielding),[]);
 const other=structuredClone(s);other.actors.c=structuredClone(s.actors.a);
 other.targets.second.context.actorId='c';other.actors.b.agency.memory.at(-1).actorId='c';
 assert.equal(combatAwareness(other,'b').threats.size,2);
 assert.deepEqual(replies(other),[]);
 s.actors.a.mana=0;s.actors.a.attribute=1;
 assert.deepEqual(replies(s),['a']);
 s.actors.b.agency.combatTactics=false;
 assert.deepEqual(replies(s),[]);
});
test('a successful defence restores confidence only for the method and opponent it actually stopped',()=>{
 const s=setup();
 s.targets.brace={location:'yard',context:{actorId:'b'},combat:{kind:'guard',mode:'brace'}};
 const stopped={opponent:'a',kind:'kinetic',mode:'brace',damage:0},leak={...stopped,damage:17};
 const awareness={threats:new Map([['a',{actorId:'a',kind:'kinetic',time:s.time}]]),history:[]};
 const score=defences=>tacticalAdjustment(s,'b',{targetId:'brace',intent:'attempt'},
  {action:{seconds:2,cost:0},combat:{kind:'guard'}},{...awareness,defences});
 const solid=score([stopped]),broken=score([leak,leak]);
 assert.ok(solid>broken);
 assert.ok(score([stopped,leak,leak])>broken);
 assert.equal(score([{...stopped,mode:'evade'},leak,leak]),broken);
 assert.equal(score([{...stopped,opponent:'c'},leak,leak]),broken);
});
const methods=[
 ['martial','kinetic',{martialUse:{technique:'river',application:'strike'}}],
 ['arcane','magical',{arcaneUse:{spell:'spark',application:'heat'}}],
 ['soul','spiritual',{soulAccess:{form:'projection'}}],
 ['runic','magical',{runicUse:{site:'gem',application:'heat'}}],
 ['dimensional','magical',{dimensionalUse:{anchor:'quay',application:'weave'}}],
 ['transmutation','kinetic',{transmutationUse:{application:'metamorphic'}}],
 ['covenant','spiritual',{covenantUse:{pact:'reed',mode:'harmony'}}],
 ['mysticism','spiritual',{mysticismUse:{site:'altar',mode:'manifestation'}}]
];
// Isolate the interpretation of historical contacts. These rows are
// memory inputs only, never prepared techniques, powers or receipts.
for(const [path,damageKind,use] of methods)test(path+' distinguishes zero contact from a breakthrough in an older journal',()=>{
 const s=setup(),n=s.actors.b.agency;
 s.time=13;
 s.targets.reply={location:'yard',context:{actorId:'b'},combat:{kind:'strike',opponent:'a',damageKind},...use};
 const goal={targetId:'reply',intent:'attempt'};
 const row=delivered=>({actorId:'b',targetId:'reply',intent:'attempt',outcome:'combat-hit',time:11,strikeContact:{output:60,delivered}});
 n.memory=[{actorId:'a',targetId:'first',intent:'attempt',outcome:'attacked-hit',time:5},row(0),row(0)];
 const journal=structuredClone(n.memory),aware=combatAwareness(s,'b'),method=aware.history[0].method;
 assert.ok(method);assert.equal(setbacks(aware,'a').length,2);
 assert.deepEqual(n.memory,journal);
 n.combatStyle={name:'Hold the quay',methods:{[method]:40},actions:{}};
 assert.equal(personalStyleAdjustment(s,'b',goal,aware),0);
 n.memory.push(row(58));
 const success=combatAwareness(s,'b');
 assert.deepEqual(setbacks(success,'a'),[]);
 assert.equal(personalStyleAdjustment(s,'b',goal,success),40);
 const plan={action:{seconds:2,cost:0},combat:{kind:'strike'}};
 const score=x=>tacticalAdjustment(s,'b',goal,plan,x);
 assert.ok(score(success)>score(aware));
 assert.equal(score(success),score({...success,history:success.history.slice(0,1)}));
 s.time+=91;
 assert.deepEqual(combatAwareness(s,'b').experience.get(method),{successes:1,failures:2});
});

test('a quick-strike specialist changes tempo after two paid misses, then braces against the ambush',()=>{
 let s=setup();
 Object.assign(s.actors.b.agency.personality,{ambition:90,caution:35,diligence:90});
 s.actors.b.agency.combatStyle={name:'Rushing Wind',methods:{},actions:{'strike:quick':40}};
 s.targets.first.combat.damage=1;
 s=act(s,'first').state;
 for(const tempo of ['quick','quick','committed']){
  const choice=inspectNpcCombatPreparation(s,'b','gm').tactics.preferred;
  assert.equal(choice.tempo,tempo);
  const {state,result}=act(s,'b');
  assert.equal(result.combat.kind,'strike');assert.equal(result.combat.hit,false);
  assert.equal(result.elapsed,choice.seconds);assert.ok(result.staminaDelta<0);
  const recovery=act(state,'b');assert.equal(recovery.result.combat.kind,'recover');
  s=recovery.state;
 }
 const next=act(s,'b');
 assert.equal(next.result.combat.mode,'brace');assert.ok(next.result.staminaDelta<0);
 assert.equal(next.state.actors.a.living.health.hp,s.actors.a.living.health.hp);
});

// Reuse the isolated journal cases above. A different technique can
// connect without proving that the delivery which missed now works.
for(const [path,damageKind,use] of methods)test(path+' remembers missed deliveries independently of another successful strike',()=>{
 const s=setup(),n=s.actors.b.agency;s.time=15;
 const t={location:'yard',context:{actorId:'b'},combat:{kind:'strike',opponent:'a',damageKind},...use};
 s.targets.proposed=t;
 s.targets.firstTry={...t,combat:{...t.combat,investment:2}};
 s.targets.secondTry={...t,combat:{...t.combat,investment:1}};
 s.targets.different={location:'yard',context:t.context,combat:{kind:'strike',opponent:'a',damageKind,weapon:'sling'}};
 const goal={targetId:'proposed',source:'combat',intent:'attempt'};
 const row=(targetId,time,outcome='combat-miss')=>({actorId:'b',intent:'attempt',targetId,time,outcome});
 n.memory=[{actorId:'a',intent:'attempt',targetId:'first',time:2,outcome:'attacked-hit'},
  row('firstTry',4),row('secondTry',7),row('different',10,'combat-hit')];
 const plan={t,action:{seconds:2,cost:0},combat:{kind:'strike'}};
 const see=()=>combatAwareness(s,'b');
 const score=(seen,override={})=>tacticalAdjustment(s,'b',goal,{...plan,combat:{...plan.combat,...override}},seen);
 const two=see(),one={...two,history:two.history.slice(0,2)};
 assert.deepEqual(setbacks(two,'a'),[]);
 assert.ok(score(two)<score(one));
 assert.ok(practisedPreference(s,'b',one,plan)>0);
 assert.equal(practisedPreference(s,'b',two,plan),0);
 assert.equal(score(two,{group:{opening:'ally'}}),score(one));
 assert.equal(score(two,{combination:{bonus:3}}),score(one));
 const prior=score(two);
 s.actors.a.attribute=1;s.actors.a.mana=0;
 assert.equal(score(see()),prior);
 for(const change of [{opponent:'elsewhere'},{forceCap:1},{outputCap:2}]){
  const first=s.targets.firstTry;
  s.targets.firstTry={...first,combat:{...first.combat,...change}};
  assert.equal(score(see()),score(one));
  s.targets.firstTry=first;
 }
 s.targets.step={location:'yard',context:t.context,combat:{kind:'reposition'}};
 n.memory.push(row('step',11,'failure'));assert.equal(score(see()),prior);
 n.memory.at(-1).outcome='success';assert.equal(score(see()),score(one));
 n.memory.pop();n.memory.push(row('secondTry',13,'combat-hit'));
 assert.ok(score(see())>score(one));
});

test('unnamed attacks keep separate contact histories and an earned flank applies to one opponent',()=>{
 const s=setup();s.time=30;
 for(const id of ['tail','claws'])s.targets[id]={location:'yard',context:{actorId:'b'},combat:{kind:'strike',damageKind:'kinetic',opponent:'a'}};
 const first={actorId:'a',targetId:'first',intent:'attempt',outcome:'attacked-hit',time:0};
 const row=(targetId,time)=>({actorId:'b',targetId,intent:'attempt',outcome:'combat-miss',time});
 const actor=s.actors.b;
 actor.agency.memory=[first,row('tail',4),row('claws',8)];
 const missed=(id,plan)=>repeatedMiss(s,combatAwareness(s,'b'),s.targets[id],id,plan);
 assert.equal(missed('tail'),false);
 actor.agency.memory.push(row('tail',12));
 assert.equal(missed('tail'),true);assert.equal(missed('claws'),false);
 const flank={combat:{group:{attackerPosition:'flanking'}}};
 actor.combatPosition={targetId:'corner'};
 s.targets.corner={combat:{mode:'flanking',opponent:'c'}};
 assert.equal(missed('tail',flank),true);
 s.targets.corner.combat.opponent='a';assert.equal(missed('tail',flank),false);
 s.time=96;actor.agency.memory.push({...first,time:95});
 assert.equal(missed('tail'),false);
});
