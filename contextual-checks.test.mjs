import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent as resolve,validate,view,inspectLocalActions,inspectOriginalManuscript} from './engine.mjs';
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
 // The same minute of work uses 90% of a point at this conditioning tier.
 rested(n.actors.a);
 const trained=runGmBatch(n,liveAttempt(n,{check:{skill:'footwork'},seconds:60,dc:1,cost:0}));
 assert.equal(trained.state.actors.a.living.health.effortRemainder,1080);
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

// A single message binds the two original identities and the exact terms.
function liveAttempt(s,extra={}){
 return {campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  attempt:{registrationId:'create-check',requestId:'try-check',targetId:'quick-check',principal:'player',location:'yard',
   description:'Cross the practice yard',seconds:12,cost:2,worldTurns:0,check:{skill:'balance'},dc:12,...extra}};
}
function fullBatch(b){
 const {attempt:x,campaignId,actorId,expectedRevision,rulesVersion}=b;
 const {registrationId,requestId,targetId,principal,location,worldTurns,physical,facts,requiresKnowledge=[],successFacts=[],...terms}=x;
 const target={location,progress:0,context:{actorId,...terms,uses:1,requiresKnowledge,successFacts},...(physical?{physical}:{})};
 return {campaignId,actorId,expectedRevision,steps:[
  {principal:'gm',action:{campaignId,rulesVersion,requestId:registrationId,intent:'gm-register',inputs:{...(facts?{facts}:{}),targets:{[targetId]:target}}}},
  {principal,action:{campaignId,rulesVersion,requestId,actorId,intent:'attempt',targetId},options:{worldTurns}}
 ]};
}
test('unaided interpretation cannot mint a second roll, clock change, practice or discovery',()=>{
 const s=fresh();
 const watch=liveAttempt(s,{dc:20,cost:0,description:'Which hand came up first?',check:{skill:'observation'}});
 const seen=runGmBatch(s,watch);
 assert.equal(seen.state.history['try-check'].result.success,false);
 const state=reload(seen.state),before=JSON.stringify(state);
 for(const skill of ['investigation','recall','tactics','insight','magical-theory']){
  const b=liveAttempt(state,{registrationId:'assumption',targetId:'obvious',requestId:'think',cost:0,
   description:'Sketch the two positions already seen and think about what might fit between them.',
   check:{skill,effort:'none',situation:'prepared'}});
  assert.equal(gmContext(state,'gm','a',{checks:{skill}}).checks.defaultResolution,'interpretation-only');
  for(const request of [b,fullBatch(b)]){
   const out=runGmBatch(state,request);
   assert.equal(out.result.steps[0].reason,'interpretation-only');
   assert.equal(out.state,state);
  }
 }
 assert.equal(JSON.stringify(state),before);
 assert.deepEqual(reconcileGmBatch(state,watch,'gm').steps,seen.result.steps);
});
test('prior knowledge cannot be sold back as a discovery, but independent evidence and actual contests still resolve',()=>{
 const s=register(fresh(),{entities:{reader:person},actors:{b:rival()},facts});
 const evidence=task('investigation',{}, {description:'Check the sentry log for evidence of a decoy',cost:0,dc:6,successFacts:['fact-lesson']});
 const prior=structuredClone(evidence);prior.context.requiresKnowledge=['fact-lesson'];
 assert.equal(author(s,{targets:{prior}}).result.reason,'interpretation-only');
 const n=register(s,{targets:{evidence}});
 const out=act(n,'evidence');
 assert.deepEqual(out.result.discovery.learned,['fact-lesson']);
 assert.equal(author(reload(out.state),{targets:{again:evidence}}).result.reason,'interpretation-only');
 const copy=structuredClone(evidence);copy.context.successFacts=['fact-copy'];
 assert.equal(author(out.state,{facts:{'fact-copy':facts['fact-lesson']},targets:{copy}}).result.reason,'interpretation-only');
 const contest=task('tactics',{opponent:{actorId:'b',skill:'deception'}},{cost:0});
 const m=register(out.state,{targets:{contest}});
 assert.equal(act(m,'contest').result.check.opposed,true);
 const legacy=fresh();
 legacy.targets.old=task('investigation',{}, {cost:0});
 const past=act(reload(legacy),'old');
 assert.ok(past.result.check.learning);
 assert.deepEqual(reload(past.state),past.state);
});
test('the same action can have a concrete downstream consequence without granting a fact',()=>{
 const s=fresh(),plan=task('tactics',{}, {cost:0,dc:6});
 const follow=task('footwork',{}, {cost:0,requiresCompletion:'plan'});
 const n=register(s,{targets:{plan,follow}});
 assert.equal(act(n,'follow').state,n);
 const result=act(n,'plan');
 assert.equal(result.result.success,true);
 assert.equal(act(result.state,'follow').result.status,'committed');
});
test('a compact fixed check and the two explicit steps produce identical campaign state including discovery and practice',()=>{
 const s=register(fresh(),{entities:{reader:person}});
 const b=liveAttempt(s,{dc:6,facts,successFacts:['fact-lesson']});
 const old=runGmBatch(s,fullBatch(b)),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.deepEqual(out.state,old.state);
 assert.equal(out.result.steps[1].success,true);assert.equal(out.state.revision,s.revision+2);
 assert.equal(out.state.time,12);assert.equal(out.state.actors.a.mana,98);
 assert.deepEqual(out.result.steps[0].world.registered,{targets:['quick-check'],facts:['fact-lesson']});
 assert.equal(out.result.facts.length,1);assert.equal(out.result.facts[0].id,'fact-lesson');
 assert.deepEqual(out.result.steps[1],old.result.steps[1]);
 assert.deepEqual(reconcileGmBatch(reload(out.state),b,'gm').steps,out.result.steps);
 assert.equal(runGmBatch(out.state,b).state,out.state);
 const altered=structuredClone(b);altered.attempt.dc++;
 assert.throws(()=>reconcileGmBatch(out.state,altered,'gm'),/unconfirmed/);
 const options=structuredClone(b);options.attempt.worldTurns=1;
 assert.throws(()=>reconcileGmBatch(out.state,options,'gm'),/world-turn budget/);
});
test('an unavailable skill attempt leaves no target, fact, receipt or resource debit, while a normal batch retains its authored prefix',()=>{
 const s=register(fresh(),{entities:{reader:person}}),before=structuredClone(s);
 for(const cause of [{minimumAttribute:20},{location:'far'},{cost:101},{dc:50},{check:{skill:'balance',modifier:12}}]){
  const b=liveAttempt(s,{facts,successFacts:['fact-lesson'],...cause}),out=runGmBatch(s,b);
  assert.equal(out.result.status,'rejected');
  assert.equal(out.result.steps.length,1);assert.equal(out.result.steps[0].status,'rejected');
  assert.equal(out.state,s);assert.deepEqual(s,before);
  assert.equal(reconcileGmBatch(s,b,'gm').status,'unconfirmed');
 }
 const b=liveAttempt(s,{cost:101}),plain=runGmBatch(s,fullBatch(b));
 assert.equal(plain.state.revision,s.revision+1);assert.ok(plain.state.targets['quick-check']);
 assert.throws(()=>reconcileGmBatch(plain.state,b,'gm'),/incomplete GM attempt/);
});
test('a single opposed roll pays on loss or tie and never exposes the reader or their calculation',()=>{
 for(const [seed,outcome] of [[123456789,'loss'],[44,'tie'],[1234,'win']]){
  const s=register(fresh(),{actors:{b:rival()}});s.rng=seed;
  const b=liveAttempt(s,{check:contest().context.check});delete b.attempt.dc;
  const {state,result}=runGmBatch(s,b);
  const r=state.history['try-check'].result;
  assert.equal(r.check.outcome,outcome);assert.equal(result.status,'committed');
  assert.equal(state.time,12);assert.equal(state.actors.a.mana,98);assert.ok(state.history['try-check'].resistance);
  assert.equal(state.targets['quick-check'].context.uses,0);
  assert.deepEqual(reconcileGmBatch(reload(state),b,'gm').steps,result.steps);
  assert.doesNotMatch(JSON.stringify(result),/Reader|observation|resistance/);
  const absent=structuredClone(s);absent.actors.b.location='elsewhere';
  assert.equal(runGmBatch(absent,b).state,absent);
  assert.equal(runGmBatch(absent,b).result.reason,'opponent-unavailable');
 }
});
test('single-check scope forbids substituted principals, extra steps, injected facts, hidden rolls and ambiguous identities',()=>{
 const s=fresh(),before=structuredClone(s);
 for(const patch of [{principal:'gm'},{registrationId:'try-check'},{requestId:''},{worldTurns:6},{inputs:{roll:20}},{facts},{uses:2},{actorId:'b'},{outcome:'win'}])
  assert.throws(()=>runGmBatch(s,liveAttempt(s,patch)),/invalid GM/);
 for(const patch of [{steps:[]},{rulesVersion:'b01'},{actorId:'missing'}])
  assert.throws(()=>runGmBatch(s,{...liveAttempt(s),...patch}),/invalid GM/);
 const b=liveAttempt(s);assert.throws(()=>reconcileGmBatch(s,b,'player'),/unauthorized/);
 const stale={...b,expectedRevision:1};assert.equal(runGmBatch(s,stale).result.reason,'revision-or-replay');
 assert.deepEqual(s,before);
});
test('a lost acknowledgement confirms a single compact publication, including the exact resistance die',async()=>{
 const {executeGmBatch}=await import('./gm-turn.mjs');
 const s=register(fresh(),{actors:{b:rival()}}),b=liveAttempt(s,{check:contest().context.check});delete b.attempt.dc;
 let text=JSON.stringify(s),writes=0;
 const provider={read:async()=>({revision:'v'+writes,text}),replace:async(revision,before,after)=>{
  assert.equal(revision,'v0');assert.equal(before,text);writes++;text=after;throw Error('lost reply');
 }};
 const r=await executeGmBatch(provider,b),saved=decodeCurrent(text,s.campaignId);
 assert.equal(r.status,'committed');assert.equal(saved.history['try-check'].resistance.roll,18);
 assert.deepEqual(reconcileGmBatch(saved,b,'gm').steps,r.steps);
 assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');assert.equal(writes,1);
});

test('private skill context gives the Campaign Bible anchors without setting or rounding a DC',()=>{
 const description='Distinguish two movements during a slow demonstration.';
 const s=register(fresh(),{targets:{
  task:task('observation',{situation:'prepared'},{dc:11,description}),
  extreme:task('balance',{}, {dc:31})
 }});
 const lookup=state=>gmContext(state,'gm','a',{checks:{skill:'observation',situation:'prepared'}}).checks;
 const before=structuredClone(s),preview=lookup(s);
 assert.deepEqual(preview.difficulty.anchors,{
  Trivial:5,Easy:8,Routine:10,Moderate:12,Difficult:15,'Very Difficult':18,
  Extreme:22,Legendary:26,'Near Impossible':'30+'
 });
 assert.match(preview.difficulty.countOnce,/contribution\.parts/);
 assert.deepEqual(preview.contribution.parts,{attribute:2,prepared:1});
 assert.equal(preview.dc,undefined);
 preview.difficulty.anchors.Routine=99;
 assert.equal(lookup(s).difficulty.anchors.Routine,10);
 assert.deepEqual(s,before);
 const {state,result}=act(s);
 assert.equal(result.dc,11);
 assert.equal(result.total-result.roll,3);
 const [last]=lookup(reload(state)).recent;
 assert.equal(last.description,description);
 assert.equal(last.dc,11);
 assert.equal(state.targets.extreme.context.dc,31);
 assert.doesNotMatch(JSON.stringify([state,view(state,'a','player'),actionWindows(result)]),/Near Impossible/);
});

test('small GM skill lookups distinguish actual prior rolls from current capability and never select an insight from text',async()=>{
 const {inspectGmContext}=await import('./bridge.mjs');
 const s=register(fresh(),{entities:{reader:person},actors:{b:rival()},facts,
  targets:{learn:task('tactics',{}, {dc:6,successFacts:['fact-lesson']}),duel:contest()}});
 const n=act(act(s,'learn').state,'duel').state,before=structuredClone(n);
 const query={checks:{skill:'deception',query:'DECoy',limit:1}};
 const x=gmContext(n,'gm','a',query);
 assert.deepEqual(inspectGmContext({text:JSON.stringify(n)},n.campaignId,'gm','a',query),x);
 assert.equal(x.checks.lessons.length,1);assert.equal(x.checks.lessons[0].id,'fact-lesson');
 assert.equal(x.checks.contribution.modifier,2);
 const withLesson=gmContext(n,'gm','a',{checks:{...query.checks,insight:'fact-lesson'}});
 assert.equal(withLesson.checks.contribution.modifier,3);
 assert.equal(withLesson.checks.recent[0].modifier,2);assert.equal(withLesson.checks.recent[0].role,'acting');
 assert.equal(withLesson.checks.recent[0].roll,n.history['act-2'].result.roll);
 assert.equal(x.people,undefined);assert.equal(x.entities,undefined);assert.equal(x.facts,undefined);
 assert.doesNotMatch(JSON.stringify(x),/observation|Reader|resistance/);
 const reader=gmContext(n,'gm','b',{checks:{skill:'observation',query:'decoy'}});
 assert.equal(reader.checks.lessons.length,0);assert.equal(reader.checks.recent[0].role,'resisting');
 assert.deepEqual(reader.checks.difficulty,x.checks.difficulty);
 for(const side of [x,reader]){
  assert.ok(side.checks.recent[0].opposed);
  assert.equal(side.checks.recent[0].dc,undefined);
  assert.equal(side.checks.recent[0].description,undefined);
 }
 assert.equal(reader.checks.recent[0].modifier,n.history['act-2'].resistance.modifier);
 assert.equal(reader.checks.recent[0].roll,n.history['act-2'].resistance.roll);
 assert.doesNotMatch(JSON.stringify(reader),/deception|Runner|decoy/);
 x.checks.recent[0].parts.attribute=100;x.checks.lessons[0].text='changed';
 assert.deepEqual(n,before);
 assert.throws(()=>gmContext(n,'player','a',query),/unauthorized/);
 for(const bad of [{limit:55},{modifier:20},{query:42},{skill:'missing'},{query:'x'.repeat(121)}])
  assert.throws(()=>gmContext(n,'gm','a',{checks:{...query.checks,...bad}}),/invalid/);
});

test('old personal lessons remain available by evidence, with no attribution for ambiguous sources, gates or certain actions',()=>{
 let s=register(fresh(),{entities:{reader:person},actors:{b:rival()},facts,targets:{
  learned:task('tactics',{}, {dc:6,successFacts:['fact-lesson']}),duplicate:task('balance',{}, {actorId:'b',dc:1,successFacts:['fact-lesson']})}});
 const lookup=(n,actor='a')=>gmContext(n,'gm',actor,{checks:{skill:'tactics'}}).checks.lessons;
 assert.equal(lookup(s).length,0);
 const sure=structuredClone(s);sure.targets.learned.context.dc=1;
 assert.equal(lookup(act(sure,'learned').state).length,0);
 s=act(s,'learned').state;delete s.targets.learned.context.check;delete s.history['act-1'].result.check;
 s.actors.b.knowledge.push('fact-lesson');
 assert.equal(lookup(reload(s)).length,1);assert.equal(lookup(s,'b').length,0);
 const review=state=>inspectOriginalManuscript(state,'a','player',{name:'Trial record',sections:[
  {kind:'experiment',title:'Footwork',facts:['fact-lesson']}
 ]}).assessment;
 assert.equal(review(s).originalContributions,1);assert.equal(review(s).subjectGrade,3);
 delete s.targets.duplicate.context.check;s.targets.duplicate.progress=1;s.targets.duplicate.context.uses=0;
 assert.equal(lookup(reload(s)).length,0);
 assert.equal(review(s).originalContributions,0);assert.equal(review(s).accuracy.supported,1);
});

const crossing=(id,role,skill,win=[],loss=[],extra={})=>({id,name:id,role,skill,seconds:12,win,loss,...extra});
const rules=(kind,moves,starts=[moves[0].id],limit=12)=>({entityId:'reader',kind:'fact',discovery:'narrative',text:'The agreed rules.',
 method:{author:'a',name:kind==='game'?'Zodiac Passage':'The turn',kind,moves,starts,limit}});
function taught(s,actorId,fact){
 const o=resolve(s,request(s,{intent:'gm-reveal',inputs:{actorId,facts:[fact]}}),'gm');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));return o.state;
}
test('a game branches on the real opposed result, preserves private resistance and cannot spend a crossing twice',()=>{
 const fact='fact-passage',signs=['rat','ox','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'];
 const game=rules('game',signs.map((id,i)=>crossing(id,'runner','deception',[signs[(i+1)%12]],[signs[(i+11)%12]],{opposition:'observation',tie:[id]})),signs,2);
 let s=register(fresh(),{entities:{reader:person},actors:{b:rival()},facts:{[fact]:game}});
 const menu=(state,after)=>inspectOriginalManuscript(state,'a','player',{method:fact,...(after?{after}:{})});
 assert.equal(menu(s).ready,false);s=taught(s,'a',fact);assert.equal(menu(s).choices.length,12);
 const play=(s,id,move,after)=>{
  const b=liveAttempt(s,{targetId:id,registrationId:'set-'+id,requestId:'play-'+id,requiresKnowledge:[fact],
   method:{fact,move,...(after?{after}:{})},check:{skill:'deception',opponent:{actorId:'b',skill:'observation'}}});
  delete b.attempt.dc;return b;
 };
 assert.equal(runGmBatch(s,play(s,'first','rat')).state,s);
 s=taught(s,'b',fact);
 const b=play(s,'first','rat'),first=runGmBatch(s,b);
 assert.equal(first.result.status,'committed',JSON.stringify(first.result));s=reload(first.state);
 const r=s.history['play-first'].result;
 assert.equal(r.check.outcome,'loss');assert.deepEqual(r.check.method.next,['pig']);
 assert.ok(JSON.stringify(actionWindows(r)).includes('Zodiac Passage'));
 assert.doesNotMatch(JSON.stringify(menu(s,'first')),/resistance|modifier|total|score/);
 assert.deepEqual(menu(s,'first').choices.map(x=>x.move),['pig']);
 assert.deepEqual(reconcileGmBatch(s,b,'gm').steps,first.result.steps);
 const wrong=runGmBatch(s,play(s,'bad','ox','first'));
 assert.equal(wrong.state,s);assert.equal(s.targets.bad,undefined);
 const second=runGmBatch(s,play(s,'second','pig','first'));
 assert.equal(second.result.status,'committed');s=reload(second.state);
 assert.deepEqual(s.history['play-second'].result.check.method.next,[]);
 assert.equal(s.time,24);assert.equal(s.actors.a.mana,96);
 assert.equal(menu(s,'first').ready,false);assert.equal(menu(s,'second').ready,false);
 assert.equal(runGmBatch(s,play(s,'fork','pig','first')).state,s);
 const tampered=structuredClone(s);tampered.history['play-first'].result.check.method.next=['ox'];
 assert.throws(()=>validate(tampered),/method history/);
 const renamed=structuredClone(game);renamed.method.name='Other';renamed.method.parent=fact;
 assert.equal(author(s,{facts:{'fact-rename':renamed}}).result.status,'rejected');
 renamed.method.limit=3;assert.equal(author(s,{facts:{'fact-revised':renamed}}).result.status,'committed');
});

test('a formation requires the next role to be performed by another present actor on their own turn',()=>{
 const fact='fact-formation',formation=rules('formation',[crossing('draw','lead','tactics',['cover']),crossing('cover','wing','balance')]);
 const state=fresh();
 state.actors.b={...structuredClone(state.actors.a),controller:'partner'};
 let s=register(state,{entities:{reader:person},facts:{[fact]:formation}});
 s=taught(taught(s,'a',fact),'b',fact);
 const next=(actorId,move,skill,after)=>task(skill,{},{
  actorId,dc:2,method:{fact,move,...(after?{after}:{})},requiresKnowledge:[fact]});
 s=register(s,{targets:{draw:next('a','draw','tactics')}});
 const first=act(s,'draw');assert.equal(first.result.success,true);s=first.state;
 s=register(s,{targets:{solo:next('a','cover','balance','draw'),wing:next('b','cover','balance','draw')}});
 assert.equal(act(s,'solo').result.reason,'method-role');
 const q=request(s,{intent:'attempt',actorId:'b',targetId:'wing'});
 assert.equal(resolve(s,q,'player').state,s);
 const gone=structuredClone(s);gone.actors.a.location='road';
 assert.equal(resolve(gone,q,'partner').result.reason,'method-participant');
 const joined=resolve(s,q,'partner');assert.equal(joined.result.check.method.status,'completed');
 assert.equal(joined.state.time,24);assert.equal(joined.state.actors.a.mana,98);assert.equal(joined.state.actors.b.mana,98);reload(joined.state);
});

function rested(actor,stamina=100){
 Object.assign(actor.living.health,{stamina,maxStamina:100});
 return actor;
}

test('physical and custom skills use shared stamina, while mental work needs explicit exertion',()=>{
 const s=fresh();rested(s.actors.a);
 for(const skill of ['footwork','balance','athletics','lifting','stealth','wrestling','riding','endurance','swimming','archery','swordsmanship','climbing']){
  const check={skill,...(skill==='climbing'?{attribute:'strength'}:{})};
  const b=liveAttempt(s,{check,seconds:60,cost:0,dc:1});
  const {state,result}=runGmBatch(s,b);
  assert.equal(result.status,'committed',skill);
  assert.equal(state.actors.a.living.health.stamina,99,skill);
  assert.equal(state.history['try-check'].result.roll,null);
  assert.equal(state.actors.a.mana,100);
 }
 const n=register(s,{targets:{
  look:task('observation',{}, {seconds:120}),
  lead:task('observation',{effort:'light'},{seconds:120}),
  lift:task('lifting',{effort:'heavy'},{seconds:120,dc:22}),
  still:task('balance',{effort:'none'},{seconds:120})
 }});
 for(const key of ['look','still'])assert.deepEqual(act(n,key).state.actors.a.living.health,s.actors.a.living.health);
 const lead=act(n,'lead'),lift=act(n,'lift');
 assert.equal(lead.result.staminaDelta,-1);
 assert.equal(lift.result.success,false);assert.equal(lift.result.staminaDelta,-4);
 assert.equal(lift.result.manaDelta,-2);
 assert.deepEqual(lead.result.check.parts,{attribute:2});
 assert.equal(gmContext(n,'gm','a',{checks:{skill:'footwork'}}).checks.effort.level,'moderate');
 assert.equal(gmContext(n,'gm','a',{checks:{skill:'observation'}}).checks.effort.level,'none');
 assert.throws(()=>gmContext(n,'gm','a',{checks:{skill:'footwork',effort:0}}),/invalid/);
});

test('mixed pace consumes the last point exactly, regardless of how the drill is split',()=>{
 const s=fresh();rested(s.actors.a,1);
 const set=(effort,seconds)=>task('footwork',{effort},{seconds,cost:0,dc:1});
 const n=register(s,{targets:{slow:set('light',40),steady:set('moderate',20),finish:set('heavy',10),
  over:set('heavy',11),continuous:set('heavy',30)}});
 const m=reload(act(act(n,'slow').state,'steady').state);
 assert.equal(m.actors.a.living.health.stamina,1);
 assert.equal(act(m,'over').result.reason,'stamina');
 const complete=act(m,'finish');
 assert.equal(complete.result.staminaDelta,-1);
 assert.equal(complete.state.actors.a.living.health.stamina,0);
 assert.deepEqual(complete.state.actors.a.living.health,act(n,'continuous').state.actors.a.living.health);
});

test('short drills carry across saves and skill changes, exact replay, rest and private previews',()=>{
 const s=fresh();rested(s.actors.a);
 const drill=(skill,seconds)=>task(skill,{effort:'light'},{seconds,cost:0,dc:1});
 const n=register(s,{targets:{first:drill('footwork',45),second:drill('observation',75),whole:drill('balance',120),
  rest:{location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:720,uses:1,manaRecovery:{amount:10,ceiling:100}}}}});
 const first=act(n,'first'),m=reload(first.state);
 assert.equal(first.result.staminaDelta,undefined);assert.equal(m.actors.a.living.health.stamina,100);
 assert.ok(m.actors.a.living.health.effortRemainder);
 assert.deepEqual(resolve(m,attempt(n,'first'),'player'),{state:m,result:first.result});
 const before=structuredClone(m),options=inspectLocalActions(m,'a','player').options;
 assert.equal(options.find(x=>x.targetId==='second').stamina,1);
 assert.doesNotMatch(JSON.stringify([options,view(m,'a','player')]),/effortRemainder/);
 assert.deepEqual(m,before);
 const done=act(m,'second');assert.equal(done.result.staminaDelta,-1);
 assert.deepEqual(done.state.actors.a.living.health,act(n,'whole').state.actors.a.living.health);
 const rest=resolve(m,request(m,{actorId:'a',intent:'rest',targetId:'rest'}),'player');
 assert.equal(rest.result.status,'committed');assert.equal(rest.state.actors.a.living.health.effortRemainder,undefined);
 assert.equal(act(rest.state,'second').result.staminaDelta,undefined);
 for(const value of [-1,1.5,1200]){const invalid=structuredClone(m);invalid.actors.a.living.health.effortRemainder=value;assert.throws(()=>validate(invalid),/effort/);}
});

test('contests spend each body’s own effort on a tie, never on an unfunded or refused attempt',()=>{
 const s=fresh();rested(s.actors.a);s.rng=44;
 const n=register(s,{actors:{b:rested(rival())}});
 const check={skill:'wrestling',effort:'moderate',opponent:{actorId:'b',skill:'wrestling',effort:'heavy'}};
 const batch=liveAttempt(n,{seconds:60,check});delete batch.attempt.dc;
 const {state,result}=runGmBatch(n,batch);
 assert.equal(state.history['try-check'].result.check.outcome,'tie');
 assert.equal(state.actors.a.living.health.stamina,99);
 assert.equal(state.actors.b.living.health.stamina,98);
 assert.equal(state.history['try-check'].resistance.staminaDelta,-2);
 assert.equal(gmContext(state,'gm','b',{checks:{skill:'wrestling'}}).checks.recent[0].staminaDelta,-2);
 assert.equal(gmContext(state,'gm','a',{checks:{skill:'wrestling'}}).checks.recent[0].staminaDelta,-1);
 assert.equal(state.time,60);assert.doesNotMatch(JSON.stringify(result),/Reader|heavy|resistance/);
 const rows=result.steps[1].action.windows.flatMap(w=>w.rows);
 assert.deepEqual(rows.filter(row=>row.label==='Stamina'),[{label:'Stamina',value:'-1'}]);
 assert.deepEqual(reconcileGmBatch(reload(state),batch,'gm').steps,result.steps);
 for(const [id,stamina,reason] of [['a',0,'physical-capability'],['b',1,'opponent-unavailable']]){
  const low=structuredClone(n);low.actors[id].living.health.stamina=stamina;
  const refused=runGmBatch(low,batch);assert.equal(refused.result.reason,reason);assert.equal(refused.state,low);
 }
 const poor=structuredClone(n);poor.actors.a.living.health.stamina=1;
 const over=liveAttempt(poor,{check:{skill:'swimming'},seconds:61});
 assert.equal(runGmBatch(poor,over).result.reason,'stamina');
 assert.equal(runGmBatch(n,liveAttempt(n,{seconds:Number.MAX_SAFE_INTEGER})).result.reason,'stamina');
 for(const effort of [0,'free',{},'constructor']){
  const bad=structuredClone(batch);bad.attempt.check.opponent.effort=effort;
  assert.equal(runGmBatch(n,bad).state,n);
 }
 const single=register(n,{targets:{task:task('balance',{}, {seconds:60})}});
 assert.equal(resolve(single,{...attempt(single),inputs:{effort:'none'}},'player').state,single);
});

test('NPCs can attempt their own drill in-scene and spend stamina as either side on scheduled turns',()=>{
 const s=fresh();rested(s.actors.a);
 const b=rested(rival());b.agency.routine={interval:60,nextAt:0};
 const challenge=task('wrestling',{effort:'heavy',opponent:{actorId:'a',skill:'balance'}},{actorId:'b',seconds:60});
 const drill=task('footwork',{effort:'light'},{actorId:'b',seconds:120,dc:1});
 b.agency.goals=[{id:'play',intent:'attempt',targetId:'challenge',motive:'growth',priority:100,repeat:false,done:false}];
 const signal=task('deception',{opponent:{actorId:'a',skill:'balance'}},{actorId:'b',seconds:60});
 const n=register(s,{actors:{b},targets:{challenge,drill,signal}});
 const direct=targetId=>({campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[
  {principal:'gm',action:request(n,{intent:'attempt',actorId:'b',targetId})}]});
 const solo=runGmBatch(n,direct('drill'));
 assert.equal(inspectLocalActions(n,'b','gm').options.find(o=>o.targetId==='drill').stamina,1);
 const mixed=runGmBatch(n,direct('signal'));
 assert.equal(mixed.state.actors.a.living.health.stamina,99);
 assert.deepEqual(mixed.state.actors.b.living.health,n.actors.b.living.health);
 assert.equal(solo.result.status,'committed',JSON.stringify(solo.result));
 assert.equal(solo.state.actors.b.living.health.stamina,99);assert.equal(solo.state.actors.a.living.health.stamina,100);
 assert.equal(resolve(n,direct('drill').steps[0].action,'player').state,n);
 const scheduled={...direct('challenge'),steps:[{principal:'player',action:request(n,{intent:'wait',actorId:'a',targetId:'wait-1'}),options:{worldTurns:1}}]};
 for(const batch of [direct('challenge'),scheduled]){
  const {state,result}=runGmBatch(n,batch);
  assert.equal(result.stop,'interruption',JSON.stringify(result));
  assert.equal(state.actors.a.living.health.stamina,99);assert.equal(state.actors.b.living.health.stamina,98);
  const panel=result.steps[0].action.windows.find(w=>w.kind==='skill-check');
  assert.ok(panel.rows.some(r=>r.label==='Stamina'&&r.value==='-1'));
  assert.doesNotMatch(JSON.stringify(result),/wrestling|heavy|Reader/i);
  assert.deepEqual(reconcileGmBatch(reload(state),batch,'gm').steps,result.steps);
 }
});

test('ordinary unrolled physical work supports explicit effort and leaves incidental hazards alone',()=>{
 const s=fresh();rested(s.actors.a);
 const work=physical=>{
  const t=task('balance',{}, {dc:1,seconds:120});delete t.context.check;return {...t,physical};
 };
 const n=register(s,{targets:{load:work({effort:'moderate'}),walk:work({requires:['walk']}),danger:work({onFailure:{damage:4}})}});
 assert.equal(act(n,'load').result.staminaDelta,-2);assert.equal(act(n,'walk').result.staminaDelta,-1);
 assert.equal(inspectLocalActions(n,'a','player').options.find(o=>o.targetId==='load').stamina,2);
 assert.equal(act(n,'danger').result.staminaDelta,undefined);
 assert.equal(author(n,{targets:{bad:work({effort:'tired'})}}).state,n);
});

test('a shared drill charges a participating NPC without a second roll, reward or interval',()=>{
 const s=fresh();rested(s.actors.a);
 const n=register(s,{actors:{b:rested(rival())}});
 const check={skill:'observation',effort:'light',partner:{actorId:'b',effort:'moderate'}};
 const batch=liveAttempt(n,{check,seconds:120,cost:0});
 const {state,result}=runGmBatch(n,batch);
 assert.equal(result.status,'committed',JSON.stringify(result));
 assert.equal(state.actors.a.living.health.stamina,99);assert.equal(state.actors.b.living.health.stamina,98);
 assert.equal(state.time,120);
 const h=state.history['try-check'];
 assert.equal(h.result.check.opposed,false);assert.equal(h.resistance,undefined);
 assert.deepEqual(h.partner,{actorId:'b',staminaDelta:-2});
 assert.doesNotMatch(JSON.stringify(result),/Reader|partner|moderate/);
 assert.equal(gmContext(state,'gm','b',{checks:{skill:'observation'}}).checks.practice,null);
 assert.deepEqual(reconcileGmBatch(reload(state),batch,'gm').steps,result.steps);
 for(const change of [a=>a.location='away',a=>a.living.health.stamina=1,a=>a.living.health.hp=0]){
  const m=structuredClone(n);change(m.actors.b);
  const denied=runGmBatch(m,batch);assert.equal(denied.state,m);assert.equal(denied.result.reason,'partner-unavailable');
 }
 const invalid=structuredClone(batch);invalid.attempt.check.partner.actorId='a';
 assert.equal(runGmBatch(n,invalid).state,n);
});

test('earlier timed attempts contribute once from recognition onward, even across reloads',()=>{
 let s=fresh();
 for(const key of ['oldA','oldB']){
  const t=task('tactics',{},{dc:6});delete t.context.check;
  s.targets[key]=t;
  s=act(reload(s),key).state;
 }
 s=register(s,{targets:{before:task('tactics'),after:task('tactics')}});
 const played=act(s,'before');
 s=reload(played.state);
 const original=structuredClone(s.history['act-3'].result);
 for(const [key,targetId] of [['act-0','oldA'],['act-1','oldB']]){
  s.history[key].priorPractice={skill:'tactics',targetId,at:s.revision};
 }
 s.history=Object.fromEntries(Object.entries(s.history).reverse());
 const ready=reload(s),next=act(ready,'after');
 assert.equal(next.result.check.parts.practice,1);
 assert.equal(original.check.parts.practice,undefined);
 assert.deepEqual(reload(next.state).history['act-3'].result,original);
 assert.equal(view(ready,'a','player').practicalSkills[0].practice,4+(original.success?2:1));
 for(const change of [{at:0},{at:s.revision+1},{skill:'unknown'},{targetId:'oldB'},{practice:25},{personalDc:3}]){
  const bad=structuredClone(s);
  Object.assign(bad.history['act-0'].priorPractice,change);
  assert.throws(()=>validate(bad),/prior practice/);
 }
 const duplicate=structuredClone(s);
 duplicate.history.extra=structuredClone(duplicate.history['act-0']);
 assert.throws(()=>validate(duplicate),/duplicate skill receipt/);
 const modern=structuredClone(s);
 modern.history['act-3'].priorPractice={targetId:'before',skill:'tactics',at:s.revision};
 assert.throws(()=>validate(modern),/prior practice/);
});

test('a documented personal threshold can differ from the historical team result',()=>{
 const s=fresh(),old=task('footwork',{},{dc:20,description:'Keep your own footing on 5 or more.'});
 delete old.context.check;s.targets.old=old;
 const {state,result}=act(reload(s),'old');
 assert.equal(result.success,false);
 state.history['act-0'].priorPractice={targetId:'old',skill:'footwork',at:state.revision,personalDc:5};
 assert.equal(view(reload(state),'a','player').practicalSkills[0].successes,1);
 assert.equal(state.history['act-0'].result.success,false);
});

import {gmPlayerStep} from './gameplay.mjs';
function routine(seconds,effort,extra={},actorId='a'){
 return {location:'yard',progress:0,physical:{effort,...extra},context:{
  actorId,description:'Help clear the courtyard',seconds,cost:0,uses:1,requiresKnowledge:[],successFacts:[]}};
}
function walkBatch(s,physical={effort:'light',requires:['walk']}){
 const b=liveAttempt(s,{physical,seconds:600,description:'Walk to the eating house'});
 for(const key of ['dc','cost','check'])delete b.attempt[key];
 return b;
}
test('a routine walk has no skill, difficulty, roll, learning or replay charge even at minimum aptitude',()=>{
 const s=fresh();rested(s.actors.a);s.actors.a.attribute=1;s.actors.a.proficiency=0;
 const b=walkBatch(s),{state:n,result}=runGmBatch(s,b);
 assert.equal(result.status,'committed',JSON.stringify(result).slice(0,200));
 const r=n.history['try-check'].result;
 assert.equal(n.time,600);assert.equal(n.rng,s.rng);assert.equal(n.actors.a.living.health.stamina,95);
 assert.equal(r.success,true);assert.equal(r.check,undefined);assert.equal(r.dc,null);
 assert.equal(r.roll,null);assert.equal(r.total,null);assert.equal(r.staminaDelta,-5);
 assert.equal(n.actors.a.pursuitLearning,undefined);
 assert.equal(gmContext(n,'gm','a',{checks:{skill:'footwork'}}).checks.practice,null);
 assert.doesNotMatch(JSON.stringify(result.steps),/skill-check|Footwork|modifier/i);
 const loaded=reload(n);
 assert.deepEqual(reconcileGmBatch(loaded,b,'gm').steps,result.steps);
 assert.equal(runGmBatch(loaded,b).state,loaded);
 const changed=structuredClone(b);changed.attempt.physical.effort='heavy';
 assert.throws(()=>reconcileGmBatch(loaded,changed,'gm'),/unconfirmed/);
});
test('routine chores share a clock and price each willing participant without skill reports',()=>{
 const s=fresh();rested(s.actors.a);
 const n=register(s,{actors:{b:rested(rival())}});
 const b=walkBatch(n,{effort:'light',requires:['grip'],partner:{actorId:'b',effort:'moderate'}});
 b.attempt.description='Sweep the courtyard together';
 const {state:m,result}=runGmBatch(n,b);
 assert.equal(result.status,'committed',JSON.stringify(result).slice(0,200));
 assert.equal(m.time,600);assert.equal(m.actors.a.living.health.stamina,95);
 assert.equal(m.actors.b.living.health.stamina,90);assert.equal(m.rng,n.rng);
 assert.equal(m.history['try-check'].result.check,undefined);
 assert.deepEqual(m.history['try-check'].partner,{actorId:'b',staminaDelta:-10});
 assert.doesNotMatch(JSON.stringify(result),/Reader|partner|moderate/);
 assert.deepEqual(reconcileGmBatch(reload(m),b,'gm').steps,result.steps);
 for(const alter of [a=>a.location='away',a=>a.living.health.stamina=9,a=>a.living.health.hp=0,
  a=>a.living.health.injuries.push({id:'hurt',site:'hand',description:'Sprain',blocks:['grip']})]){
  const blocked=structuredClone(n);alter(blocked.actors.b);
  const denied=runGmBatch(blocked,b);assert.equal(denied.state,blocked);assert.equal(denied.result.reason,'partner-unavailable');
 }
});
test('routine work carries fractional costs through a save, respects budgets and cannot award practice',()=>{
 const s=fresh();rested(s.actors.a,2);
 const n=register(s,{targets:{first:routine(45,'light'),second:routine(75,'light'),watch:routine(60,'none'),lift:routine(30,'heavy')}});
 const next=reload(act(n,'first').state);
 const opts=inspectLocalActions(next,'a','player').options.find(o=>o.targetId==='second');
 assert.equal(opts.stamina,1);assert.equal(opts.check,undefined);
 const q=attempt(next,'second');
 const short=gmPlayerStep(next,q,'player',{maxSeconds:74,worldTurns:0});
 assert.equal(short.state,next);assert.equal(short.result.reason,'time-limit');
 const out=gmPlayerStep(next,q,'player',{worldTurns:0,maxSeconds:165,sequence:[{intent:'attempt',targetId:'watch'},{intent:'attempt',targetId:'lift'}]});
 assert.equal(out.state.time,210);assert.equal(out.state.actors.a.living.health.stamina,0);
 assert.equal(out.state.rng,s.rng);assert.equal(out.result.activity.completed,3);
 assert.equal(out.state.actors.a.living.health.effortRemainder,undefined);validate(out.state);
});
test('routine tasks respect injuries, funding and scope and never replace an uncertain action',()=>{
 const s=fresh();rested(s.actors.a,4);
 assert.equal(runGmBatch(s,walkBatch(s)).result.reason,'stamina');
 const injured=structuredClone(s);rested(injured.actors.a);
 injured.actors.a.living.health.injuries.push({id:'hurt',site:'ankle',description:'Sprain',blocks:['walk']});
 assert.equal(runGmBatch(injured,walkBatch(injured)).result.reason,'physical-capability');
 for(const bad of [{effort:'tired'},{effort:'light',partner:{actorId:'a',effort:'light'}},{effort:'light',onFailure:{damage:1}}]){
  assert.equal(runGmBatch(s,walkBatch(s,bad)).state,s);
 }
 for(const patch of [{cost:1},{minimumAttribute:2},{dc:0},{dc:12},{successFacts:['fact-lesson']}]){
  const t=routine(10,'light');Object.assign(t.context,patch);
  assert.equal(author(s,{targets:{t}}).state,s);
 }
 const hard=register(s,{targets:{cross:task('balance',{effort:'light'},{dc:12})}});
 const out=act(hard,'cross');assert.equal(out.result.check.skill,'balance');assert.ok(Number.isInteger(out.result.roll));
});
test('an NPC can carry out local routine work directly or on the shared calendar with no skill check',()=>{
 const s=fresh();rested(s.actors.a);
 const b=rested(rival());b.agency.routine={interval:60,nextAt:0};
 b.agency.goals=[{id:'clean',intent:'attempt',targetId:'chore',motive:'duty',priority:100,repeat:false,done:false}];
 const n=register(s,{actors:{b},targets:{chore:routine(120,'light',{},'b')}});
 const q=request(n,{intent:'attempt',actorId:'b',targetId:'chore'});
 assert.equal(resolve(n,q,'player').state,n);
 const direct=runGmBatch(n,{campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[{principal:'gm',action:q}]});
 assert.equal(direct.state.actors.b.living.health.stamina,99);
 const wait=request(n,{intent:'wait',actorId:'a',targetId:'wait-period-7200'});
 const elapsed=gmPlayerStep(n,wait,'player',{maxSeconds:7200,worldTurns:1});
 assert.equal(elapsed.state.time,7200);assert.equal(elapsed.state.actors.b.living.health.stamina,99);
 for(const m of [direct.state,elapsed.state]){
  validate(m);assert.equal(m.targets.chore.progress,1);assert.equal(m.actors.a.living.health.stamina,100);
  assert.equal(Object.values(m.history).some(h=>h.result.check),false);
 }
});
