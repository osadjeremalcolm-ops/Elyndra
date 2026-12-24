import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareProfession,applyProfession} from './professions.mjs';
import {installProduction,validateProduction,produceAtWork} from './business-production.mjs';

function yard(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Worker');
 const place=(kind,name,links=[])=>({kind,name,summary:name,links,revision:0});
 s.world={gm:'gm',entities:{yard:place('place','Yard'),forge:place('site','Forge',[{kind:'entity',id:'yard'}])},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,forge:30},professions:{
  smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Worker'}]}}};
 s.goods={items:{steel:{name:'Steel',kind:'material'},pins:{name:'Pins',kind:'material'},
  hammer:{name:'Hammer',kind:'tool',functionalProperties:{'durability-max':2,'durability-wear':1}}},
  stocks:{a:{},forge:{steel:4,hammer:1}},
  recipes:{batch:{inputs:{steel:2},outputs:{pins:4},tools:{hammer:1},failure:{}}}};
 s.targets.press={location:'yard',progress:0,profession:{kind:'work',employer:'forge',profession:'smith',skill:'forging',
  fee:0,wage:2,minimumCP:0,cp:1,reputation:0,requiresSkills:[],requiresQualifications:[],cost:0,seconds:1200,uses:4,dc:1}};
 s.targets.counter={location:'yard',progress:0,goods:{kind:'buy',item:'pins',vendor:'forge',price:1,quantity:1,cost:0,seconds:30,uses:8,dc:0}};
 validate(s);return s;
}
const orders={press:{recipe:'batch',limit:8}};
function workshop(){
 const s=yard();
 s.economy.circulation={enterprises:{firms:{forge:{}},production:{}}};
 return s;
}
const q={actorId:'a',targetId:'press',intent:'work'};
function shift(s){
 const n=structuredClone(s),plan=prepareProfession(s,s.actors.a,s.targets.press,q);
 assert.equal(plan.reason,undefined);applyProfession(n,q,plan,true);
 return n;
}
test('an established worker converts only business materials and uses a real tool once per shift',()=>{
 const s=workshop();installProduction(s,orders);validateProduction(s);
 const n=shift(s);
 assert.deepEqual(produceAtWork(s,n,q),{item:'pins',quantity:4});
 assert.deepEqual(n.goods.stocks.forge,{steel:2,hammer:1,pins:4});
 assert.deepEqual(n.goods.stocks.a,{});
 assert.deepEqual(n.economy.balances,{a:2,forge:28});
 assert.equal(n.goods.wear.hammer,1);
 const once=structuredClone(n);
 produceAtWork(s,n,q);
 assert.deepEqual(n,once);assert.equal(s.goods.stocks.forge.steel,4);
 const last=shift(n);produceAtWork(n,last,q);
 assert.deepEqual(last.goods.stocks.forge,{hammer:1,pins:8});assert.equal(last.goods.wear.hammer,2);
});
test('missing know-how, private inventory, broken tools and a full shelf cannot supply industrial batches',()=>{
 const alterations=[
  s=>{s.goods.recipes.batch.manual='fact-process';},
  s=>{s.goods.recipes.batch.credential={profession:'smith',qualification:'master'};},
  s=>{s.goods.stocks.forge.steel=1;s.goods.stocks.a.steel=5;},
  s=>{delete s.goods.stocks.forge.hammer;s.goods.stocks.a.hammer=1;},
  s=>{s.goods.wear={hammer:2};},
  s=>{s.goods.stocks.forge.pins=5;}
 ];
 for(const alter of alterations){
  const s=workshop();alter(s);installProduction(s,orders);
  const n=shift(s);assert.equal(produceAtWork(s,n,q),undefined);
  assert.deepEqual(n.goods,s.goods);assert.equal(n.economy.balances.a,2);
 }
});
test('an industrial order cannot bind hidden, institutional, helper, unpaid or individual-design work',()=>{
 for(const alter of [
  s=>s.targets.press.secret=true,s=>s.targets.press.profession.supportFor='counter',
  s=>s.targets.press.profession.wage=0,s=>s.targets.press.location='distant',
  s=>s.goods.recipes.batch.creation={},s=>s.goods.items.pins.creationRecord={},
  s=>s.goods.items.pins.kind='medicine',s=>s.goods.items.steel.appraisal={},
  s=>s.goods.recipes.batch.inputs={},s=>s.goods.recipes.batch.inputs.pins=1,
  s=>s.civilianSettlements={forge:{}},s=>delete s.economy.circulation.enterprises.firms.forge
 ]){
  const s=workshop();alter(s);
  assert.throws(()=>installProduction(s,orders));assert.deepEqual(s.economy.circulation.enterprises.production,{});
 }
 const s=workshop();
 assert.throws(()=>installProduction(s,{press:{recipe:'batch',limit:3}}));
 assert.throws(()=>installProduction(s,{...orders,other:orders.press}));
 installProduction(s,orders);assert.throws(()=>installProduction(s,orders));
 s.economy.circulation.enterprises.production.press.recipe='lost';assert.throws(()=>validateProduction(s));
});
test('the paid work transaction, resale and replay settle one industrial batch once',()=>{
 const initial=yard();
 const step=(s,intent,targetId,inputs)=>{
  const q={requestId:'production-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
   expectedRevision:s.revision,intent,...(inputs?{inputs}:{actorId:'a',targetId})};
  const principal=inputs?'gm':'player',out=resolveCurrent(s,q,principal);
  assert.equal(out.result.status,'committed',out.result.reason);
  validate(out.state);
  assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
  return out.state;
 };
 const s=step(initial,'gm-register',undefined,{economicExpansion:{version:1},enterpriseExpansion:{version:1},productionOrders:orders});
 assert.equal(s.time,initial.time);assert.deepEqual(s.goods,initial.goods);
 const n=step(s,'work','press');
 assert.equal(n.time,1200);assert.equal(n.economy.balances.a,2);
 assert.deepEqual(n.goods.stocks.forge,{steel:2,hammer:1,pins:4});
 assert.equal(n.economy.circulation.books.forge.payroll,2);
 const end=step(n,'buy','counter');
 assert.deepEqual(end.goods.stocks.a,{pins:1});
 assert.equal(end.goods.stocks.forge.pins,3);assert.equal(end.goods.wear.hammer,1);
 assert.equal(end.economy.balances.a,1);assert.equal(end.economy.balances.forge,29);
 assert.equal(end.economy.circulation.books.forge.revenue,1);
});
test('failed work settles only the existing professional attempt without any hidden batch, tool wear or wage',()=>{
 const s=yard();s.targets.press.profession.dc=20;
 const scope={campaignId:s.campaignId,rulesVersion:s.rulesVersion};
 const enrollment={...scope,requestId:'enroll',expectedRevision:s.revision,intent:'gm-register',
  inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},productionOrders:orders}};
 const opening=resolveCurrent(s,enrollment,'gm').state;
 const work={...scope,...q,requestId:'missed',expectedRevision:opening.revision};
 const {state:n,result}=resolveCurrent(opening,work,'player');
 assert.equal(result.status,'committed',result.reason);assert.equal(result.success,false);
 assert.equal(n.time,1200);assert.equal(n.targets.press.profession.uses,3);
 assert.deepEqual(n.goods,opening.goods);
 assert.deepEqual(n.economy.balances,opening.economy.balances);
 assert.deepEqual(n.economy.circulation.books,opening.economy.circulation.books);
 assert.equal(resolveCurrent(n,work,'player').state,n);validate(n);
});
