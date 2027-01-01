import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,stageTurn,reconcileGmBatch,executeGmBatch,gmPanel} from './gm-turn.mjs';

function opening(){
 const s=currentFixture('river');
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'site',name:'Training yard',summary:'A place to practise',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Student');
 for(const [k,name] of [['b','Pilot'],['c','Deckhand']])s.actors[k]={
  controller:'world',location:'yard',mana:30,attribute:15,proficiency:2,knowledge:[],living:ordinaryHuman(name),
  agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 validate(s);
 return s;
}
const scope={campaignId:'river',expectedRevision:0,actorId:'a',rulesVersion:'b02b'};
const check=(key,actor,terms)=>({requestId:key,targetId:'target-'+key,actorId:actor,after:[],
 principal:actor==='a'?'player':'gm',...(actor==='a'?{options:{worldTurns:0}}:{}),
 task:{registrationId:'add-'+key,description:'Watch for the first change of footing',location:'yard',seconds:4,...terms}});
const mark=i=>({...check('mark'+i,'a',{check:{skill:'observation',effort:'none'},dc:18}),onMiss:'continue'});
const trial=i=>({...check('trial'+i,'b',{check:{skill:'footwork',effort:'light',
 opponent:{actorId:'c',skill:'balance',effort:'light'}}}),onMiss:'score'});
const account=i=>({requestId:'report'+i,factId:'fact-pass'+i,entityId:'yard',outcomeOf:'trial'+i,
 text:{win:'The pilot crossed first.',loss:'The deckhand crossed first.',tie:'They crossed together.'},
 witnesses:{a:'heard'+i,b:'saw'+i,c:'felt'+i}});
const series=(size=4)=>({...scope,scene:Array.from({length:size},(_,i)=>({
 commands:[mark(i),trial(i)],accounts:[account(i)]}))});
const shortWait=()=>({...check('ready','a',{physical:{effort:'none'}}),options:{maxSeconds:4,worldTurns:1},onLimit:'continue'});

test('many passes have the exact independent rolls, costs, opposition, clock and witnesses of separate decisions',()=>{
 const s=opening(),plan=series(6),origin=JSON.stringify(s);
 const {state:n,result:r}=runGmBatch(s,plan);
 assert.equal(r.stop,'complete',JSON.stringify([r.reason,r.preflight,r.steps?.at(-1)]));
 assert.equal(r.steps.length,48);
 const separate=(state,part)=>runGmBatch(state,{...scope,...part,expectedRevision:state.revision}).state;
 let individual=JSON.parse(origin);
 for(const [i,part] of plan.scene.entries()){
  for(const {onMiss,after,...command} of part.commands)individual=separate(individual,{commands:[command]});
  const {text,outcomeOf,...shared}=part.accounts[0];
  const h=individual.history[outcomeOf],v=text[h.result.check.outcome];
  assert.equal(n.world.facts[shared.factId].text,v);
  assert.equal(h.resistance.actorId,'c');
  individual=separate(individual,{account:{...shared,text:v}});
 }
 assert.deepEqual(n,individual);
 assert.equal(JSON.stringify(s),origin);
 assert.equal(n.time,48);
 assert.equal(runGmBatch(n,plan).result.reason,'revision-or-replay');
 assert.deepEqual(reconcileGmBatch(n,plan,'gm').steps,r.steps);
 const altered=structuredClone(plan);altered.scene[1].commands[0].task.seconds++;
 assert.throws(()=>reconcileGmBatch(n,altered,'gm'));
 validate(n);
});
test('staged scene publishes only committed receipts, no private answers or duplicate actions',async t=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-stage-'));
 t.after(()=>rmSync(root,{force:true,recursive:true}));
 const source=join(root,'river.json'),dest=join(root,'stage'),s=opening(),input=JSON.stringify(s);
 writeFileSync(source,input);
 const plan=series();
 plan.scene.unshift({commands:[shortWait()]});
 plan.scene.push({accounts:Array.from({length:8},(_,i)=>({...account(i),outcomeOf:'trial0',requestId:'extra'+i,
  witnesses:{b:'private'+i},factId:'fact-hidden'+i}))});
 const {report,preview}=stageTurn(source,'river',dest,plan);
 assert.equal(report.stop,'complete',JSON.stringify([report.reason,report.steps?.at(-1)]));
 assert.equal(readFileSync(source,'utf8'),input);
 assert.equal(report.time,36);
 assert.deepEqual(JSON.parse(readFileSync(join(dest,'request.json'))),plan);
 const end=JSON.parse(readFileSync(join(dest,'river.json')));
 assert.equal(end.actors.b.knowledge.includes('fact-hidden7'),true);
 assert.equal(end.actors.a.knowledge.includes('fact-hidden7'),false);
 assert.equal(preview,gmPanel(end,{actorId:'a',batch:plan,presentation:{panel:'receipt',afterReceiptRevision:0}}));
 assert.match(preview,/html preview/);assert.doesNotMatch(preview,/privateGM|crossed|trial[0-9]|fact-hidden/);
 let text=input,writes=0;
 const provider={read:async()=>({revision:'source',text}),replace:async(v,b,out)=>{writes++;text=out;throw Error('acknowledgement lost');}};
 assert.equal((await executeGmBatch(provider,plan)).stop,'complete');
 assert.deepEqual(JSON.parse(text),end);
 assert.equal((await executeGmBatch(provider,plan)).reason,'revision-or-replay');
 assert.equal(writes,1);
});
test('no opt-in on legacy commands, no implicit follow-up, unearned account or suppressed risk',()=>{
 const s=opening(),plan=series();
 assert.throws(()=>runGmBatch(s,{...scope,...plan.scene[0]}),/miss policy/);
 for(const adjust of [
  p=>{p.scene[0].commands[1].task.cost=1;},
  p=>{p.scene[0].commands[1].task.physical={onFailure:{damage:1}};},
  p=>{p.scene[0].commands[1].task.check.opponent.actorId='a';},
  p=>{delete p.scene[0].commands[1].task.check.opponent;p.scene[0].commands[1].task.dc=17;},
  p=>{delete p.scene[0].commands[1].after;},
  p=>{p.scene[0].accounts[0].witnesses.absent='not-here';}
 ]){
  const q=structuredClone(plan);adjust(q);
  const {state:n,result:r}=runGmBatch(s,q);
  assert.equal(r.stop,'interruption',JSON.stringify([r.reason,r.preflight,r.steps?.at(-1)]));
  assert(!n.history.report0&&!n.history.mark1);
  assert.deepEqual(reconcileGmBatch(n,q,'gm').steps,r.steps);
 }
 const q=shortWait();delete q.onLimit;
 const partial=runGmBatch(s,{...scope,scene:[{commands:[q]},...plan.scene]});
 assert.equal(partial.result.stop,'interruption');
 assert(!partial.state.history.mark0);
});
test('preflight rejects an impossible later NPC check, duplicate IDs and oversize plans before spending time',()=>{
 const s=opening(),p=series(),prior=JSON.stringify(s);
 p.scene.at(-1).commands.push(check('watch','c',{check:{skill:'observation',effort:'none'},dc:11}));
 const bad=runGmBatch(s,p);
 assert.equal(bad.state,s);assert.equal(bad.result.preflight.checks.at(-1).reason,'unauthorized');
 assert.throws(()=>runGmBatch(s,series(13)),/length/);
 const duplicate=series();duplicate.scene.push(duplicate.scene[0]);
 assert.throws(()=>runGmBatch(s,duplicate),/invalid GM step/);
 assert.throws(()=>runGmBatch(s,{...p,commands:[]}),/invalid GM scene/);
 assert.equal(JSON.stringify(s),prior);
});

function shorthand(plan){
 const taskTemplates={};
 const scene=plan.scene.map(p=>({...p,commands:p.commands.map(command=>{
  const {requestId,targetId,after,task:{registrationId,...task},...fixed}=command;
  const use=requestId.startsWith('mark')?'read':'race';
  taskTemplates[use]={...fixed,task};
  return {use,requestId,targetId,registrationId,after};
 })}));
 return {...plan,taskTemplates,scene};
}
test('shared scene terms preserve all receipts, private accounts and separate costs',()=>{
 const s=opening(),plan=series(6),small=shorthand(plan),raw=JSON.stringify(small);
 assert.ok(raw.length<JSON.stringify(plan).length*.8);
 const ordinary=runGmBatch(s,plan),compact=runGmBatch(s,small);
 assert.equal(compact.result.stop,'complete');
 assert.deepEqual(compact,ordinary);
 assert.equal(JSON.stringify(small),raw);
 assert.deepEqual(reconcileGmBatch(compact.state,small,'gm').steps,ordinary.result.steps);
 small.taskTemplates.read.task.dc++;
 assert.throws(()=>reconcileGmBatch(compact.state,small,'gm'));
 const variable=shorthand(plan);
 delete variable.taskTemplates.read.task.dc;
 for(const section of variable.scene)section.commands[0].dc=18;
 assert.deepEqual(runGmBatch(s,variable),ordinary);
});
test('late invalid references, duplicate terms or IDs and forged authority cannot spend an opening action',()=>{
 for(const bad of [{use:'unknown'},{use:'constructor'},{registrationId:'add-mark0'},{requestId:'trial1'},
   {seconds:9},{principal:'player'},{registrationId:null},{actorId:'a'}]){
  const s=opening(),prior=JSON.stringify(s),plan=shorthand(series());
  Object.assign(plan.scene.at(-1).commands[1],bad);
  assert.throws(()=>runGmBatch(s,plan));
  assert.equal(JSON.stringify(s),prior);
 }
 const plan=shorthand(series());
 plan.taskTemplates.race.principal='player';
 const s=opening(),before=JSON.stringify(s);
 assert.throws(()=>runGmBatch(s,plan),/invalid player scope/);
 assert.equal(JSON.stringify(s),before);
});
