import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {marketPrice,prepareGoods,applyGoods,validateGoods} from './goods.mjs';
import {installRetail,validateRetail} from './market-circulation.mjs';

const offer=(o={})=>({location:'yard',progress:0,goods:{kind:'buy',item:'tea',vendor:'stall',price:10,quantity:1,uses:4,cost:0,dc:0,seconds:10,...o}});
function shop(){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Player');
 s.world={entities:{stall:{kind:'market',links:[{kind:'entity',id:'yard'}]}},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:100,stall:100},professions:{},circulation:{version:1}};
 s.goods={items:{tea:{name:'Iced tea',kind:'food'}},recipes:{},stocks:{a:{},stall:{tea:10}}};
 s.targets={tea:offer()};
 return s;
}
function trade(s,targetId='tea'){
 const t=s.targets[targetId],q={actorId:'a',intent:t.goods.kind,targetId};
 const plan=prepareGoods(s,s.actors.a,t,q);
 if(plan.reason)return plan;
 return applyGoods(s,q,plan,true);
}
test('ordinary retail tracks stock, the local season, disruption and bounded remote estimates',()=>{
 const s=shop(),p=s.targets.tea.goods;
 assert.equal(marketPrice(s,p),10);installRetail(s);validateRetail(s);validateGoods(s);
 assert.equal(marketPrice(s,p,'lower'),8);assert.equal(marketPrice(s,p,'upper'),16);
 s.calendars={common:{year:1,day:0,second:0,weekday:0,weekdays:['Day'],months:[{name:'Sun',days:1,season:'summer'},{name:'Ice',days:1,season:'winter'},{name:'Leaves',days:1,season:'autumn'}]}};
 assert.equal(marketPrice(s,p),10);
 s.time=86400;assert.equal(marketPrice(s,p),13);
 s.time=172800;assert.equal(marketPrice(s,p),8);
 s.time=0;s.civilianSettlements={town:{location:'yard',shortageDays:1,stability:50}};
 assert.equal(marketPrice(s,p),12);
 s.worldScopes={coast:{kind:'region',locations:['yard'],terrainIntegrity:40}};
 assert.equal(marketPrice(s,p),15);
 s.militaryFronts={road:{location:'yard',campaign:'siege'}};s.militaryCampaigns={siege:{status:'active'}};
 assert.equal(marketPrice(s,p),16);
 assert.equal(marketPrice(s,{...p}),10);
});
test('a completed public per-serving order leaves its old receipt and target intact',()=>{
 const s=shop();s.targets.tea=offer({quantity:2,price:2,uses:0});s.targets.tea.progress=1;
 const original=structuredClone(s.targets.tea),[id]=installRetail(s);
 assert.ok(id);assert.deepEqual(installRetail(s),[]);assert.deepEqual(s.targets.tea,original);
 assert.equal(trade(s).reason,'goods-unavailable');assert.equal(s.targets[id].goods.quantity,1);
 assert.equal(trade(s,id).coinDelta,-1);assert.equal(trade(s,id).coinDelta,-1);
 const restored=JSON.parse(JSON.stringify(s));validateRetail(restored);validateGoods(restored);
 while(restored.goods.stocks.stall.tea)assert.ok(trade(restored,id).price>=1);
 assert.equal(trade(restored,id).reason,'stock');assert.equal(restored.goods.stocks.a.tea,10);
 assert.equal(restored.economy.balances.a+restored.economy.balances.stall,200);
 restored.goods.stocks.stall.tea=10;assert.equal(trade(restored,id).price,1);
});
test('small-lot turnover, same-shop reversal and mixed lot sizes cannot mint profit',()=>{
 const s=shop();s.targets.bid=offer({kind:'sell',price:30,quantity:2});
 installRetail(s);const {a}=s.economy.balances;
 assert.equal(trade(s).price,10);assert.equal(trade(s).price,11);
 assert.ok(trade(s,'bid').coinDelta<=16);
 assert.ok(s.economy.balances.a<=a);assert.equal(s.goods.stocks.stall.tea,10);
});
test('finite special terms, knowledge, existing markets and inactive worlds remain intact',()=>{
 const s=shop();delete s.economy.circulation;
 const explicit={stockTarget:4,minPercent:80,maxPercent:115,location:'yard'};
 s.targets.market=offer({market:explicit});
 s.targets.contract=offer({retail:false});s.targets.secret={...offer(),secret:true};
 s.targets.restricted=offer({requiresKnowledge:['fact-restricted']});
 s.targets.once=offer({uses:1});s.targets.civic=offer();s.targets.tax={warfare:{purchase:'civic'}};
 s.targets.spent=offer({quantity:2,price:2,uses:0,retail:false});s.targets.spent.progress=1;
 assert.deepEqual(installRetail(s),[]);assert.equal(trade(s).price,undefined);
 assert.equal(s.targets.tea.goods.uses,3);
 const prior=marketPrice(s,s.targets.market.goods);
 s.economy.circulation={version:1};installRetail(s);validateRetail(s);
 assert.deepEqual(Object.keys(s.economy.circulation.retail),['tea']);
 assert.equal(marketPrice(s,s.targets.market.goods),prior);
 s.economy.circulation.retail.once={stockTarget:4};
 assert.throws(()=>validateRetail(s),/invalid retail listing/);
});
test('explicit standing offers preserve access and funds, with no automatic bulk discount or ticket renewal',()=>{
 const s=shop();
 s.world.facts['fact-counter']={entityId:'stall'};
 s.targets.single=offer({price:1,uses:1,retail:true,requiresKnowledge:['fact-counter']});
 s.targets.bulk=offer({price:1,quantity:2});
 s.goods.items.ticket={name:'One admission',kind:'material'};
 s.goods.stocks.stall.ticket=8;
 s.targets.tickets=offer({item:'ticket',uses:0,quantity:2,price:2});s.targets.tickets.progress=1;
 assert.deepEqual(installRetail(s),[]);validateRetail(s);
 assert.deepEqual(Object.keys(s.economy.circulation.retail),['tea','single']);
 assert.equal(trade(s,'single').reason,'goods-knowledge');
 s.actors.a.knowledge.push('fact-counter');s.economy.balances.a=0;
 assert.equal(trade(s,'single').reason,'funds');
 s.economy.balances.a=2;
 assert.equal(trade(s,'single').coinDelta,-1);
 assert.equal(trade(s,'single').coinDelta,-1);
 assert.equal(s.goods.stocks.stall.ticket,8);
});
