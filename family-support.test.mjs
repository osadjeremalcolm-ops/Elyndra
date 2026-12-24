import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk,prepareSupport,validateAppeals,supportGoals,supportChoices,strainView} from './family-support.mjs';

const day=86400;
const scope=s=>({requestId:'private-support-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision});
const question=(s,actorId='a',recipient='b',amount=2)=>({...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs:{kind:'request-support',recipient,amount}});
const gift=(s,actorId='b',recipient='a',amount=2)=>({...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs:{kind:'family-support',recipient,amount}});
const mobility=s=>s.economy.circulation.enterprises.mobility;
const total=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
function step(s,q){
 const principal=s.actors[q.actorId]?.controller??'gm',r=resolveCurrent(s,q,principal);
 assert.equal(r.result.status,'committed',r.result.reason);validate(r.state);
 assert.equal(total(r.state),total(s));
 assert.equal(resolveCurrent(r.state,q,principal).state,r.state);
 return r;
}
function npc(a){
 Object.assign(a,{controller:'world',agency:{personality:{ambition:45,diligence:75,caution:40,compassion:85,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}});
}
function home(others=[]){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Maker');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',living:ordinaryHuman('Householder')};
 s.actors.c={...structuredClone(s.actors.a),controller:'third',living:ordinaryHuman('Neighbour')};
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'Yard',links:[],revision:0},
  bakery:{kind:'market',name:'Bakery',summary:'Bakery',links:[{kind:'entity',id:'yard'}],revision:0}},facts:{}};
 s.kinship={};s.lifecycles={};
 for(const [id,a] of Object.entries(s.actors)){
  const entityId='person-'+id,name=id==='b'?'Weaver':a.living.name;
  s.world.entities[entityId]={kind:'person',name,summary:name,revision:0,links:[{kind:'actor',id}]};
  s.world.facts['fact-'+id]={kind:'fact',text:name,discovery:'narrative',entityId,revision:0};
  a.knowledge=['fact-a','fact-b','fact-c'];s.lifecycles[id]={registeredAt:0,ageSeconds:(id==='b'?60:30)*365*day};
  s.kinship[id]={houses:[],parents:id==='a'?['b']:[],birthOrder:1,legitimacy:'recognised',fact:'fact-'+id,revision:0};
  if(others.includes(id))npc(a);
 }
 s.economy={currencyUnit:'copper',professions:{},balances:{a:0,b:14,c:13,bakery:30}};
 s.goods={items:{loaf:{name:'Loaf',kind:'food'}},stocks:{a:{},b:{},c:{},bakery:{loaf:3}},recipes:{}};
 s.targets.counter={location:'yard',progress:0,goods:{kind:'buy',vendor:'bakery',item:'loaf',quantity:1,price:2,uses:3,cost:0,seconds:60,dc:0}};
 validate(s);return s;
}
function start(others=[]){
 const s=home(others);
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
  enterpriseNetworks:{version:1},economicMobility:{version:1}};
 return step(s,{...scope(s),intent:'gm-register',inputs}).state;
}
test('a private appeal leaves every purse untouched and a single voluntary answer clears it',()=>{
 const s=start(),ask=question(s),r=step(s,ask),n=r.state;
 assert.equal(r.result.finance.counterparty,'Weaver');assert.equal(r.result.finance.coinDelta,0);
 assert.deepEqual(s.economy.balances,n.economy.balances);assert.equal(n.time-s.time,60);
 assert.deepEqual(strainView(n,'b').requests,[{from:'Maker',amount:2}]);
 assert.deepEqual(strainView(n,'c').requests,[]);
 assert.deepEqual(supportGoals(n,'b'),[]);
 assert.equal(resolveCurrent(n,question(n),'player').state,n);
 assert.equal(resolveCurrent(n,gift(n,'c'),'third').state,n);
 const opts=inspectLocalActions(n,'b','second').options;
 assert.ok(opts.some(o=>o.inputs?.kind==='family-support'&&o.inputs.amount===2));
 const paid=step(n,gift(n));
 assert.equal(paid.result.finance.coinDelta,-2);
 assert.deepEqual(paid.state.economy.balances,{a:2,b:12,c:13,bakery:30});
 assert.deepEqual(mobility(paid.state).appeals,{});
 assert.equal(strainView(paid.state,'a').deficit,0);
 assert.equal(strainView(paid.state,'a').recoveries,1);
 assert.equal(mobility(paid.state).people.a.support,'2');
 assert.equal(mobility(paid.state).people.a.earned,'0');
});
test('unknown parentage or names, exhausted funds, unrelated actors and nonlocal gifts stay blocked',()=>{
 assert.equal(localDesk(home(),'a'),undefined);
 const s=start();
 for(const mutate of [
  n=>n.kinship.a.parentFacts={b:'hidden'},n=>n.actors.a.knowledge=['fact-a'],
  n=>n.actors.b.knowledge=['fact-b'],n=>n.actors.b.location='away',
  n=>n.actors.b.living.health.hp=0,n=>n.economy.balances.b=1,
  n=>n.economy.balances.a=Number.MAX_SAFE_INTEGER,n=>n.actors.a.wildlife={}
 ]){
  const n=structuredClone(s),q=gift(n);mutate(n);
  assert.ok(prepareSupport(n,q,n.targets[q.targetId]).reason);
 }
 for(const x of [{recipient:'b'},{recipient:'c'},{amount:0},{amount:1.1},{amount:1001},{force:true}]){
  const q=gift(s);Object.assign(q.inputs,x);
  assert.equal(resolveCurrent(s,q,'second').state,s);
 }
 const n=structuredClone(s);n.kinship.c.parents=['b'];
 const t=n.targets[localDesk(n,'a')];
 assert.ok(supportChoices(n,'a',t).some(x=>x.recipient==='c'));
 n.kinship.c.parentFacts={b:'hidden'};
 assert.ok(!supportChoices(n,'a',t).some(x=>x.recipient==='c'));
});
test('a world relative can answer a disclosed need while preserving budget, knowledge and choice',()=>{
 const s=start(['b']);
 assert.deepEqual(supportGoals(s,'b'),[]);
 const n=step(s,question(s)).state;
 const goals=supportGoals(n,'b');assert.equal(goals.length,1);assert.equal(goals[0].inputs.amount,2);
 const poor=structuredClone(n);poor.economy.balances.b=2;assert.deepEqual(supportGoals(poor,'b'),[]);
 const unwilling=structuredClone(n);unwilling.actors.b.agency.personality.compassion=1;assert.deepEqual(supportGoals(unwilling,'b'),[]);
 const aged=structuredClone(n);aged.time+=7*day;
 assert.deepEqual(strainView(aged,'b').requests,[]);assert.deepEqual(supportGoals(aged,'b'),[]);
 const m=step(n,{...scope(n),actorId:'b',targetId:'b',intent:'npc-turn'}).state;
 assert.equal(m.economy.balances.a,2);assert.equal(m.economy.balances.b,12);
});
test('long strain can trigger a request only after savings are exhausted, without obligating the player',()=>{
 const s=start(['a']);
 assert.deepEqual(supportGoals(s,'a'),[]);
 s.time+=day*7;
 assert.equal(strainView(s,'a').status,'hardship');
 const goals=supportGoals(s,'a');
 assert.equal(goals[0]?.inputs.kind,'request-support');assert.equal(goals[0].inputs.recipient,'b');
 mobility(s).people.a.saved=1;assert.deepEqual(supportGoals(s,'a'),[]);
 assert.deepEqual(supportGoals(s,'b'),[]);
});
test('private action access is independent of gates, firms and their owners',()=>{
 const s=start(),f=s.economy.circulation.enterprises.firms.bakery;
 const targetId=localDesk(s,'a');
 assert.equal(s.targets[targetId].enterprise.personal,true);
 assert.notEqual(targetId,f.desk);
 const forged={...question(s),targetId:f.desk};
 assert.equal(prepareSupport(s,forged,s.targets[f.desk]).reason,'family-support-unavailable');
 f.case={stage:'administration'};assert.equal(localDesk(s,'a'),targetId);delete f.case;
 s.targets[f.desk].enterprise.requiresKnowledge=['missing'];assert.equal(localDesk(s,'a'),targetId);
});
test('malformed, forged or future appeals cannot be loaded',()=>{
 const s=start(),x=mobility(s).appeals;
 for(const patch of [{amount:-1},{to:'a'},{to:'ghost'},{at:s.time+1},{debt:true}]){
  x.a={to:'b',amount:1,at:s.time,...patch};assert.throws(()=>validateAppeals(s));
 }
});
