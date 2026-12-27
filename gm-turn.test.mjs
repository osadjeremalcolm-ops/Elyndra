import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,validate,resolve,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {inspectGmContext} from './bridge.mjs';
import {lockedGameplayOperation,inspectScene} from './gameplay.mjs';
import {runGmBatch,compactScene,executeGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {contextualWindows,statusWindows} from './system-windows.mjs';
import {renderGameplay} from './gameplay-renderer.mjs';
const world=()=>{const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');return s;};
const step=(id,targetId)=>({principal:'player',action:{requestId:id,campaignId:'alpha',actorId:'a',rulesVersion:'b02b',intent:'wait',targetId},options:{worldTurns:0}});
const batch=(steps)=>({campaignId:'alpha',actorId:'a',expectedRevision:0,steps});
test('standing GM guidance stays private across scene changes and successful turns',()=>{
 const s=world();s.world=emptyWorld('gm');
 const opening=JSON.stringify(s),snap={text:opening},guide=compactScene(s,'a').gmGuide;
 assert.match(guide,/GM judgement/);assert.match(guide,/once through existing rules/);
 assert.match(guide,/automatically determine local prices and availability/);
 assert.match(guide,/unlisted goods/);assert.match(guide,/estimates from confirmed offers/);
 for(const scene of ['ordinary','dialogue','exploration','workshop','training','combat','aftermath','divine','administration']){
  const view=compactScene(s,'a',{scene}),player=inspectScene(snap,'alpha','player','a',{scene});
  assert.equal(view.gmGuide,guide);assert.deepEqual(view.status,player.status);
  assert.doesNotMatch(JSON.stringify(player),/gmGuide|buildingGuide|automatically determine local prices/);
  if(scene==='workshop'||scene==='administration')assert.match(view.buildingGuide,/delivery locally even without listings/);
 }
 for(const selection of [{},{contextual:true},{combat:true},{recall:{actorIds:['a']}},{creation:{}},{peoples:{}},{checks:{skill:'observation'}}])
  assert.equal(inspectGmContext(snap,'alpha','gm','a',selection).gmGuide,guide);
 assert.throws(()=>gmContext(s,'player','a'),/unauthorized/);
 assert.equal(JSON.stringify(s),opening);
 const b=batch([step('rest','wait-60')]),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.equal(out.result.gmGuide,guide);
 assert.equal(JSON.stringify(out.state).includes('gmGuide'),false);
 assert.equal(out.state.time,60);assert.equal(out.state.revision,1);
 assert.equal(runGmBatch(out.state,b).state,out.state);
});

test('batch retains exact ordinary results and refuses replay',()=>{
 const s=world(),b=batch([step('one','wait-60'),step('two','wait-120')]),out=runGmBatch(s,b);
 let ordinary=s;for(const x of b.steps)ordinary=lockedGameplayOperation(ordinary,{...x.action,expectedRevision:ordinary.revision},x.principal,x.options).state;
 assert.deepEqual(out.state,ordinary);validate(out.state);assert.equal(out.result.time,180);assert.equal(out.result.stop,'complete');assert.equal(out.result.steps.length,2);
 const replay=runGmBatch(out.state,b);assert.equal(replay.state,out.state);assert.equal(replay.result.reason,'revision-or-replay');assert.equal(runGmBatch(out.state,{...b,expectedRevision:2}).state,out.state);
});
test('rejection retains committed prefix, never runs later steps',()=>{
 const s=world(),out=runGmBatch(s,batch([step('one','wait-60'),step('bad','wait-0'),step('later','wait-60')]));
 assert.equal(out.result.stop,'rejected');assert.equal(out.state.time,60);assert.equal(out.state.revision,1);assert.equal(out.state.history.later,undefined);validate(out.state);
});
test('wrong actor and duplicate IDs fail before any action',()=>{
 const s=world(),a=step('one','wait-60');assert.throws(()=>runGmBatch(s,batch([a,a])),/invalid GM step/);assert.throws(()=>runGmBatch(s,batch([a,{...step('two','wait-60'),principal:'other'}])),/invalid player scope/);assert.equal(s.revision,0);
});
test('scene returns current location, options and status only when explicitly requested or materially necessary',()=>{
 const s=world(),v=compactScene(s,'a');assert.equal(v.location,'yard');assert.equal(v.revision,0);assert.ok(Array.isArray(v.options));assert.equal(v.status,undefined);assert.ok(compactScene(s,'a',{status:true}).status);
});

function durable(mode){
 let state=JSON.stringify(world()),revision=0,writes=0;
 return {read:async()=>({revision:String(revision),text:state}),writes:()=>writes,
  replace:async(r,b,a)=>{writes++;if(r!==String(revision)||b!==state||mode==='before')throw Error('conflict');state=a;revision++;if(mode==='after')throw Error('lost acknowledgement');}};
}
test('durable GM batch uses one conditional publication and rejects replay',async()=>{
 const p=durable(),b=batch([step('one','wait-60'),step('two','wait-120')]);
 const out=await executeGmBatch(p,b);assert.equal(out.time,180);assert.equal(p.writes(),1);
 const state=JSON.parse((await p.read()).text);validate(state);assert.equal(state.revision,2);assert.ok(state.history.one&&state.history.two);
 assert.equal((await executeGmBatch(p,b)).reason,'revision-or-replay');assert.equal(p.writes(),1);
});
test('GM readback accepts JSON formatting but rejects a different valid world at the same revision',async()=>{
 for(const changed of [false,true]){
  let text=JSON.stringify(world()),writes=0;
  const provider={read:async()=>({revision:String(writes),text}),replace:async(rev,before,after)=>{
   assert.equal(before,text);writes++;
   const n=JSON.parse(after);
   if(changed)n.actors.a.mana--;
   text=JSON.stringify(n,null,2);
  }};
  const result=executeGmBatch(provider,batch([step('one','wait-60')]));
  if(changed)await assert.rejects(result,/unconfirmed/);
  else assert.equal((await result).status,'committed');
  assert.equal(writes,1);
 }
});

test('uncertain acknowledgement is reconciled without rerunning a durable batch',async()=>{
 const p=durable('after'),out=await executeGmBatch(p,batch([step('one','wait-60')]));
 assert.equal(out.status,'committed');assert.equal(p.writes(),1);assert.equal(JSON.parse((await p.read()).text).time,60);
});
test('failed conditional publication never reports an unpersisted mechanical result',async()=>{
 const p=durable('before');await assert.rejects(executeGmBatch(p,batch([step('one','wait-60')])),/publication unconfirmed/);
 assert.equal(p.writes(),1);assert.equal(JSON.parse((await p.read()).text).revision,0);
});

for(const mode of ['grapple','surrender'])test('GM batch stops on an independent '+mode+' and retains a live physical encounter in the compact scene',async()=>{
 const s=world();s.world=emptyWorld('gm');
 const npc={controller:'world',location:'yard',mana:100,attribute:200,proficiency:2,knowledge:[],living:ordinaryHuman('Opponent'),agency:{personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[{id:'control',targetId:'control',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.actors.b=npc;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});}
 const grapple=mode==='grapple';
 s.targets.control={location:'yard',progress:0,context:{actorId:'b',description:'Physical encounter',dc:1,cost:grapple?1:0,seconds:grapple?5:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode,opponent:'a',requires:grapple?['grip','movement']:[],repeatable:true}};
 const first=step('one','wait-1');first.options.worldTurns=1;
 // Without the batch interruption, this later action would at best reject
 // on the restraint, or advance beyond the live surrender response.
 const b=batch([first,step('later','wait-60')]),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.equal(out.result.stop,'interruption');assert.equal(out.result.steps.length,1);
 assert.equal(out.state.revision,2);assert.equal(out.state.time,grapple?6:2);assert.equal(out.state.history.later,undefined);
 assert.equal(out.state.actors.a.living.health.hp,100);assert.equal(out.state.history.one.result.gameplayControl[0].mode,mode);
 const v=compactScene(out.state,'a');assert.deepEqual(v.status.windows.map(x=>x.kind),['combat-condition']);
 const full=compactScene(out.state,'a',{status:true});assert.deepEqual(v.status.windows[0],full.status.windows.find(x=>x.kind==='combat-condition'));
 validate(out.state);
 let text=JSON.stringify(s),revision=0,writes=0;
 const provider={read:async()=>({text,revision:String(revision)}),replace:async(r,b,a)=>{assert.equal(r,String(revision));assert.equal(b,text);text=a;revision++;writes++;}};
 assert.deepEqual(await executeGmBatch(provider,b),out.result);assert.deepEqual(JSON.parse(text),out.state);assert.equal(writes,1);
 assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');assert.equal(writes,1);
});

test('compact GM scenes honour requested panels and scene context without a redundant full-status flag',()=>{
 const s=world(),opening=JSON.stringify(s),snap={text:opening};
 for(const selection of [{records:['resources']},{records:['character','resources'],hidden:['character']},{records:[]},{scene:'combat'},{scene:'training'}]){
  const selected=compactScene(s,'a',selection),direct=inspectScene(snap,'alpha','player','a',selection);
  assert.deepEqual(selected.status,direct.status);assert.deepEqual(selected.options,direct.options);
  assert.equal(selected.revision,0);assert.equal(selected.time,0);
 }
 assert.equal(compactScene(s,'a',{scene:'combat',status:false}).status,undefined);
 const resources=compactScene(s,'a',{records:['resources']});
 assert.deepEqual(resources.status.windows.map(w=>w.kind),['resources']);
 assert.equal(resources.status.windows[0].rows.find(r=>r.label==='Mana').value,100);
 assert.equal(JSON.stringify(s),opening);
});

test('the GM can explore a manifestation before the first success without prescribing a form or spending a turn',()=>{
 const s=world(),before=JSON.stringify(s),training={scene:'training'};
 const guide=compactScene(s,'a',training).manifestationGuide;
 assert.ok(guide.reveal&&guide.play&&guide.growth);assert.equal(guide.repertoire,undefined);
 assert.equal(compactScene(s,'a',{manifestation:true}).manifestationGuide.reveal,guide.reveal);
 for(const selection of [{},{scene:'combat'},{...training,manifestation:false}])
  assert.equal(compactScene(s,'a',selection).manifestationGuide,undefined);
 assert.equal(inspectScene({text:before},'alpha','player','a',training).manifestationGuide,undefined);
 const design={name:'Thunderhead',principle:'A clap drives a shockwave from both palms.',responses:[{id:'clap',name:'Stormbreak',invoke:'missing'}]};
 const query=manifestation=>compactScene(s,'a',{manifestation}).manifestationGuide.preview;
 const request={discipline:'martial',design};
 assert.equal(query(request).ready,false);
 assert.equal(query({...request,discipline:'godhood'}).ready,false);
 assert.throws(()=>query({...request,actorId:'other'}),/invalid manifestation preview/);
 assert.throws(()=>query({...request,principal:'gm'}),/invalid manifestation preview/);
 assert.equal(JSON.stringify(s),before);
});

test('contextual GM authoring, disclosure and greeting share the ordinary batch and knowledge boundary',()=>{
 const s=world();s.world=emptyWorld('gm');s.world.entities.yard={kind:'settlement',name:'Crossing',summary:'A river trade settlement',links:[],revision:0};s.world.facts['fact-crossing']={entityId:'yard',text:'Households maintain the ferry.',kind:'fact',discovery:'narrative',revision:0};
 const author={principal:'gm',action:{requestId:'new-household',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{reed:{kind:'family',name:'Reed family',summary:'Ferry household',links:[{kind:'entity',id:'yard'}]}},families:{reed:{law:[]}},household:{family:'reed',location:'yard',context:['fact-crossing'],members:[{id:'reed-parent',name:'Ila Reed',age:40,gender:'woman',story:'A ferry worker who supports her family.',history:[{key:'private',age:25,text:'A private disagreement about the crossing.'}],knowledge:['fact-crossing']},{id:'reed-child',age:19,parents:['reed-parent'],story:'An adult child interested in trade.'}]}}}};
 const reveal={principal:'gm',action:{requestId:'meet-reed',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-reed-parent-biography']}}};
 const greet={principal:'player',action:{requestId:'greet-reed',campaignId:'alpha',rulesVersion:s.rulesVersion,actorId:'a',intent:'interact',targetId:'greet-reed-parent',inputs:{purpose:'converse',utterance:'Good morning.'}},options:{worldTurns:0}};
 const b=batch([author,reveal,greet]),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.equal(out.result.steps.length,3,JSON.stringify(out.result));assert.equal(out.state.time,60);assert.equal(out.state.revision,3);validate(out.state);
 const context=gmContext(out.state,'gm','a'),parent=context.people.find(p=>p.id==='reed-parent'),child=context.people.find(p=>p.id==='reed-child');
 assert.equal(parent.name,'Ila Reed');assert.deepEqual(child.kinship.parents,['reed-parent']);assert.ok(context.facts.some(f=>f.id==='fact-reed-parent-history-private'&&!f.knownToPlayer));assert.ok(context.facts.some(f=>f.id==='fact-reed-parent-biography'&&f.knownToPlayer));assert.ok(!compactScene(out.state,'a',{allFacts:true}).facts.some(f=>f.id==='fact-reed-parent-history-private'));
 assert.deepEqual(inspectGmContext({text:JSON.stringify(out.state)},'alpha','gm','a'),context);assert.throws(()=>gmContext(out.state,'player','a'),/unauthorized/);assert.equal(runGmBatch(out.state,b).state,out.state);
});

test('exact GM batch reconciliation confirms the committed prefix, never executes an absent suffix',()=>{
 const s=world();s.world=emptyWorld('gm');const b=batch([step('one','wait-60'),step('two','wait-0'),step('three','wait-60')]),out=runGmBatch(s,b),saved=JSON.stringify(out.state);
 const empty=reconcileGmBatch(s,b,'gm');assert.equal(empty.status,'unconfirmed');assert.equal(empty.committed,0);
 const r=reconcileGmBatch(out.state,b,'gm');assert.equal(r.status,'confirmed');assert.equal(r.committed,1);assert.equal(r.endRevision,1);assert.deepEqual(r.steps,out.result.steps.slice(0,1));assert.deepEqual(r.unconfirmedRequests,['two','three']);assert.equal(JSON.stringify(out.state),saved);
 assert.throws(()=>reconcileGmBatch(out.state,b,'player'),/unauthorized/);
 assert.throws(()=>reconcileGmBatch(out.state,{...b,expectedRevision:out.state.revision},'gm'),/commit unconfirmed/);
 assert.equal(JSON.stringify(out.state),saved);
 const changed=structuredClone(b);changed.steps[0].action.targetId='wait-120';assert.throws(()=>reconcileGmBatch(out.state,changed,'gm'));
 const options=structuredClone(b);options.steps[0].options.worldTurns=1;assert.throws(()=>reconcileGmBatch(out.state,options,'gm'));
 const later=runGmBatch(out.state,{...batch([step('other','wait-60')]),expectedRevision:1});assert.equal(later.state.revision,2);const old=reconcileGmBatch(later.state,b,'gm');assert.deepEqual(old.steps,r.steps);assert.equal(old.endRevision,1);assert.equal(old.currentRevision,2);
});

test('ordinary GM batch reconciliation retains revisions of actual independent follow-ups',()=>{
 const s=world();s.world=emptyWorld('gm');s.actors.b={controller:'world',location:'yard',mana:100,attribute:30,proficiency:1,knowledge:[],living:ordinaryHuman('Worker'),agency:{personality:{ambition:50,diligence:60,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'work',intent:'attempt',targetId:'npc-task',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.targets['npc-task']={location:'yard',progress:0,context:{actorId:'b',description:'Complete a personal task',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]}};
 const first=step('followup','wait-60');first.options.worldTurns=1;
 const b=batch([first,step('after-followup','wait-60')]),out=runGmBatch(s,b);
 assert.equal(out.result.stop,'complete');assert.equal(out.state.revision,3);assert.deepEqual(out.state.history.followup.result.gameplaySpan,{worldTurns:1,endRevision:2});
 const r=reconcileGmBatch(out.state,b,'gm');assert.equal(r.committed,2);assert.equal(r.endRevision,3);assert.deepEqual(r.steps,out.result.steps);validate(out.state);
 const old=structuredClone(out.state);delete old.history.followup.result.gameplaySpan;validate(old);assert.throws(()=>reconcileGmBatch(old,b,'gm'),/legacy gameplay receipt/);
});


test('GM contextual authoring, independent route clearance, and follow-on discovery remain playable in one ordinary workflow',()=>{
 const s=world();s.world=emptyWorld('gm');
 const worker={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Worker'),agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:30},relationships:{},goals:[{id:'clear',intent:'attempt',targetId:'clear',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 const author={principal:'gm',action:{requestId:'prepare-site',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{archive:{kind:'site',name:'Archive',summary:'An old archive',links:[]}},facts:{'fact-road':{entityId:'archive',text:'A blocked road leads to the archive.',kind:'fact',discovery:'narrative'},'fact-private':{entityId:'archive',text:'A private mark.',kind:'fact',discovery:'resolved'},'fact-inscription':{entityId:'archive',text:'An inscription records the founder.',kind:'fact',discovery:'resolved'}},actors:{b:worker},targets:{clear:{location:'yard',progress:0,context:{actorId:'b',description:'Clear the path',dc:1,cost:2,seconds:2,uses:1,requiresKnowledge:[],successFacts:['fact-private']}},finish:{location:'yard',progress:0,context:{actorId:'a',description:'Inspect the cleared site',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:['fact-road'],successFacts:['fact-inscription'],requiresCompletion:'clear'},opportunity:{intent:'attempt',motive:'growth',priority:50,knowledge:'fact-road',opensAt:0,closesAt:1000,uses:1}},road:{location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-road',requiresCompletion:'clear'}}}}}};
 const reveal={principal:'gm',action:{requestId:'disclose-road',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-road']}}};
 const setup=runGmBatch(s,batch([author,reveal]));assert.equal(setup.result.stop,'complete',JSON.stringify(setup.result));const n=setup.state;
 assert.equal(gmContext(n,'gm','a').contextualTasks,undefined);
 const privateContext=gmContext(n,'gm','a',{contextual:true});assert.equal(privateContext.contextualTasks.find(x=>x.id==='clear').progress,0);assert.ok(privateContext.facts.some(f=>f.id==='fact-private'&&!f.knownToPlayer));
 assert.throws(()=>gmContext(n,'player','a',{contextual:true}),/unauthorized/);
 const opening=compactScene(n,'a',{allFacts:true});assert.ok(!opening.options.some(x=>['road','finish'].includes(x.targetId)));assert.ok(!opening.facts.some(f=>f.id==='fact-private'));
 const wait=step('wait-clearance','wait-10');wait.options.worldTurns=1;
 const run={...batch([wait,step('later','wait-60')]),expectedRevision:n.revision};
 const out=runGmBatch(n,run);assert.equal(out.result.stop,'interruption',JSON.stringify(out.result));assert.equal(out.result.steps.length,1);assert.equal(out.state.history.later,undefined);assert.equal(out.state.targets.clear.progress,1);assert.ok(out.state.actors.b.knowledge.includes('fact-private'));assert.ok(!out.state.actors.a.knowledge.includes('fact-private'));
 const skipped=lockedGameplayOperation(n,{...wait.action,expectedRevision:n.revision},'player',{worldTurns:1,repeat:3,maxSeconds:120});
 assert.equal(skipped.result.activity.completed,1);assert.equal(skipped.result.activity.stop,'changed-circumstances');
 // The NPC's work must also return control when only the disclosed personal
 // inspection becomes feasible; there need not be a newly opened road.
 const taskOnly=structuredClone(n);delete taskOnly.targets.road;validate(taskOnly);
 const taskBatch=runGmBatch(taskOnly,run);assert.equal(taskBatch.result.stop,'interruption');assert.equal(taskBatch.result.steps.length,1);assert.equal(taskBatch.state.history.later,undefined);assert.equal(taskBatch.state.targets.clear.progress,1);
 assert.ok(compactScene(taskBatch.state,'a').options.some(x=>x.targetId==='finish'));assert.ok(!taskBatch.state.actors.a.knowledge.includes('fact-private'));
 assert.deepEqual(reconcileGmBatch(taskBatch.state,run,'gm').steps,taskBatch.result.steps);assert.equal(runGmBatch(taskBatch.state,run).state,taskBatch.state);
 const req={...wait.action,expectedRevision:taskOnly.revision},options={worldTurns:1,repeat:3,maxSeconds:120};
 const taskSkip=lockedGameplayOperation(taskOnly,req,'player',options);assert.equal(taskSkip.result.activity.completed,1);assert.equal(taskSkip.result.activity.stop,'changed-circumstances');assert.deepEqual(lockedGameplayOperation(taskSkip.state,req,'player',options),taskSkip);
 // A known task still requiring more mana than the actor possesses is not
 // a newly feasible opportunity, so it cannot halt the ordinary batch.
 const poor=structuredClone(taskOnly);poor.actors.a.mana=0;validate(poor);
 const unavailable=runGmBatch(poor,run);assert.equal(unavailable.result.stop,'complete');assert.equal(unavailable.result.steps.length,2);assert.equal(unavailable.state.targets.clear.progress,1);assert.ok(!compactScene(unavailable.state,'a').options.some(x=>x.targetId==='finish'));
 const hidden=structuredClone(taskOnly);hidden.actors.a.knowledge=[];
 const undisclosed=runGmBatch(hidden,run);assert.equal(undisclosed.result.stop,'complete');assert.equal(undisclosed.result.steps.length,2);assert.ok(!compactScene(undisclosed.state,'a',{allFacts:true}).facts.some(f=>f.id==='fact-private'));
 const scene=compactScene(out.state,'a',{allFacts:true});assert.ok(scene.options.some(x=>x.targetId==='road'));assert.ok(scene.options.some(x=>x.targetId==='finish'));assert.ok(!scene.facts.some(f=>f.id==='fact-private'));
 const finish={...step('inspect-site','finish'),action:{...step('inspect-site','finish').action,intent:'attempt'}},move={...step('enter-archive','road'),action:{...step('enter-archive','road').action,intent:'move'}};
 const next={...batch([finish,move]),expectedRevision:out.state.revision},done=runGmBatch(out.state,next);assert.equal(done.result.stop,'complete',JSON.stringify(done.result));assert.equal(done.state.actors.a.location,'archive');assert.ok(done.state.actors.a.knowledge.includes('fact-inscription'));assert.equal(done.state.actors.a.mana,96);assert.deepEqual(reconcileGmBatch(done.state,next,'gm').steps,done.result.steps);validate(done.state);
});


test('GM can portray a local independent NPC using the existing freeform combat owner and reconcile its actual batch receipt',async()=>{
 const s=world();s.world=emptyWorld('gm');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:80,living:ordinaryHuman('Independent challenger'),agency:{personality:{ambition:10,diligence:50,caution:90,compassion:60,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:5,nextAt:100}}};
 for(const id of ['a','b'])Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});
 s.actors.a.attribute=14;
 s.targets.known={location:'yard',progress:0,context:{actorId:'b',description:'Known opponent',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:2,damageKind:'kinetic',repeatable:true}};
 validate(s);
 const composition={unarmed:{opponent:'a',tempo:'quick'}},before=JSON.stringify(s);
 const preview=inspectCombatComposition(s,'b','gm',composition);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);
 assert.throws(()=>inspectCombatComposition(s,'b','player',composition),/unauthorized/);
 assert.equal(inspectCombatComposition(s,'b','gm',{unarmed:{opponent:'unknown',tempo:'quick'}}).ready,false);
 const action={requestId:'npc-composed',campaignId:s.campaignId,actorId:'b',rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:preview.intent,targetId:preview.targetId,inputs:preview.inputs};
 assert.equal(resolve(s,action,'player').result.reason,'unauthorized');assert.equal(resolve(s,action,'world').result.reason,'npc-autonomous');
 const empty=structuredClone(s);empty.actors.b.living.health.stamina=0;assert.equal(inspectCombatComposition(empty,'b','gm',composition).ready,false);
 const forged={...action,targetId:'known'};assert.equal(resolve(s,forged,'gm').result.reason,'composition-capability');
 const b=batch([{principal:'gm',action},step('after-combat','wait-60')]);
 const out=runGmBatch(s,b);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.stop,'interruption');assert.equal(out.result.steps.length,1);assert.equal(out.state.history['after-combat'],undefined);
 const receipt=out.state.history[action.requestId].result;assert.equal(receipt.npcAction.targetId,preview.targetId);assert.equal(receipt.combat.opponent,'a');assert.equal(receipt.success,true);assert.ok(out.state.actors.a.living.health.hp<s.actors.a.living.health.hp);assert.ok(out.state.actors.b.living.health.stamina<s.actors.b.living.health.stamina);assert.equal(out.state.actors.b.controller,'world');assert.equal(out.state.time,preview.seconds);validate(out.state);
 assert.deepEqual(resolve(out.state,action,'gm').result,receipt);assert.equal(runGmBatch(out.state,b).state,out.state);
 const recon=reconcileGmBatch(out.state,b,'gm');assert.equal(recon.committed,1);assert.deepEqual(recon.steps[0].npcAction,receipt.npcAction);assert.equal(recon.endRevision,1);
 const remote=structuredClone(s);remote.actors.b.location='away';const blocked=runGmBatch(remote,b);assert.equal(blocked.result.steps[0].reason,'npc-scene-access');assert.equal(blocked.state,remote);
 // The same GM can choose the registered action without reauthoring
 // its magnitude or wrapping it in an unrelated composition.
 const {inspectNpcCombatPreparation}=await import('./engine.mjs');
 const read=inspectNpcCombatPreparation(s,'b','gm'),known=read.combatOptions.find(x=>x.targetId==='known');
 assert.ok(known?.ready,JSON.stringify(read));assert.equal(known.opponent,'a');assert.equal(known.seconds,2);
 assert.equal(JSON.stringify(s),before);
 const registered={...action,requestId:'npc-registered',targetId:'known'};delete registered.inputs;
 assert.equal(resolve(s,registered,'player').result.reason,'unauthorized');
 assert.equal(resolve(s,registered,'world').result.reason,'npc-autonomous');
 const registeredBatch=batch([{principal:'gm',action:registered},step('later-registered','wait-60')]),chosen=runGmBatch(s,registeredBatch);
 assert.equal(chosen.result.status,'committed',JSON.stringify(chosen.result));assert.equal(chosen.result.stop,'interruption');
 assert.equal(chosen.state.history['later-registered'],undefined);
 const actual=chosen.state.history[registered.requestId].result;
 assert.equal(actual.npcAction.targetId,'known');assert.equal(actual.combat.opponent,'a');
 assert.equal(chosen.state.time,s.time+known.seconds);
 assert.equal(chosen.state.actors.b.mana,s.actors.b.mana+actual.manaDelta);
 assert.equal(chosen.state.actors.a.living.health.hp,s.actors.a.living.health.hp-actual.combat.damage);
 assert.deepEqual(reconcileGmBatch(chosen.state,registeredBatch,'gm').steps,chosen.result.steps);
 assert.equal(runGmBatch(chosen.state,registeredBatch).state,chosen.state);
 const unknown=structuredClone(s);unknown.targets.known.context.requiresKnowledge=['fact-unlearned-attack'];
 // This fact belongs to the world, not the NPC's disclosed repertoire.
 unknown.world.entities.manual={kind:'object',name:'Manual',summary:'A withheld method',links:[],revision:0};
 unknown.world.facts['fact-unlearned-attack']={entityId:'manual',text:'An undisclosed method.',kind:'fact',discovery:'narrative',revision:0};
 validate(unknown);
 assert.equal(inspectNpcCombatPreparation(unknown,'b','gm').combatOptions.some(x=>x.targetId==='known'),false);
 assert.equal(resolve(unknown,registered,'gm').result.reason,'unauthorized');
 const noInputs={...action,requestId:'missing-composition'};delete noInputs.inputs;
 assert.equal(resolve(out.state,{...noInputs,expectedRevision:out.state.revision},'gm').result.reason,'unauthorized');
 validate(chosen.state);

});

test('GM can portray an independent local researcher, then share route knowledge and explore without learning private findings',async()=>{
 const s=world();s.world=emptyWorld('gm');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-method'],living:ordinaryHuman('Researcher'),agency:{personality:{ambition:60,diligence:80,caution:30,compassion:50,sociability:40},relationships:{},goals:[{id:'visit',targetId:'enter',intent:'move',motive:'growth',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:['fact-route'],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.world.entities.archive={kind:'site',name:'Archive',summary:'A sealed archive',links:[],revision:0};
 for(const [key,text,discovery] of [['fact-method','A known analytical method','narrative'],['fact-route','The surveyed passage is safe to enter','resolved'],['fact-finding','Private research finding','resolved'],['fact-inscription','Inscription inside the archive','resolved']])s.world.facts[key]={entityId:'archive',kind:'fact',text,discovery,revision:0};
 s.goods={items:{sample:{name:'Analysis sample',kind:'material'},fragment:{name:'Recovered fragment',kind:'relic'}},stocks:{a:{},b:{sample:1},archive:{fragment:1}},recipes:{}};
 s.targets.research={location:'yard',progress:0,context:{description:'Analyse the locking mechanism',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:['fact-method'],successFacts:['fact-finding','fact-route'],research:{tools:{},samples:{sample:1}}}};
 s.targets.enter={location:'yard',progress:0,travel:{to:'archive',seconds:10,cost:1,knowledge:'fact-route',concealed:true}};
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
 s.targets['archive-rest']={location:'archive',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:360,uses:1,manaRecovery:{amount:5,ceiling:100}}};
 s.targets.record={location:'archive',progress:0,context:{actorId:'a',description:'Read the inscription',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:['fact-route'],successFacts:['fact-inscription']}};
 s.targets.salvage={location:'archive',progress:0,goods:{kind:'gather',item:'fragment',vendor:'archive',quantity:1,price:0,cost:1,seconds:5,dc:0,uses:1,requiresKnowledge:['fact-inscription']}};
 validate(s);
 const research={requestId:'research-local',campaignId:'alpha',actorId:'b',rulesVersion:s.rulesVersion,expectedRevision:0,intent:'attempt',targetId:'research'};
 const direct=resolve(s,research,'gm');assert.equal(direct.result.status,'committed',JSON.stringify(direct.result));assert.ok(direct.result.success);assert.equal(resolve(s,research,'player').result.reason,'unauthorized');
 const enter={...step('explore','enter'),action:{...step('explore','enter').action,intent:'move'}};
 const b=batch([{principal:'gm',action:research}]);assert.ok(!compactScene(s,'a').options.some(x=>x.targetId==='enter'));
 const out=runGmBatch(s,b);assert.equal(out.result.stop,'complete',JSON.stringify(out.result));assert.equal(out.result.steps.length,1);assert.deepEqual(out.state,direct.state);assert.equal(out.state.actors.b.mana,98);assert.equal(out.state.goods.stocks.b.sample,undefined);assert.ok(out.state.actors.b.knowledge.includes('fact-finding'));assert.ok(!out.state.actors.a.knowledge.includes('fact-finding'));assert.equal(out.state.history.explore,undefined);
 assert.deepEqual(reconcileGmBatch(out.state,b,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,b).state,out.state);
 assert.ok(!compactScene(out.state,'a').options.some(x=>x.targetId==='enter'));
 const ask={principal:'player',action:{...step('ask-route','greet').action,intent:'interact',inputs:{purpose:'ask',topic:'fact-route',utterance:'Did you discover a safe entrance?'}},options:{worldTurns:0}};
 const asked=runGmBatch(out.state,{...batch([ask]),expectedRevision:out.state.revision});assert.equal(asked.result.steps[0].social.outcome,'shared');assert.ok(asked.state.actors.a.knowledge.includes('fact-route'));assert.ok(!asked.state.actors.a.knowledge.includes('fact-finding'));assert.ok(compactScene(asked.state,'a').options.some(x=>x.targetId==='enter'));
 // The independent researcher may depart deliberately rather than wait
 // for the autonomous scheduler. The player decides whether to follow.
 {
  const {inspectNpcCombatPreparation}=await import('./engine.mjs');
  const start=asked.state,original=JSON.stringify(start),route=inspectNpcCombatPreparation(start,'b','gm').travelOptions.find(x=>x.targetId==='enter');
  assert.ok(route,JSON.stringify(inspectNpcCombatPreparation(start,'b','gm')));assert.equal(route.to,'archive');assert.equal(route.seconds,10);
  assert.equal(JSON.stringify(start),original);
  const depart={...enter.action,actorId:'b',requestId:'researcher-departs',expectedRevision:start.revision};
  assert.equal(resolve(start,depart,'player').result.reason,'unauthorized');
  assert.equal(resolve(start,depart,'world').result.reason,'npc-autonomous');
  const unknown=structuredClone(start);unknown.actors.b.knowledge=unknown.actors.b.knowledge.filter(k=>k!=='fact-route');
  assert.equal(inspectNpcCombatPreparation(unknown,'b','gm').travelOptions.some(x=>x.targetId==='enter'),false);
  assert.equal(resolve(unknown,depart,'gm').result.reason,'unauthorized');
  const depleted=structuredClone(start);depleted.actors.b.mana=0;
  assert.equal(inspectNpcCombatPreparation(depleted,'b','gm').travelOptions.some(x=>x.targetId==='enter'),false);
  assert.equal(resolve(depleted,depart,'gm').state,depleted);
  const retreat={...batch([{principal:'gm',action:depart},enter]),expectedRevision:start.revision};
  const left=runGmBatch(start,retreat);
  assert.equal(left.result.status,'committed',JSON.stringify(left.result));assert.equal(left.result.stop,'interruption');assert.equal(left.result.steps.length,1);
  assert.equal(left.state.history[enter.action.requestId],undefined);
  assert.equal(left.state.actors.b.location,'archive');assert.equal(left.state.actors.a.location,'yard');
  assert.equal(left.state.actors.b.mana,start.actors.b.mana-1);assert.equal(left.state.time,start.time+route.seconds);
  assert.equal(left.state.actors.b.controller,'world');assert.deepEqual(left.state.actors.a,start.actors.a);
  assert.equal(left.state.history[depart.requestId].result.movement.to,'archive');
  assert.deepEqual(reconcileGmBatch(left.state,retreat,'gm').steps,left.result.steps);
  const later={...batch([enter]),expectedRevision:left.state.revision};
  const followed=runGmBatch(left.state,later);assert.equal(followed.result.status,'committed',JSON.stringify(followed.result));
  assert.equal(followed.state.actors.a.location,'archive');assert.equal(followed.state.actors.b.location,'archive');
  assert.ok(!followed.state.actors.a.knowledge.includes('fact-finding'));validate(followed.state);
  const reunited=followed.state,pre=JSON.stringify(reunited);
  const rest=inspectNpcCombatPreparation(reunited,'b','gm').restOptions.find(x=>x.targetId==='archive-rest');
  assert.ok(rest,JSON.stringify(inspectNpcCombatPreparation(reunited,'b','gm')));assert.equal(rest.recovery.mana,3);assert.equal(rest.seconds,360);
  assert.equal(JSON.stringify(reunited),pre);
  const restAction={...depart,requestId:'researcher-rests',intent:'rest',targetId:rest.targetId,expectedRevision:reunited.revision};
  assert.equal(resolve(reunited,restAction,'player').result.reason,'unauthorized');
  const recoveryBatch={...batch([{principal:'gm',action:restAction}]),expectedRevision:reunited.revision};
  const rested=runGmBatch(reunited,recoveryBatch);
  assert.equal(rested.result.status,'committed',JSON.stringify(rested.result));assert.equal(rested.state.time,reunited.time+rest.seconds);
  assert.equal(rested.state.actors.b.mana,100);assert.deepEqual(rested.state.actors.a,reunited.actors.a);
  assert.equal(rested.state.history[restAction.requestId].result.health.manaDelta,3);
  assert.equal(inspectNpcCombatPreparation(rested.state,'b','gm').restOptions.some(x=>x.targetId===rest.targetId),false);
  assert.deepEqual(reconcileGmBatch(rested.state,recoveryBatch,'gm').steps,rested.result.steps);
  assert.equal(runGmBatch(rested.state,recoveryBatch).state,rested.state);
  assert.ok(!rested.state.actors.a.knowledge.includes('fact-finding'));validate(rested.state);

 }

 const action=(id,intent,targetId)=>({principal:'player',action:{...step(id,targetId).action,intent},options:{worldTurns:0}});
 const next={...batch([enter,action('record-inscription','attempt','record'),action('take-fragment','gather','salvage')]),expectedRevision:asked.state.revision};
 const done=runGmBatch(asked.state,next);assert.equal(done.result.stop,'complete',JSON.stringify(done.result));assert.equal(done.state.actors.a.location,'archive');assert.equal(done.state.goods.stocks.a.fragment,1);assert.equal(done.state.goods.stocks.archive.fragment,undefined);assert.ok(done.state.actors.a.knowledge.includes('fact-inscription'));assert.ok(!compactScene(done.state,'a',{allFacts:true}).facts.some(x=>x.id==='fact-finding'));assert.deepEqual(reconcileGmBatch(done.state,next,'gm').steps,done.result.steps);validate(done.state);
 // Once the researcher has moved, the old exact receipt still belongs to
 // its original scene. Reconciliation must not re-run today's locality gate.
 const follow=resolve(done.state,{...research,requestId:'researcher-visits',expectedRevision:done.state.revision,intent:'npc-turn',targetId:'b'},'world');assert.equal(follow.result.status,'committed',JSON.stringify(follow.result));assert.equal(follow.state.actors.b.location,'archive');
 assert.deepEqual(reconcileGmBatch(follow.state,b,'gm').steps,out.result.steps);
 assert.throws(()=>reconcileGmBatch(follow.state,batch([{principal:'gm',action:{...research,targetId:'record'}}]),'gm'),/unconfirmed/);validate(follow.state);
 const remote=structuredClone(s);remote.actors.a.location='archive';const refused=runGmBatch(remote,b);assert.equal(refused.result.steps[0].reason,'npc-scene-access');assert.equal(refused.state,remote);
 const invalid=batch([{principal:'gm',action:{...research,targetId:'salvage',intent:'gather'}}]);const rejected=runGmBatch(s,invalid);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 // The trusted durable provider commits the independently selected action once.
 let snapshot=JSON.stringify(s),writes=0;const provider={read:async()=>({text:snapshot,revision:String(writes)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,snapshot);snapshot=after;writes++;}};
 assert.deepEqual(await executeGmBatch(provider,b),out.result);assert.equal(writes,1);assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');assert.equal(writes,1);
});

test('GM scene opens the authorised native-chat personal record with one read-only selection',()=>{
 const s=world(),before=JSON.stringify(s),selection={records:['personal']},out=compactScene(s,'a',selection);
 assert.equal(out.status.personalRecord.title,'Traveller');
 assert.ok(out.status.personalRecord.sections.some(x=>x.title==='Identity'&&x.records.includes('character')));
 assert.ok(!out.status.windows.some(w=>w.kind==='resources'));
 assert.deepEqual(out.status,inspectScene({text:before},'alpha','player','a',selection).status);
 assert.equal(compactScene(s,'a').status,undefined);
 assert.equal(compactScene(s,'a',{...selection,hidden:['character']}).status.personalRecord,undefined);
 assert.equal(out.revision,0);assert.equal(out.time,0);assert.equal(JSON.stringify(s),before);
});


test('GM authoring rejection retains the definition diagnostic without committing an action',()=>{
 const s=world();s.world=emptyWorld('gm');const action={requestId:'bad-definition',campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{'invalid-site':{kind:'site',name:'',summary:'Incomplete authoring',links:[]}}}};
 const direct=resolve(s,{...action,expectedRevision:s.revision},'gm');assert.equal(direct.result.reason,'world-definition');assert.ok(direct.result.detail);
 const b={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'gm',action},step('after-invalid','wait-60')]};
 const result=runGmBatch(s,b);assert.equal(result.state,s);assert.equal(result.result.stop,'rejected');assert.equal(result.result.steps.length,1);assert.equal(result.result.steps[0].detail,direct.result.detail);assert.equal(s.history['after-invalid'],undefined);
});

// Ordinary beginnings in actual current-law worlds: the GM presents
// choices, never substitutes invented skill, stock or spirit consent.
test('GM-led native beginnings: a spatial traveller, a Genesis market visit and an independently perceived spirit',async ctx=>{
 const {createStartingWorld}=await import('./starting-world.mjs');
 const {currentRulesReason}=await import('./engine.mjs');
 const results=[];
 const make=(discipline,region)=>{
  let s=createStartingWorld({campaignId:'gm-scene-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
  assert.equal(currentRulesReason(s),null);
  // Disposable opening aptitude fixture: the same high attribute used by
  // the existing native journey tests, before any action is resolved.
  s.actors.a.attribute=100;validate(s);
  return {get state(){return s;},act(intent,targetId,expectedSuccess=true,actorId='a',principal='player'){
   const before=s,action={requestId:'journey-'+s.revision+'-'+targetId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId,intent,targetId,expectedRevision:s.revision};
   const b={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal,action,...(actorId==='a'?{options:{worldTurns:0}}:{})}]};
   const out=runGmBatch(s,b);
   if(!expectedSuccess){assert.equal(out.result.status,'rejected',JSON.stringify({targetId,result:out.result}));assert.equal(out.state,s);return out.result.steps[0];}
   assert.equal(out.result.status,'committed',JSON.stringify({targetId,result:out.result}));s=out.state;const receipt=s.history[action.requestId].result;assert.equal(receipt.success,true,JSON.stringify(receipt));assert.ok(s.time>before.time);assert.equal(reconcileGmBatch(s,b,'gm').committed,1);assert.equal(runGmBatch(s,b).state,s);
   results.push({discipline,actorId,targetId,intent,seconds:s.time-before.time,revision:s.revision,mana:receipt.manaDelta,dimensional:receipt.dimensional,genesis:receipt.transmutation,covenant:receipt.covenant,goods:receipt.goods,location:s.actors.a.location});
   return receipt;
  }};
 };
 // A travelling practitioner can continue bodily lattice work at an
 // established recovery site, but has not earned passage or orientation.
 const spatial=make('dimensional','asteria');
 spatial.act('attempt','spatial-orient',false);
 spatial.act('cultivate-dimensional','spatial-awaken');spatial.act('cultivate-dimensional','spatial-axis-1');
 spatial.act('move','road-asteria-valedorn');spatial.act('cultivate-dimensional','spatial-recover-valedorn');
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const axis=nativeProgressionOptions(spatial.state,'a','player').find(x=>x.intent==='cultivate-dimensional'&&x.kind==='open-position'&&x.subject==='axis-2');assert.ok(axis);
 spatial.act(axis.intent,axis.targetId);assert.ok(spatial.state.dimensional.a.open.includes('axis-2'));assert.equal(spatial.state.dimensional.a.proofs.length,1);
 spatial.act('cultivate-dimensional','spatial-attune-asteria',false);
 // A Genesis student's choice to obtain ordinary food has a real economic
 // consequence, followed by metabolic consumption and native expenditure.
 const genesis=make('transmutation','elaris');
 genesis.act('attempt','genesis-perceive');genesis.act('cultivate-transmutation','genesis-nourish',false);
 const coin=genesis.state.economy.balances.a;
 genesis.act('buy','buy-genesis-nutrient-fruit');assert.ok(genesis.state.economy.balances.a<coin);
 genesis.act('cultivate-transmutation','genesis-nourish');assert.equal(genesis.state.goods.stocks.a['genesis-nutrient-fruit'],undefined);
 const metabolic=genesis.state.transmutation.a.metabolic;
 genesis.act('cultivate-transmutation','genesis-charge');assert.ok(genesis.state.transmutation.a.metabolic<metabolic);assert.ok(genesis.state.transmutation.a.gcu>0);
 genesis.act('cultivate-transmutation','genesis-attune',false);
 // A spirit is an independent person, not a reward for the student's
 // perception. The student cannot select the spirit's offering as their own.
 const covenant=make('covenant','elaris');
 covenant.act('cultivate-covenant','root-perceive');assert.equal(covenant.state.covenant.a.perceived,'root-echo');
 covenant.act('cultivate-covenant','root-offer-player-song',false);covenant.act('cultivate-covenant','root-receive-song',false);
 covenant.act('cultivate-covenant','root-player-seal',false);assert.equal(covenant.state.covenantPacts['root-player-pact'].state,undefined);
 covenant.act('cultivate-covenant','root-resonate');covenant.act('cultivate-covenant','root-communication');assert.equal(covenant.state.covenant.a.proofs.length,1);assert.equal(covenant.state.spiritMessages?.a,undefined);
 // Syll independently offers the actual teaching once perceived. A
 // willing spirit does not eliminate the student's native readiness gates.
 const song=covenant.state.targets['root-offer-player-song'].covenant.fact;
 assert.ok(!covenant.state.actors.a.knowledge.includes(song));
 // Syll is enrolled at genesis, not automatically attained. The existing
 // perceive-self goal must resolve before any independent native teaching.
 if(!covenant.state.covenant['root-echo'].proofs.length)covenant.act('cultivate-covenant','root-perceive',true,'root-echo','gm');
 assert.ok(covenant.state.covenant['root-echo'].proofs.includes('perception'));
 covenant.act('cultivate-covenant','root-offer-player-song',true,'root-echo','gm');
 const offered=covenant.state.spiritMessages.a;assert.equal(offered.spirit,'root-echo');assert.equal(offered.fact,song);assert.ok(offered.until>covenant.state.time);
 assert.ok(!covenant.state.actors.a.knowledge.includes(song));covenant.act('cultivate-covenant','root-receive-song',false);
 assert.equal(covenant.state.spiritMessages.a.fact,song);assert.deepEqual(covenant.state.covenant.a.proofs,['perception']);
 // The witness can read the distinct proposed terms, but neither a public
 // agreement nor an offered lesson has bound either party to a pact.
 covenant.act('attempt','root-inspect-terms');assert.ok(covenant.state.actors.a.knowledge.includes('fact-root-player-pact'));
 covenant.act('cultivate-covenant','root-player-seal',false);assert.equal(covenant.state.covenantPacts['root-player-pact'].state,undefined);
 assert.ok(!covenant.state.actors.a.knowledge.includes(song));
 for(const h of [spatial,genesis,covenant])validate(h.state);
 ctx.diagnostic(JSON.stringify({scene:'Native beginnings',actions:results,ending:{spatial:spatial.state.actors.a.location,genesisCoins:genesis.state.economy.balances.a,genesisGCU:genesis.state.transmutation.a.gcu,covenantProofs:covenant.state.covenant.a.proofs,spiritTeaching:covenant.state.spiritMessages.a,spiritConsent:covenant.state.covenantPacts['root-player-pact'].state??null}}));
});


// A local workshop encounter: a portable circuit is a real independently
// owned object. Neither speech nor a GM description transfers it or fills it.
test('GM-led lantern commission: a Runic artisan demonstrates, offers and transfers a working finite artifact',async ctx=>{
 const {heritageFoundation}=await import('./starting-world-heritage.mjs');
 const {currentRulesReason}=await import('./engine.mjs');
 const {decodeCurrent}=await import('./cloud-adapter.mjs');
 let s=world();s.world=emptyWorld('gm');s.actors.a.attribute=100;
 const law='foundation-runic',site='lantern',pattern='lantern-circuit',notice='fact-lantern',privateFact='fact-lantern-maker',discovery='fact-lantern-inspection';
 const foundation=heritageFoundation({progressionDifficulty:'high'});
 const entity=(kind,name,summary,links=[])=>({kind,name,summary,links});
 const fact=(entityId,text,discovery='narrative')=>({entityId,text,kind:'fact',discovery});
 const author=inputs=>{const action={requestId:'lantern-author-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};const o=runGmBatch(s,{...batch([{principal:'gm',action}]),expectedRevision:s.revision});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);};
 author({items:foundation.items,runicLaws:foundation.runicLaws});
 const task=(actorId,description,successFacts)=>({location:'yard',progress:0,context:{actorId,description,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[notice],successFacts},runicUse:{site,application:'illuminate'}});
 const rite=(kind,extra={})=>({location:'yard',progress:0,runic:{law,kind,subject:site,seconds:2,dc:1,...extra}});
 author({entities:{artisan:entity('person','Ila Flint','A practical lantern maker with established Runic training.',[{kind:'actor',id:'artisan'}]),[site]:entity('object','Wayfarer lantern','An independently owned core-fed illumination circuit.',[{kind:'actor',id:'artisan'}])},facts:{'fact-artisan':fact('artisan','Ila has long worked with powered inscriptions.'),[notice]:fact(site,'A portable lantern may illuminate the dark inspection marks.'),[privateFact]:fact(site,'The maker privately notes a small flaw in her original lettering.','resolved'),[discovery]:fact(site,'The lantern illuminates the old inspection marks.','resolved')},actors:{artisan:{controller:'world',location:'yard',mana:100,attribute:80,proficiency:4,knowledge:['fact-artisan',notice],living:ordinaryHuman('Ila Flint'),agency:{personality:{ambition:60,diligence:80,caution:65,compassion:55,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}}},lifecycles:{artisan:{ageSeconds:40*31536000}},runicPatterns:{[pattern]:{law,name:'Wayfarer lantern circuit',glyphs:['thermal-warm','light-illuminate'],material:'continental-inscription-plate',core:'continental-inscription-core'}},runicSites:{[site]:{location:'yard',pattern,portable:true}},runicEnroll:{artisan:{law,talent:'B',focus:'glyph-comprehension'}},historicalAttainment:{artisan:{fact:'fact-artisan',native:{runic:{order:6,learnedPatterns:[pattern],inscriptions:{[site]:{integrity:20,charge:20}}}}}},targets:{'show-lantern':task('artisan','Demonstrate the lantern and inspect the maker mark',[privateFact]),'offer-lantern':rite('offer-artifact',{other:'a'}),'accept-lantern':rite('accept-artifact'),'inspect-lantern':task('a','Illuminate the inspection marks',[discovery]),'retain-lantern':task('artisan','Attempt a further use of the lantern',[])}});
 const reveal={principal:'gm',action:{requestId:'lantern-disclosure',campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[notice]}}};const learned=runGmBatch(s,{...batch([reveal]),expectedRevision:s.revision});assert.equal(learned.result.status,'committed');s=learned.state;assert.equal(currentRulesReason(s),null);
 const trace=[];
 function act(actorId,intent,targetId,allowed=true){const before=s,action={requestId:'lantern-'+s.revision+'-'+targetId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId,intent,targetId},b={...batch([{principal:actorId==='a'?'player':'gm',action,...(actorId==='a'?{options:{worldTurns:0}}:{})}]),expectedRevision:s.revision};const o=runGmBatch(s,b);if(!allowed){assert.equal(o.result.status,'rejected',JSON.stringify(o.result));assert.equal(o.state,s);return;}assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);const r=s.history[action.requestId].result;assert.equal(r.success,true,JSON.stringify(r));assert.equal(reconcileGmBatch(s,b,'gm').committed,1);assert.equal(runGmBatch(s,b).state,s);trace.push({actorId,targetId,elapsed:s.time-before.time,owner:s.runicArtifacts[site].owner,charge:s.runicArtifacts[site].charge,integrity:s.runicArtifacts[site].integrity,mana:r.manaDelta,runeUse:r.runeUse,runicCultivation:r.runicCultivation});return r;}
 act('a','attempt','inspect-lantern',false);act('a','cultivate-runic','accept-lantern',false);
 const charge=s.runicArtifacts[site].charge;const demonstrated=act('artisan','attempt','show-lantern');assert.ok(demonstrated.runeUse.chargeDelta<0);assert.ok(s.runicArtifacts[site].charge<charge);assert.ok(s.actors.artisan.knowledge.includes(privateFact));assert.ok(!s.actors.a.knowledge.includes(privateFact));
 const offeredCharge=s.runicArtifacts[site].charge;act('artisan','cultivate-runic','offer-lantern');assert.equal(s.runicArtifacts[site].owner,'artisan');act('a','attempt','inspect-lantern',false);
 act('a','cultivate-runic','accept-lantern');assert.equal(s.runicArtifacts[site].owner,'a');assert.equal(s.runicArtifacts[site].creator,'artisan');assert.equal(s.runicArtifacts[site].charge,offeredCharge);
 act('artisan','attempt','retain-lantern',false);const mana=s.actors.a.mana;act('a','attempt','inspect-lantern');assert.equal(s.actors.a.mana,mana);assert.ok(s.runicArtifacts[site].charge<offeredCharge);assert.ok(s.actors.a.knowledge.includes(discovery));assert.ok(!s.actors.a.knowledge.includes(privateFact));assert.equal(s.runic?.a,undefined);assert.deepEqual(decodeCurrent(JSON.stringify(s),s.campaignId),s);
 ctx.diagnostic(JSON.stringify({scene:'Wayfarer lantern',trace,ending:{time:s.time,artifact:s.runicArtifacts[site],knowledge:s.actors.a.knowledge}}));
});

test('GM-led shrine encounter: independent patron refusal, recipient choice and finite sacred intercession',async ctx=>{
 const {divineFoundation}=await import('./starting-world-divine.mjs');
 const {currentRulesReason}=await import('./engine.mjs');
 const {decodeCurrent}=await import('./cloud-adapter.mjs');
 let s=world();s.world=emptyWorld('gm');s.actors.a.attribute=100;
 const law='foundation-mysticism',site='threshold-shrine',notice='fact-threshold-shrine',record='fact-blessed-inspection';
 const entity=(kind,name,summary,links=[])=>({kind,name,summary,links});
 const fact=(entityId,text,discovery='narrative')=>({entityId,text,kind:'fact',discovery});
 const foundation=divineFoundation({batch:()=>({entities:{},facts:{}}),entity,fact},{progressionDifficulty:'high'});
 const author=inputs=>{const action={requestId:'shrine-author-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};const o=runGmBatch(s,{...batch([{principal:'gm',action}]),expectedRevision:s.revision});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);};
 author({mysticismLaws:foundation.mysticismLaws});
 const actor=(name,knowledge,origin)=>{const living=ordinaryHuman(name);if(origin)living.origin=origin;return {controller:'world',location:'yard',mana:100,attribute:80,proficiency:4,knowledge,living,agency:{personality:{ambition:50,diligence:80,caution:65,compassion:70,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};};
 // A visiting embodied deity and an experienced local priest share this
 // scene. The GM chooses their independent replies, never a free blessing.
 const rite=(kind,extra={})=>({location:'yard',progress:0,mysticism:{law,site,kind,seconds:3,dc:1,...extra}});
 const use=()=>({location:'yard',progress:0,context:{actorId:'a',description:'Use the received sacred insight to inspect the threshold',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[notice],successFacts:[record]},mysticismUse:{law,site}});
 author({entities:{patron:entity('person','Aureth','An independently visiting traditional deity.',[{kind:'actor',id:'patron'}]),priest:entity('person','Sera Holt','An experienced minister of the threshold shrine.',[{kind:'actor',id:'priest'}]),[site]:entity('sacred-site','Threshold shrine','A site of voluntary sacred petitions.')},facts:{'fact-patron':fact('patron','Aureth is a traditional divine inhabitant.'),'fact-priest':fact('priest','Sera has attained the fourth Consecration.'),[notice]:fact(site,'The shrine allows voluntary intercession with independent patron approval.'),[record]:fact(site,'The threshold inscription is recorded through the received sacred insight.','resolved')},actors:{patron:actor('Aureth',['fact-patron',notice],'divine'),priest:actor('Sera Holt',['fact-priest',notice])},lifecycles:{patron:{ageSeconds:180*31536000},priest:{ageSeconds:42*31536000}},divinities:{patron:{origin:'traditional'}},mysticismSites:{[site]:{law,patron:'patron',location:'yard',fact:notice}},mysticismEnroll:{priest:{law,talent:{group:'sacred',disciplines:['mysticism'],profile:'B'},focus:'liturgy'}},historicalAttainment:{priest:{fact:'fact-priest',native:{mysticism:{consecration:4,site,charge:18}}}},targets:{'petition':rite('petition',{purpose:'intercession',beneficiary:'a'}),'answer':rite('answer',{subject:'priest'}),'decline':rite('decline',{subject:'priest'}),'offer':rite('offer-intercession'),'accept':rite('accept-intercession'),'refuse':rite('decline-intercession'),'blessed-inspection':use()}});
 const reveal={principal:'gm',action:{requestId:'shrine-disclosure',campaignId:s.campaignId,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[notice]}}};const learned=runGmBatch(s,{...batch([reveal]),expectedRevision:s.revision});assert.equal(learned.result.status,'committed');s=learned.state;assert.equal(currentRulesReason(s),null);
 const trace=[];
 function act(actorId,intent,targetId,allowed=true){const before=s,action={requestId:'shrine-'+s.revision+'-'+targetId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId,intent,targetId},b={...batch([{principal:actorId==='a'?'player':'gm',action,...(actorId==='a'?{options:{worldTurns:0}}:{})}]),expectedRevision:s.revision};const o=runGmBatch(s,b);if(!allowed){assert.equal(o.result.status,'rejected',JSON.stringify(o.result));assert.equal(o.state,s);return;}assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);const r=s.history[action.requestId].result;assert.equal(r.success,true,JSON.stringify(r));assert.equal(reconcileGmBatch(s,b,'gm').committed,1);assert.equal(runGmBatch(s,b).state,s);trace.push({actorId,targetId,elapsed:s.time-before.time,request:s.mysticismRequests?.priest?.status,blessing:s.mysticismBlessings?.a?.status,charge:s.mysticism.priest.charge,mana:r.manaDelta,mysticism:r.mysticism});return r;}
 const initial=s.mysticism.priest.charge;
 act('a','attempt','blessed-inspection',false);act('priest','cultivate-mysticism','petition');act('priest','cultivate-mysticism','answer',false);act('priest','cultivate-mysticism','offer',false);act('patron','cultivate-mysticism','decline');assert.equal(s.mysticismRequests.priest.status,'declined');assert.equal(s.mysticism.priest.charge,initial);
 act('priest','cultivate-mysticism','petition');act('patron','cultivate-mysticism','answer');act('priest','cultivate-mysticism','offer');assert.equal(s.mysticismBlessings.a.status,'offered');assert.equal(s.mysticism.priest.charge,initial-6);act('a','attempt','blessed-inspection',false);act('a','cultivate-mysticism','refuse');assert.equal(s.mysticismBlessings.a.status,'declined');assert.equal(s.mysticism.priest.charge,initial-6);
 act('priest','cultivate-mysticism','petition');act('patron','cultivate-mysticism','answer');act('priest','cultivate-mysticism','offer');act('a','cultivate-mysticism','accept');assert.equal(s.mysticismBlessings.a.status,'ready');act('a','attempt','blessed-inspection');assert.equal(s.mysticismBlessings.a.status,'spent');assert.ok(s.actors.a.knowledge.includes(record));assert.equal(s.mysticism.priest.charge,initial-12);assert.equal(s.mysticism.a,undefined);assert.equal(s.divinities.patron.dp,0);assert.equal(s.mysticism.priest.proofs.length,4);act('a','attempt','blessed-inspection',false);assert.deepEqual(decodeCurrent(JSON.stringify(s),s.campaignId),s);
 ctx.diagnostic(JSON.stringify({scene:'Threshold shrine',trace,ending:{time:s.time,priestCharge:s.mysticism.priest.charge,blessing:s.mysticismBlessings.a,knowledge:s.actors.a.knowledge}}));
});

test('an older settlement can acquire conflicting local traditions without rewriting memory or granting private knowledge',()=>{
 let s=world();s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'settlement',name:'Crossing',summary:'A ferry town',links:[],revision:0};
 const custom='fact-culture-kiln-wedding',origin='fact-culture-kiln-origin',change='fact-culture-kiln-return';
 const write=(intent,inputs)=>{
  const r=resolve(s,{requestId:'culture-'+s.revision,campaignId:'alpha',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 };
 const local=(text,kind='fact')=>({entityId:'kiln',kind,discovery:'narrative',text});
 assert.equal(gmContext(s,'gm','a').culture,undefined);
 write('gm-register',{entities:{kiln:{kind:'community',name:'Bank Kilns',summary:'Potters',links:[{kind:'entity',id:'yard'}]}},
  facts:{[custom]:local('At weddings, potters send a bowl to the matchmaker.'),[origin]:local('The river married the clay.','belief')}});
 assert.ok(gmContext(s,'gm','a').culture.local.includes(origin));
 assert.deepEqual(compactScene(s,'a',{factIds:[origin]}).facts,[]);
 write('gm-reveal',{actorId:'a',facts:[custom]});
 const now=compactScene(s,'a').facts;assert.deepEqual(now.map(x=>x.id),[custom]);
 write('gm-register',{facts:{[change]:local('Apprentices have begun sending a bowl to each household.')}});
 assert.deepEqual(compactScene(s,'a').facts,now);
 write('gm-reveal',{actorId:'a',facts:[change]});
 const remembered=compactScene(JSON.parse(JSON.stringify(s)),'a').facts;
 assert.deepEqual(remembered.map(x=>x.id),[custom,change]);assert.ok(remembered[1].revision>remembered[0].revision);
 assert.equal(s.time,0);
});

const sceneNpc=name=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,
  knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:50,
   compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});

test('subject recall finds an earlier conversation beyond recent dialogue on a chat or a committed turn',()=>{
 const s=world();s.world=emptyWorld('gm');s.actors.b=sceneNpc('Mira');
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
 const say=(id,utterance)=>{
  const request=step(id,'greet');
  Object.assign(request.action,{intent:'interact',inputs:{purpose:'converse',utterance}});
  return request;
 };
 const past=runGmBatch(s,batch([say('hello','Good morning.'),say('design','I chose the amber lantern for the procession.'),
  ...Array.from({length:13},(_,i)=>say('cargo-'+i,'Another crate of wool arrived.'))]));
 assert.equal(past.result.stop,'complete');
 const state=JSON.parse(JSON.stringify(past.state)),before=JSON.stringify(state);
 const {revision,social:{dialogue}}=state.history.design.result;
 const expected=[{revision,speaker:'a',npc:'b',utterance:dialogue.utterance,reply:dialogue.reply}];
 const exchange='Where did we put the amber lantern?';
 const read=compactScene(state,'a',{exchange});
 assert.ok(!read.recentDialogue.some(d=>d.revision===revision));
 assert.deepEqual(read.grounding.earlierDialogue,expected);
 assert.equal(JSON.stringify(state),before);
 const next=runGmBatch(state,{...batch([say('return',exchange)]),expectedRevision:state.revision});
 assert.equal(next.result.stop,'complete');
 assert.deepEqual(next.result.grounding.earlierDialogue,expected);
 assert.deepEqual(compactScene(JSON.parse(JSON.stringify(next.state)),'a').grounding,next.result.grounding);
});

test('subject recall separates shared events, personal discoveries and hearsay without changing the scene',()=>{
 const s=world();s.world=emptyWorld('gm');s.actors.b=sceneNpc('Mira');
 s.world.entities.club={kind:'institution',name:'Guild',summary:'The guild',links:[],revision:0};
 s.world.entities.pilot={kind:'person',name:'Mira',summary:'A pilot',links:[{kind:'actor',id:'b'}],revision:0};
 const note=(id,text,holders='ab',discovery='narrative',kind='fact')=>{
  s.world.facts[id]={entityId:id==='fact-team'?'pilot':'club',kind,discovery,text,revision:0};
  for(const actor of holders)s.actors[actor].knowledge.push(id);
 };
 note('fact-team','Mira and Traveller competed together in the team river race.');
 note('fact-solo','Traveller timed a solo river-race against Mira.','a','resolved');
 note('fact-secret','Mira secretly wagered on the solo river race.','b');
 note('fact-oil','The potter quoted six copper for kiln oil.','a');
 note('fact-answer','Mira already asked about the river race. Traveller declined a repeat.');
 note('fact-gossip','The river race might move upriver.','a','narrative','rumour');
 for(let i=0;i<18;i++)note('fact-cargo-'+i,'Mira inspected the cargo.');
 note('fact-now','Mira is discussing yesterday’s river races with Traveller.');
 const before=JSON.stringify(s),scene=compactScene(s,'a'),g=scene.grounding;
 const find=id=>g.facts.find(f=>f.id===id);
 assert.ok(!scene.memory.some(f=>f.id==='fact-solo'));
 assert.deepEqual(find('fact-team').knownBy,['a','b']);
 assert.deepEqual(find('fact-solo').knownBy,['a']);
 assert.equal(find('fact-solo').discovery,'resolved');
 assert.equal(find('fact-gossip').kind,'rumour');
 assert.ok(find('fact-answer'));
 assert.ok(!find('fact-oil')&&!find('fact-secret'));
 assert.equal(scene.resume.latestAccount,'fact-now');
 const change=compactScene(s,'a',{exchange:'What was the price of kiln oil? Nine copper?'}).grounding;
 assert.ok(change.facts.some(f=>f.id==='fact-oil'));
 assert.doesNotMatch(JSON.stringify(change),/Nine copper|secretly wagered/);
 for(const exchange of [false,[], ' ', 'x'.repeat(4001)])assert.throws(()=>compactScene(s,'a',{exchange}),/invalid scene exchange/);
 assert.equal(JSON.stringify(s),before);
});

test('scene memory follows actual listeners across a long gap without turning a rumour into fact',()=>{
 const start=world();start.world=emptyWorld('gm');
 const fact=(text,kind='fact')=>({entityId:'club',kind,discovery:'narrative',text});
 const fillers=Array.from({length:30},(_,i)=>'fact-meeting-'+i);
 const facts={'fact-pairs':fact('Mira partnered Tomas at the lantern race.'),
  'fact-invite':fact('The potter might attend the lantern race.','rumour'),
  'fact-secret':fact('A private lantern design.'),'fact-unheard':fact('An undisclosed lantern design.'),
  ...Object.fromEntries(fillers.map(id=>[id,fact('Another practice on the river.')]))};
 const gm=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:'alpha',rulesVersion:'b02b',requestId,intent,inputs}});
 const tell=(actorId,...facts)=>gm('tell-'+actorId,'gm-reveal',{actorId,facts});
 const errands=Array.from({length:8},(_,i)=>'fact-errand-'+i);
 Object.assign(facts,Object.fromEntries(errands.map(id=>[id,fact('A solitary errand.')])));
 const setup=runGmBatch(start,batch([
  gm('meeting','gm-register',{entities:{club:{kind:'institution',name:'Club',summary:'Boat club',links:[]}},
   actors:{b:sceneNpc('Mira'),c:sceneNpc('Pat')},facts}),
  tell('a','fact-pairs','fact-invite',...fillers),tell('b','fact-secret','fact-invite','fact-pairs',...errands),
  tell('c','fact-invite',...fillers)
 ]));
 assert.equal(setup.result.stop,'complete',JSON.stringify(setup.result));
 const s=setup.state,before=JSON.stringify(s),scene=compactScene(s,'a');
 assert.equal(scene.memory.length,12);
 assert.equal(scene.memory[0].id,fillers.at(-1));
 const focused=compactScene(s,'a',{topics:['river','LANTERN race']});
 assert.equal(focused.memory.length,18);
 assert.ok(focused.memory.some(f=>f.id==='fact-pairs'));
 assert.ok(!JSON.stringify(focused).includes('fact-secret'));
 const reunion=gmContext(s,'gm','a',{recall:{actorIds:['b']}}).recall;
 assert.ok(reunion.facts.some(f=>f.id==='fact-pairs'));
 assert.ok(!reunion.facts.some(f=>f.id==='fact-secret'));
 const selection={recall:{actorIds:['b','c'],topics:['lantern'],since:2}};
 const read=inspectGmContext({text:before},'alpha','gm','a',selection).recall;
 assert.deepEqual(read,JSON.parse(JSON.stringify(gmContext(s,'gm','a',selection).recall)));
 const find=id=>read.facts.find(f=>f.id===id);
 assert.deepEqual(find('fact-pairs').knownBy,['a','b']);
 assert.deepEqual(find('fact-invite').knownBy,['a','b','c']);
 assert.equal(find('fact-invite').kind,'rumour');
 assert.deepEqual(find('fact-secret').knownBy,['b']);
 assert.equal(find('fact-unheard'),undefined);
 assert.deepEqual(read.recent.map(e=>e.actorId),['b','c']);
 assert.ok(!gmContext(s,'gm','a',{recall:{topics:['lantern']}}).recall.facts.some(f=>f.id==='fact-secret'));
 assert.throws(()=>gmContext(s,'player','a',selection),/unauthorized/);
 for(const recall of [{actorIds:['missing']},{topics:['']},{topics:'race'},{since:s.revision+1},{invent:true}])
  assert.throws(()=>gmContext(s,'gm','a',{recall}),/invalid/);
 read.facts[0].text='changed';focused.memory[0].text='changed';
 assert.equal(JSON.stringify(s),before);
});

test('a scene observation survives unrelated knowledge and late disclosure without becoming a live event',()=>{
 const s=world();s.world=emptyWorld('gm');
 const gm=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:'alpha',rulesVersion:'b02b',requestId,intent,inputs}});
 const tell=(id,...facts)=>gm(id,'gm-reveal',{actorId:'a',facts});
 const fact=(text,extra)=>({entityId:'square',text,kind:'fact',discovery:'narrative',...extra});
 const setup=gm('square','gm-register',{entities:{square:{kind:'place',name:'Square',summary:'An open square.',links:[]}},
  facts:{'fact-season':fact('The summer fair brings merchants to the square.'),
   'fact-opening':fact('The first parade has begun.',{scene:true})}});
 const previous=runGmBatch(s,batch([setup,tell('hear','fact-season')])).state;
 const old=compactScene(previous,'a');
 assert.deepEqual(old.resume,{latestAccount:'fact-season'});
 assert.ok(!JSON.stringify(old).includes('fact-opening'));
 const fillers=Object.fromEntries(Array.from({length:18},(_,i)=>['fact-ledger-'+i,fact('A stallholder filed a receipt.')]));
 const play=runGmBatch(previous,{...batch([
  step('before','wait-60'),
  gm('lunch','gm-register',{facts:{'fact-lunch':fact('Two friends have returned to the square for lunch. The next parade is unconfirmed.',{scene:true})}}),
  tell('arrive','fact-lunch'),step('after','wait-120'),
  gm('many','gm-register',{facts:fillers}),tell('learn',...Object.keys(fillers)),
  tell('late','fact-opening')
 ]),expectedRevision:previous.revision});
 assert.equal(play.result.stop,'complete',JSON.stringify(play.result));
 const loaded=JSON.parse(JSON.stringify(play.state)),before=JSON.stringify(loaded);
 const scene=compactScene(loaded,'a'),recall=gmContext(loaded,'gm','a',{recall:{}}).recall;
 assert.equal(scene.memory[0].id,'fact-opening');
 assert.equal(scene.memory[0].sceneAt,0);
 assert.deepEqual(scene.resume,{latestAccount:'fact-ledger-17',lastObservation:{id:'fact-lunch',at:60,secondsAgo:120}});
 assert.equal(scene.memory.filter(f=>f.id==='fact-lunch').length,1);
 assert.deepEqual(recall.people[0].resume,scene.resume);
 assert.deepEqual(recall.facts.find(f=>f.id==='fact-lunch').knownBy,['a']);
 assert.equal(JSON.stringify(loaded),before);
 for(const invalid of [{sceneAt:0},{scene:42},{scene:true,kind:'rumour'},{scene:true,discovery:'resolved'}]){
  const out=runGmBatch(loaded,{...batch([gm('invalid','gm-register',{facts:{'fact-false':fact('Bad marker.',invalid)}})]),expectedRevision:loaded.revision});
  assert.equal(out.result.stop,'rejected');assert.equal(out.state,loaded);
 }
});

test('automatic grounding retrieves the introduction, keeps asides private and disambiguates names',()=>{
 const start=world();start.world=emptyWorld('gm');
 const gm=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:'alpha',rulesVersion:'b02b',requestId,intent,inputs}});
 const tell=(actorId,...facts)=>gm('tell-'+actorId,'gm-reveal',{actorId,facts});
 const person=id=>({kind:'person',name:'Mira',summary:'A boat builder.',links:[{kind:'actor',id}]});
 const fact=(text,entityId='dock')=>({entityId,kind:'fact',discovery:'narrative',text});
 const filler=Array.from({length:20},(_,i)=>'fact-practice-'+i);
 const out=runGmBatch(start,batch([
  gm('register','gm-register',{entities:{dock:{kind:'place',name:'Dock',summary:'The harbour.',links:[]},
   builder:person('b'),visitor:person('c')},actors:{b:sceneNpc('Private name'),c:sceneNpc('Visitor')},
   facts:{'fact-builder':fact('Mira works here.','builder'),'fact-visitor':fact('Mira is visiting.','visitor'),
    'fact-intro':fact('Traveller was introduced to Mira this morning.'),'fact-secret':fact('A private contract.'),
    ...Object.fromEntries(filler.map(id=>[id,fact('Mira practised rowing.')])),
    'fact-ambiguous':fact('Mira won the cup.'),'fact-scene':{...fact('Mira and Traveller are at the dock.'),scene:true},
    'fact-work':fact('A new plank arrived.')}}),
  tell('a','fact-builder','fact-visitor','fact-intro',...filler,'fact-ambiguous','fact-scene','fact-work'),
  tell('b','fact-builder','fact-visitor','fact-intro','fact-secret',...filler,'fact-ambiguous','fact-scene'),
  tell('c','fact-visitor','fact-ambiguous')
 ]));
 assert.equal(out.result.stop,'complete',JSON.stringify(out.result));
 const s=JSON.parse(JSON.stringify(out.state)),before=JSON.stringify(s),scene=compactScene(s,'a'),g=scene.grounding;
 assert.deepEqual(g,out.result.grounding);
 assert.deepEqual(g.people,[{id:'b',name:'Mira',earliestShared:'fact-builder',latestShared:'fact-scene'}]);
 assert.ok(!scene.memory.some(f=>f.id==='fact-intro'));
 assert.deepEqual(g.facts.find(f=>f.id==='fact-intro').knownBy,['a','b']);
 assert.deepEqual(g.facts.find(f=>f.id==='fact-work').knownBy,['a']);
 assert.doesNotMatch(JSON.stringify(g),/Private name|private contract|fact-visitor|personality/);
 const both=compactScene(s,'a',{actorIds:['b','c']}).grounding;
 assert.equal(both.people[1].latestShared,'fact-visitor');
 assert.deepEqual(both.facts.find(f=>f.id==='fact-ambiguous').knownBy,['a','b','c']);
 assert.throws(()=>compactScene(s,'a',{actorIds:['unknown']}),/invalid scene participants/);
 // Unrelated activity cannot displace the last marked observation.
 const errands=Object.fromEntries(['one','two','three'].map(id=>['fact-'+id,fact('A boat sailed past.')]));
 const later=runGmBatch(s,{...batch([gm('boats','gm-register',{facts:errands}),
  gm('heard','gm-reveal',{actorId:'a',facts:Object.keys(errands)})]),expectedRevision:s.revision});
 assert.equal(later.result.stop,'complete');
 assert.deepEqual(later.result.grounding.people,g.people);
 assert.ok(later.result.grounding.facts.some(f=>f.id==='fact-scene'&&f.sceneAt===0));
 const privateView=gmContext(s,'gm','a',{recall:{actorIds:['b']}}).recall;
 assert.deepEqual(privateView.people[1].personality,s.actors.b.agency.personality);
 privateView.people[1].personality.caution=0;g.facts[0].text='edited';
 assert.equal(JSON.stringify(s),before);
});

test('the GM can read a life beyond a power without changing anyone’s knowledge or decisions',()=>{
 const s=world();s.world=emptyWorld('gm');
 const entities={traveller:{kind:'person',name:'Traveller',summary:'A visitor',links:[{kind:'actor',id:'a'}]},
  bystander:{kind:'person',name:'Ash',summary:'A stranger',links:[]}};
 const note=(text,entityId='traveller')=>({entityId,kind:'fact',discovery:'narrative',text});
 const facts={'fact-motive-a':note('She wants to cross before her friend departs.'),
  'fact-beyond-a':note('She misses singing with other people.'),
  'fact-expression-a':note('A cold flame follows a fingertip.','bystander')};
 const b=batch([{principal:'gm',action:{requestId:'private-portrayal',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities,facts}}}]);
 const {state:n,result}=runGmBatch(s,b);
 assert.equal(result.status,'committed');assert.match(result.gmGuide,/life beyond any single theme/);
 assert.equal(gmContext(s,'gm','a').people[0].portrayal,undefined);
 const expected={motive:facts['fact-motive-a'].text,beyond:facts['fact-beyond-a'].text};
 const ctx=selection=>gmContext(n,'gm','a',selection);
 assert.deepEqual(ctx().people[0].portrayal,expected);
 assert.deepEqual(ctx({peoples:{actorIds:['a']}}).peoples.people[0].portrayal,expected);
 const recall=ctx({recall:{actorIds:['a']}});
 assert.deepEqual(recall.portrayals,{a:expected});
 for(const v of [recall.recall,compactScene(n,'a',{allFacts:true}),inspectScene({text:JSON.stringify(n)},'alpha','player','a')])
  assert.ok(!JSON.stringify(v).includes(expected.beyond));
 assert.deepEqual(n.actors,s.actors);assert.equal(n.time,s.time);
 const f=n.world.facts['fact-expression-a'];f.entityId='traveller';
 assert.equal(ctx().people[0].portrayal.expression,f.text);
 f.kind='rumour';assert.equal(ctx().people[0].portrayal.expression,undefined);
 f.kind='fact';f.discovery='resolved';assert.equal(ctx().people[0].portrayal.expression,undefined);
});

test('personal windows join live forms to one identity on each path without disclosing action targets',()=>{
 const paths=[
  ['martial','body','Iron Stride','Embodied focus','stride'],
  ['arcane','projection','Glass Moth','Position','4, 8'],
  ['runic','inscription','Copper Gate','Contacts left',2],
  ['soul','vessel','Quiet Shell','Restorations remaining',1],
  ['dimensional','mark','Three Footfalls','Remaining exchanges',3],
  ['transmutation','anatomy','Petal Armour','Intact plates','bone'],
  ['covenant','guardian','Summer Watch','Prepaid capacity',9],
  ['mysticism','sacred','Hearth Light','Remaining uses',4]
 ];
 // Identical local keys on different native paths must resolve independently.
 const art=(discipline,id,name)=>({discipline,name,foundation:{form:'personal',id},maturity:'developing',
  demonstrations:{turn:2},responses:[{name:'Turn the key',id:'turn',invoke:'private-command'}]});
 const manifestationGroups=paths.map(([discipline,form,name])=>({
  ...art(discipline,'first','Key of '+discipline),
  expressions:[{discipline,name,foundation:{form,id:'second'},...(form==='inscription'?{pattern:'coil'}:{})}]
 }));
 const evolved={...art('martial','third','<Silver Step>'),evolves:'first',mastered:['turn'],
  activeForms:[{name:'Silver heel',slot:'private-slot',remaining:1,until:140}]};
 manifestationGroups[0].expressions.push(evolved);
 const v={revision:12,time:100,living:{name:'Reader'},manifestationGroups,
  martial:{awake:true,anatomy:{meridians:3,totalMeridians:6},manifestationControl:{active:1,capacity:2},
   personalManifestations:[{id:'second',name:'Iron Stride',stage:'Mature',practice:8,benchmark:8,
    active:true,remaining:1,bodyForm:{focus:'guard'},activeFocus:'stride'}]},
  arcane:{circle:{number:3},intermediate:{projections:[{spell:'second',name:'Glass Moth',active:true,point:{x:4,y:8}}]}},
  runic:{order:{number:3},patterns:{coil:{practice:2}},personalManifestations:[{id:'coil',name:'Copper Gate',
   stage:'Developed',threshold:{mode:'return',active:true,remaining:2}}]},
  soul:{transformation:{number:3},personalVessels:[{method:'second',name:'Quiet Shell',presence:{active:true,remaining:1}}]},
  dimensional:{attainment:{number:3},personalMarks:[{id:'second',name:'Three Footfalls',manifested:{active:true,remaining:3}}]},
  transmutation:{stage:{number:3},personalForms:[{id:'second',name:'Petal Armour',response:'ablative',active:true,organs:['bone'],spares:['bone'],witnessed:[]}]},
  covenant:{grade:{number:3},personalGuardians:[{target:'second',name:'Summer Watch',active:true,capacity:9}]},
  mysticism:{consecration:{number:3},manifestation:{mission:'second',personal:{name:'Hearth Light',capability:'radiance'},active:true,remaining:4}}
 };
 const before=structuredClone(v),records=['personal'],status=contextualWindows(v,{records});
 for(const projection of [status,statusWindows(v)])for(const [path,,name,label,value] of paths){
  const p=projection.windows.find(x=>x.kind===path);
  const root=p.sections.filter(x=>x.title==='Key of '+path);
  assert.equal(root.length,1,path);
  assert.ok(!p.sections.some(x=>x.title===name));
  assert.equal(root[0].rows.filter(x=>x.expression&&x.value===name).length,1);
  assert.ok(root[0].rows.some(x=>x.label===label&&x.value===value),name);
 }
 const html=renderGameplay({revision:12,status});
 assert.match(html,/Evolved from<\/dt><dd>Key of martial/);
 assert.match(html,/Mastered · 2 successful uses/);
 assert.match(html,/class="expression">Expression<\/dt><dd>&lt;Silver Step&gt;/);
 assert.match(html,/Time remaining<\/dt><dd>40/);
 assert.doesNotMatch(html,/private-command|private-slot|Independent manifestations|<Silver Step>/);
 assert.doesNotMatch(JSON.stringify(contextualWindows(v,{records,hidden:['martial']})),/Iron Stride|Silver Step|Key of martial/);
 assert.doesNotMatch(JSON.stringify(contextualWindows(v,{records,noble:true})),/Key of|Copper Gate|Iron Stride/);
 assert.match(JSON.stringify(contextualWindows(v,{records:['runic-patterns']})),/Copper Gate/);
 assert.deepEqual(v,before);
});

test('beast forms appear only in the selected earned repertoire, with no active bonuses after expiry',()=>{
 const form={kind:'manifest',name:'Sun Wing',part:'scales',duration:90,cost:8,channel:'magical',
  attackBonus:16,resistance:20,targetId:'private-command',receipt:'private-receipt'};
 const v={revision:1,time:100,beastPower:{stage:'Wing',utilities:[form,{kind:'rest',name:'Nest',hp:4}]}};
 const read=()=>contextualWindows(v,{records:['personal']});
 assert.doesNotMatch(JSON.stringify(read()),/Sun Wing/);
 v.beastPower.manifestationGroup={name:'Sun Wing',forms:[form,{...form,name:'Dawn Wing',cost:11}]};
 const p=read().windows.find(x=>x.kind==='beast-manifestation');
 assert.deepEqual(p.sections.map(x=>x.title),['Form · Sun Wing','Form · Dawn Wing']);
 assert.equal(p.sections[1].rows.find(x=>x.label==='Mana cost').value,11);
 assert.deepEqual(p.rows,[{label:'Manifestation',value:'Sun Wing'},{label:'Status',value:'Inactive'}]);
 assert.doesNotMatch(JSON.stringify(read()),/private-command|private-receipt/);
 assert.doesNotMatch(JSON.stringify(contextualWindows(v,{records:['personal'],hidden:['beast-manifestation']})),/Sun Wing|Dawn Wing/);
 assert.deepEqual(read().windows.find(x=>x.kind==='beast-utilities').rows,[{label:'Nest',value:'4 HP'}]);
});

test('private play finds the active venue, linked work and people without teaching the viewpoint',()=>{
 const start=world();start.world=emptyWorld('gm');
 const gm=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:'alpha',rulesVersion:'b02b',requestId,intent,inputs}});
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const place=(name,...links)=>({kind:'site',name,summary:name,links:links.map(id=>({kind:'entity',id}))});
 const entities={yard:place('Yard'),stage:place('River Lantern Hall','yard'),rail:place('Wings','yard','stage'),
  player:{kind:'person',name:'Eda',summary:'Stage hand',links:[{kind:'actor',id:'b'}]}};
 entities.rail.links.push({kind:'actor',id:'b'},{kind:'target',id:'read-bill'});
 const facts={'fact-scene':{...fact('yard','Waiting for the procession in River Lantern Hall.'),scene:true},
  'fact-rail':fact('rail','There is a loose pin behind the painted door.'),
  'fact-motive-b':fact('player','Saving for a loom.'),'fact-post':fact('stage','The house opens at four.')};
 const targets={'read-bill':{location:'yard',progress:0,context:{publicNotice:true,description:'Read the small handwritten bill.',dc:1,cost:0,seconds:45,uses:1,requiresKnowledge:[],successFacts:['fact-post']}}};
 const out=runGmBatch(start,batch([gm('stage','gm-register',{entities,actors:{b:sceneNpc('Eda')},facts,targets}),gm('watch','gm-reveal',{actorId:'a',facts:['fact-scene']})]));
 assert.equal(out.result.stop,'complete',JSON.stringify(out.result));
 const s=out.state,before=JSON.stringify(s),read=()=>inspectGmContext({text:before},'alpha','gm','a',{play:{}});
 const {play}=read();
 assert.deepEqual(play.lastObservation,{fact:'fact-scene',secondsAgo:0});
 assert.deepEqual(play.places.map(p=>p.id),['stage','rail']);
 assert.equal(play.people[0].via,'rail');assert.equal(play.people[0].portrayal.motive,'Saving for a loom.');
 assert.deepEqual(play.sources.find(f=>f.fact==='fact-rail').knownBy,[]);
 assert.equal(play.leads[0].targetId,'read-bill');
 assert.deepEqual(play,gmContext(s,'gm','a').play);
 for(const v of [compactScene(s,'a'),inspectScene({text:before},'alpha','player','a'),out.result.grounding,play.grounding])
  assert.doesNotMatch(JSON.stringify(v),/loose pin|Saving for a loom/);
 assert.throws(()=>gmContext(s,'player','a',{play:{}}),/unauthorized/);
 assert.throws(()=>gmContext(s,'gm','a',{play:{extra:1}}));
 assert.throws(()=>gmContext(s,'gm','a',{play:{topics:[' ']}}));
 assert.throws(()=>gmContext(s,'gm','a',{play:{actorIds:['b']}}));
 play.places.length=0;assert.equal(read().play.places.length,2);assert.equal(JSON.stringify(s),before);
});

test('old terms and later corrections stay with the right speakers and do not become an appointment',()=>{
 const start=world();start.world=emptyWorld('gm');
 const tell=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:'alpha',rulesVersion:'b02b',requestId,intent,inputs}});
 const fact=text=>({entityId:'yard',text,kind:'fact',discovery:'narrative'});
 const terms='fact-tide',change='fact-delay',filler=Array.from({length:16},(_,i)=>'fact-meal-'+i);
 const facts={[terms]:fact('We agreed to the north ferry after the races.'),[change]:fact('The north ferry was cancelled after the storm.'),
  ...Object.fromEntries(filler.map(k=>[k,fact('We shared breakfast at home.')])),
  'fact-last':{...fact('A bell is ringing near the hostel.'),scene:true}};
 const {state:s,result}=runGmBatch(start,batch([
  tell('bank','gm-register',{entities:{yard:{kind:'place',name:'Quay',summary:'The strand',links:[]}},facts}),
  tell('hear','gm-reveal',{actorId:'a',facts:Object.keys(facts)})
 ]));
 assert.equal(result.stop,'complete',JSON.stringify(result));
 const selection={exchange:'Did we agree to the north ferry?'};
 const g=compactScene(s,'a',selection).grounding;
 assert.deepEqual(new Set(g.earlierTerms),new Set([terms,change]));
 assert.deepEqual(g,gmContext(s,'gm','a',{play:selection}).play.grounding);
 assert.equal(g.facts[0].id,'fact-last');
 assert.deepEqual(g.facts.find(f=>f.id===change).knownBy,['a']);
 assert.equal(s.time,0);
});
