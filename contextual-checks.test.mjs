import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent as resolve,validate,view,inspectLocalActions} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {actionWindows,contextualWindows} from './system-windows.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';

function fresh(){
 const s=currentFixture('checks');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Runner');
 return s;
}
function rival(){
 return {controller:'world',location:'yard',mana:30,attribute:14,proficiency:2,knowledge:[],
  living:ordinaryHuman('Reader'),agency:{personality:{ambition:60,diligence:50,caution:80,compassion:40,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}};
}
const request=(s,action)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'act-'+s.revision,...action});
const author=(s,inputs)=>resolve(s,request(s,{intent:'gm-register',inputs}),'gm');
function register(s,inputs){
 const out=author(s,inputs);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 return out.state;
}
function task(skill,extra={},data={}){
 return {location:'yard',progress:0,context:{actorId:'a',description:'Cross the practice yard',seconds:12,cost:2,uses:1,
  requiresKnowledge:[],successFacts:[],...(!extra.opponent?{dc:12}:{}),check:{skill,...extra},...data}};
}
const contest=()=>task('deception',{opponent:{actorId:'b',skill:'observation'}});
const attempt=(s,targetId='task')=>request(s,{intent:'attempt',actorId:'a',targetId});
const act=(s,k)=>resolve(s,attempt(s,k),'player');
const reload=s=>decodeCurrent(JSON.stringify(s),s.campaignId);
const person={kind:'person',name:'Reader',summary:'A patient local observer.',links:[]};
const facts={'fact-lesson':{entityId:'reader',kind:'fact',discovery:'resolved',text:'A late opening can be a decoy.'}};

test('live GM authoring requires a skill for ordinary uncertainty and preserves earlier unclassified offers',()=>{
 const s=fresh(),old=task('balance');delete old.context.check;
 const refused=author(s,{targets:{old}});
 assert.equal(refused.result.reason,'skill-required');assert.equal(refused.state,s);
 s.targets.old=old; // Already in an earlier save
 const n=reload(s),out=act(n,'old');
 assert.equal(out.result.total-out.result.roll,4);assert.equal(out.result.check,undefined);
 const m=register(out.state,{targets:{task:task('balance')}});
 const r=act(m).result;assert.equal(r.total-r.roll,2);
 assert.deepEqual(r.check.parts,{attribute:2});assert.equal(r.check.attribute,'dexterity');
});

test('skill-specific attribute, specialty, applicable traits and situation replace the blanket modifier',()=>{
 const s=register(fresh(),{checkProfiles:{a:{attributes:{perception:16,presence:8},traits:['sharp-eyes','short-temper'],specialties:['negotiation']}},
  targets:{scan:task('observation',{situation:'prepared'}),deal:task('negotiation',{situation:'adverse'}),move:task('footwork')}});
 const scan=act(s,'scan').result,deal=act(s,'deal').result,move=act(s,'move').result;
 assert.deepEqual(scan.check.parts,{attribute:3,'sharp-eyes':1,prepared:1});
 assert.equal(scan.total-scan.roll,5);
 assert.deepEqual(deal.check.parts,{attribute:-1,specialty:2,'short-temper':-1,adverse:-2});
 assert.equal(deal.total-deal.roll,-2);
 assert.deepEqual(move.check.parts,{attribute:2});
 assert.equal(author(s,{checkProfiles:{a:{attributes:{perception:30}}}}).state,s);
 assert.equal(author(s,{checkProfiles:{a:{practice:100}}}).state,s);
 assert.equal(resolve(s,{...attempt(s,'move'),inputs:{skill:'negotiation',modifier:99}},'player').state,s);
});

test('a matching professional degree supersedes lesser background training without minting credentials',()=>{
 const s=fresh();
 s.economy={balances:{a:10},professions:{smith:{skills:['temper'],qualifications:['license'],levels:[{cp:0,title:'Apprentice'}]}}};
 s.actors.a.career={smith:{cp:20,skills:['temper'],qualifications:[],reputation:0,mastery:{temper:40}}};
 const n=register(s,{checkProfiles:{a:{specialties:['temper']}},targets:{task:task('temper',{attribute:'intelligence'}),other:task('tactics')}});
 const {state,result}=act(n);
 assert.deepEqual(result.check.parts,{attribute:2,mastery:4});
 assert.deepEqual(state.actors.a.career,s.actors.a.career);
 assert.deepEqual(act(state,'other').result.check.parts,{attribute:2});
});

test('a previous personal, resolved lesson transfers once per relevant calculation, never via hearsay or a gate alone',()=>{
 const s=register(fresh(),{entities:{reader:person},facts,targets:{
  learn:task('tactics',{}, {dc:6,successFacts:['fact-lesson']}),
  feint:task('deception',{insight:'fact-lesson'}),gate:task('balance',{}, {requiresKnowledge:['fact-lesson']})}});
 assert.equal(act(s,'feint').result.reason,'check-insight');
 const hearsay=structuredClone(s);hearsay.actors.a.knowledge.push('fact-lesson');
 assert.equal(act(hearsay,'feint').state,hearsay);
 const learned=act(s,'learn');assert.equal(learned.result.success,true);
 const n=reload(learned.state);
 assert.deepEqual(act(n,'feint').result.check.parts,{attribute:2,insight:1});
 assert.deepEqual(act(n,'gate').result.check.parts,{attribute:2});
 const legacy=structuredClone(n);delete legacy.targets.learn.context.check;delete legacy.history['act-1'].result.check;
 assert.equal(act(reload(legacy),'feint').result.check.parts.insight,1);
});

test('two actual participants roll once, with private resistance and identical replay through the durable bridge',()=>{
 const s=register(fresh(),{entities:{reader:person},actors:{b:rival()},checkProfiles:{b:{person:'reader',traits:['sharp-eyes'],specialties:['observation']}},
  targets:{task:contest()}});
 const before=structuredClone(s),q=attempt(s),snap={text:JSON.stringify(s),revision:'v1'};
 const visible=inspectLocalActions(s,'a','player');assert.doesNotMatch(JSON.stringify(visible),/sharp-eyes|specialties|Reader/);
 assert.deepEqual(s,before);
 const write=prepare(snap,q,'player');assert.equal(write.kind,'write');
 const n=decodeCurrent(write.after,s.campaignId),r=reconcile({text:write.after},q,'player'),h=n.history[q.requestId];
 assert.deepEqual([r.roll,r.total,r.dc,r.success,r.check.outcome,r.check.band],[5,7,null,false,'loss','overwhelming']);
 assert.deepEqual([h.resistance.roll,h.resistance.total,h.resistance.modifier],[18,23,5]);
 assert.equal(n.rng,3761641487);assert.equal(n.time,12);assert.equal(n.revision,s.revision+1);
 assert.equal(n.actors.a.mana,98);assert.deepEqual(n.actors.b,s.actors.b);
 assert.equal(n.targets.task.context.uses,0);assert.equal(n.targets.task.progress,0);
 assert.deepEqual(resolve(n,q,'player'),{state:n,result:r});
 assert.equal(act(n).result.reason,'attempt-exhausted');
 assert.equal(resolve(n,{...q,targetId:'elsewhere'},'player').result.reason,'conflict');
 const display=actionWindows(r);
 assert.equal(display.windows[0].kind,'skill-check');
 assert.match(JSON.stringify(display),/presence \+2/);
 assert.doesNotMatch(JSON.stringify([r,display,view(n,'a','player')]),/sharp-eyes|specialties|Reader|observation/);
 const other=gmContext(n,'gm','a',{contextual:true}).people.find(p=>p.id==='b');
 assert.equal(other.practicalSkills[0].successes,1);assert.equal(other.checkProfile.person,'reader');
});

test('higher total wins even against a higher die and equality is a paid tie without a discovery or reroll',()=>{
 const s=fresh();s.rng=1;
 const t=contest();t.context.successFacts=['fact-lesson'];
 const setup={entities:{reader:person},actors:{b:rival()},facts,targets:{task:t}};
 const better=register(s,{...setup,checkProfiles:{a:{attributes:{presence:22}}}});
 const win=act(better);assert.equal(win.result.roll,5);assert.equal(win.state.history['act-1'].resistance.roll,8);
 assert.equal(win.result.success,true);assert.equal(win.result.check.band,'narrow');
 assert.deepEqual(win.result.discovery.learned,['fact-lesson']);
 s.rng=44;
 const tied=act(register(s,setup));assert.equal(tied.result.roll,6);assert.equal(tied.state.history['act-1'].resistance.roll,6);
 assert.equal(tied.result.check.outcome,'tie');assert.equal(tied.result.success,false);
 assert.deepEqual(tied.result.discovery.learned,[]);assert.equal(tied.state.actors.a.mana,98);assert.equal(tied.state.time,12);
 assert.equal(tied.state.targets.task.context.uses,0);validate(tied.state);
});

test('practice earned in both roles survives reload, includes setbacks and is isolated by skill and actor',()=>{
 const s=register(fresh(),{actors:{b:rival()},targets:{first:contest(),second:contest(),third:contest(),other:task('balance')}});
 const first=act(s,'first');assert.equal(first.result.success,false);
 const n=reload(first.state);
 const second=act(n,'second');assert.equal(second.result.success,true);
 const ready=reload({...second.state,history:Object.fromEntries(Object.entries(second.state.history).reverse())});
 const r=act(ready,'third');
 assert.equal(r.result.check.parts.practice,1);
 assert.equal(r.state.history['act-3'].resistance.parts.practice,1);
 assert.deepEqual(view(ready,'a','player').practicalSkills,[{skill:'deception',successes:1,setbacks:1,practice:3,bonus:1,next:10}]);
 const record=contextualWindows(view(ready,'a','player'),{records:['skills']});
 assert.match(JSON.stringify(record),/deception practice/);
 assert.equal(act(ready,'other').result.check.parts.practice,undefined);
 assert.deepEqual(resolve(ready,attempt(n,'second'),'player'),{state:ready,result:second.result});
 const rec=gmContext(ready,'gm','a',{contextual:true}).people.find(p=>p.id==='b');
 assert.deepEqual(rec.practicalSkills,[{skill:'observation',successes:1,setbacks:1,practice:3,bonus:1,next:10}]);
});

test('certainty, impossibility and poor conditions use both scores before RNG and never award free experience',()=>{
 const s=fresh(),b=rival();b.attribute=54;
 const stronger=register(s,{actors:{b},targets:{task:contest()}});
 assert.equal(act(stronger).result.reason,'capability');assert.equal(act(stronger).state,stronger);
 b.attribute=14;s.actors.a.attribute=54;
 const easy=register(s,{actors:{b},targets:{task:contest(),solo:task('balance')}});
 const win=act(easy);
 assert.equal(win.result.resolution,'certain');assert.equal(win.result.roll,null);
 assert.equal(win.state.history['act-1'].resistance.roll,null);assert.equal(win.state.rng,s.rng);
 assert.equal(view(reload(win.state),'a','player').practicalSkills,undefined);
 const solo=act(win.state,'solo');assert.equal(solo.result.roll,null);assert.equal(solo.state.rng,s.rng);validate(solo.state);
 const tired=fresh();Object.assign(tired.actors.a.living.health,{hp:40,stamina:20,maxStamina:100});
 const n=register(tired,{targets:{task:task('footwork'),scan:task('observation')}});
 assert.deepEqual(act(n).result.check.parts,{attribute:2,wounded:-1,fatigue:-2});
 assert.deepEqual(act(n,'scan').result.check.parts,{attribute:2});
 n.actors.a.living.health.stamina=0;assert.equal(act(n).result.reason,'physical-capability');
});

test('absent, incapacitated or blocked rivals reject atomically and attempted injection cannot force a contest',()=>{
 const t=task('footwork',{opponent:{actorId:'b',skill:'footwork'}});
 const s=register(fresh(),{actors:{b:rival()},targets:{task:t}});
 for(const change of [
  a=>a.location='away',a=>a.living.health.hp=0,
  a=>a.living.health.injuries.push({id:'knee',site:'leg',description:'Twisted knee',blocks:['movement']}),
  a=>Object.assign(a.living.health,{stamina:0,maxStamina:10})
 ]){
  const n=structuredClone(s);change(n.actors.b);const before=structuredClone(n),o=act(n);
  assert.equal(o.result.reason,'opponent-unavailable');assert.equal(o.state,n);assert.deepEqual(o.state,before);
 }
 for(const change of [
  t=>t.context.dc=12,t=>t.context.check.opponent.actorId='a',t=>t.context.check.opponent.actorId='reader',
  t=>t.context.check.opponent.modifier=8,t=>t.context.check.attribute='strength',t=>t.context.check.roll=20,
  t=>t.context.check.opponent.situation=2,t=>t.context.check.skill='constructor',t=>t.combat={kind:'strike'},
  t=>t.context.check.opponent.opponent={actorId:'b',skill:'tactics'},t=>t.context.check=null,
  t=>t.context.check={skill:'unclassified'},t=>t.context.check={skill:'stealth',insight:'fact-unknown'}
 ]){
  const bad=structuredClone(t);change(bad);
  const out=author(s,{entities:{reader:person},targets:{bad}});
  assert.equal(out.result.reason,'world-definition');assert.equal(out.state,s);
 }
});

test('the current Martial law contributes assessed coordination and trained flesh only to relevant actions',()=>{
 const s=fresh();
 const {martialLaws,martialTechniques}=martialProductionFoundation({progressionDifficulty:'high'});
 const training=(kind,extra={})=>({location:'yard',progress:0,martial:{law,kind,seconds:120,cost:0,dc:1,vitalCost:0,...extra}});
 let n=register(s,{martialLaws,martialTechniques,martialEnroll:{a:{law,talent:{group:'body',disciplines:['martial'],profile:'C'},focus:'motor-coordination'}},
  targets:{assess:training('assess'),condition:training('condition',{subject:'flesh',effort:100}),step:task('footwork'),feint:task('deception')}});
 const perform=targetId=>{
  const out=resolve(n,request(n,{intent:'cultivate-martial',actorId:'a',targetId}),'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));n=out.state;
 };
 assert.equal(act(n,'step').result.check.parts.coordination,undefined);
 perform('assess');
 assert.equal(act(n,'step').result.check.parts.coordination,1);
 for(let i=0;i<8&&n.martial.a.training.flesh<martialLaws[law].benchmarks.flesh/4;i++)perform('condition');
 const step=act(n,'step');
 assert.equal(step.result.check.parts.conditioning,1);assert.equal(step.result.check.parts.coordination,1);
 assert.deepEqual(act(n,'feint').result.check.parts,{attribute:2});
 assert.deepEqual(step.state.martial,n.martial);
});

test('a real GM batch and its reconciliation show one player check without opponent data or a second payment',()=>{
 const s=fresh();
 const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:0,steps:[
  {principal:'gm',action:request(s,{requestId:'author',intent:'gm-register',inputs:{actors:{b:rival()},targets:{task:contest()}}})},
  {principal:'player',action:request(s,{requestId:'cross',actorId:'a',intent:'attempt',targetId:'task'}),options:{worldTurns:0}}
 ]};
 const {state,result}=runGmBatch(s,batch);
 assert.equal(result.steps.length,2);assert.equal(result.stop,'interruption');assert.equal(state.time,12);
 assert.equal(state.revision,2);assert.equal(state.history.cross.result.check.outcome,'loss');
 const step=result.steps[1];
 assert.equal(step.action.windows.filter(x=>x.kind==='skill-check').length,1);
 assert.doesNotMatch(JSON.stringify(step),/observation|Reader|resistance/);
 assert.deepEqual(reconcileGmBatch(reload(state),batch,'gm').steps,result.steps);
 assert.equal(runGmBatch(state,batch).state,state);
});

test('inconsistent dice, fabricated skill progress and missing opposition are rejected on reload',()=>{
 const s=act(register(fresh(),{actors:{b:rival()},targets:{task:contest()}})).state;
 for(const edit of [
  h=>delete h.resistance,h=>h.resistance.total++,h=>h.resistance.actorId='a',
  h=>h.result.roll=0,h=>h.result.check.parts.practice=3,h=>h.result.check.skill='persuasion',
  h=>h.result.check.outcome='win',h=>h.result.check.band='narrow',h=>h.result.check.opposed=false,
  h=>h.result.check.learning.gained=99,h=>h.resistance.learning.practice=150
 ]){
  const bad=structuredClone(s);edit(bad.history['act-1']);assert.throws(()=>validate(bad),/receipt|skill/);
 }
 const missing=structuredClone(s);delete missing.history['act-1'];assert.throws(()=>validate(missing),/missing skill receipt/);
});

test('an autonomous NPC can initiate a contest and the player sees only their own resistance and learning',()=>{
 const b=rival();b.agency.routine={interval:60,nextAt:0};
 b.agency.goals=[{id:'play',intent:'attempt',targetId:'challenge',motive:'growth',priority:100,repeat:false,done:false}];
 const challenge=task('deception',{opponent:{actorId:'a',skill:'observation'}},{actorId:'b'});
 const n=register(fresh(),{actors:{b},checkProfiles:{b:{specialties:['deception']}},targets:{challenge}});
 const first=request(n,{intent:'wait',actorId:'a',targetId:'wait-1'});
 const batch={campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[
  {principal:'player',action:first,options:{worldTurns:1}},
  {principal:'player',action:{...first,requestId:'later'},options:{worldTurns:0}}]};
 const {state,result}=runGmBatch(n,batch);
 assert.equal(result.stop,'interruption');assert.equal(result.steps.length,1);
 assert.equal(state.history.later,undefined);assert.equal(state.revision,n.revision+2);
 const r=state.history[first.requestId].result.gameplayResistance[0];
 assert.deepEqual([r.skill,r.roll,r.total,r.outcome,r.learning.gained],['observation',18,20,'win',2]);
 assert.equal(state.actors.a.mana,100);assert.equal(state.actors.b.mana,28);
 assert.equal(state.actors.b.agency.goals[0].done,false);
 assert.equal(state.actors.b.agency.memory.at(-1).targetId,'challenge');
 assert.equal(state.targets.challenge.context.uses,0);
 assert.doesNotMatch(JSON.stringify(result),/deception|Reader|specialty/);
 assert.match(JSON.stringify(result.steps[0].action),/observation/);
 assert.deepEqual(reconcileGmBatch(reload(state),batch,'gm').steps,result.steps);
});

test('a prior person record can become an independent rival without rewriting a fact or disclosing a name',async()=>{
 const {disclosedName}=await import('./character-presentation.mjs');
 const original=register(fresh(),{entities:{reader:person},facts});
 const n=register(original,{actors:{b:rival()},checkProfiles:{b:{person:'reader'}},targets:{task:contest()}});
 assert.deepEqual(n.world,original.world);assert.equal(disclosedName(n,'a','b'),'Unidentified person');
 const duplicate=author(n,{actors:{c:rival()},checkProfiles:{c:{person:'reader'}}});
 assert.equal(duplicate.state,n);
 n.actors.a.knowledge.push('fact-lesson');assert.equal(disclosedName(n,'a','b'),'Reader');
 const preview=inspectLocalActions(n,'a','player').options.find(o=>o.targetId==='task').check;
 assert.deepEqual(preview,{skill:'deception',attribute:'presence',modifier:2,opposed:true});
 assert.equal(n.time,0);assert.deepEqual(n.actors.b.agency.consents,[]);
});

test('repeated failure cannot farm a modifier and practical skill gains require confirmed actions',()=>{
 let n=register(fresh(),{targets:Object.fromEntries(Array.from({length:4},(_,i)=>['hold-'+i,task('balance',{}, {dc:22})]))});
 for(let i=0;i<4;i++){
  const out=act(n,'hold-'+i);
  assert.equal(out.result.success,false);
  assert.equal(out.result.check.learning?.gained,i?undefined:1);
  n=reload(out.state);
 }
 assert.deepEqual(view(n,'a','player').practicalSkills,[{skill:'balance',practice:1,successes:0,setbacks:4,bonus:0,next:3}]);
});

test('a check uses the selected ability for minimum capability and cannot succeed on unrelated general strength',()=>{
 const n=register(fresh(),{checkProfiles:{a:{attributes:{perception:17,dexterity:9}}},targets:{
  read:task('observation',{}, {minimumAttribute:16}),move:task('footwork',{}, {minimumAttribute:12})}});
 assert.equal(act(n,'read').result.status,'committed');
 assert.equal(act(n,'move').result.reason,'capability');
 assert.equal(act(n,'move').state,n);
});
