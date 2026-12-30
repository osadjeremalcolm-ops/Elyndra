import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {currentFixture,decodeCurrent,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,reconcileGmBatch,stageTurn,gmPanel,executeGmBatch} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';

function crossing(){
 const s=currentFixture('crossing');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Traveller');
 s.world.entities.yard={kind:'site',name:'Pier',summary:'River crossing',links:[],revision:0};
 validate(s);
 return s;
}
const scope={campaignId:'crossing',rulesVersion:'b02b'};
const turn={...scope,actorId:'a',expectedRevision:0};
const wait={principal:'player',requestId:'listen',intent:'wait',targetId:'wait-60',options:{worldTurns:1}};
const account={requestId:'bell',entityId:'yard',factId:'fact-bell',text:'The ferry bell rang.',witnesses:{a:'heard'}};
const request={...turn,commands:[wait],account};
const original={...turn,steps:[
 {principal:'player',action:{...scope,actorId:'a',requestId:'listen',intent:'wait',targetId:'wait-60'},options:{worldTurns:1}},
 {principal:'gm',action:{...scope,requestId:'bell',intent:'gm-register',inputs:{facts:{'fact-bell':{entityId:'yard',kind:'fact',discovery:'narrative',scene:true,text:account.text}}}}},
 {principal:'gm',action:{...scope,requestId:'heard',intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-bell']}}}
]};

test('a short turn and the ordinary batch preserve exactly the same world, timestamps and receipts',()=>{
 const s=crossing(),before=JSON.stringify(s);
 const expected=runGmBatch(s,original),out=runGmBatch(s,request);
 assert.equal(out.result.stop,'complete');
 assert.equal(out.state.time,60);assert.equal(out.state.revision,3);
 assert.equal(JSON.stringify(out),JSON.stringify(expected));
 assert.equal(JSON.stringify(s),before);
 assert.deepEqual(reconcileGmBatch(out.state,request,'gm'),reconcileGmBatch(out.state,original,'gm'));
 assert.equal(turnBrief(out.state,'a').resume.latestAccount,account.factId);
 const changed={...request,account:{...account,text:'A different account.'}};
 assert.throws(()=>reconcileGmBatch(out.state,changed,'gm'),/commit unconfirmed/);
 assert.equal(runGmBatch(out.state,request).result.reason,'revision-or-replay');
 assert.equal(runGmBatch(out.state,{...request,expectedRevision:3}).result.reason,'revision-or-replay');
});
test('narrative continuity alone changes knowledge once, without rolling, spending time or awarding practice',()=>{
 const s=crossing(),out=runGmBatch(s,{...turn,account});
 assert.equal(out.state.time,0);assert.equal(out.state.revision,2);
 assert.deepEqual(out.state.rng,s.rng);
 assert.deepEqual(out.state.actors.a,{...s.actors.a,knowledge:[...s.actors.a.knowledge,'fact-bell']});
 assert.deepEqual(out.state.economy,s.economy);
 const problem=runGmBatch(s,{...turn,commands:[{...wait,targetId:'wait-0'}],account});
 assert.equal(problem.state,s);assert.equal(problem.result.stop,'rejected');
 assert.equal(problem.result.steps.length,1);
});
test('explicit IDs, principals, request scope and ordinary step limits stay mandatory',()=>{
 const s=crossing();
 for(const altered of [
  {commands:[{...wait,principal:'world'}]}, {commands:[{...wait,campaignId:'crossing'}]},
  {account:{...account,witnesses:{}}},{account:{...account,witnesses:{a:'listen'}}},
  {account:{...account,success:true}},{steps:[]},{attempt:{}},{commands:null},
  {commands:Array.from({length:15},(_,i)=>({...wait,requestId:'move-'+i}))}
 ])assert.throws(()=>runGmBatch(s,{...request,...altered}));
 assert.equal(s.revision,0);
 const refused=runGmBatch(s,{...request,account:{...account,witnesses:{a:'heard',ghost:'bad'}}});
 assert.equal(refused.result.stop,'rejected');
 assert.equal(refused.state.revision,3);
 assert.deepEqual(refused.state,runGmBatch(s,original).state);
});
test('a staged turn preserves the source and exact request and emits only the approved new receipt',t=>{
 const s=crossing(),root=mkdtempSync(join(tmpdir(),'elyndra-stage-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const name='campaign-older-label.json',source=join(root,name),target=join(root,'candidate');
 const before=JSON.stringify(s);writeFileSync(source,before);
 const {report,preview}=stageTurn(source,'crossing',target,request);
 const staged=join(target,name),n=decodeCurrent(readFileSync(staged,'utf8'),'crossing');
 assert.equal(readFileSync(source,'utf8'),before);
 assert.deepEqual(JSON.parse(readFileSync(join(target,'request.json'))),request);
 assert.deepEqual(JSON.parse(readFileSync(join(target,'result.json'))),JSON.parse(JSON.stringify(runGmBatch(s,original).result)));
 assert.equal(report.status,'committed');assert.equal(report.revision,n.revision);
 assert.equal(report.gmGuide,undefined);assert.equal(report.grounding,undefined);
 assert.equal(preview,gmPanel(n,{actorId:'a',batch:original,presentation:{panel:'receipt',afterReceiptRevision:0}}));
 assert.doesNotMatch(preview,/The ferry bell rang|gmGuide|grounding/);
 assert.throws(()=>stageTurn(source,'crossing',target,request),/EEXIST/);
 assert.throws(()=>stageTurn(source,'elsewhere',join(root,'wrong'),request),/scope/);
 const stale=stageTurn(staged,'crossing',join(root,'stale'),request);
 assert.equal(stale.report.reason,'revision-or-replay');assert.equal(stale.preview,'');
 const quiet=stageTurn(source,'crossing',join(root,'quiet'),{...turn,account});
 assert.equal(quiet.preview,'');
 const training={...turn,commands:[{...wait,intent:'practice',targetId:'stone'}]};
 const work=join(root,'training');
 const practice=stageTurn(source,'crossing',work,training);
 const after=decodeCurrent(readFileSync(join(work,name),'utf8'),'crossing');
 assert.ok(practice.preview.startsWith('```html preview'));
 assert.equal(practice.preview,gmPanel(after,{actorId:'a',batch:training,presentation:{panel:'receipt',afterReceiptRevision:0}}));
 assert.equal(gmPanel(after,{actorId:'a',batch:training,presentation:{panel:'receipt',afterReceiptRevision:after.revision}}),'');
});
test('conditional publication keeps the same receipt even after a lost acknowledgement',async()=>{
 let text=JSON.stringify(crossing()),writes=0;
 const provider={read:async()=>({text,revision:'snapshot-'+writes}),replace:async(revision,before,after)=>{
  assert.equal(revision,'snapshot-0');writes++;text=after;throw Error('acknowledgement lost');
 }};
 const result=await executeGmBatch(provider,request);
 assert.equal(result.stop,'complete');assert.equal(result.revision,3);
 assert.equal((await executeGmBatch(provider,request)).reason,'revision-or-replay');
 assert.equal(writes,1);assert.deepEqual(JSON.parse(text),runGmBatch(crossing(),original).state);
});
