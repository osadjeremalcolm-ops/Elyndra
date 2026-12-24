import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {prepareTrade} from './goods.mjs';
import {auctionView,auctionGoals} from './business-auctions.mjs';

const day=86400;
const firm=s=>s.economy.circulation.enterprises.firms.baker;
const cash=s=>Object.values(s.economy.balances).reduce((x,y)=>x+y,0);
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'auction-'+s.revision});
const act=(s,intent,targetId,actorId='a')=>({...scope(s),actorId,intent,targetId});
const finance=(s,kind,more={},id='a')=>({...act(s,'enterprise',firm(s).desk,id),inputs:{kind,...more}});
function commit(s,q){
 const {state:n,result}=resolveCurrent(s,q,s.actors[q.actorId]?.controller??'gm');
 assert.equal(result.status,'committed',JSON.stringify(result));validate(n);
 assert.equal(cash(n),cash(s));return n;
}
function blocked(s,q){
 const {state,result}=resolveCurrent(s,q,s.actors[q.actorId]?.controller??'gm');
 assert.equal(result.status,'rejected');assert.equal(state,s);
}
function elapse(s,days){
 const duration=days*day,q=act(s,'wait','wait-period-'+duration);
 const {state:n,result}=lockedGameplayOperation(s,q,'player',{worldTurns:1,maxSeconds:duration});
 assert.equal(result.status,'committed',result.reason);assert.equal(n.time,s.time+duration);
 validate(n);assert.equal(cash(n),cash(s));return n;
}
function closing(network=true){
 const s=currentFixture();
 s.actors.a.living=ordinaryHuman('Testator');
 for(const [id,name] of [['b','Heir'],['c','Witness']])s.actors[id]={...structuredClone(s.actors.a),controller:id,living:ordinaryHuman(name)};
 for(const actor of Object.values(s.actors))Object.assign(actor.living.health,{stamina:100,maxStamina:100});
 s.lifecycles={a:{ageSeconds:60*31536000,registeredAt:0},b:{ageSeconds:30*31536000,registeredAt:0}};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]},
  baker:{kind:'market',name:'Baker',summary:'Local counter',links:[{kind:'entity',id:'yard'}],revision:0}},
  facts:{'fact-will':{entityId:'yard',text:'The testament names the beneficiary.',kind:'fact',discovery:'narrative',revision:0}}};
 s.actors.b.knowledge=['fact-will'];
 s.actors.c.knowledge=['fact-will'];
 s.economy={currencyUnit:'copper',professions:{},balances:{a:100,b:30,c:5,baker:0}};
 s.goods={items:{loaf:{kind:'food',name:'Loaf'}},stocks:{a:{},b:{loaf:1},c:{},baker:{loaf:4}},recipes:{}};
 s.targets.shop={location:'yard',progress:0,goods:{kind:'buy',vendor:'baker',item:'loaf',quantity:1,price:4,uses:5,cost:0,seconds:60,dc:0}};
 s.world.facts['fact-wares']={entityId:'baker',text:'The baker also sells batches.',kind:'fact',discovery:'narrative',revision:0};
 s.actors.a.knowledge=['fact-wares'];s.actors.b.knowledge.push('fact-wares');
 s.targets.batch={location:'yard',progress:0,goods:{...s.targets.shop.goods,price:8,quantity:2,requiresKnowledge:['fact-wares']}};
 const terms={owner:'a',beneficiary:'b',seconds:60,uses:2,cost:0};
 s.targets.will={location:'yard',progress:0,estate:{...terms,kind:'bequeath'}};
 s.targets.claim={location:'yard',progress:0,estate:{...terms,kind:'inherit',knowledge:'fact-will'}};
 s.targets.fall={location:'yard',progress:0,context:{actorId:'a',seconds:30,dc:1,uses:1,cost:0,requiresKnowledge:[],successFacts:[],description:'The bridge collapses.'},
  physical:{onSuccess:{damage:10000,fatal:true},onFailure:{damage:10000,fatal:true}}};
 validate(s);
 const registered=commit(s,{...scope(s),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},
  enterpriseGovernance:{version:1},...(network?{enterpriseNetworks:{version:1}}:{}),businessTerms:{baker:{equity:true,credit:true}}}});
 let state=commit(registered,finance(registered,'lend'));
 state=commit(state,act(state,'work','casual-shift-baker','b'));
 state=elapse(state,21);
 state=commit(state,finance(state,'file-insolvency'));
 state=elapse(state,7);
 return commit(state,finance(state,'close-business'));
}
const open=(s,who='a')=>finance(s,'open-auction',{listing:'shop'},who);
const bid=(s,price,who='b')=>finance(s,'bid-auction',{listing:'shop',price},who);
const view=(s,id='b')=>auctionView(s,id,firm(s));
const auctions=s=>s.economy.circulation.enterprises.networks.auctions;
test('only authorised parties can offer closed inventory, and normal sales stay closed',()=>{
 const s=closing();
 assert.equal(firm(s).case.loss,2);
 blocked(s,open(s,'b'));blocked(s,finance(s,'open-auction',{listing:'fall'}));
 const n=commit(s,open(s));
 assert.deepEqual(n.goods,s.goods);assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.deepEqual(view(n),{item:'Loaf',quantity:1,price:4,expires:n.time+3*day});
 blocked(n,open(n));blocked(n,bid(n,4,'a'));blocked(n,bid(n,3));blocked(n,bid(n,5));
 blocked(n,act(n,'buy','shop','b'));blocked(n,act(n,'work','casual-shift-baker','b'));
 assert.equal(prepareTrade(n,'b',n.targets.shop.goods).reason,'business-closed');
 const choices=inspectLocalActions(n,'b','b').options.filter(x=>x.inputs?.kind==='bid-auction');
 assert.equal(choices.length,1);assert.equal(choices[0].coinDelta,-4);
});
test('a Dutch auction settles an actual lot at the current quote and recovers at most the recorded loss once',()=>{
 const s=closing(),first=commit(s,open(s)),second=elapse(first,1);
 assert.equal(view(second).price,3);blocked(second,bid(second,4));
 const q=bid(second,3),n=commit(second,q);
 assert.equal(n.goods.stocks.baker.loaf,3);assert.equal(n.goods.stocks.b.loaf,2);
 assert.equal(n.economy.balances.b,second.economy.balances.b-3);
 assert.equal(n.economy.balances.a,second.economy.balances.a+2);
 assert.equal(n.economy.balances.baker,1);assert.equal(firm(n).case.recovered,2);
 assert.equal(firm(n).case.stage,'closed');assert.deepEqual(auctions(n),{});
 assert.deepEqual(n.economy.circulation.books,s.economy.circulation.books);
 const loaded=decodeCurrent(JSON.stringify(n),n.campaignId);
 assert.equal(resolveCurrent(loaded,q,'b').state,loaded);
 blocked(n,bid(n,3,'c'));blocked(n,act(n,'buy','shop','c'));
});
test('expiry releases the unsold lot without a payment and stale or unaffordable bids fail',()=>{
 const start=closing(),s=commit(start,open(start)),discount=elapse(s,2);
 assert.equal(view(discount).price,2);
 const poor=structuredClone(discount);poor.economy.balances.b=1;
 blocked(poor,bid(poor,2));
 const expired=elapse(discount,1);
 assert.equal(view(expired),undefined);blocked(expired,bid(expired,2));
 assert.deepEqual(expired.economy.balances,start.economy.balances);assert.deepEqual(expired.goods,start.goods);
 assert.equal(view(commit(expired,open(expired))).price,4);
});
test('the original lender’s death preserves the recovery right until lawful inheritance',()=>{
 const start=closing(),will=commit(start,act(start,'bequeath','will'));
 const dead=commit(will,act(will,'attempt','fall'));
 blocked(dead,open(dead,'b'));
 const inherited=commit(dead,act(dead,'inherit','claim','b'));
 assert.equal(firm(inherited).case.creditor,'b');
 const lot=commit(inherited,open(inherited,'b')),sold=commit(lot,bid(lot,4,'c'));
 assert.equal(sold.economy.balances.a,0);
 assert.equal(sold.economy.balances.b,inherited.economy.balances.b+2);
});
test('pre-policy closures never acquire inferred creditors and fabricated auctions fail validation',()=>{
 const old=closing(false);
 assert.equal(firm(old).case.creditor,undefined);
 const s=commit(old,{...scope(old),intent:'gm-register',inputs:{enterpriseNetworks:{version:1}}});
 blocked(s,open(s));
 const state=closing(),active=commit(state,open(state));
 for(const fields of [{price:9999},{listing:'fall'},{opened:active.time+1},{quantity:1}]){
  const bad=structuredClone(active);Object.assign(auctions(bad).baker,fields);
  assert.throws(()=>validate(bad),/auction/);
 }
 firm(active).case.recovered=10;assert.throws(()=>validate(active),/auction/);
});
test('a local NPC can choose a discounted meal while preserving cash reserves',()=>{
 const start=closing(),s=elapse(commit(start,open(start)),2);
 assert.deepEqual(auctionGoals(s,'a'),[]);assert.deepEqual(auctionGoals(s,'b'),[]);
 const b=s.actors.b;
 delete s.goods.stocks.b.loaf;
 Object.assign(b,{controller:'world',agency:{personality:{ambition:60,diligence:70,caution:60,compassion:50,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});
 assert.deepEqual(auctionGoals(s,'b').map(x=>x.inputs),[{kind:'bid-auction',listing:'shop',price:2}]);
 validate(s);
 const win=commit(s,act(s,'npc-turn','b','b'));
 assert.equal(win.economy.balances.b,s.economy.balances.b-2);assert.equal(win.goods.stocks.b.loaf,1);
 assert.equal(firm(win).case.recovered,2);assert.equal(view(win),undefined);
 s.economy.balances.b=2;assert.deepEqual(auctionGoals(s,'b'),[]);
});
test('contracted wages take priority and no sale can revive hiring or distribute surplus',()=>{
 const s=closing();
 s.economy.professions.baking={skills:['bread'],qualifications:[],levels:[{cp:0,title:'Baker'}]};
 s.targets.bake={location:'yard',progress:0,profession:{kind:'work',employer:'baker',profession:'baking',skill:'bread',
  fee:0,wage:3,minimumCP:0,cp:1,reputation:0,requiresSkills:[],requiresQualifications:[],cost:0,seconds:1200,uses:1,dc:1}};
 validate(s);
 const first=commit(s,open(s)),sold=commit(first,bid(first,4));
 assert.equal(sold.economy.balances.baker,3);assert.equal(firm(sold).case.recovered,1);
 assert.equal(sold.economy.balances.a,s.economy.balances.a+1);
 blocked(sold,act(sold,'work','bake','b'));blocked(sold,act(sold,'work','casual-shift-baker','b'));
 const next=commit(sold,open(sold)),second=commit(next,bid(next,view(next).price));
 assert.equal(firm(second).case.recovered,2);
 assert.equal(second.economy.balances.a,s.economy.balances.a+2);
 assert.equal(second.economy.balances.baker,3+view(next).price-1);
});

test('private lots respect knowledge on display and settlement, including quantity and matching listing',()=>{
 const s=closing(),lot=commit(s,finance(s,'open-auction',{listing:'batch'}));
 assert.equal(view(lot,'c'),undefined);assert.equal(view(lot).quantity,2);
 blocked(lot,bid(lot,8));blocked(lot,finance(lot,'bid-auction',{listing:'batch',price:8,quantity:1},'b'));
 lot.economy.balances.c=20;
 blocked(lot,finance(lot,'bid-auction',{listing:'batch',price:8},'c'));
 const won=commit(lot,finance(lot,'bid-auction',{listing:'batch',price:8},'b'));
 assert.equal(won.goods.stocks.baker.loaf,2);assert.equal(won.goods.stocks.b.loaf,3);
 assert.equal(won.economy.balances.baker,6);
});
