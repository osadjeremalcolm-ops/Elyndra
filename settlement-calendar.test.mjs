import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceCivilians,dailyCivilian,displacementDay,civilianReserveAfter,prepareCivilian,validateCivilians,registerCivilians} from './civilian-economy.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {nextWorldEventBoundary,localEventBoundary,advanceEvents} from './world-events.mjs';
import {installDevelopment,validateDevelopment} from './settlement-development.mjs';
const day=86400;
function add(s,key='town',population=100,productivity=100){
 const inputs={entities:{[key]:{}},civilianSettlements:{[key]:{
  name:key,founder:'union',location:key,food:'grain',storage:1000000,population,productivity,governance:true}}};
 s.world.entities[key]={kind:'town',name:key};
 s.goods.stocks[key]={grain:50};
 registerCivilians(s,inputs);installDevelopment(s,inputs);
}
function town(population=100,productivity=100,enabled=true){
 const s={time:120,revision:1,actors:{visitor:{location:'away',knowledge:[]}},targets:{},world:{entities:{}},
  organisations:{union:{roles:{leader:{permissions:['treasury']}},members:{visitor:{role:'leader'}}}},
  goods:{items:{grain:{kind:'food'}},stocks:{}},politicalGeography:{version:1,provinces:{},unclaimed:[],orders:{}}};
 add(s,'town',population,productivity);
 if(enabled)installDevelopment(s,{settlementDevelopment:{version:1}});
 validateCivilians(s);validateDevelopment(s);return s;
}
function pass(s,days,only){
 const n=structuredClone(s);n.time+=days*day;n.revision++;
 advanceCivilians(s,n,only);
 validateCivilians(n);validateDevelopment(n);return n;
}
function compare(s,days){
 const coarse=pass(s,days);let daily=s;
 for(let i=0;i<days;i++)daily=pass(daily,1);
 const metrics=n=>{
  const {revision,...c}=n.civilianSettlements.town;
  return [c,n.goods.stocks.town];
 };
 assert.deepEqual(metrics(coarse),metrics(daily));return coarse;
}
test('the closing day earns growth only after a protected harvest and a stable, adequately housed interval',()=>{
 const s=town(),c=s.civilianSettlements.town;
 c.stability=58;c.governance.grievances=42;
 const early=pass(s,181).civilianSettlements.town;
 assert.equal(early.development.growth,179);assert.equal(early.population,100);
 const grown=pass(s,182);
 assert.equal(grown.civilianSettlements.town.population,101);
 assert.equal(grown.goods.stocks.town.grain,50+182*90);
 assert.equal(grown.civilianSettlements.town.development.born,1);
 const later=compare(s,575).civilianSettlements.town;
 assert.equal(later.population,103);assert.equal(later.development.prosperity,100);
});
test('space, the population ceiling, real output and reserved rations all limit natural growth',()=>{
 const balanced=town(100,10);
 assert.equal(pass(balanced,1000).civilianSettlements.town.population,100);
 const storage=town();storage.civilianSettlements.town.storage=32;storage.goods.stocks.town.grain=30;
 assert.equal(pass(storage,1000).civilianSettlements.town.population,100);
 const cap=town(999999);assert.equal(pass(cap,2000).civilianSettlements.town.population,1000000);
 const n=pass(town(),1000000000),c=n.civilianSettlements.town;
 assert.equal(c.population,110);assert.equal(c.development.growth,179);
 c.development.improvements.housing++;c.development.capacity+=25;c.development.lastProject=n.time;
 assert.equal(pass(n,1).civilianSettlements.town.population,111);
});
test('occupation or destruction interrupts growth and empty sites cannot spontaneously repopulate',()=>{
 const s=pass(town(),179);s.organisations.army={};s.militaryFronts={f:{location:'town',owner:'army'}};
 const c=pass(s,15).civilianSettlements.town;
 assert.equal(c.development.growth,0);assert.equal(c.development.prosperity,85);
 delete s.militaryFronts;s.civilianSettlements.town.infrastructure=50;
 assert.equal(pass(s,2).civilianSettlements.town.development.prosperity,98);
 const r=s.civilianSettlements.town;r.deceased=100;r.resident=0;
 const x=pass(s,10000).civilianSettlements.town;assert.equal(x.resident,0);assert.equal(x.deceased,100);
});
test('shortages displace residents, keep mouths to feed and never kill or duplicate an anonymous resident',()=>{
 const s=town(100,5);
 assert.equal(displacementDay(s,'town',5),40);assert.equal(displacementDay(s,'town',10),70);
 assert.equal(displacementDay(s,'town',101),Infinity);
 const n=pass(s,40),c=n.civilianSettlements.town;
 assert.equal(c.resident,95);assert.equal(c.displaced,5);assert.equal(c.development.uprooted,5);
 assert.equal(c.deceased,undefined);assert.equal(dailyCivilian(c).need,10);
 const r=compare(s,156).civilianSettlements.town;
 assert.equal(r.resident+r.displaced,100);assert.equal(r.displaced,r.development.uprooted);assert.equal(r.development.prosperity,0);
 const exhausted=pass(s,1000000000).civilianSettlements.town;
 assert.equal(exhausted.displaced,100);assert.equal(exhausted.development.hunger,0);
});
test('a truly fed day interrupts a shortage before the next loss of homes',()=>{
 const n=pass(town(100,5),39);assert.equal(n.civilianSettlements.town.development.hunger,29);
 n.goods.stocks.town.grain=5;
 assert.equal(displacementDay(n,'town',1),31);
 assert.equal(pass(n,30).civilianSettlements.town.displaced,0);
 assert.equal(pass(n,31).civilianSettlements.town.displaced,5);
});
test('military and event forecasts agree with elapsed days and never mutate the source or its actors',()=>{
 const s=pass(town(109),179),initial=structuredClone(s),n=pass(s,4);
 const projection=projectedMilitary(s,day*4);
 assert.deepEqual(projection.civilianSettlements,n.civilianSettlements);
 assert.equal(civilianReserveAfter(s,'town',4),n.goods.stocks.town.grain);
 assert.equal(n.goods.stocks.town.grain-s.goods.stocks.town.grain,98+3*99);
 assert.deepEqual(n.actors,s.actors);assert.deepEqual(s,initial);
});
test('the first newly displaced household can trigger a local resettlement call on its exact day',()=>{
 const s=town(100,5);
 s.targets.aid={location:'town',context:{uses:1},warfare:{kind:'resettle'}};
 s.worldEventLaws={homes:{name:'Housing',location:'town',settlement:'town',fact:'homes',response:'aid',condition:'displacement',threshold:6,duration:day}};
 assert.equal(localEventBoundary(s,'visitor',90*day),Infinity);
 assert.equal(nextWorldEventBoundary(s,90*day),70*day);
 s.actors.visitor.location='town';s.actors.visitor.knowledge.push('homes');
 assert.equal(localEventBoundary(s,'visitor',90*day),70*day);
 const n=pass(s,70);n.time=70*day;
 advanceEvents(n,{intent:'wait',actorId:'visitor'},{});
 assert.equal(n.worldEvents.homes.openedAt,70*day);assert.equal(n.worldEvents.homes.openingDisplaced,10);
});
test('growth can bring forward a provision call recovery or prevent a delayed opening',()=>{
 const s=pass(town(109),179),threshold=s.goods.stocks.town.grain+196;
 s.targets.aid={location:'town',context:{uses:1},warfare:{kind:'relief'}};
 s.worldEventLaws={supply:{name:'Food',location:'town',settlement:'town',fact:'food',response:'aid',condition:'provisions',threshold,duration:10*day}};
 const law=s.worldEventLaws.supply;
 law.notBefore=181*day;
 assert.equal(nextWorldEventBoundary(s,190*day),Infinity);
 delete law.notBefore;
 advanceEvents(s,{intent:'wait',actorId:'visitor'},{});
 assert.equal(s.worldEvents.supply.status,'open');
 assert.equal(nextWorldEventBoundary(s,190*day),181*day);
});
test('legacy settlements retain their original supply law, new ones catch up only their own elapsed days',()=>{
 const legacy=pass(town(100,5,false),99).civilianSettlements.town;
 assert.equal(legacy.resident,100);assert.equal(legacy.shortageDays,89);assert.equal(legacy.development,undefined);
 const s=town();add(s,'new');
 const n=pass(s,180,new Set(['new']));
 assert.deepEqual(n.civilianSettlements.town,s.civilianSettlements.town);
 assert.equal(n.civilianSettlements.new.development.born,1);
});
test('voluntary migration respects available housing and emergency assistance remains possible',()=>{
 const s=town();add(s,'refuge');s.actors.visitor.location='town';
 s.worldScopes={region:{kind:'region',locations:['town','refuge'],parent:'world'}};
 s.targets.road={location:'town',travel:{to:'refuge',seconds:300,cost:0,requires:[]}};
 const t={location:'town',context:{actorId:'visitor',seconds:300,cost:0,uses:1,requiresKnowledge:['law']},
  warfare:{kind:'relocate-residents',org:'union',destinationOrg:'union',settlement:'town',destination:'refuge',count:11,route:'road'}};
 const quote=()=>prepareCivilian(s,{actorId:'visitor'},t);
 assert.equal(quote().reason,'civilian-capability');
 t.warfare.count=10;assert.equal(quote().food,1);
 t.warfare.count=11;t.warfare.kind='relocate-displaced';
 s.civilianSettlements.town.resident-=11;s.civilianSettlements.town.displaced+=11;
 assert.equal(quote().food,2);
});
test('small communities can feed their first extra resident without preserving all former surplus',()=>{
 const s=town(110,33),n=compare(s,180);
 assert.equal(n.civilianSettlements.town.resident,111);
 const c=town(1,100);assert.equal(pass(c,360).civilianSettlements.town.population,1);
});
