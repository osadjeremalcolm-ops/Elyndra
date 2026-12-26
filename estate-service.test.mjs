import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCurrent,validate} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {estateWorld,perform,scope,step} from './estate-charters.fixture.mjs';
import {estateLedger} from './estate-charters.mjs';
import {validService,prepareService,applyService,serviceChoices,serviceGoals,serviceOpen,
 serviceView,maintainedRoad} from './estate-service.mjs';
import {prepareTravel} from './travel-law.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const day=86400,province='manor',ledger=s=>estateLedger(s,province);
const tender={kind:'commission-service',province,route:'road'},job={kind:'estate-service',province};
const due=()=>{const s=estateWorld();s.time+=10*day;return s;};
const commission=()=>perform(due(),'b',tender).state;
const choices=(s,id)=>serviceChoices(s,id,ledger(s));
const request=(s,actorId,inputs)=>({...scope(s),actorId,intent:'enterprise',targetId:localDesk(s,actorId),inputs});
function blocked(s,id,inputs){
 const out=resolveCurrent(s,request(s,id,inputs),s.actors[id].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function assign(s,id,diligence){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{diligence,compassion:50,caution:60,ambition:40,sociability:50},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}

test('a public commission pays each local shift and settles one term without a roll',()=>{
 const s=due();assert.deepEqual(choices(s,'b'),[tender]);
 blocked(s,'a',tender);blocked(s,'b',{...tender,route:'back'});blocked(s,'a',job);
 const n=perform(s,'b',tender).state;
 assert.equal(n.time-s.time,300);assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.deepEqual(serviceView(n,ledger(n)),{name:'Public road to Lake Court',remaining:2,wage:1,expires:n.time+7*day,paused:false});
 assert.deepEqual(choices(n,'a'),[job]);assert.deepEqual(choices(n,'d'),[job]);
 blocked(n,'b',job);blocked(n,'b',tender);blocked(n,'c',job);blocked(n,'b',{kind:'pay-estate',province});
 const {state:m,result:first}=perform(n,'a',job);
 assert.equal(first.finance.coinDelta,1);assert.equal(m.time-n.time,3600);
 assert.ok(m.actors.a.living.health.stamina<n.actors.a.living.health.stamina);
 assert.equal(ledger(m).due,1);assert.equal(ledger(m).settled,0);
 assert.equal(maintainedRoad(m,m.targets.road),false);
 assert.deepEqual(m.economy.balances,{...s.economy.balances,house:99,a:4});
 const {state:z,result:last}=perform(m,'d',job);
 assert.equal(last.finance.completed,true);assert.equal(z.time-m.time,3600);
 assert.equal(z.rng,s.rng);assert.equal(ledger(z).grant.served,1);assert.equal(ledger(z).due,0);
 assert.deepEqual(z.economy.balances,{...s.economy.balances,house:98,a:4,d:4});
 assert.equal(serviceOpen(z,ledger(z)),false);blocked(z,'a',job);
});
test('one volunteer may return, but a tied second shift cannot reuse a stale quote',()=>{
 const s=commission(),q=request(s,'d',job),p=prepareService(s,q);
 const n=perform(s,'a',job).state;
 assert.throws(()=>applyService(structuredClone(n),q,p),/overlapping/);
 const second=prepareService(n,q);assert.equal(second.shift,2);
 assert.throws(()=>applyService(structuredClone(n),q,second),/overlapping/);
 const z=perform(n,'a',job).state;
 assert.equal(z.economy.balances.a,5);assert.equal(ledger(z).settled,1);
});
test('only the maintained public crossing benefits, in either direction for thirty days',()=>{
 const s=perform(perform(commission(),'d',job).state,'a',job).state;
 assert.deepEqual(serviceView(s,ledger(s)),{name:'Public road to Lake Court',maintainedUntil:s.time+30*day});
 for(const [id,key] of [['d','road'],['c','back']]){
  const t=s.targets[key];assert.equal(maintainedRoad(s,t),true);
  assert.ok(prepareTravel(s.actors[id],t,s).action.seconds<t.travel.seconds);
  assert.equal(maintainedRoad(s,structuredClone(t)),false);
 }
 const war=structuredClone(s);war.militaryFronts={f:{owner:'invader',location:'port'}};
 assert.equal(maintainedRoad(war,war.targets.road),false);
 s.time+=30*day;
 assert.equal(maintainedRoad(s,s.targets.back),false);
 assert.equal(prepareTravel(s.actors.c,s.targets.back,s).action.seconds,1200);
 assert.equal(serviceView(s,ledger(s)),undefined);
});
test('uncompleted work expires without clawing back wages or repeatedly employing the same term',()=>{
 const s=commission(),n=perform(s,'a',job).state;
 n.time=s.time+7*day-3599;
 assert.equal(serviceOpen(n,ledger(n)),true);blocked(n,'d',job);
 n.time+=3599;
 assert.equal(serviceOpen(n,ledger(n)),false);
 assert.equal(ledger(n).due,1);assert.equal(n.economy.balances.a,4);
 blocked(n,'a',job);blocked(n,'b',tender);
 const z=perform(n,'b',{kind:'pay-estate',province}).state;
 assert.equal(ledger(z).due,0);assert.equal(z.economy.balances.house,94);
 z.time+=90*day;assert.deepEqual(choices(z,'b'),[tender]);
});
test('no work before the first term, below reserves, on private passages or through invented fields',()=>{
 const s=estateWorld();blocked(s,'b',tender);s.time+=10*day;
 for(const x of [{...job,wage:100},{...job,route:'road'},{...tender,officer:'d'},{...tender,route:'constructor'}])
  assert.equal(validService(request(s,'a',x)),false);
 for(const v of [{knowledge:'fact-house'},{requiresCompletion:'wall'},{rift:'across'},{cost:1},{requires:['fly']},{journey:{}}]){
  const n=structuredClone(s);Object.assign(n.targets.back.travel,v);
  assert.deepEqual(choices(n,'b'),[]);
 }
 s.organisations.house.livelihood={coinReserve:99};assert.deepEqual(choices(s,'b'),[]);
 const n=commission();n.actors.d.living.health.stamina=1;
 assert.deepEqual(choices(n,'d'),[]);blocked(n,'d',job);
 n.organisations.house.livelihood={coinReserve:100};
 assert.deepEqual(choices(n,'a'),[]);assert.equal(serviceView(n,ledger(n)).paused,true);
});
test('independent officers need local willing labour and a timely substantial obligation',()=>{
 const goals=(s,id)=>serviceGoals(s,id,ledger(s));
 const s=due();assign(s,'b',70);assert.deepEqual(goals(s,'b'),[]);
 assign(s,'d',20);assert.deepEqual(goals(s,'b'),[]);
 assign(s,'d',55);assert.deepEqual(goals(s,'b'),[tender]);
 ledger(s).grant.amount=1;assert.deepEqual(goals(s,'b'),[]);
 ledger(s).grant.amount=5;s.time+=15*day;assert.deepEqual(goals(s,'b'),[]);
 const n=commission();assert.deepEqual(goals(n,'a'),[]);
 assign(n,'a',50);assert.deepEqual(goals(n,'a'),[job]);
 n.lifecycles.a.ageSeconds=5*365*day;assert.deepEqual(goals(n,'a'),[]);
});
test('two workers starting together on the calendar earn one wage in the first hour',()=>{
 const s=due();assign(s,'b',75);assign(s,'d',55);validate(s);
 const n=step(s,{actorId:'b',targetId:'b',intent:'npc-turn'}).state;
 assert.equal(ledger(n).grant.service.officer,'b');assert.equal(n.economy.balances.house,100);
 assign(n,'a',55);n.actors.d.agency.routine.nextAt=n.time;validate(n);
 const q={...scope(n),actorId:'c',intent:'wait',targetId:'wait-period-3601'};
 const out=lockedGameplayOperation(n,q,'c',{worldTurns:5,maxSeconds:3601});
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 const m=out.state;
 assert.equal(m.economy.balances.house,99);assert.equal(m.economy.balances.a+m.economy.balances.d,7);
 assert.equal(ledger(m).grant.service.first.at,n.time+3600);assert.equal(ledger(m).settled,0);
});
test('corrupt or fabricated project records are rejected at the state boundary',()=>{
 const s=perform(commission(),'a',job).state;
 for(const fields of [{term:0},{reverse:'road'},{officer:'unknown'},{opened:s.time},
  {first:{actor:'b',at:s.time}},{first:{actor:'a',at:s.time-1}},{wage:20}]){
  const n=structuredClone(s);Object.assign(ledger(n).grant.service,fields);assert.throws(()=>validate(n));
 }
 const z=perform(s,'d',job).state;
 for(const fields of [{route:'back'},{reverse:'missing'},{completed:z.time+1},{extra:0}]){
  const n=structuredClone(z);Object.assign(ledger(n).grant.road,fields);assert.throws(()=>validate(n));
 }
});
