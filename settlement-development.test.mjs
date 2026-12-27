import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {gmContext} from './world-registry.mjs';
import {compactScene} from './gm-turn.mjs';
import {marketPrice} from './goods.mjs';
import {advanceCivilians} from './civilian-economy.mjs';
import {districtBalance} from './population-cohorts.mjs';
import {spendEquipmentWear} from './crafted-equipment.mjs';
import {settlementProfile,marketSite,housing,communityAt,housingAvailable} from './settlement-development.mjs';

const request=(s,inputs)=>({campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
 requestId:'district-'+s.revision,intent:'gm-register',inputs});
function register(s,inputs){
 const q=request(s,inputs),r=resolveCurrent(s,q,'gm');
 assert.equal(r.result.status,'committed',r.result.detail);
 const n=JSON.parse(JSON.stringify(r.state));validate(n);
 assert.equal(resolveCurrent(n,q,'gm').state,n);return n;
}
const geography={version:1,provinces:{lowland:{name:'Lowland',sovereign:'council',seat:'yard',locations:['yard','port','farm']}}};
const enable={settlementDevelopment:{version:1}};
function world(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Walker');
 const entity=(kind,name)=>({kind,name,summary:name,revision:0,links:[]});
 s.world={gm:'gm',facts:{},entities:{yard:entity('village','Ford'),farm:entity('site','Farm'),
  quarter:entity('settlement','Mill District'),port:entity('city','Harbour'),council:entity('guild','Council'),shop:entity('market','Exchange')}};
 s.organisations={council:{entryRole:'member',roles:{member:{title:'Member',rank:0,permissions:[]},
  head:{title:'Head',rank:1,permissions:['appoint']}},members:{a:{role:'head',joinedAt:0,standing:0}},objectives:{},open:true}};
 s.economy={currencyUnit:'copper',balances:{a:1,council:5,quarter:10,shop:10},professions:{}};
 s.goods={items:{food:{name:'Bread',kind:'food'}},recipes:{},stocks:{a:{},council:{},quarter:{food:60},shop:{food:5}}};
 s.civilianSettlements={quarter:{location:'yard',name:'Mill District',founder:'council',food:'food',
  population:120,resident:120,allocated:0,displaced:0,storage:240,productivity:30,infrastructure:100,
  stability:80,shortageDays:0,revision:0}};
 const road=to=>({location:'yard',progress:0,travel:{to,seconds:90,cost:0,requires:['walk']}});
 s.targets.road=road('port');s.targets.lane=road('farm');
 validate(s);return s;
}
const surveyed=()=>register(world(),{politicalGeography:geography});
const enabled=()=>register(surveyed(),enable);
test('development is prospective, GM-only, replayable and valid for districts without a fiscal charter',()=>{
 const initial=world(),s=surveyed();
 assert.equal(resolveCurrent(initial,request(initial,enable),'gm').state,initial);
 assert.equal(resolveCurrent(s,request(s,enable),'player').state,s);
 for(const x of [{version:2},{version:1,freeHousing:900},null,{}]){
  assert.equal(resolveCurrent(s,request(s,{settlementDevelopment:x}),'gm').state,s);
 }
 assert.equal(settlementProfile(s,'yard'),undefined);
 const n=register(s,enable);assert.equal(resolveCurrent(n,request(n,enable),'gm').state,n);
 for(const k of ['actors','time','economy','goods','rng','politicalGeography'])assert.deepEqual(n[k],s[k]);
 assert.equal(communityAt(n,'yard'),'quarter');assert.equal(gmContext(n,'gm','a').community.service,'village');
 assert.equal(n.civilianSettlements.quarter.development.capacity,132);
 for(const mutation of [{prosperity:-1},{growth:180},{hunger:30},{born:-2},{capacity:140},{initial:0},{credit:100}]){
  const c=structuredClone(n);Object.assign(c.civilianSettlements.quarter.development,mutation);
  assert.throws(()=>validate(c));
 }
 const old=structuredClone(n);delete old.settlementDevelopment;assert.throws(()=>validate(old));
 const missing=structuredClone(n);delete missing.civilianSettlements.quarter.development;assert.throws(()=>validate(missing));
});
test('a city without a census never acquires a fictitious population or funds',()=>{
 const s=enabled();
 assert.deepEqual(settlementProfile(s,'port'),{kind:'city',roads:0,outlets:0});
 assert.equal(settlementProfile(s,'farm'),undefined);
 const show=(actorId,selection)=>compactScene(s,actorId,selection).status.windows;
 assert.ok(show('a',{records:['settlement']}).some(w=>w.kind==='settlement'&&w.title==='Mill District'));
 for(const scene of ['dialogue','ordinary'])assert.ok(!show('a',{scene}).some(w=>w.kind==='settlement'));
 s.actors.a.location='port';
 const port=show('a',{records:['settlement']})[0];
 assert.doesNotMatch(JSON.stringify(port),/Resident civilians|Housing places|Mill District|council/);
 assert.equal(s.civilianSettlements.port,undefined);
});
test('a square moderates actual scarcity on both sides of trade without altering ordinary prices or terms',()=>{
 const s=enabled(),d=s.civilianSettlements.quarter.development;
 const quote={kind:'buy',vendor:'shop',item:'food',quantity:1,price:100,market:{location:'yard',stockTarget:10,minPercent:70,maxPercent:190}};
 assert.equal(marketPrice(s,quote),150);
 d.improvements.market=1;d.lastProject=s.time;d.prosperity=75;validate(s);
 assert.equal(settlementProfile(s,'yard').service,'market town');
 assert.equal(marketPrice(s,quote),140);
 assert.equal(marketPrice(s,{...quote,kind:'sell'}),130);
 s.goods.stocks.shop.food=4;assert.equal(marketPrice(s,{...quote,kind:'sell'}),140);
 assert.equal(marketPrice(s,{...quote,market:undefined}),100);
 assert.equal(marketPrice(s,quote,'upper'),190);
 s.goods.stocks.shop.food=10;assert.equal(marketPrice(s,quote),100);
 s.goods.stocks.shop.food=5;s.targets.road.secret=true;s.targets.lane.travel.knowledge='private';
 assert.equal(settlementProfile(s,'yard').roads,0);assert.equal(marketPrice(s,quote),150);
});
test('sustained urban services require investment and connectivity and can lapse independently of legal title',()=>{
 const s=enabled(),c=s.civilianSettlements.quarter,d=c.development;
 c.resident=c.population=2200;d.initial=2200;d.capacity=housing(d.initial,1);
 d.improvements={market:1,housing:1,irrigation:1,granary:0};d.lastProject=s.time;d.prosperity=90;validate(s);
 const profile=()=>settlementProfile(s,'yard');
 assert.equal(profile().service,'city');assert.equal(profile().relief,15);
 s.targets.lane.secret=true;assert.equal(profile().service,'market town');
 c.infrastructure=20;assert.equal(profile().condition,'in decline');assert.equal(profile().relief,0);
 c.resident=0;c.displaced=2200;assert.equal(profile().service,'refuge');
 c.displaced=0;c.deceased=2200;assert.equal(profile().service,'vacant');
 assert.equal(s.world.entities.yard.kind,'village');assert.deepEqual(s.politicalGeography.provinces,geography.provinces);
});
test('private listings, unavailable stock and closed roads never qualify as public trade',()=>{
 const s=enabled(),loc='yard';
 s.economy.circulation={retail:{stall:{}}};
 const t=s.targets.stall={location:loc,progress:0,goods:{kind:'buy',item:'food',vendor:'shop',quantity:1,requiresKnowledge:['notice']}};
 s.world.facts.notice={entityId:'shop'};
 assert.equal(marketSite(s,loc,'a'),false);
 s.actors.a.knowledge.push('notice');assert.equal(marketSite(s,loc,'a'),true);
 assert.equal(settlementProfile(s,loc).outlets,0);assert.equal(settlementProfile(s,loc,'a').outlets,1);
 t.secret=true;assert.equal(marketSite(s,loc,'a'),false);
 t.secret=false;s.goods.stocks.shop.food=0;assert.equal(marketSite(s,loc,'a'),false);
 s.goods.stocks.shop.food=1;s.targets.road.secret=true;s.targets.lane.secret=true;
 assert.equal(marketSite(s,loc,'a'),false);
});

// District calculations consume the same fixed item and wear as the workshop.
function building(s,key,service,units,location='yard',access='public',district='quarter'){
 s.architecture??={};
 s.goods.recipes[key]={creation:{facility:{access,durability:{property:'strength',divisor:1,wear:1},
  architecture:{district,service,units}}}};
 s.goods.items[key]={kind:'building',creationRecord:{design:key,properties:{strength:10},facility:{location}}};
}
test('only usable local public homes affect free places, migration and the next generation',()=>{
 const s=enabled(),c=s.civilianSettlements.quarter,d=c.development;
 c.resident=c.population=d.capacity;d.growth=179;
 building(s,'private','housing',30,'yard','private');
 building(s,'remote','housing',20,'port');
 building(s,'other','housing',40,'yard','public','absent');
 assert.equal(housingAvailable(c,1,s),false);
 building(s,'terrace','housing',8);
 const profile=()=>settlementProfile(s,'yard');
 assert.equal(profile().capacity,140);assert.equal(profile().room,8);
 assert.equal(housingAvailable(c,8,s),true);assert.equal(housingAvailable(c,9,s),false);
 const tomorrow=()=>{
  const n=structuredClone(s);n.time+=86400;n.revision++;
  advanceCivilians(s,n);return n.civilianSettlements.quarter;
 };
 assert.equal(tomorrow().resident,133);
 spendEquipmentWear(s,{item:'terrace',wear:6});
 assert.equal(profile().room,3);assert.equal(housingAvailable(c,4,s),false);
 assert.equal(districtBalance(c,false,s).freeHomes,3);
 spendEquipmentWear(s,{item:'terrace',wear:4});
 assert.equal(profile().architecture,undefined);
 assert.equal(tomorrow().resident,132);
 assert.equal(d.capacity,132);assert.equal(d.improvements.housing,0);
});

test('a supplied market hall and two substantial improvements unlock city services only while usable',()=>{
 const s=enabled(),c=s.civilianSettlements.quarter,d=c.development;
 c.resident=c.population=d.initial=2200;d.capacity=housing(d.initial,0);d.prosperity=90;
 const profile=()=>settlementProfile(s,'yard');
 const quote={kind:'buy',vendor:'shop',item:'food',quantity:1,price:100,market:{location:'yard',stockTarget:10,minPercent:70,maxPercent:190}};
 building(s,'hall','market',5);building(s,'steps','works',3);
 assert.equal(profile().service,'village');
 s.economy.circulation={retail:{stall:{}}};
 s.targets.stall={location:'yard',progress:0,goods:{kind:'buy',item:'food',vendor:'shop',quantity:1}};
 building(s,'row','housing',5);
 assert.equal(profile().service,'market town');
 assert.equal(marketPrice(s,quote),140);
 building(s,'quay','works',8);
 assert.equal(profile().service,'city');
 assert.deepEqual(profile().architecture,{places:5,markets:1,improvements:2});
 assert.equal(marketPrice(s,quote),135);
 s.targets.lane.secret=true;assert.equal(profile().service,'market town');delete s.targets.lane.secret;
 s.goods.stocks.shop.food=0;assert.equal(profile().service,'village');s.goods.stocks.shop.food=5;
 spendEquipmentWear(s,{item:'quay',wear:6});
 assert.equal(profile().service,'market town');
 spendEquipmentWear(s,{item:'hall',wear:1});
 assert.equal(profile().service,'village');assert.equal(marketPrice(s,quote),150);
 assert.deepEqual(d.improvements,{housing:0,market:0,irrigation:0,granary:0});
 assert.equal(s.world.entities.yard.kind,'village');
});
