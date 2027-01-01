import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {stageTurn,runGmBatch,reconcileGmBatch,executeGmBatch,createGmSession,gmPanel} from './gm-turn.mjs';
import {expandTasks} from './opt-tasks.mjs';

function fresh(){
 const s=currentFixture('alpha');
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'site',name:'Pier',summary:'The old pier.',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Courier');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:18,proficiency:2,
  knowledge:[],living:ordinaryHuman('Pilot'),agency:{personality:{ambition:50,diligence:50,
   caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 validate(s);return s;
}
const task=(name,dc=100,extra={})=>({requestId:name,targetId:'target-'+name,principal:'player',
 task:{registrationId:'reg-'+name,location:'yard',description:'Hear a single step over the wind',seconds:120,
  check:{skill:'observation',effort:'light'},dc},...extra});
const account=(source,who,success,failure)=>({requestId:'record-'+source,entityId:'yard',factId:'fact-'+source,
 outcomeOf:source,text:{success,failure},witnesses:Object.fromEntries(who.map(k=>[k,'tell-'+source+'-'+k]))});
function plan(){
 return {campaignId:'alpha',actorId:'a',rulesVersion:'b02b',expectedRevision:0,commands:[
  task('listen',18,{onMiss:'continue'}),task('repeat',1,{after:['listen']}),
  task('echo',18,{principal:'gm',actorId:'b',onMiss:'continue',after:[]})],
  accounts:[account('listen',['a'],'A distinct step.','The wind drowned out the step.'),
   account('echo',['a','b'],'The pilot found the beat.','The pilot came in late.')]};
}
test('independent misses keep native costs, practice, rolls, time, world and only witnessed facts',()=>{
 const s=fresh(),b=plan(),start=structuredClone(s);
 const {result,state:n}=runGmBatch(s,b);
 assert.equal(result.stop,'complete',JSON.stringify([result.reason,result.preflight,n.history.listen?.result,result.steps?.at(-1)]).slice(0,1400));
 assert.deepEqual(s,start);
 assert.deepEqual(result.omitted,['reg-repeat','repeat']);
 assert.equal(n.history.repeat,undefined);assert.equal(n.targets['target-repeat'],undefined);
 assert.equal(n.time,240);assert.equal(n.history.echo.result.success,false);
 assert.equal(n.history.listen.result.success,false);
 assert.equal(n.world.facts['fact-echo'].text,b.accounts[1].text.failure);
 assert.ok(n.actors.a.knowledge.includes('fact-listen'));
 assert.ok(n.actors.b.knowledge.includes('fact-echo'));
 assert.ok(!n.actors.b.knowledge.includes('fact-listen'));
 assert.ok(!JSON.stringify(n).includes(b.accounts[0].text.success));
 let separate=s;
 for(const i of [0,2]){
  const {after,onMiss,...command}=b.commands[i];
  separate=runGmBatch(separate,{...b,accounts:[],expectedRevision:separate.revision,commands:expandTasks([command],'a')}).state;
 }
 for(const {outcomeOf,text,...data} of b.accounts){
  separate=runGmBatch(separate,{...b,accounts:[],expectedRevision:separate.revision,commands:[],account:{...data,text:text.failure}}).state;
 }
 validate(n);assert.deepEqual(n,separate);
 const read=reconcileGmBatch(n,b,'gm');
 assert.deepEqual(read.steps,result.steps);assert.deepEqual(read.omitted,result.omitted);
 assert.deepEqual(read.unconfirmedRequests,[]);assert.equal(read.endRevision,n.revision);
 assert.equal(runGmBatch(n,b).state,n);
 const conflict=structuredClone(b);conflict.accounts[0].text.failure='Another account.';
 assert.throws(()=>reconcileGmBatch(n,conflict,'gm'));
});
test('continuation is explicit and bounded, even for a committed loss',()=>{
 for(const mode of ['strict','unset','cost','injury','dependency','nonlocal']){
  const b=plan(),s=fresh(),one=b.commands[0];
  if(mode==='strict')delete one.onMiss;
  if(mode==='unset')delete b.commands[1].after;
  if(mode==='cost')one.task.cost=1;
  if(mode==='injury')one.task.physical={onFailure:{damage:1}};
  if(mode==='dependency')b.commands[1].after=['echo'];
  if(mode==='nonlocal')b.accounts[0].witnesses.absent='impossible';
  if(mode==='dependency'){assert.throws(()=>runGmBatch(s,b),/dependency/);continue;}
  const {result,state:n}=runGmBatch(s,b);
  assert.equal(result.stop,'interruption',mode+' '+JSON.stringify(result.preflight));
  assert.ok(n.history.listen);assert.ok(!n.history['reg-repeat']);
  if(mode!=='nonlocal')assert.ok(!n.history.echo);
  if(mode==='injury')assert.ok(n.actors.a.living.health.hp<s.actors.a.living.health.hp);
  assert.equal(n.world.facts['fact-listen'],undefined);
  const read=reconcileGmBatch(n,b,'gm');
  assert.deepEqual(read.steps,result.steps);assert.ok(read.unconfirmedRequests.includes('record-listen'));
 }
});
test('a failed prerequisite omits its entire branch and unused outcome, while a success unlocks its follow-up',()=>{
 for(const dc of [1,18]){
  const s=fresh(),b=plan();b.commands[0].task.dc=dc;
  b.commands[1].task.dc=1;
  b.commands.pop();b.accounts.pop();
  delete b.accounts[0].text.failure;
  b.accounts.push({requestId:'here',factId:'fact-here',entityId:'yard',after:[],text:'The two reached the pier.',witnesses:{a:'saw-pier'}});
  const {result,state:n}=runGmBatch(s,b);
  assert.equal(result.stop,'complete');
  assert.equal(!!n.history.repeat,dc===1);
  assert.equal(!!n.history['record-listen'],dc===1);
  assert.ok(n.history.here);assert.ok(n.history['saw-pier']);
  const read=reconcileGmBatch(n,b,'gm');
  assert.deepEqual(read.omitted,result.omitted);
  assert.deepEqual(read.steps,result.steps);
 }
});
test('one conditional replacement with lost acknowledgement, no retry and no false confirmation',async()=>{
 for(const conflict of [false,true]){
  let text=JSON.stringify(fresh()),writes=0;
  const provider={read:async()=>({text,revision:String(writes)}),replace:async(v,before,after)=>{
   assert.equal(v,'0');assert.equal(before,text);writes++;
   if(!conflict)text=after;
   throw Error('no acknowledgement');
  }};
  const b=plan();
  if(conflict)await assert.rejects(executeGmBatch(provider,b),/unconfirmed/);
  else{
   const result=await executeGmBatch(provider,b);
   assert.deepEqual(reconcileGmBatch(JSON.parse(text),b,'gm').steps,result.steps);
   assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');
  }
  assert.equal(writes,1);
 }
});
const scene={place:'The old pier',seal:'academy',sections:[{title:'Tide',rows:[{label:'Water',value:'High'}]}]};
test('warm reads stay isolated and byte-bound, turn stages once and only confirmed outcomes enter the preview',t=>{
 const folder=mkdtempSync(join(tmpdir(),'elyndra-'));
 t.after(()=>rmSync(folder,{recursive:true,force:true}));
 const file=join(folder,'alpha.json'),directory=join(folder,'candidate'),s=fresh(),batch=plan();
 const original=JSON.stringify(s);
 writeFileSync(file,original);
 const request=createGmSession(file,'alpha');
 const brief={mode:'brief',request:{actorId:'a',presentation:{panel:'scene',...scene}}};
 const start=request(brief);
 assert.equal(start.report.revision,0);
 assert.equal(start.preview,gmPanel(s,brief.request));
 start.report.privateGM.judgement='corrupted';
 assert.notEqual(request(brief).report.privateGM.judgement,'corrupted');
 writeFileSync(file,'{}');assert.throws(()=>request(brief));
 writeFileSync(file,original);
 const turn={mode:'turn',directory,request:{batch,presentation:{sceneAfter:'record-echo',scene}}};
 const out=request(turn);
 assert.equal(out.report.stop,'complete');assert.equal(readFileSync(file,'utf8'),original);
 assert.equal(out.preview.match(/html preview/g)?.length,2);
 assert.match(out.preview,/The old pier/);assert.match(out.preview,/<details/);
 assert.doesNotMatch(out.preview,/privateGM|The wind drowned|The pilot came in late|The pilot found/);
 assert.deepEqual(JSON.parse(readFileSync(join(directory,'request.json'))),batch);
 assert.throws(()=>request(brief),/publication pending/);
 assert.throws(()=>request({...turn,directory:directory+'2'}),/publication pending/);
 assert.equal(request({mode:'reconcile',request:batch}).report.status,'unconfirmed');
 copyFileSync(join(directory,'alpha.json'),file);
 assert.equal(request(brief).report.revision,out.report.revision);
 const read=request({mode:'reconcile',request:batch}).report;
 assert.deepEqual(read.omitted,out.report.omitted);
 assert.equal(read.status,'confirmed');
 assert.equal(request({...turn,directory:directory+'2'}).report.reason,'revision-or-replay');
 assert.throws(()=>request(turn),/EEXIST/);
 assert.throws(()=>request({mode:'batch'}),/invalid session mode/);
});
test('omitted, unsuccessful and interrupted destinations never trigger a planned scene',t=>{
 const folder=mkdtempSync(join(tmpdir(),'elyndra-'));
 t.after(()=>rmSync(folder,{recursive:true,force:true}));
 const file=join(folder,'alpha.json');
 writeFileSync(file,JSON.stringify(fresh()));
 for(const key of ['repeat','listen','stopped']){
  const b=plan();
  if(key==='stopped')delete b.commands[0].onMiss;
  const out=stageTurn(file,'alpha',join(folder,key),b,{scene,sceneAfter:key});
  assert.doesNotMatch(out.preview,/The old pier/);assert.match(out.preview,/html preview/);
 }
 for(const x of [{receipt:{afterReceiptRevision:99}},{receipt:{current:{}}},{scene}])
  assert.throws(()=>stageTurn(file,'alpha',join(folder,'bad'),plan(),x),/invalid turn presentation/);
});
