import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,terms,grantInputs,register,scope,step,perform} from './estate-charters.fixture.mjs';
import {estateLedger,registerEstates,validateEstates,pauseEstates} from './estate-charters.mjs';
import {estateChoices,estateGoals,estateView,nextEstateBoundary} from './estate-actions.mjs';
import {validate,resolveCurrent,inspectLocalActions} from './engine.mjs';
import {compactScene} from './gm-turn.mjs';
import {localDesk} from './family-support.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const day=86400,province='manor',ledger=s=>estateLedger(s,province);
const order=kind=>({kind,province}),pay=order('pay-estate');
function due(days=10){const s=estateWorld();s.time+=days*day;return s;}
function refuse(s,id,x){
 const req={...scope(s),actorId:id,targetId:localDesk(s,id),intent:'enterprise',inputs:x};
 const out=resolveCurrent(s,req,s.actors[id].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function agency(s,id,diligence=70){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{diligence,compassion:70,caution:50,ambition:60,sociability:50},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}
test('a charter begins now and cannot import a backlog, a duplicate grant or a new sovereign',()=>{
 const s=estateWorld(false);s.time+=125*day;validate(s);
 assert.deepEqual(estateView(s,'b'),[]);assert.equal(nextEstateBoundary(s,'b'),Infinity);
 const n=register(s,grantInputs);
 assert.equal(ledger(n).elapsed,0);assert.equal(ledger(n).due,0);assert.equal(n.time,s.time);
 assert.deepEqual(n.economy,s.economy);assert.deepEqual(n.actors,s.actors);
 for(const grant of [{paid:1},{since:1},{termDays:20},{firstDays:91},{amount:0},{liege:'manor'},{liege:'x'}]){
  const inputs={estateCharters:{version:1,grants:{manor:{...terms,...grant}}}};
  const r=resolveCurrent(s,{...scope(s),intent:'gm-register',inputs},'gm');
  assert.equal(r.result.status,'rejected');assert.equal(r.state,s);
 }
 const dup=resolveCurrent(n,{...scope(n),intent:'gm-register',inputs:grantInputs},'gm');
 assert.equal(dup.result.status,'rejected');assert.equal(dup.state,n);
 const other=structuredClone(n);other.politicalGeography.provinces.court.sovereign='house';
 assert.throws(()=>validateEstates(other),/authority/);
 for(const patch of [{paused:2},{paid:1},{served:1},{remitted:1},{amount:-1},{amendment:{}},{lastOffer:1}]){
  const broken=structuredClone(n);Object.assign(ledger(broken).grant,patch);assert.throws(()=>validate(broken));
 }
});
test('a subholding can owe service to a landed house but never to itself through an intermediary',()=>{
 const s=estateWorld(false),p=s.politicalGeography.provinces;
 p.lower={...p.manor,administration:'lower',seat:'farm',locations:['farm']};
 s.world.entities.lower={...s.world.entities.house};s.families.lower={...s.families.house,organisation:'lower'};
 s.organisations.lower=structuredClone(s.organisations.house);s.economy.balances.lower=100;
 registerEstates(s,{version:1,grants:{lower:{...terms,liege:'manor'},manor:terms}});
 assert.equal(estateLedger(s,'lower').liege,'house');
 ledger(s).grant.liege='lower';assert.throws(()=>validateEstates(s),/circular/);
});
test('treasury roles, presence, reserves and the real date govern payment. No personal tax or roll',()=>{
 const early=due(9);refuse(early,'b',pay);
 assert.equal(nextEstateBoundary(early,'b'),early.time+day);
 assert.equal(nextEstateBoundary(early,'a'),Infinity);
 const s=due();refuse(s,'a',pay);refuse(s,'c',pay);refuse(s,'b',{...pay,amount:1});
 const away=structuredClone(s);away.actors.b.location='port';refuse(away,'b',pay);
 const role=structuredClone(s);role.organisations.house.roles.leader.permissions=['appoint','command'];refuse(role,'b',pay);
 const held=structuredClone(s);held.organisations.house.livelihood={coinReserve:96,stock:{},opportunities:{}};
 validate(held);refuse(held,'b',pay);
 const {state:n,result}=perform(s,'b',pay);
 assert.equal(n.time,s.time+300);assert.equal(n.rng,s.rng);assert.equal(result.finance.terms,1);
 assert.deepEqual(n.economy.balances,{...s.economy.balances,house:95,crown:105});
 assert.equal(ledger(n).due,0);refuse(n,'b',pay);
});
test('waiting accrues obligations in constant space and a receipt settles only funded whole terms',()=>{
 const s=due(1000);s.economy.balances.house=17;
 assert.equal(ledger(s).accrued,12);assert.equal(ledger(s).overdue,11);
 const n=perform(s,'b',pay).state;
 assert.equal(ledger(n).due,9);assert.equal(ledger(n).overdue,8);assert.equal(ledger(n).grant.paid,3);
 assert.equal(n.economy.balances.house,2);assert.equal(n.economy.balances.crown,115);
 refuse(n,'b',pay);assert.equal(ledger(s).settled,0);
});
test('occupation pauses obligations on either side, conserving prewar debt and the grace period',()=>{
 for(const location of ['yard','port']){
  const s=due(22);s.militaryFronts={f:{location,owner:'foreign'}};
  assert.equal(ledger(s).standing,'suspended');assert.deepEqual(estateChoices(s,'b'),[]);
  const n={...s,time:s.time+365*day};pauseEstates(s,n);
  assert.equal(ledger(s).grant.paused,0);assert.equal(ledger(n).due,1);
  n.militaryFronts={f:{location,owner:'crown'}};
  assert.equal(ledger(n).standing,'due');n.time+=2*day;
  assert.equal(ledger(n).overdue,1);
 }
});
test('public and officer records stay distinct, including menus and routine dialogue',()=>{
 const s=due();
 assert.equal(estateView(s,'a')[0].office,'Baron');assert.ok(!estateView(s,'a')[0].account);
 assert.equal(estateView(s,'b')[0].account.due,1);assert.equal(estateView(s,'c')[0].account.due,1);
 s.actors.d.location='port';assert.deepEqual(estateView(s,'d'),[]);
 const panel=compactScene(s,'a',{records:['estates']}).status.windows;
 assert.equal(panel[0].kind,'estates');assert.doesNotMatch(JSON.stringify(panel),/copper|due|paid|arrears|remitted/);
 assert.ok(!compactScene(s,'a',{scene:'dialogue'}).status.windows.some(w=>w.kind==='estates'));
 assert.ok(!inspectLocalActions(s,'a',s.actors.a.controller).options.some(x=>x.inputs?.kind==='pay-estate'));
 assert.ok(inspectLocalActions(s,'b','b').options.some(x=>x.inputs?.kind==='pay-estate'));
});
test('one negotiated copper changes only a future term and needs a distinct approving officer',()=>{
 const lower=order('reduce-dues'),raise=order('increase-dues'),accept=order('accept-dues'),reject=order('refuse-dues');
 const s=due();refuse(s,'b',lower);refuse(s,'c',raise);
 const n=perform(s,'b',pay).state;refuse(n,'c',lower);refuse(n,'b',raise);
 const a=perform(n,'b',lower).state;
 assert.equal(ledger(a).grant.amount,5);refuse(a,'b',accept);refuse(a,'c',raise);
 assert.equal(estateView(a,'c')[0].account.offer.rate,4);
 const b=perform(a,'c',accept).state;assert.equal(ledger(b).grant.amount,4);
 assert.equal(ledger(b).settled,1);assert.deepEqual(n.economy,b.economy);
 refuse(b,'c',raise);refuse(b,'c',accept);
 b.time+=ledger(b).next;const m=perform(b,'b',pay).state;
 assert.equal(m.economy.balances.house,91);
 const r=perform(m,'c',raise).state,f=perform(r,'b',reject).state;
 assert.equal(ledger(f).grant.amount,4);
 r.time+=14*day;refuse(r,'b',accept);refuse(r,'b',reject);
});
test('a frugal house and its court can bargain independently, with refusal preserved',()=>{
 const s=perform(due(),'b',pay).state;s.economy.balances.house=10;
 agency(s,'b');agency(s,'c');validate(s);
 assert.deepEqual(estateGoals(s,'b'),[order('reduce-dues')]);
 const n=step(s,{actorId:'b',targetId:'b',intent:'npc-turn'}).state;
 assert.deepEqual(estateGoals(n,'c'),[order('accept-dues')]);
 n.actors.c.agency.personality.compassion=10;
 assert.deepEqual(estateGoals(n,'c'),[order('refuse-dues')]);
 const end=step(n,{actorId:'c',targetId:'c',intent:'npc-turn'}).state;
 assert.equal(ledger(end).grant.amount,5);assert.ok(!ledger(end).grant.amendment);
});
test('a distant steward can settle the first due date during an unrelated player wait',()=>{
 const s=due();s.time-=900;agency(s,'b',15);validate(s);
 const q={...scope(s),actorId:'c',intent:'wait',targetId:'wait-period-3601'};
 const out=lockedGameplayOperation(s,q,'c',{worldTurns:5,maxSeconds:3601});
 assert.equal(out.result.status,'committed',out.result.reason);
 assert.equal(ledger(out.state).grant.paid,1);assert.equal(out.state.economy.balances.crown,105);
 assert.equal(out.state.economy.balances.c,3);assert.equal(ledger(s).grant.paid,0);
});
