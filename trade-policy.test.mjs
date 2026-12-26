import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {localDesk} from './family-support.mjs';
import {prepareTrade} from './goods.mjs';
import {tradeView,tradeGoals,tradeChoices,validateTradePolicy,freightPermitted,importAllowed,importCharge} from './trade-policy.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'customs-'+s.revision});
const act=(s,intent,targetId,actorId='a')=>({...scope(s),intent,targetId,actorId});
const law=(s,inputs,id='b')=>({...act(s,'enterprise',localDesk(s,id),id),inputs:{district:'council',...inputs}});
const customs=s=>s.economy.circulation.enterprises.political.ports.council.trade;
const total=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b);
function step(s,q){
 const who=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,who);
 assert.equal(out.result.status,'committed',out.result.reason);
 validate(out.state);assert.equal(total(s),total(out.state));
 assert.equal(resolveCurrent(out.state,q,who).state,out.state);
 return out.state;
}
function town(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Carrier');
 s.actors.b={...structuredClone(s.actors.a),controller:'second',location:'port',living:ordinaryHuman('Steward')};
 const entity=(kind,name,local)=>({kind,name,summary:name,links:local?[{kind:'entity',id:local}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:entity('place','Yard'),port:entity('place','Port'),mill:entity('shop','Mill','yard'),
  baker:entity('shop','Baker','port'),council:entity('kingdom','Council','port'),guild:entity('guild','Boatmen','port'),
  farm:entity('kingdom','Farm','yard'),fields:entity('settlement','Fields','yard')},facts:{}};
 const org=id=>({entryRole:'clerk',roles:{clerk:{title:'Clerk',rank:0,permissions:[]},
  leader:{title:'Steward',rank:1,permissions:['appoint','treasury']}},
  members:{[id]:{role:'leader',joinedAt:0,standing:0}},objectives:{},open:true});
 s.organisations={guild:org('a'),council:org('b'),farm:org('a')};
 s.economy={currencyUnit:'copper',balances:{a:20,b:10,mill:30,baker:30,council:3,guild:5,fields:5,farm:5},professions:{}};
 s.goods={items:{grain:{name:'Grain',kind:'food'},rice:{name:'Rice',kind:'food'}},recipes:{},
  stocks:{mill:{grain:4},baker:{rice:3},a:{},b:{grain:2},fields:{grain:12}}};
 s.civilianSettlements={fields:{name:'Fields',location:'yard',founder:'farm',food:'grain',population:10,storage:100,
  productivity:10,resident:10,allocated:0,displaced:0,infrastructure:100,stability:80,shortageDays:0,revision:0,
  fiscal:{reserveCoins:5,dailyCap:1,levyPercent:10}}};
 const counter=(location,vendor,item)=>({location,progress:0,goods:{kind:'buy',vendor,item,quantity:2,price:3,cost:0,dc:0,seconds:30,uses:4}});
 s.targets.producer=counter('yard','mill','grain');s.targets.retailer=counter('port','baker','rice');
 s.targets.road={location:'yard',travel:{to:'port',seconds:3600,cost:0,requires:['walk']},progress:0};
 validate(s);
 const inputs={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},
  economicMobility:{version:1},tradeRoutes:{freight:{source:'producer',outlet:'retailer',price:5,limit:2,resale:8}}};
 const n=step(s,{...scope(s),intent:'gm-register',inputs});
 return step(n,{...scope(n),intent:'gm-register',inputs:{economicPolitics:{version:1,ports:{council:{location:'port'}}}}});
}
const arrive=s=>{const bought=step(s,act(s,'buy','producer'));return step(bought,act(bought,'move','road'));};
const embargo={kind:'embargo-route',route:'freight'};
const charter={kind:'charter-route',route:'freight',organisation:'guild'};
const rate={kind:'set-tariff',percent:10};

test('customs use real buyer funds, carry fractional copper and leave the advertised price to the carrier',()=>{
 const s=town();
 assert.deepEqual(tradeGoals(s,'b','council'),[{kind:'set-tariff',district:'council',percent:5}]);
 const n=step(s,law(s,rate)),a=arrive(n),b=step(a,act(a,'sell','freight'));
 assert.equal(b.economy.balances.a,22);assert.equal(b.economy.balances.council,3);
 assert.equal(customs(b).fraction,50);
 const c=step(b,act(b,'buy','freight-retail')),d=step(c,act(c,'sell','freight'));
 assert.equal(d.economy.balances.a,c.economy.balances.a+5);
 assert.equal(d.economy.balances.baker,c.economy.balances.baker-6);
 assert.equal(d.economy.balances.council,4);
 assert.equal(d.economy.circulation.books.baker.purchases,11);
 assert.equal(customs(d).fraction,0);assert.equal(tradeView(d,'a','council').customsReceived,'1');
 const poor=structuredClone(c);poor.economy.balances.baker=5;
 assert.equal(prepareTrade(poor,'a',poor.targets.freight.goods).reason,'market-demand');
});
test('exclusive rights follow actual membership, a local treasury can reopen, and embargoes expire',()=>{
 const s=town(),n=step(s,law(s,charter)),a=arrive(n);
 assert.equal(freightPermitted(a,'a','freight'),true);
 assert.equal(freightPermitted(a,'b','freight'),false);
 assert.equal(resolveCurrent(a,act(a,'sell','freight','b'),'second').state,a);
 assert.equal(tradeView(a,'a','council').routes[0].organisation,'Boatmen');
 step(a,act(a,'sell','freight'));
 const b=step(a,law(a,{kind:'reopen-route',route:'freight'})),c=step(b,law(b,embargo));
 assert.equal(freightPermitted(c,'a','freight'),false);
 assert.equal(resolveCurrent(c,act(c,'sell','freight'),'player').state,c);
 c.time+=7*86400;
 assert.equal(freightPermitted(c,'a','freight'),true);
 assert.equal(tradeView(c,'a','council').routes[0].status,'open');
});
test('an active trade treaty protects the lane, ordinary private barter stays outside customs, and public copies cannot bypass',()=>{
 const s=town(),n=step(s,law(s,rate)),c=step(n,law(n,embargo)),p=c.targets.freight.goods;
 assert.equal(importAllowed(c,{...p},5,'a'),true);
 c.targets.alternate=structuredClone(c.targets.freight);
 assert.equal(importAllowed(c,c.targets.alternate.goods,5,'a'),false);
 c.politics={treaties:{grain:{kind:'trade',status:'active',from:'farm',to:'council'}}};
 assert.equal(importAllowed(c,p,5,'a'),true);assert.equal(importCharge(c,p),undefined);
 assert.equal(tradeView(c,'b','council').routes[0].status,'treaty');
 assert.ok(tradeChoices(c,'b','council').some(x=>x.kind==='reopen-route'));
});
test('orders require a real local mandate and reject forged entries, unknown routes and wrong jurisdictions',()=>{
 const s=town(),n=arrive(s);
 assert.equal(tradeView(s,'a','council'),undefined);
 assert.equal(resolveCurrent(n,law(n,embargo,'a'),'player').state,n);
 for(const x of [{...charter,organisation:'council'},{...rate,percent:26},{...rate,percent:1.5},{...embargo,until:100},
                 {...embargo,route:'producer'},{...embargo,district:'fields'}])
  assert.equal(resolveCurrent(s,law(s,x),'second').state,s);
 const c=step(s,law(s,charter));
 for(const x of [{orders:{ghost:{kind:'embargo',by:'council',issued:0}}},{percent:60,changedAt:0},{fraction:100,collected:'1'},
                 {orders:{freight:{...customs(c).orders.freight,issued:c.time+1}}}]){
  const d=structuredClone(c);Object.assign(customs(d),x);assert.throws(()=>validateTradePolicy(d));
 }
});
test('an established merchant lane pays the district and keeps staple deliveries open in a shortage',()=>{
 const s=town();
 // This older public bid has a merchant policy instead of a standing route
 // or a retail quote. Everyone can bring cargo to the same destination.
 s.targets.older={location:'yard',progress:0,goods:{kind:'sell',item:'rice',price:6,quantity:2,retail:false,
  vendor:'mill',cost:0,seconds:60,dc:0,uses:4}};
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:45,diligence:75,caution:40,compassion:85,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',
  livelihood:{coinReserve:2,stock:{},opportunities:{retailer:'buy-rice',older:'sell-rice'},
   commerce:[{buy:'retailer',sell:'older',margin:1}]}};
 s.civilianSettlements.fields.food='rice';s.goods.stocks.fields.rice=5;
 s.goods.stocks.a.rice=2;
 validate(s);
 const n=step(s,law(s,{kind:'set-tariff',district:'fields',percent:20},'a'));
 assert.equal(importCharge(n,n.targets.older.goods).amount,1);
 const c=step(n,act(n,'sell','older'));
 assert.equal(c.economy.balances.fields,6);assert.equal(c.economy.balances.a,26);
 assert.equal(c.economy.balances.mill,23);
 assert.equal(c.economy.circulation.books.mill.purchases,7);
 const d=step(n,law(n,{kind:'embargo-route',district:'fields',route:'older'},'a'));
 assert.equal(freightPermitted(d,'a','older'),false);
 d.goods.stocks.fields.rice=2;
 assert.ok(tradeGoals(d,'a','fields').some(x=>x.kind==='set-tariff'&&x.percent===0));
 assert.equal(freightPermitted(d,'a','older'),true);
 assert.equal(importCharge(d,d.targets.older.goods),undefined);
 assert.equal(tradeView(d,'a','fields').routes[0].status,'relief');
 d.goods.stocks.fields.rice=3;
 assert.equal(freightPermitted(d,'a','older'),false);
});

test('a sponsor needs a real local carrier and a willing, independent official to win a non-food charter',()=>{
 const s=town();
 s.goods.items.rice={kind:'material',name:'Clay'};
 s.targets.inbound={location:'yard',progress:0,goods:{kind:'sell',item:'rice',price:6,quantity:2,retail:false,
  vendor:'mill',cost:0,seconds:60,dc:0,uses:4}};
 const npc={personality:{ambition:80,diligence:75,caution:40,compassion:30,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
 s.actors.a.controller='world';s.actors.a.agency=structuredClone(npc);
 s.actors.b.location='yard';
 s.world.entities.guild.links.push({kind:'entity',id:'yard'});
 s.organisations.guild.members={b:{role:'leader',joinedAt:0,standing:0}};
 validate(s);
 const picks=x=>tradeGoals(x,'a','fields').filter(p=>p.kind==='charter-route');
 assert.deepEqual(picks(s),[]);
 const grant=step(s,law(s,{kind:'sponsor-district',district:'fields',org:'guild'}));
 assert.deepEqual(picks(grant),[]);
 grant.actors.b.controller='world';grant.actors.b.agency={...npc,livelihood:{coinReserve:2,stock:{},
  opportunities:{retailer:'buy-clay',inbound:'sell-clay'},commerce:[{buy:'retailer',sell:'inbound',margin:1}]}};
 validate(grant);
 assert.deepEqual(picks(grant),[{kind:'charter-route',district:'fields',route:'inbound',organisation:'guild'}]);
 const enacted=step(grant,act(grant,'npc-turn','a'));
 assert.equal(freightPermitted(enacted,'b','inbound'),true);
 assert.equal(freightPermitted(enacted,'a','inbound'),false);
 assert.equal(tradeView(enacted,'a','fields').routes[0].status,'charter');
 grant.time+=7*86400;
 assert.deepEqual(picks(grant),[]);
});
test('a sovereign treaty protects trade through a locally administered district without transferring the till',()=>{
 const s=town(),n=step(s,law(s,rate)),b=step(n,law(n,embargo));
 const c=step(b,{...scope(b),intent:'gm-register',inputs:{politicalGeography:{version:1,provinces:{
  lands:{name:'Farmlands',seat:'yard',locations:['yard'],administration:'farm',sovereign:'guild'},
  harbour:{name:'Harbour',seat:'port',locations:['port'],sovereign:'council'}
 }}}});
 const p=c.targets.freight.goods;
 assert.equal(freightPermitted(c,'a','freight'),false);
 c.politics={treaties:{accord:{kind:'trade',status:'active',from:'council',to:'guild'}}};
 assert.equal(freightPermitted(c,'a','freight'),true);
 assert.equal(importCharge(c,p),undefined);
 assert.equal(tradeView(c,'b','council').routes[0].status,'treaty');
 c.politics.treaties.accord.status='ended';assert.equal(freightPermitted(c,'a','freight'),false);
 c.politics.treaties.accord={kind:'alliance',status:'active',from:'farm',to:'council'};
 assert.equal(freightPermitted(c,'a','freight'),true);
 assert.deepEqual(c.economy.balances,b.economy.balances);
});
