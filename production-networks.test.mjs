import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareTrade} from './goods.mjs';
import {installProcurement,validateProcurement,procurementOpen,procurementView,procurementGoals} from './production-networks.mjs';

function towns(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Carrier');
 const site=(kind,name,location)=>({name,kind,summary:name,links:location?[{kind:'entity',id:location}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:site('place','Yard'),port:site('place','Port'),mill:site('shop','Mill','yard'),forge:site('shop','Forge','port')},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:15,mill:15,forge:35},professions:{
  smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Worker'}]}}};
 s.goods={items:{steel:{name:'Steel',kind:'material'},pins:{name:'Pins',kind:'material'},
  hammer:{name:'Hammer',kind:'tool',functionalProperties:{'durability-max':3,'durability-wear':1}}},
  stocks:{a:{},mill:{steel:8},forge:{hammer:1}},
  recipes:{batch:{inputs:{steel:2},outputs:{pins:4},tools:{hammer:1},failure:{}}}};
 const counter=(location,vendor,item)=>({location,progress:0,goods:{kind:'buy',vendor,item,quantity:2,price:2,cost:0,dc:0,seconds:30,uses:6}});
 s.targets.source=counter('yard','mill','steel');s.targets.outlet=counter('port','forge','pins');
 s.targets.press={location:'port',progress:0,profession:{kind:'work',employer:'forge',profession:'smith',skill:'forging',
  fee:0,wage:2,minimumCP:0,cp:1,reputation:0,requiresSkills:[],requiresQualifications:[],cost:0,seconds:1200,uses:4,dc:1}};
 s.targets.road={location:'yard',travel:{to:'port',seconds:3600,cost:0,requires:['walk']},progress:0};
 validate(s);return s;
}
function step(s,intent,targetId,inputs){
 const q={requestId:'net-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  intent,...(inputs?{inputs}:{actorId:'a',targetId})};
 const principal=inputs?'gm':'player',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
 assert.equal(Object.values(out.state.economy.balances).reduce((a,b)=>a+b),65);
 return out.state;
}
const local={job:'press',batches:1,item:'steel',quantity:2,price:4};
const setup={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
 productionOrders:{press:{recipe:'batch',limit:8}}};
function begin(route=false){
 const s=towns(),inputs={...setup,procurementOrders:{bid:route?{job:'press',batches:1}:local}};
 if(route)inputs.tradeRoutes={bid:{source:'source',outlet:'outlet',price:4,limit:6}};
 const n=step(s,'gm-register',undefined,inputs);
 assert.equal(s.time,n.time);assert.deepEqual(n.economy.balances,s.economy.balances);assert.deepEqual(n.goods,s.goods);
 return n;
}
const open=s=>procurementOpen(s,s.targets.bid.goods);
test('a regional input travels with a real carrier, supplies one batch and reopens after paid work',()=>{
 const s=begin(true);
 assert.deepEqual(procurementView(s,'a'),[]);
 const b=step(s,'buy','source');assert.equal(b.goods.stocks.a.steel,2);
 assert.equal(b.goods.stocks.mill.steel,6);
 const at=step(b,'move','road');assert.equal(at.time,3630);
 assert.deepEqual(procurementView(at,'a'),[{targetId:'bid',name:'Forge',item:'Steel',quantity:2,price:4}]);
 const delivered=step(at,'sell','bid');
 assert.deepEqual(delivered.goods.stocks.forge,{hammer:1,steel:2});
 assert.equal(delivered.economy.circulation.books.forge.purchases,4);
 assert.equal(open(delivered),false);
 assert.deepEqual(procurementView(delivered,'a'),[]);
 const produced=step(delivered,'work','press');
 assert.deepEqual(produced.goods.stocks.forge,{hammer:1,pins:4});
 assert.equal(produced.economy.circulation.books.forge.payroll,2);assert.equal(produced.goods.wear.hammer,1);
 assert.equal(open(produced),true);assert.equal(produced.targets.bid.goods.uses,1);
});
test('a local standing order accepts existing inventory up to immediate need and stops at full shelves',()=>{
 const s=begin();s.actors.a.location='port';s.goods.stocks.a.steel=6;
 const delivered=step(s,'sell','bid');
 assert.equal(prepareTrade(delivered,'a',delivered.targets.bid.goods).reason,'market-demand');
 assert.equal(delivered.targets.bid.goods.uses,1);
 const first=step(delivered,'work','press'),second=step(first,'sell','bid'),full=step(second,'work','press');
 assert.equal(full.targets.bid.progress,2);assert.equal(full.goods.stocks.forge.pins,8);
 assert.equal(open(full),false);assert.equal(full.goods.stocks.a.steel,2);
 const less=step(full,'buy','outlet');assert.equal(open(less),false);
 const room=step(less,'buy','outlet');assert.equal(open(room),true);
 const third=step(room,'sell','bid');assert.equal(third.economy.circulation.books.forge.purchases,12);
});
test('funds, tools, local prices, remaining uses and insolvency bound each new order',()=>{
 for(const alter of [
  s=>s.economy.balances.forge=19,s=>s.targets.press.profession.uses=0,
  s=>s.goods.wear={hammer:3},s=>delete s.goods.stocks.forge.hammer,
  s=>s.economy.circulation.enterprises.firms.forge.case={stage:'administration'},
  s=>s.targets.competing={...s.targets.source,location:'port'},
  s=>s.goods.stocks.forge.steel=1]){
  const s=begin();assert.ok(open(s));alter(s);assert.equal(open(s),false);
 }
});
test('registration cannot reuse an unrelated counter, alter a price, or bind a false or duplicate input',()=>{
 const s=step(towns(),'gm-register',undefined,setup);
 for(const changes of [
  {a:local,b:local},{outlet:local},{bad:{...local,job:'outlet'}},{bad:{...local,item:'pins'}},
  {bad:{...local,batches:0}},{bad:{...local,quantity:3}},{bad:{...local,price:-1}},{bad:{...local,duty:1}}]){
  assert.throws(()=>installProcurement(s,changes));assert.deepEqual(s.economy.circulation.enterprises.networks.procurement,{});
  assert.ok(!s.targets.a);
 }
 assert.deepEqual(installProcurement(s,{bid:local}),['bid']);validateProcurement(s);
 s.targets.bid.goods.price++;assert.throws(()=>validateProcurement(s));
 const routed=begin(true);routed.economy.circulation.enterprises.routes.bid.resale=6;
 assert.throws(()=>validateProcurement(routed));
});
test('only a willing local merchant may consider selling held surplus, retaining personal stock and previous promises',()=>{
 const s=begin(),a=s.actors.a;
 s.goods.stocks.a.steel=2;
 a.agency={goals:[],livelihood:{coinReserve:2,stock:{},commerce:[{buy:'source',margin:1}]}};
 assert.deepEqual(procurementGoals(s,'a'),[]);
 a.controller='world';assert.deepEqual(procurementGoals(s,'a'),[]);
 a.location='port';const g=procurementGoals(s,'a')[0];
 assert.equal(g.targetId,'bid');assert.equal(g.intent,'sell');assert.equal(s.goods.stocks.a.steel,2);
 a.agency.livelihood.stock.steel=1;assert.deepEqual(procurementGoals(s,'a'),[]);
 s.goods.stocks.a.steel++;a.agency.goals=[g];assert.deepEqual(procurementGoals(s,'a'),[]);
 a.agency.goals=[];a.controller='player';assert.deepEqual(procurementGoals(s,'a'),[]);
});
test('one use left on a workshop tool limits material purchases to one batch even under a larger contract',()=>{
 const s=step(towns(),'gm-register',undefined,{...setup,procurementOrders:{bid:{...local,batches:2}}});
 s.goods.stocks.forge.steel=2;assert.ok(open(s));
 s.goods.wear={hammer:2};assert.equal(open(s),false);
 delete s.goods.stocks.forge.steel;assert.ok(open(s));
 s.goods.wear.hammer=3;assert.equal(open(s),false);
});
