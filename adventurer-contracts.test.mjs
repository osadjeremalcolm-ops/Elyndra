import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const start=()=>createStartingWorld({campaignId:'hunter-test',playerName:'Mira',region:'dravaryn'});
function harness(s){return {get state(){return s;},act(intent,targetId){const q={requestId:'hunter-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;}};}
function qualify(h){h.state.actors.a.attribute=100;assert.equal(h.act('join','join-guild-adventurers').status,'committed');assert.equal(h.act('apprentice','adventurer-fieldcraft').success,true);assert.equal(h.act('apprentice','adventurer-monster-lore').success,true);assert.equal(h.act('qualify','adventurer-field-license').occupation.qualification,'field-license');}
test('adventurer career is earned through existing apprenticeship and qualification',()=>{const h=harness(start());assert.equal(h.act('qualify','adventurer-field-license').reason,'professional-capability');qualify(h);assert.equal(h.act('qualify','adventurer-hazard-license').reason,'professional-capability');assert.equal(h.act('work','adventurer-survey-duty').occupation.coinDelta,2);assert.equal(h.state.actors.a.career.adventuring.cp,0);assert.equal(h.state.actors.a.career.adventuring.reputation,1);});
test('a licensed hunter purchases and spends a real counter kit, and completes a verified bounty and report once',()=>{const h=harness(start());qualify(h);assert.equal(h.act('sell','ashglass-contract').reason,'goods-knowledge');assert.equal(h.act('attempt','notice-ashglass').success,true);assert.equal(h.act('sell','ashglass-contract').reason,'hunt-evidence');assert.equal(h.act('work','ashglass-report').reason,'hunt-report-evidence');assert.equal(h.act('buy','buy-hardened-bolt').inventory.coinDelta,-3);assert.equal(h.act('move','road-ashglass').status,'committed');const hit=h.act('attempt','ashglass-counter-hardened-bolt');assert.equal(hit.combat.hunterKit.consumed,1);assert.equal(h.state.goods.stocks.a['hardened-bolt'],undefined);assert.equal(h.act('attempt','ashglass-counter-hardened-bolt').reason,'hunter-kit-unavailable');for(let i=0;i<8&&!h.state.lifecycles['wildlife-ashglass'].death;i++)assert.equal(h.act('attempt','ashglass-strike').success,true);assert.ok(h.state.lifecycles['wildlife-ashglass'].death);assert.equal(h.act('gather','ashglass-trophy').inventory.carcass,'wildlife-ashglass');assert.equal(h.act('move','road-ashglass-return').status,'committed');const before=h.state.economy.balances.a,coins=h.state.economy.balances['guild-adventurers'];const r=h.act('sell','ashglass-contract');assert.equal(r.inventory.huntContract.creature,'wildlife-ashglass');assert.equal(h.state.economy.balances.a,before+25);assert.equal(h.state.economy.balances['guild-adventurers'],coins-25);assert.equal(h.act('sell','ashglass-contract').reason,'goods-unavailable');assert.equal(h.act('work','ashglass-report').occupation.huntReport,'ashglass-contract');assert.equal(h.act('work','ashglass-report').reason,'job-unavailable');});
test('supernatural counter kits need an earned hazard license and cannot be used against an unrelated species',()=>{const h=harness(start());qualify(h);assert.equal(h.act('buy','buy-resonance-flare').status,'committed');assert.equal(h.act('attempt','notice-cinderwake').success,true);assert.equal(h.act('move','road-cinderwake').status,'committed');assert.equal(h.act('attempt','cinderwake-counter-resonance-flare').reason,'hunt-license');const bad=structuredClone(h.state);bad.targets['cinderwake-counter-resonance-flare'].combat.damageKind='spiritual';assert.throws(()=>validate(bad),/hunter counter/);});

test('licensed adventurer earns a finite nonlethal botanical survey wage using the actual trail and existing forage source',()=>{
 const h=harness(start()),scope='wild-dravaryn',survey=scope+'-botanical-survey',report=scope+'-botanical-report',sample='winter-moss',guild='guild-adventurers',creature='wildlife-dravaryn';
 assert.equal(h.act('work',report).status,'rejected');qualify(h);
 assert.equal(h.act('work',report).reason,'survey-report-evidence');
 const hp=h.state.actors[creature].living.health.hp,personalHP=h.state.actors.a.living.health.hp;
 assert.equal(h.act('move','road-'+scope).status,'committed');
 assert.ok(view(h.state,'a','player').localSurveys.some(x=>x.targetId===survey));
 assert.equal(h.act('attempt',survey).success,true);
 assert.ok(h.state.actors.a.knowledge.includes('fact-'+survey));
 assert.equal(h.act('attempt',survey).reason,'already-surveyed');
 const recorded=structuredClone(h.state);const q={requestId:'return-no-sample',campaignId:recorded.campaignId,expectedRevision:recorded.revision,rulesVersion:recorded.rulesVersion,actorId:'a',intent:'move',targetId:'road-'+scope+'-return'};
 const noSample=resolve(recorded,q,'player');assert.equal(noSample.result.status,'committed');assert.equal(harness(noSample.state).act('work',report).reason,'survey-report-evidence');
 assert.equal(h.act('gather',scope+'-forage').success,true);assert.equal(h.state.goods.stocks.a[sample],1);
 assert.equal(h.act('move','road-'+scope+'-return').status,'committed');
 const money=h.state.economy.balances.a,treasury=h.state.economy.balances[guild],cp=h.state.actors.a.career.adventuring.cp;
 const done=h.act('work',report);assert.equal(done.success,true,JSON.stringify(done));assert.equal(done.occupation.surveyReport.collection,scope+'-forage');
 assert.equal(h.state.economy.balances.a,money+6);assert.equal(h.state.economy.balances[guild],treasury-6);assert.equal(h.state.actors.a.career.adventuring.cp,cp);
 assert.equal(h.state.goods.stocks.a[sample],1);assert.equal(h.state.actors[creature].living.health.hp,hp);assert.equal(h.state.actors.a.living.health.hp,personalHP);
 assert.equal(h.act('work',report).reason,'job-unavailable');
 const bad=structuredClone(h.state);bad.targets[report].profession.surveyReport.collection=scope+'-hunt';assert.throws(()=>validate(bad),/invalid survey collection/);
});


import {expeditionDecision,expeditionGoals,localExpeditionOptions,prepareSurveyReport,partyAgreements} from './adventurer-contracts.mjs';
import {applyContext} from './world-registry.mjs';
test('accepted expedition creates independent fieldwork candidate and persistent contribution and settlement receipts',()=>{
 const s={time:10,revision:1,history:{},world:{gm:'gm',entities:{ruin:{kind:'site',name:'Survey ruin',summary:'A field survey site.',links:[],revision:1}},facts:{'fact-site':{entityId:'ruin',kind:'fact',discovery:'resolved',text:'Surveyed site.',revision:1},'fact-map':{entityId:'ruin',kind:'fact',discovery:'narrative',text:'Known survey map.',revision:1}}},actors:{a:{location:'port',knowledge:['fact-site'],living:{name:'Leader',health:{hp:100,maxHp:100}}},b:{location:'port',knowledge:['fact-map'],living:{name:'Companion',health:{hp:100,maxHp:100}},career:{adventuring:{skills:['fieldcraft']}},agency:{personality:{ambition:70,diligence:80},relationships:{a:{trust:40,resentment:0}},memory:[]}}},economy:{balances:{a:10,b:5}},goods:{stocks:{a:{sample:1}}},targets:{agreement:{location:'port',social:{kind:'expedition-agreement',leader:'a',npc:'b',report:'report'}},survey:{location:'ruin',context:{sharedSurvey:true,uses:1,requiresKnowledge:['fact-map'],successFacts:['fact-site']}},report:{location:'port',profession:{uses:1,surveyReport:{survey:'survey',sample:'sample',companion:'b',agreement:'agreement',wageShare:4,feeShare:1}}}}};
 assert.deepEqual(expeditionGoals(s,'b'),[]);assert.equal(localExpeditionOptions(s,'b').length,0);
 s.revision++;s.history.accept={result:{success:true,revision:s.revision,social:{npcId:'b',outcome:'accepted',expedition:true,expeditionRecord:{agreement:'agreement',leader:'a',companion:'b',time:s.time}}}};
 assert.equal(expeditionDecision(s,'agreement').outcome,'accepted');assert.equal(expeditionGoals(s,'b')[0].targetId,'survey');assert.deepEqual(expeditionGoals(s,'b',false),[]);
 assert.equal(localExpeditionOptions(s,'b')[0].role,'companion');assert.equal(localExpeditionOptions(s,'b')[0].intent,undefined);
 s.actors.b.living.health.hp=40;assert.equal(expeditionGoals(s,'b')[0].targetId,'agreement');s.actors.b.living.health.hp=100;
 s.actors.b.location='ruin';s.revision++;const discovery=applyContext(s,{actorId:'b',targetId:'survey'},{successFacts:['fact-site']},true);s.history.survey={result:{success:true,revision:s.revision,discovery}};
 assert.deepEqual(discovery.survey,{actor:'b',target:'survey'});assert.deepEqual(expeditionGoals(s,'b'),[]);
 s.actors.b.location='port';const q={actorId:'a',targetId:'report'};const prepared=prepareSurveyReport(s,q,s.targets.report);assert.equal(prepared.agreement,'agreement');assert.equal(prepared.leader,'a');
 const bad=structuredClone(s);bad.history.survey.result.discovery.survey.actor='a';assert.equal(prepareSurveyReport(bad,q,bad.targets.report).reason,'expedition-agreement');
 s.revision++;s.history.finished={result:{success:true,revision:s.revision,occupation:{surveyReport:prepared,coinDelta:5,companionCoinDelta:3}}};s.targets.report.profession.uses=0;
 assert.equal(localExpeditionOptions(s,'a')[0].personalCoinDelta,5);assert.equal(localExpeditionOptions(s,'b')[0].personalCoinDelta,3);assert.equal(localExpeditionOptions(s,'b')[0].status,'completed');assert.equal(localExpeditionOptions(s,'a')[0].intent,undefined);
 assert.deepEqual(localExpeditionOptions(JSON.parse(JSON.stringify(s)),'b'),localExpeditionOptions(s,'b'));
});

test('general party terms split real guild proceeds and settle a real shared hunter-kit expense only once',()=>{
 const h=harness(start());qualify(h);let s=h.state;
 const companion=Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].location===s.actors.a.location&&s.actors[a].agency&&s.actors[a].living.origin==='mortal'&&Number.isSafeInteger(s.economy.balances[a])&&Object.values(s.targets).some(t=>t.social?.npc===a&&t.social.kind==='greet'));
 assert.ok(companion);const b=s.actors[companion];b.agency.personality.ambition=80;b.agency.personality.diligence=80;b.agency.personality.compassion=80;b.agency.relationships.a={trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};s.economy.balances[companion]=100;
 const targetId=Object.keys(s.targets).find(k=>s.targets[k].social?.kind==='greet'&&s.targets[k].social.npc===companion);
 const request=(state,intent,targetId,inputs)=>({requestId:'party-pay-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const run=(state,intent,targetId,inputs)=>resolve(state,request(state,intent,targetId,inputs),'player');
 const reluctant=structuredClone(s);reluctant.actors[companion].agency.relationships.a.trust=-90;
 const contextual=request(reluctant,'interact',targetId,{purpose:'invite-party',rewardShare:50,expenseShare:50,utterance:'Shall we travel together?',npcDecision:true});
 assert.equal(resolve(reluctant,contextual,'player').result.reason,'unauthorized');const willing=resolve(reluctant,contextual,'gm');assert.equal(willing.result.social.party.kind,'accepted');validate(willing.state);assert.deepEqual(resolve(willing.state,contextual,'gm'),willing);
 assert.equal(resolve(s,{...contextual,inputs:{...contextual.inputs,npcDecision:false}},'gm').result.social.outcome,'declined');
 const accepted=run(s,'interact',targetId,{purpose:'invite-party',rewardShare:50,expenseShare:50,utterance:'We will divide guild rewards and field expenses equally.'});
 assert.equal(accepted.result.social?.party?.kind,'accepted',JSON.stringify(accepted.result));const agreement=accepted.result.social.party.id;s=accepted.state;
 const dismissal={...request(s,'interact',targetId,{purpose:'leave-party',agreement,utterance:'We part here.'}),actorId:companion};
 assert.equal(resolve(s,dismissal,'gm').result.reason,'unauthorized');
 const coins=s.economy.balances.a,other=s.economy.balances[companion],guild=s.economy.balances['guild-adventurers'];
 const reward=run(s,'work','adventurer-survey-duty');assert.equal(reward.result.status,'committed',JSON.stringify(reward.result));assert.equal(reward.result.partyReward.gross,2);assert.equal(reward.result.occupation.coinDelta,1);assert.equal(reward.state.economy.balances.a,coins+1);assert.equal(reward.state.economy.balances[companion],other+1);assert.equal(reward.state.economy.balances['guild-adventurers'],guild-2);s=reward.state;
 const purchase=run(s,'buy','buy-hardened-bolt');assert.equal(purchase.result.partyExpense.amount,3);const receipt=request(s,'buy','buy-hardened-bolt').requestId;s=purchase.state;
 const claim=view(s,'a','player').partyExpenses.find(x=>x.receipt===receipt);assert.equal(claim.amount,1);
 const poor=structuredClone(s);poor.economy.balances[companion]=0;assert.equal(run(poor,'interact',targetId,claim.inputs).result.social.outcome,'declined');
 const contextualExpense=request(s,'interact',targetId,{...claim.inputs,npcDecision:true});
 assert.equal(resolve(s,contextualExpense,'player').result.reason,'unauthorized');assert.equal(resolve(poor,contextualExpense,'gm').result.social.outcome,'declined');
 const lowTrust=structuredClone(s);lowTrust.actors[companion].agency.relationships.a.trust=-90;const contextualPayment=resolve(lowTrust,contextualExpense,'gm');assert.equal(contextualPayment.result.social.support.partyExpense.agreement,agreement);validate(contextualPayment.state);assert.deepEqual(resolve(contextualPayment.state,contextualExpense,'gm'),contextualPayment);
 assert.equal(resolve(s,{...contextualExpense,inputs:{...contextualExpense.inputs,npcDecision:false}},'gm').result.social.outcome,'declined');
 // Independent settlement is a normal NPC action, not an extra player
 // action or a fabricated payment. Suppress unrelated authored goals only
 // in this disposable comparison; the existing scheduler still chooses.
 const independent=structuredClone(s),npc=independent.actors[companion];
 npc.agency.goals=[];npc.agency.routine.nextAt=independent.time;
 const ownRequest={...request(independent,'npc-turn',companion),actorId:companion};
 const voluntary=resolve(independent,ownRequest,'world');
 assert.equal(voluntary.result.status,'committed',JSON.stringify(voluntary.result));
 assert.equal(voluntary.result.social?.support?.partyExpense?.agreement,agreement);
 assert.equal(voluntary.state.economy.balances.a,s.economy.balances.a+1);
 assert.equal(voluntary.state.economy.balances[companion],s.economy.balances[companion]-1);
 assert.equal(view(voluntary.state,'a','player').partyExpenses,undefined);
 const observed=view(voluntary.state,'a','player').recentDialogue.find(x=>x.revision===voluntary.result.revision);assert.deepEqual(observed.partyExpense,{amount:1,from:companion,to:'a'});
 // Both travellers have moved beyond the original greeting site. The
 // same receipt remains payable locally, without returning to that site.
 const relocated=structuredClone(independent);relocated.actors.a.location='field-camp';relocated.actors[companion].location='field-camp';
 assert.ok(expeditionGoals(relocated,companion).some(x=>x.inputs?.purpose==='share-party-expense'));const fieldPayment=resolve(relocated,{...request(relocated,'npc-turn',companion),actorId:companion},'world');assert.equal(fieldPayment.result.status,'committed',JSON.stringify(fieldPayment.result));assert.equal(fieldPayment.result.social.support.partyExpense.agreement,agreement);assert.equal(fieldPayment.state.economy.balances.a,relocated.economy.balances.a+1);validate(fieldPayment.state);
 const protectedFunds=structuredClone(independent);protectedFunds.economy.balances[companion]=0;
 assert.ok(!expeditionGoals(protectedFunds,companion).some(x=>x.inputs?.purpose==='share-party-expense'));
 const separated=structuredClone(independent);separated.actors[companion].location='elsewhere';assert.ok(!expeditionGoals(separated,companion).some(x=>x.inputs?.purpose==='share-party-expense'));
 assert.equal(run(voluntary.state,'interact',targetId,claim.inputs).result.reason,'party-expense');
 assert.deepEqual(resolve(voluntary.state,ownRequest,'world'),voluntary);
 validate(voluntary.state);
 const before=s.economy.balances.a,otherBefore=s.economy.balances[companion],req=request(s,'interact',targetId,claim.inputs);
 const paid=resolve(s,req,'player');assert.equal(paid.result.social.support.partyExpense.agreement,agreement);assert.equal(paid.state.economy.balances.a,before+1);assert.equal(paid.state.economy.balances[companion],otherBefore-1);assert.deepEqual(resolve(paid.state,req,'player'),paid);
 assert.equal(run(paid.state,'interact',targetId,claim.inputs).result.reason,'party-expense');assert.equal(view(paid.state,'a','player').partyExpenses,undefined);
 const ended=run(s,'interact',targetId,{purpose:'leave-party',agreement,utterance:'We part here.'});assert.equal(run(ended.state,'interact',targetId,claim.inputs).result.reason,'party-expense');validate(paid.state);
});


test('a contributing party leader can recover a companion-felled trophy and settle the existing bounty once',()=>{
 const h=harness(start());qualify(h);h.act('attempt','notice-ashglass');let s=h.state;
 const creature='wildlife-ashglass',companion=Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].location===s.actors.a.location&&s.actors[a].agency&&s.actors[a].living.origin==='mortal'&&Number.isSafeInteger(s.economy.balances[a])&&Object.values(s.targets).some(t=>t.social?.npc===a&&t.social.kind==='greet'));
 assert.ok(companion);const b=s.actors[companion];b.attribute=100;b.agency.personality.ambition=80;b.agency.personality.diligence=80;b.agency.relationships.a={trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};s.economy.balances[companion]=100;
 const talk=Object.keys(s.targets).find(k=>s.targets[k].social?.npc===companion&&s.targets[k].social.kind==='greet');
 const request=(intent,targetId,inputs)=>({requestId:'coop-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const player=(intent,targetId,inputs)=>{const q=request(intent,targetId,inputs),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 const accepted=player('interact',talk,{purpose:'invite-party',rewardShare:40,expenseShare:0,utterance:'We will hunt together and share the guild bounty.'});assert.equal(accepted.social?.party?.kind,'accepted',JSON.stringify(accepted));const agreement=accepted.social.party.id;
 const strike=structuredClone(s.targets['ashglass-strike']);strike.context.actorId=companion;
 const authored=resolve(s,{requestId:'coop-author',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{'companion-ashglass-strike':strike}}},'gm');assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 function turn(intent,targetId){s.actors[companion].agency.goals=[{id:'test-cooperation',intent,targetId,motive:'duty',priority:100,repeat:true,done:false}];s.actors[companion].agency.routine.nextAt=s.time;const q={...request('npc-turn',companion),actorId:companion},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,targetId,JSON.stringify(r.result));s=r.state;validate(s);return r.result;}
 const warning=s.targets['road-ashglass'].travel.knowledge;assert.ok(!s.actors[companion].knowledge.includes(warning));
 const read=turn('attempt','notice-ashglass');assert.ok(read.discovery.learned.includes(warning));assert.ok(s.actors[companion].knowledge.includes('fact-species-ashglass-basilisk'));
 assert.equal(player('move','road-ashglass').status,'committed');turn('move','road-ashglass');
 const hit=player('attempt','ashglass-strike');assert.ok(hit.combat.damage>0);assert.equal(hit.huntContribution.actor,'a');
 const contribution=Object.keys(s.history).find(k=>s.history[k].result.revision===hit.revision);
 for(let i=0;i<15&&!s.lifecycles[creature].death;i++)turn('attempt','companion-ashglass-strike');
 assert.ok(s.lifecycles[creature].death);
 const absent=structuredClone(s);delete absent.history[contribution].result.huntContribution;assert.equal(resolve(absent,request('gather','ashglass-trophy'),'player').result.reason,'carcass-access');
 const gathered=player('gather','ashglass-trophy');assert.equal(gathered.inventory?.cooperativeHunt?.agreement,agreement,JSON.stringify(gathered));assert.equal(gathered.inventory.cooperativeHunt.killer,companion);
 assert.equal(player('move','road-ashglass-return').status,'committed');assert.equal(player('sell','ashglass-contract').reason,'hunt-evidence');turn('move','road-ashglass-return');
 const before=s.economy.balances.a,other=s.economy.balances[companion],treasury=s.economy.balances['guild-adventurers'];
 const paid=player('sell','ashglass-contract');assert.equal(paid.inventory?.huntContract?.cooperative?.agreement,agreement,JSON.stringify(paid));assert.equal(paid.partyReward.gross,25);assert.equal(paid.partyReward.payments.find(x=>x.companion===companion).amount,10);assert.equal(s.economy.balances.a,before+15);assert.equal(s.economy.balances[companion],other+10);assert.equal(s.economy.balances['guild-adventurers'],treasury-25);
 assert.equal(player('sell','ashglass-contract').reason,'goods-unavailable');assert.equal(player('work','ashglass-report').occupation.huntReport,'ashglass-contract');validate(s);
});


import {recordHuntContribution,cooperativeHunt} from './adventurer-contracts.mjs';
test('consumed defensive cover or an effective opening can prove cooperative contribution, but unused support cannot',()=>{
 const human={location:'yard',living:{health:{hp:100,maxHp:100}}},p={kind:'accepted',id:'agreement',revision:1,leader:'a',companion:'b',rewardShare:40};
 const s={revision:5,actors:{a:structuredClone(human),b:structuredClone(human),beast:{...structuredClone(human),wildlife:{aggressive:true}}},targets:{attack:{location:'yard',context:{actorId:'beast'},combat:{kind:'strike',opponent:'b'}},finish:{location:'yard',context:{actorId:'b'},combat:{kind:'strike',opponent:'beast',fatal:true}}},history:{agreement:{result:{success:true,revision:1,social:{party:p}}}},lifecycles:{beast:{death:{revision:5,targetId:'finish'}}}};
 const cover={status:'committed',revision:3,success:true,combat:{kind:'strike',opponent:'b',hit:true,damage:15,coordination:{cover:'a',absorbed:5}}};
 const finish={status:'committed',revision:5,success:true,combat:{kind:'strike',opponent:'beast',hit:true,damage:20,fatal:true}};
 recordHuntContribution(s,{actorId:'beast',targetId:'attack'},s.targets.attack,cover);
 assert.deepEqual(cover.huntSupport,[{kind:'cover',actor:'a',beneficiary:'b',creature:'beast',target:'attack',agreements:['agreement']}]);
 recordHuntContribution(s,{actorId:'b',targetId:'finish'},s.targets.finish,finish);s.history.protect={result:cover};s.history.finish={result:finish};
 assert.equal(cooperativeHunt(s,'a','beast').contribution,'protect');
 const useless=structuredClone(s);useless.history.protect.result.combat.coordination.absorbed=0;assert.equal(cooperativeHunt(useless,'a','beast'),undefined);
 const ended=structuredClone(s);ended.history.left={result:{success:true,revision:6,social:{party:{...p,kind:'left',by:'b'}}}};assert.equal(cooperativeHunt(ended,'a','beast'),undefined);
 const opening=structuredClone(s);delete opening.history.protect;opening.history.finish.result.combat.coordination={opening:'a',absorbed:0};
 recordHuntContribution(opening,{actorId:'b',targetId:'finish'},opening.targets.finish,opening.history.finish.result);
 assert.equal(cooperativeHunt(opening,'a','beast').contribution,'finish');
});

test('a local NPC can learn a posted encounter warning before travelling, without teaching the player',()=>{
 const s=createStartingWorld({campaignId:'local-reader',playerName:'Mira',region:'lythria'});
 const actorId='lythria-heir',targetId='notice-tidevault',warning='fact-tidevault-warning';
 const req=(state,action)=>({campaignId:s.campaignId,actorId,rulesVersion:s.rulesVersion,requestId:'visit-'+state.revision,expectedRevision:state.revision,...action});
 const notice=req(s,{intent:'attempt',targetId}),road={intent:'move',targetId:'road-tidevault'};
 const reject=(state,q,who='gm')=>{
  const x=resolve(state,q,who);assert.equal(x.result.status,'rejected');assert.equal(x.state,state);
 };
 assert.equal(s.actors[actorId].location,s.targets[targetId].location);
 assert.ok(!s.actors[actorId].knowledge.includes(warning));
 reject(s,req(s,road));reject(s,notice,'player');reject(s,notice,'world');
 reject(s,{...notice,actorId:'valedorn-heir'});
 const r=resolve(s,notice,'gm'),v=r.state;
 assert.equal(r.result.status,'committed',r.result.reason);
 assert.equal(v.time-s.time,s.targets[targetId].context.seconds);
 assert.equal(v.rng,s.rng);assert.ok(v.actors[actorId].knowledge.includes(warning));
 assert.deepEqual(v.actors.a.knowledge,s.actors.a.knowledge);
 assert.equal(resolve(v,notice,'gm').state,v);reject(v,req(v,{intent:'attempt',targetId}));
 const after=resolve(v,req(v,road),'gm');
 assert.equal(after.result.status,'committed');assert.equal(after.state.actors[actorId].location,'tidevault-shore');
 assert.equal(resolve(v,req(v,{actorId:'a',intent:'attempt',targetId}),'player').result.status,'committed');
 validate(after.state);
});

test('world travellers can refuse an invitation or end their own party without changing controllers',()=>{
 const s=createStartingWorld({campaignId:'local-travellers',playerName:'Mira',region:'lythria'});
 const leader='lythria-heir',companion='power-chartkeepers-worker',third='lythria-ruler';
 const talk=(v,actorId,inputs,principal='gm',other=companion)=>resolve(v,{
  actorId,inputs,campaignId:v.campaignId,rulesVersion:v.rulesVersion,expectedRevision:v.revision,
  requestId:'travel-'+v.revision,intent:'interact',targetId:'greet-'+other},principal);
 const invite={purpose:'invite-party',utterance:'Will you walk to the shore with me?',npcDecision:true};
 for(const who of ['player','world'])assert.equal(talk(s,leader,invite,who).result.status,'rejected');
 assert.equal(talk(s,leader,{...invite,rewardShare:101}).result.status,'rejected');
 const no=talk(s,leader,{...invite,npcDecision:false});
 assert.equal(no.result.social.outcome,'declined');assert.equal(partyAgreements(no.state,leader).length,0);
 const {state:v,result:r}=talk(s,leader,invite);
 assert.equal(r.status,'committed',r.reason);assert.equal(r.social.outcome,'accepted');
 const agreement=r.social.party.id,leave={purpose:'leave-party',agreement,utterance:'I will go alone.'};
 assert.equal(talk(v,third,leave).result.status,'rejected');
 assert.equal(talk(v,leader,leave,'gm',third).result.status,'rejected');
 assert.equal(talk(v,third,invite).result.social.outcome,'declined');
 for(const id of [leader,companion]){
  assert.equal(v.actors[id].controller,'world');assert.equal(v.actors[id].location,s.actors[id].location);
  assert.equal(partyAgreements(v,id)[0].id,agreement);
  const end=talk(v,id,leave);assert.equal(end.result.social.outcome,'withdrawn');
  assert.equal(partyAgreements(end.state,leader).length,0);
  assert.equal(talk(end.state,id,leave).result.status,'rejected');validate(end.state);
 }
});

test('a travelling pair can part locally beyond the invitation town and a distressed companion can stop following alone',()=>{
 const leader='lythria-heir',companion='power-chartkeepers-worker',target='greet-'+companion;
 let s=createStartingWorld({campaignId:'tidevault-party',playerName:'Mira',region:'lythria'});
 const request=(v,actorId,intent,targetId,inputs)=>({
  campaignId:v.campaignId,rulesVersion:v.rulesVersion,expectedRevision:v.revision,
  requestId:'tide-'+v.revision,actorId,intent,targetId,...(inputs?{inputs}:{})});
 function act(...args){
  const x=resolve(s,request(s,...args),'gm');
  assert.equal(x.result.status,'committed',x.result.reason);s=x.state;return x.result;
 }
 const invite={purpose:'invite-party',utterance:'Will you walk with me to the shore?',npcDecision:true};
 const party=act(leader,'interact',target,invite).social.party;
 const leave={purpose:'leave-party',utterance:'I will go alone.',agreement:party.id};
 for(const actor of [leader,companion])act(actor,'attempt','notice-tidevault');
 act(leader,'move','road-tidevault');
 assert.equal(s.actors[companion].location,s.targets[target].location);
 for(const actor of [leader,companion]){
  const denied=resolve(s,request(s,actor,'interact',target,leave),'gm');
  assert.equal(denied.result.status,'rejected');assert.equal(denied.state,s);
  assert.equal(view(s,actor,'world').party[0].inputs,undefined);
 }
 function withdraw(v){
  const injured=structuredClone(v),x=injured.actors[companion];
  x.living.health.hp=3;x.agency.routine.nextAt=injured.time;
  const turn=resolve(injured,request(injured,companion,'npc-turn',companion),'world');
  assert.equal(turn.result.social?.party?.by,companion,turn.result.reason);
  assert.equal(turn.state.actors[companion].location,x.location);
  assert.equal(partyAgreements(turn.state,leader).length,0);
  return turn.result.social;
 }
 assert.equal(withdraw(s).dialogue,undefined);
 act(companion,'move','road-tidevault');
 assert.equal(withdraw(s).dialogue.npc,leader);
 assert.equal(resolve(s,request(s,leader,'interact',target,invite),'gm').result.status,'rejected');
 for(const actor of [leader,companion]){
  const offer=view(s,actor,'world').party[0];
  assert.equal(offer.inputs.agreement,party.id);
  const q=request(s,actor,offer.intent,offer.targetId,offer.inputs);
  const end=resolve(s,q,'gm'),{result,state}=end;
  assert.equal(result.status,'committed',result.reason);
  assert.deepEqual(result.social.party,{...party,kind:'left',by:actor});
  assert.equal(state.time-s.time,s.targets[target].social.seconds);
  assert.equal(state.targets[target].location,'lythria-capital');
  assert.deepEqual(state.history[party.id],s.history[party.id]);
  assert.equal(partyAgreements(state,leader).length,0);
  for(const person of [leader,companion]){
   assert.equal(state.actors[person].location,'tidevault-shore');
   const d=view(state,person,'world').recentDialogue.find(d=>d.revision===result.revision);
   assert.equal(d.speaker,actor);assert.equal(d.npc,offer.other);
   if(actor===companion)assert.equal(d.reply,undefined);
  }
  const retry=resolve(state,q,'gm');assert.equal(retry.state,state);assert.deepEqual(retry.result,result);
  assert.equal(resolve(state,request(state,actor,'interact',target,leave),'gm').result.status,'rejected');
  validate(state);
 }
});

import {currentFixture,resolveCurrent} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {evacuationMounts,prepareMountedTravel,evacuationPartners,evacuationAgreement,fieldAidPartners,fieldAidAgreement,preparePartyDialogue,evacuationClinic,clinicConsent} from './adventurer-contracts.mjs';
function rescuePair(){
 const s=currentFixture('reach');s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Ash');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Tamar'),agency:{
  personality:{ambition:60,diligence:60,caution:50,compassion:80,sociability:70},
  relationships:{a:{trust:75,respect:45,affection:35,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:35}},
  goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 s.targets.ask={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:2}};
 s.targets.pass={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:5}};
 s.targets.back={location:'shelter',progress:0,travel:{to:'yard',cost:1,seconds:5}};
 s.targets.stairs={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2}};
 const act=(v,inputs,targetId='ask')=>{
  const q={campaignId:v.campaignId,rulesVersion:v.rulesVersion,expectedRevision:v.revision,requestId:'aid-'+v.revision,
   actorId:'a',intent:inputs?'interact':'move',targetId,...(inputs?{inputs}:{})};
  const out=resolveCurrent(v,q,'player');
  if(out.result.status==='committed'){
   validate(out.state);assert.deepEqual(resolveCurrent(out.state,q,'player').result,out.result);
  }else assert.equal(out.state,v);
  return out;
 };
 const start=act(s,{purpose:'invite-party',utterance:'Shall we take the ridge together?'});
 assert.equal(start.result.social?.party?.kind,'accepted');
 const agreement=start.result.social.party.id;
 const ask=patient=>({purpose:'request-evacuation',patient,agreement,route:'pass',utterance:'If it comes to that, we use the pass.'});
 return {base:start.state,agreement,act,ask};
}

test('evacuation permission is personal, specific to one road and consumed by departure',()=>{
 const {base,agreement,act,ask}=rescuePair();
 const grant=act(base,ask('a'));
 assert.equal(grant.result.social?.outcome,'accepted',grant.result.reason);
 assert.equal(grant.result.elapsed,2);assert.equal(grant.result.social.party.expiresAt,grant.state.time+120);
 assert.deepEqual(evacuationPartners(grant.state,'b'),[]);
 const injured=structuredClone(base);
 injured.actors.a.living.health.injuries.push({id:'leg',site:'leg',description:'A broken ankle',blocks:['walk']});
 assert.deepEqual(evacuationPartners(injured,'b'),[]);
 const accepted=act(injured,ask('a')).state;
 assert.deepEqual(evacuationPartners(accepted,'b'),[{patient:'a',agreement,route:'pass'}]);
 assert.equal(evacuationAgreement(accepted,'b','a',agreement,'stairs'),undefined);
 assert.equal(evacuationAgreement(accepted,'a','b',agreement,'pass'),undefined);
 const fallen=structuredClone(grant.state);fallen.actors.a.living.health.hp=0;
 assert.equal(evacuationAgreement(fallen,'b','a',agreement,'pass').id,agreement);
 fallen.time+=120;
 assert.deepEqual(evacuationPartners(fallen,'b'),[]);
 const returned=act(act(grant.state,undefined,'stairs').state,undefined,'back').state;
 returned.actors.a.living.health.hp=0;
 assert.deepEqual(evacuationPartners(returned,'b'),[]);
 const unasked=structuredClone(base);unasked.actors.a.living.health.hp=0;
 assert.deepEqual(evacuationPartners(unasked,'b'),[]);
});

test('a party can help a collapsed NPC without inventing care consent or reviving a refusal',()=>{
 const {base,agreement,act,ask}=rescuePair();
 const down=s=>{const n=structuredClone(s);n.actors.b.living.health.hp=0;return n;};
 const emergency=down(base);
 assert.deepEqual(partyAgreements(emergency,'a'),[]);
 assert.deepEqual(evacuationPartners(emergency,'a'),[{patient:'b',agreement}]);
 assert.equal(evacuationAgreement(emergency,'a','b',agreement,'pass').revision,base.revision);
 assert.equal(evacuationAgreement(emergency,'a','b','unrelated','pass'),undefined);
 for(const change of [
  x=>x.actors.b.location='shelter',
  x=>x.actors.b.agency.carePolicy='never',
  x=>x.actors.b.agency.relationships.a.trust=0,
  x=>x.actors.b.agency.relationships.a.fear=85,
  x=>x.lifecycles={b:{death:{revision:x.revision}}}
 ]){
  const n=structuredClone(emergency);change(n);assert.deepEqual(evacuationPartners(n,'a'),[]);
 }
 const parted=act(base,{purpose:'leave-party',agreement,utterance:'Travel safely.'}).state;
 assert.deepEqual(evacuationPartners(down(parted),'a'),[]);
 const wounded=structuredClone(base);
 wounded.actors.b.living.health.injuries.push({id:'leg',site:'leg',description:'A broken shin',blocks:['movement']});
 assert.deepEqual(evacuationPartners(wounded,'a'),[]);
 const permitted=act(wounded,ask('b')).state;
 assert.deepEqual(evacuationPartners(permitted,'a'),[{patient:'b',agreement,route:'pass'}]);
 const unwilling=structuredClone(permitted);unwilling.actors.b.agency.carePolicy='never';
 assert.equal(act(unwilling,{...ask('b'),npcDecision:true}).result.status,'rejected');
 const refusal=act(unwilling,ask('b'));
 assert.equal(refusal.result.social?.outcome,'declined');
 const later=down(refusal.state);later.actors.b.agency.carePolicy='open';
 assert.deepEqual(evacuationPartners(later,'a'),[]);
 assert.deepEqual(later.actors.b.agency.consents,[]);
});

test('an assailant cannot collect the player on the strength of an earlier promise to rescue them',()=>{
 const {base,act,ask}=rescuePair();
 base.actors.b.attribute=125;
 base.targets.betrayal={location:'yard',progress:0,
  context:{actorId:'b',description:'Strike from behind.',cost:1,dc:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'a',damageKind:'kinetic',damage:200}};
 const agreed=act(base,ask('a')).state;
 const q={requestId:'betrayal',campaignId:agreed.campaignId,rulesVersion:agreed.rulesVersion,
  expectedRevision:agreed.revision,actorId:'b',intent:'attempt',targetId:'betrayal'};
 const attack=resolveCurrent(agreed,q,'gm');
 assert.equal(attack.result.status,'committed',attack.result.reason);
 assert.equal(attack.state.actors.a.living.health.hp,0);
 assert.deepEqual(evacuationPartners(attack.state,'b'),[]);
});

function medicinePair(){
 const {base,agreement,ask,act}=rescuePair();
 const medicine='use-moonleaf-draught';
 base.goods={items:{'moonleaf-draught':{name:'Moonleaf draught',kind:'medicine'}},recipes:{},
  stocks:{a:{'moonleaf-draught':2},b:{'moonleaf-draught':2}}};
 base.targets[medicine]={location:'yard',progress:0,portableItem:true,
  healthCare:{kind:'treat',hp:20,cost:0,seconds:30,uses:4,medicine:{item:'moonleaf-draught',amount:1}}};
 base.targets.clinic={location:'yard',progress:0,healthCare:{kind:'treat',hp:20,cost:0,seconds:30,uses:2,patient:'b',
  medicine:{item:'moonleaf-draught',amount:1}}};
 const request=patient=>({...ask(patient),medicine,utterance:'Use one moonleaf draught if necessary, then take the pass.'});
 return {base,agreement,ask,act,medicine,request};
}
test('a specific field dose needs its own live authority for either patient and time to finish',()=>{
 const {base,agreement,ask,act,medicine,request}=medicinePair();
 for(const patient of ['a','b']){
  const helper=patient==='a'?'b':'a';
  const travelOnly=act(base,ask(patient)).state;
  travelOnly.actors[patient].living.health.hp=0;
  assert.deepEqual(fieldAidPartners(travelOnly,helper),[]);
  assert.equal(fieldAidAgreement(travelOnly,helper,patient,agreement,medicine,30),undefined);
  const grant=act(base,request(patient));
  assert.equal(grant.result.social?.party?.medicine,medicine,grant.result.reason);
  const s=grant.state;
  assert.deepEqual(fieldAidPartners(s,helper),[]);
  const expected={patient,agreement,route:'pass',medicine};
  s.actors[patient].living.health.hp=7;
  assert.deepEqual(evacuationPartners(s,helper),[]);
  assert.deepEqual(fieldAidPartners(s,helper),[expected]);
  assert.equal(fieldAidAgreement(s,helper,patient,agreement,'clinic',30),undefined);
  assert.equal(fieldAidAgreement(s,helper,patient,'other',medicine,30),undefined);
  assert.equal(fieldAidAgreement(s,patient,helper,agreement,medicine,30),undefined);
  s.actors[patient].living.health.hp=0;
  s.time+=90;
  assert.deepEqual(fieldAidAgreement(s,helper,patient,agreement,medicine,30),expected);
  assert.deepEqual(fieldAidPartners(s,helper),[expected]);
  s.time++;
  assert.deepEqual(fieldAidPartners(s,helper),[]);
  assert.equal(fieldAidAgreement(s,helper,patient,agreement,medicine,30),undefined);
  assert.equal(evacuationAgreement(s,helper,patient,agreement,'pass').id,agreement);
 }
});
test('a carry promise cannot extend, substitute or resurrect field treatment permission',()=>{
 const {base,agreement,ask,act,medicine,request}=medicinePair();
 for(const wrong of ['clinic','pass','missing',null,{medicine}]){
  assert.equal(act(base,{...request('b'),medicine:wrong}).result.status,'rejected');
 }
 const agreed=act(base,request('b')).state;
 agreed.actors.b.living.health.hp=65;
 assert.equal(fieldAidPartners(agreed,'a').length,1);
 const carryOnly=act(agreed,ask('b')).state;
 assert.deepEqual(fieldAidPartners(carryOnly,'a'),[]);
 const refused=structuredClone(agreed);
 refused.actors.b.agency.carePolicy='never';
 const answer=act(refused,request('b'));
 assert.equal(answer.result.social?.outcome,'declined');
 answer.state.actors.b.agency.carePolicy='open';
 assert.deepEqual(fieldAidPartners(answer.state,'a'),[]);
 const left=act(agreed,{purpose:'leave-party',agreement,utterance:'I will travel alone.'}).state;
 assert.deepEqual(fieldAidPartners(left,'a'),[]);
 const returned=act(act(agreed,undefined,'stairs').state,undefined,'back').state;
 assert.deepEqual(fieldAidPartners(returned,'a'),[]);
});

import {validDialogue} from './dialogue.mjs';
// Focus on the two permissions in isolation. The battlefield cases run
// the full journey and actual physician actions through the resolver.
function clinicPair(patient='b'){
 const {base:s,agreement,ask}=rescuePair(),carrier=patient==='a'?'b':'a';
 s.actors.healer={...structuredClone(s.actors.b),location:'shelter'};
 s.actors.b.agency.relationships.healer=structuredClone(s.actors.b.agency.relationships.a);
 s.targets.ward={location:'shelter',progress:0,healthCare:{kind:'treat',clinic:{healer:'healer'},patient,
  medicine:{item:'wintermoss-salve',amount:1},hp:14,credential:{profession:'alchemy',qualification:'field-alchemy'},
  consentSeconds:2,consentWindow:3600,seconds:30,cost:0,uses:2}};
 const inputs={...ask(patient),clinic:'ward'};
 const offer=(requested=inputs)=>preparePartyDialogue(s,{actorId:'a',targetId:'ask',inputs:requested},'b',60,2);
 const accept=(requested=inputs)=>{
  const social=offer(requested);assert.equal(social.outcome,'accepted');
  s.time+=2;s.history.promise={result:{success:true,revision:++s.revision,social}};
  s.actors[patient].living.health.hp=0;
 };
 const deliver=()=>{
  const elapsed=7203;s.time+=elapsed;
  s.actors[carrier].location=s.actors[patient].location='shelter';
  s.history.delivery={result:{success:true,revision:++s.revision,elapsed,
   departure:{actorId:carrier,targetId:'pass',time:s.time},movement:{from:'yard',to:'shelter',evacuation:{patient,agreement,clinic:'ward'}}}};
 };
 return {s,carrier,patient,agreement,inputs,offer,accept,deliver};
}

test('a clinic handover requires the named healer and the actual destination on the agreed road',()=>{
 for(const patient of ['a','b']){
  const {s,carrier,agreement,inputs,offer,accept,deliver}=clinicPair(patient);
  assert.equal(validDialogue(inputs),true);
  assert.equal(validDialogue({...inputs,clinic:{healer:'healer'}}),false);
  for(const bad of ['pass','missing'])assert.equal(offer({...inputs,clinic:bad}).reason,'evacuation-clinic');
  assert.equal(offer({...inputs,patient:carrier}).reason,'evacuation-clinic');
  s.targets.ward.location='yard';assert.equal(offer().reason,'evacuation-clinic');s.targets.ward.location='shelter';
  s.targets.ward.healthCare.clinic.healer=carrier;assert.equal(offer().reason,'evacuation-clinic');
  s.targets.ward.healthCare.clinic.healer='healer';
  accept();
  assert.equal(evacuationClinic(s,carrier,patient,agreement,'pass'),'ward');
  assert.equal(evacuationClinic(s,carrier,patient,agreement,'stairs'),undefined);
  assert.equal(clinicConsent(s,'healer','ward'),undefined);
  deliver();
  const expected={patient,carrier,agreement,clinic:'ward',healer:'healer',arrival:s.time,expiresAt:s.time+3600};
  assert.deepEqual(clinicConsent(s,'healer','ward'),expected);
  assert.equal(clinicConsent(s,carrier,'ward'),undefined);
  s.time+=3570;assert.deepEqual(clinicConsent(s,'healer','ward'),expected);
  s.time++;assert.equal(clinicConsent(s,'healer','ward'),undefined);
 }
});
test('an emergency carry cannot manufacture, transfer or renew treatment permission',()=>{
 const alone=clinicPair(),{clinic,...travel}=alone.inputs;
 alone.accept(travel);alone.deliver();
 assert.equal(clinicConsent(alone.s,'healer','ward'),undefined);
 const {s,offer,accept,deliver}=clinicPair();
 const clinician=s.actors.b.agency.relationships.healer;
 clinician.trust=0;assert.equal(offer().outcome,'declined');clinician.trust=80;
 accept();deliver();
 assert.ok(clinicConsent(s,'healer','ward'));
 for(const change of [
  (v,r)=>r.departure.targetId='stairs',
  (v,r)=>r.departure.actorId='healer',
  (v,r)=>r.movement.evacuation.agreement='unknown',
  (v,r)=>delete r.movement.evacuation.clinic,
  (v,r)=>r.elapsed-=120,
  v=>v.lifecycles={b:{death:{revision:v.revision}}},
  v=>v.actors.b.agency.carePolicy='never',
  v=>v.actors.healer.location='yard',
  v=>v.history.out={result:{success:true,revision:++v.revision,departure:{actorId:'b'},movement:{to:'yard'}}},
  v=>v.history.refused={encounterAction:{intent:'request-care',actorId:'healer',targetId:'ward'},result:{revision:++v.revision,social:{outcome:'declined'}}},
  v=>v.history.used={encounterAction:{intent:'treat',actorId:'healer',targetId:'ward'},result:{success:true,revision:++v.revision,health:{patientId:'b'}}}
 ]){
  const v=structuredClone(s);change(v,v.history.delivery.result);
  assert.equal(clinicConsent(v,'healer','ward'),undefined,String(change));
 }
});

import {ready,recruit,accepted} from './tidevault-fixture.mjs';
test('a bonded mount must separately accept the named casualty and support the entire load',()=>{
 const beast='wildlife-elaris',patient='warden',route='stagroad',site='wild-elaris-rest';
 let s=ready('martial');
 const animal=s.actors[beast],a=s.actors.a,location=animal.location;
 a.location=location;
 a.career??={};
 a.career['beast-training']={cp:10,skills:['handling'],qualifications:[],mastery:{handling:65},reputation:1};
 a.combatCoordinates={location,x:0,y:0};
 animal.combatCoordinates={location,x:0,y:0};
 animal.agency.relationships.a={trust:90,respect:65,affection:55,fear:0,resentment:0,loyalty:50,dependence:0,compatibility:50};
 assert.equal(s.wildSpecies[animal.wildlife.species].mount.cargoKg,100);
 s.worldScopes[animal.wildlife.region].locations.push(site);
 s.targets[route]={location,progress:0,travel:{to:site,cost:1,seconds:100,requires:['walk']}};
 s=recruit(s);
 const agreement=partyAgreements(s,'a').find(p=>p.companion===patient).id;
 const ask=(v,inputs,targetId='greet-'+beast)=>accepted(v,{actorId:'a',intent:'interact',targetId,inputs},'player');
 s=ask(s,{purpose:'bond-beast',utterance:'Will you come with us?'}).state;
 const bond=partyAgreements(s,'a').find(p=>p.companion===beast);
 assert.equal(bond.beastBond,true);
 const solo={purpose:'request-mount',route,utterance:'May I ride you down the hill?'};
 const request={...solo,patient,agreement,utterance:'Will you carry Mirren as well as me?'};
 assert.equal(validDialogue(request),true);
 assert.equal(validDialogue({...solo,patient}),false);
 assert.equal(validDialogue({...solo,agreement}),false);
 assert.equal(validDialogue({...request,purpose:'request-combat-mount'}),false);
 const ride=ask(s,solo);
 assert.equal(ride.result.social.outcome,'accepted');
 const permission=v=>Object.keys(v.history).find(k=>v.history[k].result.revision===v.revision);
 const alone=permission(ride.state);
 s=ask(ride.state,{purpose:'request-evacuation',patient,agreement,route,utterance:'Shall I take you down the hill?'},'greetWarden').state;
 s.actors[patient].living.health.injuries.push({id:'knee',site:'leg',description:'A knee that cannot bear weight.',blocks:['walk']});
 s.goods.items.roll={name:'Woollen roll',kind:'tool',massKg:2};
 for(const id of [beast,'a',patient]){s.goods.stocks[id]??={};s.goods.stocks[id].roll=1;}
 const unapproved=structuredClone(s);
 unapproved.actors[patient].agency.carePolicy='never';
 assert.equal(ask(unapproved,request).result.social.outcome,'declined');
 const boarding=ask(s,request);
 assert.equal(boarding.result.social.outcome,'accepted');
 const n=boarding.state,mount=permission(n),evacuate={patient,agreement};
 const q={actorId:'a',intent:'move',targetId:route,inputs:{mount,evacuate}};
 const options=v=>evacuationMounts(v,'a',patient,agreement,route);
 assert.deepEqual(options(n),[mount]);
 const planned=prepareMountedTravel(n,q);
 assert.equal(planned.cargo.knownKg,'81');
 assert.equal(planned.cargo.extraSeconds,31);
 assert.equal(planned.seconds,86);
 assert.equal(prepareMountedTravel(n,{...q,inputs:{mount}}).reason,'mount-permission');
 assert.equal(prepareMountedTravel(n,{...q,inputs:{mount:alone,evacuate}}).reason,'mount-permission');
 assert.equal(prepareMountedTravel(n,{...q,inputs:{mount,evacuate:{patient:beast,agreement:bond.id}}}).reason,'mount-permission');
 const loaded=structuredClone(n);loaded.goods.stocks[patient].roll+=10;
 assert.equal(prepareMountedTravel(loaded,q).reason,'mount-load');
 assert.deepEqual(options(loaded),[]);
 const fear=structuredClone(n);
 fear.actors[beast].agency.relationships[patient]={...animal.agency.relationships.a,fear:80};
 assert.deepEqual(options(fear),[]);
 const expired=structuredClone(n);expired.time+=120;
 assert.deepEqual(options(expired),[]);
 const awakened=structuredClone(n);awakened.beastAscents??={};awakened.beastAscents[beast]={band:1};
 assert.deepEqual(options(awakened),[]);
 const wounded=structuredClone(n);wounded.actors[beast].living.health.injuries.push({id:'hock',site:'legs',description:'A lame hock.',blocks:['legs']});
 assert.deepEqual(options(wounded),[]);
 const quote=view(n,'a','player').evacuationOptions.find(x=>x.inputs.mount===mount);
 assert.deepEqual(quote.inputs,q.inputs);
 assert.equal(quote.mount.cargo.knownKg,'81');assert.equal(quote.mount.cost,5);
 const attempt={...q,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,requestId:'mount-rescue'};
 const distant=structuredClone(n);distant.actors[beast].combatCoordinates.x=10;
 for(const [source,inputs,reason] of [[distant,q.inputs,'mount-route'],[loaded,q.inputs,'mount-load'],
   [n,{mount},'mount-permission'],[n,{mount:alone,evacuate},'mount-permission']]){
  const blocked=resolveCurrent(source,{...attempt,inputs},'player');
  assert.equal(blocked.state,source);assert.equal(blocked.result.reason,reason);
 }
 const out=resolveCurrent(n,attempt,'player'),after=out.state;
 assert.equal(out.result.status,'committed',out.result.reason);
 const replay=resolveCurrent(after,attempt,'player');
 assert.equal(replay.state,after);assert.deepEqual(replay.result,out.result);
 assert.equal(out.result.elapsed,89);
 assert.equal(out.result.movement.mount.cargo.knownKg,'81');
 assert.equal(after.actors[beast].mana,n.actors[beast].mana-5);
 for(const id of ['a',beast,patient]){
  assert.equal(after.actors[id].location,site);
  assert.deepEqual(after.goods.stocks[id],n.goods.stocks[id]);
 }
 assert.deepEqual(after.actors[patient].living.health,n.actors[patient].living.health);
 // On an expedition the rider provisions three. Weather changes the
 // leg before riding speed, cargo delay and the one fixed lift.
 const trek=structuredClone(s),path=trek.targets[route].travel;
 path.knowledge=trek.targets['highmere-survey-out'].travel.knowledge;
 path.journey={supplies:{'drinking-water':1},fatigue:2,
  weather:[{from:0,until:s.time+600,condition:'Sleet',visibility:'poor',durationPercent:150,extraExposure:2,closed:false}]};
 for(const id of ['a',patient,beast])trek.actors[id].knowledge.push(path.knowledge);
 const mountHealth=trek.actors[beast].living.health;
 Object.assign(mountHealth,{stamina:50,maxStamina:50});
 trek.goods.stocks.a['drinking-water']=2;
 assert.equal(ask(trek,request).result.social.outcome,'declined');
 trek.goods.stocks.a['drinking-water']=3;
 const consent=ask(trek,request).state,pass=permission(consent);
 const rideQuote=view(consent,'a','player').evacuationOptions.find(x=>x.inputs.mount===pass);
 assert.equal(rideQuote.journey.supplies['drinking-water'],3);
 assert.equal(rideQuote.seconds,83+rideQuote.mount.cargo.extraSeconds+3);
 const crossing=accepted(consent,{...q,inputs:rideQuote.inputs},'player');
 assert.equal(crossing.result.elapsed,rideQuote.seconds);
 const receipt=crossing.result.movement.journey;
 assert.deepEqual(receipt.supplies,{'drinking-water':-3});
 assert.equal(receipt.animal.staminaDelta,-2);
 assert.equal(crossing.state.actors[beast].living.health.stamina,48);
 assert.equal(crossing.state.actors[patient].living.health.stamina,consent.actors[patient].living.health.stamina);
 for(const id of [beast,'a',patient])assert.equal(crossing.state.actors[id].living.health.hp,consent.actors[id].living.health.hp-2);
 assert.deepEqual(options(after),[]);
});
