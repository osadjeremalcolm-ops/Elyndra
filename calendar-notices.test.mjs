import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withCalendarHistory} from './campaign-history.mjs';
import {regionAt} from './world-scope.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {pauseEstates} from './estate-charters.mjs';
import {registerEvents,nextWorldEventBoundary,localEventBoundary,prepareEvent,advanceEvents,eventGoals} from './world-events.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {installTestaments,updateTestamentContacts} from './testament-options.mjs';

test('local notices keep their actual audience, opening time, daily reserve boundary and early recovery',()=>{
 const s={time:86390,revision:1,actors:{a:{location:'mill',knowledge:[]}},
  civilianSettlements:{town:{location:'mill',resident:10,displaced:0,productivity:0,infrastructure:80,food:'meal',storage:10}},
  goods:{stocks:{town:{meal:2}}},targets:{feed:{context:{uses:1}}},
  worldEventLaws:{shortage:{settlement:'town',location:'mill',fact:'news',response:'feed',condition:'provisions',threshold:1,notBefore:86393,duration:300}}};
 assert.equal(nextWorldEventBoundary(s,86399),Infinity);
 assert.equal(nextWorldEventBoundary(s,86400),86400);
 s.goods.stocks.town.meal=1;
 assert.equal(nextWorldEventBoundary(s,86399),86393);
 assert.equal(localEventBoundary(s,'a',86399),Infinity);
 s.actors.a.knowledge.push('news');
 assert.equal(localEventBoundary(s,'a',86399),86393);
 s.time=86393;
 assert.equal(advanceEvents(s,{actorId:'a'},{}).at(0).status,'open');
 assert.equal(nextWorldEventBoundary(s,86399),Infinity);
 s.goods.stocks.town.meal=2;
 assert.equal(nextWorldEventBoundary(s,86399),86394);
 s.time=86394;
 assert.equal(advanceEvents(s,{actorId:'a'},{}).at(0).status,'recovered');
 assert.equal(nextWorldEventBoundary(s,86400),Infinity);
});

test('only an open, known sale can use a reserved counter and its deadline still applies',()=>{
 const s={time:20,worldEventLaws:{demand:{response:'sell',fact:'order'}},
  targets:{sell:{goods:{kind:'sell',seconds:10}}},actors:{a:{knowledge:[]}}};
 const q={actorId:'a',intent:'sell',targetId:'sell'};
 assert.equal(prepareEvent(s,q).reason,'event-unavailable');
 s.worldEvents={demand:{status:'open',closesAt:30}};
 assert.equal(prepareEvent(s,q).reason,'event-unavailable');
 s.actors.a.knowledge.push('order');
 assert.equal(prepareEvent(s,q),null);
 assert.equal(prepareEvent(s,{...q,intent:'attempt'}).reason,'event-unavailable');
 s.time++;
 assert.equal(prepareEvent(s,q).reason,'event-unavailable');
});

test('testament contacts respect authored terms, location and mutual disclosure on repeat visits',()=>{
 const person=name=>({location:'yard',living:ordinaryHuman(name),knowledge:[]});
 const s={time:1,actors:{a:person('Maker'),b:person('Child')},world:{facts:{parent:{kind:'fact',entityId:'yard'}},entities:{}},kinship:{b:{parents:['a'],fact:'parent'}},
  lifecycles:{a:{},b:{}},economy:{balances:{a:1,b:1},circulation:{enterprises:{governance:{version:1}}}},
  goods:{stocks:{a:{},b:{}}},targets:{original:{location:'yard',estate:{kind:'bequeath',owner:'a',beneficiary:'b',seconds:100}}}};
 s.actors.a.knowledge.push('parent');
 assert.deepEqual(installTestaments(s),[]);
 const n=structuredClone(s);
 n.actors.b.knowledge.push('parent');
 updateTestamentContacts(s,n);
 const entries=Object.values(n.targets);
 assert.equal(entries.length,2);
 assert.deepEqual(n.targets.original,s.targets.original);
 assert.equal(entries[1].estate.owner,'b');
 assert.deepEqual(installTestaments(n,new Set(['b'])),[]);
 n.actors.b.location='pier';
 assert.deepEqual(installTestaments(n,new Set(['b'])),[]);
 n.actors.a.location='pier';
 assert.equal(installTestaments(n,new Set(['a'])).length,2);
 assert.deepEqual(installTestaments(n),[]);
});

test('simultaneous calls retain law order, individual knowledge, supply and exact closing time',()=>{
 const goods={seconds:4,quantity:1};
 const s={time:10,worldEventLaws:{west:{response:'apples',fact:'rumour',item:'apple'},east:{response:'nuts',fact:'news',item:'nut'}},
  worldEvents:{east:{status:'open',closesAt:16},west:{status:'open',closesAt:14}},
  actors:{a:{knowledge:['news']}},targets:{apples:{goods},nuts:{goods}},goods:{stocks:{a:{apple:1,nut:1}}}};
 const choices=()=>eventGoals(s,s.actors.a).map(x=>x.targetId);
 assert.deepEqual(choices(),['nuts']);
 s.actors.a.knowledge.push('rumour');
 assert.deepEqual(choices(),['apples','nuts']);
 s.time++;
 assert.deepEqual(choices(),['nuts']);
 s.goods.stocks.a.nut=0;
 assert.deepEqual(choices(),[]);
});

test('calendar notices follow new postings, law order, location and changing needs within one wait',()=>{
 const s={history:{},time:10,revision:1,worldEventLaws:{},actors:{a:{location:'dock',knowledge:['news']}},
  targets:{},goods:{stocks:{a:{meal:1},shop:{meal:0}}}};
 const post=(key,location)=>{
  s.targets[key]={progress:0,goods:{kind:'sell',uses:1,seconds:4,quantity:1}};
  registerEvents(s,{worldEventLaws:{[key]:{response:key,location,fact:'news',item:'meal',stockOwner:'shop',threshold:0,duration:60}}});
 };
 withCalendarHistory(s,()=>{
  post('west','mill');
  assert.equal(localEventBoundary(s,'a',100),Infinity);
  post('east','dock');
  for(let i=0;i<6;i++)post('extra'+i,'mill');
  assert.equal(localEventBoundary(s,'a',100),11);
  s.goods.stocks.shop.meal=1;
  assert.equal(nextWorldEventBoundary(s,100),Infinity);
  s.worldEvents={east:{status:'open',closesAt:50},west:{status:'open',closesAt:40}};
  assert.deepEqual(eventGoals(s,s.actors.a).map(x=>x.targetId),['west','east']);
  assert.equal(localEventBoundary(s,'a',100),50);
  s.actors.a.location='mill';
  assert.equal(localEventBoundary(s,'a',100),40);
 });
});

test('a calendar sees new districts, territorial occupation and physical damage immediately',()=>{
 const s={history:{},time:1,politicalGeography:{provinces:{
   seat:{seat:'hall',locations:['hall'],sovereign:'court'},estate:{seat:'mill',locations:['mill'],sovereign:'court'}}},
  worldScopes:{valley:{kind:'region',locations:['hall']}},estateCharters:{grants:{estate:{liege:'seat',paused:0}}}};
 const paused=()=>{const n={...s,time:7};pauseEstates(s,n);return n.estateCharters.grants.estate.paused;};
 withCalendarHistory(s,()=>{
  assert.equal(regionAt(s,'mill'),undefined);
  assert.equal(jurisdictionAt(s,'mill').district,undefined);
  s.worldScopes.valley.locations.push('mill');
  s.civilianSettlements={town:{location:'mill',founder:'guild'}};
  assert.equal(regionAt(s,'mill'),'valley');
  assert.equal(jurisdictionAt(s,'mill').district,'town');
  assert.equal(paused(),0);
  s.worldScopes.valley.terrainIntegrity=0;
  assert.equal(paused(),6);
  delete s.worldScopes.valley.terrainIntegrity;
  s.militaryFronts={front:{location:'mill',owner:'invader'}};
  assert.equal(paused(),6);
  s.militaryFronts.front.owner='guild';
  assert.equal(paused(),0);
  assert.equal(s.estateCharters.grants.estate.paused,0);
 });
});
