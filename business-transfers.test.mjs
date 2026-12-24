import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {applyTransfer,prepareTransfer,transferGoals,transferView,validateTransfer} from './business-transfers.mjs';

const day=86400;
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'transfer-'+s.revision});
const policy=s=>s.economy.circulation.enterprises;
const firm=s=>policy(s).firms.shop;
const money=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
const deal=(s,id,kind,terms={})=>({...scope(s),actorId:id,targetId:firm(s).desk,intent:'enterprise',inputs:{kind,...terms}});
const propose=s=>deal(s,'a','offer-stake',{units:1,buyer:'b',price:4});
function commit(s,q,principal=s.actors[q.actorId]?.controller??'gm'){
 const out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(money(s),money(out.state));
 validate(out.state);return out.state;
}
function opening(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Alice');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',living:ordinaryHuman('Boris')};
 s.actors.c={...structuredClone(s.actors.a),controller:'third',living:ordinaryHuman('Camille')};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',revision:0,links:[]},
  shop:{kind:'market',name:'Dairy',summary:'Public counter',revision:0,links:[{kind:'entity',id:'yard'}]}},facts:{}};
 s.lifecycles={};
 for(const [id,a] of Object.entries(s.actors)){
  const key='person-'+id,name=a.living.name;
  s.world.entities[key]={kind:'person',name,summary:name,revision:0,links:[{kind:'actor',id}]};
  s.world.facts['fact-'+id]={kind:'fact',text:name,discovery:'narrative',entityId:key,revision:0};
  a.knowledge=['fact-a','fact-b','fact-c'];s.lifecycles[id]={registeredAt:0,ageSeconds:30*365*day};
 }
 s.economy={currencyUnit:'copper',professions:{},balances:{a:80,b:80,c:80,shop:10}};
 s.goods={items:{milk:{kind:'food',name:'Milk'}},stocks:{a:{},b:{},c:{},shop:{milk:6}},recipes:{}};
 s.targets.milk={location:'yard',progress:0,goods:{kind:'buy',vendor:'shop',item:'milk',price:2,quantity:1,uses:6,cost:0,seconds:30,dc:0}};
 validate(s);return s;
}
function register(s,terms={equity:true,unitPrice:4},govern=true){
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},businessTerms:{shop:terms}};
 if(govern)inputs.enterpriseGovernance={version:1};
 return commit(s,{...scope(s),intent:'gm-register',inputs});
}
function trader(s,id){
 const a=s.actors[id];
 a.controller='world';
 a.agency={personality:{ambition:90,diligence:55,caution:45,compassion:60,sociability:55},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 s.economy.professions.commerce={skills:[],qualifications:[],levels:[{cp:0,title:'Trader'}]};
 a.career={commerce:{cp:0,skills:[],qualifications:[],reputation:0}};
}
function local(s,q){return prepareTransfer(s,q,s.targets[q.targetId],firm(s));}

test('a private offer has exactly one buyer, requires acceptance and carries fractional unpaid claims without touching the till',()=>{
 let s=register(opening());
 for(const id of ['a','a','b'])s=commit(s,deal(s,id,'invest'));
 s=commit(s,{...scope(s),actorId:'a',intent:'buy',targetId:'milk'});
 const before=structuredClone(firm(s).holders),prior=structuredClone(s.economy.circulation.books);
 const q=propose(s),n=commit(s,q);
 assert.deepEqual(n.economy.balances,s.economy.balances);assert.deepEqual(firm(n).holders,before);
 assert.equal(n.time,s.time+300);assert.equal(firm(n).offer.expires,n.time+7*day);
 assert.equal(transferView(n,'c',firm(n)),undefined);
 assert.equal(transferView(n,'b',firm(n)).counterparty,'Alice');
 assert.equal(transferView(n,'a',firm(n)).counterparty,'Boris');
 assert.equal(resolveCurrent(n,propose(n),'player').state,n);
 for(const [id,kind] of [['a','accept-stake'],['b','withdraw-stake'],['c','accept-stake']])
  assert.equal(resolveCurrent(n,deal(n,id,kind),n.actors[id].controller).state,n);
 const accept=deal(n,'b','accept-stake');
 assert.equal(resolveCurrent(n,accept,'player').state,n);
 assert.ok(inspectLocalActions(n,'b','second').options.some(o=>o.inputs?.kind==='accept-stake'));
 assert.ok(!inspectLocalActions(n,'c','third').options.some(o=>o.inputs?.kind==='accept-stake'));
 const done=commit(n,accept);
 assert.equal(done.economy.balances.a,n.economy.balances.a+4);
 assert.equal(done.economy.balances.b,n.economy.balances.b-4);
 assert.equal(done.economy.balances.shop,n.economy.balances.shop);
 assert.deepEqual(done.economy.circulation.books,prior);
 assert.deepEqual(firm(done).holders,{a:{units:1,due:'2'},b:{units:2,due:'4'}});
 assert.equal(done.history[accept.requestId].result.finance.dueTwentieths,'2');
 assert.equal(done.history[accept.requestId].result.roll,null);
 assert.equal(firm(done).offer,undefined);
 assert.equal(resolveCurrent(done,accept,'second').state,done);
});
test('disclosure, consent, location, funds, access, expiry and distressed business status are rechecked',()=>{
 const s=register(opening(),undefined,false);policy(s).governance={version:1};
 firm(s).holders.a={units:1,due:'7'};
 const request=propose(s);
 for(const x of [{buyer:'a'},{buyer:'unknown'},{price:0},{units:2},{units:0.5},{free:true}])
  assert.ok(local(s,{...request,inputs:{...request.inputs,...x}}).reason);
 const plan=local(s,request);assert.equal(plan.reason,undefined);
 s.time+=300;applyTransfer(s,request,plan,firm(s));validateTransfer(s,'shop',firm(s));
 const accept=deal(s,'b','accept-stake');
 for(const alter of [
  n=>n.actors.b.location='away',n=>n.actors.a.location='away',n=>n.actors.a.knowledge=[],
  n=>n.actors.b.knowledge=[],n=>n.actors.a.living.health.hp=0,n=>n.economy.balances.b=3,
  n=>n.economy.balances.a=Number.MAX_SAFE_INTEGER,n=>n.time=firm(n).offer.expires-20,
  n=>firm(n).case={},n=>firm(n).note={due:n.time},n=>n.targets[firm(n).desk].enterprise.requiresKnowledge=['fact-counter']
 ]){
  const n=structuredClone(s);alter(n);assert.ok(local(n,accept).reason);
 }
 const forged=structuredClone(s);firm(forged).offer.units=2;
 assert.throws(()=>validateTransfer(forged,'shop',firm(forged)));
 const round=structuredClone(s);round.time=firm(round).offer.expires;
 assert.equal(transferView(round,'b',firm(round)),undefined);assert.equal(local(round,propose(round)).reason,undefined);
 for(const [id,kind] of [['a','withdraw-stake'],['b','decline-stake']]){
  const n=structuredClone(s),q=deal(n,id,kind);
  applyTransfer(n,q,local(n,q),firm(n));assert.equal(firm(n).offer,undefined);
  assert.deepEqual(n.economy.balances,s.economy.balances);assert.deepEqual(firm(n).holders,firm(s).holders);
 }
});

test('a funded founder can sell the entire firm and the buyer alone controls its inventory contributions',()=>{
 const start=opening();start.economy.balances.shop=0;start.goods.stocks.shop={};
 start.goods.stocks.a.milk=1;start.goods.stocks.b.milk=1;
 let s=register(start,{founder:'a',unitPrice:1});s=commit(s,deal(s,'a','found'));
 assert.equal(resolveCurrent(s,propose(s),'player').state,s);
 s=commit(s,deal(s,'a','offer-stake',{units:10,buyer:'b',price:14}));
 s=commit(s,deal(s,'b','accept-stake'));
 assert.equal(firm(s).holders.a,undefined);assert.equal(firm(s).holders.b.units,10);
 assert.equal(resolveCurrent(s,deal(s,'a','stock',{listing:'milk'}),'player').state,s);
 s=commit(s,deal(s,'b','stock',{listing:'milk'}));assert.equal(s.goods.stocks.shop.milk,1);
});
test('NPC traders preserve household reserves and only propose a sale to an eligible trusted partner',()=>{
 let s=register(opening());s=commit(s,deal(s,'a','invest'));s=commit(s,deal(s,'b','invest'));
 trader(s,'b');validate(s);
 const n=commit(s,propose(s));assert.equal(transferGoals(n,'b')[0].inputs.kind,'accept-stake');
 const poor=structuredClone(n);poor.economy.balances.b=4;
 assert.equal(transferGoals(poor,'b')[0].inputs.kind,'decline-stake');
 assert.ok(local(poor,deal(poor,'b','accept-stake')).reason);
 const turn=state=>commit(state,{...scope(state),actorId:'b',intent:'npc-turn',targetId:'b'},'world');
 const accepted=turn(n);assert.equal(accepted.economy.balances.b,n.economy.balances.b-4);
 assert.equal(accepted.economy.balances.a,n.economy.balances.a+4);
 const declined=turn(poor);assert.equal(firm(declined).offer,undefined);
 assert.deepEqual(declined.economy.balances,poor.economy.balances);
 s.economy.balances.b=1;assert.deepEqual(transferGoals(s,'b'),[]);
 s.actors.b.agency.relationships.a={trust:40,respect:20,loyalty:10,affection:5,fear:0,resentment:0,dependence:0,compatibility:0};
 assert.equal(transferGoals(s,'b')[0].inputs.kind,'offer-stake');
 const offer=turn(s);assert.equal(firm(offer).offer.buyer,'a');
 assert.deepEqual(offer.economy.balances,s.economy.balances);
 assert.deepEqual(transferGoals(offer,'a'),[]);
});
test('a lender cannot buy control of a debtor, and new management must renew a pending credit request',()=>{
 const s=register(opening(),undefined,false);policy(s).governance={version:1};
 const f=firm(s);f.terms={founder:'a',unitPrice:2};f.holders.a={units:10,due:'29'};
 const request=deal(s,'a','offer-stake',{units:10,buyer:'b',price:14});
 f.note={lender:'b',outstanding:10,due:14*day};
 assert.ok(local(s,request).reason);
 f.note.lender='c';
 const plan=local(s,request);
 assert.equal(plan.detail.businessDebt,10);assert.doesNotMatch(plan.summary,/Camille/);
 s.time+=plan.action.seconds;applyTransfer(s,request,plan,f);
 const accept=deal(s,'b','accept-stake');
 f.note.lender='b';assert.ok(local(s,accept).reason);
 delete f.note;
 f.request={};const confirmed=local(s,accept);
 s.time+=confirmed.action.seconds;applyTransfer(s,accept,confirmed,f);
 assert.equal(f.request,undefined);assert.deepEqual(f.holders.b,{units:10,due:'29'});
});
