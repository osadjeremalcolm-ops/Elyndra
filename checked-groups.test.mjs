import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,validate,lockedGmTransaction,resolveAuthoring,resolveEncounter} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {withParsedHistory} from './campaign-history.mjs';
import {stageTurn,runGmBatch,reconcileGmBatch} from './gm-turn.mjs';

function opening(){
 const s=currentFixture('alpha');
 s.actors.a.living=ordinaryHuman('Traveller');
 s.actors.b={controller:'world',location:'yard',mana:60,attribute:16,proficiency:2,knowledge:[],
  living:ordinaryHuman('Pilot'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.world=emptyWorld('gm');
 s.world.entities.yard={name:'Quay',kind:'site',summary:'The old pier.',links:[],revision:0};
 return s;
}
function tmp(t,s){
 const dir=mkdtempSync(join(tmpdir(),'elyndra-group-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const path=join(dir,'alpha.json');
 writeFileSync(path,JSON.stringify(s));return {dir,path};
}
const scope={campaignId:'alpha',rulesVersion:'b02b'};
const fact=(k)=>({entityId:'yard',kind:'fact',discovery:'narrative',text:'Wind from the '+k});
const register={...scope,requestId:'record',intent:'gm-register',expectedRevision:0,
 inputs:{facts:{'fact-north':fact('north'),'fact-south':fact('south')}}};
const tell=(actorId,name,n)=>({...scope,requestId:'show-'+n,intent:'gm-reveal',expectedRevision:n,inputs:{actorId,facts:['fact-'+name]}});
const rows=[register,tell('a','north',1),tell('b','north',2),tell('a','south',3),tell('b','south',4)];

test('a disclosure group preserves exact validated prefixes at every interruption',t=>{
 for(const last of [undefined,tell('a','absent',5),tell('a','north',5),{...tell('b','south',5),requestId:'record'},
  {...tell('b','south',5),expectedRevision:8},{...register,requestId:'define',expectedRevision:5}]){
  const s=opening(),{path}=tmp(t,s);
  const commands=last?[...rows,last,tell('b','never',6)]:rows;
  const ordinary=resolveAuthoring(s,commands,'gm');
  const result=lockedGmTransaction(path,commands,'gm',(state,q,p,first,group)=>withParsedHistory(state,()=>{
   const out=group(state,q,p);
   return {state:out.state,result:out.results};
  }));
  assert.deepEqual(result,ordinary.results);
  const saved=JSON.parse(readFileSync(path,'utf8'));
  assert.deepEqual(saved,ordinary.state);
  assert.equal(saved.revision,5);
  validate(saved);
 }
});

test('only an immutable checked result can prepare the next action within this transaction',t=>{
 const s=opening(),{path}=tmp(t,s);
 let escaped;
 const q={...scope,requestId:'wait',intent:'wait',targetId:'wait-60',actorId:'a',expectedRevision:5};
 const ordinary=resolveEncounter(resolveAuthoring(s,rows,'gm').state,q,'player');
 const result=lockedGmTransaction(path,rows,'gm',(state,commands,p,first,group)=>withParsedHistory(state,()=>{
  const out=group(state,commands,p,true);
  assert.throws(()=>{out.state.actors.a.knowledge.push('unknown');},TypeError);
  assert.throws(()=>{out.state.history['show-2'].result.revision++;},TypeError);
  const forged=structuredClone(out.state);
  forged.actors.a.mana=-1;
  Object.freeze(forged);
  assert.throws(()=>resolveEncounter(forged,q,'player'),/invalid actor/);
  assert.throws(()=>group(forged,[tell('b','new',5)],p,true),/invalid actor/);
  assert.throws(()=>group(state,commands,'player'),/scope/);
  escaped=()=>group(state,commands,p);
  return resolveEncounter(out.state,q,'player');
 }));
 assert.throws(escaped,/scope/);
 assert.deepEqual(result,ordinary.result);
 assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),ordinary.state);
});
test('staged groups surrounding a real player attempt preserve rolls, knowledge and exact readback',t=>{
 const s=opening(),{dir,path}=tmp(t,s),destination=join(dir,'stage');
 const commands=rows.map(({requestId,intent,inputs})=>({requestId,intent,inputs,principal:'gm'}));
 commands.push({requestId:'look',principal:'player',targetId:'water',task:{
  registrationId:'look-setup',location:'yard',description:'Observe the boat',dc:1,seconds:60,
  check:{skill:'observation',effort:'none'},requiresKnowledge:['fact-north']}});
 const b={...scope,expectedRevision:0,actorId:'a',commands,account:{requestId:'report',factId:'fact-report',
  entityId:'yard',text:'The boat reached port.',witnesses:{a:'see',b:'hear'}}};
 const expected=runGmBatch(s,b);
 const actual=stageTurn(path,s.campaignId,destination,b);
 assert.equal(actual.report.stop,'complete');
 const n=JSON.parse(readFileSync(join(destination,'alpha.json'),'utf8'));
 validate(n);
 assert.deepEqual(n,expected.state);
 assert.deepEqual(reconcileGmBatch(n,b,'gm').steps,expected.result.steps);
 assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),s);
});

test('consecutive scene accounts preserve every prefix and never cure a bad observation with a later reveal',t=>{
 const add=(name,n,extra={})=>({...register,requestId:'add-'+n,expectedRevision:n,
  inputs:{facts:{['fact-'+name]:{...fact(name),scene:true,...extra}}}});
 for(const middle of [add('east',2),add('east',2,{text:' '}),add('east',2,{entityId:'absent'}),
  add('north',2),add('east',2,{scene:1}),add('east',2,{kind:'unknown'}),tell('b','east',2)]){
  const s=opening(),{path}=tmp(t,s);
  const commands=[add('north',0),tell('a','north',1),middle,tell('b','east',3),add('south',4),tell('a','south',5)];
  const ordinary=resolveAuthoring(s,commands,'gm');
  const results=lockedGmTransaction(path,commands,'gm',(state,q,p,first,group)=>withParsedHistory(state,()=>{
   const out=group(state,q,p);
   return {state:out.state,result:out.results};
  }));
  assert.deepEqual(results,ordinary.results);
  const saved=JSON.parse(readFileSync(path,'utf8'));
  assert.deepEqual(saved,ordinary.state);
  validate(saved);
 }
});
