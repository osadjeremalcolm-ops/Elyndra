import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {businessView,enterpriseGoals} from './enterprise-finance.mjs';
import {ventureView} from './enterprise-ventures.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';

const e=s=>s.economy.circulation.enterprises;
const firm=s=>e(s).firms.kiosk;
const money=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
const scope=s=>({requestId:'stall-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision});
const issue=(s,inputs)=>({...scope(s),intent:'gm-register',inputs});
const deal=(s,actorId='a',kind='found',other={})=>({...scope(s),actorId,targetId:firm(s).desk,intent:'enterprise',inputs:{kind,...other}});
const outlet='kiosk-counter';
function commit(s,q){
 const principal=q.actorId?s.actors[q.actorId].controller:'gm',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const n=out.state;
 validate(n);assert.equal(money(n),money(s));assert.equal(resolveCurrent(n,q,principal).state,n);
 return n;
}
function blocked(s,q){
 const {state,result}=resolveCurrent(s,q,q.actorId?s.actors[q.actorId].controller:'gm');
 assert.equal(result.status,'rejected');assert.equal(state,s);
}
const terms={name:'Crossroads stall',source:'loaf',price:3,capital:4};
const offers=(x=terms)=>({economicMobility:{version:1},ventureOffers:{kiosk:x}});
function yard(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Seller');
 s.actors.b={...structuredClone(s.actors.a),controller:'other',living:ordinaryHuman('Buyer')};
 const place={kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]};
 s.world={gm:'gm',entities:{yard:place,baker:{kind:'shop',name:'Baker',summary:'Bread',revision:0,links:[{kind:'entity',id:'yard'}]}},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:9,b:18,baker:30}};
 s.goods={items:{bread:{name:'Loaf',kind:'food'}},stocks:{a:{},b:{},baker:{bread:8}},recipes:{}};
 s.targets.loaf={location:'yard',progress:0,goods:{kind:'buy',vendor:'baker',item:'bread',price:1,quantity:1,cost:0,seconds:60,dc:0,uses:6}};
 validate(s);
 return commit(s,issue(s,{economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1}}));
}
const begin=()=>{const s=yard();return commit(s,issue(s,offers()));};
test('a vacant stall leaves every existing account, stock and job intact until a local entrant pays',()=>{
 const s=yard(),n=commit(s,issue(s,offers()));
 assert.equal(s.time,n.time);assert.deepEqual(n.actors,s.actors);
 assert.deepEqual(n.economy.balances,{...s.economy.balances,kiosk:0});assert.deepEqual(n.goods.stocks,{...s.goods.stocks,kiosk:{}});
 assert.deepEqual(firm(n).holders,{});assert.equal(n.targets[firm(n).anchor].profession.uses,0);
 assert.deepEqual(ventureView(n,'a'),[{name:terms.name,item:'Loaf',quantity:1,capital:4,price:3}]);
 assert.ok(inspectLocalActions(n,'a','player').options.some(x=>x.inputs?.kind==='found'&&x.coinDelta===-4));
 for(const k of ['claim','invest','lend','recapitalise'])blocked(n,deal(n,'a',k));
 blocked(n,deal(n,'a','found',{capital:1}));
 blocked(n,{...scope(n),actorId:'a',intent:'work',targetId:firm(n).anchor});
 blocked(n,{...scope(n),actorId:'a',intent:'buy',targetId:outlet});
});
test('opening capital funds the supplier once, and only sales create a dividend',()=>{
 const s=begin(),q=deal(s),n=commit(s,q);
 assert.equal(n.time-s.time,360);assert.equal(n.rng,s.rng);assert.equal(n.history[q.requestId].result.roll,null);
 assert.deepEqual(n.economy.balances,{a:5,b:18,baker:31,kiosk:3});
 assert.equal(n.goods.stocks.baker.bread,7);assert.equal(n.goods.stocks.kiosk.bread,1);
 assert.equal(n.economy.circulation.books.baker.revenue,1);assert.equal(n.economy.circulation.books.kiosk.purchases,1);
 assert.equal(n.targets.loaf.progress,1);assert.equal(n.targets[firm(n).anchor].profession.uses,1);
 assert.equal(firm(n).terms.founder,'a');assert.deepEqual(firm(n).holders,{a:{units:10,due:'0'}});
 assert.deepEqual(ventureView(n,'a'),[]);assert.deepEqual(businessView(n,'b'),[]);
 blocked(n,deal(n,'b'));blocked(n,deal(n,'a','claim'));
 const decoded=decodeCurrent(JSON.stringify(n),n.campaignId);assert.equal(resolveCurrent(decoded,q,'player').state,decoded);
 const sold=commit(n,{...scope(n),actorId:'b',intent:'buy',targetId:outlet});
 assert.equal(sold.goods.stocks.b.bread,1);assert.equal(sold.goods.stocks.kiosk.bread,undefined);
 assert.equal(businessView(sold,'a')[0].earned,'1');
 const paid=commit(sold,deal(sold,'a','claim'));assert.equal(paid.economy.balances.a,6);
 blocked(paid,deal(paid,'a','claim'));
});
test('open entry is competitive, advances no private credit and retains the business loan owner',()=>{
 const s=begin(),n=commit(s,deal(s,'b'));assert.equal(firm(n).terms.founder,'b');
 blocked(n,deal(n));blocked(n,deal(n,'a','request-credit',{principal:3,days:14,interest:1}));
 const x={principal:3,days:14,interest:1},quote=commit(n,deal(n,'b','request-credit',x));
 assert.deepEqual(quote.economy.balances,n.economy.balances);
 const loan=commit(quote,deal(quote,'a','fund-request',x));assert.equal(firm(loan).note.lender,'a');
 assert.equal(firm(loan).note.outstanding,4);assert.equal(loan.economy.balances.kiosk,6);
});
test('unauthorised alterations, lack of supply or lack of funds leave the original state unmodified',()=>{
 const s=yard();
 for(const alt of [{capital:1},{price:1},{source:'unseen'},{founder:'a'},{name:''}]){
  blocked(s,issue(s,offers({...terms,...alt})));
 }
 blocked(s,issue(s,{ventureOffers:{kiosk:terms}}));
 blocked(s,issue(s,{...offers(),accounts:['kiosk']}));
 blocked(s,issue(s,{...offers(),ventureOffers:{baker:terms}}));
 const n=begin();
 blocked(n,issue(n,{businessTerms:{kiosk:{founder:'a'}}}));
 blocked(n,issue(n,{ventureOffers:{kiosk:terms}}));
 const empty=structuredClone(n);delete empty.goods.stocks.baker.bread;blocked(empty,deal(empty));
 const poor=structuredClone(n);poor.economy.balances.a=3;blocked(poor,deal(poor));
 const forged=structuredClone(n);forged.economy.balances.kiosk=8;assert.throws(()=>validate(forged));
 const changed=structuredClone(n);changed.targets[outlet].goods.price=9;assert.throws(()=>validate(changed));
});
test('an independent trader can choose a new stall while a cash-poor trader protects their reserve',()=>{
 const s=yard(),a=s.actors.b;a.controller='world';
 a.agency={personality:{ambition:90,diligence:65,caution:45,compassion:55,sociability:50},relationships:{},goals:[],
    memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 s.lifecycles={b:{ageSeconds:35*31536000,registeredAt:0}};
 s.economy.professions.commerce={skills:[],qualifications:[],levels:[{cp:0,title:'Trader'}]};
 a.career={commerce:{cp:0,skills:[],qualifications:[],reputation:0}};
 const n=commit(s,issue(s,offers()));assert.deepEqual(enterpriseGoals(n,'a'),[]);
 const poor=structuredClone(n);poor.economy.balances.b=4;assert.deepEqual(enterpriseGoals(poor,'b'),[]);
 assert.equal(enterpriseGoals(n,'b')[0].inputs.kind,'found');
 const done=commit(n,{...scope(n),intent:'npc-turn',actorId:'b',targetId:'b'});
 assert.equal(firm(done).terms.founder,'b');assert.equal(done.economy.balances.a,n.economy.balances.a);
 assert.equal(done.goods.stocks.kiosk.bread,1);
});
