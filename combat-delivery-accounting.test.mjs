import {test} from 'node:test';
import assert from 'node:assert/strict';
import {combatDelivery,combatExpenditure} from './combat-options.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
import {scaleNativeBonus} from './native-combat-delivery.mjs';
import {counterAbsorption} from './combat-defense.mjs';
test('native output accounting reports only prepared output or counter capacity and no opponent data',()=>{
 assert.deepEqual(combatDelivery({combat:{kind:'strike',offense:{potentialDamage:120},dc:90,opponent:'hidden'}}),{kind:'output',amount:120,scope:'before-defence'});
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
