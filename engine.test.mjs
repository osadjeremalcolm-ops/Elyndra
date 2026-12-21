import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,fixture as legacyFixture,validate,createGameplayOperations,lockedTransaction,withTransactionLock,resolve as rawResolve,resolveCurrent,transact as rawTransact,view as rawView} from './engine.mjs';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {ordinaryHuman} from './living-actor.mjs';
const resolve=(s,q)=>rawResolve(s,q,'player'),transact=(p,q)=>rawTransact(p,q,'player'),view=(s,a)=>rawView(s,a,'player');
const q={requestId:'one',campaignId:'disposable',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};
test('one ordered target enumeration per validation, fresh even after a failed check at the same revision',()=>{
 const s=fixture(),before=structuredClone(s);
 let scans=0;
 s.targets=new Proxy(s.targets,{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
 validate(s);
 assert.equal(scans,1);
 assert.deepEqual(Reflect.ownKeys(s),Reflect.ownKeys(before));
 const systems=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood','combat','profession'];
 for(const system of systems){
  s.targets.late={location:'yard',progress:0,[system]:{}};
  assert.throws(()=>validate(s),/invalid .*target/i,system);
  delete s.targets.late;
  validate(s);
 }
 assert.equal(scans,1+2*systems.length);
 assert.deepEqual(s,before);
 Object.defineProperty(s,'martialLaws',{value:[],enumerable:false});
 assert.throws(()=>validate(s),/invalid martial registry/);
});

test('one history enumeration per validation still catches edits to skill and span evidence',()=>{
 const s=resolve(fixture(),q).state,h=s.history.one,before=structuredClone(s);
 let scans=0;
 s.history=new Proxy(s.history,{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
 validate(s);
 assert.equal(scans,1);
 for(const [record,key] of [[h.result,'check'],[h,'resistance']]){
  record[key]={};
  assert.throws(()=>validate(s),/invalid skill receipt/);
  delete record[key];
 }
 h.result.gameplaySpan={worldTurns:1,endRevision:s.revision+1};
 assert.throws(()=>validate(s),/invalid gameplay receipt span/);
 delete h.result.gameplaySpan;
 validate(s);
 assert.equal(scans,5);
 assert.deepEqual(Reflect.ownKeys(s),Reflect.ownKeys(before));
 assert.deepEqual(Reflect.ownKeys(s.history),['one']);
 assert.deepEqual(s,before);
});

test('character reads enumerate history once and see replaced dialogue at the same revision',()=>{
 const start=fixture();
 start.actors.a.living=ordinaryHuman('Reader');
 start.actors.b={...structuredClone(start.actors.a),controller:'world',living:ordinaryHuman('Keeper'),
  agency:{personality:{ambition:60,diligence:50,caution:80,compassion:40,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}};
 start.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:2}};
 const say=utterance=>resolve(start,{...q,intent:'interact',targetId:'greet',inputs:{purpose:'converse',utterance}}).state;
 const s=say('Good morning.'),other=say('Good evening.');
 let scans=0;
 s.history=new Proxy(s.history,{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
 const first=view(s,'a');
 assert.equal(scans,1);
 assert.deepEqual(Reflect.ownKeys(first),Object.keys(first));
 assert.equal(first.recentDialogue[0].utterance,'Good morning.');
 s.history.one=other.history.one;
 const second=view(s,'a');
 assert.equal(scans,2);
 assert.equal(second.recentDialogue[0].utterance,'Good evening.');
 assert.equal(first.recentDialogue[0].utterance,'Good morning.');
 assert.deepEqual(Reflect.ownKeys(s),Reflect.ownKeys(other));
 assert.deepEqual(Reflect.ownKeys(s.history),['one']);
});

test('revision lookups keep first-match order and rebuild on the next validation',async()=>{
 const {validationView,receiptAtRevision,historyIds}=await import('./validation-targets.mjs');
 const s=resolve(fixture(),q).state;
 s.history['12']=structuredClone(s.history.one);
 s.history['2']=structuredClone(s.history.one);
 let scans=0;
 s.history=new Proxy(s.history,{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
 const initial=validationView(s);
 assert.equal(receiptAtRevision(initial,1),s.history['2'].result);
 assert.equal(receiptAtRevision(initial,2),undefined);
 assert.deepEqual(historyIds(initial),['2','12','one']);
 assert.equal(scans,1);
 delete s.history['2'];
 const fresh=validationView(s);
 assert.equal(receiptAtRevision(fresh,1),s.history['12'].result);
 assert.equal(scans,2);
 assert.equal(receiptAtRevision(fresh,1),receiptAtRevision(s,1));
});

test('custom planners can retain both states without sharing old receipts',()=>{
 const s=resolve(fixture(),q).state,next={...q,expectedRevision:1,requestId:'two'};
 const ops=createGameplayOperations((state,request,principal,options,first)=>first(),()=>assert.fail());
 const {before,out}=ops.snapshot(JSON.stringify(s),next,'player',{});
 assert.equal(out.result.status,'committed');
 out.state.history.one.result.success=!s.history.one.result.success;
 assert.deepEqual(before,s);
 const dir=mkdtempSync(join(tmpdir(),'elyndra-'));
 try{
  const file=join(dir,'test.json');
  writeFileSync(file,JSON.stringify(s));
  lockedTransaction(file,next,'player',undefined,(state,request)=>{
   const action=resolve(state,request);
   assert.notEqual(action.state.history.one.result,state.history.one.result);
   return action;
  });
  assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),resolve(s,next).state);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('an opening cannot be reused by a later step or retained after a rejected plan',()=>{
 const s=fixture();
 let retained;
 const ops=createGameplayOperations((state,request,principal,options,first)=>{
  retained=first;
  if(options.cancel)return {state,result:{status:'rejected'}};
  const out=first();
  assert.throws(()=>first(),/opening already closed/);
  return out;
 },(state,request,principal,out)=>out);
 assert.equal(ops.inMemory(s,q,'player',{cancel:true}).state,s);
 assert.throws(()=>retained(),/opening already closed/);
 const played=ops.inMemory(s,q,'player',{});
 assert.deepEqual(played,resolve(s,q));
 assert.throws(()=>retained(),/opening already closed/);
 assert.equal(s.revision,0);
});

test('commit costs time and mana once',()=>{const s=fixture(),o=resolve(s,q);assert.equal(o.result.status,'committed');assert.equal(o.state.revision,1);assert.equal(o.state.time,6);assert.equal(o.state.actors.a.mana,90);assert.equal(s.revision,0);assert.equal(o.state.targets.stone.progress,Number(o.result.success));});
test('replay and conflict',()=>{const o=resolve(fixture(),q);assert.deepEqual(resolve(o.state,q),o);assert.equal(resolve(o.state,{...q,targetId:'other'}).result.reason,'conflict');});
test('stale revision',()=>{const o=resolve(fixture(),q);assert.equal(resolve(o.state,{...q,requestId:'two'}).result.reason,'revision');});
test('infeasible and insufficient resource do not mutate',()=>{for(const [key,value,reason] of [['location','elsewhere','access'],['mana',0,'resource']]){const s=fixture();s.actors.a[key]=value;const before=JSON.stringify(s);const o=resolve(s,q);assert.equal(o.result.reason,reason);assert.equal(JSON.stringify(s),before);assert.equal(o.state,s);}});
test('campaign isolation',()=>assert.equal(resolve(fixture('other'),q).result.reason,'scope'));
test('knowledge safe read and RNG unchanged',()=>{const s=fixture(),before=JSON.stringify(s);assert.equal(JSON.stringify(view(s,'a')).includes('hidden'),false);assert.equal(JSON.stringify(s),before);assert.throws(()=>view(s,'other'));});
test('persist reload replay with abandoned temporary file',()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-'));try{const p=join(d,'save.json');writeFileSync(p,JSON.stringify(fixture()));const r=transact(p,q),before=readFileSync(p,'utf8');assert.deepEqual(transact(p,q),r);assert.equal(readFileSync(p,'utf8'),before);writeFileSync(p+'.tmp','interrupted');assert.deepEqual(transact(p,q),r);assert.equal(readFileSync(p,'utf8'),before);}finally{rmSync(d,{recursive:true,force:true});}});
test('registered second actor and target',()=>{const s=fixture();s.actors.b=structuredClone(s.actors.a);s.targets.other=structuredClone(s.targets.stone);const o=resolve(s,{...q,actorId:'b',targetId:'other'});assert.equal(o.result.status,'committed');assert.equal(o.state.actors.a.mana,100);assert.equal(o.state.actors.b.mana,90);});
test('invalid save and request',()=>{const s=fixture();s.actors.a.mana=-1;assert.throws(()=>resolve(s,q),/invalid actor/);assert.equal(resolve(fixture(),{...q,expectedRevision:-1}).result.reason,'request');});
test('failed uncertain action still spends once',()=>{const s=fixture();s.actors.a.attribute=0;s.actors.a.proficiency=0;const o=resolve(s,q);assert.equal(o.result.success,false);assert.equal(o.state.actors.a.mana,90);assert.deepEqual(resolve(o.state,q),o);});

test('authorization before replay and private projection',()=>{const s=fixture();s.actors.b={...structuredClone(s.actors.a),controller:'other',knowledge:['private']};assert.equal(rawResolve(s,{...q,actorId:'b'},'player').result.reason,'unauthorized');assert.equal(rawResolve(s,q).result.reason,'unauthorized');const o=resolve(s,q);assert.equal(rawResolve(o.state,q,'other').result.reason,'unauthorized');assert.throws(()=>rawView(s,'b','player'));assert.deepEqual(rawView(s,'b','other').knowledge,['private']);});
test('old schema rejected without migration',()=>{const s=fixture();s.schema=1;assert.throws(()=>resolve(s,q),/invalid save/);});

import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
test('transaction guard excludes another process and nested writers, then releases on failure and success',()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-guard-')),path=join(root,'save.json');
 // An exclusive lock must prevent even a shared reader from entering.
 const probe=()=>spawnSync('flock',['-s','-n','-E','75',path+'.guard','true']).status;
 try{
  const failure=new Error('operation failed');
  assert.throws(()=>withTransactionLock(path,()=>{
   assert.equal(probe(),75);
   assert.throws(()=>withTransactionLock(path,()=>assert.fail('nested writer entered')),{code:'EEXIST'});
   assert.equal(probe(),75);
   throw failure;
  }),err=>err===failure);
  assert.equal(probe(),0);
  assert.equal(withTransactionLock(path,probe),75);
  assert.equal(probe(),0);
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('concurrent workers commit at most once',async()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-'));try{const p=join(d,'save.json');writeFileSync(p,JSON.stringify(fixture()));const jobs=Array.from({length:8},()=>spawn('flock',['-n',p+'.guard',process.execPath,new URL('./transaction-worker.mjs',import.meta.url).pathname,p],{stdio:['pipe','ignore','ignore']}));const waits=jobs.map(j=>once(j,'exit'));jobs.forEach(j=>{j.stdin.on('error',e=>{if(e.code!=='EPIPE')throw e});j.stdin.end(JSON.stringify({q,principal:'player'}))});const results=await Promise.all(waits);assert.ok(results.some(([code])=>code===0));const s=JSON.parse(readFileSync(p));assert.equal(s.revision,1);assert.equal(s.actors.a.mana,90);assert.equal(s.time,6);}finally{rmSync(d,{recursive:true,force:true});}});
test('kernel lock released after killed holder',async()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-'));try{const p=join(d,'save.json');writeFileSync(p,JSON.stringify(fixture()));const j=spawn('flock',['-F',p+'.guard','node','-e',"console.log('ready');setInterval(()=>{},1000)"]);await once(j.stdout,'data');assert.throws(()=>transact(p,q),{code:'EEXIST'});const done=once(j,'exit');j.kill('SIGKILL');await done;assert.equal(transact(p,q).status,'committed');}finally{rmSync(d,{recursive:true,force:true});}});
test('malformed containers and unknown request fields rejected',()=>{for(const key of ['actors','targets','history']){const s=fixture();s[key]=[];assert.throws(()=>resolve(s,q),/invalid save/);}assert.equal(resolve(fixture(),{...q,principal:'player'}).result.reason,'request');});
test('overflow rejected without mutation',()=>{const s=fixture();s.time=Number.MAX_SAFE_INTEGER;assert.equal(resolve(s,q).result.reason,'overflow');});
test('actual process death at both commit boundaries',async()=>{for(const point of ['before-rename','after-sync']){const d=mkdtempSync(join(tmpdir(),'elyndra-'));try{const p=join(d,'save.json');writeFileSync(p,JSON.stringify(fixture()));const code=`import {lockedTransaction} from ${JSON.stringify(new URL('./engine.mjs',import.meta.url).href)};lockedTransaction(${JSON.stringify(p)},${JSON.stringify(q)},'player',point=>{if(point===${JSON.stringify(point)})process.kill(process.pid,'SIGKILL')});`;const j=spawn('flock',['-F',p+'.guard',process.execPath,'--input-type=module','-e',code]);const [,signal]=await once(j,'exit');assert.equal(signal,'SIGKILL');const before=JSON.parse(readFileSync(p));assert.equal(before.revision,point==='before-rename'?0:1);assert.equal(transact(p,q).status,'committed');const after=JSON.parse(readFileSync(p));assert.equal(after.revision,1);assert.equal(after.actors.a.mana,90);assert.equal(after.time,6);}finally{rmSync(d,{recursive:true,force:true});}}});

test('the local publication owner cannot execute or publish retired mechanics even through direct calls',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-'));try{
  const p=join(d,'save.json'),old=JSON.stringify(legacyFixture());
  writeFileSync(p,old);
  assert.deepEqual(rawTransact(p,q,'player',{currentRules:false}),{status:'rejected',reason:'legacy-embodiment'});
  assert.deepEqual(lockedTransaction(p,q,'player',()=>assert.fail('unexpected write'),()=>assert.fail('unexpected resolution')),{status:'rejected',reason:'legacy-embodiment'});
  assert.equal(readFileSync(p,'utf8'),old);
  const fresh=JSON.stringify(fixture());writeFileSync(p,fresh);
  assert.deepEqual(lockedTransaction(p,q,'player',()=>assert.fail('unexpected write'),s=>{
   const out=rawResolve(s,q,'player');delete out.state.embodiedAscension;return out;
  }),{status:'rejected',reason:'legacy-embodiment'});
  assert.equal(readFileSync(p,'utf8'),fresh);
  assert.equal(transact(p,q).status,'committed');
 }finally{rmSync(d,{recursive:true,force:true});}
});

import {emptyWorld} from './world-registry.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
test('current GM registration rejects obsolete native definitions before any authoring',()=>{
 const s=fixture();s.world=emptyWorld('gm');const before=JSON.stringify(s);
 const request={requestId:'register-native-law',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{arcaneLaws:{ac:candidateArcaneLaw(3)}}};
 const rejected=resolveCurrent(s,request,'gm');assert.equal(rejected.state,s);assert.deepEqual(rejected.result,{status:'rejected',reason:'legacy-native-law'});assert.equal(JSON.stringify(s),before);
 const accepted=resolveCurrent(s,{...request,inputs:{arcaneLaws:{ac:heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane']}}},'gm');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.state.arcaneLaws.ac.refinementLaw.version,1);assert.equal(s.revision,0);
});
