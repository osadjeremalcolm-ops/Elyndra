import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,decodeCurrent} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {addStreams,nextStreamBoundary,streamView,validateStreams} from './income-streams.mjs';
import {settleCirculation} from './economic-circulation.mjs';

const day=86400;
function dock(){
 return {time:123,history:{},actors:{a:{controller:'player'},b:{controller:'world',living:ordinaryHuman('Pilot')}},
  organisations:{port:{livelihood:{coinReserve:30},logistics:{offers:{small:{status:'offered',wage:4}}}},guild:{}},
  targets:{shift:{profession:{employer:'mill',uses:2,wage:4,premium:{bonus:1}}}},
  economy:{currencyUnit:'copper',balances:{a:9,b:2,port:5000000000,mill:1000000000,guild:37},
   fortunes:{version:1,profiles:{},streams:{}},militaryFunds:{port:500000},
   circulation:{version:1,books:{},enterprises:{firms:{mill:{holders:{},opening:'0',interest:'0',peak:'0'}}}}}};
}
const agreement=(from,to,amount,everyDays=1,periods=30)=>({from,to,amount,everyDays,periods,basis:'Agreed lease of the east dock.'});
function arrive(s,time){
 const n=structuredClone(s);n.time=time;
 settleCirculation(s,n,{targetId:'wait'},null,true);
 validateStreams(n);
 return n;
}
const money=s=>Object.values(s.economy.balances).reduce((sum,v)=>sum+BigInt(v),0n);
test('platinum-scale rents use real purses, full periods only and no extra trade or royalties',()=>{
 const s=dock(),before=money(s);
 addStreams(s,{rent:agreement('mill','port',100000000,7,4),licence:agreement('port','b',5000000,7,4)});
 assert.equal(money(s),before);
 assert.equal(nextStreamBoundary(s,'b'),7*day);
 assert.equal(nextStreamBoundary(s,'a'),Infinity);
 assert.deepEqual(streamView(s,'a'),[]);
 const early=arrive(s,7*day-1);
 assert.deepEqual(early.economy,s.economy);
 const first=arrive(early,7*day);
 assert.equal(first.economy.balances.b,5000002);
 const n=arrive(first,30*day),late=arrive(s,750*day);
 assert.deepEqual(late.economy,n.economy);
 assert.deepEqual(n.economy.balances,{a:9,b:20000002,port:5380000000,mill:600000000,guild:37});
 assert.equal(money(n),before);assert.deepEqual(n.economy.circulation,s.economy.circulation);
 assert.equal(nextStreamBoundary(n,'b'),Infinity);
 assert.equal(streamView(s,'b')[0].paid,0);
});
test('household reserves, posted premium work, treasury, freight and loan reserves outrank obligations',()=>{
 const s=dock();
 Object.assign(s.economy.balances,{b:10,mill:30,port:40});
 s.economy.circulation.enterprises.firms.mill.note={outstanding:12,due:5*day};
 addStreams(s,{work:agreement('port','guild',20),licence:agreement('b','guild',20),rent:agreement('mill','guild',20)});
 const n=arrive(s,day);
 assert.deepEqual(n.economy.balances,{a:9,b:2,port:34,mill:22,guild:59});
 assert.deepEqual(n.economy.militaryFunds,s.economy.militaryFunds);
 assert.equal(streamView(n,'port')[0].arrears,14);
 assert.equal(streamView(n,'mill')[0].arrears,12);
 assert.equal(money(s),money(n));
});
test('scarce cash and competing creditors settle in due order through interrupted or long passage',()=>{
 const s=dock();
 s.economy.balances.port=34;
 s.economy.balances.mill=20;
 addStreams(s,{rent:agreement('port','b',5,1,10),fee:agreement('port','guild',2,2,7),lease:agreement('mill','port',9,3,3)});
 let n=s;
 for(let i=1;i<=30;i++)n=arrive(n,i*day);
 const bulk=arrive(s,30*day);
 assert.deepEqual(n.economy,bulk.economy);
 assert.equal(money(n),money(s));
 assert.ok(streamView(n,'guild')[0].arrears>0);
 n.economy.balances.port+=80;
 const recovered=arrive(n,31*day);
 assert.equal(streamView(recovered,'guild')[0].arrears,0);
 assert.equal(streamView(recovered,'guild')[0].paid,14);
 assert.equal(money(recovered),money(n));
});
test('dead recipients and closed firms stop, remaining amounts never mint or overflow money',()=>{
 const s=dock();
 s.economy.balances.guild=Number.MAX_SAFE_INTEGER-3;
 addStreams(s,{rent:agreement('mill','guild',10),fee:agreement('port','b',2)});
 const n=arrive(s,day);
 assert.equal(streamView(n,'mill')[0].arrears,7);
 n.lifecycles={b:{death:{at:n.time}}};
 n.economy.circulation.enterprises.firms.mill.case={stage:'closed'};
 const end=arrive(n,20*day);
 assert.equal(streamView(end,'mill')[0].arrears,7);
 assert.equal(streamView(end,'b')[0].ended,n.time);
 assert.deepEqual(end.economy.balances,n.economy.balances);
 assert.equal(money(end),money(s));
});
test('no duplicate contract, forged past, implicit player transfer, unowned future shop or unsafe total',()=>{
 const s=dock(),good=agreement('port','mill',15);
 for(const fields of [{to:'a'},{from:'a'},{from:'mill'},{to:'wrong'},{basis:' '},{paid:15},{start:0},
  {periods:0},{everyDays:0},{amount:Number.MAX_SAFE_INTEGER},{amount:0.1}])
   assert.throws(()=>addStreams(s,{good,bad:{...good,...fields}}));
 assert.deepEqual(s.economy.fortunes.streams,{});
 const o=s.organisations.port;
 o.roles={officer:{permissions:['treasury']}};o.members={a:{role:'officer'}};
 assert.throws(()=>addStreams(s,{good}));delete o.members.a;
 const f=s.economy.circulation.enterprises.firms.mill;
 f.holders.a={units:10};assert.throws(()=>addStreams(s,{good}));delete f.holders.a;
 f.terms={founder:'b'};assert.throws(()=>addStreams(s,{good}));delete f.terms;
 addStreams(s,{good});assert.throws(()=>addStreams(s,{good}));
 s.economy.fortunes.streams.good.paid=1;
 assert.throws(()=>validateStreams(s));
});

test('only the GM can document a prior lease, and a split wait settles it once after reload',()=>{
 const s=currentFixture('standing-lease');
 s.actors.a.living=ordinaryHuman('Visitor');
 const shop=name=>({kind:'market',name,summary:name,links:[{kind:'entity',id:'yard'}],revision:0});
 s.world={gm:'gm',entities:{yard:{kind:'place',name:'Yard',summary:'The yard',revision:0,links:[]},
  mill:shop('Mill'),port:shop('Port')},facts:{}};
 s.economy={currencyUnit:'copper',professions:{},balances:{a:9,port:1000,mill:1000000000}};
 s.goods={items:{loaf:{name:'Loaf',kind:'food'}},recipes:{},stocks:{a:{},mill:{loaf:4},port:{loaf:6}}};
 for(const vendor of ['mill','port'])s.targets[vendor+'-food']={location:'yard',progress:0,
  goods:{kind:'buy',item:'loaf',quantity:1,vendor,price:1,uses:4,dc:0,cost:0,seconds:30}};
 const command=(s,id)=>({rulesVersion:s.rulesVersion,campaignId:s.campaignId,requestId:id,expectedRevision:s.revision});
 const q={...command(s,'dock-lease'),intent:'gm-register',inputs:{economicExpansion:{version:1},enterpriseExpansion:{version:1},
  economicHistory:{version:1,streams:{lease:agreement('mill','port',1000000,1,3)}}}};
 assert.equal(resolveCurrent(s,q,'player').state,s);
 const {state:opened,result}=resolveCurrent(s,q,'gm');
 assert.equal(result.status,'committed',result.reason);
 assert.deepEqual(opened.economy.balances,s.economy.balances);
 assert.equal(opened.time,s.time);
 assert.equal(resolveCurrent(opened,q,'gm').state,opened);
 const tick=(s,seconds,id)=>{
  const w={...command(s,id),actorId:'a',intent:'wait',targetId:'wait-period-'+seconds};
  const opts={worldTurns:1,maxSeconds:seconds};
  const {state:n,result:r}=lockedGameplayOperation(s,w,'player',opts);
  assert.equal(r.status,'committed',r.reason);
  validate(n);
  const after=decodeCurrent(JSON.stringify(n),s.campaignId);
  assert.equal(lockedGameplayOperation(after,w,'player',opts).state,after);
  return after;
 };
 const first=tick(opened,day-1,'eve'),last=tick(first,day+1,'two-days');
 assert.equal(first.economy.balances.mill,1000000000);
 assert.equal(last.economy.balances.mill,998000000);
 assert.equal(last.economy.balances.port,2001000);
 assert.equal(money(last),money(s));
 assert.equal(streamView(last,'mill')[0].paid,2000000);
 assert.equal(streamView(opened,'mill')[0].paid,0);
 last.economy.fortunes.streams.lease.paid++;
 assert.throws(()=>validate(last));
});
