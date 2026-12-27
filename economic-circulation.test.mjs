import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {marketPrice,prepareTrade} from './goods.mjs';
import {compactScene} from './gm-turn.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {settleCirculation,validateCirculation} from './economic-circulation.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'case-'+s.revision});
const gm=(s,inputs)=>({...scope(s),intent:'gm-register',inputs});
const act=(s,intent,targetId)=>({...scope(s),actorId:'a',intent,targetId});
const resolve=(s,q)=>resolveCurrent(s,q,q.inputs?'gm':'player');
const step=(s,q)=>{
 const out=resolve(s,q);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);
 return out.state;
};
const total=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
function opening(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Worker');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 const shop=name=>({kind:'market',name,summary:name,links:[{kind:'entity',id:'yard'}],revision:0});
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'The yard',revision:0,links:[]},baker:shop('Baker'),mill:shop('Mill')},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:16,baker:10,mill:2}};
 s.goods={items:{roll:{name:'Roll',kind:'food'},grain:{name:'Grain',kind:'food'}},
  recipes:{bake:{inputs:{grain:2},outputs:{roll:4},tools:{},failure:{}}},stocks:{a:{},baker:{roll:4},mill:{grain:6}}};
 const shopfront=(vendor,item,quantity,price)=>({location:'yard',progress:0,goods:{kind:'buy',item,quantity,vendor,price,uses:4,dc:0,cost:0,seconds:30}});
 s.targets.roll=shopfront('baker','roll',1,1);s.targets.grain=shopfront('mill','grain',2,2);
 validate(s);return s;
}
const activate={economicExpansion:{version:1},supplyOrders:{roll:{source:'grain',recipe:'bake'}}};
function enabled(){const s=opening();return step(s,gm(s,activate));}

test('prospective adoption is authenticated, additive, exact-once and requires copper',()=>{
 const s=opening(),q=gm(s,activate);
 assert.equal(resolveCurrent(s,q,'player').state,s);
 const n=step(s,q);assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);
 for(const key of ['actors','goods','world'])assert.deepEqual(n[key],s[key]);
 for(const [key,t] of Object.entries(s.targets))assert.deepEqual(n.targets[key],t);
 assert.deepEqual(n.economy.balances,s.economy.balances);
 const restored=decodeCurrent(JSON.stringify(n),n.campaignId);
 assert.equal(resolve(restored,q).state,restored);
 assert.equal(resolve(n,gm(n,activate)).state,n);
 delete s.economy.currencyUnit;assert.equal(resolve(s,gm(s,activate)).state,s);
});
test('a real shift converts paid local wholesale stock into retail stock with no duplication or random roll',()=>{
 let s=enabled();const coins=total(s),rng=s.rng;
 for(let i=0;i<4;i++)s=step(s,act(s,'buy','roll'));
 assert.equal(s.goods.stocks.baker.roll,undefined);
 assert.equal(resolve(s,act(s,'buy','roll')).state,s);
 const pay=act(s,'work','casual-shift-baker'),n=step(s,pay);
 assert.equal(n.time,3720);assert.equal(n.rng,rng);assert.equal(n.actors.a.living.health.stamina,70);
 assert.equal(n.economy.balances.a,s.economy.balances.a+1);
 assert.equal(n.economy.balances.mill,s.economy.balances.mill+2);
 assert.equal(n.economy.balances.baker,s.economy.balances.baker-3);
 assert.equal(n.goods.stocks.mill.grain,4);assert.deepEqual(n.goods.stocks.baker,{roll:4});
 assert.equal(n.economy.circulation.books.baker.payroll,1);
 assert.equal(n.economy.circulation.books.baker.purchases,2);
 assert.equal(total(n),coins);assert.equal(n.history[pay.requestId].result.roll,null);
 assert.equal(resolve(n,pay).state,n);
 const m=step(n,act(n,'buy','roll'));assert.equal(total(m),coins);assert.equal(m.goods.stocks.baker.roll,3);
});
test('supply shortfall, protected inputs and distant or incompatible suppliers never create stock',()=>{
 for(const alter of [s=>s.targets.grain.location='away',s=>s.targets.grain.secret='unavailable',s=>s.goods.recipes.bake.inputs.grain=1,s=>s.goods.recipes.bake.manual='fact-private']){
  const s=opening();alter(s);assert.throws(()=>validateCirculationFixture(s));
 }
 const s=enabled();delete s.goods.stocks.baker.roll;delete s.goods.stocks.mill.grain;
 const n=step(s,act(s,'work','casual-shift-baker'));
 assert.equal(n.goods.stocks.baker.roll,undefined);
 assert.equal(n.economy.balances.baker,9);assert.equal(n.economy.balances.mill,2);
 function validateCirculationFixture(s){
  s.economy.circulation={version:1,stallDutyPercent:5,retail:{roll:{stockTarget:4}},orders:activate.supplyOrders,books:{}};
  validateCirculation(s);
 }
});
test('district duty carries sub-copper revenue, preserves customer price and never takes from a protected fund',()=>{
 const s=enabled(),n=structuredClone(s);
 n.civilianSettlements={town:{location:'yard',resident:80,fiscal:{reserveCoins:1,levyPercent:10,dailyCap:1}}};
 n.economy.balances.town=4;n.economy.militaryFunds={town:8};const q=act(s,'buy','roll');
 function trade(c){
  n.economy.balances.baker+=c;
  settleCirculation(s,n,q,n.targets.roll,true,{coinDelta:-c});
 }
 trade(19);assert.equal(n.economy.balances.town,4);trade(1);
 assert.equal(n.economy.balances.town,5);assert.equal(n.economy.balances.baker,29);
 assert.equal(n.economy.balances.a,16);assert.equal(n.economy.militaryFunds.town,8);
 assert.equal(n.economy.circulation.books.baker.duties,1);
});
test('new public offers join the same market; private finances and hidden jobs never enter the personal panel',()=>{
 let s=enabled();const extra=structuredClone(s.targets.roll);extra.goods.price=2;
 s=step(s,gm(s,{targets:{extra,hidden:{...extra,secret:'unlisted'}}}));
 assert.ok(s.economy.circulation.retail.extra);assert.equal(s.economy.circulation.retail.hidden,undefined);
 const v=compactScene(s,'a',{records:['economy']});
 const panel=v.status.windows.find(w=>w.kind==='economy');
 assert.equal(panel.rows[0].value,'16 copper');assert.equal(panel.sections[0].rows.length,2);
 assert.equal(panel.sections[1].rows.length,3);
 assert.doesNotMatch(JSON.stringify(panel),/books|payroll|hidden|unlisted/);
 assert.ok(inspectLocalActions(s,'a','player').options.find(x=>x.name==='Market assistance · Baker'));
});
test('a local quote can exceed the purse while the seller still has stock',()=>{
 const s=enabled(),lot=s.targets.grain.goods;
 s.economy.balances.a=1;validate(s);
 const before=JSON.stringify(s),quote=compactScene(s,'a',{records:['economy']});
 assert.match(quote.gmGuide,/unaffordable offers/);
 assert.match(quote.gmGuide,/full local total and quantity available/);
 assert.doesNotMatch(JSON.stringify(quote.status),/gmGuide|unaffordable offers/);
 assert.equal(inspectLocalActions(s,'a','player').options.some(x=>x.targetId==='grain'),false);
 assert.equal(marketPrice(s,lot),2);assert.equal(lot.quantity,2);
 assert.equal(s.goods.stocks.mill.grain,6);
 assert.equal(prepareTrade(s,'a',lot).reason,'funds');
 assert.equal(JSON.stringify(s),before);
 const empty=structuredClone(s);
 delete empty.goods.stocks.mill.grain;validate(empty);
 assert.equal(prepareTrade(empty,'a',lot).reason,'stock');
 assert.equal(compactScene(empty,'a',{scene:'dialogue'}).gmGuide,quote.gmGuide);
});
test('a completed public food bundle leaves a separate serving on sale while the order stays spent',()=>{
 const s=opening();Object.assign(s.targets.roll.goods,{quantity:2,price:2,uses:1});
 const a=step(s,gm(s,{economicExpansion:{version:1}}));
 const q=act(a,'buy','roll'),b=step(a,q);
 assert.equal(b.targets.roll.goods.uses,0);assert.equal(b.targets.roll.progress,1);
 const keys=Object.keys(b.economy.circulation.retail).filter(id=>b.targets[id].goods.item==='roll');
 assert.equal(keys.length,1);assert.notEqual(keys[0],'roll');
 assert.equal(b.economy.circulation.books.baker.revenue,2);
 assert.equal(b.goods.stocks.baker.roll,2);assert.equal(b.targets[keys[0]].goods.quantity,1);
 assert.equal(resolve(b,q).state,b);
 const c=step(b,act(b,'buy',keys[0]));assert.equal(c.goods.stocks.baker.roll,1);
 assert.equal(c.economy.circulation.books.baker.revenue,3);
 assert.equal(total(c),total(s));
});
test('authored market sales replenish work on their own fixed terms even after lifetime turnover exceeds the purse limit',()=>{
 const s=opening();s.targets.roll.goods.market={location:'yard',stockTarget:4,minPercent:90,maxPercent:120};
 const a=step(s,gm(s,{economicExpansion:{version:1}}));
 a.economy.circulation.books.baker={revenue:Number.MAX_SAFE_INTEGER,purchases:0,duties:0,payroll:0,fraction:0};
 a.targets['casual-shift-baker'].profession.uses=0;
 const b=step(a,act(a,'buy','roll'));
 assert.equal(b.targets.roll.goods.uses,3);assert.equal(b.economy.circulation.retail.roll,undefined);
 assert.equal(b.economy.circulation.books.baker.revenue,'9007199254740992');
 assert.equal(b.targets['casual-shift-baker'].profession.uses,1);
 assert.equal(total(b),total(s));
});
