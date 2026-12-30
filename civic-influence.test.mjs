import {test} from 'node:test';
import assert from 'node:assert/strict';
import {livelihoodGoals} from './npc-livelihood.mjs';
import {calendarTargetView} from './validation-targets.mjs';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';
import {localDesk} from './family-support.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {influenceChoices,influenceGoals,influenceView} from './civic-influence.mjs';

const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'bid-'+s.revision});
const ledger=s=>s.economy.circulation.enterprises.political.districts.district.influence;
const request=(s,actorId,kind,x={})=>({...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs:{district:'district',kind,...x}});
const totals=s=>[Object.values(s.economy.balances).reduce((a,b)=>a+b,0),Object.values(s.goods.stocks).reduce((a,b)=>a+(b.grain??0),0)];
function step(s,q){
 const principal=s.actors[q.actorId]?.controller??'gm',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.deepEqual(totals(out.state),totals(s));
 assert.equal(resolveCurrent(out.state,q,principal).state,out.state);
 return out.state;
}
function reject(s,id,kind,x){
 assert.equal(resolveCurrent(s,request(s,id,kind,x),s.actors[id].controller).state,s);
}
function setup(){
 const s=currentFixture();
 for(const id of ['a','b','c','d'])s.actors[id]={...structuredClone(s.actors.a),controller:'person-'+id,living:ordinaryHuman('Trader '+id)};
 s.world={gm:'gm',entities:{},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:10,b:10,c:10,d:10,district:40,council:20,guild:20},professions:{}};
 s.goods={items:{grain:{name:'Grain',kind:'food'}},stocks:{a:{grain:5},b:{},c:{},d:{grain:4},guild:{grain:7},district:{grain:5},council:{}},recipes:{}};
 s.organisations={};
 for(const [k,kind] of Object.entries({yard:'place',district:'settlement',council:'organisation',guild:'organisation'}))
  s.world.entities[k]={name:k,kind,summary:k,links:[],revision:0};
 for(const [org,id] of Object.entries({council:'b',guild:'a'}))s.organisations[org]={
  roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:1,permissions:['appoint','treasury']}},
  members:{[id]:{role:'leader',joinedAt:0,standing:80}},objectives:{},entryRole:'member',open:false};
 s.civilianSettlements={district:{name:'District',location:'yard',founder:'council',food:'grain',population:100,storage:100,productivity:5,
  fiscal:{reserveCoins:10,levyPercent:10,dailyCap:5},resident:100,displaced:0,allocated:0,infrastructure:100,stability:80,
  shortageDays:0,governance:{confidence:{council:60},grievances:0,serviceDays:{}},revision:0}};
 validate(s);
 return step(s,{...scope(s),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},
  enterpriseGovernance:{version:1},enterpriseNetworks:{version:1},economicMobility:{version:1},economicPolitics:{version:1}}});
}
function autonomous(s,id){
 const a=s.actors[id];a.controller='world';a.agency={personality:{ambition:50,diligence:70,caution:75,compassion:70,sociability:60},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:300,nextAt:0}};
 validate(s);return influenceGoals(s,id,'district')[0];
}
const terms={quantity:2,price:4,kickback:0};
test('independent signatures, private payments, voluntary delivery, reload and investigation',()=>{
 const s=setup(),n=step(s,request(s,'a','offer-provisions',{...terms,kickback:1})),ref={proposal:n.revision};
 assert.deepEqual(influenceView(n,'c','district').private,[]);
 assert.equal(influenceView(n,'b','district').private[0].kickback,1);
 reject(n,'a','approve-provisions',ref);reject(n,'a','supply-provisions',ref);reject(n,'c','approve-provisions',ref);
 const approved=step(n,request(n,'b','approve-provisions',ref));
 assert.deepEqual(approved.economy.balances,s.economy.balances);assert.deepEqual(approved.goods,s.goods);
 reject(approved,'b','supply-provisions',ref);
 const paid=step(approved,request(approved,'a','supply-provisions',ref));
 assert.equal(paid.economy.balances.district,36);assert.equal(paid.economy.balances.a,13);assert.equal(paid.economy.balances.b,11);
 assert.equal(paid.goods.stocks.district.grain,7);assert.equal(paid.goods.stocks.a.grain,3);
 reject(paid,'a','supply-provisions',ref);reject(paid,'b','audit-provisions',ref);reject(paid,'a','audit-provisions',ref);
 const reloaded=decodeCurrent(JSON.stringify(paid),paid.campaignId);
 assert.equal(influenceView(reloaded,'c','district').scandals,0);
 const exposed=step(reloaded,request(reloaded,'c','audit-provisions',ref));
 assert.equal(influenceView(exposed,'c','district').scandals,1);
 assert.equal(exposed.civilianSettlements.district.governance.confidence.council,58);
 assert.equal(exposed.organisations.council.members.b.standing,75);
 reject(exposed,'d','audit-provisions',ref);reject(exposed,'a','offer-provisions',terms);
});
test('public sponsorship wins equal bids, moves existing funds, never invents an offence',()=>{
 const s=setup();reject(s,'c','sponsor-district',{org:'guild'});
 const grant=step(s,request(s,'a','sponsor-district',{org:'guild'}));
 assert.equal(grant.economy.balances.guild,17);assert.equal(grant.economy.balances.district,43);
 reject(grant,'a','sponsor-district',{org:'guild'});
 const first=step(grant,request(grant,'d','offer-provisions',terms));
 const second=step(first,request(first,'a','offer-provisions',{...terms,org:'guild'})),ref={proposal:second.revision};
 assert.equal(autonomous(structuredClone(second),'b').proposal,ref.proposal);
 const approved=step(second,request(second,'b','approve-provisions',ref));
 reject(approved,'b','approve-provisions',{proposal:first.revision});
 const paid=step(approved,request(approved,'a','supply-provisions',ref));
 assert.equal(paid.economy.balances.guild,21);assert.equal(paid.economy.balances.a,10);assert.equal(paid.goods.stocks.guild.grain,5);
 assert.ok(influenceChoices(paid,'c','district').some(x=>x.kind==='audit-provisions'));
 const clear=step(paid,request(paid,'c','audit-provisions',ref));
 assert.equal(influenceView(clear,'c','district').scandals,0);
 assert.deepEqual(clear.civilianSettlements.district.governance,s.civilianSettlements.district.governance);
});
test('access, holdings, independent judgment and the public reserve are rechecked',()=>{
 const s=setup();assert.equal(autonomous(structuredClone(s),'d').kind,'offer-provisions');
 for(const patch of [{kickback:-1},{kickback:3},{org:'council'},{price:7},{quantity:6},{bidder:'d'}])
  reject(s,'a','offer-provisions',{...terms,...patch});
 const n=step(s,request(s,'a','offer-provisions',{...terms,org:'guild',kickback:1})),ref={proposal:n.revision};
 assert.equal(autonomous(structuredClone(n),'b').kind,'reject-provisions');
 const conflict=structuredClone(n);conflict.organisations.guild.members.b={role:'member',joinedAt:0,standing:0};
 reject(conflict,'b','approve-provisions',ref);
 const declined=step(n,request(n,'b','reject-provisions',ref));assert.equal(influenceView(declined,'a','district').offers,0);
 const accepted=step(n,request(n,'b','approve-provisions',ref));
 for(const alter of [x=>x.economy.balances.district=13,x=>x.goods.stocks.district.grain=99,
  x=>x.goods.stocks.guild.grain=1,x=>x.civilianSettlements.district.founder='guild']){
  const changed=structuredClone(accepted);alter(changed);validate(changed);reject(changed,'a','supply-provisions',ref);
 }
 const withdrawn=step(accepted,request(accepted,'a','withdraw-provisions',ref));assert.deepEqual(withdrawn.economy.balances,s.economy.balances);
 const forged=structuredClone(accepted);ledger(forged).bids[ref.proposal].kickback=99;assert.throws(()=>validate(forged));
});
test('autonomous tenders require separate decisions under pressure, with no action by the player',()=>{
 const s=setup();
 for(const id of ['d','b']){
  s.economy.balances[id]=0;
  autonomous(s,id);
 }
 const turn=(state,id)=>step(state,{...scope(state),actorId:id,targetId:id,intent:'npc-turn'});
 // The same financial need leaves a cautious merchant's terms honest.
 assert.equal(influenceGoals(s,'d','district')[0].kickback,0);
 const traits={ambition:85,caution:20,compassion:20};
 Object.assign(s.actors.d.agency.personality,traits);
 const offer=influenceGoals(s,'d','district')[0];assert.equal(offer.kickback,1);
 const bid=turn(s,'d');
 assert.equal(ledger(bid).bids[bid.revision].kickback,1);
 assert.equal(influenceGoals(bid,'b','district')[0].kind,'reject-provisions');
 Object.assign(bid.actors.b.agency.personality,traits);
 assert.equal(influenceGoals(bid,'b','district')[0].kind,'approve-provisions');
 const signed=turn(bid,'b');assert.deepEqual(signed.economy.balances,s.economy.balances);
 assert.equal(ledger(signed).bids[bid.revision].official,'b');
 const delivered=turn(signed,'d');
 assert.equal(delivered.economy.balances.b,1);assert.equal(delivered.economy.balances.d,offer.price-1);
 assert.deepEqual(delivered.goods.stocks.a,s.goods.stocks.a);assert.equal(delivered.economy.balances.a,10);
});
test('past shortages do not trigger procurement and expired tenders cannot be revived',()=>{
 const s=setup();s.time=86400;s.civilianSettlements.district.shortageDays=1;
 s.goods.stocks.district.grain=90;
 assert.equal(autonomous(structuredClone(s),'d'),undefined);
 s.goods.stocks.district.grain=8;
 const n=step(s,request(s,'a','offer-provisions',terms)),ref={proposal:n.revision};
 n.time+=7*86400;validate(n);reject(n,'b','approve-provisions',ref);
 assert.equal(influenceView(n,'b','district').offers,0);
 const next=step(n,request(n,'a','offer-provisions',terms));assert.equal(ledger(next).bids[ref.proposal],undefined);
});
test('without confidence tracking an independent audit can still expose a payout',()=>{
 const s=setup();delete s.civilianSettlements.district.governance;
 const n=step(s,request(s,'a','offer-provisions',{...terms,kickback:1})),ref={proposal:n.revision};
 const accepted=step(n,request(n,'b','approve-provisions',ref)),paid=step(accepted,request(accepted,'a','supply-provisions',ref));
 const checked=step(paid,request(paid,'c','audit-provisions',ref));
 assert.equal(ledger(checked).scandals,1);assert.equal(checked.civilianSettlements.district.governance,undefined);
 checked.time+=7*86400;validate(checked);
 assert.ok(influenceChoices(checked,'a','district').some(x=>x.kind==='offer-provisions'));
});

test('a civic bid shares the current affiliation list but never an old permission, need or stock count',()=>{
 const s=setup(),read=calendarTargetView();
 autonomous(s,'a');
 const offer=()=>{
  const selected=livelihoodGoals(read(s,new Set()),'a').find(x=>x.inputs?.kind==='offer-provisions')?.inputs;
  assert.deepEqual(selected,influenceGoals(s,'a','district').find(x=>x.kind==='offer-provisions'));
  return selected;
 };
 assert.equal(offer().org,undefined);
 delete s.goods.stocks.a.grain;
 assert.equal(offer().org,'guild');
 s.organisations.guild.members.a.role='member';
 assert.equal(offer(),undefined);
 s.organisations.guild.members.a.role='leader';
 s.goods.stocks.guild.grain=2;
 assert.equal(offer().quantity,2);
 s.goods.stocks.district.grain=95;
 assert.equal(offer(),undefined);
});
