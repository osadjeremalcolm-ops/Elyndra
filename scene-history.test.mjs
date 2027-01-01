import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,lockedGmTransaction,resolveAuthoring,resolveEncounter,validate} from './engine.mjs';
import {actionDraft,checkHistory,withParsedHistory} from './campaign-history.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';

const scope={campaignId:'alpha',rulesVersion:'b02b'};
const fact=text=>({entityId:'quay',kind:'fact',discovery:'narrative',text});
function opening(){
 const s=currentFixture('alpha');
 s.actors.a.living=ordinaryHuman('Traveller');
 s.world=emptyWorld('gm');
 s.world.entities.quay={name:'Quay',kind:'site',summary:'The riverside.',links:[],revision:0};
 s.world.facts['fact-water']={...fact('The water is rising.'),revision:0};
 for(const key of ['current','clouds'])s.targets[key]={location:'yard',progress:0,context:{
  actorId:'a',description:'Observe the '+key,seconds:6,cost:0,uses:1,requiresKnowledge:[],
  successFacts:[],dc:12,check:{skill:'observation',effort:'none'}}};
 return s;
}
function temp(t,s){
 const dir=mkdtempSync(join(tmpdir(),'scene-history-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const path=join(dir,'alpha.json');writeFileSync(path,JSON.stringify(s));return path;
}
const check=(s,requestId,targetId)=>resolveEncounter(s,{...scope,expectedRevision:s.revision,
 actorId:'a',requestId,targetId,intent:'attempt'},'player').state;

test('locked groups reuse the frozen journal while keeping numeric request order, earned practice and separate readers',t=>{
 const s=check(opening(),'old','current'),path=temp(t,s);
 const register={...scope,expectedRevision:s.revision+1,requestId:'note',intent:'gm-register',
  inputs:{facts:{'fact-tide':fact('The tide has turned.')}}};
 const reveal={...scope,expectedRevision:s.revision+2,requestId:'tell',intent:'gm-reveal',
  inputs:{actorId:'a',facts:['fact-tide']}};
 const expected=resolveAuthoring(check(s,'2','clouds'),[register,reveal],'gm').state;
 let escaped;
 lockedGmTransaction(path,[register,reveal],'gm',(start,commands,who,first,group)=>withParsedHistory(start,()=>{
  const prior=checkHistory(start);
  assert.equal(prior,checkHistory(start));
  assert.throws(()=>prior.pop(),TypeError);
  const next=check(start,'2','clouds');
  const out=group(next,commands,who,true);
  assert.equal(out.results.at(-1).status,'committed');
  assert.deepEqual(checkHistory(out.state),checkHistory(expected));
  assert.deepEqual(checkHistory(out.state).map(h=>h.result.revision),[2,1]);
  assert.equal(checkHistory(start),prior);
  assert.equal(out.state.world.facts['fact-water'],start.world.facts['fact-water']);
  assert.notEqual(out.state.world.facts,start.world.facts);
  assert.ok(!start.world.facts['fact-tide']);
  assert.ok(out.state.actors.a.knowledge.includes('fact-tide'));
  escaped=out.state;
  return {state:out.state,result:out.results};
 }));
 assert.notEqual(checkHistory(escaped),checkHistory(escaped));
 const saved=JSON.parse(readFileSync(path,'utf8'));validate(saved);assert.deepEqual(saved,expected);
});

test('a locked draft detaches the full writable tail, including replaced definitions and aliases',t=>{
 const s=opening(),path=temp(t,s);
 lockedGmTransaction(path,{},'gm',start=>withParsedHistory(start,()=>{
  const one=actionDraft(start,'new');
  one.history.new={result:{status:'committed',revision:1}};
  const replacement={...fact('An altered draft.'),revision:1};
  one.history.new.result.copy=one.world.facts['fact-water']=replacement;
  one.world.facts['fact-extra']={...fact('An extra note.'),revision:1};
  const two=actionDraft(one,'next');
  assert.equal(two.history.new.result.copy,two.world.facts['fact-water']);
  two.history.new.result.copy.text='Changed again.';
  two.world.facts['fact-extra'].revision++;
  assert.equal(one.world.facts['fact-water'].text,'An altered draft.');
  assert.equal(one.world.facts['fact-extra'].revision,1);
  assert.deepEqual(start,s);
  return {state:start,result:null};
 }));
 const ordinary=withParsedHistory(s,()=>actionDraft(s,'unlocked'));
 ordinary.world.facts['fact-water'].text='Fresh caller.';
 assert.equal(s.world.facts['fact-water'].text,'The water is rising.');
});

test('each held handoff sees just its own appended checks, leaving the opening unchanged',t=>{
 const s=check(opening(),'earlier','current'),path=temp(t,s);
 lockedGmTransaction(path,{},'gm',(start,q,who,first,group)=>withParsedHistory(start,()=>{
  const earlier=checkHistory(start),later=check(start,'later','clouds');
  const record=(state,id)=>group(state,[{...scope,requestId:id,expectedRevision:state.revision,
   intent:'gm-register',inputs:{facts:{['fact-'+id]:fact('Another sighting.')}}}],who,true).state;
  const held=record(later,'watch'),entries=checkHistory(held);
  assert.equal(entries,checkHistory(held));
  assert.equal(entries[0],earlier[0]);
  assert.equal(entries[1],held.history.later);
  assert.equal(earlier.length,1);
  const next=record(held,'watch-again');
  assert.notEqual(checkHistory(held),entries);
  assert.deepEqual(checkHistory(next),entries);
  assert.equal(checkHistory(next)[1],next.history.later);
  assert.notEqual(checkHistory(next)[1],entries[1]);
  return {state:next,result:null};
 }));
 validate(JSON.parse(readFileSync(path,'utf8')));
});
