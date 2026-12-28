import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,validate,view,resolve,nextNpcTurn,resolveScheduledNpcTurn,resolveWithinTime} from './engine.mjs';
import {inspectSceneState,lockedGameplayOperation,executeGameplay,prepareGameplay,reconcileGameplay,inspectGameplay,inspectComposition,inspectLocalGameplay} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {careMedicine,clinicalStockOwner,wardCapacity} from './physical-health.mjs';
import {decode} from './cloud-adapter.mjs';
import {contextualWindows} from './system-windows.mjs';
import {emptyWorld} from './world-registry.mjs';
import {adventurerProfession} from './adventurer-contracts.mjs';
import {runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};
function provider(s=fixture('alpha'),mode='normal'){
 let state=s,revision=0,writes=0;
 return {read:async()=>({text:JSON.stringify(state),revision:String(revision)}),replace:async(r,b,a)=>{if(r!==String(revision)||b!==JSON.stringify(state)||mode==='before')throw Error('conflict');state=JSON.parse(a);validate(state);revision++;writes++;if(mode==='after')throw Error('lost acknowledgement');},writes:()=>writes};
}
test('a checked opening is used once and never carried to another request or provider readback',()=>{
 const s=fixture('alpha');
 let scans=0;
 s.targets=new Proxy(s.targets,{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
 // A stale request reaches the resolver but never clones or changes the world.
 const stale={...q,expectedRevision:1};
 assert.equal(lockedGameplayOperation(s,stale,'player').result.reason,'revision');
 assert.equal(scans,1);
 s.targets.invalid={location:'yard',progress:0,arcane:{}};
 assert.throws(()=>lockedGameplayOperation(s,stale,'player'),/invalid arcane target/);
 assert.throws(()=>lockedGameplayOperation(s,q,'player',{worldTurns:0}),/invalid arcane target/);
 delete s.targets.invalid;
 const snap={revision:'0',text:JSON.stringify(s)};
 const write=prepareGameplay(snap,q,'player',{worldTurns:0});
 assert.equal(write.kind,'write');
 const committed=JSON.parse(write.after);
 assert.equal(reconcileGameplay({text:write.after},q,'player').receiptRevision,1);
 committed.targets.stone.progress=-1;
 const malformed={revision:'1',text:JSON.stringify(committed)};
 assert.throws(()=>reconcileGameplay(malformed,q,'player'),/invalid target/);
 assert.throws(()=>prepareGameplay(malformed,q,'player'),/invalid target/);
 assert.throws(()=>lockedGameplayOperation(committed,q,'player'),/invalid target/);
});

test('gameplay resolves one action with atomic provider commit and never repeats a committed action',async()=>{
 const p=provider();const first=await executeGameplay(p,q,'player',{worldTurns:0});assert.equal(first.status,'committed');assert.equal(first.receiptRevision,1);assert.equal(first.action.windows[0].rows[0].value,'-10');assert.equal(first.current.revision,1);const after=await p.read();
 assert.deepEqual(await executeGameplay(p,q,'player',{worldTurns:5}),first);assert.deepEqual(await p.read(),after);assert.equal(p.writes(),1);
 assert.equal((await executeGameplay(p,{...q,requestId:'different'},'player')).reason,'revision');assert.equal(p.writes(),1);
});
test('locked local gameplay and provider gameplay share exact state, receipt and replay',async()=>{
 const s=fixture('alpha'),p=provider(structuredClone(s));
 const local=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 const remote=await executeGameplay(p,q,'player',{worldTurns:0});
 assert.deepEqual(JSON.parse(JSON.stringify(local.state)),JSON.parse((await p.read()).text));
 assert.deepEqual(local.result,remote);assert.equal(s.revision,0);
 const replay=lockedGameplayOperation(local.state,q,'player',{worldTurns:5});
 assert.equal(replay.state,local.state);assert.deepEqual(replay.result,local.result);
 const stale=lockedGameplayOperation(local.state,{...q,requestId:'stale'},'player');
 assert.equal(stale.state,local.state);assert.equal(stale.result.reason,'revision');
 assert.throws(()=>lockedGameplayOperation(s,{...q,campaignId:'other'},'player'),/campaign mismatch/);
});
test('provider drafts retain old receipts and all activity steps in exact key order',async()=>{
 const start=fixture('alpha');start.actors.a.living=ordinaryHuman('Traveller');
 const wait={...q,intent:'wait',targetId:'wait-60'};
 const earlier=lockedGameplayOperation(start,wait,'player',{worldTurns:0}).state;
 const previous=JSON.stringify(earlier),p=provider(earlier,'after');
 const request={...wait,expectedRevision:1,requestId:'7'},options={worldTurns:0,repeat:5};
 const independent=lockedGameplayOperation(earlier,request,'player',options);
 const reply=await executeGameplay(p,request,'player',options),saved=await p.read();
 assert.equal(reply.activity.completed,5);
 assert.equal(saved.text,JSON.stringify(independent.state));
 assert.deepEqual(reply,independent.result);
 assert.deepEqual(Object.keys(independent.state.history).slice(0,2),['7','one']);
 assert.equal(independent.state.history['7'].result.gameplayActivity.endRevision,6);
 assert.deepEqual(await executeGameplay(p,request,'player',options),reply);
 assert.equal(p.writes(),1);
 independent.state.history.one.result.waiting.seconds=999;
 assert.equal(JSON.stringify(earlier),previous);
 assert.equal((await p.read()).text,saved.text);
});

test('direct in-memory gameplay rejects retired rules before any action or replay',()=>{
 const s=fixture('alpha');delete s.embodiedAscension;const before=JSON.stringify(s);
 const out=lockedGameplayOperation(s,q,'player',{worldTurns:0});
 assert.equal(out.state,s);assert.deepEqual(out.result,{status:'rejected',reason:'legacy-embodiment'});assert.equal(JSON.stringify(s),before);
 const current=fixture('alpha'),committed=lockedGameplayOperation(current,q,'player',{worldTurns:0});assert.equal(committed.result.status,'committed');
 const historical=structuredClone(committed.state);delete historical.embodiedAscension;const replay=lockedGameplayOperation(historical,q,'player',{worldTurns:0});
 assert.equal(replay.state,historical);assert.equal(replay.result.reason,'legacy-embodiment');assert.equal(historical.revision,committed.state.revision);
});
test('gameplay reconciles lost acknowledgement and fails closed on absent commit',async()=>{
 const after=provider(fixture('alpha'),'after'),before=provider(fixture('alpha'),'before');
 assert.equal((await executeGameplay(after,q,'player')).status,'committed');assert.equal(after.writes(),1);await assert.rejects(executeGameplay(before,q,'player'),/unconfirmed/);assert.equal(before.writes(),0);
 const snap=await before.read();assert.throws(()=>reconcileGameplay(snap,q,'player'),/unconfirmed/);assert.throws(()=>inspectGameplay(snap,'alpha','other','a'),/unauthorized/);assert.equal(prepareGameplay(snap,q,'other').result.reason,'gameplay-scope');assert.throws(()=>prepareGameplay(snap,q,'player',{worldTurns:6}),/budget/);
});

test('H gameplay reports confirmed autonomous attacks on the player without exposing unrelated NPC actions or repeating them',async()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 const npc=(name,location)=>({controller:'world',location,mana:100,attribute:100,proficiency:2,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:60,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:100,nextAt:0}}});
 s.actors.b=npc('Unidentified attacker','yard');s.actors.c=npc('Remote attacker','elsewhere');
 s.actors.b.agency.routine.nextAt=6; // due exactly as the six-second practice ends, remote is older but not scene-relevant
 s.actors.d={controller:'other',location:'elsewhere',mana:100,attribute:14,proficiency:2,knowledge:[],living:ordinaryHuman('Remote victim')};
 const attack=(actorId,opponent,location,damage)=>({location,progress:0,context:{actorId,description:'An assault',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',repeatable:true,fatal:false}});
 s.targets.localAttack=attack('b','a','yard',24);s.targets.remoteAttack=attack('c','d','elsewhere',12);
 for(const [actorId,targetId] of [['b','localAttack'],['c','remoteAttack']])s.actors[actorId].agency.goals.push({id:'attack',targetId,intent:'attempt',motive:'survival',priority:100,repeat:true,done:false});
 validate(s);
 const overdue=structuredClone(s);overdue.time=1200;overdue.actors.b.agency.routine.nextAt=1200;
 assert.equal(nextNpcTurn(overdue,'world',{focusActor:'a'}).actorId,'c');
 assert.equal(nextNpcTurn(s,'world').actorId,'c');
 // The selected plan is consumed once against the same state. The fused
 // scheduler path must retain the precise request fingerprint and result.
 for(const options of [{},{focusActor:'a'},{focusActor:'a',completeBy:4},{focusActor:'a',completeBy:5}]){
  const turn=nextNpcTurn(s,'world',options),expected=turn?resolve(s,turn,'world'):null;
  assert.deepEqual(resolveScheduledNpcTurn(s,'world',options),expected);
 }
 const local=provider(s),one=await executeGameplay(local,q,'player',{worldTurns:1});assert.equal(one.status,'committed');const focused=JSON.parse((await local.read()).text);assert.ok(focused.actors.a.living.health.hp<100);assert.equal(focused.actors.d.living.health.hp,100);assert.equal(focused.revision,2);
 const p=provider(s,'after'),out=await executeGameplay(p,q,'player',{worldTurns:2});assert.equal(out.status,'committed');
 const saved=await p.read(),n=JSON.parse(saved.text);assert.equal(n.revision,3);assert.ok(n.actors.a.living.health.hp<100);assert.ok(n.actors.d.living.health.hp<100);
 const panel=out.action.windows.find(x=>x.kind==='incoming-combat');assert.ok(panel);assert.equal(panel.rows.filter(x=>x.label==='Damage received').length,1);assert.equal(panel.rows.find(x=>x.label==='Damage received').value,100-n.actors.a.living.health.hp);
 assert.ok(!JSON.stringify(panel).includes('Remote'));assert.ok(!JSON.stringify(panel).includes('Unidentified attacker'));assert.ok(out.current.status.windows.some(x=>x.kind==='resources'));
 assert.deepEqual(await executeGameplay(p,q,'player',{worldTurns:5}),out);assert.deepEqual(await p.read(),saved);assert.equal(p.writes(),1);
 const later=structuredClone(n);later.actors.a.living.health.hp=50;
 const historical=reconcileGameplay({text:JSON.stringify(later)},q,'player');assert.deepEqual(historical.action,out.action);
 const ordinary=await executeGameplay(provider(s),q,'player',{worldTurns:0});assert.ok(!ordinary.action.windows.some(x=>x.kind==='incoming-combat'));
 // A normal hit still allows the unrelated remote turn above. But losing
 // consciousness returns the scene before that extra sequential turn.
 const vulnerable=structuredClone(s);vulnerable.actors.a.living.health.hp=1;
 const down=lockedGameplayOperation(vulnerable,q,'player',{worldTurns:2});
 assert.equal(down.state.actors.a.living.health.hp,0);assert.equal(down.state.actors.d.living.health.hp,100);assert.equal(down.state.revision,2);
 assert.ok(down.result.action.windows.some(x=>x.kind==='incoming-combat'));assert.equal(nextNpcTurn(down.state,'world').actorId,'c');
 assert.equal(lockedGameplayOperation(down.state,q,'player',{worldTurns:5}).state,down.state);validate(down.state);
 const resting=structuredClone(s);resting.actors.a.mana=50;resting.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const interrupted=await executeGameplay(provider(resting),{...q,requestId:'interrupted-rest',intent:'rest',targetId:'rest'},'player',{repeat:5,worldTurns:1});
 assert.deepEqual([interrupted.status,interrupted.reason],['rejected','period-not-quiet']);
 const wait={...q,requestId:'wait-near-attack',intent:'wait',targetId:'wait-3600'};
 const imminent=structuredClone(s);imminent.actors.b.agency.routine.nextAt=1;
 for(const worldTurns of [0,1,5]){
  for(const [targetId,repeat] of [['wait-period-86400',1],['wait-3600',24],['wait-60',5]]){
   const out=lockedGameplayOperation(imminent,{...wait,targetId},'player',{repeat,maxSeconds:86400,worldTurns});
   assert.equal(out.result.reason,worldTurns===0&&repeat===1?'period-budget':'period-not-quiet');
   assert.equal(out.state,imminent);
   assert.ok(!JSON.stringify(out.result).includes('Unidentified attacker'));
  }
 }
 // Six one-second intervals may reach the decision, never pass through it.
 const split=lockedGameplayOperation(s,{...wait,targetId:'wait-1'},'player',{worldTurns:0,repeat:24,maxSeconds:10});
 assert.equal(split.result.activity.stop,'period-not-quiet');assert.equal(split.state.time,6);
 assert.equal(lockedGameplayOperation(split.state,{...q,requestId:'train',expectedRevision:6},'player',{worldTurns:0}).result.reason,'period-not-quiet');
 assert.equal(lockedGameplayOperation(split.state,{...wait,targetId:'wait-1'},'player',{worldTurns:0,repeat:24,maxSeconds:10}).state,split.state);


});

test('ordinary freeform attack needs no authored strike and commits exactly once through the gameplay host',async()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.attribute=80;s.actors.a.mana=0;
 Object.assign(s.actors.a.living.health,{stamina:20,maxStamina:100});
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:14,living:ordinaryHuman('Local opponent')};
 s.world.entities.encounter={kind:'person',name:'Local opponent',summary:'A disclosed opponent.',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.facts['fact-encounter']={entityId:'encounter',text:'The traveller recognizes the local opponent.',kind:'fact',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-encounter');
 // No authored combat strike exists in this scenario.
 const p=provider(s,'after'),snap=await p.read(),composition={unarmed:{opponent:'b',tempo:'committed'}};
 const inspect=(state,x=composition)=>inspectComposition({text:JSON.stringify(state)},s.campaignId,'player','a',x);
 const plan=inspect(s);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.seconds,5);assert.deepEqual(plan.expenditure,[{resource:'stamina',amount:5,owner:'actor'}]);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=[];assert.equal(inspect(unknown).ready,false);
 const remote=structuredClone(s);remote.actors.b.location='elsewhere';assert.equal(inspect(remote).ready,false);
 const wounded=structuredClone(s);wounded.actors.a.living.health.injuries.push({id:'arm-wound',site:'arm',description:'Injured arm',blocks:['grip']});assert.equal(inspect(wounded).ready,false);
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=4;assert.equal(inspect(tired).ready,false);
 const distant=structuredClone(s);distant.actors.a.combatCoordinates={location:'yard',x:0,y:0};distant.actors.b.combatCoordinates={location:'yard',x:3,y:0};assert.equal(inspect(distant).reason,'combat-out-of-reach');
 assert.equal(inspect(s,{unarmed:{opponent:'b',tempo:'committed',damage:1000}}).ready,false);
 assert.deepEqual(await p.read(),snap);
 const request={...q,targetId:plan.targetId,intent:plan.intent,inputs:plan.inputs};
 const out=await executeGameplay(p,request,'player',{worldTurns:0});assert.equal(out.status,'committed');assert.equal(out.success,true);
 const after=await p.read(),n=JSON.parse(after.text);assert.equal(n.actors.b.living.health.hp,88);assert.equal(n.actors.a.mana,0);assert.equal(n.actors.a.living.health.stamina,15);assert.equal(n.time,5);assert.equal(n.targets[plan.targetId].combat.fatal,undefined);
 const contact=out.action.windows.find(x=>x.kind==='combat-strike');assert.ok(contact);assert.equal(contact.rows.find(x=>x.label==='Outcome').value,'Contact made');assert.equal(contact.rows.find(x=>x.label==='Damage').value,100-n.actors.b.living.health.hp);assert.equal(contact.rows.find(x=>x.label==='Damage').unit,'HP');
 assert.equal(contact.rows.find(x=>x.label==='Opponent').value,'b');assert.equal(contact.rows.find(x=>x.label==='Condition'),undefined);assert.ok(!contact.rows.some(x=>['guard','nativeAbsorbed','intrinsicProtection'].includes(x.label)));
 assert.equal(inspect(n).reason,'combat-recovering');
 assert.deepEqual(await executeGameplay(p,request,'player',{worldTurns:0}),out);assert.equal(p.writes(),1);assert.deepEqual(await p.read(),after);
});


test('LC-01 record selection hides routine reserves and noble cultivation while keeping real requested records',()=>{
 const v={revision:7,time:60,mana:42,coins:12,location:'highmere',living:{name:'Mira',origin:'mortal',health:{hp:80,maxHp:100,stamina:30,maxStamina:100,injuries:[]}},career:[{title:'Apprentice',cp:4}],memberships:[{name:'Glass League',title:'Member',standing:1}],families:[{id:'family-mira',name:'Mira family'}],arcane:{circle:{name:'Circle 0',number:0},mana:42,capacity:80},martial:{realm:{name:'Body Tempering',next:'Next realm'},awake:true,open:[],vital:10,capacity:20}};
 const before=JSON.stringify(v),ordinary=contextualWindows(v);assert.deepEqual(ordinary.windows.map(x=>x.kind),['character']);assert.ok(ordinary.windows[0].rows.some(x=>x.value==='Apprentice'));assert.ok(!ordinary.windows[0].rows.some(x=>['Mana','Coins'].includes(x.label)));assert.deepEqual(ordinary.windows[0].meters,[]);
 const expanded=contextualWindows(v,{records:['resources','martial','arcane','affiliations','family']});assert.equal(expanded.windows.find(x=>x.kind==='martial').rows[0].value,'Body Tempering');assert.equal(expanded.windows.find(x=>x.kind==='resources').meters[1].current,30);assert.equal(expanded.windows.length,5);
 const noble=contextualWindows(v,{noble:true,records:['arcane','martial','resources']});assert.deepEqual(noble.windows.map(x=>x.kind),['resources']);assert.ok(!noble.available.some(x=>x.kind==='arcane'||x.kind==='martial'));assert.ok(!noble.windows[0].rows.some(x=>x.label==='Mana'));
 assert.deepEqual(contextualWindows(v,{scene:'aftermath'}).windows,[]);assert.ok(contextualWindows(v,{scene:'combat'}).windows.some(x=>x.kind==='resources'));assert.equal(JSON.stringify(v),before);
 assert.throws(()=>contextualWindows(v,{records:'all'}),/record selection/);
});
test('gameplay presents only actual action changes and allows expanded records without advancing the campaign',async()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');const p=provider(s),snap=await p.read();
 const ordinary=inspectGameplay(snap,'alpha','player','a');assert.deepEqual(ordinary.status.windows.map(x=>x.kind),['character']);
 const expanded=inspectGameplay(snap,'alpha','player','a',{records:['resources']});assert.equal(expanded.status.windows[0].kind,'resources');assert.equal(expanded.status.windows[0].rows.find(x=>x.label==='Mana').value,100);assert.deepEqual(await p.read(),snap);
 const out=await executeGameplay(p,q,'player',{worldTurns:0});assert.deepEqual(out.current.status.windows,[]);assert.equal(out.action.windows[0].rows[0].value,'-10');assert.equal(out.current.revision,1);assert.equal(p.writes(),1);
});


test('specialised records respect actual role, authorised fiscal data and separate rift endpoint knowledge',()=>{
 const v={revision:9,time:300,living:{name:'Aren',health:{hp:100,maxHp:100}},career:[{title:'Apprentice',profession:'commerce',cp:3,skills:['trade'],mastery:{trade:20},qualifications:[],reputation:2}],memberships:[{id:'academy',name:'Academy',title:'Student',standing:2}],knownRealms:[{name:'Echo realm',category:'spiritual',stratum:'lower',aether:'rich',fabric:'stable'}],knownRifts:[{name:'Echo passage',from:{location:'landing'},to:null,schedule:'closed',opensAt:400,closesAt:600}],civilianSettlements:[{name:'Public town',owner:'other',resident:50,stability:80},{name:'Own town',owner:'mine',resident:100,food:60,need:20,fiscal:{coins:17,reserveCoins:5,levyPercent:2,dailyCap:4}}],researchOptions:[{targetId:'research-1',intent:'attempt',description:'Examine sample',seconds:60,cost:2,tools:{lens:1},samples:{ore:1}}]};
 const before=JSON.stringify(v),ordinary=contextualWindows(v,{academies:v.memberships});
 assert.deepEqual(ordinary.windows.map(x=>x.kind),['character']);assert.ok(ordinary.available.some(x=>x.kind==='academy'));assert.ok(!ordinary.available.some(x=>x.kind==='military'||x.kind==='commissions'));
 const expanded=contextualWindows(v,{academies:v.memberships,records:['academy','treasury','domain','rift-atlas','skills','research','realm-atlas']});
 assert.equal(expanded.windows.length,7);
 const treasury=expanded.windows.find(x=>x.kind==='treasury');assert.ok(treasury.rows.some(x=>x.label==='Own town'&&x.value===17));assert.ok(!JSON.stringify(treasury).includes('Public town'));
 assert.ok(expanded.windows.find(x=>x.kind==='rift-atlas').rows.some(x=>x.label==='Destination'&&x.value==='Uncharted'));
 assert.deepEqual(expanded.windows.find(x=>x.kind==='research').options,[{targetId:'research-1',intent:'attempt'}]);assert.equal(JSON.stringify(v),before);
 const none=contextualWindows({revision:0,time:0,living:{name:'Newcomer',health:{hp:100,maxHp:100}}});assert.ok(!none.available.some(x=>['academy','treasury','military','research','religion'].includes(x.kind)));
});


test('G03 local exploration discovers ordinary evidence, opens a surveyed passage and recovers finite salvage through the host',async()=>{
 let s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Explorer');
 const context=(location,description,requiresKnowledge,successFacts,dc=4)=>({location,progress:0,context:{actorId:'a',description,dc,cost:1,seconds:60,uses:1,requiresKnowledge,successFacts}});
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=(text)=>({entityId:'chamber',text,kind:'fact',discovery:'resolved'});
 const inputs={entities:{chamber:entity('ruin-chamber','Old chamber'),cache:entity('relic-cache','Recovery deposit')},facts:{'fact-access':fact('A passage was found.'),'fact-notes':fact('A private recovered inscription.'),'fact-secret':fact('Unseen evidence.')},accounts:['a'],items:{fragment:{name:'Inscribed fragment',kind:'relic'}},stocks:{a:{},cache:{fragment:1}},targets:{
  survey:context('yard','Inspect the passage from safe footing',[],['fact-access']),
  record:context('chamber','Document the inscription',['fact-access'],['fact-notes']),
  hidden:{...context('yard','Hidden evidence',[],['fact-secret']),secret:'hidden'},
  enter:{location:'yard',progress:0,travel:{to:'chamber',cost:0,seconds:60,requires:['walk'],concealed:true,knowledge:'fact-access'}},
  exit:{location:'chamber',progress:0,travel:{to:'yard',cost:0,seconds:60,requires:['walk']}},
  salvage:{location:'chamber',progress:0,goods:{kind:'gather',cost:1,seconds:60,dc:0,uses:1,item:'fragment',quantity:1,vendor:'cache',price:0,requiresKnowledge:['fact-notes']}}
 }};
 const initial=resolve(s,{requestId:'site',campaignId:'alpha',expectedRevision:0,rulesVersion:'b02b',intent:'gm-register',inputs},'gm');assert.equal(initial.result.status,'committed',JSON.stringify(initial.result));s=initial.state;
 const p=provider(s),options=async()=>inspectLocalGameplay(await p.read(),'alpha','player','a').options;
 const act=async(targetId,intent)=>{const snap=await p.read(),n=JSON.parse(snap.text),request={...q,requestId:'expedition-'+n.revision,expectedRevision:n.revision,targetId,intent};const out=await executeGameplay(p,request,'player',{worldTurns:0});return {out,request};};
 const journey=async()=>{const {inspectScene}=await import('./gameplay.mjs');return inspectScene(await p.read(),'alpha','player','a',{scene:'exploration'}).status.windows.find(w=>w.kind==='local-journey');};
 const opening=await p.read(),first=await options();assert.ok(first.some(x=>x.targetId==='survey'&&x.kind==='observation'));
 const known=await journey();assert.ok(known.options.some(x=>x.targetId==='survey'));assert.ok(!known.options.some(x=>['enter','hidden','salvage'].includes(x.targetId)));assert.ok(!JSON.stringify(known).includes('fact-secret'));assert.ok(!first.some(x=>['enter','record','hidden','salvage'].includes(x.targetId)));assert.ok(!JSON.stringify(first).includes('fact-access'));assert.deepEqual(await p.read(),opening);
 assert.equal((await act('enter','move')).out.reason,'route-unknown');assert.deepEqual(await p.read(),opening);
 assert.equal((await act('survey','attempt')).out.success,true);assert.ok((await options()).some(x=>x.targetId==='enter'));assert.ok((await journey()).options.some(x=>x.targetId==='enter'));assert.ok(!(await journey()).options.some(x=>x.targetId==='survey'));assert.ok(!(await options()).some(x=>x.targetId==='survey'));
 assert.equal((await act('enter','move')).out.success,true);assert.ok((await options()).some(x=>x.targetId==='record'));assert.ok(!(await options()).some(x=>x.targetId==='salvage'));
 assert.equal((await act('record','attempt')).out.success,true);assert.ok((await options()).some(x=>x.targetId==='salvage'));
 const recovered=await act('salvage','gather');assert.equal(recovered.out.success,true);const after=await p.read(),n=JSON.parse(after.text);assert.equal(n.goods.stocks.a.fragment,1);assert.equal(n.goods.stocks.cache.fragment,undefined);assert.ok(!(await options()).some(x=>x.targetId==='salvage'));
 assert.deepEqual(await executeGameplay(p,recovered.request,'player',{worldTurns:5}),recovered.out);assert.deepEqual(await p.read(),after);
 assert.equal((await act('exit','move')).out.success,true);const final=JSON.parse((await p.read()).text);assert.equal(final.actors.a.location,'yard');assert.equal(final.actors.a.mana,97);assert.ok(!final.actors.a.knowledge.includes('fact-secret'));
});


function travellingGuide(){
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Explorer');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:['fact-passage'],living:ordinaryHuman('Guide'),agency:{personality:{ambition:80,diligence:80,caution:40,compassion:70,sociability:70},relationships:{a:{trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}}};
 s.world.entities.guide={kind:'person',name:'Guide',summary:'Survey guide',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.facts['fact-guide']={entityId:'guide',text:'The guide introduces herself.',kind:'fact',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-guide');
 s.world.entities.chamber={kind:'ruin-chamber',name:'Surveyed chamber',summary:'A known concealed entrance.',links:[],revision:0};
 s.world.facts['fact-passage']={entityId:'chamber',text:'The concealed entrance has been surveyed.',kind:'fact',discovery:'resolved',revision:0};s.actors.a.knowledge.push('fact-passage');
 Object.assign(s.targets,{greet:{location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}},enter:{location:'yard',progress:0,travel:{to:'chamber',cost:2,seconds:60,requires:['walk'],concealed:true,knowledge:'fact-passage'}},exit:{location:'chamber',progress:0,travel:{to:'yard',cost:2,seconds:60,requires:['walk']}}});
 validate(s);
 return s;
}

test('a witnessed assault interrupts play while the injured companion keeps their own decisions and memory',async()=>{
 const s=travellingGuide();
 s.actors.c={...structuredClone(s.actors.b),living:ordinaryHuman('Private raider name'),attribute:70,knowledge:[]};
 const raider=s.actors.c.agency;
 raider.relationships={};raider.routine={interval:30,nextAt:61};
 raider.goals=[{id:'ambush',targetId:'hidden-blow',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 s.targets['hidden-blow']={location:'yard',progress:0,context:{actorId:'c',description:'Private ambush target',cost:1,seconds:4,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'b',damage:60,damageKind:'kinetic',repeatable:true,fatal:false}};
 const invite={...q,intent:'interact',targetId:'greet',inputs:{purpose:'invite-party',utterance:'Will you come down to the river with me?'}};
 const joined=lockedGameplayOperation(s,invite,'player',{worldTurns:0});assert.equal(joined.result.social.outcome,'accepted');
 const before=joined.state,wait={...q,requestId:'watch',intent:'wait',targetId:'wait-1',expectedRevision:before.revision};
 const opts={worldTurns:2,repeat:4,maxSeconds:120};
 for(const [targetId,options] of [['wait-60',{worldTurns:0}],['wait-period-86400',{worldTurns:1,maxSeconds:86400}]]){
  const blocked=lockedGameplayOperation(before,{...wait,targetId},'player',options);
  assert.equal(blocked.state,before);assert.equal(blocked.result.reason,'period-not-quiet');
 }
 const host=provider(before,'after'),out=await executeGameplay(host,wait,'player',opts);
 const saved=await host.read(),n=JSON.parse(saved.text);validate(n);
 assert.equal(out.activity.completed,1);assert.equal(out.activity.stop,'danger');assert.equal(n.time,before.time+5);
 assert.equal(n.actors.a.living.health.hp,100);assert.equal(n.actors.b.living.health.hp,40);
 assert.equal(n.actors.b.controller,'world');assert.equal(n.actors.c.mana,before.actors.c.mana-1);
 assert.ok(n.actors.b.agency.relationships.c.resentment>0);
 assert.ok(n.actors.b.agency.memory.some(x=>x.actorId==='c'&&x.outcome==='attacked-hit'));
 assert.deepEqual(n.history.watch.result.gameplayParty,[{revision:n.revision,name:'Guide',status:'combat',outcome:'struck'}]);
 const alert=out.action.windows.find(x=>x.kind==='party-change');
 assert.deepEqual(alert.rows,[{label:'Guide',value:'Struck'}]);assert.equal(alert.tone,'warning');
 assert.doesNotMatch(JSON.stringify(out),/hidden-blow|Private raider name|Private ambush|attacked-hit|ambush/);
 assert.equal(out.current.party[0].together,true);
 assert.deepEqual(await executeGameplay(host,wait,'player',opts),out);assert.equal(host.writes(),1);
 // The next decision belongs to the companion. A later withdrawal does
 // not replace the original observation or make it happen a second time.
 const later=await executeGameplay(host,{...wait,requestId:'listen',expectedRevision:n.revision},'player',{worldTurns:1});
 assert.equal(later.current.party,undefined);
 assert.equal(later.action.windows.find(x=>x.kind==='party-change').rows[0].value,'Travelling agreement ended');
 const after=await host.read();assert.deepEqual(reconcileGameplay(after,wait,'player',opts).action,out.action);
 assert.equal(host.writes(),2);

 const batch={campaignId:'alpha',actorId:'a',expectedRevision:before.revision,steps:[
  {principal:'player',action:wait,options:{worldTurns:1}},
  {principal:'player',action:{...wait,requestId:'unspent',targetId:'wait-60'},options:{worldTurns:0}}]};
 const played=runGmBatch(before,batch);assert.equal(played.result.stop,'interruption');
 assert.equal(played.state.history.unspent,undefined);assert.deepEqual(played.result.steps[0].action,out.action);
 assert.deepEqual(reconcileGmBatch(played.state,batch,'gm').steps,played.result.steps);
 // No omniscient party notifications for an encounter in another room
 // or one that the observer cannot perceive.
 for(const scenario of ['separated','perception']){
  const other=structuredClone(before);
  if(scenario==='separated')other.actors.c.location=other.actors.b.location=other.targets['hidden-blow'].location='chamber';
  else other.actors.a.living.health.injuries.push({id:'sight',site:'head',description:'Sight obscured',blocks:['perception']});
  const unseen=lockedGameplayOperation(other,{...wait,targetId:'wait-60'},'player',{worldTurns:1});
  assert.equal(unseen.state.actors.b.living.health.hp,40,scenario);assert.equal(unseen.state.history.watch.result.gameplayParty,undefined);
  assert.equal(unseen.result.action.windows.some(x=>x.kind==='party-change'),false);
  assert.equal(lockedGameplayOperation(other,{...wait,targetId:'wait-60'},'player',{worldTurns:0}).result.status,'committed');
 }
 const delayed=structuredClone(before);delayed.actors.c.agency.routine.nextAt=before.time+2;
 const second=lockedGameplayOperation(delayed,wait,'player',opts);
 assert.equal(second.result.activity.completed,2);assert.equal(second.result.activity.stop,'danger');
 assert.deepEqual(second.result.activity.actions[1].action.windows.find(x=>x.kind==='party-change'),alert);
 assert.ok(second.result.current.status.windows.some(x=>x.kind==='resources'));
 const immediate=structuredClone(before);immediate.actors.c.agency.routine.nextAt=before.time;
 immediate.targets['hidden-blow'].combat.damage=100;
 const down=lockedGameplayOperation(immediate,wait,'player',{worldTurns:0});
 assert.equal(down.state.actors.b.living.health.hp,0);
 assert.deepEqual(down.result.action.windows.find(x=>x.kind==='party-change').rows,[{label:'Guide',value:'Incapacitated'}]);
 assert.equal(down.state.revision,before.revision+2);
 const grapple=structuredClone(before),t=grapple.targets['hidden-blow'];
 for(const [id,x] of [['b',0],['c',1]]){
  grapple.actors[id].combatCoordinates={location:'yard',x,y:0};
  Object.assign(grapple.actors[id].living.health,{stamina:40,maxStamina:100});
 }
 t.context.seconds=5;t.combat={kind:'control',mode:'grapple',opponent:'b',requires:['grip','movement'],repeatable:true};
 const held=lockedGameplayOperation(grapple,wait,'player',opts);
 assert.equal(held.state.actors.b.combatHold.holder,'c');assert.equal(held.result.activity.stop,'danger');
 assert.deepEqual(held.result.action.windows.find(x=>x.kind==='party-change').rows,[{label:'Guide',value:'Grappled'}]);
 assert.equal(held.result.current.status.windows.some(w=>w.kind==='combat-condition'),false);
});

test('G03 independent travelling companion follows a witnessed known passage, not an undiscovered one',async()=>{
 const s=travellingGuide();
 const p=provider(s),state=async host=>JSON.parse((await host.read()).text);
 const act=async(host,intent,targetId,inputs,worldTurns=0)=>{const n=await state(host),request={...q,requestId:'journey-'+n.revision,expectedRevision:n.revision,intent,targetId,...(inputs?{inputs}:{})};const out=await executeGameplay(host,request,'player',{worldTurns});assert.equal(out.status,'committed',JSON.stringify(out));return {out,request};};
 const accepted=await act(p,'interact','greet',{purpose:'invite-party',utterance:'Shall we explore the chamber together?'});
 assert.equal(accepted.out.social.outcome,'accepted');
 const before=await state(p),unaware=structuredClone(before);unaware.actors.b.knowledge=[];
 // An independently departing companion changes the intended quiet
 // activity. A bounded routine stops on the actual committed departure.
 const departing=structuredClone(before);departing.actors.b.agency.goals=[{id:'visit',targetId:'enter',intent:'move',motive:'duty',priority:100,repeat:false,done:false}];
 const wait={...q,requestId:'wait-with-companion',expectedRevision:departing.revision,intent:'wait',targetId:'wait-1'},opts={repeat:3,maxSeconds:180,worldTurns:2};
 const departure=lockedGameplayOperation(departing,wait,'player',opts);
 assert.equal(departure.result.activity.completed,1);assert.equal(departure.result.activity.stop,'changed-circumstances');assert.equal(departure.state.time,departing.time+61);
 assert.equal(departure.state.actors.a.location,'yard');assert.equal(departure.state.actors.b.location,'chamber');assert.equal(departure.state.actors.b.mana,98);
 assert.deepEqual(departure.state.history[wait.requestId].result.gameplayParty,[{revision:departing.revision+2,name:'Guide',status:'departed'}]);
 assert.ok(departure.result.action.windows.some(x=>x.kind==='party-change'));assert.equal(departure.result.current.party[0].together,false);
 assert.equal(lockedGameplayOperation(departure.state,wait,'player',opts).state,departure.state);validate(departure.state);
 // The trusted GM batch must also stop on an ordinary single-step
 // witnessed departure, not just an extended gameplay activity.
 const batch=runGmBatch(departing,{campaignId:departing.campaignId,actorId:'a',expectedRevision:departing.revision,steps:[{principal:'player',action:wait,options:{worldTurns:1}},{principal:'player',action:{...wait,requestId:'after-departure'},options:{worldTurns:0}}]});
 assert.equal(batch.result.stop,'interruption');assert.equal(batch.result.steps.length,1);assert.equal(batch.state.history['after-departure'],undefined);assert.equal(batch.state.actors.b.location,'chamber');
 assert.deepEqual(batch.state.history[wait.requestId].result.gameplayParty,departure.state.history[wait.requestId].result.gameplayParty);validate(batch.state);
 // An actual later withdrawal from a present agreement must stop a
 // routine even when there is no player damage, transfer or movement.
 const leaving=structuredClone(before);leaving.actors.b.agency.relationships.a.trust=-90;
 const withdrawn=lockedGameplayOperation(leaving,{...wait,requestId:'withdrawal'},'player',opts);
 assert.equal(withdrawn.result.activity.completed,1);assert.equal(withdrawn.result.activity.stop,'changed-circumstances');assert.equal(withdrawn.result.current.party,undefined);
 assert.deepEqual(withdrawn.state.history.withdrawal.result.gameplayParty,[{revision:leaving.revision+2,name:'Guide',status:'agreement-ended'}]);validate(withdrawn.state);

 const unknown=provider(unaware);const alone=await act(unknown,'move','enter',undefined,1);
 assert.equal(alone.out.current.party[0].together,false);assert.equal((await state(unknown)).actors.b.location,'yard');assert.deepEqual((await state(unknown)).actors.b.knowledge,[]);
 const tired=structuredClone(before);tired.actors.b.mana=1;const low=provider(tired);assert.equal((await act(low,'move','enter',undefined,1)).out.current.party[0].together,false);
 const entered=await act(p,'move','enter',undefined,1),inside=await state(p);
 assert.equal(entered.out.current.party[0].together,true);assert.equal(inside.actors.b.location,'chamber');assert.equal(inside.actors.b.mana,98);assert.equal(inside.actors.a.mana,98);assert.equal(inside.time-before.time,120);
 const saved=await p.read();assert.deepEqual(await executeGameplay(p,entered.request,'player',{worldTurns:5}),entered.out);assert.deepEqual(await p.read(),saved);
 const returned=await act(p,'move','exit',undefined,1),home=await state(p);assert.equal(returned.out.current.party[0].together,true);assert.equal(home.actors.b.location,'yard');assert.equal(home.actors.b.mana,96);assert.equal(home.actors.a.mana,96);
});

test('G03 ordinary adventurer earns guild credibility, agrees terms with a local fieldworker and shares real wages',async()=>{
 const s=fixture('alpha'),guild='guild-adventurers';s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Recruit');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:[],living:ordinaryHuman('Fieldworker'),career:{adventuring:{cp:4,skills:['fieldcraft','monster-lore'],qualifications:['field-license'],reputation:2}},agency:{personality:{ambition:70,diligence:75,caution:60,compassion:65,sociability:55},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}};
 s.world.entities[guild]={kind:'guild',name:'Adventurers Guild',summary:'Local fieldwork charter.',links:[],revision:0};
 s.economy={balances:{a:12,b:10,[guild]:20},professions:{adventuring:adventurerProfession()}};
 s.organisations={[guild]:{roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:1,permissions:['appoint']}},members:{b:{role:'leader',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 const prof=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'adventuring',minimumCP:0,cost:1,seconds:60,dc:1,cp:0,uses:12,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:guild,reputation:0,...extra}});
 Object.assign(s.targets,{greet:{location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}},join:{location:'yard',progress:0,organisation:{id:guild,kind:'join',seconds:60,cost:0,uses:10}},field:prof('apprentice',{skill:'fieldcraft',cp:1}),lore:prof('apprentice',{skill:'monster-lore',cp:1}),license:prof('qualify',{minimumCP:2,requiresSkills:['fieldcraft','monster-lore'],qualification:'field-license',fee:1}),duty:prof('work',{requiresQualifications:['field-license'],requiresSkills:['fieldcraft'],cp:1,wage:2,reputation:1})});
 validate(s);const p=provider(s),state=async()=>JSON.parse((await p.read()).text),projection=async()=>inspectGameplay(await p.read(),'alpha','player','a');
 const act=async(intent,targetId,inputs)=>{const n=await state(),request={...q,requestId:'field-'+n.revision,expectedRevision:n.revision,intent,targetId,...(inputs?{inputs}:{})};const out=await executeGameplay(p,request,'player',{worldTurns:0});assert.equal(out.status,'committed',JSON.stringify(out));return {out,request};};
 const terms={purpose:'invite-party',rewardShare:50,expenseShare:0,utterance:'Would you take fieldwork with me for an equal share?'};
 assert.equal((await projection()).partyInvitations[0].targetId,'greet');assert.equal((await act('interact','greet',terms)).out.social.outcome,'declined');
 await act('join','join');await act('apprentice','field');await act('apprentice','lore');await act('qualify','license');
 assert.equal((await act('interact','greet',terms)).out.social.outcome,'declined');
 await act('work','duty');await act('work','duty');assert.equal((await state()).economy.balances.a,15);
 const before=await state(),accepted=await act('interact','greet',terms);assert.equal(accepted.out.social.outcome,'accepted');assert.equal(accepted.out.current.party[0].rewardShare,50);assert.equal(accepted.out.current.partyInvitations,undefined);
 assert.deepEqual((await state()).actors.b.agency.relationships.a,before.actors.b.agency.relationships.a);
 const reward=await act('work','duty'),n=await state();assert.equal(n.economy.balances.a,16);assert.equal(n.economy.balances.b,11);assert.equal(n.economy.balances[guild],15);assert.ok(reward.out.action.windows.some(x=>x.kind==='party-reward'));
 const saved=await p.read();assert.deepEqual(await executeGameplay(p,reward.request,'player',{worldTurns:5}),reward.out);assert.deepEqual(await p.read(),saved);
 const exit=await act('interact','greet',{purpose:'leave-party',agreement:accepted.request.requestId,utterance:'We should part company here.'});assert.equal(exit.out.social.outcome,'withdrawn');assert.equal(exit.out.current.party,undefined);
});


test('portable native anatomy preserves personal resources and capability gates across Spatial, Genesis and Covenant practice',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const {inspectScene}=await import('./gameplay.mjs');
 const {spatialLifeFoundation}=await import('./world-native-spatial-life.mjs');
 const {faithFoundation}=await import('./starting-world-faiths.mjs');
 const current=spatialLifeFoundation({progressionDifficulty:'high'}),faith=faithFoundation({progressionDifficulty:'high'});
 for(const [key,lawDef,first,locked,recovery,resource] of [
  ['dimensional',current.dimensionalLaws['foundation-dimensional'],'axis-1','facet-1',{kind:'recover',effort:6},'sru'],
  ['transmutation',current.transmutationLaws['foundation-transmutation'],'cellular-axis','cellular-channel-1',{kind:'generate-charge',amount:4},'gcu'],
  ['covenant',faith.covenantLaws['foundation-covenant'],'facet-1','axis-1',{kind:'resonate',amount:4},'cru']
 ]){
  let s=fixture('portable-'+key);s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Practitioner');s.actors.a.attribute=100;
  const law='foundation-'+key,intent='cultivate-'+key,exercise=(kind,extra={},location='yard')=>({location,progress:0,[key]:{law,kind,seconds:8,dc:1,...extra}});
  const targets={sustainedStudy:exercise('study',{subject:{dimensional:'orientation',transmutation:'vital',covenant:'communication'}[key],effort:1}),localRecovery:exercise(recovery.kind,Object.fromEntries(Object.entries(recovery).filter(([k])=>k!=='kind'))),remoteOpening:exercise('open-position',{subject:first},'remote-study'),remoteLocked:exercise('open-position',{subject:locked},'remote-study')};
  const inputs={[key+'Laws']:{[law]:lawDef},[key+'Enroll']:{a:{law,talent:{group:key,disciplines:[key],profile:'F'}}},targets};
  if(key==='dimensional')targets.awaken=exercise('awaken');
  if(key==='transmutation'){
   Object.assign(inputs,{items:current.items,entities:{lab:{kind:'site',name:'Nutrient supply',summary:'Finite stock',links:[]}},stocks:{a:{},lab:{'genesis-nutrient-fruit':4}}});
   targets.gatherFruit={location:'yard',progress:0,goods:{kind:'gather',item:'genesis-nutrient-fruit',vendor:'lab',quantity:4,price:0,cost:0,seconds:1,dc:0,uses:1}};
   targets.awaken={location:'yard',progress:0,context:{actorId:'a',description:'Perceive cellular structure',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law,application:'perceive'}};
   targets.nourish=exercise('nourish',{amount:4});
  }
  if(key==='covenant'){
   s.actors.spirit={controller:'spirit-player',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Spirit')};
   // The ordinary world registry and spirit definition establish the
   // independent participant; perception cannot manufacture an agreement.
   const known=resolve(s,{requestId:'spirit-definition',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{entities:{echo:{kind:'spirit',name:'Echo',summary:'Independent local spirit',links:[{kind:'actor',id:'spirit'}]}},facts:{'fact-echo':{entityId:'echo',kind:'fact',text:'A local spirit exists.',discovery:'narrative'}}}},'gm');
   assert.equal(known.result.status,'committed',JSON.stringify(known.result));s=known.state;
   const revealed=resolve(s,{requestId:'spirit-knowledge',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-reveal',inputs:{actorId:'spirit',facts:['fact-echo']}},'gm');
   assert.equal(revealed.result.status,'committed',JSON.stringify(revealed.result));s=revealed.state;
   inputs.spirits={spirit:{fact:'fact-echo',axis:1,nature:'wind'}};
   targets.awaken=exercise('perceive-spirit',{subject:'spirit'});
  }
  const registered=resolve(s,{requestId:'native-curriculum',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');assert.equal(registered.result.status,'committed',JSON.stringify({key,result:registered.result}));s=registered.state;
  const request=(targetId,action=intent)=>({requestId:'training-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:'a',targetId,intent:action});
  const act=(id,action=intent)=>{const q=request(id,action),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify({key,id,result:r.result}));assert.equal(r.result.success,true);s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player'),r);return r;};
  assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.subject===first&&x.kind==='open-position'));
  act('awaken',key==='transmutation'?'attempt':intent);
  if(key==='transmutation'){act('gatherFruit','gather');act('nourish');act('localRecovery');}
  if(key==='covenant')act('localRecovery');
  // Compare the exact owner state and costs with ordinary certain sessions.
  const sustained={...request('sustainedStudy'),requestId:'sustained-'+key,inputs:{sustainedSessions:100}},opts={maxSeconds:3600,worldTurns:1};
  const consolidated=lockedGameplayOperation(s,sustained,'player',opts);assert.equal(consolidated.result.status,'committed',JSON.stringify({key,result:consolidated.result}));
  const count=consolidated.state.history[sustained.requestId].result.sustained.sessions;assert.ok(count>1);let ordinary=s;
  for(let i=0;i<count;i++){const r=resolve(ordinary,{...request('sustainedStudy'),requestId:'ordinary-'+i,expectedRevision:ordinary.revision},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));ordinary=r.state;}
  assert.deepEqual(consolidated.state[key],ordinary[key]);assert.deepEqual(consolidated.state.actors,ordinary.actors);assert.deepEqual(consolidated.state.targets,ordinary.targets);assert.equal(consolidated.state.rng,ordinary.rng);assert.equal(consolidated.state.time,ordinary.time);assert.deepEqual(consolidated.state[key].a.proofs,s[key].a.proofs);validate(consolidated.state);
  // The chronicle and the individual window must show actual owner
  // deltas, not sessions counted as progress or an absolute reserve.
  const subject=s.targets.sustainedStudy[key].subject,delta=(consolidated.state[key].a.study[subject]??0)-(s[key].a.study[subject]??0);
  const title={dimensional:'Dimensional',transmutation:'Genesis',covenant:'Covenant'}[key],resourceLabel={dimensional:'Spatial resonance units',transmutation:'Genesis charge units',covenant:'Covenant resonance units'}[key];
  const receipt=consolidated.state.history[sustained.requestId].result[key];
  assert.equal(receipt.subject,subject);assert.equal(receipt.studyDelta,delta);assert.ok(delta>0);
  assert.equal(consolidated.result.activity.totals.rows.find(x=>x.label===title+' · '+subject+' study').value,'+'+delta);
  assert.equal(consolidated.result.activity.totals.rows.find(x=>x.label===resourceLabel).value,String(consolidated.state[key].a[resource]-s[key].a[resource]));
  const window=consolidated.result.action.windows.find(x=>x.kind===key);assert.ok(window.rows.some(x=>x.label==='study'&&x.value==='+'+delta));assert.ok(window.rows.some(x=>x.label==='Subject'));
  assert.deepEqual(lockedGameplayOperation(consolidated.state,sustained,'player',opts),consolidated);
  const poor=structuredClone(s);poor[key].a[resource]=2;const bounded=lockedGameplayOperation(poor,sustained,'player',opts);assert.equal(bounded.state[key].a[resource],0);assert.equal(bounded.state.history[sustained.requestId].result.sustained.sessions,2);
  const before=JSON.stringify(s),choices=nativeProgressionOptions(s,'a','player'),option=choices.find(x=>x.kind==='open-position'&&x.subject===first);
  assert.equal(JSON.stringify(s),before);assert.ok(option,JSON.stringify({key,choices}));assert.equal(option.source,'contextual');assert.ok(!choices.some(x=>x.subject===locked&&x.kind==='open-position'));assert.equal(s.targets[option.targetId],undefined);
  const unsuitable=structuredClone(s);delete unsuitable.targets.localRecovery;assert.ok(!nativeProgressionOptions(unsuitable,'a','player').some(x=>x.kind==='open-position'&&x.subject===first));
  const reserve=s[key].a[resource],proofs=[...s[key].a.proofs],remote=structuredClone(s.targets.remoteOpening),time=s.time;
  const quote=option.expenditure.find(x=>x.resource===resource.toUpperCase());assert.ok(quote?.amount>0);
  const scene=inspectScene({text:before},s.campaignId,'player','a',{scene:'training'});assert.deepEqual(scene.options.find(x=>x.targetId===option.targetId).expenditure,option.expenditure);assert.ok(!scene.options.some(x=>x.targetId==='remoteLocked'));assert.equal(JSON.stringify(s),before);
  // The same local practice is independently selected by a motivated
  // practitioner. No authored goal, rank award or remote travel is needed.
  {
   const npc=structuredClone(s);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
   // Isolate anatomy choice from the new optional required theory. The
   // original player fixture and all paid opening assertions stay intact.
   // This independent practitioner has already completed this one study.
   npc[key].a.study[subject]=lawDef.studyRequirements[subject];validate(npc);
   const turn={requestId:'portable-npc-'+key,campaignId:npc.campaignId,rulesVersion:npc.rulesVersion,expectedRevision:npc.revision,actorId:'a',targetId:'a',intent:'npc-turn'};
   const inactive=structuredClone(npc);inactive.actors.a.agency.personality.ambition=10;inactive.actors.a.agency.personality.diligence=10;
   const idle=resolve(inactive,turn,'world');assert.equal(idle.result.reason,'no-feasible-goal');assert.equal(idle.state,inactive);
   // With depleted native reserves, an actual paid recovery must be
   // selected instead. The next turn then funds the same opening.
   const drained=structuredClone(npc);drained[key].a[resource]=0;validate(drained);
   const recovered=resolve(drained,turn,'world');assert.equal(recovered.result.status,'committed',JSON.stringify({key,result:recovered.result}));assert.equal(recovered.result.success,true);assert.equal(recovered.result.npcAction.targetId,'localRecovery');assert.ok(recovered.state[key].a[resource]>0);assert.deepEqual(recovered.state[key].a.open,drained[key].a.open);assert.deepEqual(recovered.state[key].a.proofs,proofs);assert.ok(recovered.state.actors.a.mana<drained.actors.a.mana);assert.equal(recovered.state.targets[option.targetId],undefined);validate(recovered.state);assert.deepEqual(resolve(recovered.state,turn,'world'),recovered);
   const next=structuredClone(recovered.state);next.time=Math.max(next.time,next.actors.a.agency.routine.nextAt);
   const practice=resolve(next,{...turn,requestId:turn.requestId+'-practice',expectedRevision:next.revision},'world');assert.equal(practice.result.status,'committed',JSON.stringify({key,result:practice.result}));assert.equal(practice.result.success,true);assert.equal(practice.result.npcAction.targetId,option.targetId);assert.ok(practice.state[key].a.open.includes(first));assert.ok(practice.state[key].a[resource]<next[key].a[resource]);validate(practice.state);
   const localNpc=structuredClone(npc);localNpc.targets.localOpening={...structuredClone(localNpc.targets.remoteOpening),location:'yard'};validate(localNpc);
   const localReply=resolve(localNpc,turn,'world');assert.equal(localReply.result.status,'committed',JSON.stringify(localReply.result));assert.equal(localReply.result.npcAction.targetId,'localOpening');assert.equal(localNpc[key].a[resource]-localReply.state[key].a[resource],quote.amount);assert.deepEqual(localReply.state[key].a.proofs,proofs);validate(localReply.state);
   const reply=resolve(npc,turn,'world');assert.equal(reply.result.status,'committed',JSON.stringify({key,result:reply.result}));assert.equal(reply.result.success,true);assert.equal(reply.result.npcAction.targetId,option.targetId);assert.ok(reply.state[key].a.open.includes(first));assert.ok(reply.state[key].a[resource]<reserve);assert.deepEqual(reply.state[key].a.proofs,proofs);assert.deepEqual(reply.state.targets.remoteOpening,remote);assert.equal(reply.state.actors.a.location,npc.actors.a.location);assert.equal(reply.state.time,time+option.seconds);validate(reply.state);assert.deepEqual(resolve(reply.state,turn,'world'),reply);
  }
  const p=provider(s),paidRequest=request(option.targetId),paid=await executeGameplay(p,paidRequest,'player',{worldTurns:0});assert.equal(paid.status,'committed',JSON.stringify(paid));assert.equal(paid.success,true);const committed=await p.read();assert.deepEqual(await executeGameplay(p,paidRequest,'player',{worldTurns:5}),paid);assert.deepEqual(await p.read(),committed);s=JSON.parse(committed.text);assert.equal(reserve-s[key].a[resource],quote.amount);
  assert.ok(s[key].a.open.includes(first));assert.ok(s[key].a[resource]<reserve);assert.deepEqual(s[key].a.proofs,proofs);assert.deepEqual(s.targets.remoteOpening,remote);assert.equal(s.time,time+option.seconds);
  assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='open-position'&&x.subject===first));
  if(key==='covenant')assert.equal(s.covenantPacts,undefined);
 }
});

import {actionWindows} from './system-windows.mjs';
import {renderGameplay} from './gameplay-renderer.mjs';
test('Covenant action windows distinguish attained grade from the actual conducting network',()=>{
 const receipt={status:'committed',revision:1,elapsed:5,success:true,covenant:{kind:'channel-harmony',grade:15,conductingGrade:12,cruDelta:-28,strain:9}};
 const action=actionWindows(receipt),panel=action.windows.find(x=>x.kind==='covenant');assert.ok(panel);assert.ok(panel.rows.some(x=>x.label==='Network conducting grade'&&x.value===12));
 const ordinary=actionWindows({...receipt,covenant:{kind:'regulate',grade:15,strain:0}});assert.ok(!ordinary.windows.some(x=>x.rows.some(y=>y.label==='Network conducting grade')));
});
test('contextual skill records retain real native distinctions, allow hiding, and keep noble cultivation private',()=>{
 const v={revision:7,time:10,living:{name:'Artisan',health:{hp:75,maxHp:100}},martial:{realm:{name:'Body Tempering'},awake:true,open:[],techniqueMastery:[{technique:'blade',application:'parry',stage:'Practised',points:12,next:30,training:{points:12,experience:8}}]},arcane:{circle:{name:'Circle 1'},principles:{flame:3}},runic:{order:{name:'First Order'},patterns:{warm:{practice:4}}}};
 const record=contextualWindows(v,{records:['martial-techniques','arcane-principles','runic-patterns'],hidden:['runic-patterns']});
 assert.deepEqual(record.windows.map(x=>x.kind),['martial-techniques','arcane-principles']);assert.ok(record.windows[0].rows.some(x=>x.label==='Training experience'&&x.value===8));
 assert.ok(record.available.some(x=>x.kind==='runic-patterns'));
 assert.deepEqual(contextualWindows(v,{scene:'dialogue'}).windows,[]);
 assert.deepEqual(contextualWindows(v,{noble:true,records:['martial-techniques','arcane-principles','runic-patterns']}).windows,[]);
 assert.throws(()=>contextualWindows(v,{hidden:'all'}),/selection/);
 const action=actionWindows({status:'committed',revision:8,elapsed:5,success:false,martialMastery:{technique:'blade',application:'parry',stage:'Practised',points:12,practice:{gain:0,experience:9,learnedFromFailure:true}},formulaInsight:{principle:'flame',gain:1,study:3,learnedFromFailure:true}});
 assert.ok(action.windows.some(x=>x.kind==='martial-techniques'&&x.rows.some(y=>y.label==='Training experience'&&y.value===9)));assert.ok(action.windows.some(x=>x.kind==='arcane-principles'));
 const current={revision:8,location:'yard',status:record};
 const result={status:'committed',receiptRevision:8,action,current};
 const html=renderGameplay(result);assert.match(html,/data-receipt-revision="8"/);assert.match(html,/Technique refinement/);assert.match(html,/Learning from failure/);
 assert.doesNotMatch(renderGameplay(result,{afterReceiptRevision:8}),/data-receipt-revision/);
 const malicious={revision:8,location:'<script>alert(1)</script>',status:{windows:[{kind:'character',title:'<img src=x>',rows:[{label:'Name',value:'<b>name</b>'}],meters:[]}]}};
 assert.doesNotMatch(renderGameplay(malicious),/<script>|<img src=x>|<b>name/);assert.match(renderGameplay(malicious),/&lt;img src=x&gt;/);
 assert.throws(()=>renderGameplay({status:'committed',secret:'hidden'}),/unsupported/);
 assert.match(renderGameplay({status:'unconfirmed'}),/Retain the original request/);
});

// A complete ordinary healer journey uses the same host, resources and
// consent path as every other player. The opening injury is scenario
// context, not a fabricated result of a player action.
test('G03 artisan healer earns competence, purchases finite ingredients, sells a real dose and treats an independent patient',async()=>{
 const s=fixture('alpha'),shop='clinic',profession='alchemy';
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Apprentice');
 s.world.entities[shop]={kind:'shop',name:'Local preparation exchange',summary:'A finite ordinary medicinal supply.',links:[],revision:0};
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:18,proficiency:1,knowledge:[],living:ordinaryHuman('Injured traveller'),agency:{personality:{ambition:40,diligence:60,caution:45,compassion:60,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.actors.b.living.health.hp=50;
 s.economy={balances:{a:12,b:4,[shop]:20},professions:{alchemy:{skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemical apprentice'},{cp:4,title:'Field alchemist',recognition:{qualifications:['field-alchemy'],mastery:{preparation:20}}}]}}};
 s.goods={items:{herb:{name:'Restorative herb',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,origin:'Local garden',form:'herb',properties:{medicine:80},traits:[]}},solvent:{name:'Solvent',kind:'material'},tools:{name:'Preparation tools',kind:'tool'},draught:{name:'Restorative draught',kind:'medicine'},residue:{name:'Spent preparation',kind:'material'}},stocks:{a:{},b:{},[shop]:{herb:4,solvent:4,tools:1}},recipes:{brew:{inputs:{herb:1,solvent:1},outputs:{draught:1},tools:{tools:1},failure:{residue:1},credential:{profession,qualification:'field-alchemy'},creation:{profession,skills:['preparation'],properties:{medicine:['herb']},challenge:45,medicine:{property:'medicine',divisor:3,maximum:25,seconds:30}}}}};
 const goods=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:60,dc:0,uses:4,...extra}});
 const pro=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession,minimumCP:0,cost:1,seconds:600,dc:1,cp:1,uses:20,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:shop,reputation:0,...extra}});
 const supply={design:'brew',minimumPotency:1};
 Object.assign(s.targets,{training:pro('apprentice',{skill:'preparation',development:{skills:['preparation'],challenge:35}}),exam:pro('qualify',{cp:0,requiresSkills:['preparation'],minimumMastery:{preparation:20},qualification:'field-alchemy',fee:1}),herb:goods('buy',{vendor:shop,item:'herb',quantity:1,price:2}),solvent:goods('buy',{vendor:shop,item:'solvent',quantity:1,price:1}),tools:goods('buy',{vendor:shop,item:'tools',quantity:1,price:3}),brew:goods('craft',{recipe:'brew',cost:2,dc:1}),sale:goods('sell',{vendor:shop,item:'draught',quantity:1,price:5,medicineSupply:supply}),greet:{location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}},care:{location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:25,cost:1,seconds:60,uses:4,consentWindow:300,consentSeconds:30,credential:{profession,qualification:'field-alchemy'},medicine:{item:'draught',amount:1,...supply},study:{skill:'preparation',challenge:50}}}});
 validate(s);
 const p=provider(s),state=async()=>JSON.parse((await p.read()).text);
 const perform=async(intent,targetId,inputs)=>{const n=await state(),request={...q,requestId:'healer-'+n.revision+'-'+targetId,expectedRevision:n.revision,intent,targetId,...(inputs?{inputs}:{})};return {request,out:await executeGameplay(p,request,'player',{worldTurns:0})};};
 const act=async(...args)=>{const x=await perform(...args);assert.equal(x.out.status,'committed',JSON.stringify(x.out));assert.equal(x.out.success,true,JSON.stringify(x.out));return x;};
 assert.equal((await perform('craft','brew')).out.status,'rejected');
 assert.equal((await perform('treat','care')).out.reason,'patient-consent-required');
 for(let i=0;i<12&&((await state()).actors.a.career?.alchemy?.mastery?.preparation??0)<20;i++)await act('apprentice','training');
 await act('qualify','exam');await act('buy','tools');
 const batch=async()=>{await act('buy','herb');await act('buy','solvent');const r=await act('craft','brew');return (await state()).history[r.request.requestId].result.inventory.creation.item;};
 const first=await batch();const beforeSale=await state();
 const sale=await act('sell','sale');assert.equal((await state()).goods.stocks[shop][first],1);assert.equal((await state()).goods.stocks.a[first],undefined);
 assert.equal((await state()).economy.balances.a,beforeSale.economy.balances.a+5);
 const saved=await p.read();assert.deepEqual(await executeGameplay(p,sale.request,'player',{worldTurns:5}),sale.out);assert.deepEqual(await p.read(),saved);
 const second=await batch();const beforeCare=await state(),mastery=beforeCare.actors.a.career.alchemy.mastery.preparation;
 // A disposable independent version of the same genuinely earned
 // artisan must sell the real manufactured dose, not the empty template.
 {
  const worker=structuredClone(beforeCare);worker.actors.a.controller='world';
  worker.actors.a.knowledge.push('sale-known');worker.actors.a.agency={personality:{ambition:20,diligence:60,caution:60,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',livelihood:{coinReserve:worker.economy.balances.a+1,stock:{},opportunities:{sale:'sale-known'}}};
  const request={...q,campaignId:worker.campaignId,requestId:'independent-dose-sale',expectedRevision:worker.revision,actorId:'a',intent:'npc-turn',targetId:'a'};
  const protectedDose=structuredClone(worker);protectedDose.actors.a.agency.livelihood.stock={draught:1};validate(protectedDose);
  assert.equal(resolve(protectedDose,request,'world').result.reason,'no-feasible-goal');
  const protectedLot=structuredClone(worker);protectedLot.actors.a.agency.livelihood.stock={[second]:1};validate(protectedLot);assert.equal(resolve(protectedLot,request,'world').result.reason,'no-feasible-goal');
  validate(worker);const sold=resolve(worker,request,'world');assert.equal(sold.result.status,'committed',JSON.stringify(sold.result));assert.equal(sold.result.npcAction.targetId,'sale');assert.equal(sold.state.goods.stocks.a[second],undefined);assert.equal(sold.state.goods.stocks[shop][second],1);assert.equal(sold.state.economy.balances.a,worker.economy.balances.a+5);assert.equal(sold.state.economy.balances[shop],worker.economy.balances[shop]-5);assert.deepEqual(resolve(sold.state,request,'world'),sold);validate(sold.state);
 }
 assert.equal((await perform('treat','care')).out.reason,'patient-consent-required');
 // The same earned qualification permits a guild ward to use the
 // purchased batch. The healer's own batch must stay untouched.
 {
  const ward=structuredClone(beforeCare),t=ward.targets.care;
  ward.organisations={[shop]:{roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Healer',rank:1,permissions:['appoint','treasury']}},
   members:{a:{role:'leader',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
  t.affiliation={id:shop,roles:['leader']};
  t.healthCare.clinic={healer:'a'};t.healthCare.medicine.institution=shop;
  const request=(n,intent)=>({...q,requestId:'ward-'+n.revision,expectedRevision:n.revision,intent,targetId:'care'});
  const treat=(n,item)=>{
   validate(n);
   assert.equal(resolve(n,request(n,'treat'),'player').result.reason,'patient-consent-required');
   const consent=resolve(n,request(n,'request-care'),'player');
   assert.equal(consent.result.social.outcome,'accepted');
   const action=request(consent.state,'treat'),out=resolve(consent.state,action,'player');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));
   const dose=out.result.health.medicineConsumed;
   assert.equal(dose.owner,shop);assert.equal(dose.item,item);assert.equal(dose.amount,1);
   assert.equal(out.state.time,consent.state.time+t.healthCare.seconds);
   assert.equal(out.state.goods.stocks[shop][item],undefined);assert.equal(out.state.goods.stocks.a[second],1);
   assert.equal(out.state.actors.b.agency.consents.length,0);
   assert.deepEqual(resolve(out.state,action,'player').state,out.state);
   validate(out.state);return dose;
  };
  assert.ok(treat(ward,first).potency>0);
  const fixed=structuredClone(ward),item='moonleaf-draught';
  fixed.goods.items[item]={name:'Moonleaf draught',kind:'medicine'};fixed.goods.stocks[shop][item]=1;
  Object.assign(fixed.targets.care.healthCare,{hp:20,medicine:{item,amount:1,institution:shop}});
  assert.equal(treat(fixed,item).potency,undefined);
  fixed.targets.care.healthCare.hp=21;assert.throws(()=>validate(fixed),/invalid clinical dose/);

  // Resolve the receiving location before freight creates a branch ledger.
  ward.organisations[shop].offices={central:{office:'headquarters',location:'remote'},local:{office:'branch',location:'yard'}};
  const stock=clinicalStockOwner(ward,t);assert.match(stock,/^branch-depot-/);
  assert.equal(careMedicine(ward,'a',t),null);assert.equal(ward.goods.stocks[stock],undefined);
  ward.goods.stocks[stock]={[first]:1};delete ward.goods.stocks[shop][first];
  assert.equal(careMedicine(ward,'a',t),null); // An unrelated account occupies the proposed depot key.
  ward.organisations[shop].logistics={depots:{local:stock}};
  assert.equal(careMedicine(ward,'a',t).owner,stock);assert.equal(careMedicine(ward,'b',t),null);
  t.location='elsewhere';assert.equal(clinicalStockOwner(ward,t),undefined);
  t.location='remote';assert.equal(clinicalStockOwner(ward,t),shop);
 }
 const greeting=await act('interact','greet',{purpose:'converse',utterance:'I have prepared a restorative. How are you feeling?'});
 assert.equal(greeting.out.social.outcome,'welcomed');
 const consent=await act('request-care','care');assert.equal(consent.out.social.outcome,'accepted');
 const treated=await act('treat','care'),n=await state(),receipt=n.history[treated.request.requestId].result;
 assert.equal(receipt.health.patientId,'b');assert.ok(receipt.health.hpDelta>0);assert.equal(n.actors.b.living.health.hp,50+receipt.health.hpDelta);
 assert.equal(n.actors.a.living.health.hp,100);assert.equal(n.goods.stocks.a[second],undefined);assert.equal(n.goods.stocks.a.tools,1);
 assert.ok(n.actors.a.career.alchemy.mastery.preparation>mastery);assert.ok(n.actors.b.agency.relationships.a.trust>1);
 assert.equal(n.actors.b.agency.consents.length,0);assert.equal(n.economy.balances.a,7);assert.equal(Object.values(n.economy.balances).reduce((x,y)=>x+y,0),36);
 assert.equal(n.goods.stocks[shop].herb,2);assert.equal(n.goods.stocks[shop].solvent,2);
 assert.ok(treated.out.action.windows.some(x=>x.kind==='field-medicine'&&x.rows.some(y=>y.label==='Patient'&&y.value==='b')));
 assert.ok(treated.out.action.windows.some(x=>x.rows.some(y=>y.label==='preparation mastery'||y.label==='preparation · experience')));
 const last=await p.read();assert.deepEqual(await executeGameplay(p,treated.request,'player',{worldTurns:5}),treated.out);assert.deepEqual(await p.read(),last);validate(n);
});


import {apexReady,liveApexSetup,fill,av,q as arcaneRequest} from './arcane-test-fixture.mjs';
import {inspectProgression} from './gameplay.mjs';
test('G03 high-level cultivator: earned Dominion Magus funds World manifestation, proves it and advances through the gameplay host',async()=>{
 // Reuse the actual earned native trajectory; no ranks, proof arrays or
 // reserve balances are injected. Exercise the late transition through
 // the same provider used by ordinary natural gameplay.
 const s=fill(apexReady(16,liveApexSetup())),p=provider(s,'after');
 assert.equal(av(s).circle.name,'Dominion Magus');
 const read=async()=>JSON.parse((await p.read()).text);
 const inspect=async()=>inspectGameplay(await p.read(),s.campaignId,'player','a',{records:['arcane']}).status.windows.find(x=>x.kind==='arcane');
 const act=async(target,intent='cultivate-arcane')=>{const before=await read(),request=arcaneRequest(before,target,intent),out=await executeGameplay(p,request,'player',{worldTurns:0});assert.equal(out.status,'committed',JSON.stringify(out));assert.equal(out.success,true,JSON.stringify(out));return {request,out,before,after:await read()};};
 const early=arcaneRequest(s,'circle-16'),opening=await p.read();assert.equal((await executeGameplay(p,early,'player',{worldTurns:0})).status,'rejected');assert.deepEqual(await p.read(),opening);
 if(!av(s).advanced.domain.active)await act('manifest-15');
 const options=inspectProgression(await p.read(),s.campaignId,'player','a').options;assert.ok(options.some(x=>x.targetId==='world'&&x.kind==='raise-world'));
 const world=await act('world');assert.equal(world.after.actors.a.mana,world.before.actors.a.mana-40);assert.ok((await inspect()).rows.some(x=>x.label==='world manifestation'&&x.value==='Active'));
 assert.ok(world.out.action.windows.some(x=>x.kind==='arcaneCultivation'&&x.rows.some(y=>y.label==='Manifestation'&&y.value==='world')));
 const premature=await read();assert.equal((await executeGameplay(p,arcaneRequest(premature,'circle-16'),'player',{worldTurns:0})).status,'rejected');
 const proof=await act('cast-16','attempt');assert.ok(proof.after.arcane.a.apex.worldProofs.includes('spell-16'));assert.ok(proof.after.actors.a.mana<proof.before.actors.a.mana);
 assert.ok(proof.out.action.windows.some(x=>x.kind==='spell-application'&&x.rows.some(y=>y.label==='Manifestation'&&y.value==='world')));
 const advanced=await act('circle-16');assert.equal(av(advanced.after).circle.name,'Sovereign Magus');
 assert.ok(advanced.out.action.windows.some(x=>x.kind==='arcaneCultivation'&&x.rows.some(y=>y.label==='Attained circle'&&y.value==='Sovereign Magus')));
 const committed=await p.read(),writes=p.writes();assert.deepEqual(await executeGameplay(p,advanced.request,'player',{worldTurns:5}),advanced.out);assert.deepEqual(await p.read(),committed);assert.equal(p.writes(),writes);
 assert.equal((await inspect()).rows.find(x=>x.label==='Circle').value,'Sovereign Magus');
});

test('authorised routine rest uses actual individual receipts and stops when recovery is complete',async()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.mana=0;
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const request={...q,requestId:'routine-rest',intent:'rest',targetId:'rest'},options={repeat:5,worldTurns:0};
 const expected=lockedGameplayOperation(s,request,'player',options),p=provider(s),actual=await executeGameplay(p,request,'player',options);
 assert.deepEqual(actual,expected.result);assert.deepEqual(JSON.parse((await p.read()).text),expected.state);assert.equal(p.writes(),1);
 assert.equal(actual.activity.completed,4);assert.equal(actual.activity.stop,'no-recovery-needed');assert.equal(actual.activity.elapsed,7200);assert.equal(actual.current.revision,4);assert.equal(expected.state.actors.a.mana,100);
 assert.deepEqual(actual.activity.actions.map(x=>x.receiptRevision),[1,2,3,4]);assert.ok(actual.activity.actions.every(x=>x.success));
 assert.deepEqual(await executeGameplay(p,request,'player',options),actual);assert.equal(p.writes(),1);
 assert.equal((await executeGameplay(p,request,'player',{...options,repeat:3})).reason,'activity-conflict');
 assert.equal((await executeGameplay(p,{...request,requestId:'different'},'player',options)).reason,'revision');
 assert.equal((await executeGameplay(p,{...request,requestId:'wrong',expectedRevision:4},'other',options)).reason,'gameplay-scope');
 assert.throws(()=>lockedGameplayOperation(s,request,'player',{repeat:6}),/activity count/);
 assert.equal(lockedGameplayOperation(s,q,'player',{repeat:2}).result.reason,'activity-not-routine');
 assert.deepEqual(reconcileGameplay(await p.read(),request,'player'),actual);
});


test('explicit time budgets and ordinary waiting use shared chronology without granting recovery or progression',async()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.mana=20;s.actors.a.living.health.hp=80;
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const wait={...q,requestId:'free-time',intent:'wait',targetId:'wait-600'},opts={repeat:5,maxSeconds:1500,worldTurns:0};
 const p=provider(s),out=await executeGameplay(p,wait,'player',opts),n=JSON.parse((await p.read()).text);
 assert.equal(out.activity.completed,2);assert.equal(out.activity.stop,'time-limit');assert.equal(out.activity.elapsed,1200);assert.equal(out.activity.remaining,300);assert.equal(n.time,1200);assert.equal(n.revision,2);assert.equal(n.rng,s.rng);assert.deepEqual(n.actors,s.actors);assert.deepEqual(n.targets,s.targets);
 assert.equal(n.history[wait.requestId].result.observedProgress,0);assert.equal(n.history[wait.requestId].result.roll,null);
 assert.deepEqual(await executeGameplay(p,wait,'player',opts),out);assert.equal(p.writes(),1);
 assert.equal((await executeGameplay(p,wait,'player',{...opts,maxSeconds:1501})).reason,'activity-conflict');
 assert.deepEqual(reconcileGameplay(await p.read(),wait,'player'),out);
 const html=renderGameplay(out);assert.match(html,/Activity record/);assert.match(html,/20m/);assert.match(html,/5m/);assert.doesNotMatch(renderGameplay(out,{afterReceiptRevision:out.activity.endRevision}),/Activity record/);
 const rest={...q,requestId:'limited-rest',intent:'rest',targetId:'rest'};
 assert.equal(lockedGameplayOperation(s,rest,'player',{maxSeconds:1799,worldTurns:0}).result.reason,'time-limit');
 const rested=lockedGameplayOperation(s,rest,'player',{repeat:5,maxSeconds:3601,worldTurns:0});assert.equal(rested.result.activity.completed,2);assert.equal(rested.result.activity.remaining,1);assert.equal(rested.state.time,3600);assert.equal(rested.state.actors.a.mana,70);assert.equal(rested.result.activity.totals.rows.find(x=>x.label==='Mana').value,'+50');assert.match(renderGameplay(rested.result),/Recorded activity changes/);
 const short=lockedGameplayOperation(s,wait,'player',{repeat:1,maxSeconds:1800,worldTurns:0});assert.equal(short.result.activity.stop,'step-limit');assert.equal(short.result.activity.remaining,1200);
 const exact=lockedGameplayOperation(s,wait,'player',{maxSeconds:600,worldTurns:0});assert.equal(exact.result.activity.stop,'time-limit');assert.equal(exact.result.activity.remaining,0);
 assert.equal(lockedGameplayOperation(s,{...wait,targetId:'wait-3601'},'player',{worldTurns:0}).result.reason,'invalid-wait');
 assert.equal(lockedGameplayOperation(s,wait,'other',{worldTurns:0}).result.reason,'gameplay-scope');
 const collision=structuredClone(s);collision.targets['wait-600']={location:'yard',progress:0};assert.equal(lockedGameplayOperation(collision,wait,'player',{worldTurns:0}).result.reason,'invalid-wait');
 assert.throws(()=>lockedGameplayOperation(s,wait,'player',{maxSeconds:0}),/activity duration/);
});

test('explicit mixed routine schedules share the action owner, elapsed budget and replay contract',async()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.mana=20;
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const request={...q,requestId:'scheduled-day',intent:'wait',targetId:'wait-600'},sequence=[{intent:'rest',targetId:'rest'},{intent:'wait',targetId:'wait-300'},{intent:'rest',targetId:'rest'}],options={sequence,maxSeconds:2700,worldTurns:0};
 const p=provider(s),out=await executeGameplay(p,request,'player',options),n=JSON.parse((await p.read()).text);
 assert.equal(out.activity.requested,4);assert.equal(out.activity.completed,3);assert.equal(out.activity.stop,'time-limit');assert.equal(out.activity.elapsed,2700);assert.equal(out.activity.remaining,0);assert.equal(n.time,2700);assert.equal(n.actors.a.mana,45);assert.equal(n.rng,s.rng);assert.equal(n.targets.rest.progress,1);assert.deepEqual(out.activity.actions.map(x=>x.receiptRevision),[1,2,3]);
 let ordinary=s;for(const [i,step] of [request,...sequence.slice(0,2)].entries())ordinary=resolve(ordinary,{...request,...step,requestId:'individual-'+i,expectedRevision:ordinary.revision},'player').state;
 assert.deepEqual(n.actors,ordinary.actors);assert.deepEqual(n.targets,ordinary.targets);assert.equal(n.time,ordinary.time);assert.equal(n.rng,ordinary.rng);
 assert.deepEqual(await executeGameplay(p,request,'player',options),out);assert.equal(p.writes(),1);
 assert.throws(()=>reconcileGameplay({text:JSON.stringify(n)},request,'player',{...options,sequence:[{intent:'wait',targetId:'wait-600'}]}),/activity-conflict/);
 // Simulate another writer winning with the same first request but a
 // different explicit schedule. Never accept that receipt as ours.
 const competing=provider(s);const winner={...options,sequence:[{intent:'wait',targetId:'wait-600'}]};
 const racing={read:()=>competing.read(),replace:async()=>{await executeGameplay(competing,request,'player',winner);throw Error('conflict');}};
 await assert.rejects(executeGameplay(racing,request,'player',options),/activity-conflict/);assert.equal(competing.writes(),1);
 assert.equal((await executeGameplay(p,request,'player',{...options,sequence:[...sequence.slice(0,2),{intent:'wait',targetId:'wait-1'}]})).reason,'activity-conflict');
 assert.equal(lockedGameplayOperation(s,request,'player',{...options,sequence:[{intent:'practice',targetId:'stone'}]}).result.reason,'activity-not-routine');
 assert.throws(()=>lockedGameplayOperation(s,request,'player',{sequence}),/activity sequence/);
 assert.throws(()=>lockedGameplayOperation(s,request,'player',{...options,sequence:[{intent:'rest',targetId:'rest',actorId:'other'}]}),/activity sequence/);
 assert.throws(()=>lockedGameplayOperation(s,request,'player',{repeat:49,maxSeconds:90000}),/activity count/);
 const day=lockedGameplayOperation(s,{...request,requestId:'quiet-day',targetId:'wait-3600'},'player',{repeat:24,maxSeconds:86400,worldTurns:0});
 assert.equal(day.result.activity.completed,24);assert.equal(day.state.time,86400);assert.equal(day.result.activity.remaining,0);assert.equal(day.state.revision,24);assert.deepEqual(day.state.actors,s.actors);assert.equal(day.state.rng,s.rng);
});


test('calendar-scale quiet passage advances years through the ordinary clock, retains age and exact receipts, and respects known deadlines',async()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.mana=20;
 const year=365*86400,month=30*86400;
 const registered=resolve(s,{campaignId:'alpha',requestId:'calendar',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{calendars:{common:{name:'Common',era:'Concord',year:742,day:0,second:0,weekday:0,weekdays:['First','Second'],months:[{name:'Year',days:365,season:'Spring'}]}},lifecycles:{a:{ageSeconds:20*year}}}},'gm');
 assert.equal(registered.result.status,'committed',registered.result.detail);const start=registered.state;
 const request={...q,expectedRevision:start.revision,requestId:'quiet-years',intent:'wait',targetId:'wait-period-'+month};
 assert.equal(lockedGameplayOperation(start,request,'player').result.reason,'period-budget');
 assert.equal(lockedGameplayOperation(start,request,'player',{maxSeconds:month,worldTurns:0}).result.reason,'period-budget');
 const p=provider(start),options={repeat:24,maxSeconds:2*year,worldTurns:1},first=await executeGameplay(p,request,'player',options),n=JSON.parse((await p.read()).text);
 assert.equal(first.activity.completed,24);assert.equal(first.activity.elapsed,720*86400);assert.equal(first.activity.remaining,10*86400);assert.equal(first.activity.stop,'step-limit');assert.equal(first.current.date.year,743);assert.equal(n.rng,start.rng);assert.deepEqual(n.actors,start.actors);assert.deepEqual(n.targets,start.targets);
 assert.deepEqual(await executeGameplay(p,request,'player',options),first);assert.equal(p.writes(),1);
 const last={...request,requestId:'finish-years',expectedRevision:n.revision,targetId:'wait-period-'+10*86400},finished=await executeGameplay(p,last,'player',{maxSeconds:10*86400,worldTurns:1});const end=JSON.parse((await p.read()).text);
 assert.equal(finished.current.date.year,744);assert.equal(end.time,2*year);assert.equal(end.lifecycles.a.ageSeconds+end.time-end.lifecycles.a.registeredAt,22*year);assert.equal(finished.activity.remaining,0);assert.equal(end.rng,start.rng);assert.deepEqual(end.actors,start.actors);
 assert.equal(lockedGameplayOperation(start,{...request,targetId:'wait-period-'+(month+1)},'player',{maxSeconds:month+1}).result.reason,'activity-not-routine');
 const withDeadline=structuredClone(start);withDeadline.world.entities.notice={kind:'archive',name:'Notice',summary:'A public opportunity',links:[],revision:start.revision};withDeadline.world.facts['fact-notice']={kind:'fact',entityId:'notice',text:'A local opportunity begins in ten days.',discovery:'narrative',revision:start.revision};withDeadline.actors.a.knowledge.push('fact-notice');withDeadline.targets.job={location:'yard',progress:0,opportunity:{intent:'practice',motive:'growth',priority:10,knowledge:'fact-notice',opensAt:10*86400,closesAt:20*86400,uses:1}};validate(withDeadline);
 const interrupted=lockedGameplayOperation(withDeadline,request,'player',options);assert.equal(interrupted.result.activity.completed,1);assert.equal(interrupted.result.activity.stop,'period-boundary');assert.equal(interrupted.state.time,10*86400);assert.equal(interrupted.state.targets.job.opportunity.uses,1);assert.equal(interrupted.state.history[request.requestId].result.waiting.period.boundary,true);
 const unknown=structuredClone(withDeadline);unknown.actors.a.knowledge=[];const unseen=lockedGameplayOperation(unknown,request,'player',{maxSeconds:month});assert.equal(unseen.state.time,month);assert.equal(unseen.result.activity.stop,'time-limit');
});


test('larger explicitly budgeted routine retains every ordinary resolution and exact time ceiling',()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');
 const request={...q,requestId:'recurrent-days',intent:'wait',targetId:'wait-3600'},options={repeat:24,sequence:[{intent:'wait',targetId:'wait-60'}],maxSeconds:24*3660,worldTurns:0};
 const out=lockedGameplayOperation(s,request,'player',options);assert.equal(out.result.activity.completed,48);assert.equal(out.result.activity.elapsed,24*3660);assert.equal(out.result.activity.remaining,0);assert.equal(out.state.revision,48);validate(out.state);
 let individual=s;for(let i=0;i<48;i++){const next={...request,requestId:'independent-'+i,targetId:i%2?'wait-60':'wait-3600',expectedRevision:individual.revision};individual=resolve(individual,next,'player').state;}
 assert.deepEqual(out.state.actors,individual.actors);assert.deepEqual(out.state.targets,individual.targets);assert.equal(out.state.time,individual.time);assert.equal(out.state.rng,individual.rng);
 assert.deepEqual(lockedGameplayOperation(out.state,request,'player',options),out);
 const before=structuredClone(s);assert.equal(resolveWithinTime(s,request,'player',3599).result.reason,'time-limit');assert.deepEqual(s,before);assert.deepEqual(resolveWithinTime(s,request,'player',3600),resolve(s,request,'player'));
});

test('combined scene reads preserve individual projections, action quotes and ownership boundaries',async()=>{
 const {gameplaySceneData,view,worldView,inspectLocalActions,nativeProgressionOptions,inspectPatronageActions,continuityOptions,inspectCivicOrders}=await import('./engine.mjs');
 const {inspectScene}=await import('./gameplay.mjs');
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.world=emptyWorld('gm');
 const before=JSON.stringify(s),snapshot={text:before};
 const common={view:view(s,'a','player'),world:worldView(s,'player','a')};
 const local=inspectLocalActions(s,'a','player');
 assert.deepEqual(gameplaySceneData(s,'a','player'),common);
 assert.deepEqual(gameplaySceneData(s,'a','player',{local:true,scene:'training'}),{...common,local,training:nativeProgressionOptions(s,'a','player')});
 assert.deepEqual(gameplaySceneData(s,'a','player',{local:true,scene:'divine'}),{...common,local,divineTraining:nativeProgressionOptions(s,'a','player').filter(x=>x.intent==='cultivate-godhood'),patronage:inspectPatronageActions(s,'a','player'),continuity:continuityOptions(s,'a','player')});
 assert.deepEqual(gameplaySceneData(s,'a','player',{local:true,scene:'administration'}),{...common,local,administration:inspectCivicOrders(s,'a','player')});
 const administration=inspectScene(snapshot,'alpha','player','a',{scene:'administration'});
 assert.deepEqual(administration.administration.management,[]);assert.deepEqual(administration.options,local.options);
 assert.deepEqual(inspectScene(snapshot,'alpha','player','a').options,local.options);
 assert.equal(JSON.stringify(s),before);
 assert.throws(()=>gameplaySceneData(s,'a','other',{local:true}),/unauthorized/);
 const invalid=structuredClone(s);invalid.revision=-1;
 assert.throws(()=>gameplaySceneData(invalid,'a','player',{local:true}));
});

test('combined receipt and scene reconciliation verifies exact history and never changes the current world',async()=>{
 const {gameplayReceiptData,gameplaySceneData}=await import('./engine.mjs');
 const s=fixture('alpha'),first=resolve(s,q,'player'),later=resolve(first.state,{...q,requestId:'later',expectedRevision:1},'player');
 assert.equal(first.result.status,'committed');assert.equal(later.result.status,'committed');
 const state=later.state,before=JSON.stringify(state),data=gameplayReceiptData(state,q,'player');
 assert.deepEqual(data.receipt,first.result);
 assert.deepEqual(data.data,gameplaySceneData(state,'a','player'));
 assert.equal(data.data.view.revision,2);assert.equal(data.continuation,undefined);
 for(const request of [{...q,requestId:'absent'},{...q,targetId:'other'},{...q,expectedRevision:1}])assert.throws(()=>gameplayReceiptData(state,request,'player'),/unconfirmed/);
 assert.throws(()=>gameplayReceiptData(state,q,'other'),/unconfirmed/);
 assert.equal(JSON.stringify(state),before);
 const malformed=structuredClone(state);malformed.rng=-1;
 assert.throws(()=>gameplayReceiptData(malformed,q,'player'),/invalid save/);
});

test('an NPC physical restraint interrupts bounded player activity and is reported without inventing damage',async()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:200,proficiency:2,knowledge:[],living:ordinaryHuman('Opponent'),agency:{personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[{id:'grapple',targetId:'grapple',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});}
 s.targets.grapple={location:'yard',progress:0,context:{actorId:'b',description:'Attempt a physical restraint',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'grapple',opponent:'a',requires:['grip','movement'],repeatable:true}};
 const request={...q,intent:'wait',targetId:'wait-1'},opts={repeat:3,maxSeconds:30,worldTurns:2},out=lockedGameplayOperation(s,request,'player',opts),receipt=out.state.history[request.requestId].result;
 assert.equal(out.result.status,'committed');assert.equal(out.result.activity.completed,1);assert.equal(out.result.activity.stop,'danger');assert.equal(out.state.time,6);assert.equal(out.state.revision,2);
 assert.equal(out.state.actors.a.living.health.hp,100);assert.equal(out.state.actors.a.combatHold.holder,'b');assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.living.health.stamina,35);assert.equal(receipt.gameplayIncoming,undefined);
 assert.deepEqual(receipt.gameplayControl,[{revision:2,mode:'grapple',established:true,phase:'grappled',until:18}]);
 assert.ok(out.result.action.windows.some(x=>x.kind==='incoming-control'));assert.ok(out.result.activity.actions[0].action.windows.some(x=>x.kind==='incoming-control'));
 // A one-step interactive wait also returns at a newly established hold,
 // rather than using unused turn allowance to advance through its deadline.
 const interactive=structuredClone(s);
 interactive.actors.c=structuredClone(s.actors.b);interactive.actors.c.location='elsewhere';delete interactive.actors.c.combatCoordinates;
 interactive.actors.c.living=ordinaryHuman('Unrelated resident');interactive.actors.c.agency.goals=[{id:'practice',targetId:'remote-practice',intent:'practice',motive:'growth',priority:100,repeat:false,done:false}];
 interactive.targets['remote-practice']={location:'elsewhere',progress:0};
 const held=lockedGameplayOperation(interactive,request,'player',{worldTurns:2});
 assert.equal(held.state.revision,2);assert.equal(held.state.time,6);assert.equal(held.state.actors.a.combatHold.holder,'b');
 assert.equal(held.state.actors.c.mana,100);assert.equal(nextNpcTurn(held.state,'world').actorId,'c');
 assert.equal(lockedGameplayOperation(held.state,request,'player',{worldTurns:5}).state,held.state);validate(held.state);
 const condition=out.result.current.status.windows.find(x=>x.kind==='combat-condition');assert.ok(condition);assert.equal(condition.rows.find(x=>x.label==='Restraint').value,'Grappled');assert.equal(condition.rows.find(x=>x.label==='Hold remaining').value,12);
 const snap={text:JSON.stringify(out.state)},ordinary=inspectGameplay(snap,'alpha','player','a');assert.deepEqual(ordinary.status.windows.find(x=>x.kind==='combat-condition'),condition);
 const releasing=structuredClone(out.state);Object.assign(releasing.actors.b.agency.personality,{ambition:0,compassion:100});releasing.actors.b.agency.routine.nextAt=releasing.time;
 const released=resolveScheduledNpcTurn(releasing,'world');assert.equal(released.result.combat.mode,'release');assert.equal(released.result.combat.established,true);assert.equal(released.state.actors.a.combatHold,undefined);validate(released.state);
 assert.ok(!inspectGameplay({text:JSON.stringify(released.state)},'alpha','player','a').status.windows.some(x=>x.kind==='combat-condition'));
 assert.equal(out.state.actors.a.combatHold.holder,'b');
 // The holder has no disclosed biography or authored player target.
 // Use the response carried by the scene, without guessing an NPC ID.
 const live=structuredClone(s);live.actors.b.attribute=30;
 const grappled=lockedGameplayOperation(live,request,'player',{worldTurns:1}).state;
 const before=JSON.stringify(grappled),scene=inspectSceneState(grappled,'player','a',{scene:'combat'});
 const choices=scene.options.filter(x=>x.kind==='control');
 assert.deepEqual(choices.map(x=>x.mode),['escape','surrender']);
 const [escape,yielding]=choices;
 assert.equal(escape.seconds,3);assert.deepEqual(escape.expenditure,[{resource:'stamina',amount:5,owner:'actor'}]);
 const button=scene.status.windows.find(x=>x.kind==='combat-actions').options.find(x=>x.targetId===escape.targetId);
 assert.deepEqual(button.inputs,escape.inputs);assert.equal(JSON.stringify(grappled),before);
 const attempt={...q,...button,requestId:'escape',expectedRevision:grappled.revision};
 const escaped=lockedGameplayOperation(grappled,attempt,'player',{worldTurns:0});
 assert.equal(escaped.result.status,'committed');assert.equal(escaped.state.time,grappled.time+escape.seconds);
 assert.equal(escaped.state.actors.a.living.health.stamina,grappled.actors.a.living.health.stamina-5);
 assert.equal(!escaped.state.actors.a.combatHold,escaped.result.success);
 assert.equal(lockedGameplayOperation(escaped.state,attempt,'player',{worldTurns:0}).state,escaped.state);
 const tired=structuredClone(grappled);tired.actors.a.living.health.stamina=0;
 assert.deepEqual(inspectSceneState(tired,'player','a',{}).options.filter(x=>x.kind==='control').map(x=>x.targetId),[yielding.targetId]);
 assert.equal(inspectSceneState(released.state,'player','a',{scene:'combat'}).options.some(x=>x.mode==='escape'),false);
 const stale=lockedGameplayOperation(released.state,{...attempt,expectedRevision:released.state.revision},'player',{worldTurns:0});
 assert.equal(stale.result.status,'rejected');assert.equal(stale.state,released.state);

 validate(out.state);assert.deepEqual(lockedGameplayOperation(out.state,request,'player',opts),out);
 const p=provider(s);assert.deepEqual(await executeGameplay(p,request,'player',opts),out.result);assert.equal(p.writes(),1);
});

test('an independent surrender returns a live decision to its recipient without consuming it in unrelated turns',()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 const npc=(name,location)=>({controller:'world',location,mana:100,attribute:100,proficiency:2,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:20,diligence:60,caution:80,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}});
 s.actors.b=npc('Opponent','yard');s.actors.c=npc('Unrelated resident','elsewhere');
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});}
 s.targets.yield={location:'yard',progress:0,context:{actorId:'b',description:'Offer surrender',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'surrender',opponent:'a',requires:[],repeatable:true}};
 s.targets.remote={location:'elsewhere',progress:0};
 for(const [id,targetId,intent] of [['b','yield','attempt'],['c','remote','practice']])s.actors[id].agency.goals=[{id:'goal',targetId,intent,motive:'survival',priority:100,repeat:false,done:false}];
 const request={...q,intent:'wait',targetId:'wait-1'},out=lockedGameplayOperation(s,request,'player',{worldTurns:2}),n=out.state;
 assert.equal(out.result.status,'committed');assert.equal(n.revision,2);assert.equal(n.time,2);
 assert.equal(n.actors.c.mana,100);assert.equal(n.actors.b.combatSurrender.recipient,'a');assert.equal(n.actors.b.combatSurrender.until,17);assert.equal(n.actors.b.combatHold,undefined);
 const panel=out.result.current.status.windows.find(x=>x.kind==='combat-condition');assert.ok(panel);assert.equal(panel.rows.find(x=>x.label==='Response remaining').value,15);
 assert.equal(inspectGameplay({text:JSON.stringify(n)},'alpha','player','a').status.windows.find(x=>x.kind==='combat-condition').rows.find(x=>x.label==='Surrender offered by').value,'b');
 const skip={...request,requestId:'skip-yield',expectedRevision:n.revision,targetId:'wait-period-86400'};
 const blocked=lockedGameplayOperation(n,skip,'player',{worldTurns:1,maxSeconds:86400});assert.equal(blocked.state,n);assert.equal(blocked.result.reason,'period-not-quiet');
 const plan=inspectComposition({text:JSON.stringify(n)},'alpha','player','a',{control:{mode:'capture',opponent:'b'}});assert.ok(plan.ready,JSON.stringify(plan));
 const scene=inspectSceneState(n,'player','a',{scene:'combat'});
 const [choice]=scene.options.filter(x=>x.mode==='capture');
 assert.equal(choice.targetId,plan.targetId);assert.deepEqual(choice.inputs,plan.inputs);
 assert.deepEqual(choice.expenditure,plan.expenditure);
 const late=structuredClone(n);late.time=n.actors.b.combatSurrender.until-choice.seconds+1;
 assert.equal(inspectSceneState(late,'player','a',{scene:'combat'}).options.some(x=>x.mode==='capture'),false);
 const accept={...request,requestId:'accept-yield',expectedRevision:n.revision,targetId:choice.targetId,intent:choice.intent,inputs:choice.inputs};
 const captured=lockedGameplayOperation(n,accept,'player',{worldTurns:0});assert.equal(captured.result.status,'committed');assert.equal(captured.state.history[accept.requestId].result.combat.acceptedSurrender,true);assert.equal(captured.state.actors.b.combatHold.phase,'captured');assert.equal(captured.state.actors.b.combatSurrender,undefined);validate(captured.state);
 const freed=JSON.parse(JSON.stringify(captured.state));validate(freed);
 const release=inspectSceneState(freed,'player','a',{}).options.find(x=>x.mode==='release');
 assert.ok(release);assert.deepEqual(release.expenditure,[]);
 const free={...request,requestId:'release',expectedRevision:freed.revision,intent:release.intent,targetId:release.targetId,inputs:release.inputs};
 const result=lockedGameplayOperation(freed,free,'player',{worldTurns:0});
 assert.equal(result.result.status,'committed');assert.equal(result.state.actors.b.combatHold,undefined);
 assert.equal(result.state.actors.b.controller,'world');assert.equal(result.state.time,freed.time+release.seconds);
 assert.equal(inspectSceneState(result.state,'player','a',{scene:'combat'}).options.some(x=>x.kind==='control'),false);
 assert.equal(lockedGameplayOperation(result.state,free,'player',{worldTurns:0}).state,result.state);validate(result.state);
 assert.equal(lockedGameplayOperation(n,request,'player',{worldTurns:5}).state,n);validate(n);
});


// A live encounter in a mature world must not spend the fighter's short
// defensive window on an arbitrarily overdue distant NPC's routine.
test('combat follow-ups retain the local exchange clock while distant work stays due',()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.time=1200;s.actors.a.living=ordinaryHuman('Traveller');
 const npc=(name,location,targetId,nextAt)=>({controller:'world',location,mana:100,attribute:30,proficiency:2,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:60,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[{id:'task',targetId,intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt}}});
 s.actors.b=npc('Local assailant','yard','local-blow',1203);s.actors.c=npc('Distant worker','elsewhere','remote-work',0);
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.targets['local-blow']={location:'yard',progress:0,context:{actorId:'b',description:'A local blow',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:12,damageKind:'kinetic',repeatable:true}};
 s.targets['remote-work']={location:'elsewhere',progress:0,context:{actorId:'c',description:'Distant activity',dc:1,cost:1,seconds:30,uses:1,requiresKnowledge:[],successFacts:[]}};
 validate(s);assert.equal(nextNpcTurn(s,'world',{focusActor:'a'}).actorId,'c');
 const plan=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{stance:'brace'});assert.equal(plan.ready,true);
 const request={...q,requestId:'local-brace',intent:plan.intent,targetId:plan.targetId,inputs:plan.inputs},guard=lockedGameplayOperation(s,request,'player',{worldTurns:1});
 assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.action.windows.find(w=>w.kind==='combat-defence').rows.find(r=>r.label==='Stance').value,'brace');
 const tactical=guard.result.current.status.windows.find(w=>w.kind==='combat-position');assert.equal(tactical.rows.find(r=>r.label==='Defence remaining').value,guard.state.actors.a.combatGuard.until-guard.state.time);
 assert.equal(guard.state.time,1200+plan.seconds);assert.equal(guard.state.revision,1);assert.deepEqual(guard.state.actors.c,s.actors.c);
 const n=guard.state,wait={...q,requestId:'combat-wait',expectedRevision:n.revision,intent:'wait',targetId:'wait-1'},reply=lockedGameplayOperation(n,wait,'player',{worldTurns:1});
 assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.state.time,n.time+6);assert.ok(reply.state.history[wait.requestId].result.gameplayIncoming?.length);assert.deepEqual(reply.state.actors.c,s.actors.c);assert.equal(nextNpcTurn(reply.state,'world').actorId,'c');assert.equal(lockedGameplayOperation(reply.state,wait,'player',{worldTurns:1}).state,reply.state);validate(reply.state);
});

test('LC-01 zero-cost failed action remains visible, and known history and temperament stay contextual',()=>{
 const action=actionWindows({status:'committed',revision:1,elapsed:1,success:false});
 const current={revision:1,location:'yard',status:{windows:[]}},result={status:'committed',receiptRevision:1,action,current};
 assert.match(renderGameplay(result),/Attempt unsuccessful/);
 assert.doesNotMatch(renderGameplay(result,{afterReceiptRevision:1}),/Attempt unsuccessful/);
 const v={revision:1,time:1,location:'yard',living:{name:'Traveller'},persona:{traits:['Curious','Reserved']},background:{events:[{ageSeconds:2*31536000,text:'Known childhood'}]}};
 const ordinary=contextualWindows(v);assert.ok(ordinary.windows[0].rows.some(r=>r.label==='Temperament'&&r.value==='Curious · Reserved'));assert.ok(!ordinary.windows.some(w=>w.kind==='history'));
 const chronicle=contextualWindows(v,{records:['history']});assert.deepEqual(chronicle.windows[0].rows,[{label:'Age 2',value:'Known childhood'}]);
 assert.deepEqual(contextualWindows(v,{scene:'dialogue'}).windows,[]);
});

test('LC-01 detailed records keep native anatomy, active capacity, and owned gear separate and read-only',()=>{
 const v={revision:9,time:30,living:{name:'Reader'},martial:{realm:{name:'External Force'},anatomy:{meridians:72,totalMeridians:216,gates:120,totalGates:360,refined:36,dantians:[{name:'Lower dantian',formed:true}]}},arcane:{circle:{name:'Third Circle'},structures:['channel-1','formation-1'],intermediate:{sustained:{active:false,until:20}},spells:{flame:{name:'Flame',proven:true,minimum:1,applications:['heat']}}},soul:{transformation:{name:'Soul Projection'},anatomy:{nodes:{formed:4,total:12}},manifestations:{projection:{active:true,until:100}}},dimensional:{attainment:{name:'Realmwalker'},lattice:{pathways:{open:2,total:5}},authority:{active:false,until:20}},transmutation:{stage:{name:'Genesis stage'},matrix:{axes:{cellular:4}},metamorphosis:{kind:'resilience',remaining:2,active:true,until:90}},covenant:{grade:{name:'Covenant grade'},nexus:{groups:{channels:6}},pacts:[{id:'pact',state:{status:'active'}}]},mysticism:{consecration:{name:'Sacred domain'},domain:{active:true,remaining:3,until:90}},godhood:{rank:{name:'Established Divinity'},firmament:{groups:{nodes:{opened:5,total:10}}},reservoir:{balance:42}},runic:{order:{name:'Runic order'},patterns:{coil:{practice:2,applications:['warm'],load:3,mu:4,wear:1}}},portableRunes:{owned:{owner:'a',proven:true,charge:8,capacity:12,integrity:6},offered:{owner:'b',offer:'a',charge:99}},equipment:{weapon:{item:'blade',channel:'kinetic',integrity:{remaining:8,maximum:12},technique:{name:'Known edge',mana:2,remainingCooldown:0}}},inventory:[{item:'blade',name:'Blade',quantity:1}],career:[{title:'Apprentice',profession:'smith',skills:['forging'],skillDegrees:{forging:{name:'Apprentice',mastery:23}},recognitions:['Licensed artisan']}],memberships:[{name:'Guild',title:'Member',role:'member',standing:3}],knowledge:['secret-fact']};
 const snapshot=JSON.stringify(v),records=['martial','arcane','arcane-spells','soul','dimensional','transmutation','covenant','mysticism','godhood','runic-patterns','runic-artifacts','equipment','career','affiliations'];
 const selected=contextualWindows(v,{actorId:'a',records}),get=(kind,title)=>selected.windows.find(p=>p.kind===kind).sections.find(s=>s.title===title).rows;
 for(const [kind,title,key,value] of [['martial','Meridian anatomy','Meridians','72 / 216'],['arcane','Sustained circuit','Status','Inactive'],['arcane-spells','Flame','Applications','heat'],['soul','Soul anatomy','nodes','4 / 12'],['dimensional','Spatial lattice','pathways','2 / 5'],['transmutation','Genesis matrix','cellular',4],['covenant','Covenant nexus','channels',6],['mysticism','domain','Remaining uses',3],['godhood','Divine firmament','nodes','5 / 10'],['runic-patterns','coil','Nominal activation cost',4],['runic-artifacts','owned','Charge',8],['equipment','weapon','Known technique','Known edge'],['career','Apprentice','forging mastery',23],['career','Apprentice','Recognition','Licensed artisan'],['affiliations','Guild','Role','member']])assert.ok(get(kind,title).some(x=>x.label===key&&x.value===value),kind+' '+key);
 assert.ok(!JSON.stringify(selected).includes('offered'));assert.ok(!JSON.stringify(selected).includes('secret-fact'));
 const ordinary=contextualWindows(v,{actorId:'a'});assert.deepEqual(ordinary.windows.map(p=>p.kind),['character']);
 const noble=contextualWindows(v,{actorId:'a',noble:true,records});assert.deepEqual(noble.windows.map(p=>p.kind).sort(),['affiliations','career','equipment','runic-artifacts'].sort());
 const hidden=contextualWindows(v,{actorId:'a',records,hidden:['equipment']});assert.ok(!hidden.windows.some(p=>p.kind==='equipment'));
 const html=renderGameplay({revision:9,location:'yard',status:selected});assert.match(html,/<details class="record-detail"><summary>Meridian anatomy<\/summary>/);assert.match(html,/Known edge/);assert.doesNotMatch(html,/offered|secret-fact/);assert.equal(JSON.stringify(v),snapshot);
});

// An already disclosed rift's recurring schedule must not be rendered as its
// first historical opening. No destination may be inferred from that schedule.
test('LC-01 current rift windows and native funding details are contextual and read-only',()=>{
 const v={revision:8,time:120,knownRifts:[{name:'Cycle',schedule:'open',from:{location:'yard'},to:null,opensAt:10,closesAt:40,windowOpensAt:110,windowClosesAt:140,nextOpensAt:210,stability:80}],combatOptions:[{system:'soul',kind:'strike',ready:true,targetId:'known',description:'Projection',seconds:2,delivery:{kind:'output',amount:100},funding:{uses:3},renewalRequired:['pact-permission'],expenditure:[{resource:'SU',amount:4,owner:'actor'}]}]};
 const before=JSON.stringify(v),p=contextualWindows(v,{records:['rift-atlas','native-combat']}),rift=p.windows.find(x=>x.kind==='rift-atlas'),native=p.windows.find(x=>x.kind==='native-combat');
 assert.ok(rift.rows.some(r=>r.label==='Window closes at'&&r.value===140));assert.ok(rift.rows.some(r=>r.label==='Next opening'&&r.value===210));assert.ok(rift.rows.some(r=>r.label==='Destination'&&r.value==='Uncharted'));assert.ok(!rift.rows.some(r=>r.value===40));
 assert.ok(native.sections[0].rows.some(r=>r.label==='Current funding ceiling'&&r.value===3));assert.ok(native.sections[0].rows.some(r=>r.label==='Renewal required'&&r.value==='pact permission'));
 assert.equal(JSON.stringify(v),before);assert.deepEqual(contextualWindows(v,{scene:'dialogue'}).windows,[]);
});

// A full personal record is a single selected, read-only chronicle, not a
// second character projection or a way to retrieve unselected information.
test('LC-01 expanded personal records have contextual tabs and retain hidden-record boundaries',()=>{
 const v={revision:11,time:40,location:'yard',living:{name:'<Known Reader>',health:{hp:81,maxHp:100}},mana:97,coins:3,kinship:{parents:['p'],legitimacy:'recognised'},relatives:[{id:'p',name:'Known parent',legitimacy:'recognised'}],persona:{traits:['Curious']},arcane:{circle:{name:'Third Circle'},mana:21,capacity:30},inventory:[{item:'book',name:'Known book',quantity:1}],career:[{title:'Reader',profession:'scribe'}],knowledge:['private-fact']};
 const snapshot=JSON.stringify(v),select={actorId:'a',records:['character','family','arcane','inventory']};
 const render=selection=>renderGameplay({revision:11,location:'yard',status:contextualWindows(v,selection)});
 const html=render(select);
 assert.match(html,/<section class="profile"/);assert.match(html,/<label for="personal-record-0">Identity<\/label>/);assert.match(html,/<label for="personal-record-1">Lineage<\/label>/);assert.match(html,/<label for="personal-record-2">Abilities<\/label>/);assert.match(html,/<label for="personal-record-3">Possessions<\/label>/);
 assert.match(html,/Known parent/);assert.match(html,/Third Circle/);assert.match(html,/Known book/);assert.match(html,/&lt;Known Reader&gt;/);assert.doesNotMatch(html,/<Known Reader>|private-fact|data-kind="resources"|<script|<form/);
 const hidden=render({...select,hidden:['family','arcane']});assert.doesNotMatch(hidden,/>Lineage<|>Abilities<|Known parent|Third Circle/);assert.match(hidden,/>Possessions</);
 const noble=render({...select,noble:true});assert.doesNotMatch(noble,/>Abilities<|Third Circle/);
 assert.doesNotMatch(render({actorId:'a'}),/<section class="profile"/);
 assert.equal(JSON.stringify(v),snapshot);
});

test('explicit personal record exposes native-chat sections from the same authorised projection',()=>{
 const v={revision:14,time:12,location:'yard',living:{name:'Reader',health:{hp:70,maxHp:100}},mana:42,coins:9,persona:{traits:['Patient']},kinship:{parents:['p'],legitimacy:'recognised'},relatives:[{id:'p',name:'Known parent',legitimacy:'recognised'}],arcane:{circle:{name:'Third Circle'},mana:42,capacity:60},inventory:[{item:'book',name:'Known book',quantity:1}],knowledge:['private-fact']};
 const before=JSON.stringify(v),opts={actorId:'a',records:['personal']},p=contextualWindows(v,opts);
 assert.equal(p.personalRecord.title,'Reader');
 assert.deepEqual(p.personalRecord.sections.map(x=>x.title),['Identity','Lineage','Abilities','Possessions']);
 assert.ok(p.personalRecord.sections.flatMap(x=>x.records).every(kind=>p.windows.some(w=>w.kind===kind)));
 assert.ok(!p.windows.some(w=>w.kind==='resources'));assert.ok(!JSON.stringify(p).includes('private-fact'));
 const hidden=contextualWindows(v,{...opts,hidden:['family','inventory']});
 assert.deepEqual(hidden.personalRecord.sections.map(x=>x.title),['Identity','Abilities']);
 assert.ok(!hidden.windows.some(w=>['family','inventory'].includes(w.kind)));
 const noble=contextualWindows(v,{...opts,noble:true});assert.ok(!noble.personalRecord.sections.some(x=>x.title==='Abilities'));
 assert.equal(contextualWindows(v,{...opts,hidden:['character']}).personalRecord,undefined);
 const allHidden=contextualWindows(v,{...opts,hidden:['personal']});assert.deepEqual(allHidden.windows,[]);assert.equal(allHidden.personalRecord,undefined);
 const withResources=contextualWindows(v,{...opts,records:['personal','resources']});assert.ok(withResources.windows.some(w=>w.kind==='resources'));assert.ok(!withResources.personalRecord.sections.flatMap(x=>x.records).includes('resources'));
 const normal=contextualWindows(v,{actorId:'a'});assert.equal(normal.personalRecord,undefined);assert.deepEqual(normal.windows.map(x=>x.kind),['character']);
 assert.equal(JSON.stringify(v),before);
});

 test('copper political record displays disclosed project rewards and only authorised escrow',()=>{
 const v={revision:1,time:0,currencyUnit:'copper',living:{name:'Treasurer',health:{hp:100,maxHp:100}},institutionalContracts:[{title:'Bridge repairs',status:'open',reward:15000,projectFunds:15000},{title:'Foreign research prize',status:'open',reward:5000}]};
 const p=contextualWindows(v,{records:['politics']}).windows.find(x=>x.kind==='politics');assert.ok(p.rows.some(x=>x.label==='Published reward'&&x.value==='1 gold · 50 silver'));assert.equal(p.rows.filter(x=>x.label==='Project funds remaining').length,1);assert.equal(p.rows.find(x=>x.label==='Project funds remaining').value,'1 gold · 50 silver');
 });

test('a public greeting and party invitation disclose only the identity the speaker actually knows',()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Duchess Amara'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 for(const [id,name] of [['alias','The miller'],['identity','Duchess Amara']]){
  s.world.entities[id]={kind:'person',name,summary:name,links:[{kind:'actor',id:'b'}],revision:0};
  s.world.facts['fact-'+id]={entityId:id,text:name,kind:'fact',discovery:'narrative',revision:0};
 }
 const scene=()=>inspectGameplay({text:JSON.stringify(s)},'alpha','player','a');
 s.actors.a.knowledge=['fact-alias'];
 assert.equal(scene().conversation[0].name,'The miller');
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:10}};
 const alias=scene();assert.deepEqual(alias.conversation,[{targetId:'greet',npcId:'b',name:'The miller'}]);
 assert.ok(!JSON.stringify(alias).includes('Duchess Amara'));
 s.actors.a.knowledge.push('fact-identity');assert.equal(scene().conversation[0].name,'Duchess Amara');
 s.actors.a.knowledge=[];assert.equal(scene().conversation[0].name,'Unidentified person');
});

test('a personal chronicle distinguishes administration from a local report and shows disclosed appearance and parentage',async()=>{
 const {renderOriginRecord}=await import('./gameplay-renderer.mjs');
 const v={revision:1,time:5,location:'port',living:{name:'Mira',race:{name:'Dwarf',naturalCapabilities:['low-light-vision','climb-rock'],mixedHeritage:{name:'Beastfolk',subtypeName:'River Beastfolk'}},
  appearance:{features:'A <silver> braid',dress:'Linen coat',voice:'Low and even',basis:{health:'private-basis'}}},
  kinship:{parents:['m','n']},relatives:[{id:'m',name:'Mara'},{id:'n',name:'<Nolan>'}],socialParents:[{id:'g',name:'Ilse',kind:'guardian'}],
  civilianSettlements:[{name:'Public docks',owner:'harbour',resident:80},{name:'South ward',owner:'ward',resident:17,fiscal:{coins:12}}]};
 const selection={actorId:'a',records:['personal']},read=(v,opts=selection)=>({status:contextualWindows(v,opts)});
 const before=JSON.stringify(v),record=read(v),html=renderOriginRecord(record);
 assert.match(html,/low-light vision · rock climbing/);assert.match(html,/River Beastfolk/);
 assert.match(html,/A &lt;silver&gt; braid/);assert.match(html,/Linen coat/);assert.match(html,/Low and even/);
 assert.match(html,/Mara<\/strong><strong>&lt;Nolan&gt;<\/strong><span>Parents of<\/span><strong>Mira/);
 assert.match(html,/Ilse<\/strong><span>Guardian of<\/span><strong>Mira/);
 assert.doesNotMatch(html,/private-basis|<silver>|<Nolan>|Public docks|South ward|>Estate<|<script/);
 assert.ok(record.status.available.some(p=>p.kind==='domain'));
 const explicit=read(v,{...selection,records:['personal','domain','treasury']});
 assert.doesNotMatch(renderOriginRecord(explicit),/Public docks|South ward|>Estate</);
 const civic=renderGameplay(explicit);
 assert.match(civic,/Public docks/);assert.match(civic,/South ward/);assert.doesNotMatch(civic,/>Estate</);
 const official={...v,institutionalTreasuries:[{id:'ward',name:'Ward council',coins:60}]};
 const ledger=renderOriginRecord(read(official));
 assert.match(ledger,/>Estate</);assert.match(ledger,/Ward council/);assert.match(ledger,/South ward/);
 assert.doesNotMatch(ledger,/Public docks/);
 assert.doesNotMatch(renderOriginRecord(read(official,{...selection,hidden:['family','domain','treasury']})),/Mara|Ilse|Ward council|South ward|>Estate</);
 assert.equal(JSON.stringify(v),before);
});

test('location labels require a disclosed place or a linked fact naming it, and keep the routing ID',()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Reader');
 const name='Aster & Vale';
 s.world.entities.yard={kind:'town',name,summary:'An unnamed stopping place.',revision:0,links:[]};
 s.world.entities.route={kind:'road',name:'Old road',summary:'A local road.',revision:0,links:[{kind:'entity',id:'yard'}]};
 const fact=(entityId,text,kind='fact')=>({kind,entityId,text,discovery:'narrative',revision:0});
 s.world.facts={'fact-road':fact('route','The road ends here.'),'fact-guess':fact('yard','Possibly a royal town.','rumour'),
  'fact-town':fact('yard','Two roads converge at the bridge.'),'fact-guide':fact('route','The road enters '+name+'.')};
 const read=()=>inspectGameplay({text:JSON.stringify(s)},'alpha','player','a',{records:['personal']});
 s.actors.a.knowledge=['fact-road','fact-guess'];
 const seen=read();
 assert.equal(seen.location,'yard');assert.equal(seen.locationName,undefined);
 assert.doesNotMatch(renderGameplay(seen),/Aster/);
 for(const id of ['fact-town','fact-guide']){
  s.actors.a.knowledge=[id];const snapshot=JSON.stringify(s),labelled=read();
  assert.equal(labelled.location,'yard');assert.equal(labelled.locationName,name);
  assert.equal(labelled.status.windows.find(w=>w.kind==='character').rows.find(r=>r.label==='Location').value,name);
  assert.match(renderGameplay(labelled),/Aster &amp; Vale/);assert.equal(JSON.stringify(s),snapshot);
 }
});

function localWardFixture(){
 const item='moonleaf-draught';
 const s=fixture('alpha');
 s.world=emptyWorld('gm');
 for(const id of ['guild','market'])s.world.entities[id]={kind:'shop',name:id,summary:'Local dispensary.',links:[],revision:0};
 const staff=name=>({controller:'world',location:'yard',mana:80,attribute:18,proficiency:2,knowledge:[],living:ordinaryHuman(name),
  agency:{personality:{ambition:50,diligence:85,caution:40,compassion:75,sociability:55},relationships:{},memory:[],goals:[],consents:[],shareable:[],carePolicy:'open'}});
 Object.assign(s.actors,{buyer:staff('Steward'),first:staff('First traveller'),second:staff('Second traveller')});
 s.actors.buyer.agency.routine={interval:300,nextAt:0};
 s.actors.a.living=ordinaryHuman('Ward healer');
 s.actors.a.career={alchemy:{cp:0,skills:['preparation'],qualifications:['field-alchemy'],reputation:0}};
 s.organisations={guild:{roles:{member:{title:'Healer',rank:0,permissions:[]},manager:{title:'Steward',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'member',standing:1,joinedAt:0},buyer:{role:'manager',standing:1,joinedAt:0}},entryRole:'member',open:true,objectives:{}}};
 s.economy={balances:{guild:7,market:0,a:4,buyer:3,first:0,second:0},professions:{
  alchemy:{skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemist'}]}}};
 s.goods={items:{[item]:{name:'Moonleaf draught',kind:'medicine'}},recipes:{},stocks:{guild:{[item]:1},market:{[item]:3},a:{[item]:1},buyer:{},first:{},second:{}}};
 const site=role=>({location:'yard',progress:0,affiliation:{id:'guild',roles:[role]}});
 s.targets.resupply={...site('manager'),goods:{kind:'buy',item,price:2,quantity:1,vendor:'market',institution:{id:'guild',wage:0},cost:0,dc:0,uses:3,seconds:30}};
 for(const patient of ['first','second']){
  s.actors[patient].living.health.hp=45;
  s.targets['ward-'+patient]={...site('member'),healthCare:{kind:'treat',patient,clinic:{healer:'a'},hp:20,cost:1,seconds:60,uses:2,
   consentWindow:600,consentSeconds:3,credential:{profession:'alchemy',qualification:'field-alchemy'},medicine:{item,amount:1,institution:'guild'}}};
 }
 return {s,item};
}
test('local ward pools live grants, quotes only the deficit and leaves personal supplies untouched',()=>{
 let {s,item}=localWardFixture();
 const act=(intent,id)=>{
  const request={...q,requestId:'ward-'+s.revision,expectedRevision:s.revision,intent,targetId:'ward-'+id};
  const out=resolve(s,request,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
  return out.result;
 };
 const needs=n=>view(n,'buyer','world').medicalSupply??[];
 assert.deepEqual(needs(s),[]);
 assert.equal(act('request-care','first').social.outcome,'accepted');
 assert.deepEqual(needs(s),[]);
 assert.equal(act('request-care','second').social.outcome,'accepted');
 const before=structuredClone(s),[need]=needs(s);
 assert.deepEqual([need.source,need.required,need.onHand,need.missing,need.option?.targetId],['ward',2,1,1,'resupply']);
 assert.equal(JSON.stringify(need).includes('"first"'),false);assert.equal(JSON.stringify(need).includes('"second"'),false);
 assert.equal(view(s,'first','world').medicalSupply,undefined);
 assert.equal(view(s,'a','player').medicalSupply[0].option,undefined);
 assert.deepEqual(s,before);
 const pc=structuredClone(s);delete pc.actors.buyer.agency;pc.actors.buyer.controller='steward';
 const scene=inspectSceneState(pc,'steward','buyer',{scene:'aftermath'});
 const panel=scene.status.windows.find(x=>x.kind==='medical-supply');
 assert.ok(panel);assert.equal(panel.rows[0].value,'1 short');
 assert.equal(scene.options.filter(x=>x.targetId==='resupply').length,1);
 assert.equal(scene.options.find(x=>x.targetId==='resupply').kind,'medical-supply');
 assert.deepEqual(pc.goods,s.goods);
 const late=structuredClone(s);
 late.time=late.actors.second.agency.consents[0].expiresAt-89;
 assert.equal(needs(late)[0].option,undefined);
 late.time+=30;assert.deepEqual(needs(late),[]);
 const poor=structuredClone(s);poor.economy.balances.guild=1;
 assert.equal(needs(poor)[0].option,undefined);assert.equal(nextNpcTurn(poor,'world'),null);
 const declined=structuredClone(s);declined.actors.second.agency.consents=[];
 assert.deepEqual(needs(declined),[]);
 const move=nextNpcTurn(s,'world');assert.equal(move.actorId,'buyer');
 const paid=resolve(s,move,'world');
 assert.equal(paid.result.npcAction.targetId,'resupply');assert.deepEqual(resolve(paid.state,move,'world'),paid);
 s=paid.state;assert.deepEqual(needs(s),[]);
 assert.equal(s.goods.stocks.guild[item],2);assert.equal(s.economy.balances.guild,5);assert.equal(s.economy.balances.buyer,3);
 assert.equal(s.economy.balances.market,2);assert.equal(s.goods.stocks.market[item],2);
 for(const id of ['first','second']){
  assert.equal(act('treat',id).health.medicineConsumed.owner,'guild');
  assert.equal(s.actors[id].living.health.hp,65);assert.deepEqual(needs(s),[]);
 }
 assert.equal(s.goods.stocks.guild[item],undefined);assert.equal(s.goods.stocks.a[item],1);validate(s);
});

function admissionFixture(beds){
 const {s,item}=localWardFixture();
 s.goods.stocks.guild[item]=3;
 const buyer=s.actors.buyer;
 delete buyer.agency;buyer.controller='steward';buyer.career=structuredClone(s.actors.a.career);
 const second=s.targets['ward-second'];
 second.affiliation.roles=['manager'];second.healthCare.clinic.healer='buyer';
 for(const id of ['first','second'])
  Object.assign(s.targets['ward-'+id].healthCare.clinic,{ward:'amber',beds,observation:180});
 s.targets.outward={location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:10}};
 s.targets.homeward={location:'annex',progress:0,travel:{to:'yard',cost:0,seconds:10}};
 validate(s);
 return s;
}
function admitStep(s,intent,id,reason){
 const targetId=intent==='wait'?'wait-'+id:'ward-'+id,actorId=s.targets[targetId]?.healthCare.clinic.healer??'a';
 const request={...q,actorId,intent,targetId,requestId:'admit-'+s.revision,expectedRevision:s.revision};
 const principal=s.actors[actorId].controller,out=resolve(s,request,principal);
 if(reason){
  assert.equal(out.result.reason,reason);assert.equal(out.state,s);
 }else{
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.deepEqual(resolve(out.state,request,principal),out);
 }
 return out.state;
}
test('two healers share one ward and respect the observation period through reload',()=>{
 let s=admissionFixture(1);
 for(const id of ['first','second'])s=admitStep(s,'request-care',id);
 const capacity=id=>wardCapacity(s,s.targets['ward-'+id]);
 assert.equal(capacity('first').occupied,0);
 const at=s.time,receipt='admit-'+s.revision;
 s=admitStep(s,'treat','first');
 assert.equal(s.time,at+60);
 assert.deepEqual(s.history[receipt].result.health.clinic,{healer:'a',ward:'amber',bed:1,admittedAt:at,until:at+240,stabilised:false});
 s=decode(JSON.stringify(s),s.campaignId);
 assert.deepEqual(capacity('second'),{ward:'amber',beds:1,occupied:1,available:0,patientAdmitted:false,nextFreeAt:at+240});
 assert.equal(capacity('first').patientAdmitted,true);
 const queue=view(s,'buyer','steward').clinicQueue;
 assert.deepEqual(queue.map(x=>[x.patient,x.status]),[['second','ward-full']]);
 assert.equal(queue[0].capacity.available,0);assert.equal(view(s,'buyer','steward').clinicOptions,undefined);
 admitStep(s,'treat','first','patient-consent-required');
 s=admitStep(s,'request-care','first');
 admitStep(s,'treat','first','ward-observation');
 s=admitStep(s,'wait',at+239-s.time);
 admitStep(s,'treat','second','ward-full');
 assert.equal(s.goods.stocks.guild['moonleaf-draught'],2);assert.equal(s.actors.buyer.mana,80);
 s=admitStep(s,'wait',1);
 assert.equal(capacity('first').occupied,0);assert.equal(s.actors.first.living.health.hp,65);
 const second='admit-'+s.revision;
 s=admitStep(s,'treat','second');assert.equal(s.history[second].result.health.clinic.bed,1);
 assert.equal(s.actors.second.living.health.hp,65);assert.equal(s.goods.stocks.guild['moonleaf-draught'],1);
 for(const field of ['admittedAt','until','bed','ward']){
  const altered=structuredClone(s);delete altered.history[receipt].result.health.clinic[field];
  assert.throws(()=>validate(altered),/ward admission/);
 }
});
test('a patient leaving the ward releases their own bed even if they come back',()=>{
 let s=admissionFixture(2);
 for(const id of ['first','second']){
  s=admitStep(s,'request-care',id);s=admitStep(s,'treat',id);
 }
 const occupancy=()=>wardCapacity(s,s.targets['ward-first']);
 assert.equal(occupancy().occupied,2);
 for(const targetId of ['outward','homeward']){
  s.actors.first.agency.goals=[{id:'trip',intent:'move',targetId,motive:'duty',priority:95,repeat:false,done:false}];
  const req={...q,requestId:'leave-'+targetId,expectedRevision:s.revision,actorId:'first',intent:'npc-turn',targetId:'first'};
  const move=resolve(s,req,'world');assert.equal(move.result.status,'committed',JSON.stringify(move.result));
  s=decode(JSON.stringify(move.state),s.campaignId);
  assert.equal(occupancy().occupied,1);assert.equal(occupancy().patientAdmitted,false);
  assert.equal(wardCapacity(s,s.targets['ward-second']).patientAdmitted,true);
 }
 assert.equal(s.actors.first.location,'yard');
});
test('incomplete, impossible or contradictory ward definitions are rejected',()=>{
 for(const spec of [{beds:0},{ward:' '},{observation:0},{beds:1.5},{observation:Number.MAX_SAFE_INTEGER},{beds:3},{observation:240}]){
  const s=admissionFixture(2);
  Object.assign(s.targets['ward-second'].healthCare.clinic,spec);
  assert.throws(()=>validate(s),/clinical ward/);
 }
 const s=admissionFixture(2);delete s.targets['ward-first'].healthCare.clinic.observation;
 assert.throws(()=>validate(s),/clinical ward/);
});

test('competing clinicians share a bed by urgency without taking over the player or exposing another case',()=>{
 let s=admissionFixture(1);
 s.actors.first.living.health.hp=92;s.actors.second.living.health.hp=18;
 for(const id of ['first','second'])s=admitStep(s,'request-care',id);
 const scene=inspectSceneState(s,'player','a',{scene:'aftermath'}),panel=scene.status.windows.find(x=>x.kind==='triage');
 assert.ok(panel);assert.equal(panel.rows[0].value,'1 / 1');assert.match(panel.rows[1].value,/stable/i);
 assert.equal(panel.rows.length,2);
 assert.ok(scene.options.some(x=>x.targetId==='ward-first'&&x.intent==='treat'));
 assert.equal(view(s,'buyer','steward').clinicQueue[0].urgency,'urgent');
 assert.equal(view(s,'second','world').clinicQueue,undefined);
 // A player may still choose the less injured patient. The other clinician
 // sees the shared capacity, with no details of the admitted patient.
 const manual=admitStep(s,'treat','first');
 const full=inspectSceneState(manual,'steward','buyer',{scene:'aftermath'}).status.windows.find(x=>x.kind==='triage');
 assert.equal(full.rows[0].value,'0 / 1');assert.match(full.rows[1].value,/Waiting for a bed/);
 assert.equal(JSON.stringify(full).includes('ward-first'),false);
 // Two independent healers become due together. The earlier grant and
 // earlier actor key belong to the patient with only a minor wound.
 for(const id of ['a','buyer']){
  const a=s.actors[id],targetId=id==='a'?'ward-first':'ward-second';
  a.controller='world';a.agency=structuredClone(s.actors.first.agency);
  a.agency.consents=[];a.agency.routine={interval:600,nextAt:s.time};
  const r=Object.values(s.history).find(h=>h.encounterAction?.targetId===targetId).result;
  a.agency.memory=[{revision:r.revision,time:r.revision*3,actorId:id,targetId,intent:'request-care',outcome:'accepted'}];
 }
 const before=structuredClone(s),next=nextNpcTurn(s,'world');
 assert.equal(next.actorId,'buyer');assert.deepEqual(s,before);
 const out=resolve(s,next,'world');assert.equal(out.result.health.patientId,'second');
 assert.equal(out.state.actors.first.living.health.hp,92);assert.equal(out.state.actors.second.living.health.hp,38);
 assert.equal(view(out.state,'a','world').clinicQueue[0].status,'ward-full');
 assert.equal(nextNpcTurn(out.state,'world'),null);
});
