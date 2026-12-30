import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,resolveAuthoring,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {withParsedHistory} from './campaign-history.mjs';

function example(){
 const s=currentFixture('town');
 s.world=emptyWorld('gm');
 s.actors.b={...s.actors.a,controller:'second',knowledge:[]};
 const command=(requestId,intent,inputs,expectedRevision)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId,intent,inputs,expectedRevision});
 const announce=command('bell','gm-register',{
  entities:{pier:{kind:'site',name:'Pier',summary:'River crossing',links:[]}},
  facts:{'fact-bell':{entityId:'pier',text:'The ferry bell sounded.',kind:'fact',discovery:'narrative',scene:true},
   'fact-mark':{entityId:'pier',text:'A concealed mark.',kind:'fact',discovery:'resolved'}}
 },0);
 const hear=(actorId,i,fact='fact-bell')=>command('hear-'+i,'gm-reveal',{actorId,facts:[fact]},i);
 return {s,announce,hear};
}

function separate(s,actions){
 const results=[];
 let state=s;
 for(const q of actions){
  const out=resolveCurrent(state,q,'gm');
  results.push(out.result);state=out.state;
  if(out.result.status!=='committed')break;
 }
 return {state,results};
}

test('consecutive authoring retains ordinary receipts, ordering, isolation and distinct witnesses',()=>{
 const {s,announce,hear}=example(),before=structuredClone(s);
 const actions=[announce,hear('a',1),hear('b',2)];
 const end={...announce,requestId:'11',expectedRevision:3,inputs:{entities:{quay:{kind:'site',name:'Quay',summary:'Dock',links:[]}}}};
 actions.push(end);
 const expected=separate(s,actions);
 assert.equal(expected.state.revision,4);
 const parsed=JSON.parse(JSON.stringify(s));
 const actual=withParsedHistory(parsed,()=>resolveAuthoring(parsed,actions,'gm'));
 assert.deepEqual(actual,expected);assert.equal(JSON.stringify(actual),JSON.stringify(expected));
 assert.deepEqual(parsed,before);assert.deepEqual(s,before);
 assert.deepEqual(actual.state.actors.a.knowledge,['fact-bell']);
 assert.deepEqual(actual.state.actors.b.knowledge,['fact-bell']);
 assert.notEqual(actual.state.actors.a.knowledge,actual.state.actors.b.knowledge);
 assert.equal(actual.state.time,before.time);assert.equal(actual.state.rng,before.rng);
 validate(actual.state);
 const out=resolveAuthoring(s,actions,'gm');
 assert.deepEqual(out,expected);
 out.state.actors.a.knowledge.push('other');out.state.targets.stone.progress++;
 assert.deepEqual(s,before);
 // No validation result or private transaction survives a change at the same revision.
 actual.state.actors.b.knowledge.push(null);
 assert.throws(()=>resolveAuthoring(actual.state,[hear('b',4)],'gm'),/invalid actor/);
});

test('rejections preserve the latest valid prefix and do not grant observations or execute the suffix',()=>{
 const {s,announce,hear}=example();
 for(const failed of [hear('a',2),hear('b',2,'fact-mark'),hear('missing',2),{...hear('b',2),expectedRevision:1},
   {...announce,requestId:'bad',expectedRevision:2,inputs:{entities:{invalid:{kind:'site',name:'',summary:'Dock',links:[]}}}}]){
  const actions=[announce,hear('a',1),failed,hear('b',3)];
  const parsed=structuredClone(s);
  const out=withParsedHistory(parsed,()=>resolveAuthoring(parsed,actions,'gm'));
  assert.deepEqual(out,separate(s,actions));assert.equal(out.results[2].status,'rejected');
  assert.equal(out.state.revision,2);
  assert.deepEqual(out.state.actors.b.knowledge,[]);assert.equal(out.state.history['hear-3'],undefined);
  validate(out.state);
 }
});

test('authoring remains current, authorised and scoped to fresh explicit requests',()=>{
 const {s,announce,hear}=example();
 assert.equal(resolveAuthoring(s,[announce],'player').results[0].reason,'unauthorized');
 assert.equal(resolveAuthoring(s,[{...announce,campaignId:'other'}],'gm').results[0].reason,'scope');
 assert.throws(()=>resolveAuthoring(s,[announce,{...hear('a',1),intent:'wait'}],'gm'),/invalid authoring/);
 assert.throws(()=>resolveAuthoring(s,[announce,,hear('a',2)],'gm'),/invalid authoring/);
 const replay=resolveAuthoring(s,[announce,announce,hear('a',2)],'gm');
 assert.equal(replay.results[1].reason,'request-collision');assert.equal(replay.state.revision,1);
 assert.equal(replay.state.history['hear-2'],undefined);
 assert.equal(resolveAuthoring(replay.state,[announce],'gm').results[0].reason,'request-collision');
 const obsolete={...s,embodiedAscension:undefined};
 assert.equal(resolveAuthoring(obsolete,[announce],'gm').results[0].reason,'legacy-embodiment');
 assert.equal(s.revision,0);
});

test('a caller-owned graph keeps its alias semantics without leaking edits to the original',()=>{
 const {s,announce,hear}=example();
 s.actors.b.knowledge=s.actors.a.knowledge;
 const actions=[announce,hear('a',1),hear('b',2)];
 const out=resolveAuthoring(s,actions,'gm');
 assert.deepEqual(out,separate(s,actions));
 assert.equal(out.results[2].detail,'already known');
 assert.equal(out.state.actors.a.knowledge,out.state.actors.b.knowledge);
 assert.deepEqual(s.actors.a.knowledge,[]);
});
