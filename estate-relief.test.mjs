import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveCurrent,validate} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {estateWorld,perform,step} from './estate-charters.fixture.mjs';
import {estateLedger,pauseEstates} from './estate-charters.mjs';
import {validRelief,prepareRelief,applyRelief,reliefChoices,reliefGoals,reliefView,validateRelief} from './estate-relief.mjs';

const day=86400,province='manor',view=s=>estateLedger(s,province);
const file={kind:'petition-estate',province},aid={kind:'aid-estate',province};
const remit={kind:'remit-estate',province},decline={kind:'decline-estate',province};
const offers=(s,id)=>reliefChoices(s,id,view(s));
function blocked(s,actorId,inputs){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'reject-petition-'+s.revision,actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function poor(){
 const s=estateWorld();
 s.economy.balances.house=0;
 return s;
}
const submitted=()=>perform(poor(),'b',file).state;
function officer(s,id,compassion){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{ambition:60,diligence:70,caution:65,compassion,sociability:50},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}};
}
test('a house requests help, a separate court decides, and only their real treasuries move',()=>{
 const s=poor();assert.deepEqual(offers(s,'b'),[file]);
 blocked(s,'c',file);blocked(s,'c',aid);
 const first=perform(s,'b',file),n=first.state;
 assert.equal(n.time-s.time,300);assert.equal(n.rng,s.rng);
 assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.deepEqual(reliefView(n,view(n)),{reason:'funds',remainingSeconds:14*day});
 assert.deepEqual(offers(n,'c'),[aid,decline]);
 blocked(n,'b',file);blocked(n,'b',aid);blocked(n,'b',decline);blocked(n,'c',remit);
 const {state:m,result:r}=perform(n,'c',aid);
 assert.equal(r.finance.amount,10);assert.equal(r.finance.coinDelta,0);
 assert.equal(m.time-n.time,300);assert.equal(m.rng,n.rng);
 assert.deepEqual(m.economy.balances,{...n.economy.balances,crown:90,house:10});
 assert.equal(view(m).settled,0);assert.equal(reliefView(m,view(m)),undefined);
 blocked(m,'c',aid);blocked(m,'c',remit);
});
test('one term of remission never mints coins or waives another unpaid term',()=>{
 const s=estateWorld();s.time+=101*day;
 assert.equal(view(s).due,2);assert.ok(view(s).overdue>0);
 const n=perform(s,'b',file).state;
 assert.equal(reliefView(n,view(n)).reason,'arrears');
 assert.deepEqual(offers(n,'c'),[remit,decline]);blocked(n,'c',aid);
 const {state:m,result:r}=perform(n,'c',remit);
 assert.equal(r.finance.remitted,1);assert.equal(view(m).due,1);
 assert.equal(view(m).grant.remitted,1);assert.equal(view(m).grant.paid,0);
 assert.deepEqual(m.economy.balances,s.economy.balances);
 blocked(m,'c',remit);blocked(m,'b',file);
});
test('a refusal, an unanswered petition and a late response cannot create repeat claims',()=>{
 const n=submitted(),m=perform(n,'c',decline).state;
 assert.deepEqual(m.economy.balances,n.economy.balances);
 assert.equal(reliefView(m,view(m)),undefined);
 blocked(m,'b',file);blocked(m,'c',aid);
 n.time+=14*day-300;
 assert.deepEqual(offers(n,'c'),[]);
 blocked(n,'c',aid);blocked(n,'c',remit);
 n.time+=300;assert.equal(reliefView(n,view(n)),undefined);
 blocked(n,'b',file);n.time+=76*day;
 const retry=perform(n,'b',file).state;
 assert.equal(reliefView(retry,view(retry)).remainingSeconds,14*day);
});
test('a court cannot substitute an amount, repeat a stale quote or switch petitions',()=>{
 const s=submitted(),q={actorId:'c',targetId:localDesk(s,'c'),intent:'enterprise',inputs:aid};
 const p=prepareRelief(s,q);
 const reject=(n,quote=p)=>assert.throws(()=>applyRelief(structuredClone(n),q,quote),/stale/);
 reject(s,{...p,amount:100});
 const n=perform(s,'c',decline).state;reject(n);
 n.time+=90*day;
 const next=perform(n,'b',file).state;reject(next);
 assert.equal(perform(next,'c',aid).state.economy.balances.house,10);
});
test('recovered means, loss of office, insufficient funds and divided loyalties prevent an award',()=>{
 const s=submitted();
 const broke=structuredClone(s);broke.economy.balances.crown=9;
 blocked(broke,'c',aid);assert.deepEqual(offers(broke,'c'),[decline]);
 const reserved=structuredClone(s);reserved.organisations.crown.livelihood={coinReserve:95,stock:{},opportunities:{}};
 validate(reserved);blocked(reserved,'c',aid);assert.deepEqual(offers(reserved,'c'),[decline]);
 const rich=structuredClone(s);rich.economy.balances.house=100;
 blocked(rich,'c',aid);assert.deepEqual(offers(rich,'c'),[decline]);
 const proxy=structuredClone(s);delete proxy.organisations.crown.members.c;
 assert.deepEqual(offers(proxy,'c'),[]);
 const both=structuredClone(s);both.organisations.house.members.c=structuredClone(both.organisations.house.members.b);
 assert.deepEqual(offers(both,'c'),[]);
 const conflict=structuredClone(s);view(conflict).grant.petition.by='c';
 assert.deepEqual(offers(conflict,'c'),[]);
});
test('occupation suspends the relief clock and neither court can operate at a ruined seat',()=>{
 const s=submitted();
 for(const location of [view(s).seat,view(s).court]){
  const occupied=structuredClone(s);occupied.militaryFronts={hold:{location,owner:'foreign'}};
  assert.deepEqual(offers(occupied,'c'),[]);
  const after=structuredClone(occupied);after.time+=20*day;pauseEstates(occupied,after);
  delete after.militaryFronts;
  assert.deepEqual(reliefView(after,view(after)),reliefView(s,view(s)));
  assert.deepEqual(offers(after,'c'),[aid,decline]);
  after.worldScopes={region:{kind:'region',locations:[location],terrainIntegrity:0}};
  assert.deepEqual(offers(after,'c'),[]);
 }
});
test('an open service commission cannot also be remitted by the court',()=>{
 const s=estateWorld();s.time+=30*day;
 const n=perform(s,'b',file).state;
 const m=perform(n,'b',{kind:'commission-service',province,route:'road'}).state;
 assert.deepEqual(offers(m,'c'),[decline]);blocked(m,'c',remit);
 m.time+=7*day;assert.deepEqual(offers(m,'c'),[remit,decline]);
 assert.equal(view(perform(m,'c',remit).state).due,0);
});
test('settling arrears by cash or service closes the claim even when another term falls due',()=>{
 const s=estateWorld();s.time+=99*day;
 const n=perform(s,'b',file).state;
 const commission=perform(n,'b',{kind:'commission-service',province,route:'road'}).state;
 const work={kind:'estate-service',province};
 const served=perform(perform(commission,'d',work).state,'d',work).state;
 const paid=perform(n,'b',{kind:'pay-estate',province}).state;
 for(const m of [paid,served]){
  assert.equal(view(m).due,0);assert.equal(reliefView(m,view(m)),undefined);
  m.time+=day;assert.equal(view(m).due,1);assert.deepEqual(offers(m,'c'),[]);
  blocked(m,'c',remit);
 }
});
test('a district in genuine distress can petition without surrendering its stores',()=>{
 const s=estateWorld();s.goods.items.grain={kind:'food',name:'Grain'};
 s.goods.stocks.town={};
 s.world.entities.town={kind:'village',name:'Lime',summary:'Lime',links:[{kind:'entity',id:'yard'}],revision:0};
 const c={name:'Lime',location:'yard',founder:'house',food:'grain',resident:30,population:30,displaced:0,
  allocated:0,storage:1000,productivity:60,stability:75,infrastructure:90,shortageDays:0,revision:s.revision};
 s.civilianSettlements={town:c};validate(s);
 const n=perform(s,'b',file).state;
 assert.equal(reliefView(n,view(n)).reason,'provisions');
 const m=perform(n,'c',aid).state;
 assert.deepEqual(m.goods.stocks,s.goods.stocks);
 assert.deepEqual(m.economy.balances,{...s.economy.balances,house:110,crown:90});
 s.goods.stocks.town.grain=200;assert.deepEqual(offers(s,'b'),[]);
 c.displaced=1;c.resident=29;
 assert.equal(perform(s,'b',file).result.finance.grounds,'displacement');
 c.founder='crown';assert.deepEqual(offers(s,'b'),[]);
});
test('GM validation rejects forged terms, dates, claimants and amounts',()=>{
 const s=submitted();
 for(const fields of [{reason:'funds'},{amount:100},{province:'constructor'},{province:3},{by:'c'}])
  assert.equal(validRelief({intent:'enterprise',inputs:{...file,...fields}}),false);
 for(const fields of [{lastPetition:-1},{lastPetition:view(s).elapsed+1},{petition:null},
  {petition:{by:'nobody',reason:'funds'}},{petition:{by:'b',reason:'thanks'}},
  {petition:{by:'b',reason:'funds',amount:100}}]){
  const n=structuredClone(s);Object.assign(n.estateCharters.grants.manor,fields);
  assert.throws(()=>validateRelief(n,view(n)));assert.throws(()=>validate(n));
 }
});
test('diligent petitioners and independent courts weigh capacity and personality',()=>{
 const s=poor(),n=submitted();
 assert.deepEqual(reliefGoals(s,'b',view(s)),[]);
 officer(s,'b',70);assert.deepEqual(reliefGoals(s,'b',view(s)),[file]);
 officer(n,'c',70);assert.deepEqual(reliefGoals(n,'c',view(n)),[aid]);
 officer(n,'c',20);assert.deepEqual(reliefGoals(n,'c',view(n)),[decline]);
 n.time+=11*day;officer(n,'c',50);assert.deepEqual(reliefGoals(n,'c',view(n)),[remit]);
});
test('two autonomous officers make separate decisions on their own turns',()=>{
 const s=poor();officer(s,'b',70);officer(s,'c',70);validate(s);
 const n=step(s,{actorId:'b',targetId:'b',intent:'npc-turn'}).state;
 assert.equal(view(n).grant.petition.by,'b');assert.equal(n.economy.balances.house,0);
 const m=step(n,{actorId:'c',targetId:'c',intent:'npc-turn'}).state;
 assert.equal(view(m).grant.petition,undefined);assert.equal(m.economy.balances.house,10);
 assert.equal(m.economy.balances.crown,90);
});
