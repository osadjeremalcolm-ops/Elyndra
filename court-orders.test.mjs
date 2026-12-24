import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld} from './estate-charters.fixture.mjs';
import {installPolitics,politicalEconomy} from './political-economy.mjs';
import {validateFiscal,dutyPercent,fiscalView} from './fiscal-policy.mjs';
import {validateWorks,worksView} from './public-works.mjs';
import {validateCivilians} from './civilian-economy.mjs';
import {inspectionSeconds,validateBorderPolicy} from './border-policy.mjs';
import {orderSubjects,orderByKind,petitionGround,prepareOrder,applyOrder} from './court-orders.mjs';

const day=86400;
function yard({founder='house',balance=28,location='yard'}={}){
 const s=estateWorld(false);
 s.courtGovernment={version:1,seats:{manor:{},court:{}}};
 s.world.entities.town={kind:'town',name:'West Ward',summary:'A small settlement.',links:[],revision:0};
 s.goods.items.grain={kind:'food',name:'Grain'};s.goods.stocks.town={grain:50};s.economy.balances.town=balance;
 s.civilianSettlements={town:{name:'West Ward',location,founder,food:'grain',population:100,resident:95,displaced:5,
  allocated:0,storage:80,productivity:24,infrastructure:100,stability:68,shortageDays:0,revision:0,
  governance:{confidence:{[founder]:60},grievances:10,serviceDays:{}},fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
 installPolitics(s);validateCivilians(s);validateFiscal(s);validateWorks(s);
 return s;
}
const quote=(s,subject,id='b')=>prepareOrder(s,id,'manor','yard',subject);
const sign=(s,subject,p=quote(s,subject))=>applyOrder(s,'b','manor','yard',subject,p);
test('filing exposes public concerns without revealing budgets or giving a visitor authority',()=>{
 const s=yard({balance:20});
 assert.deepEqual(new Set(Object.values(orderByKind)),new Set(orderSubjects));
 assert.deepEqual(petitionGround(s,'manor','yard','relief'),{title:'Open household relief',urgent:true});
 assert.equal(quote(s,'relief'),undefined);
 s.economy.balances.town=100;
 assert.deepEqual(petitionGround(s,'manor','yard','relief'),{title:'Open household relief',urgent:true});
 assert.equal(quote(s,'relief','a'),undefined);
 assert.equal(quote(s,'relief','c'),undefined);
 assert.equal(petitionGround(s,'court','yard','relief'),undefined);
 delete s.courtGovernment;
 for(const subject of orderSubjects)assert.equal(quote(s,subject),undefined);
});
test('relief opens the public programme once and preserves the district reserve and claim checks',()=>{
 const s=yard({balance:24});s.economy.balances.a=0;
 const before={...s.economy.balances},p=quote(s,'relief');
 assert.equal(sign(s,'relief',p).amount,4);
 assert.deepEqual(s.economy.balances,before);
 assert.equal(fiscalView(s,'b','town').availableAid,undefined);
 assert.equal(fiscalView(s,'a','town').availableAid,2);
 assert.throws(()=>sign(s,'relief',p),/stale/);validateFiscal(s);
 s.time+=3*day;assert.equal(quote(s,'relief'),undefined);
 s.time+=4*day;assert.ok(quote(s,'relief'));
});
test('duty reduction and paid shifts use existing laws without a fabricated shift or wage',()=>{
 const s=yard(),cash={...s.economy.balances};
 const p=quote(s,'duty');assert.equal(dutyPercent(s,'town'),5);
 assert.equal(sign(s,'duty',p).percent,0);
 assert.equal(dutyPercent(s,'town'),0);assert.equal(quote(s,'duty'),undefined);
 politicalEconomy(s).districts.town.fiscal.percent=15;
 assert.equal(quote(s,'duty'),undefined);
 s.time+=7*day;assert.equal(sign(s,'duty').percent,10);
 assert.equal(sign(s,'works').shifts,4);
 assert.deepEqual(worksView(s,'town'),{remaining:4,wage:1,expires:s.time+3*day});
 assert.deepEqual(s.economy.balances,cash);assert.equal(s.civilianSettlements.town.stability,68);
 assert.equal(quote(s,'works'),undefined);validateWorks(s);validateFiscal(s);
});
test('re-quotation refuses forged, occupied, superseded, unaffordable and no longer urgent decisions',()=>{
 const s=yard(),p=quote(s,'relief');
 for(const change of [n=>n.militaryFronts={f:{location:'yard',owner:'occupier'}},
  n=>n.actors.b.location='port',n=>n.organisations.house.members.b.role='member',
  n=>n.economy.balances.town=23,n=>n.civilianSettlements.town.displaced=0]){
  const n=structuredClone(s);change(n);
  assert.throws(()=>sign(n,'relief',p),/stale/);assert.deepEqual(politicalEconomy(n).districts.town.fiscal,{});
 }
 assert.throws(()=>sign(s,'relief',{...p,plan:{...p.plan,amount:999}}),/stale/);
});
test('a public route can carry a grant to an outlying district, without spending its funds remotely',()=>{
 const s=yard({balance:12,location:'hamlet'});
 s.politicalGeography.provinces.manor.locations.push('hamlet');
 const remote=subject=>prepareOrder(s,'b','manor','hamlet',subject);
 assert.equal(remote('grant'),undefined);
 s.targets.track={location:'yard',travel:{to:'hamlet',seconds:1200,cost:0,requires:['walk']},progress:0,secret:true};
 assert.equal(remote('grant'),undefined);delete s.targets.track.secret;
 assert.equal(remote('relief'),undefined);assert.equal(remote('duty'),undefined);
 s.organisations.house.livelihood={coinReserve:94};
 s.targets.post={profession:{employer:'house',uses:2,wage:1}};
 const p=remote('grant'),cash={...s.economy.balances};
 const commit=()=>applyOrder(s,'b','manor','hamlet','grant',p);
 assert.equal(commit().contribution,4);
 assert.deepEqual(s.economy.balances,{...cash,town:16,house:96});assert.throws(commit,/stale/);
 assert.equal(remote('grant'),undefined);validateCivilians(s);
});
test('independent civic purse accepts existing limited sponsorship only, never outside spending orders',()=>{
 const s=yard({balance:14,founder:'crown'});
 for(const subject of ['duty','relief','works'])assert.equal(quote(s,subject),undefined);
 const cash={...s.economy.balances};
 assert.equal(sign(s,'grant').contribution,3);
 assert.deepEqual(s.economy.balances,{...cash,town:17,house:97});
 assert.equal(quote(s,'grant'),undefined);
 s.time+=7*day;assert.ok(quote(s,'grant'));
 s.economy.balances.town=21;assert.equal(quote(s,'grant'),undefined);
});
test('passage targets the oldest active local inspection only, and never changes a substituted order',()=>{
 const s=yard(),g=s.politicalGeography;
 s.time+=day;g.provinces.manor.sovereign='house';
 g.provinces.other={name:'Another shore',sovereign:'crown',locations:['shore'],seat:'shore'};
 s.targets.ferry={location:'shore',travel:{to:'yard',seconds:1200,cost:0,requires:['walk']},progress:0};
 g.orders.manor={court:{issued:s.time,officer:'b',by:'house'},other:{issued:s.time-1,officer:'b',by:'house'}};
 validateBorderPolicy(s);
 const p=quote(s,'passage');assert.equal(p.plan.from,'other');assert.equal(inspectionSeconds(s,'shore','yard'),300);
 const changed=structuredClone(s);changed.politicalGeography.orders.manor.other.issued=s.time;
 assert.throws(()=>sign(changed,'passage',p),/stale/);
 sign(s,'passage',p);assert.equal(inspectionSeconds(s,'shore','yard'),0);
 assert.equal(inspectionSeconds(s,'port','yard'),300);
 s.targets.back.secret=true;assert.equal(quote(s,'passage'),undefined);
 delete s.targets.back.secret;s.time+=3*day;
 assert.equal(quote(s,'passage'),undefined);
});
