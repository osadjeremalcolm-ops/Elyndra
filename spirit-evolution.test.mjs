import {createStartingWorld} from './starting-world.mjs';
import {statusWindows} from './system-windows.mjs';
import {prepareCovenant} from './covenant.mjs';
import {protectCovenantExposure} from './covenant-apex.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,resolveEncounter,validate,view} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {livelihoodGoals} from './npc-livelihood.mjs';
import {prepareOrganisation,prepareAffiliation,recruitmentGoals,institutionalDutyGoals} from './organisations.mjs';
import {contractContributionAllowed} from './institutional-contracts.mjs';
import {prepareTravel} from './travel-law.mjs';
import {houseSuccessionGoals} from './politics.mjs';
import {prepareProfession,nativeLesson,mentorshipGoals,mentorships} from './professions.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {faithFoundation} from './starting-world-faiths.mjs';
import {evolvedProtection} from './biological-evolution.mjs';
import {contextualSpiritLineage,installSpiritLineage} from './spirit-lineage-authoring.mjs';
import {validSpiritLineage,spiritAttackTarget,spiritSenseTarget,spiritWorkTarget,spiritWardTarget,spiritRestorationTarget} from './spirit-evolution.mjs';
const law='foundation-covenant',trial={location:'yard',cru:2,strain:1,seconds:4,dc:1};
const make=(name,parent)=>({name,appearance:'A luminous '+name, ...(parent?{parent}:{}),proofs:{stability:trial},trial,minimumGrade:1,minimumHp:1,hp:20,reserve:10,resistance:{spiritual:25},ability:{name:name+' Roar',damage:12,channel:'spiritual',cru:2,strain:1,seconds:8,reach:8}});
const lineage={name:'Storm lion',potential:{name:'Tempest lineage',roots:['storm']},forms:{storm:make('Storm Lion'),tempest:make('Tempest Sovereign','storm'),ember:make('Ember Lion')}};
function target(kind,form,proof){return {location:'yard',progress:0,covenant:{law,kind,actor:'lion',form,...(proof?{proof}:{}),seconds:4,dc:1}};}
function fixture(goals=[],individual=lineage){let s=currentFixture('spirit-evolution');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Observer');const actor={controller:'world',location:'yard',mana:100,attribute:18,proficiency:4,knowledge:['fact-lion'],living:ordinaryHuman('Lion'),agency:{personality:{ambition:90,diligence:90,caution:50,compassion:50,sociability:50},relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 const inputs={...faithFoundation({progressionDifficulty:'high'}),actors:{lion:actor},entities:{'lion-person':{kind:'spirit',name:'Lion',summary:'A free spirit',links:[{kind:'actor',id:'lion'}]}},facts:{'fact-lion':{entityId:'lion-person',text:'A storm spirit.',kind:'fact',discovery:'narrative'}},covenantEnroll:{lion:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}}},spirits:{lion:{fact:'fact-lion',axis:1,nature:'storm',lineage:individual}},targets:{perceive:{location:'yard',progress:0,covenant:{law,kind:'perceive-spirit',subject:'lion',seconds:4,dc:1}},resonate:{location:'yard',progress:0,covenant:{law,kind:'resonate',amount:4,seconds:8,dc:1}},regulate:{location:'yard',progress:0,covenant:{law,kind:'regulate',amount:4,seconds:8,dc:1}},proof:target('prove-spirit-form','storm','stability'),evolve:target('evolve-spirit','storm'),proof2:target('prove-spirit-form','tempest','stability'),evolve2:target('evolve-spirit','tempest'),wrong:target('prove-spirit-form','ember','stability')}};
 const r=resolveCurrent(s,{requestId:'register',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;
}
function request(s,targetId,requestId=targetId,actorId='lion'){return {requestId,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId,intent:'cultivate-covenant',targetId};}
// A blocked duty does not freeze a free spirit. Check the actual alternative
// against its native owner and prove it made no progress on the blocked task.
function assertSpiritPractice(s,id,blocked){
 const q={...request(s,'lion',id),intent:'npc-turn'};
 const {state:n,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true);
 const {intent,targetId}=r.npcAction;
 assert.equal(intent,'cultivate-covenant');assert.notEqual(targetId,blocked);
 const plan=prepareCovenant(s,{actorId:'lion',intent,targetId},n.targets[targetId]);
 assert.equal(plan.reason,undefined);assert.equal(r.elapsed,plan.action.seconds);
 assert.equal(n.time-s.time,r.elapsed);assert.equal(s.actors.lion.mana-n.actors.lion.mana,plan.action.cost);
 if(!s.covenant.lion.cru){
  assert.equal(r.covenant.kind,'resonate');assert.ok(plan.action.cost>0&&plan.gain>0);
  assert.equal(r.covenant.cruDelta,plan.gain);
 }else{
  assert.equal(r.covenant.kind,'study');assert.ok(plan.cru>0&&r.covenant.studyDelta>0);
  assert.equal(r.covenant.cruDelta,-plan.cru);
 }
 assert.equal(n.covenant.lion.cru,s.covenant.lion.cru+r.covenant.cruDelta);
 assert.deepEqual(n.targets[blocked],s.targets[blocked]);
 assert.deepEqual(n.actors.lion.agency.goals,s.actors.lion.agency.goals);
 assert.deepEqual(n.actors.lion.career,s.actors.lion.career);
 assert.deepEqual(n.actors.lion.knowledge,s.actors.lion.knowledge);
 assert.equal(n.actors.lion.location,s.actors.lion.location);
 return n;
}
test('independent branching spirit evolution resolves, charges and persists through existing engine',()=>{let s=fixture();const act=(target,id=target)=>{const r=resolveCurrent(s,request(s,target,id),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;};const reject=(target)=>assert.equal(resolveCurrent(s,request(s,target),'gm').result.status,'rejected');
 reject('evolve');act('perceive');act('resonate');reject('evolve');reject('proof2');reject('wrong');assert.equal(resolveCurrent(s,request(s,'proof','observer','a'),'player').result.status,'rejected');act('proof');const q=request(s,'evolve'),before=s.actors.lion.living.health.maxHp,reserve=s.covenant.lion.cru;const r=resolveCurrent(s,q,'gm');assert.equal(r.result.covenant.spiritEvolution.name,'Storm Lion');s=r.state;validate(s);assert.equal(s.actors.lion.living.health.maxHp,before+20);assert.equal(s.covenant.lion.cru,reserve-2);assert.equal(s.covenant.lion.spiritForm.form,'storm');assert.equal(resolveCurrent(s,q,'gm').state,s);assert.equal(evolvedProtection(s,'lion',{onSuccess:{damage:20,damageKind:'spiritual'}},true).plan.onSuccess.damage,15);assert.equal(view(s,'lion','world').covenant.spiritEvolution.reserveBonus,10);act('proof2');act('evolve2');assert.equal(s.covenant.lion.spiritForm.prior.form,'storm');assert.equal(view(s,'lion','world').covenant.spiritEvolution.reserveBonus,20);assert.equal(Object.keys(s.covenantPacts??{}).length,0);reject('proof');});
test('cyclic or artifact-bound lineage definitions fail',()=>{const x=structuredClone(lineage);x.forms.storm.parent='tempest';assert.equal(validSpiritLineage({lineage:x}),false);assert.equal(validSpiritLineage({lineage,artifact:{}}),false);});
test('autonomous spirit chooses registered evolution goals without a pact',()=>{const goals=['perceive','resonate','proof','evolve'].map((targetId,i)=>({id:'goal-'+i,intent:'cultivate-covenant',targetId,motive:'growth',priority:90-i*10,repeat:false,done:false}));let s=fixture(goals);for(let i=0;i<4;i++){const r=resolveCurrent(s,{...request(s,'lion','auto-'+i),intent:'npc-turn'},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);}assert.equal(s.covenant.lion.spiritForm.form,'storm');});

test('earned form attacks pay independent resonance and reject unearned or altered applications',()=>{let s=fixture();const act=(target,id=target,intent='cultivate-covenant')=>{const r=resolveCurrent(s,{...request(s,target,id),intent},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};const register=(targets,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{targets}},'gm');const t=spiritAttackTarget(s,'lion','form-storm','a');const forged=structuredClone(t);forged.combat.damage++;assert.equal(register({forged},'forged-reg').result.status,'rejected');const r=register({roar:t,late:spiritAttackTarget(s,'lion','form-tempest','a')},'attacks');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;act('perceive');act('resonate');assert.equal(prepareCovenant(s,{actorId:'lion',intent:'attempt'},s.targets.roar).reason,'spirit-ability-capability');act('proof');act('evolve');assert.equal(prepareCovenant(s,{actorId:'lion',intent:'attempt'},s.targets.late).reason,'spirit-ability-capability');const before=s.covenant.lion.cru;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.lion.combatCoordinates={location:'yard',x:2,y:0};s.actors.lion.agency.goals.push({id:'roar-goal',targetId:'roar',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false});validate(s);const out=resolveCurrent(s,{...request(s,'lion','attack'),intent:'npc-turn'},'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);const hit=out.result;assert.equal(s.covenant.lion.cru,before-2);assert.equal(hit.covenant.kind,'spirit-attack');assert.equal(hit.combat.kind,'strike');assert.equal(hit.success,true);assert.ok(s.actors.a.living.health.hp<100);assert.ok(statusWindows(view(s,'lion','world')).windows.some(w=>w.kind==='spirit-evolution'&&w.title==='Storm Lion'));});
test('seeded individual spiritual potential and rare heritage are coherent and reproducible',()=>{const profiles=new Set(),roots=new Set();let exceptional;for(let seed=0;seed<2000;seed++){const x=contextualSpiritLineage(seed,'yard','storm');assert.equal(validSpiritLineage({lineage:x.lineage}),true);assert.deepEqual(x,contextualSpiritLineage(seed,'yard','storm'));profiles.add(x.profile);roots.add(x.lineage.potential.roots.join());if(x.lineage.heritage)exceptional=x;}assert.ok(profiles.size>4);assert.ok(roots.size>1);assert.ok(exceptional);assert.ok(exceptional.lineage.potential.roots.includes(exceptional.lineage.heritage.root));const b={spirits:{lion:{}},actors:{lion:{agency:{goals:[]}}},targets:{}};installSpiritLineage(b,{actor:'lion',law,place:'yard',nature:'storm',seed:7});assert.ok(b.actors.lion.agency.goals.some(g=>g.targetId.includes('evolve')));assert.equal(validSpiritLineage(b.spirits.lion),true);});

test('inherited resonance, resistance and capability are spirit-owned before evolution',()=>{const individual=structuredClone(lineage);individual.heritage={bloodline:'Starborn',constitution:'Stormheart',root:'storm',talent:5,reserve:32,resistance:{spiritual:40},ability:{name:'Star Roar',damage:18,channel:'spiritual',cru:3,strain:1,seconds:8,reach:8}};let s=fixture([],individual);const act=(target,id=target)=>{const r=resolveCurrent(s,request(s,target,id),'gm');assert.equal(r.result.status,'committed');s=r.state;validate(s);};act('perceive');act('resonate');const v=view(s,'lion','world').covenant;assert.equal(v.spiritEvolution.reserveBonus,32);assert.equal(v.spiritEvolution.resistance.spiritual,40);assert.equal(v.spiritEvolution.abilities[0].name,'Star Roar');assert.equal(v.spiritEvolution.heritage,undefined);assert.equal(prepareCovenant(s,{actorId:'lion',intent:'cultivate-covenant'},s.targets.proof).modifier-prepareCovenant(s,{actorId:'lion',intent:'cultivate-covenant'},s.targets.resonate).modifier,5);assert.equal(evolvedProtection(s,'lion',{onSuccess:{damage:20,damageKind:'spiritual'}},true).plan.onSuccess.damage,12);});
test('fresh seeded world registers a coherent lineage with ordinary owned development goals',()=>{const s=createStartingWorld({campaignId:'spirit-genesis-check',seed:1024,generatedWorld:true,playerName:'Test'});validate(s);const a='seeded-local-spirit',d=s.spirits[a].lineage;assert.equal(d.name,'Rootwater spirit');assert.ok(s.actors[a].living.development.potential.some(p=>p.disciplines.includes('covenant')&&p.profile===d.potential.name));assert.ok(s.actors[a].agency.goals.some(g=>s.targets[g.targetId]?.covenant?.kind==='evolve-spirit'));assert.equal(s.covenant[a].spiritForm,undefined);const actor=s.actors[a],p=actor.agency.livelihood;assert.ok(actor.career['archive-service'].skills.includes('interpretation'));const join=Object.keys(p.opportunities).find(k=>s.targets[k].organisation?.kind==='join');assert.ok(join);const guild=s.targets[join].organisation.id;assert.equal(s.organisations[guild].members[a],undefined);const job=Object.keys(p.opportunities).find(k=>s.targets[k].profession?.kind==='work');assert.ok(livelihoodGoals(s,a).some(g=>g.targetId===join&&g.intent==='join'),JSON.stringify({location:actor.location,coins:s.economy.balances[a],guildCoins:s.economy.balances[guild],policy:p,knowledge:actor.knowledge,join:s.targets[join],job:s.targets[job],admission:prepareOrganisation(s,actor,s.targets[join],{actorId:a,intent:'join',targetId:join}),employment:prepareProfession(s,actor,s.targets[job],{actorId:a,intent:'work',targetId:job})}));});

test('earned independent spirit attacks can participate in observed reciprocal combat without a pact',()=>{
 let s=fixture();const act=(target,id=target)=>{const r=resolveCurrent(s,request(s,target,id),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);};
 for(const target of ['perceive','resonate','proof','evolve'])act(target);
 const a=s.actors.a,b=s.actors.lion;a.combatCoordinates={location:'yard',x:0,y:0};b.combatCoordinates={location:'yard',x:5,y:0};
 for(const actor of [a,b])Object.assign(actor.living.health,{stamina:100,maxStamina:100});
 Object.assign(b.agency.personality,{ambition:100,caution:0,compassion:0,diligence:90});
 const strike=(seconds)=>({location:'yard',progress:0,context:{actorId:'a',description:'Local ranged practice strike',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'lion',damage:1,damageKind:'kinetic',reach:8,repeatable:true}});
 s.targets.probe=strike(1);s.targets.clash=strike(8);
 const q=(targetId)=>({...request(s,targetId,targetId,'a'),intent:'attempt'});
 const probe=resolveCurrent(s,q('probe'),'player');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=probe.state;
 assert.ok(s.actors.lion.agency.memory.some(x=>x.actorId==='a'&&['attacked-hit','attacked-miss'].includes(x.outcome)));
 s.actors.lion.agency.combatTactics=true;s.actors.lion.agency.routine={interval:1,nextAt:s.time};
 validate(s);
 const before=s.covenant.lion.cru,clock=s.time,clash=q('clash'),r=resolveEncounter(s,clash,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);
 assert.equal(r.result.combat.exchange.simultaneous,true,JSON.stringify(r.result.combat));
 assert.equal(r.state.time,clock+8);assert.equal(r.state.covenant.lion.cru,before-2);
 const contacts=Object.values(r.state.history).map(x=>x.result).filter(x=>x.covenant?.kind==='spirit-attack');
 assert.equal(contacts.length,1);assert.equal(contacts[0].combat.opponent,'a');assert.equal(contacts[0].combat.contact.at,clock+8);
 assert.equal(Object.keys(r.state.covenantPacts??{}).length,0);
 assert.deepEqual(resolveEncounter(r.state,clash,'player').result,r.result);
});

test('an exhausted independent spirit can replenish for its own observed form attack without a registered combat goal',()=>{
 let s=fixture();const act=(target)=>{const r=resolveCurrent(s,request(s,target),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 for(const target of ['perceive','resonate','proof','evolve'])act(target);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.lion.combatCoordinates={location:'yard',x:5,y:0};
 for(const a of [s.actors.a,s.actors.lion])Object.assign(a.living.health,{stamina:100,maxStamina:100});
 const lion=s.actors.lion;Object.assign(lion.agency.personality,{ambition:100,caution:50,compassion:0,diligence:90});
 // A disposable local funding-boundary fixture, after actual earned form.
 s.covenant.lion.cru=0;s.covenant.lion.strain=0;
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Observed practice strike',cost:1,seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'lion',damage:1,damageKind:'kinetic',reach:8,repeatable:true}};
 const probe=resolveCurrent(s,{...request(s,'probe','probe','a'),intent:'attempt'},'player');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=probe.state;s.actors.lion.agency.combatTactics=true;validate(s);
 const q={...request(s,'lion','restore-owned-resonance'),intent:'npc-turn'},before=s.actors.lion.mana,r=resolveCurrent(s,q,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.intent,'cultivate-covenant');assert.equal(r.state.targets[r.result.npcAction.targetId].covenant.kind,'resonate');
 assert.ok(r.state.covenant.lion.cru>=2);assert.ok(r.state.actors.lion.mana<before);assert.equal(Object.keys(r.state.covenantPacts??{}).length,0);assert.deepEqual(resolveCurrent(r.state,q,'world').result,r.result);validate(r.state);
 const hit=resolveCurrent(r.state,{...request(r.state,'lion','restored-contact'),intent:'npc-turn'},'world');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.covenant.kind,'spirit-attack');assert.equal(hit.state.covenant.lion.cru,r.state.covenant.lion.cru-2);validate(hit.state);
});

test('earned spirit senses discover a real local environmental fact with paid resonance and independent agency',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.sense={name:'Storm resonance',cru:2,strain:1,seconds:8};let s=fixture([],individual);
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const r=register({entities:{yard:{kind:'site',name:'Yard',summary:'Local practice ground',links:[]},stormTrace:{kind:'site',name:'Weathered standing stone',summary:'A local environmental trace',links:[{kind:'entity',id:'yard'}]},remoteTrace:{kind:'site',name:'Distant trace',summary:'Remote environment',links:[]}},facts:{'fact-storm-trace':{entityId:'stormTrace',text:'A recent storm left a resonant trace.',kind:'fact',discovery:'resolved'},'fact-remote-trace':{entityId:'remoteTrace',text:'Distant trace.',kind:'fact',discovery:'resolved'}}},'trace-register');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const target=spiritSenseTarget(s,'lion','form-storm','yard','fact-lion','fact-storm-trace');assert.ok(target);assert.equal(spiritSenseTarget(s,'lion','form-storm','yard','fact-lion','fact-remote-trace'),undefined);
 const forged=structuredClone(target);forged.context.seconds=1;assert.equal(register({targets:{forged}},'forged-sense').result.status,'rejected');
 const added=register({targets:{sense:target}},'sense-register');assert.equal(added.result.status,'committed',JSON.stringify(added.result));s=added.state;
 const sense=(id,actor='lion')=>({...request(s,'sense',id,actor),intent:'attempt'});
 assert.equal(resolveCurrent(s,sense('unearned'),'gm').result.status,'rejected');
 for(const k of ['perceive','resonate','proof','evolve']){const o=resolveCurrent(s,request(s,k),'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;}
 assert.equal(view(s,'lion','world').covenant.spiritEvolution.senses[0].name,'Storm resonance');
 assert.ok(statusWindows(view(s,'lion','world')).windows.some(w=>w.kind==='spirit-evolution'));
 const dry=structuredClone(s);dry.covenant.lion.cru=0;assert.equal(prepareCovenant(dry,{actorId:'lion',intent:'attempt'},dry.targets.sense).reason,'covenant-resonance');
 const remote=structuredClone(s);remote.actors.lion.location='elsewhere';assert.equal(prepareCovenant(remote,{actorId:'lion',intent:'attempt'},remote.targets.sense).reason,'covenant-capability');
 // A separate disposable cooperative scenario: no authored goal or pact.
 {
  let v=structuredClone(s);v.actors.a.knowledge.push('fact-lion');
  const local=view(v,'a','player').localConversation.find(x=>x.npcId==='lion');assert.ok(local);
  const speak=(state,id,inputs,principal='player')=>resolveCurrent(state,{...request(state,local.targetId,id,'a'),intent:'interact',inputs},principal);
  const service={purpose:'request-service',utterance:'Will you investigate the trace for me?',target:'sense',fact:'fact-lion',days:1};
  const refusal=speak(v,'decline-help',{...service,npcDecision:false},'gm');assert.equal(refusal.result.social.outcome,'declined');assert.ok(!refusal.result.social.commitment);
  const accepted=speak(v,'accept-help',{...service,npcDecision:true},'gm');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.outcome,'accepted');assert.equal(accepted.result.social.commitment.target,'sense');v=accepted.state;
  const question={purpose:'ask',utterance:'What did you discover?',promise:'accept-help'},reportFact='fact-storm-trace';
  const early=speak(v,'early-report',question);assert.equal(early.result.social.outcome,'declined');assert.ok(!early.state.actors.a.knowledge.includes(reportFact));v=early.state;
  const q={...request(v,'lion','investigation'),intent:'npc-turn'},funding=v.covenant.lion.cru,done=resolveCurrent(v,q,'world');
  assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.npcAction.targetId,'sense');assert.equal(done.result.commitment.kind,'fulfilled');assert.equal(done.state.covenant.lion.cru,funding-2);assert.ok(!done.state.actors.a.knowledge.includes(reportFact));assert.deepEqual(resolveCurrent(done.state,q,'world').result,done.result);v=done.state;
  const withheld=speak(v,'withheld-report',{...question,withhold:true});assert.equal(withheld.result.social.outcome,'declined');assert.ok(!withheld.state.actors.a.knowledge.includes(reportFact));
  const report=speak(v,'report',question);assert.equal(report.result.social.outcome,'shared');assert.ok(report.state.actors.a.knowledge.includes(reportFact));assert.equal(report.state.covenant.lion.cru,v.covenant.lion.cru);validate(report.state);
  assert.equal(Object.keys(report.state.covenantPacts??{}).length,0);
 }
 s.actors.lion.agency.goals.push({id:'study-trace',targetId:'sense',intent:'attempt',motive:'growth',priority:100,repeat:false,done:false});validate(s);
 const q={...request(s,'lion','observe-trace'),intent:'npc-turn'},before=s.covenant.lion.cru,clock=s.time,o=resolveCurrent(s,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true,JSON.stringify(o.result));assert.equal(o.result.covenant.kind,'spirit-sense');assert.equal(o.state.covenant.lion.cru,before-2);assert.equal(o.state.time,clock+8);
 assert.ok(o.state.actors.lion.knowledge.includes('fact-storm-trace'));assert.ok(!o.state.actors.a.knowledge.includes('fact-storm-trace'));assert.equal(o.state.targets.sense.context.uses,0);assert.equal(Object.keys(o.state.covenantPacts??{}).length,0);assert.deepEqual(resolveCurrent(o.state,q,'world').result,o.result);validate(o.state);
});

test('an independent spirit can voluntarily clear a disclosed route without moving travellers or granting unknown access',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.work={name:'Gale clearance',cru:2,strain:1,seconds:8};individual.forms.storm.resistance.environment=40;let s=fixture([],individual);
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const loc=register({entities:{yard:{kind:'site',name:'Yard',summary:'Local practice ground',links:[]},archive:{kind:'site',name:'Archive',summary:'Beyond the blocked track',links:[]}},facts:{'fact-road':{entityId:'archive',text:'A fallen branch blocks the track to the archive.',kind:'fact',discovery:'narrative'}}},'route-site');
 assert.equal(loc.result.status,'committed',JSON.stringify(loc.result));s=loc.state;
 s.actors.a.knowledge.push('fact-road','fact-lion');s.actors.lion.knowledge.push('fact-road');
 const work=spiritWorkTarget(s,'lion','form-storm','yard','road','fact-road'),road={location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-road',requiresCompletion:'clear-road'}};
 assert.ok(work);const forged=structuredClone(work);forged.context.seconds=1;
 assert.equal(register({targets:{road,'clear-road':forged}},'forged-clearance').result.status,'rejected');
 const registered=register({targets:{road,'clear-road':work}},'register-clearance');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const move=(state,id)=>resolveCurrent(state,{...request(state,'road',id,'a'),intent:'move'},'player');
 assert.equal(move(s,'blocked').result.reason,'route-obstructed');assert.equal(resolveCurrent(s,{...request(s,'clear-road','unearned-work'),intent:'attempt'},'gm').result.status,'rejected');
 for(const k of ['perceive','resonate','proof','evolve']){const r=resolveCurrent(s,request(s,k),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 assert.equal(view(s,'lion','world').covenant.spiritEvolution.work[0].name,'Gale clearance');
 const dry=structuredClone(s);dry.covenant.lion.cru=0;assert.equal(prepareCovenant(dry,{actorId:'lion',intent:'attempt'},dry.targets['clear-road']).reason,'covenant-resonance');
 const greet=view(s,'a','player').localConversation.find(x=>x.npcId==='lion');assert.ok(greet);
 const offer={purpose:'request-service',utterance:'Will you clear the fallen branch?',target:'clear-road',fact:'fact-road',days:1};
 const talk=(id,decision)=>resolveCurrent(s,{...request(s,greet.targetId,id,'a'),intent:'interact',inputs:{...offer,npcDecision:decision}},'gm');
 const refused=talk('refused-clearance',false);assert.equal(refused.result.social.outcome,'declined');assert.equal(refused.state.targets['clear-road'].progress,0);
 const accepted=talk('accepted-clearance',true);assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.outcome,'accepted');s=accepted.state;assert.equal(move(s,'still-blocked').result.reason,'route-obstructed');
 const q={...request(s,'lion','clearance-action'),intent:'npc-turn'},before=s.covenant.lion.cru,clock=s.time,r=resolveCurrent(s,q,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'clear-road');assert.equal(r.result.covenant.kind,'spirit-work');assert.equal(r.result.commitment.kind,'fulfilled');assert.equal(r.state.covenant.lion.cru,before-2);assert.equal(r.state.time,clock+8);assert.equal(r.state.targets['clear-road'].progress,1);assert.equal(r.state.targets['clear-road'].context.uses,0);assert.equal(r.state.actors.a.location,'yard');assert.equal(r.state.actors.lion.location,'yard');assert.deepEqual(resolveCurrent(r.state,q,'world').result,r.result);validate(r.state);
 const unknown=structuredClone(r.state);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-road');assert.equal(move(unknown,'unknown-road').result.reason,'route-unknown');
 const travelled=move(r.state,'cross-cleared-road');assert.equal(travelled.result.status,'committed',JSON.stringify(travelled.result));assert.equal(travelled.state.actors.a.location,'archive');assert.equal(travelled.state.actors.lion.location,'yard');assert.equal(travelled.state.covenant.lion.cru,r.state.covenant.lion.cru);assert.equal(Object.keys(travelled.state.covenantPacts??{}).length,0);validate(travelled.state);
 // A separate disposable exposed leg: an attained spirit resists the
 // residual exposure without granting the companion its innate protection.
 s=r.state;const exposed=register({items:{'trail-ration-test':{name:'Trail ration',kind:'food'}},targets:{'exposed-road':{location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-road',journey:{supplies:{'trail-ration-test':1},weather:[{from:0,until:99999999,condition:'Storm',visibility:'poor',durationPercent:100,extraExposure:20,closed:false}]}}}}},'exposed-leg');
 assert.equal(exposed.result.status,'committed',JSON.stringify(exposed.result));s=exposed.state;
 // Disposable stock boundary, not a live opening-stock registration.
 s.goods.stocks.a={'trail-ration-test':1};s.goods.stocks.lion={'trail-ration-test':1};validate(s);
 const mortal=resolveCurrent(s,{...request(s,'exposed-road','mortal-exposure','a'),intent:'move'},'player');
 assert.equal(mortal.result.status,'committed',JSON.stringify(mortal.result));assert.equal(mortal.result.movement.journey.health.hpDelta,-20);assert.equal(mortal.result.movement.journey.spiritProtection,undefined);
 s.actors.lion.agency.goals.push({id:'cross-exposure',targetId:'exposed-road',intent:'move',motive:'duty',priority:100,repeat:false,done:false});validate(s);
 const crossing={...request(s,'lion','spirit-exposure'),intent:'npc-turn'},out=resolveCurrent(s,crossing,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'exposed-road');assert.equal(out.result.movement.journey.health.hpDelta,-12);assert.equal(out.result.movement.journey.spiritProtection.absorbed,8);assert.equal(out.state.actors.a.location,'yard');assert.equal(out.state.actors.lion.location,'archive');assert.equal(out.state.goods.stocks.lion['trail-ration-test'],undefined);assert.equal(out.state.goods.stocks.a['trail-ration-test'],1);assert.deepEqual(resolveCurrent(out.state,crossing,'world').result,out.result);validate(out.state);
});

test('an attained spirit voluntarily prepays one local protective contact for an independent recipient',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.ward={name:'Storm screen',channel:'kinetic',capacity:8,cru:3,strain:1,seconds:8,duration:60};let s=fixture([],individual);
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const attacker={controller:'world',location:'yard',mana:100,attribute:18,proficiency:4,knowledge:[],living:ordinaryHuman('Sparring partner'),agency:{personality:{ambition:0,diligence:50,caution:50,compassion:0,sociability:50},relationships:{},goals:[{id:'spar',targetId:'strike',intent:'attempt',motive:'duty',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 const ward=spiritWardTarget(s,'lion','form-storm','a','yard','fact-lion'),strike={location:'yard',progress:0,context:{actorId:'b',description:'Practice contact',dc:1,cost:1,seconds:8,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:20,damageKind:'kinetic',reach:8,repeatable:true}};
 const forged=structuredClone(ward);forged.context.seconds=1;assert.equal(register({targets:{forged}},'forged-ward').result.status,'rejected');
 const r=register({actors:{b:attacker},targets:{ward,strike}},'ward-register');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s.actors.a.knowledge.push('fact-lion');
 const greet=view(s,'a','player').localConversation.find(x=>x.npcId==='lion');assert.ok(greet);
 const offer={purpose:'request-service',utterance:'Will you protect me during the practice?',target:'ward',fact:'fact-lion',days:1};
 const talk=(id,decision)=>resolveCurrent(s,{...request(s,greet.targetId,id,'a'),intent:'interact',inputs:{...offer,npcDecision:decision}},'gm');
 assert.equal(talk('unearned-ward',true).result.status,'rejected');
 for(const k of ['perceive','resonate','proof','evolve']){const v=resolveCurrent(s,request(s,k),'gm');assert.equal(v.result.status,'committed',JSON.stringify(v.result));s=v.state;}
 assert.equal(view(s,'lion','world').covenant.spiritEvolution.wards[0].name,'Storm screen');
 assert.equal(resolveCurrent(s,{...request(s,'ward','without-consent'),intent:'attempt'},'gm').result.reason,'spirit-ward-consent');
 const refused=talk('ward-refused',false);assert.equal(refused.result.social.outcome,'declined');assert.equal(refused.state.covenant.lion.spiritWard,undefined);
 const accepted=talk('ward-accepted',true);assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.outcome,'accepted');s=accepted.state;
 const q={...request(s,'lion','cast-ward'),intent:'npc-turn'},fund=s.covenant.lion.cru,clock=s.time,out=resolveCurrent(s,q,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'ward');assert.equal(out.result.commitment.kind,'fulfilled');assert.equal(out.state.covenant.lion.cru,fund-3);assert.equal(out.state.time,clock+8);assert.equal(out.state.covenant.lion.spiritWard.remaining,1);assert.deepEqual(resolveCurrent(out.state,q,'world').result,out.result);validate(out.state);
 s=out.state;for(const [a,x] of [['a',0],['b',2],['lion',4]]){s.actors[a].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[a].living.health,{stamina:100,maxStamina:100});}validate(s);
 const contact={location:'yard',combatImpact:true},physical={onSuccess:{damage:20,damageKind:'magical'}};
 const mismatch=protectCovenantExposure(s,'a',contact,physical,true);assert.equal(mismatch.report,undefined);assert.equal(s.covenant.lion.spiritWard.remaining,1);
 const remote=structuredClone(s);remote.actors.lion.location='elsewhere';assert.equal(protectCovenantExposure(remote,'a',contact,{onSuccess:{damage:20,damageKind:'kinetic'}},true).report,undefined);
 const expired=structuredClone(s);expired.time=expired.covenant.lion.spiritWard.until;assert.equal(protectCovenantExposure(expired,'a',contact,{onSuccess:{damage:20,damageKind:'kinetic'}},true).report,undefined);
 const attack={...request(s,'b','ward-contact','b'),intent:'npc-turn'},plain=structuredClone(s);plain.covenant.lion.spiritWard.remaining=0;
 const without=resolveCurrent(plain,attack,'world'),withWard=resolveCurrent(s,attack,'world');
 assert.equal(without.result.status,'committed',JSON.stringify(without.result));assert.equal(withWard.result.status,'committed',JSON.stringify(withWard.result));assert.equal(withWard.result.combat.covenantProtection.independentWard,true);assert.equal(withWard.result.combat.covenantProtection.absorbed,8);assert.equal(withWard.result.combat.damage,without.result.combat.damage-8);assert.equal(withWard.state.covenant.lion.spiritWard.remaining,0);assert.equal(withWard.state.covenant.lion.cru,s.covenant.lion.cru);assert.deepEqual(resolveCurrent(withWard.state,attack,'world').result,withWard.result);assert.equal(Object.keys(withWard.state.covenantPacts??{}).length,0);validate(withWard.state);
});

test('independent attained restoration uses voluntary consent, owned resonance and existing bounded health',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.restoration={name:'Renewing storm',hp:20,stamina:15,surface:true,cru:3,strain:1,seconds:8};let s=fixture([],individual);
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const target=spiritRestorationTarget(s,'lion','form-storm','a','yard','fact-lion','scratch'),blocked=spiritRestorationTarget(s,'lion','form-storm','a','yard','fact-lion','fracture'),extra=spiritRestorationTarget(s,'lion','form-storm','a','yard','fact-lion');
 const forged=structuredClone(target);forged.context.seconds=1;assert.equal(register({targets:{forged}},'forged-restoration').result.status,'rejected');
 const r=register({targets:{renew:target,blocked,extra}},'restore-register');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s.actors.a.knowledge.push('fact-lion');
 const h=s.actors.a.living.health;Object.assign(h,{hp:90,stamina:92,maxStamina:100,injuries:[{id:'scratch',site:'skin',description:'Surface abrasion'},{id:'fracture',site:'legs',description:'Broken leg',blocks:['walk']}]});validate(s);
 const greet=view(s,'a','player').localConversation.find(x=>x.npcId==='lion');assert.ok(greet);
 const talk=(state,id,decision,target='renew')=>resolveCurrent(state,{...request(state,greet.targetId,id,'a'),intent:'interact',inputs:{purpose:'request-service',utterance:'Will you help me recover?',target,fact:'fact-lion',days:1,npcDecision:decision}},'gm');
 assert.equal(talk(s,'unearned-restoration',true).result.status,'rejected');
 for(const k of ['perceive','resonate','proof','evolve']){const o=resolveCurrent(s,request(s,k),'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;}
 assert.equal(view(s,'lion','world').covenant.spiritEvolution.restorations[0].name,'Renewing storm');
 assert.equal(resolveCurrent(s,{...request(s,'renew','no-restoration-consent'),intent:'attempt'},'gm').result.reason,'spirit-restoration-consent');
 assert.equal(prepareCovenant(s,{actorId:'lion',intent:'attempt'},s.targets.blocked).reason,'spirit-restoration-injury');
 const refused=talk(s,'restoration-refused',false);assert.equal(refused.result.social.outcome,'declined');assert.deepEqual(refused.state.actors.a.living.health,s.actors.a.living.health);
 const accepted=talk(s,'restoration-accepted',true);assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.outcome,'accepted');s=accepted.state;
 const dry=structuredClone(s);dry.covenant.lion.cru=0;assert.equal(prepareCovenant(dry,{actorId:'lion',intent:'attempt'},dry.targets.renew).reason,'covenant-resonance');
 const remote=structuredClone(s);remote.actors.a.location='elsewhere';assert.equal(prepareCovenant(remote,{actorId:'lion',intent:'attempt'},remote.targets.renew).reason,'spirit-restoration-patient');
 const dead=structuredClone(s);dead.actors.a.living.health.hp=0;assert.equal(prepareCovenant(dead,{actorId:'lion',intent:'attempt'},dead.targets.renew).reason,'spirit-restoration-patient');
 const q={...request(s,'lion','restore-recipient'),intent:'npc-turn'},fund=s.covenant.lion.cru,clock=s.time,out=resolveCurrent(s,q,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'renew');assert.equal(out.result.commitment.kind,'fulfilled');assert.equal(out.result.covenant.kind,'spirit-restoration');
 assert.deepEqual(out.result.covenant.restoration,{patientId:'a',hpDelta:10,hp:100,staminaDelta:8,stamina:100,treatedInjury:'scratch',incapacitated:false});
 assert.equal(out.state.covenant.lion.cru,fund-3);assert.equal(out.state.time,clock+8);assert.equal(out.state.targets.renew.context.uses,0);assert.deepEqual(out.state.actors.a.living.health.injuries.map(i=>i.id),['fracture']);assert.deepEqual(out.state.actors.lion.living.health,s.actors.lion.living.health);
 assert.equal(prepareCovenant(out.state,{actorId:'lion',intent:'attempt'},out.state.targets.extra).reason,'no-recovery-needed');assert.deepEqual(resolveCurrent(out.state,q,'world').result,out.result);assert.equal(Object.keys(out.state.covenantPacts??{}).length,0);validate(out.state);
});

test('paid professional spirit treatment settles conserved coins only on genuine qualified service',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.restoration={name:'Renewing storm',hp:20,stamina:0,cru:3,strain:1,seconds:8};let s=fixture([],individual);
 // Disposable professional boundary; the existing profession tests cover
 // earned apprenticeship, qualifications and ordinary payroll.
 s.economy={balances:{a:30,lion:2},professions:{medicine:{skills:['diagnosis'],qualifications:['healer'],levels:[{cp:0,title:'Student'}]}}};
 s.actors.a.knowledge.push('fact-lion');s.actors.a.living.health.hp=60;
 const credential={profession:'medicine',qualification:'healer',skill:'diagnosis',challenge:30};
 const target=spiritRestorationTarget(s,'lion','form-storm','a','yard','fact-lion',undefined,credential);assert.ok(target);
 assert.equal(spiritRestorationTarget(s,'lion','form-storm','a','yard','fact-lion',undefined,{...credential,skill:'fake'}),undefined);
 const r=resolveCurrent(s,{requestId:'professional-register',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{targets:{clinic:target}}},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 for(const k of ['perceive','resonate','proof','evolve']){const o=resolveCurrent(s,request(s,k),'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;}
 assert.equal(prepareCovenant(s,{actorId:'lion',intent:'attempt'},s.targets.clinic).reason,'professional-capability');
 s.actors.lion.career={medicine:{cp:4,skills:['diagnosis'],qualifications:['healer'],reputation:0}};validate(s);
 const greet=view(s,'a','player').localConversation.find(x=>x.npcId==='lion');assert.ok(greet);
 const talk=(state,id,decision,fee=9)=>resolveCurrent(state,{...request(state,greet.targetId,id,'a'),intent:'interact',inputs:{purpose:'request-service',utterance:'Can I hire you to treat this wound?',target:'clinic',fact:'fact-lion',days:1,fee,npcDecision:decision}},'gm');
 const poor=talk(s,'unaffordable',true,31);assert.equal(poor.result.social.outcome,'declined');assert.deepEqual(poor.state.economy.balances,s.economy.balances);
 const no=talk(s,'declined-paid',false);assert.equal(no.result.social.outcome,'declined');assert.deepEqual(no.state.economy.balances,s.economy.balances);
 const yes=talk(s,'accepted-paid',true);assert.equal(yes.result.status,'committed',JSON.stringify(yes.result));assert.equal(yes.result.social.commitment.fee,9);assert.deepEqual(yes.state.economy.balances,s.economy.balances);s=yes.state;
 const poorLater=structuredClone(s);poorLater.economy.balances.a=8;const rejected=resolveCurrent(poorLater,{...request(poorLater,'clinic','unfunded-action'),intent:'attempt'},'gm');assert.equal(rejected.result.reason,'service-funds');assert.equal(rejected.state,poorLater);
 const released=resolveCurrent(s,{...request(s,greet.targetId,'release-paid','a'),intent:'interact',inputs:{purpose:'release-promise',utterance:'You are released.',promise:'accepted-paid'}},'player');assert.equal(released.result.social.outcome,'released');assert.deepEqual(released.state.economy.balances,s.economy.balances);assert.equal(resolveCurrent(released.state,{...request(released.state,'clinic','released-action'),intent:'attempt'},'gm').result.reason,'spirit-restoration-consent');
 const q={...request(s,'lion','paid-care'),intent:'npc-turn'},out=resolveCurrent(s,q,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'clinic');assert.equal(out.result.commitment.kind,'fulfilled');assert.deepEqual(out.result.commitment.payment,{from:'a',to:'lion',amount:9});assert.deepEqual(out.state.economy.balances,{a:21,lion:11});assert.equal(out.result.covenant.restoration.hpDelta,20);assert.equal(out.result.covenant.professionalService.profession,'medicine');assert.ok(out.result.covenant.professionalService.mastery.diagnosis.experience.earned>0);assert.deepEqual(out.state.actors.lion.career.medicine.qualifications,['healer']);assert.equal(out.state.actors.lion.career.medicine.cp,4);assert.deepEqual(resolveCurrent(out.state,q,'world').result,out.result);assert.deepEqual(resolveCurrent(out.state,q,'world').state.economy.balances,out.state.economy.balances);validate(out.state);
});

test('an independent spirit seeks disclosed guild employment, earns its own wages and standing, then stops at its savings goal',()=>{
 let s=fixture();
 s.economy={balances:{a:0,lion:0},professions:{archive:{skills:['interpretation'],qualifications:[],levels:[{cp:0,title:'Archivist'}]}}};
 const keeper={...structuredClone(s.actors.lion),living:ordinaryHuman('Keeper'),knowledge:[]};
 const guild={kind:'guild',name:'Crossing Archive',summary:'A voluntary local association.',links:[]};
 const notice={entityId:'guild',text:'Members can interpret the crossing records for wages.',kind:'fact',discovery:'narrative'};
 const work={location:'yard',progress:0,profession:{kind:'work',profession:'archive',minimumCP:0,cost:1,seconds:5,dc:1,cp:1,uses:3,requiresSkills:['interpretation'],requiresQualifications:[],wage:3,fee:0,employer:'guild',reputation:1,development:{skills:['interpretation'],challenge:30}},affiliation:{id:'guild',roles:['member'],standing:2}};
 const join={location:'yard',progress:0,organisation:{id:'guild',kind:'join',seconds:3,cost:0,uses:3}};
 const r=resolveCurrent(s,{requestId:'archive-register',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{actors:{keeper},accounts:['keeper','guild'],entities:{guild},facts:{'fact-archive-notice':notice},organisations:{guild:{entryRole:'member',entryFact:'fact-archive-notice',open:true,roles:{member:{title:'Associate',rank:0,permissions:[]},leader:{title:'Keeper',rank:1,permissions:['appoint','treasury']}},members:{keeper:{role:'leader'}},objectives:{}}},targets:{join,work,leave:{...join,organisation:{...join.organisation,kind:'leave'}}}}},'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s.economy.balances.guild=20;s.actors.lion.career={archive:{cp:0,skills:['interpretation'],qualifications:[],reputation:0}};
 s.actors.lion.knowledge.push('fact-archive-notice');s.actors.lion.agency.livelihood={coinReserve:5,stock:{},opportunities:{join:'fact-archive-notice',work:'fact-archive-notice'}};
 validate(s);
 const turn=(state,id)=>resolveCurrent(state,{...request(state,'lion',id),intent:'npc-turn'},'world');
 for(const change of [n=>{n.organisations.guild.open=false;},n=>{n.actors.lion.knowledge=n.actors.lion.knowledge.filter(k=>k!=='fact-archive-notice');},n=>{delete n.actors.lion.career;},n=>{n.economy.balances.guild=0;},n=>{n.actors.lion.agency.livelihood.coinReserve=0;},n=>{delete n.actors.lion.agency.livelihood.opportunities.join;}]){
  const n=structuredClone(s);change(n);validate(n);assert.ok(!livelihoodGoals(n,'lion').some(g=>g.intent==='join'));assert.equal(turn(n,'blocked').result.status,'rejected');
 }
 assert.equal(prepareAffiliation(s,s.targets.work,'lion').reason,'organisation-access');
 assert.equal(resolveCurrent(s,{...request(s,'work','not-member'),intent:'work'},'world').result.reason,'npc-autonomous');
 const before=structuredClone(s.covenant.lion);
 const q={...request(s,'lion','join-archive'),intent:'npc-turn'},joined=resolveCurrent(s,q,'world');
 assert.equal(joined.result.status,'committed',JSON.stringify(joined.result));assert.equal(joined.result.npcAction.targetId,'join');assert.equal(joined.state.organisations.guild.members.lion.role,'member');assert.equal(joined.state.organisations.guild.members.lion.standing,0);assert.deepEqual(joined.state.economy.balances,s.economy.balances);assert.deepEqual(resolveCurrent(joined.state,q,'world').result,joined.result);s=joined.state;
 for(let i=0;i<2;i++){
  const workRequest={...request(s,'lion','earn-'+i),intent:'npc-turn'},out=resolveCurrent(s,workRequest,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'work');assert.equal(out.result.occupation.coinDelta,3);assert.equal(out.state.organisations.guild.members.lion.standing,(i+1)*2);
  const growth=out.result.occupation.mastery.interpretation;
  assert.equal(growth.before,s.actors.lion.career.archive.mastery?.interpretation??10);
  assert.ok(growth.experience.earned>0&&growth.after>growth.before);
  assert.equal(out.state.actors.lion.career.archive.mastery.interpretation,growth.after);
  assert.equal(out.state.actors.lion.career.archive.cp,0);
  assert.equal(out.state.economy.balances.lion,(i+1)*3);assert.equal(out.state.economy.balances.guild,20-(i+1)*3);assert.deepEqual(resolveCurrent(out.state,workRequest,'world').result,out.result);s=out.state;validate(s);
 }
 assert.deepEqual(s.covenant.lion,before);assert.equal(Object.keys(s.covenantPacts??{}).length,0);assert.equal(turn(s,'satisfied').result.status,'rejected');
 s.actors.lion.agency.goals.push({id:'leave-archive',targetId:'leave',intent:'leave',motive:'growth',priority:90,repeat:false,done:false});
 const left=turn(s,'leave-archive');assert.equal(left.result.status,'committed',JSON.stringify(left.result));assert.equal(left.state.organisations.guild.members.lion,undefined);assert.equal(turn(left.state,'not-rejoin').result.status,'rejected');validate(left.state);
});

test('a free spirit can accept paid closed-guild employment and build its own finite commercial livelihood',()=>{
 let s=fixture();
 s.economy={balances:{a:0,lion:0},professions:{artisan:{skills:['weaving'],qualifications:[],levels:[{cp:0,title:'Weaver'}]}}};
 const keeper={...structuredClone(s.actors.lion),living:ordinaryHuman('Keeper'),knowledge:['fact-lion']};
 const guild={kind:'guild',name:'Weavers Guild',summary:'A closed voluntary guild.',links:[]};
 const market={kind:'market',name:'Crossing market',summary:'A finite supply and demand.',links:[]};
 const fact={entityId:'market',text:'The market buys woven cloth and sells fibre.',kind:'fact',discovery:'narrative'};
 const work={location:'yard',progress:0,profession:{kind:'work',profession:'artisan',minimumCP:0,cost:1,seconds:5,dc:1,cp:1,uses:1,requiresSkills:['weaving'],requiresQualifications:[],wage:5,fee:0,employer:'guild',reputation:1,development:{skills:['weaving'],challenge:30}},affiliation:{id:'guild',roles:['member'],standing:2}};
 const control=(kind,variable=false)=>({location:'yard',progress:0,organisation:{id:'guild',kind,seconds:3,cost:0,uses:3,...(variable?{variable:true}:{})}});
 const good=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:3,dc:0,uses:2,...extra}});
 const inputs={actors:{keeper},accounts:['keeper','guild','market'],entities:{guild,market},facts:{'fact-market-trade':fact},accountEndowments:{market:{coins:20,fact:'fact-market-trade'}},items:{fiber:{name:'Fibre',kind:'material'},cloth:{name:'Cloth',kind:'goods'}},recipes:{cloth:{inputs:{fiber:1},outputs:{cloth:1},failure:{},tools:{}}},stocks:{guild:{},lion:{},market:{fiber:3}},organisations:{guild:{entryRole:'member',open:false,roles:{member:{title:'Associate',rank:0,permissions:[]},leader:{title:'Keeper',rank:1,permissions:['appoint','treasury']}},members:{keeper:{role:'leader'}},objectives:{}}},targets:{invite:control('invite-member',true),join:control('join'),work,buyFiber:good('buy',{vendor:'market',item:'fiber',quantity:1,price:2,uses:3}),makeCloth:good('craft',{recipe:'cloth',dc:1,uses:3}),sellCloth:good('sell',{vendor:'market',item:'cloth',quantity:1,price:5})}};
 const reg=resolveCurrent(s,{requestId:'commercial-register',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.economy.balances.guild=12;s.actors.lion.career={artisan:{cp:0,skills:['weaving'],qualifications:[],reputation:0}};
 s.actors.lion.knowledge.push('fact-market-trade');s.actors.lion.agency.livelihood={coinReserve:2,stock:{cloth:1},opportunities:{buyFiber:'fact-market-trade',makeCloth:'fact-market-trade',sellCloth:'fact-market-trade'},sales:['sellCloth']};
 s.actors.lion.agency.personality.sociability=90;
 s.organisations.guild.livelihood={coinReserve:4,stock:{},opportunities:{},staffing:[{control:'invite',subject:'lion',fact:'fact-lion',role:'member',bonus:1,work:'work'}]};
 validate(s);
 const turn=(state,actor,id)=>resolveCurrent(state,{...request(state,actor,id,actor),intent:'npc-turn'},'world');
 const blocked=structuredClone(s);blocked.economy.balances.guild=8;assert.ok(!recruitmentGoals(blocked,'keeper').length);
 const unskilled=structuredClone(s);delete unskilled.actors.lion.career;assert.ok(!recruitmentGoals(unskilled,'keeper').length);
 const nativeBefore=structuredClone(s.covenant.lion);
 const invite=turn(s,'keeper','invite-spirit');assert.equal(invite.result.status,'committed',JSON.stringify(invite.result));assert.equal(invite.result.npcAction.targetId,'invite');const key=invite.result.institution.offer;s=invite.state;assert.equal(s.organisations.guild.members.lion,undefined);assert.equal(s.economy.balances.guild,12);
 const unwilling=structuredClone(s);Object.assign(unwilling.actors.lion.agency.personality,{ambition:0,sociability:0,caution:100});
 const no=turn(unwilling,'lion','refuse');assert.equal(no.result.institution.status,'declined');assert.equal(no.state.economy.balances.lion,0);assert.equal(no.state.organisations.guild.members.lion,undefined);
 const broke=structuredClone(s);broke.economy.balances.guild=5;assert.equal(turn(broke,'lion','unfunded').result.institution.status,'declined');
 const exhausted=structuredClone(s);exhausted.targets.work.profession.uses=0;assert.equal(turn(exhausted,'lion','exhausted').result.institution.status,'declined');
 const accept=turn(s,'lion','accept');assert.equal(accept.result.institution.status,'accepted',JSON.stringify(accept.result));s=accept.state;assert.equal(s.organisations.guild.recruitment[key].status,'accepted');assert.equal(s.economy.balances.lion,1);
 const wage=turn(s,'lion','earn');assert.equal(wage.result.npcAction.targetId,'work');s=wage.state;assert.equal(s.economy.balances.lion,6);assert.equal(s.economy.balances.guild,6);assert.equal(s.organisations.guild.members.lion.standing,2);
 assert.equal(s.actors.lion.career.artisan.cp,0);
 const weaving=wage.result.occupation.mastery.weaving;
 assert.ok(weaving.experience.earned>0&&weaving.after>weaving.before);
 assert.equal(s.actors.lion.career.artisan.mastery.weaving,weaving.after);
 // With two copper protected, the initial wage buys exactly two lots.
 // One cloth is retained; after the first sale, its proceeds fund another.
 const seen=[];
 for(let i=0;i<12&&s.targets.sellCloth.goods.uses;i++){
  const q={...request(s,'lion','commerce-'+i),intent:'npc-turn'},out=resolveCurrent(s,q,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));seen.push(out.result.npcAction.targetId);assert.deepEqual(resolveCurrent(out.state,q,'world').result,out.result);s=out.state;assert.ok(s.economy.balances.lion>=2);assert.equal(s.economy.balances.lion+s.economy.balances.guild+s.economy.balances.market,32);validate(s);
 }
 assert.equal(s.targets.sellCloth.goods.uses,0,JSON.stringify(seen));assert.equal(s.goods.stocks.lion.cloth,1);assert.equal(s.goods.stocks.market.cloth,2);assert.equal(s.goods.stocks.market.fiber,undefined);assert.equal(s.economy.balances.lion,10);assert.equal(s.economy.balances.market,16);assert.deepEqual(s.covenant.lion,nativeBefore);assert.equal(Object.keys(s.covenantPacts??{}).length,0);assert.equal(turn(s,'lion','finished').result.status,'rejected');validate(s);
});

test('independent qualified spirit fulfils an enrolled civil commission through actual route clearance',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.work={name:'Gale clearance',cru:2,strain:1,seconds:8};let s=fixture([],individual);
 s.economy={currencyUnit:'copper',balances:{a:0,lion:0},professions:{engineering:{skills:['clearance'],qualifications:['roadkeeper'],levels:[{cp:0,title:'Engineer'}]}}};
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const founder=name=>({...structuredClone(s.actors.lion),living:ordinaryHuman(name),knowledge:['fact-commission','fact-guild'],agency:{...structuredClone(s.actors.lion.agency),politicalStrategy:true}});
 const entity=(kind,name)=>({kind,name,summary:'Local '+name,links:[]});
 const institution=(a,objective)=>({entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Master',rank:2,permissions:['appoint','treasury']}},members:{[a]:{role:'leader'}},objectives:objective?{clearance:{description:'Clear the road',required:1,progress:0}}:{}});
 const notice=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const reg=register({actors:{issuer:founder('Issuer'),keeper:founder('Keeper')},entities:{yard:entity('site','Yard'),archive:entity('site','Archive'),guild:entity('guild','Roadkeepers'),council:entity('guild','Crossing Council')},accounts:['issuer','keeper','guild','council'],stocks:{guild:{}},facts:{'fact-road':notice('archive','A fallen branch blocks the road.'),'fact-commission':notice('council','Commissioned clearance of the road.'),'fact-guild':notice('guild','Roadkeeper membership.')},organisations:{guild:{...institution('keeper',true),entryFact:'fact-guild'},council:institution('issuer',false)},targets:{join:{location:'yard',progress:0,organisation:{id:'guild',kind:'join',seconds:3,cost:0,uses:1}}}},'commission-foundation');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.economy.balances.council=30;s.organisations.guild.livelihood={coinReserve:0,stock:{},opportunities:{}};
 s.actors.lion.knowledge.push('fact-road','fact-commission','fact-guild');s.actors.a.knowledge.push('fact-road');
 const credential={profession:'engineering',qualification:'roadkeeper',skill:'clearance',challenge:30},affiliation={id:'guild',roles:['member'],objective:'clearance',progress:1,standing:3};
 const work=spiritWorkTarget(s,'lion','form-storm','yard','road','fact-road',credential,affiliation);
 assert.ok(work);assert.equal(spiritWorkTarget(s,'lion','form-storm','yard','road','fact-road',undefined,affiliation),undefined);
 const road={location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-road',requiresCompletion:'clear-road'}};
 const open={location:'yard',progress:0,political:{org:'council',kind:'open-institutional-contract',contract:'road-commission',type:'commission',title:'Clear the blocked road',reward:12,opensAt:s.time,closesAt:s.time+1000,knowledge:'fact-commission',entries:{guild:{objective:'clearance'}},cost:0,seconds:3,uses:1}};
 const targets=register({targets:{road,'clear-road':work,open}},'commission-targets');assert.equal(targets.result.status,'committed',JSON.stringify(targets.result));s=targets.state;
 const turn=(state,a,id)=>resolveCurrent(state,{...request(state,a,id,a),intent:'npc-turn'},'world');
 const goal=(state,a,intent,targetId)=>{state.actors[a].agency.goals=[{id:'chosen',targetId,intent,motive:'duty',priority:100,repeat:false,done:false}];};
 const step=(a,intent,target,id)=>{goal(s,a,intent,target);const r=turn(s,a,id);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,target);s=r.state;validate(s);return r.result;};
 for(const k of ['perceive','resonate','proof','evolve']){const r=resolveCurrent(s,request(s,k),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 assert.equal(prepareCovenant(s,{actorId:'lion',intent:'attempt'},s.targets['clear-road']).reason,'professional-capability');
 s.actors.lion.career={engineering:{cp:4,skills:['clearance'],qualifications:['roadkeeper'],reputation:0}};
 const blockedService=(state,id,reason)=>{
  const t=state.targets['clear-road'];
  assert.equal(contractContributionAllowed(state,t.affiliation,t.context.seconds,'lion','clear-road'),!!reason);
  assert.equal(prepareCovenant(state,{actorId:'lion',intent:'attempt'},t).reason,reason);
  const n=assertSpiritPractice(state,id,'clear-road');
  assert.equal(n.organisations.guild.objectives.clearance.progress,0);
  assert.deepEqual(n.organisations.guild.members.lion,state.organisations.guild.members.lion);
 };
 goal(s,'lion','attempt','clear-road');assert.equal(prepareAffiliation(s,s.targets['clear-road'],'lion').reason,'organisation-access');blockedService(s,'nonmember');
 step('lion','join','join','join-commission-guild');
 goal(s,'lion','attempt','clear-road');blockedService(s,'before-contract');
 s.actors.lion.agency.goals=[];
 step('issuer','open-institutional-contract','open','publish-commission');assert.equal(s.economy.balances.council,18);assert.equal(s.politics.contracts['road-commission'].escrow,12);
 goal(s,'lion','attempt','clear-road');blockedService(s,'not-enrolled');s.actors.lion.agency.goals=[];
 const control=kind=>Object.keys(s.targets).find(k=>s.targets[k].political?.contract==='road-commission'&&s.targets[k].political.kind===kind);
 step('keeper','enter-institutional-contract',control('enter-institutional-contract'),'enroll-commission');
 const blocked=structuredClone(s);blocked.actors.lion.knowledge=blocked.actors.lion.knowledge.filter(k=>k!=='fact-commission');blockedService(blocked,'unknown-commission');
 const unqualified=structuredClone(s);delete unqualified.actors.lion.career;blockedService(unqualified,'unqualified','professional-capability');
 const dry=structuredClone(s);dry.covenant.lion.cru=0;blockedService(dry,'unfunded-resonance','covenant-resonance');
 const late=structuredClone(s);late.time=late.politics.contracts['road-commission'].closesAt-4;blockedService(late,'late-service');
 const q={...request(s,'lion','commission-clearance'),intent:'npc-turn'},before=s.covenant.lion.cru,out=resolveCurrent(s,q,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'clear-road');assert.equal(out.result.success,true);assert.equal(out.result.covenant.cruDelta,-2);assert.equal(out.result.covenant.professionalService.profession,'engineering');assert.ok(out.result.covenant.professionalService.mastery.clearance.experience.earned>0);assert.equal(out.result.affiliation.complete,true);assert.equal(out.result.institutionalContract.kind,'finish');assert.deepEqual(resolveCurrent(out.state,q,'world').result,out.result);s=out.state;assert.equal(s.covenant.lion.cru,before-2);assert.equal(s.organisations.guild.members.lion.standing,3);assert.equal(s.actors.lion.career.engineering.cp,4);assert.equal(s.economy.balances.guild,0);assert.equal(s.actors.a.location,'yard');assert.equal(s.actors.lion.location,'yard');validate(s);
 const claim=control('claim-institutional-contract');step('keeper','claim-institutional-contract',claim,'claim-commission');assert.equal(s.economy.balances.guild,12);assert.equal(s.economy.balances.lion,0);assert.equal(s.economy.balances.council,18);assert.equal(s.politics.contracts['road-commission'].escrow,0);
 const move=resolveCurrent(s,{...request(s,'road','use-cleared-route','a'),intent:'move'},'player');assert.equal(move.result.status,'committed',JSON.stringify(move.result));assert.equal(move.state.actors.a.location,'archive');assert.equal(move.state.actors.lion.location,'yard');assert.equal(Object.keys(move.state.covenantPacts??{}).length,0);validate(move.state);
});

// Production uses a real form and the shared material treatment and trade
// owners; a mortal's later assembly retains the spirit's actual provenance.
test('earned spirit refinement supplies independently manufactured material through ordinary commerce and assembly',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.refinement={name:'Resonant tempering',property:'hardness',ceiling:180,cru:3,strain:1,seconds:8};let s=fixture([],individual);
 s.economy={balances:{a:20,lion:0},professions:{smith:{skills:['refining','forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const material=(name,form,hardness)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Local seam',form,unit:'gram',properties:{hardness},traits:[]}});
 const good=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:8,dc:0,uses:1,...extra}});
 const treatment={system:'covenant',subject:law,application:'spirit-refine',property:'hardness',target:160};
 const recipe={inputs:{raw:100},outputs:{ingot:100},tools:{},failure:{},creation:{profession:'smith',skills:['refining'],challenge:30,native:[{system:'covenant',subject:law,minimum:1,application:'spirit-refine'}],process:{purity:100,recovery:100,treatment}}};
 const reg=register({entities:{market:{kind:'market',name:'Local seam market',summary:'Finite stock and trade.',links:[]}},accounts:['market'],facts:{'fact-metal':{entityId:'market',kind:'fact',discovery:'narrative',text:'Local ore and refined material trade.'}},accountEndowments:{market:{coins:20,fact:'fact-metal'}},items:{raw:material('Raw ore','ore',100),ingot:material('Tempered ingot','ingot',1),fitting:{name:'Tempered fitting',kind:'component'}},stocks:{market:{raw:100},a:{},lion:{}},recipes:{temper:recipe},targets:{gather:good('gather',{vendor:'market',item:'raw',quantity:100,price:0}),temper:good('craft',{recipe:'temper',dc:1})}},'refinement-register');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.lion.knowledge.push('fact-metal');s.actors.a.knowledge.push('fact-metal');
 s.actors.lion.career={smith:{cp:0,skills:['refining'],qualifications:[],reputation:0,mastery:{refining:70}}};s.actors.a.career={smith:{cp:0,skills:['refining','forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
 const turn=(state,id)=>resolveCurrent(state,{...request(state,'lion',id),intent:'npc-turn'},'world');
 const choose=(state,intent,targetId)=>{state.actors.lion.agency.goals=[{id:'chosen',targetId,intent,motive:'duty',priority:100,repeat:false,done:false}];};
 choose(s,'gather','gather');const gathered=turn(s,'gather-ore');assert.equal(gathered.result.status,'committed',JSON.stringify(gathered.result));s=gathered.state;assert.equal(s.goods.stocks.lion.raw,100);
 choose(s,'craft','temper');assert.equal(turn(s,'unearned').result.status,'rejected');s.actors.lion.agency.goals=[];
 for(const k of ['perceive','resonate','proof','evolve']){const r=resolveCurrent(s,request(s,k),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 assert.equal(view(s,'lion','world').covenant.spiritEvolution.refinements[0].ceiling,180);assert.ok(statusWindows(view(s,'lion','world')).windows.find(w=>w.kind==='spirit-evolution').rows.some(r=>r.label==='Resonant tempering'&&r.value.includes('180')));
 // Check refusal of the actual craft independently of the NPC's freedom
 // to spend the turn recovering or studying when that goal is blocked.
 const blockedCraft=(state,id,reason)=>{
  const attempt=resolveCurrent(state,{...request(state,'temper',id),intent:'craft'},'gm');
  assert.equal(attempt.result.status,'rejected');assert.equal(attempt.result.reason,reason);assert.equal(attempt.state,state);
  const alternative=assertSpiritPractice(state,id+'-turn','temper');
  assert.deepEqual(alternative.goods,state.goods);
  assert.equal(alternative.actors.lion.agency.goals[0].done,false);
 };
 choose(s,'craft','temper');const dry=structuredClone(s);dry.covenant.lion.cru=0;blockedCraft(dry,'dry','covenant-resonance');
 const excessive=structuredClone(s);excessive.goods.recipes.temper.creation.process.treatment.target=181;validate(excessive);blockedCraft(excessive,'ceiling','creation-native-capability');
 const quick=structuredClone(s);quick.targets.temper.goods.seconds=4;blockedCraft(quick,'too-fast','creation-native-capability');
 const noSkill=structuredClone(s);delete noSkill.actors.lion.career;blockedCraft(noSkill,'unqualified','professional-capability');
 {
  const trial=structuredClone(s),skill='storm-hardening',source='fact-storm-hardening',d=trial.goods.recipes.temper.creation;
  const smith=trial.economy.professions.smith,c=trial.actors.lion.career.smith,native={system:'covenant',subject:law,application:'spirit-refine'};
  trial.world.facts[source]={kind:'fact',discovery:'resolved',entityId:'market',revision:trial.revision,text:'Time the final quench to the storm.'};
  trial.actors.lion.knowledge.push(source);
  smith.skills.push(skill);smith.techniques={[skill]:{name:'Storm hardening',source,foundations:{refining:30}}};
  c.skills.push(skill);c.mastery[skill]=50;d.skills.push(skill);
  d.methods=[{skill,property:'hardness',minimum:30,native}];
  validate(trial);
  const spent=structuredClone(trial);spent.covenant.lion.cru=0;
  blockedCraft(spent,'dry-method','covenant-resonance');
  const req={...request(trial,'lion','storm-tempering'),intent:'npc-turn'},made=resolveCurrent(trial,req,'world');
  assert.equal(made.result.success,true,JSON.stringify(made.result));
  const work=made.result.inventory.creation,[method]=work.methods;
  assert.equal(made.result.covenant.cruDelta,-3);assert.equal(made.state.covenant.lion.cru,trial.covenant.lion.cru-3);
  assert.deepEqual(method.native,native);assert.equal(work.methodReceipt,req.requestId);
  assert.deepEqual(work.nativeWork,{receipt:req.requestId,application:'spirit-refine',law,form:'storm',cru:3});
  assert.equal(method.after,method.before+Math.floor((160-method.before)/2));
  assert.equal(method.after,made.state.goods.items[work.item].material.properties.hardness);
  assert.equal(made.state.goods.stocks.lion.raw,undefined);
  assert.deepEqual(resolveCurrent(made.state,req,'world').result,made.result);validate(made.state);
 }
 const q={...request(s,'lion','refine-material'),intent:'npc-turn'},before=s.covenant.lion.cru,out=resolveCurrent(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.covenant.kind,'spirit-refine');assert.equal(out.result.covenant.cruDelta,-3);s=out.state;const creation=out.result.inventory.creation,lot=creation.item,stock=s.goods.stocks.lion[lot];assert.equal(s.covenant.lion.cru,before-3);assert.equal(s.goods.stocks.lion.raw,undefined);assert.ok(stock>=20&&stock<=100);assert.ok(s.goods.items[lot].material.properties.hardness>100&&s.goods.items[lot].material.properties.hardness<=160);assert.deepEqual(creation.nativeWork,{receipt:q.requestId,application:'spirit-refine',law,form:'storm',cru:3});assert.deepEqual(resolveCurrent(s,q,'world').result,out.result);validate(s);
 const forged=structuredClone(s);forged.goods.items[lot].creationRecord.nativeWork.form='tempest';assert.throws(()=>validate(forged),/crafted item provenance/);
 const commercial=register({recipes:{assemble:{inputs:{[lot]:20},outputs:{fitting:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:[lot]},contributors:{[lot]:{design:'temper',minimumQuality:1}}}}},targets:{sellLot:good('sell',{vendor:'market',item:lot,quantity:20,price:5}),buyLot:good('buy',{vendor:'market',item:lot,quantity:20,price:6}),assemble:good('craft',{recipe:'assemble',dc:1})}},'material-commerce');assert.equal(commercial.result.status,'committed',JSON.stringify(commercial.result));s=commercial.state;
 choose(s,'sell','sellLot');const sale=turn(s,'sell-tempered');assert.equal(sale.result.status,'committed',JSON.stringify(sale.result));s=sale.state;assert.equal(s.economy.balances.lion,5);assert.equal(s.goods.stocks.lion[lot],stock-20||undefined);
 const buy=resolveCurrent(s,{...request(s,'buyLot','buy-tempered','a'),intent:'buy'},'player');assert.equal(buy.result.status,'committed',JSON.stringify(buy.result));s=buy.state;assert.equal(s.economy.balances.a,14);assert.equal(s.economy.balances.market,21);
 const assembled=resolveCurrent(s,{...request(s,'assemble','assemble-tempered','a'),intent:'craft'},'player');assert.equal(assembled.result.status,'committed',JSON.stringify(assembled.result));assert.equal(assembled.result.success,true,JSON.stringify(assembled.result));assert.deepEqual(assembled.result.inventory.creation.contributors,{[lot]:{item:lot,maker:'lion'}});assert.equal(assembled.state.goods.stocks.a[lot],undefined);assert.equal(assembled.state.covenant.lion.cru,before-3);assert.equal(Object.keys(assembled.state.covenantPacts??{}).length,0);validate(assembled.state);
});

test('free spirits seek voluntary lineage instruction and professional tuition without borrowing proof or resources',()=>{
 let s=fixture();
 s.economy={balances:{a:0,lion:10},professions:{smith:{skills:['tempering'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 const teacher={...structuredClone(s.actors.lion),living:ordinaryHuman('Elder'),knowledge:['fact-elder','fact-lion','fact-tuition']};
 teacher.agency.personality.compassion=80;teacher.agency.personality.caution=20;teacher.agency.relationships.lion={trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const proof=target('prove-spirit-form','storm','stability'),evolve=target('evolve-spirit','storm');proof.covenant.actor='elder';evolve.covenant.actor='elder';
 const tuition={location:'yard',progress:0,profession:{kind:'apprentice',profession:'smith',minimumCP:0,cost:1,seconds:5,dc:1,cp:2,uses:1,requiresSkills:[],requiresQualifications:[],skill:'tempering',wage:0,fee:3,employer:'elder',reputation:0,mentor:{actor:'elder',fact:'fact-tuition',mastery:{tempering:50}},development:{skills:['tempering'],challenge:30}}};
 const reg=resolveCurrent(s,{requestId:'teacher-register',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs:{actors:{elder:teacher},accounts:['elder'],entities:{'elder-person':{kind:'spirit',name:'Elder',summary:'An independent spirit tutor',links:[{kind:'actor',id:'elder'}]}},facts:{'fact-elder':{entityId:'elder-person',text:'The elder belongs to the storm lion lineage.',kind:'fact',discovery:'narrative'},'fact-tuition':{entityId:'elder-person',text:'The elder offers tempering lessons.',kind:'fact',discovery:'narrative'}},covenantEnroll:{elder:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'B'}}},spirits:{elder:{fact:'fact-elder',axis:1,nature:'storm',lineage:structuredClone(lineage)}},targets:{elderPerceive:{location:'yard',progress:0,covenant:{law,kind:'perceive-spirit',subject:'elder',seconds:4,dc:1}},elderProof:proof,elderEvolve:evolve,greetElder:{location:'yard',progress:0,social:{kind:'greet',npc:'elder',seconds:5}},tuition}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 // Disposable test boundary: existing historical professional competence.
 s.actors.elder.career={smith:{cp:10,skills:['tempering'],qualifications:[],reputation:0,mastery:{tempering:70}}};
 s.actors.lion.knowledge.push('fact-elder','fact-tuition');
 const train=(a,k,id)=>{const r=resolveCurrent(s,request(s,k,id,a),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;};
 train('lion','perceive','student-perceive');train('lion','resonate','student-resonate');
 assert.equal(nativeLesson(s,'lion','elder',s.targets.proof),null);
 for(const [k,id] of [['elderPerceive','elder-perceive'],['resonate','elder-resonate'],['elderProof','elder-proof'],['elderEvolve','elder-evolve']])train('elder',k,id);
 assert.equal(nativeLesson(s,'lion','elder',s.targets.proof).spiritProof,true);
 const turn=(state,id)=>resolveCurrent(state,{...request(state,'lion',id),intent:'npc-turn'},'world');
 s.actors.lion.agency.goals=[{id:'learn-form',targetId:'proof',intent:'cultivate-covenant',motive:'growth',priority:60,repeat:false,done:false}];
 const unknown=structuredClone(s);unknown.actors.lion.knowledge=unknown.actors.lion.knowledge.filter(k=>k!=='fact-elder');assert.ok(!mentorshipGoals(unknown,'lion').length);
 const unrelated=structuredClone(s);unrelated.spirits.elder.lineage.name='Other lineage';assert.equal(nativeLesson(unrelated,'lion','elder',unrelated.targets.proof),null);
 const unwilling=structuredClone(s);unwilling.actors.elder.agency.relationships.lion.trust=-50;const refused=turn(unwilling,'refuse-lineage');assert.equal(refused.result.social.outcome,'declined',JSON.stringify(refused.result));assert.equal(refused.state.covenant.lion.spiritTrials,undefined);assert.ok(!mentorshipGoals(refused.state,'lion').some(g=>g.intent==='interact'));
 const nativeBefore=structuredClone(s.covenant.elder),accepted=turn(s,'request-lineage');assert.equal(accepted.result.social.outcome,'accepted',JSON.stringify(accepted.result));s=accepted.state;assert.equal(s.covenant.lion.spiritTrials,undefined);assert.equal(s.covenant.lion.spiritForm,undefined);
 const agreement=accepted.result.social.mentorship.id;assert.equal(mentorships(s,'lion')[0].status,'active');
 const blockedLesson=(state,id,reason)=>{
  const direct=resolveCurrent(state,request(state,'proof',id),'gm');
  assert.equal(direct.result.status,'rejected');assert.equal(direct.result.reason,reason);assert.equal(direct.state,state);
  const alternative=assertSpiritPractice(state,id+'-turn','proof');
  assert.equal(alternative.covenant.lion.spiritTrials,undefined);
  assert.equal(mentorships(alternative,'lion')[0].status,'active');
  assert.deepEqual(alternative.covenant.elder,state.covenant.elder);
 };
 const dry=structuredClone(s);dry.covenant.lion.cru=0;blockedLesson(dry,'dry-student','covenant-resonance');
 const absent=structuredClone(s);absent.actors.elder.location='elsewhere';blockedLesson(absent,'absent-teacher','mentorship-unavailable');
 const q={...request(s,'lion','guided-proof'),intent:'npc-turn'},before=s.covenant.lion.cru,lesson=resolveCurrent(s,q,'world');assert.equal(lesson.result.status,'committed',JSON.stringify(lesson.result));assert.equal(lesson.result.success,true);assert.equal(lesson.result.trainingMentorship.id,agreement);assert.equal(lesson.result.trainingMentorship.proof,'stability');assert.equal(lesson.result.trainingMentorship.factor,3);s=lesson.state;assert.equal(s.covenant.lion.cru,before-2);assert.equal(s.covenant.lion.spiritTrials.storm.stability,q.requestId);assert.equal(s.covenant.lion.spiritForm,undefined);assert.equal(mentorships(s,'lion')[0].status,'completed');assert.deepEqual(s.covenant.elder,nativeBefore);assert.deepEqual(resolveCurrent(s,q,'world').result,lesson.result);validate(s);
 train('lion','evolve','student-evolves');assert.equal(s.covenant.lion.spiritForm.form,'storm');
 s.actors.lion.agency.goals=[{id:'learn-trade',targetId:'tuition',intent:'apprentice',motive:'growth',priority:60,repeat:false,done:false}];s.actors.lion.agency.livelihood={coinReserve:8,stock:{},opportunities:{}};assert.ok(!mentorshipGoals(s,'lion').some(g=>g.intent==='interact'));
 s.actors.lion.agency.livelihood.coinReserve=5;const agreed=turn(s,'request-trade');assert.equal(agreed.result.social.outcome,'accepted',JSON.stringify(agreed.result));s=agreed.state;assert.equal(s.economy.balances.lion,10);assert.equal(s.economy.balances.elder,0);
 const paid=turn(s,'paid-tuition');assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.result.success,true);assert.equal(paid.result.occupation.mentorship,agreed.result.social.mentorship.id);assert.equal(paid.state.economy.balances.lion,7);assert.equal(paid.state.economy.balances.elder,3);assert.ok(paid.state.actors.lion.career.smith.skills.includes('tempering'));
 assert.equal(paid.state.actors.lion.career.smith.cp,0);
 const tempering=paid.result.occupation.mastery.tempering;
 assert.ok(tempering.experience.earned>0&&tempering.after>tempering.before);
 assert.equal(paid.state.actors.lion.career.smith.mastery.tempering,tempering.after);
 assert.equal(Object.keys(paid.state.covenantPacts??{}).length,0);validate(paid.state);
});

test('independent spirit founders lead ordinary guilds and transfer responsibility through voluntary succession',()=>{
 let s=fixture();
 s.economy={balances:{a:0,lion:30},professions:{scribe:{skills:[],qualifications:[],levels:[{cp:0,title:'Scribe'}]}}};
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const person=name=>({...structuredClone(s.actors.lion),living:ordinaryHuman(name),knowledge:['fact-charter']});
 const registrar=person('Registrar'),partner=person('Mortal partner');partner.agency.politicalStrategy=true;partner.agency.personality.sociability=80;partner.agency.personality.caution=10;
 const roles={member:{title:'Member',rank:0,permissions:[]},leader:{title:'Guildmaster',rank:2,permissions:['appoint','treasury','command']}};
 const charter={location:'yard',progress:0,organisation:{id:'registrar',kind:'found',seconds:3,cost:0,uses:2,founding:{kind:'guild',knowledge:'fact-charter',minimumCapital:5,fee:2,roles,entryRole:'member',leaderRole:'leader'}}};
 const reg=register({actors:{clerk:registrar,partner},entities:{registrar:{kind:'guild',name:'Charter office',summary:'Local guild charter authority.',links:[]},'partner-person':{kind:'person',name:'Mortal partner',summary:'Local artisan.',links:[{kind:'actor',id:'partner'}]}},accounts:['registrar','clerk','partner'],facts:{'fact-charter':{entityId:'registrar',kind:'fact',text:'Local independent guild charters are available.',discovery:'narrative'},'fact-partner':{entityId:'partner-person',kind:'fact',text:'The local artisan may be invited to a guild.',discovery:'narrative'}},organisations:{registrar:{entryRole:'member',open:false,roles,members:{clerk:{role:'leader'}},objectives:{}}},targets:{charter}},'register-spirit-charter');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.lion.knowledge.push('fact-charter','fact-partner');s.actors.lion.agency.politicalStrategy=true;
 const choose=(state,a,intent,targetId,inputs)=>{state.actors[a].agency.goals=[{id:'chosen',targetId,intent,motive:'duty',priority:100,repeat:false,done:false,...(inputs?{inputs}:{})}];};
 const turn=(state,a,id)=>resolveCurrent(state,{...request(state,a,id,a),intent:'npc-turn'},'world');
 const step=(a,intent,targetId,id,inputs)=>{choose(s,a,intent,targetId,inputs);const r=turn(s,a,id);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,targetId);assert.equal(r.result.success,true);s=r.state;validate(s);return r.result;};
 const design={founding:{name:'Crossing Recordkeepers',capital:12,open:false}};
 choose(s,'lion','found','charter',design);const unknown=structuredClone(s);unknown.actors.lion.knowledge=unknown.actors.lion.knowledge.filter(k=>k!=='fact-charter');assert.equal(turn(unknown,'lion','unknown-charter').result.status,'rejected');
 const poor=structuredClone(s);poor.economy.balances.lion=13;assert.equal(turn(poor,'lion','unfunded-charter').result.status,'rejected');
 const native=structuredClone(s.covenant.lion),q={...request(s,'lion','found-guild'),intent:'npc-turn'},founded=resolveCurrent(s,q,'world');assert.equal(founded.result.status,'committed',JSON.stringify(founded.result));const org=founded.result.institution.id;s=founded.state;assert.equal(s.organisations[org].members.lion.role,'leader');assert.equal(s.economy.balances.lion,16);assert.equal(s.economy.balances.registrar,2);assert.equal(s.economy.balances[org],12);assert.deepEqual(resolveCurrent(s,q,'world').result,founded.result);
 const fact=s.organisations[org].entryFact;
 const invited=step('lion','invite-member',org+'-invite-member','invite-partner',{subject:'partner',role:'member',bonus:1});assert.equal(s.organisations[org].members.partner,undefined);
 const response=turn(s,'partner','accept-invitation');assert.equal(response.result.institution.status,'accepted',JSON.stringify(response.result));s=response.state;assert.equal(s.organisations[org].members.partner.role,'member');assert.ok(s.actors.partner.knowledge.includes(fact));assert.equal(s.economy.balances.partner,1);
 const political=(kind,extra={})=>({location:'yard',progress:0,political:{org,kind,seconds:3,cost:0,uses:3,...extra}});
 const reg2=register({targets:{objective:political('set-objective',{objective:'records',description:'Catalogue local public records',required:2}),nominate:political('nominate-successor',{incoming:'partner',fallback:'member'}),accept:political('accept-succession'),reject:political('reject-succession'),returnLeadership:political('nominate-successor',{incoming:'lion',fallback:'member'})}},'guild-political-controls');assert.equal(reg2.result.status,'committed',JSON.stringify(reg2.result));s=reg2.state;
 step('lion','set-objective','objective','publish-objective');
 const duty={location:'yard',progress:0,profession:{kind:'work',profession:'scribe',minimumCP:0,cost:0,seconds:5,dc:1,cp:1,uses:2,requiresSkills:[],requiresQualifications:[],wage:2,fee:0,employer:org,reputation:1},affiliation:{id:org,roles:['leader'],objective:'records',progress:1,standing:2}};
 const reg3=register({targets:{duty}},'register-real-duty');assert.equal(reg3.result.status,'committed',JSON.stringify(reg3.result));s=reg3.state;
 assert.ok(institutionalDutyGoals(s,'lion').some(g=>g.targetId==='duty'));assert.equal(institutionalDutyGoals(s,'partner').length,0);
 const first=turn(s,'lion','first-duty');assert.equal(first.result.npcAction.targetId,'duty',JSON.stringify(first.result));s=first.state;assert.equal(s.organisations[org].objectives.records.progress,1);assert.equal(s.economy.balances.lion,18);assert.equal(s.economy.balances[org],9);
 step('lion','nominate-successor','nominate','nominate-partner');assert.equal(s.organisations[org].members.lion.role,'leader');
 const secret=structuredClone(s);secret.actors.partner.knowledge=secret.actors.partner.knowledge.filter(k=>k!==fact);assert.equal(houseSuccessionGoals(secret,'partner').length,0);
 const absent=structuredClone(s);absent.actors.partner.location='elsewhere';assert.equal(houseSuccessionGoals(absent,'partner').length,0);
 const reluctant=structuredClone(s);Object.assign(reluctant.actors.partner.agency.personality,{ambition:0,caution:100});const refusal=turn(reluctant,'partner','decline-leadership');assert.equal(refusal.result.political.kind,'reject-succession',JSON.stringify(refusal.result));assert.equal(refusal.state.organisations[org].members.lion.role,'leader');assert.equal(refusal.state.organisations[org].members.partner.role,'member');
 const accepted=turn(s,'partner','accept-leadership');assert.equal(accepted.result.political.kind,'accept-succession',JSON.stringify(accepted.result));s=accepted.state;assert.equal(s.organisations[org].members.lion.role,'member');assert.equal(s.organisations[org].members.partner.role,'leader');assert.equal(institutionalDutyGoals(s,'lion').length,0);
 const second=turn(s,'partner','finish-duty');assert.equal(second.result.npcAction.targetId,'duty',JSON.stringify(second.result));s=second.state;assert.equal(s.organisations[org].objectives.records.progress,2);assert.equal(s.economy.balances.partner,3);assert.equal(s.economy.balances[org],7);assert.equal(institutionalDutyGoals(s,'partner').length,0);
 step('partner','nominate-successor','returnLeadership','nominate-spirit');s.actors.lion.agency.personality.caution=10;
 const back=turn(s,'lion','accept-spirit-leadership');assert.equal(back.result.political.kind,'accept-succession',JSON.stringify(back.result));s=back.state;assert.equal(s.organisations[org].members.lion.role,'leader');assert.equal(s.organisations[org].members.partner.role,'member');assert.equal(s.economy.balances.lion+s.economy.balances.partner+s.economy.balances[org]+s.economy.balances.registrar,30);assert.deepEqual(s.covenant.lion,native);assert.equal(Object.keys(s.covenantPacts??{}).length,0);assert.equal(houseSuccessionGoals(s,'lion').length,0);validate(s);
});

test('free spirit travelling companion scouts and reports earned local findings without a pact or shared knowledge shortcut',()=>{
 const individual=structuredClone(lineage);individual.forms.storm.sense={name:'Storm resonance',cru:2,strain:1,seconds:8};let s=fixture([],individual);
 // A distinct spiritual origin must not be mistaken for a beast or a
 // mortal-only eligibility requirement; the existing health owner remains.
 s.actors.lion.living.origin='spirit';
 s.actors.lion.agency.personality.compassion=80;s.actors.lion.agency.relationships.a={trust:60,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const register=(inputs,id)=>resolveCurrent(s,{requestId:id,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:'gm-register',inputs},'gm');
 const loc=register({entities:{yard:{kind:'site',name:'Yard',summary:'Local practice ground',links:[]},archive:{kind:'site',name:'Archive',summary:'Survey destination',links:[]}},facts:{'fact-trail':{entityId:'archive',text:'An ordinary local trail.',kind:'fact',discovery:'narrative'},'fact-cue':{entityId:'archive',text:'Unusual atmospheric traces at the archive.',kind:'fact',discovery:'narrative'},'fact-finding':{entityId:'archive',text:'A past storm left a resonant imprint.',kind:'fact',discovery:'resolved'}},targets:{road:{location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-trail'}}}},'scouting-site');
 assert.equal(loc.result.status,'committed',JSON.stringify(loc.result));s=loc.state;
 const sense=spiritSenseTarget(s,'lion','form-storm','archive','fact-cue','fact-finding');
 const added=register({targets:{scout:sense}},'scouting-target');assert.equal(added.result.status,'committed',JSON.stringify(added.result));s=added.state;
 s.actors.a.knowledge.push('fact-lion','fact-trail','fact-cue');s.actors.lion.knowledge.push('fact-trail','fact-cue');
 for(const k of ['perceive','resonate','proof','evolve']){const r=resolveCurrent(s,request(s,k),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 const opt=view(s,'a','player').partyInvitations.find(x=>x.npcId==='lion'&&x.purpose==='invite-party');assert.ok(opt);
 const talk=(state,id,inputs)=>resolveCurrent(state,{...request(state,opt.targetId,id,'a'),intent:'interact',inputs},'player');
 const invitation={purpose:'invite-party',utterance:'Shall we explore the archive together?'};
 const hostile=structuredClone(s);hostile.actors.lion.agency.relationships.a.trust=-60;assert.equal(talk(hostile,'refuse-travel',invitation).result.social.outcome,'declined');
 const accepted=talk(s,'travel-agreement',invitation);assert.equal(accepted.result.social.party.kind,'accepted',JSON.stringify(accepted.result));s=accepted.state;assert.equal(accepted.result.social.party.beastBond,undefined);
 const move=resolveCurrent(s,{...request(s,'road','leader-departs','a'),intent:'move'},'player');assert.equal(move.result.status,'committed',JSON.stringify(move.result));s=move.state;assert.equal(s.actors.lion.location,'yard');
 const turn=(state,id)=>resolveCurrent(state,{...request(state,'lion',id),intent:'npc-turn'},'world');
 const unknown=structuredClone(s);unknown.actors.lion.knowledge=unknown.actors.lion.knowledge.filter(k=>k!=='fact-trail');
 assert.equal(prepareTravel(unknown.actors.lion,unknown.targets.road,unknown).reason,'route-unknown');
 assertSpiritPractice(unknown,'unknown-trail','road');
 const follow=turn(s,'spirit-follows');assert.equal(follow.result.status,'committed',JSON.stringify(follow.result));assert.equal(follow.result.npcAction.targetId,'road');s=follow.state;assert.equal(s.actors.lion.location,'archive');assert.equal(s.actors.a.location,'archive');
 const ask={purpose:'ask',topic:'fact-cue',utterance:'What did you find in the traces?'};
 const early=talk(s,'before-scout',ask);assert.equal(early.result.social.outcome,'declined');assert.ok(!early.state.actors.a.knowledge.includes('fact-finding'));
 const dry=structuredClone(s);dry.covenant.lion.cru=0;
 assert.equal(prepareCovenant(dry,{actorId:'lion',intent:'attempt'},dry.targets.scout).reason,'covenant-resonance');
 assertSpiritPractice(dry,'dry-scout','scout');
 const privateCue=structuredClone(s);privateCue.actors.a.knowledge=privateCue.actors.a.knowledge.filter(k=>k!=='fact-cue');
 const withheldCue=assertSpiritPractice(privateCue,'private-cue','scout');
 assert.deepEqual(withheldCue.actors.a.knowledge,privateCue.actors.a.knowledge);
 const q={...request(s,'lion','scout-action'),intent:'npc-turn'},cru=s.covenant.lion.cru,out=resolveCurrent(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'scout');assert.equal(out.result.covenant.kind,'spirit-sense');s=out.state;assert.equal(s.covenant.lion.cru,cru-2);assert.ok(s.actors.lion.knowledge.includes('fact-finding'));assert.ok(!s.actors.a.knowledge.includes('fact-finding'));assert.deepEqual(resolveCurrent(s,q,'world').result,out.result);
 const withheld=talk(s,'withheld-scout',{...ask,withhold:true});assert.equal(withheld.result.social.outcome,'declined');const distrust=structuredClone(s);distrust.actors.lion.agency.relationships.a.trust=-60;assert.equal(talk(distrust,'unwilling-report',ask).result.social.outcome,'declined');
 const reported=talk(s,'actual-report',ask);assert.equal(reported.result.social.outcome,'shared',JSON.stringify(reported.result));assert.ok(reported.state.actors.a.knowledge.includes('fact-finding'));assert.equal(reported.state.covenant.lion.cru,cru-2);validate(reported.state);
 const left=talk(s,'leave-field',{purpose:'leave-party',agreement:'travel-agreement',utterance:'We part here.'});assert.equal(left.result.social.outcome,'withdrawn',JSON.stringify(left.result));assert.equal(talk(left.state,'after-leaving',ask).result.social.outcome,'declined');assert.equal(Object.keys(reported.state.covenantPacts??{}).length,0);validate(left.state);
});
