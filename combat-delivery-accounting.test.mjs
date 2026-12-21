import {test} from 'node:test';
import assert from 'node:assert/strict';
import {combatDelivery,combatExpenditure} from './combat-options.mjs';
import {remainingReleases,fundingCeiling,recoveryFundingOpportunity,ownedCostPressure,recoveryUrgency,recoveryDefinition,recoveryAddressesFailure,relevantRecovery,blockedRecoveryPrerequisites} from './combat-endurance.mjs';
import {scaleNativeBonus,scaleConcentratedRelease} from './native-combat-delivery.mjs';
import {counterAbsorption} from './combat-defense.mjs';
test('native output accounting reports only prepared output or counter capacity and no opponent data',()=>{
 assert.deepEqual(combatDelivery({combat:{kind:'strike',offense:{potentialDamage:120},physical:{onSuccess:{damage:85}},dc:90,opponent:'hidden'}}),{kind:'output',amount:85,scope:'before-defence'});
 assert.equal(combatDelivery({combat:{kind:'strike',offense:{potentialDamage:120},dc:90,opponent:'hidden'}}),null);
 assert.deepEqual(combatDelivery({combat:{kind:'area',offense:{potentialDamage:120},impacts:[{},{}]}}),{kind:'aggregate-output',amount:120,scope:'before-defence'});
 assert.deepEqual(combatDelivery({combat:{kind:'guard',counter:{capacity:70,against:'spiritual'}}}),{kind:'counter-capacity',amount:70,scope:'before-channel-limit'});
 assert.equal(combatDelivery({combat:{kind:'recover'}}),null);
});
test('one ready sacred blessing limits currently funded use independently of donor reserve',()=>{
 const s={time:10,actors:{a:{mana:100}},mysticismBlessings:{a:{status:'ready',source:'other',until:20}},mysticism:{other:{charge:100000}}},p={action:{cost:2,seconds:5},mysticism:{kind:'use-blessing',charge:0}};
 assert.equal(fundingCeiling(s,'a',p).uses,1);
 assert.deepEqual(fundingCeiling(s,'a',p).limitedBy,[{resource:'sacred-blessing-uses'}]);
 s.time=16;assert.equal(fundingCeiling(s,'a',p).uses,0);s.time=10;
 s.mysticismBlessings.a.status='spent';assert.equal(fundingCeiling(s,'a',p).uses,0);
});
test('capability output scales with earned architecture and condition, while typed counters remain capacity bounded',()=>{
 assert.equal(scaleNativeBonus(100n,{architecture:100,heritage:0,talent:100}),100n);
 assert.equal(scaleNativeBonus(100n,{architecture:200,heritage:40,talent:150,condition:50}),180n);
 for(const system of ['martial','transmutation','arcane','runic','dimensional','soul','covenant','mysticism','godhood']){
  const c={system,against:'spiritual',capacity:60,reinforced:true};
  assert.equal(counterAbsorption(c,120,'kinetic'),0);
  assert.ok(counterAbsorption(c,120,'spiritual')<=60);
  assert.ok(counterAbsorption(c,10,'spiritual')<=10);
 }
 assert.deepEqual(combatExpenditure({action:{cost:0},covenant:{cru:8,strain:3,pactId:'p',channel:true}}).filter(x=>x.resource==='pact-harmony'),[{resource:'pact-harmony',amount:1,owner:'p'}]);
});

import {validCombatRoutine} from './combat-routine.mjs';
test('only renewable local Arcane and Primordial Soul combat applications may recur',()=>{
 const s={arcaneSpells:{plain:{},sustained:{sustained:true}}},base={context:{uses:1,successFacts:[]},combat:{kind:'strike',repeatable:true}};
 for(const arcaneUse of [{spell:'plain'},{spell:'sustained'},{spell:'plain',field:true},{spell:'plain',manifestation:'release',field:true},{spell:'plain',manifestation:'domain'},{spell:'plain',manifestation:'world'},{spell:'plain',manifestation:'personal'}])assert.equal(validCombatRoutine(s,{...base,arcaneUse}),true);
 for(const arcaneUse of [{spell:'missing'},{spell:'plain',manifestation:'astral'},{spell:'plain',origin:true}])assert.equal(validCombatRoutine(s,{...base,arcaneUse}),false);
 for(const form of ['projection','incarnation','split','domain','world','primordial'])assert.equal(validCombatRoutine(s,{...base,soulAccess:{form}}),true);
 for(const soulAccess of [{form:'astral'},{form:'disembodied'},{form:'primordial',trait:'one-use'}])assert.equal(validCombatRoutine(s,{...base,soulAccess}),false);
 assert.equal(validCombatRoutine(s,{...base,context:{uses:1,successFacts:['fact-secret']},soulAccess:{form:'primordial'}}),false);
 for(const runicUse of [{site:'core',network:true},{site:'core',array:true},{site:'core',authority:true},{site:'core',array:true,authority:true}])assert.equal(validCombatRoutine(s,{...base,runicUse}),true);
 for(const runicUse of [{site:'core',construct:true},{site:'core',relay:'other'}])assert.equal(validCombatRoutine(s,{...base,runicUse}),false);
 assert.equal(validCombatRoutine(s,{...base,context:{uses:1,successFacts:['proof']},runicUse:{site:'core',array:true}}),false);
});

test('funded sequential uses respect actual expression lifetimes and per-use costs',()=>{
 const s={time:10,actors:{a:{mana:1000}},souls:{a:{su:100,origins:{origin:{remaining:10,until:24}}}},transmutation:{a:{gcu:100,form:{remaining:10,until:24}}},mysticism:{a:{charge:100,incarnation:{remaining:10,until:24},domain:{remaining:20,until:40}}},divineFirmaments:{a:{deu:100,manifestation:{remaining:10,until:24}}}};
 const action={cost:0,seconds:5};
 for(const [p,resource] of [
  [{soulAccess:{su:1,consume:'origin'}},'soul-origin-uses'],
  [{transmutation:{gcu:1,metamorph:true}},'metamorphic-uses'],
  [{mysticism:{kind:'use-incarnation',charge:1,combatUses:2}},'sacred-incarnation-uses'],
  [{godhood:{kind:'use-manifestation',deu:1,combatUses:2}},'divine-manifestation-uses']
 ]){
  const before=structuredClone(s),plan={action,...p};
  assert.deepEqual(fundingCeiling(s,'a',plan),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource,...(resource==='soul-origin-uses'?{site:'origin'}:{})}]});
  assert.deepEqual(s,before);
  s.time=20;assert.equal(fundingCeiling(s,'a',plan).uses,0);s.time=10;
 }
 const edge={action:{cost:0,seconds:14},godhood:{kind:'use-manifestation',deu:1}};
 assert.equal(fundingCeiling(s,'a',edge).uses,1);
});
test('network and kingdom permissions remain single-use independently of foreign reserves',()=>{
 const s={time:10,actors:{a:{mana:100}},covenant:{a:{cru:100}},covenantNetworks:{n:{owner:'a',pacts:['x','y'],state:{permissions:{x:{until:20},y:{until:20}}}}},divineFirmaments:{b:{network:{balance:1},kingdom:{grant:{recipient:'a',mission:'mission',status:'ready',until:20}}}}};
 const network={action:{cost:0,seconds:5},covenant:{cru:1,networkUse:true,networkId:'n'}};
 const kingdom={action:{cost:0,seconds:5},godhood:{kind:'use-kingdom',source:'b',reserveSpent:100}};
 assert.equal(fundingCeiling(s,'a',network).uses,1);
 assert.deepEqual(fundingCeiling(s,'a',kingdom),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'divine-kingdom-grant-uses',site:'mission'}]});
 s.divineFirmaments.b.network.balance=1000000;
 assert.equal(fundingCeiling(s,'a',kingdom).uses,1);
 delete s.covenantNetworks.n.state.permissions.y;
 assert.equal(fundingCeiling(s,'a',network).uses,0);
 s.time=16;assert.equal(fundingCeiling(s,'a',kingdom).uses,0);
});

test('prepared finite domain and continuity costs are attributed once to their actual resource',()=>{
 const s={time:10,actors:{a:{mana:100}},mysticism:{a:{domain:{remaining:6,until:100},incarnation:{remaining:10,until:100}}},divineFirmaments:{a:{continuity:{balance:100},network:{balance:10000}}}};
 const action={cost:0,seconds:5},rite={action,mysticism:{kind:'use-incarnation',combatUses:1,domainUses:2}};
 assert.equal(fundingCeiling(s,'a',rite).uses,3);
 assert.deepEqual(combatExpenditure(rite).filter(x=>x.resource==='sacred-domain-uses'),[{resource:'sacred-domain-uses',amount:2,owner:'actor'}]);
 const continuity={action,godhood:{kind:'restore-continuity',reserveSpent:25}};
 assert.equal(fundingCeiling(s,'a',continuity).uses,4);
 assert.deepEqual(combatExpenditure(continuity),[{resource:'divine-continuity-reserve',amount:25,owner:'actor'}]);
});


test('current cooperative permissions constrain funding but do not masquerade as personal resource depletion',()=>{
 const s={time:10,embodiedAscension:true,actors:{a:{mana:1000},b:{living:{health:{hp:1}},location:'grove'}},covenant:{a:{law:'current',cru:100,strain:0}},covenantLaws:{current:{studyRequirements:{communication:28800},maxStrain:100}},covenantPacts:{p:{initiator:'a',spirit:'b',state:{status:'fulfilled',until:30,permission:{until:30,source:'grove'}}}},mysticism:{a:{charge:100}},mysticismBlessings:{a:{status:'ready',until:30}},divineFirmaments:{b:{kingdom:{grant:{status:'ready',recipient:'a',mission:'aid',until:30}},network:{balance:10000}}},patronageBlessings:{blessing:{status:'accepted',until:30}}};
 const action={cost:2,seconds:5};
 const cases=[
  {action,covenant:{cru:10,pactId:'p',channel:true}},
  {action,covenant:{cru:10,pactId:'p',consumePermission:true}},
  {action,mysticism:{kind:'use-blessing',charge:10}},
  {action,godhood:{kind:'use-kingdom',source:'b',reserveSpent:100}},
  {action,patronageEffect:{id:'blessing'}}
 ];
 for(const p of cases){const before=structuredClone(s);assert.equal(fundingCeiling(s,'a',p).uses,1);assert.ok(ownedCostPressure(s,'a',p)<35);assert.deepEqual(s,before);}
 s.covenant.a.cru=10;assert.equal(ownedCostPressure(s,'a',cases[0]),35);s.covenant.a.cru=100;
 s.time=26;for(const p of cases){assert.equal(fundingCeiling(s,'a',p).uses,0);assert.equal(ownedCostPressure(s,'a',p),35);}
 s.time=10;s.embodiedAscension=false;assert.equal(ownedCostPressure(s,'a',cases[0]),35);
});

test('current native condition recovery is valued by the actual prepared improvement, not the whole deficit',()=>{
 const s={embodiedAscension:true,actors:{a:{mana:100}},arcane:{a:{law:'a',stability:10}},arcaneLaws:{a:{masteryGrowth:true,stability:100}},dimensional:{a:{law:'d',strain:80,integrity:20}},dimensionalLaws:{d:{studyRequirements:{orientation:43200},strain:100,integrity:100}},transmutation:{a:{law:'g',strain:80}},transmutationLaws:{g:{studyRequirements:{vital:57600},strain:100}},covenant:{a:{law:'c',strain:80}},covenantLaws:{c:{studyRequirements:{communication:28800},maxStrain:100}}};
 for(const [system,resource,kind] of [['dimensional','spatial-strain','stabilize'],['transmutation','regulatory-strain','regulate'],['covenant','covenant-strain','regulate']]){
  const d={system,resource,kind,field:'strain',gainField:'relief'};
  assert.equal(recoveryUrgency(s,'a',d,{[system]:{relief:1}}),4);
  assert.equal(recoveryUrgency(s,'a',d,{[system]:{relief:20}}),80);
  assert.equal(recoveryUrgency(s,'a',d,{[system]:{relief:0}}),0);
 }
 const spatial={system:'dimensional',resource:'spatial-strain',kind:'stabilize',field:'strain',gainField:'relief'};
 assert.equal(recoveryUrgency(s,'a',spatial,{dimensional:{relief:0,repair:2}}),8);
 const arcane={system:'arcane',resource:'arcane-stability',kind:'stabilize',field:'stability',gainField:'gain'};
 assert.equal(recoveryUrgency(s,'a',arcane,{arcane:{gain:1}}),4);
 assert.equal(recoveryUrgency(s,'a',arcane,{arcane:{gain:25}}),90);
 s.embodiedAscension=false;assert.equal(recoveryUrgency(s,'a',arcane,{arcane:{gain:1}}),90);
});


test('native combat recovery follows a real prerequisite only when no direct recovery is funded',()=>{
 const s={actors:{a:{location:'yard',mana:0,knowledge:[],living:{health:{hp:100,maxHp:100}}}},arcane:{a:{law:'a'}},dimensional:{a:{law:'d'}},transmutation:{a:{law:'g'}},martial:{a:{law:'m',awake:true}},covenant:{a:{law:'c'}},runic:{a:{law:'r'}},runicArtifacts:{own:{owner:'a'},foreign:{owner:'b'}},runicSites:{own:{pattern:'p'},foreign:{pattern:'p'}},runicPatterns:{p:{law:'r'}},targets:{}};
 const recovery=(system,law,kind,extra={})=>({location:'yard',[system]:{law,kind,seconds:5,...extra}});
 const arc=recovery('arcane','a','circulate'),space=recovery('dimensional','d','recover'),genesis=recovery('transmutation','g','generate-charge'),food=recovery('transmutation','g','nourish'),vital=recovery('martial','m','circulate'),convert=recovery('transmutation','g','convert-vital'),pact=recovery('covenant','c','resonate'),rune=recovery('runic','r','charge-core',{subject:'own'});
 const attack=extra=>({location:'yard',context:{actorId:'a',cost:0,requiresKnowledge:[]},combat:{kind:'strike',opponent:'b',repeatable:true},...extra});
 const threats=new Map([['b',{kind:'magical'}]]);
 for(const [target,applicationReason,blocked,reason,prerequisite] of [
  [attack({dimensionalUse:{anchor:'here'}}),'spatial-resonance',space,'resource',arc],
  [attack({transmutationUse:{application:'metamorphic'}}),'genesis-charge',genesis,'metabolic-reserve',food],
  [attack({transmutationUse:{application:'metamorphic'}}),'genesis-charge',convert,'vital-force',vital],
  [attack({covenantUse:{pact:'p'}}),'covenant-resonance',pact,'resource',arc],
  [attack({runicUse:{site:'own'}}),'runic-capability',rune,'resource',arc]
 ]){
  const app={target,reason:applicationReason},d=recoveryDefinition(s,'a',prerequisite);
  const candidates=[['blocked',blocked],['prerequisite',prerequisite]],before=structuredClone(s),calls=[];
  const entries=blockedRecoveryPrerequisites(s,'a',threats,[app],candidates,(id,t,intent)=>{calls.push([id,intent]);return {reason};});
  assert.equal(entries.length,1);assert.equal(calls.length,1);assert.equal(calls[0][0],'blocked');
  assert.equal(recoveryAddressesFailure(s,'a',d,threats,entries[0]),true);
  assert.equal(relevantRecovery(s,'a',d,threats,entries),true);
  assert.equal(recoveryAddressesFailure(s,'a',d,new Map(),entries[0]),false);
  assert.equal(recoveryAddressesFailure(s,'a',d,threats,{...entries[0],target:{...target,secret:'hidden'}}),false);
  assert.deepEqual(blockedRecoveryPrerequisites(s,'a',threats,[app],candidates,()=>({action:{seconds:5,cost:0}})),[]);
  assert.deepEqual(blockedRecoveryPrerequisites(s,'a',threats,[app],candidates,()=>({reason:'capability'})),[]);
  assert.deepEqual(blockedRecoveryPrerequisites(s,'a',threats,[app],candidates.map(([id,t])=>[id,id==='blocked'?{...t,location:'elsewhere'}:t]),()=>({reason})),[]);
  assert.deepEqual(s,before);
 }
 const app={target:attack({runicUse:{site:'foreign'}}),reason:'runic-capability'};
 assert.deepEqual(blockedRecoveryPrerequisites(s,'a',threats,[app],[['own',rune],['arc',arc]],()=>({reason:'resource'})),[]);
 const spatial={target:attack({dimensionalUse:{anchor:'here'}}),reason:'spatial-resonance'};
 assert.deepEqual(blockedRecoveryPrerequisites(s,'a',threats,[spatial],[['blocked',space],['arc',arc],['ready',{...space,dimensional:{...space.dimensional,seconds:10}}]],id=>id==='ready'?{action:{cost:1,seconds:10}}:{reason:'resource'}),[]);
});


test('concentrated release retains its matching heritage share without repeating native architecture or talent',()=>{
 const ordinary={architecture:400,talent:170,heritage:0},gift={...ordinary,heritage:100};
 assert.equal(scaleConcentratedRelease(1000n,ordinary,true),1000n);
 assert.equal(scaleConcentratedRelease(1000n,gift,true),1250n);
 assert.equal(scaleConcentratedRelease(1000n,{...gift,condition:50},true),625n);
 assert.equal(scaleConcentratedRelease(1000n,gift,false),1000n);
 assert.equal(scaleConcentratedRelease(1000n,null,true),1000n);
 assert.equal(scaleConcentratedRelease(0n,gift,true),0n);
 assert.equal(scaleConcentratedRelease(1000n,{...gift,talent:300},true),1250n);
});

 test('sustained metamorphic reinforcement reports all prepaid form uses',()=>{
 const s={time:10,actors:{a:{mana:100}},transmutation:{a:{gcu:100,metabolic:100,form:{remaining:3,until:60}}}};
 const p={action:{cost:0,seconds:2},transmutation:{gcu:12,metabolic:6,metamorph:true,reinforcementUses:2}};
 assert.deepEqual(combatExpenditure(p).filter(x=>x.resource==='metamorphic-uses'),[{resource:'metamorphic-uses',amount:2,owner:'actor'}]);
 assert.equal(fundingCeiling(s,'a',p).uses,1);
 s.transmutation.a.form.remaining=1;assert.equal(fundingCeiling(s,'a',p).uses,0);
 });

 test('local Runic authority funding accounts for both paid nodes and the actual active window',()=>{
 const s={time:10,actors:{a:{mana:0}},runicArtifacts:{root:{owner:'a',charge:100,integrity:20},node:{owner:'a',charge:30,integrity:20}}};
 const p={action:{cost:0,seconds:4},runicUse:{apex:true,site:'root',authorityUntil:19,costs:[{site:'root',charge:8,wear:1},{site:'node',charge:5,wear:2}]}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'runic-authority-uses',site:'root'}]});
 s.runicArtifacts.node.charge=5;
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'runic-charge',site:'node'}]});
 });

test('an active Arcane field bounds paid sequential applications without consuming a fictitious field token',()=>{
 const s={time:10,actors:{a:{mana:100}}},p={action:{cost:3,seconds:4},arcaneUse:{field:true,fieldUntil:19}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'arcane-field-uses'}]});
 assert.deepEqual(combatExpenditure(p),[{resource:'mana',amount:3,owner:'actor'}]);
});

test('timed Arcane casting uses the actual circuit, Release, Domain or World, never a nearby bonus',()=>{
 const s={time:10,actors:{a:{location:'yard',mana:1000}},arcane:{a:{middle:{
  sustained:{spell:'short',location:'yard',until:14},
  parallelSustained:{spell:'long',location:'yard',until:26,projection:true}
 },advanced:{release:{until:19},domain:{until:22}},apex:{world:{until:30}}}}};
 const before=structuredClone(s),plan=arcaneUse=>({action:{cost:5,seconds:4},arcaneUse});
 for(const [arc,uses,resource] of [
  [{spell:'short',sustained:true},1,'arcane-sustained-uses'],
  [{spell:'member',personalProjection:'long'},4,'arcane-projection-uses'],
  [{spell:'short',sustained:true,personalProjection:'long'},1,'arcane-sustained-uses'],
  [{manifestation:'release'},2,'arcane-release-uses'],
  [{manifestation:'domain'},3,'arcane-domain-uses'],
  [{manifestation:'domain',fieldUntil:14},1,'arcane-field-uses'],
  [{manifestation:'world'},5,'arcane-world-uses'],
  [{manifestation:'personal'},5,'arcane-world-uses']
 ]){
  const p=plan(arc);
  assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses,limitedBy:[{resource}]});
  assert.deepEqual(combatExpenditure(p),[{resource:'mana',amount:5,owner:'actor'}]);
  assert.equal(ownedCostPressure(s,'a',p),ownedCostPressure(s,'a',plan({})));
 }
 assert.equal(fundingCeiling(s,'a',plan({presence:{control:2}})).uses,200);
 assert.deepEqual(s,before);
 s.time=16;assert.equal(fundingCeiling(s,'a',plan({manifestation:'release'})).uses,0);
});

test('Soul tempo and required manifestations constrain paid contact and the value of recovery',()=>{
 const s={time:10,actors:{a:{mana:0}},souls:{a:{su:27070,manifestations:{projection:{until:16},incarnation:{until:20},split:{until:22},domain:{until:24},chorus:{until:24}}}}};
 const plan=(form,seconds=2)=>({t:{soulAccess:{form}},action:{seconds,cost:0},soulAccess:{su:10}});
 for(const [form,uses] of [['projection',3],['incarnation',5],['split',6],['domain',7],['world',2707],['primordial',2707]]){
  assert.equal(fundingCeiling(s,'a',plan(form)).uses,uses);
 }
 assert.deepEqual(fundingCeiling(s,'a',plan('domain',5)),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'soul-domain-uses'}]});
 const chorus=plan('primordial');chorus.t.soulAccess.chorus='choir';
 assert.equal(fundingCeiling(s,'a',chorus).uses,7);
 s.souls.a.su=10;
 const d={system:'soul',kind:'meditate',resource:'SU'},benefit=seconds=>recoveryFundingOpportunity(s,'a',d,{action:{cost:0,seconds},soul:{p:{su:0},gain:20}},[plan('domain',5)]);
 assert.equal(benefit(4),1);assert.equal(benefit(5),0);
 s.time=23;assert.equal(fundingCeiling(s,'a',plan('domain')).uses,0);
});

test('spatial authority only constrains an application using its own active anchor',()=>{
 const s={time:4,actors:{a:{mana:0}},dimensional:{a:{sru:80,authority:{anchor:'bridge',until:15}}}};
 const p={action:{cost:0,seconds:5},dimensional:{sru:4,authorityUsed:'bridge'}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'spatial-authority-uses',site:'bridge'}]});
 s.dimensional.a.authority.anchor='road';assert.equal(fundingCeiling(s,'a',p).uses,0);
 delete p.dimensional.authorityUsed;assert.equal(fundingCeiling(s,'a',p).uses,20);
});

import {tempoProfile} from './combat-timing.mjs';
test('sequential releases leave space for exertion between attacks, never after the last contact',()=>{
 const a={mana:1000},s={time:10,actors:{a},arcane:{a:{advanced:{release:{until:42}}}},souls:{a:{su:400,manifestations:{domain:{until:24}}}},
  dimensional:{a:{sru:200,authority:{anchor:'yard',until:42}}},runicArtifacts:{core:{owner:'a',charge:500,integrity:20}}};
 const plan=(tempo,native)=>({action:{seconds:tempoProfile(tempo).seconds,cost:2},combat:{kind:'strike',tempo:tempoProfile(tempo)},...native});
 const soul={t:{soulAccess:{form:'domain'}},soulAccess:{su:10}};
 // Quick contacts land at 2, 6, 10 and 14. A second committed one would land at 15.
 assert.equal(fundingCeiling(s,'a',plan('quick',soul)).uses,4);
 assert.equal(fundingCeiling(s,'a',plan('committed',soul)).uses,1);
 for(const native of [
  {arcaneUse:{manifestation:'release'}},
  {dimensional:{sru:10,authorityUsed:'yard'}},
  {runicUse:{apex:true,authorityUntil:42,site:'core',costs:[{site:'core',charge:10,wear:2}]}}
 ]){
  const p=plan('committed',native);
  assert.equal(fundingCeiling(s,'a',p).uses,3);
  assert.equal(fundingCeiling(s,'a',{...p,combat:{kind:'guard'}}).uses,6);
  assert.equal(fundingCeiling(s,'a',plan('heavy',native)).uses,2);
 }
 const area=plan('committed',{arcaneUse:{manifestation:'release'}});
 area.combat.kind='area';area.action.seconds=7;
 assert.equal(fundingCeiling(s,'a',area).uses,3); // 7, 19, 31
 s.arcane.a.advanced.release.until=40;
 assert.equal(fundingCeiling(s,'a',area).uses,2);
});
test('finite personal forms distinguish physical stock from expiry when considering a paid refill',()=>{
 const s={time:10,actors:{a:{mana:100}},transmutation:{a:{gcu:10,form:{remaining:20,until:28}}},mysticism:{a:{manifestation:{remaining:20,until:28}}}};
 const p={action:{seconds:5,cost:1},combat:{kind:'strike',tempo:tempoProfile('committed')},transmutation:{metamorph:true,reinforcementUses:2,gcu:10}};
 const d={system:'transmutation',kind:'generate-charge',resource:'GCU',gainField:'chargeGain'};
 const benefit=seconds=>recoveryFundingOpportunity(s,'a',d,{action:{cost:1,seconds},transmutation:{chargeGain:20}},[p]);
 const before=structuredClone(s);
 assert.equal(fundingCeiling(s,'a',p).uses,1);
 assert.equal(benefit(3),1);assert.equal(benefit(4),0);assert.deepEqual(s,before);
 s.transmutation.a.form.remaining=3;assert.equal(benefit(1),0);
 const rite={action:p.action,combat:p.combat,mysticism:{kind:'use-manifestation',combatUses:2}};
 const pressure=ownedCostPressure(s,'a',rite);
 assert.equal(fundingCeiling(s,'a',rite).uses,2);
 s.mysticism.a.manifestation.until=15;
 assert.equal(fundingCeiling(s,'a',rite).uses,1);
 assert.equal(ownedCostPressure(s,'a',rite),pressure);
});

import {combatPassages} from './combat-timing.mjs';
import {applyRunic} from './runic.mjs';
test('passages account for nested threshold and formation payments even if activation failed',()=>{
 const s={revision:0,actors:{a:{}},targets:{},history:{},runic:{a:{order:7}},runicArtifacts:{near:{charge:100,integrity:40},far:{charge:50,integrity:20}}};
 const opening=structuredClone(s.runicArtifacts);
 for(const [kind,work,success] of [
  ['inscribe-personal-threshold',{thresholdUse:{site:'near',charge:12,wear:3},personalThreshold:{remaining:2}},true],
  ['arm-personal-formation',{formationUse:{site:'near',charge:2,wear:1,donor:'far',donorCharge:6}},false]
 ]){
  const p={kind,subject:'near'};
  const receipt=applyRunic(s,{actorId:'a'},{p,...work},success);
  s.targets[kind]={runic:p};
  s.history[kind]={encounterAction:{intent:'cultivate-runic',actorId:'a',targetId:kind},
   result:{status:'committed',revision:++s.revision,elapsed:4,success,runicCultivation:receipt}};
 }
 const before=structuredClone(s),[beat]=combatPassages(s,['a'],{afterRevision:0,beats:[{throughRevision:2,duration:'The threshold brightens'}]}).beats;
 assert.deepEqual(s,before);
 assert.deepEqual(beat.manifestations.map(x=>[x.kind,x.success]),[['inscribe-personal-threshold',true],['arm-personal-formation',false]]);
 assert.equal(beat.resources.length,4);
 for(const owner of ['near','far'])for(const key of ['charge','integrity']){
  const line=beat.resources.find(x=>x.owner===owner&&x.resource==='runic-'+key);
  assert.equal(line.spent,opening[owner][key]-s.runicArtifacts[owner][key]);
 }
});
test('native uses stay separate from reserve spending, adverse strain and personal protection',()=>{
 const s={revision:0,actors:{a:{},b:{},c:{}},targets:{},history:{}};
 function append(intent,target,result,extra={}){
  const id='act'+(++s.revision);
  s.targets[id]=target;
  s.history[id]={encounterAction:{intent,actorId:'a',targetId:id},result:{status:'committed',revision:s.revision,elapsed:5,success:true,...result},...extra};
 }
 append('cultivate-soul',{soul:{expression:{id:'hymn',name:'Song of Rain'}}},{soulCultivation:{kind:'manifest-soul-chorus',suDelta:-11}});
 append('cultivate-dimensional',{dimensional:{expression:{id:'home',name:'North'}}},{dimensional:{kind:'manifest-spatial-mark',spatialMark:{id:'home'},sruDelta:-19,strainDelta:3}});
 append('cultivate-transmutation',{}, {transmutation:{kind:'activate-metamorphosis',personalForm:{id:'shell',name:'Shell'},gcuDelta:-17,metabolicDelta:-7,strainDelta:2}});
 append('cultivate-covenant',{}, {covenant:{kind:'regulate',strain:6,strainDelta:-3}});
 append('attempt',{covenantUse:{pact:'wind',guardian:{name:'Gale'}}},{covenant:{kind:'channel-harmony',cruDelta:-19,guardian:{pact:'wind',name:'Gale',remaining:1}}});
 append('attempt',{}, {combat:{kind:'strike',opponent:'b',hit:true,damage:1,covenantProtection:{protector:'c',cruSpent:4,strain:1,absorbed:8},
  domainRefraction:[{owner:'c',foundation:'veil',name:'Moon',absorbed:3,manaSpent:6}],
  sacredProtection:{owner:'c',site:'hill',remaining:1,absorbed:4},metamorphicRenewal:{id:'bone',name:'Spine',kind:'ablation',organ:'bone'},
  execution:{investment:2,expenditure:[{resource:'sacred-charge',owner:'actor',amount:8},{resource:'sacred-manifestation-uses',owner:'actor',amount:2}]}},
  mysticism:{kind:'use-manifestation',chargeSpent:8,radiance:{mission:'dawn',name:'First Light',remaining:3}}},
  {biologicalCosts:[{actor:'b',gcuDelta:-7,metabolicDelta:-2,strainDelta:3}]});
 const [beat]=combatPassages(s,['a','b','c'],{afterRevision:0,beats:[{throughRevision:s.revision,duration:'The outer wards hold'}]}).beats;
 const net=(actor,key)=>beat.resources.find(x=>x.actor===actor&&x.resource===key)?.net;
 assert.equal(net('a','SU'),-11);
 assert.equal(net('a','SRU'),-19);
 assert.equal(net('a','GCU'),-17);
 assert.equal(net('a','CRU'),-19);
 assert.equal(net('a','covenant-strain-headroom'),3);
 assert.equal(net('a','sacred-charge'),-8);
 assert.equal(net('a','sacred-manifestation-uses'),-2);
 assert.equal(net('b','GCU'),-7);
 assert.equal(net('b','regulatory-strain-headroom'),-3);
 assert.equal(net('b','CRU'),undefined);
 assert.equal(net('c','CRU'),-4);
 assert.equal(net('c','mana'),-6);
 assert.equal(net('c','covenant-strain-headroom'),-1);
 assert.equal(net('c','sacred-domain-uses'),-1);
 assert.deepEqual(beat.manifestations.map(x=>x.subject),['hymn','home','shell','wind','dawn','veil','bone','hill']);
 assert.ok(beat.actions.at(-1).spent.every(x=>['sacred-charge','sacred-manifestation-uses'].includes(x.resource)));
});

test('a cheaper release preserves an option only while stock, time and consent allow it',()=>{
 const s={time:0,actors:{a:{mana:21}},mysticism:{a:{charge:12,manifestation:{until:7,remaining:4}}}};
 const small={action:{seconds:3,cost:1},combat:{tempo:{recovery:1}},mysticism:{kind:'use-manifestation',charge:4}};
 const large={...small,mysticism:{...small.mysticism,charge:10}};
 const original=structuredClone(s);
 assert.equal(remainingReleases(s,'a',small,large),0);
 assert.equal(remainingReleases(s,'a',small,small),1);
 assert.deepEqual(s,original);
 s.mysticism.a.manifestation.until=6;
 assert.equal(remainingReleases(s,'a',small,small),0);
 s.mysticism.a.manifestation.until=60;
 assert.equal(remainingReleases(s,'a',small,small),2);
 s.mysticism.a.manifestation.remaining=1;
 assert.equal(remainingReleases(s,'a',small,small),0);
 s.mysticismBlessings={a:{status:'ready',until:60}};
 const single={...small,mysticism:{kind:'use-blessing',charge:0}};
 assert.equal(remainingReleases(s,'a',single,single),0);
});
