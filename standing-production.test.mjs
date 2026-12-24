import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {spendingPower} from './economic-circulation.mjs';
import {workshopGoals} from './subsistence-work.mjs';
import {additionalCargo,freightNotices} from './commercial-freight.mjs';

function shop(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Smith');
 const place=(kind,name,location)=>({kind,name,summary:name,links:location?[{kind:'entity',id:location}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:place('place','Yard'),forge:place('shop','Workshop','yard'),
  port:place('place','Port'),store:place('market','Outfitters','port')},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:20,forge:34,store:31},professions:{
  smith:{skills:['rivets'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
 s.goods={items:{steel:{name:'Steel',kind:'material'},pins:{name:'Pins',kind:'material'}},
  stocks:{a:{},forge:{steel:4},store:{steel:4}},recipes:{pins:{inputs:{steel:1},outputs:{pins:2},failure:{},tools:{}}}};
 const counter=(location,vendor,item)=>({location,progress:0,goods:{kind:'buy',vendor,item,price:2,quantity:1,uses:3,cost:0,dc:0,seconds:60}});
 s.targets.stock=counter('yard','forge','steel');s.targets.counter=counter('yard','forge','pins');
 s.targets.destination=counter('port','store','steel');
 s.targets.leave={location:'yard',travel:{to:'port',seconds:1800,cost:0,requires:['walk']},progress:0};
 validate(s);return s;
}
function inputs(){
 return {economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  productionOrders:{job:{recipe:'pins',limit:2}},standingProduction:{job:{counter:'counter',limit:1}},
  tradeRoutes:{export:{source:'counter',outlet:'destination',price:5,resale:6,limit:2}},
  targets:{job:{location:'yard',progress:0,profession:{kind:'work',employer:'forge',profession:'smith',skill:'rivets',
   wage:2,fee:0,minimumCP:0,cp:1,reputation:0,requiresSkills:[],requiresQualifications:[],cost:0,seconds:3600,uses:1,dc:1}}}};
}
const request=(s,intent,targetId,actorId='a')=>({requestId:'standing-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 expectedRevision:s.revision,intent,...(intent==='gm-register'?{inputs:targetId}:{targetId,actorId})});
function step(s,intent,targetId,actorId){
 const q=request(s,intent,targetId,actorId),principal=intent==='gm-register'?'gm':s.actors[q.actorId].controller;
 const out=resolveCurrent(s,q,principal);assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
 assert.equal(Object.values(out.state.economy.balances).reduce((a,b)=>a+b),85);
 return out;
}
const start=()=>step(shop(),'gm-register',inputs()).state;
const work=s=>step(s,'work','job');
const buy=s=>step(s,'buy','counter').state;
test('a sale reopens funded work only after a full batch fits, including restocking after replay',()=>{
 const s=start();assert.equal(s.time,0);assert.equal(s.goods.stocks.forge.pins,undefined);
 const {state:n,result}=work(s);assert.equal(n.time,3600);
 assert.deepEqual(result.occupation.produced,{name:'Pins',quantity:2});
 assert.deepEqual(n.goods.stocks.forge,{steel:3,pins:2});assert.deepEqual(n.goods.stocks.a,{});
 assert.equal(n.economy.balances.a,22);assert.equal(n.targets.job.profession.uses,0);
 const one=buy(n);assert.equal(one.targets.job.profession.uses,0);
 const two=buy(one);assert.equal(two.targets.job.profession.uses,1);
 const again=work(two).state;assert.equal(again.goods.stocks.forge.steel,2);
 assert.equal(again.goods.stocks.a.pins,2);assert.equal(again.economy.circulation.books.forge.payroll,4);
});
test('no stock, full shelves or a cash shortage cannot create an extra paid shift',()=>{
 for(const change of [s=>delete s.goods.stocks.forge.steel,s=>s.goods.stocks.forge.pins=2]){
  const s=start();change(s);validate(s);
  assert.ok(!inspectLocalActions(s,'a','player').options.some(x=>x.targetId==='job'));
  assert.equal(resolveCurrent(s,request(s,'work','job'),'player').state,s);
 }
 const s=work(start()).state;s.economy.balances.a+=s.economy.balances.forge;s.economy.balances.forge=0;
 const n=buy(buy(s));assert.equal(n.targets.job.profession.uses,0);
});
test('only new registered workshop contracts can renew, with a matching public item and employer',()=>{
 for(const edit of [
  (s,x)=>delete x.enterpriseNetworks,(s,x)=>delete x.enterpriseGovernance,
  (s,x)=>x.enterpriseNetworks.pay=9,(s,x)=>x.standingProduction.job.limit=9,
  (s,x)=>x.standingProduction.job.counter='stock',(s,x)=>x.standingProduction.job.counter='destination',
  (s,x)=>{s.targets.job=x.targets.job;delete x.targets.job;}
 ]){
  const s=shop(),x=inputs();edit(s,x);
  const out=resolveCurrent(s,request(s,'gm-register',x),'gm');assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
 }
 const n=start();n.economy.circulation.enterprises.networks.shifts.job.counter='stock';assert.throws(()=>validate(n));
 const s=start();assert.equal(resolveCurrent(s,request(s,'gm-register',{enterpriseNetworks:{version:1}}),'gm').state,s);
});
function professional(s){
 const b=s.actors.b=structuredClone(s.actors.a);
 s.lifecycles={b:{ageSeconds:31*31536000,registeredAt:0}};
 b.career={smith:{cp:1,skills:['rivets'],qualifications:[],reputation:0}};
 b.controller='world';b.agency={personality:{ambition:74,diligence:85,caution:45,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a-=10;
 return b;
}
test('a skilled independent worker can choose real piecework without a personal cash crisis',()=>{
 const s=start(),a=professional(s);validate(s);assert.deepEqual(workshopGoals(s,'a'),[]);
 assert.equal(workshopGoals(s,'b')[0]?.targetId,'job');
 const n=step(s,'npc-turn','b','b').state;
 assert.equal(n.economy.balances.b,12);assert.equal(n.goods.stocks.forge.pins,2);assert.equal(n.goods.stocks.forge.steel,3);
 assert.deepEqual(workshopGoals(n,'b'),[]);a.career.smith.skills=[];assert.deepEqual(workshopGoals(s,'b'),[]);
});
test('freight adverts at the origin expose quoted lots without remote stock information or guaranteed payment',()=>{
 const s=work(start()).state,notice=freightNotices(s,'a');assert.equal(notice.length,1);
 assert.equal(notice[0].buyer,'Outfitters');assert.equal(notice[0].price,5);
 assert.deepEqual(spendingPower(s,'a').freight,notice);
 s.goods.stocks.store.pins=2;assert.deepEqual(freightNotices(s,'a'),notice);
 assert.deepEqual(additionalCargo(s,'a'),[]);
 const b=professional(s);b.knowledge.push('stock-news');
 b.agency.livelihood={commerce:[{buy:'stock',margin:2}],stock:{},opportunities:{stock:'stock-news'},coinReserve:1};
 assert.equal(additionalCargo(s,'b')[0]?.targetId,'counter');
 s.economy.balances.b=2;assert.deepEqual(additionalCargo(s,'b'),[]);
 s.goods.stocks.b.pins=1;assert.deepEqual(additionalCargo(s,'b'),[]);
 b.agency.memory.push({actorId:'b',intent:'buy',outcome:'success',targetId:'counter',time:s.time});
 assert.equal(additionalCargo(s,'b')[0]?.targetId,'export');
 b.location='port';assert.deepEqual(additionalCargo(s,'b'),[]);
});
