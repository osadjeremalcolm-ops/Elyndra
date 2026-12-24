import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {installRetail} from './market-circulation.mjs';
import {installWork} from './subsistence-work.mjs';
import {installEnterprises} from './enterprise-finance.mjs';
import {validateGoods,prepareTrade} from './goods.mjs';
import {routeOpen,standingRoute,routeGoals,installRoutes,validateRoutes} from './commercial-freight.mjs';

const offer={freight:{source:'producer',outlet:'retailer',price:5,limit:2,resale:8}};
function town(){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Carrier');
 const place=name=>({kind:'place',name,summary:name,links:[],revision:0});
 const shop=(name,location)=>({kind:'shop',name,summary:name,links:[{kind:'entity',id:location}],revision:0});
 s.world={gm:'gm',entities:{yard:place('Yard'),port:place('Port'),mill:shop('Mill','yard'),baker:shop('Baker','port')},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:20,mill:10,baker:30},professions:{},
  circulation:{version:1,stallDutyPercent:5,retail:{},orders:{},books:{}}};
 s.goods={items:{grain:{name:'Grain',kind:'food'},rice:{name:'Rice',kind:'food'}},
  recipes:{},stocks:{mill:{grain:4},baker:{rice:3},a:{}}};
 const counter=(location,vendor,item)=>({location,progress:0,goods:{kind:'buy',vendor,item,quantity:2,price:3,cost:0,dc:0,seconds:30,uses:4}});
 s.targets.producer=counter('yard','mill','grain');s.targets.retailer=counter('port','baker','rice');
 s.targets.road={location:'yard',travel:{to:'port',seconds:3600,cost:0,requires:['walk']},progress:0};
 installRetail(s);installWork(s);installEnterprises(s,{version:1});return s;
}
function order(){
 const s=town(),balances=structuredClone(s.economy.balances),stock=structuredClone(s.goods.stocks);
 assert.deepEqual(installRoutes(s,offer),['freight','freight-retail']);
 assert.deepEqual(s.economy.balances,balances);assert.deepEqual(s.goods.stocks,stock);
 validateRoutes(s);validateGoods(s);
 return s;
}
const request=(s,intent,targetId)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'lot-'+s.revision,actorId:'a',intent,targetId});
function step(s,q){
 const out=resolveCurrent(s,q,'player');assert.equal(out.result.status,'committed',out.result.reason);
 validate(out.state);return out.state;
}

test('regional cargo needs a real purchase, movement and delivery before resale or pay',()=>{
 const s=order();validate(s);assert.equal(standingRoute(s,'freight-retail'),true);
 const b=step(s,request(s,'buy','producer'));assert.equal(b.goods.stocks.a.grain,2);
 assert.equal(resolveCurrent(b,request(b,'sell','freight'),'player').state,b);
 const arrival=step(b,request(b,'move','road'));
 assert.equal(arrival.time,3630);assert.equal(arrival.goods.stocks.baker.grain,undefined);
 assert.equal(resolveCurrent(arrival,request(arrival,'buy','freight-retail'),'player').state,arrival);
 const q=request(arrival,'sell','freight'),n=step(arrival,q);
 assert.equal(n.economy.balances.a,22);assert.equal(n.economy.balances.baker,25);
 assert.equal(n.goods.stocks.baker.grain,2);assert.equal(n.goods.stocks.a.grain,undefined);
 assert.equal(n.economy.circulation.books.baker.purchases,5);
 assert.equal(resolveCurrent(n,q,'player').state,n);
 assert.equal(routeOpen(n,n.targets.freight.goods),false);
 const r=step(n,request(n,'buy','freight-retail'));assert.equal(r.goods.stocks.a.grain,2);
 assert.equal(routeOpen(r,r.targets.freight.goods),true);
 const final=step(r,request(r,'sell','freight'));
 assert.ok(final.economy.balances.a<n.economy.balances.a);
 assert.equal(Object.values(final.economy.balances).reduce((a,b)=>a+b,0),60);
 assert.equal(final.goods.stocks.mill.grain+final.goods.stocks.baker.grain,4);
 assert.equal(final.targets.freight.goods.uses,1);assert.equal(final.targets.freight.progress,2);
});
test('orders reject undisclosed terms, special stock, duplicate local buyers and disconnected roads atomically',()=>{
 for(const alter of [
  s=>s.targets.producer.secret=true,s=>s.targets.producer.goods.requiresKnowledge=['sealed'],
  s=>s.goods.items.grain.appraisal={},s=>s.goods.items.grain.creationRecord={},
  s=>s.targets.road.travel.concealed=true,s=>delete s.targets.road,
  s=>s.targets.retailer.goods.item='grain',s=>s.organisations={mill:{}},
  s=>delete s.economy.circulation.enterprises.firms.mill]){
  const s=town();alter(s);assert.throws(()=>installRoutes(s,offer));
  assert.deepEqual(s.economy.circulation.enterprises.routes,{});assert.ok(!s.targets.freight);
 }
 const s=town();assert.throws(()=>installRoutes(s,{...offer,duplicate:offer.freight}));
 assert.ok(!s.targets.freight);
 const r=order();r.targets.freight.goods.price++;assert.throws(()=>validateRoutes(r));
});
test('industrial bids honour payroll, useful future work, existing stocks and lower local offers',()=>{
 const s=town();const {resale,...industrial}=offer.freight;
 installRoutes(s,{freight:industrial});assert.ok(!s.targets['freight-retail']);
 const bid=s.targets.freight.goods;
 assert.ok(routeOpen(s,bid));
 s.goods.stocks.a.grain=2;
 assert.equal(prepareTrade(s,'a',bid).reason,undefined);
 s.economy.balances.baker=12;assert.equal(prepareTrade(s,'a',bid).reason,'market-demand');
 s.economy.balances.baker=30;
 s.targets.local={...s.targets.producer,location:'port'};assert.equal(routeOpen(s,bid),false);
 delete s.targets.local;
 s.economy.circulation.enterprises.production.bake={recipe:'rolls'};
 s.goods.recipes.rolls={inputs:{grain:1}};s.targets.bake={profession:{employer:'baker',uses:2}};
 assert.ok(routeOpen(s,bid));
 s.targets.bake.profession.uses=1;assert.equal(routeOpen(s,bid),false);
 assert.equal(routeOpen(s,s.targets.producer.goods),true);
});
test('a merchant weighs disclosed routes without remote stock, free movement or spending protected reserves',()=>{
 const s=order(),a=s.actors.a;
 a.controller='world';a.agency={goals:[],livelihood:{coinReserve:2,stock:{},commerce:[{buy:'producer',margin:2}],opportunities:{producer:'road-news'}}};
 assert.deepEqual(routeGoals(s,'a'),[]);
 a.knowledge.push('road-news');assert.equal(routeGoals(s,'a')[0].intent,'buy');
 s.economy.balances.a=4;assert.deepEqual(routeGoals(s,'a'),[]);
 s.goods.stocks.a.grain=2;
 assert.equal(routeGoals(s,'a')[0].targetId,'freight');
 s.economy.balances.baker=0;assert.equal(routeGoals(s,'a')[0].intent,'sell');
 a.location='port';assert.deepEqual(routeGoals(s,'a'),[]);
 s.economy.balances.baker=30;a.agency.livelihood.stock.grain=1;assert.deepEqual(routeGoals(s,'a'),[]);
});
