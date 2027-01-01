import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture,lockedGmTransaction,previewContextTask,resolveAuthoring,resolveCurrent,validate} from './engine.mjs';
import {withParsedHistory} from './campaign-history.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';
import {gmPlayerStep,sceneHeading,inspectSceneState} from './gameplay.mjs';
import {renderChatPanel} from './gameplay-renderer.mjs';

function start(){
 const s=currentFixture('alpha');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Traveller');
 return s;
}
const scope={campaignId:'alpha',rulesVersion:'b02b'};
const register={...scope,requestId:'site',expectedRevision:0,intent:'gm-register',inputs:{
 entities:{yard:{kind:'place',name:'Quay',summary:'The strand',links:[]}},
 facts:{'fact-ferry':{entityId:'yard',text:'A ferry runs at dusk.',kind:'fact',discovery:'narrative'}},
 calendars:{common:{name:'Common',era:'Concord',year:742,day:0,second:0,weekday:0,weekdays:['First','Second'],months:[{name:'Year',days:365,season:'Spring'}]}}
}};
const reveal={...scope,requestId:'news',expectedRevision:1,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-ferry']}};

test('scene headings match the full panel through discovery and respect viewer knowledge',()=>{
 const s=resolveAuthoring(start(),[register],'gm').state,opts={panel:'scene',place:'Ferry landing',event:'The ferry',seal:'travel'};
 const before=JSON.stringify(s);
 for(const state of [s,resolveAuthoring(s,[reveal],'gm').state]){
  const heading=sceneHeading(state,'player','a'),full=inspectSceneState(state,'player','a');
  assert.equal(heading.locationName,state===s?undefined:'Quay');
  if(state===s)assert.throws(()=>renderChatPanel(heading,{panel:'scene'}),/missing public place/);
  assert.equal(heading.date.year,742);
  assert.deepEqual(heading,{date:full.date,...(full.locationName?{locationName:full.locationName}:{})});
  assert.equal(renderChatPanel(heading,opts),renderChatPanel(full,opts));
  heading.date.year++;
  assert.equal(sceneHeading(state,'player','a').date.year,742);
 }
 assert.equal(JSON.stringify(s),before);
 assert.throws(()=>sceneHeading(s,'gm','a'),/unauthorized/);
 assert.throws(()=>sceneHeading(s,'gm'),/unauthorized/);
 assert.throws(()=>sceneHeading({...s,embodiedAscension:undefined},'player','a'),/legacy-embodiment/);
});

function temp(t,s){
 const dir=mkdtempSync(join(tmpdir(),'elyndra-read-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const path=join(dir,'world.json');
 writeFileSync(path,JSON.stringify(s));
 return path;
}
test('checked GM opening is immutable, scoped to one call and validates each committed prefix',t=>{
 const s=start(),path=temp(t,s);
 const actions=[register,reveal,{...reveal,requestId:'invalid',expectedRevision:2,inputs:{actorId:'a',facts:['absent']}}];
 const expected=resolveAuthoring(s,actions,'gm');
 assert.deepEqual(expected.results.map(x=>x.status),['committed','committed','rejected']);
 const results=lockedGmTransaction(path,actions,'gm',(opening,commands,p,author)=>withParsedHistory(opening,()=>{
  assert.throws(()=>{opening.actors.a.mana++;},TypeError);
  assert.throws(()=>author(structuredClone(opening),commands,p),/invalid opening scope/);
  assert.throws(()=>author(opening,commands,'player'),/invalid opening scope/);
  const out=author(opening,commands,p);
  assert.throws(()=>author(opening,commands,p),/invalid opening scope/);
  return {state:out.state,result:out.results};
 }));
 assert.deepEqual(results,expected.results);
 const saved=JSON.parse(readFileSync(path,'utf8'));
 assert.deepEqual(saved,expected.state);
 validate(saved);
 let later;
 lockedGmTransaction(path,actions,'gm',(state,commands,p,author)=>{
  later=()=>author(state,commands,p);
  return {state,result:null};
 });
 assert.throws(later,/invalid opening scope/);
 assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),saved);
});
test('malformed state fails before GM authoring in memory and under the file lock',t=>{
 const s=start();
 s.actors.a.mana=-1;
 const path=temp(t,s);
 assert.throws(()=>resolveAuthoring(s,[register],'gm'),/invalid actor/);
 assert.throws(()=>lockedGmTransaction(path,[register],'gm',()=>assert.fail('entered operation')),/invalid actor/);
 assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),s);
});

test('the immutable GM opening supports native commands with identical receipts and journal',t=>{
 const {martialLaws,martialTechniques}=martialProductionFoundation({progressionDifficulty:'high'});
 const enrol={...register,inputs:{martialLaws,martialTechniques,
  martialEnroll:{a:{law,talent:{group:'body',disciplines:['martial'],profile:'C'},focus:'motor-coordination'}},
  targets:{assess:{location:'yard',progress:0,martial:{law,kind:'assess',seconds:120,cost:0,dc:1,vitalCost:0}}}}};
 const opening=resolveAuthoring(start(),[enrol],'gm').state,path=temp(t,opening);
 const command={...scope,actorId:'a',requestId:'assess-body',expectedRevision:1,intent:'cultivate-martial',targetId:'assess'};
 const play=(state,q)=>gmPlayerStep(state,q,'player',{worldTurns:0});
 const expected=play(opening,command);
 assert.equal(expected.result.status,'committed');
 const actual=lockedGmTransaction(path,command,'gm',(s,q)=>withParsedHistory(s,()=>play(s,q)));
 assert.deepEqual(actual,expected.result);
 const saved=JSON.parse(readFileSync(path,'utf8'));
 assert.deepEqual(saved,expected.state);
 validate(saved);
});

test('a task quote checks ownership and returns only the actual planned cost without settlement',()=>{
 const s=start();
 s.targets.job={location:'yard',progress:0,context:{actorId:'a',description:'Sort the nets',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]}};
 validate(s);
 const original=structuredClone(s),quote=previewContextTask(s,'a','job','player');
 assert.deepEqual(previewContextTask(s,'a','job','gm'),{reason:'unauthorized'});
 assert.deepEqual(previewContextTask(s,'a','stone','player'),{reason:'unsupported'});
 assert.deepEqual(s,original);
 const {state,result}=resolveCurrent(s,{...scope,actorId:'a',requestId:'sort',expectedRevision:0,intent:'attempt',targetId:'job'},'player');
 assert.equal(result.status,'committed');
 assert.deepEqual(quote,{seconds:state.time-s.time,mana:s.actors.a.mana-state.actors.a.mana,stamina:0});
 assert.deepEqual(previewContextTask(state,'a','job','player'),{reason:'attempt-exhausted'});
});
