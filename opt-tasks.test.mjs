import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';
import {expandTasks,preflightTasks,taskGuide} from './opt-tasks.mjs';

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
const walk=()=>task('walk',{physical:{effort:'light',requires:['walk']}});
const fact=(text,discovery='resolved')=>({entityId:'dock',kind:'fact',discovery,text});
const check={skill:'observation'};

test('inline tasks preserve branch placement and leave other commands and attempt controls alone',()=>{
 const c=walk(),other={intent:'wait'};
 c.after=['started'];c.onMiss='continue';c.options={worldTurns:0};
 const [a,b,d]=expandTasks([c,other],'a');
 assert.deepEqual(a.after,c.after);assert.equal(a.options,undefined);assert.equal(a.onMiss,undefined);
 assert.equal(b.actorId,'a');assert.equal(b.intent,'attempt');assert.equal(b.task,undefined);
 assert.deepEqual(b.after,c.after);assert.equal(b.onMiss,c.onMiss);assert.deepEqual(b.options,c.options);
 assert.equal(d,other);assert.ok(c.task);
 for(const invalid of [{...c,intent:'wait'},{...c,inputs:{}},task('bad',{dc:8}),task('bad',{check,roll:20}),
  task('bad',{check,dc:2,facts:{'fact-bad':fact('A rumour.','narrative')},successFacts:['fact-bad']})])
  assert.throws(()=>expandTasks([invalid],'a'),/invalid task/);
});

test('one pilot and a willing helper share a timed walk, then the NPC can attempt a separate check',()=>{
 const s=fresh(),start=structuredClone(s),c=walk();
 c.task.physical.partner={actorId:'b',effort:'moderate'};
 const second=task('balance',{check:{skill:'balance',effort:'light'},dc:9,cost:1},{principal:'gm',actorId:'b'});
 const b=batch(s,c,second),guide=preflightTasks(s,'a',b.commands);
 assert.equal(guide.ready,true,JSON.stringify(guide));
 assert.equal(guide.checks[0].stamina,1);assert.deepEqual(guide.checks[0].other,{actorId:'b',stamina:2});
 assert.equal(guide.checks[0].requiresWillingPartner,true);
 assert.equal(guide.checks[1].mana,1);assert.deepEqual(s,start);
 const {state:n,result}=runGmBatch(s,b);
 assert.equal(result.stop,'complete',JSON.stringify(result.steps??result).slice(-320));
 assert.equal(n.time,240);assert.equal(n.actors.a.living.health.stamina,99);assert.equal(n.actors.b.living.health.stamina,97);
 assert.equal(n.history['try-walk'].result.roll,null);assert.equal(n.history['try-balance'].result.check.actorId,'b');
 assert.equal(n.actors.b.mana,29);validate(n);
 assert.equal(runGmBatch(n,b).state,n);
 assert.deepEqual(reconcileGmBatch(JSON.parse(JSON.stringify(n)),b,'gm').steps,result.steps);
 assert.deepEqual(runGmBatch(s,{...b,commands:expandTasks(b.commands,'a')}).state,n);
});

test('invalid partners, unavailable bodies, invalid situations and unaffordable work stop before registration',()=>{
 const s=fresh(),c=walk();
 c.task.physical.partner={actorId:'b',effort:'moderate'};
 const invalid=structuredClone(c),npc={actorId:'b',principal:'gm'};
 const offsite=task('far',{location:'upstream',physical:{effort:'light'}},npc);
 const blocked=task('look',{check,dc:8},npc);
 assert.equal(preflightTasks(s,'a',[blocked]).checks[0].reason,'unauthorized');
 invalid.task.physical.partner.actorId='a';
 s.actors.b.location='upstream';
 const original=structuredClone(s);
 for(const [command,reason] of [[c,'partner-unavailable'],[invalid,'invalid drill partner'],
  [offsite,'npc-scene-access'],[task('guess',{check:{skill:'insight'},dc:8}),'interpretation-only'],
  [task('bad',{check:{...check,situation:'favourable'},dc:9}),'invalid check capability'],
  [task('bad',{check,dc:1,cost:101}),'resource']]){
  const {state,result}=runGmBatch(s,batch(s,command));
  assert.equal(result.reason,'task-preflight',JSON.stringify(result.steps??result).slice(-320));
  assert.equal(result.preflight.checks[0].reason,reason);
  assert.equal(state,s);
 }
 assert.deepEqual(s,original);
});

test('the opening quote never spends or reserves materials or mana for later actions',()=>{
 const s=fresh();
 const terms={check,dc:1,cost:60};
 const first=task('earlier',terms),second=task('later',terms);
 const b=batch(s,first,second);
 assert.equal(preflightTasks(s,'a',b.commands).ready,true);
 const {state:n,result}=runGmBatch(s,b);
 assert.equal(result.stop,'rejected');
 assert.equal(n.actors.a.mana,40);assert.equal(n.time,120);
 assert.equal(n.targets.later,undefined);assert.equal(n.history['add-later'],undefined);
 assert.deepEqual(n,runGmBatch(s,batch(s,first)).state);validate(n);
});

test('native material requirements gate work, consume supplies once and retain tools',()=>{
 const s=fresh();
 s.goods={items:{pen:{name:'Pen',kind:'tool'},ink:{name:'Ink',kind:'material'}},recipes:{},stocks:{a:{pen:1}}};
 const c=task('copy',{physical:{effort:'none'},requirements:{tools:{pen:1},supplies:{ink:1}}});
 assert.equal(preflightTasks(s,'a',[c]).checks[0].reason,'contextual-materials');
 s.goods.stocks.a.ink=2;validate(s);
 const b=batch(s,c),{state:n,result}=runGmBatch(s,b);
 assert.equal(result.stop,'complete',JSON.stringify(result.steps??result).slice(-320));
 assert.deepEqual(n.goods.stocks.a,{pen:1,ink:1});assert.deepEqual(s.goods.stocks.a,{pen:1,ink:2});
 assert.equal(runGmBatch(n,b).state,n);validate(n);
});

test('private task guide distinguishes earned insight, narrative, unearned, unknown and selects method precedents',()=>{
 const s=fresh();
 const f={...fact('Private exercise.','narrative'),revision:0,method:{author:'a',name:'Footfall',kind:'drill',limit:1,
  starts:['listen','watch'],moves:['listen','watch'].map(id=>({id,name:id,role:'observer',skill:'observation',seconds:60,win:[],loss:[]}))}};
 Object.assign(s.world.facts,{'fact-exercise':f,'fact-note':{...fact('Morning note.','narrative'),revision:0},
  'fact-reported':{...fact('A shared lesson.'),revision:0}});
 s.actors.a.knowledge.push('fact-exercise','fact-note','fact-reported');validate(s);
 const method={fact:'fact-exercise',move:'listen'},terms={method,check,dc:4,requiresKnowledge:[method.fact]};
 const first=task('first',{...terms,successFacts:['fact-found'],facts:{'fact-found':fact('One nail is loose.')}});
 const second=task('next',{...terms,method:{...method,move:'watch'},dc:6});
 const {state:n,result}=runGmBatch(s,batch(s,first,second));
 assert.equal(result.stop,'complete',JSON.stringify(result.steps??result).slice(-320));
 const before=structuredClone(n);
 const factIds=['fact-found','fact-note','fact-reported','fact-missing'];
 const c=task('follow',{...terms,check:{...check,insight:'fact-found'}});
 const {privateGM,...publicView}=turnBrief(n,'a',{taskGuide:{skill:'observation',factIds,method,partnerIds:['b'],commands:[c]}});
 const g=privateGM.taskGuide;
 assert.deepEqual(g.insights.map(x=>x.status),['eligible','narrative','unearned','unknown']);
 assert.equal(g.preflight.ready,true);assert.equal(g.partners[0].present,true);
 assert.equal(g.skill.contribution.parts.insight,undefined);assert.equal(g.skill.contribution.parts.prepared,undefined);
 assert.deepEqual(g.skill.recent.map(x=>x.dc),[4]);assert.deepEqual(g.method.choices.map(x=>x.method),[method]);
 assert.equal(publicView.taskGuide,undefined);assert.equal(turnBrief(n,'a').privateGM.taskGuide,undefined);
 const quick=turnBrief(n,'a',{taskGuide:true}).privateGM.taskGuide;
 assert.equal(quick.vocabulary.situations.adverse,-2);assert.match(quick.effort,/physical.effort/);
 assert.deepEqual(quick.recent.map(x=>x.dc),[6,4]);assert.equal(quick.recent[0].attribute,'perception');
 assert.equal(quick.anchors.Easy,8);
 const other=taskGuide(n,'a',{actorId:'b',method,factIds});
 assert.equal(other.method.ready,false);assert.ok(other.insights.every(x=>x.status==='unknown'));
 assert.doesNotMatch(JSON.stringify(other),/Footfall|loose/);
 for(const fact of factIds.slice(1)){
  const wrong=task('bad',{...terms,check:{...check,insight:fact}});
  const denied=runGmBatch(n,batch(n,walk(),wrong));
  assert.equal(denied.result.preflight.checks[1].reason,'check-insight');assert.equal(denied.state,n);
 }
 assert.deepEqual(n,before);
});
