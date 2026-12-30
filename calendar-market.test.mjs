import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {installRoutes,validateRoutes} from './commercial-freight.mjs';
import {localContextualChange} from './gameplay.mjs';

function stalls(){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Buyer');
 const place=name=>({kind:'place',name,summary:name,links:[],revision:0});
 const stall=(name,id)=>({...place(name),kind:'market',links:[{kind:'entity',id}]});
 s.world={gm:'gm',entities:{yard:place('Yard'),pier:place('Pier'),mill:stall('Mill','yard'),dock:stall('Dock','pier')},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:20,mill:10,dock:10}};
 s.goods={items:{tea:{kind:'food',name:'Tea'},pear:{kind:'food',name:'Pear'},oil:{kind:'food',name:'Oil'}},
  recipes:{},stocks:{a:{},mill:{tea:8,pear:4},dock:{oil:3}}};
 const offer=(location,vendor,item)=>({location,progress:0,goods:{kind:'buy',item,vendor,quantity:1,uses:4,cost:0,dc:0,price:2,seconds:10}});
 s.targets.tea=offer('yard','mill','tea');
 s.targets.pear=offer('yard','mill','pear');
 s.targets.oil=offer('pier','dock','oil');
 return s;
}

test('commercial reservations apply to both ends of every order, and are checked anew on each call',()=>{
 const s=stalls();
 s.economy.circulation={version:1,retail:{},enterprises:{firms:{mill:{},dock:{}},routes:{}}};
 s.targets.road={location:'yard',progress:0,travel:{to:'pier'}};
 const route=source=>({source,outlet:'oil',price:4,limit:2});
 const orders={east:route('tea'),west:route('pear')};
 s.worldEventLaws={fair:{response:'pear'}};
 assert.throws(()=>installRoutes(s,orders),/invalid commercial route/);
 assert.equal(s.targets.east,undefined);
 delete s.worldEventLaws.fair;
 assert.deepEqual(installRoutes(s,orders),['east','west']);
 validateRoutes(s);
 s.targets.orders={warfare:{purchase:'oil'}};
 assert.throws(()=>validateRoutes(s),/invalid commercial route/);
 s.targets.orders.warfare.purchase='unrelated';
 validateRoutes(s);
 s.worldEventLaws.fair={response:'tea'};
 assert.throws(()=>validateRoutes(s),/invalid commercial route/);
});

test('a shared vendor only interrupts for the changed visible offer, using fresh stock each time',()=>{
 const before=stalls(),after=structuredClone(before);
 after.goods.stocks.mill.pear=3;
 assert.equal(localContextualChange(before,after,'a'),false);
 delete after.goods.stocks.mill.pear;
 assert.equal(localContextualChange(before,after,'a'),true);
 assert.equal(localContextualChange(before,after,'a','pear'),false);
 after.goods.stocks.mill.pear=4;
 assert.equal(localContextualChange(before,after,'a'),false);
});

test('checking an unchanged public offer still detects newly available personal work',()=>{
 const before=stalls();
 const task=description=>({location:'yard',progress:0,context:{actorId:'a',description,
  dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]}});
 before.targets.clear=task('Clear the yard');
 before.targets.inspect=task('Inspect the yard');
 before.targets.inspect.context.requiresCompletion='clear';
 before.targets.inspect.context.check={skill:'observation'};
 const after=structuredClone(before);
 after.goods.stocks.mill.pear=3;
 after.targets.clear.progress++;
 after.targets.clear.context.uses--;
 assert.equal(localContextualChange(before,after,'a'),true);
 assert.equal(localContextualChange(before,after,'a','clear'),false);
});
