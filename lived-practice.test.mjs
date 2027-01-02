import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';
import {preflightTasks} from './opt-tasks.mjs';

function fresh(){
 const s=currentFixture('tasks');
 s.world=emptyWorld('gm');
 s.world.entities.dock={name:'Old pier',kind:'site',summary:'A familiar pier',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Pilot');
 s.actors.b={controller:'world',location:'yard',mana:30,attribute:18,proficiency:2,knowledge:[],
  living:ordinaryHuman('Helper'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 return s;
}
const batch=(s,...commands)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',expectedRevision:s.revision,commands});
const task=(name,terms,other={})=>({principal:'player',requestId:'try-'+name,targetId:name,
 task:{registrationId:'add-'+name,location:'yard',description:'Cross the pier',seconds:120,...terms},...other});
import {ordinarySkillView} from './contextual-checks.mjs';
import {gmContext} from './world-registry.mjs';
const earned=(s,skill='concentration',actor='a')=>ordinarySkillView(s,actor).practicalSkills?.find(p=>p.skill===skill);
const atEase=(key,seconds,from='try-bell')=>task(key,{physical:{effort:'none'},seconds,rehearsal:{from}});
function play(s,command){
 const b=batch(s,command);
 const {state,result}=runGmBatch(s,b);
 assert.equal(result.stop,'complete',JSON.stringify([result.preflight,result.steps?.at(-1)]));
 assert.equal(reconcileGmBatch(state,b,'gm').endRevision,state.revision);
 assert.equal(runGmBatch(state,b).result.reason,'revision-or-replay');
 validate(state);
 return state;
}
function familiar(){
 return play(fresh(),task('bell',{description:'Follow the bells',dc:1,check:{skill:'concentration'}}));
}
const learn=(s,kind,actor='a',extra={})=>({...batch(s),accounts:[{
 requestId:'notice-'+kind,factId:'fact-'+kind,entityId:'dock',text:'Grandmother keeps time with the waves.',
 learning:{actor,kind,subject:'the tide',skill:'concentration',...extra},
 witnesses:{[actor]:'know-'+kind}}]});

test('one clock and one real roll, quiet practice carries across reloads and cannot farm mastery',()=>{
 const s=familiar(),original=JSON.stringify(s);
 const first=play(s,atEase('verse',1000));
 assert.equal(first.time-s.time,1000);
 assert.equal(first.history['try-verse'].result.roll,null);
 assert.equal(earned(first).practice,0);
 const second=play(JSON.parse(JSON.stringify(first)),atEase('chorus',800));
 const whole=play(s,atEase('song',1800));
 assert.deepEqual(earned(second),earned(whole));
 assert.equal(earned(second).practice,1);
 assert.equal(earned(second).successes,0);
 const work=play(second,task('write',{seconds:1800,check:{skill:'observation'},dc:14,rehearsal:{from:'try-bell'}}));
 const result=work.history['try-write'].result;
 assert.equal(result.check.skill,'observation');
 assert.equal(result.rehearsal.gained,1);
 assert.equal(earned(work).practice,2);
 assert.equal(work.time-second.time,1800);
 const settled=play(work,atEase('afternoon',10800));
 assert.equal(earned(settled).practice,3);
 const risk=play(settled,task('storm',{seconds:30,dc:16,check:{skill:'concentration'}},{onMiss:'continue'}));
 assert.equal(risk.history['try-storm'].result.check.parts.practice,1);
 assert.equal(JSON.stringify(s),original);
 const reordered=JSON.parse(JSON.stringify(risk));
 reordered.history=Object.fromEntries(Object.entries(reordered.history).reverse());
 validate(reordered);
 assert.deepEqual(earned(reordered),earned(risk));
 for(const key of ['seconds','gained','practice']){
  const copy=structuredClone(risk);copy.history['try-write'].result.rehearsal[key]++;
  assert.throws(()=>validate(copy));
 }
 const lost=structuredClone(risk);delete lost.history['try-verse'].result.rehearsal;
 assert.throws(()=>validate(lost));
});
test('a hunch, inspiration, comprehension and a witnessed example can arrive independently',()=>{
 let s=fresh();
 for(const kind of ['understanding','instinct','inspiration','example']){
  const out=runGmBatch(s,learn(s,kind));assert.equal(out.result.stop,'complete');s=out.state;
 }
 const query={subject:'the tide',skill:'concentration',purpose:'background'};
 const view=turnBrief(s,'a',{growth:query}).privateGM.growth;
 assert.deepEqual(gmContext(s,'gm','a',{growth:query}).growth,view);
 assert.equal(view.memories.length,4);
 assert.equal(view.route,'rehearse');
 assert.equal(view.attach.rehearsal.lesson,'fact-example');
 assert.equal(s.time,0);assert.equal(earned(s),undefined);
 assert.equal(turnBrief(s,'a',{growth:{...query,purpose:'idea'}}).privateGM.growth.route,'remember');
 assert.equal(turnBrief(s,'a',{growth:{...query,purpose:'stakes'}}).privateGM.growth.route,'resolve');
 const other=turnBrief(s,'a',{growth:{...query,actorId:'b'}}).privateGM.growth;
 assert.equal(other.memories,undefined);assert.equal(other.route,'carry');
 const prac=play(s,task('quiet',{...view.attach,seconds:1800,physical:{effort:'none'}}));
 assert.equal(earned(prac).practice,1);assert.equal(earned(prac,'concentration','b'),undefined);
 assert.equal(earned(prac).successes,0);
 const miss=runGmBatch(s,batch(s,{requestId:'tell-b',principal:'gm',intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-example']}}));
 assert.equal(miss.state.revision,s.revision);
 const invalid=learn(s,'idea','b');invalid.accounts[0].witnesses.a='public';
 assert.throws(()=>runGmBatch(s,invalid));
});
test('rehearsal cannot claim another person’s experience, an imaginary insight or a second award for the same challenge',()=>{
 const s=familiar();
 for(const t of [atEase('unknown',120,'missing'),{...atEase('borrow',240),principal:'gm',actorId:'b'},
  task('duplicate',{dc:17,check:{skill:'concentration'},rehearsal:{from:'try-bell'}}),
  task('imagine',{physical:{effort:'none'},rehearsal:{lesson:'fact-dream'}}),
  task('double',{physical:{effort:'none'},rehearsal:{from:'try-bell',gained:100}})]){
  assert.equal(preflightTasks(s,'a',[t]).ready,false);
 }
});
test('a genuine setback can inspire one different application, without a lesson, reroll or bonus chain',()=>{
 const s=fresh();
 const start=play(s,task('slip',{seconds:4,dc:20,check:{skill:'balance',effort:'light'}},{onMiss:'continue'}));
 const source=start.history['try-slip'].result;
 assert.ok(source.roll&&!source.success);
 const options=turnBrief(start,'a',{growth:{skill:'observation',purpose:'stakes'}}).privateGM.growth;
 assert.equal(options.inspirations[0].from,'try-slip');
 const apply=(id,skill='observation',inspiration='try-slip')=>task(id,{seconds:4,dc:13,check:{skill,inspiration}},{onMiss:'continue'});
 const failed=preflightTasks(start,'a',[apply('one'),apply('two')]);
 assert.equal(failed.ready,false);
 assert.equal(preflightTasks(start,'a',[apply('same','balance')]).ready,false);
 const applied=play(start,apply('watch'));
 const receipt=applied.history['try-watch'].result;
 assert.equal(receipt.check.parts.inspiration,1);
 assert.equal(receipt.check.inspiration,'try-slip');
 assert.equal(preflightTasks(applied,'a',[apply('repeat')]).ready,false);
 assert.equal(preflightTasks(applied,'a',[apply('chain','tracking','try-watch')]).ready,false);
 const altered=structuredClone(applied);delete altered.history['try-watch'].result.check.inspiration;
 assert.throws(()=>validate(altered));
});

test('a brief refrain does not append a distant shift, and the worker still gets a turn',()=>{
 const s=familiar(),b=s.actors.b;
 b.location='docks';
 b.agency.routine={interval:1,nextAt:0};
 b.agency.goals=[{id:'slow',targetId:'slow',intent:'practice',motive:'growth',priority:100,repeat:true,done:false}];
 s.targets.slow={location:'docks',progress:0};
 const quick=play(s,atEase('breath',5));
 assert.equal(quick.time,s.time+5);
 assert.equal(quick.targets.slow.progress,0);
 const long=play(quick,atEase('break',100));
 assert.equal(long.time,s.time+105);
 assert.ok(long.targets.slow.progress>0);
 assert.equal(turnBrief(long,'a',{growth:{purpose:'background'}}).privateGM.growth.route,'carry');
});

test('named drills bring back a quiet alternative even with other work in between, away from casual scenes',()=>{
 const s=fresh();
 const method={fact:'fact-pier',move:'listen'};
 s.world.facts[method.fact]={entityId:'dock',text:'A private exercise.',kind:'fact',discovery:'narrative',revision:0,
  method:{author:'a',name:'Singing Tide',kind:'drill',limit:1,starts:['listen'],
   moves:[{id:'listen',name:'Returning foam',role:'observer',skill:'observation',seconds:60,win:[],loss:[]}]}};
 s.actors.a.knowledge.push(method.fact);
 const t=play(s,task('foam',{seconds:60,method,requiresKnowledge:[method.fact],dc:1,check:{skill:'observation'}}));
 const n=play(t,task('after',{check:{skill:'concentration'},dc:2}));
 const named=turnBrief(n,'a',{topics:['Singing Tide']}).privateGM.growth;
 assert.equal(named.attach.rehearsal.from,'try-foam');
 assert.deepEqual(turnBrief(n,'a',{taskGuide:{method}}).privateGM.taskGuide.background,named);
 assert.equal(turnBrief(n,'a',{topics:['lunch']}).privateGM.growth,undefined);
 const stolen=turnBrief(n,'a',{taskGuide:{method,actorId:'b'}}).privateGM.taskGuide;
 assert.equal(stolen.background,undefined);
 assert.equal(turnBrief(n,'a',{growth:{skill:'observation',subject:'foxes',purpose:'background'}}).privateGM.growth.route,'carry');
});
