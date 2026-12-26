import test from 'node:test';
import assert from 'node:assert/strict';
import {transferWorld} from './transfer-world.fixture.mjs';
import {register,perform,scope} from './estate-charters.fixture.mjs';
import {company,crisis,warOrder} from './war-world.fixture.mjs';
import {resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {localDesk} from './family-support.mjs';
import {compactScene} from './gm-turn.mjs';
import {settlementChoices,settlementView,nextSettlementBoundary} from './territorial-settlement.mjs';
import {annalsChoices,politicalSignal,annalsPriority,nextAnnalsBoundary} from './political-annals.mjs';
import {estateLedger} from './estate-charters.mjs';
import {ownerAt,isCurrentFront} from './military-territory.mjs';
import {crossingView} from './political-geography.mjs';

const day=86400,enable={geopolitics:{version:1}},world=()=>register(transferWorld(),enable);
const x={kind:'request-transfer',province:'manor',to:'crown'};
const file=s=>perform(s,'b',x).state;
const key=s=>Object.keys(s.geopolitics.settlements).at(-1),matter=s=>s.geopolitics.settlements[key(s)];
const act=(s,kind='seal-transfer')=>({kind,settlement:key(s),round:matter(s).hearings.length});
function refuse(s,actorId,inputs){
 const out=resolveCurrent(s,{...scope(s),actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs},s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function send(s,id){
 const w=matter(s);
 s.time=w.hearings.at(-1).arrives+(w.hearings.length===1?day:3600);
 return perform(s,id,act(s)).state;
}
const ready=s=>send(send(file(s),'b'),'d');
const complete=s=>send(ready(s),'c');

test('A prospective registration gives local actors real options without changing any existing owner',()=>{
 const old=transferWorld();refuse(old,'b',x);
 const s=register(old,enable),{geopolitics,history,revision,...rest}=s;
 const {history:discard,revision:prev,...original}=old;
 assert.deepEqual(rest,original);assert.deepEqual(geopolitics,{version:1,annals:{},settlements:{}});
 assert.deepEqual(settlementChoices(s,'b'),[x]);
 assert.ok(inspectLocalActions(s,'b','b').options.some(o=>o.inputs?.kind===x.kind));
 for(const id of ['a','c','d'])refuse(s,id,x);
 refuse(s,'b',{...x,from:'crown'});refuse(s,'b',{...x,to:'liege'});
 const duplicate=resolveCurrent(s,{...scope(s),intent:'gm-register',inputs:enable},'gm');
 assert.equal(duplicate.result.status,'rejected');assert.equal(duplicate.state,s);
});
test('A public voice is advisory. Dispatch, authority and deliberation govern every seal',()=>{
 let s=file(world());
 refuse(s,'b',x);refuse(s,'b',act(s));
 assert.equal(nextSettlementBoundary(s,'b'),s.time+day);
 assert.ok(settlementView(s,'a').length);assert.deepEqual(settlementView(s,'c'),[]);
 const testimony=act(s,'oppose-transfer');s=perform(s,'a',testimony).state;
 refuse(s,'a',testimony);refuse(s,'a',act(s));refuse(s,'b',act(s,'support-transfer'));
 assert.match(JSON.stringify(compactScene(s,'a',{records:['allegiance']}).status.windows),/1 against/);
 const early=act(s);s=send(s,'b');refuse(s,'d',early);
 assert.deepEqual(settlementView(s,'d'),[]);assert.equal(nextSettlementBoundary(s,'d'),Infinity);
 s.time=matter(s).hearings[1].arrives;
 assert.ok(settlementView(s,'d').length);refuse(s,'d',act(s));
 s=send(s,'d');refuse(s,'c',act(s));
 s.time=matter(s).hearings[2].arrives+3600;
 const missed=structuredClone(s);missed.actors.b.location='port';refuse(missed,'c',act(s));
 const lost=structuredClone(s);lost.organisations.liege.members.d.role='member';lost.organisations.liege.members.a={role:'leader',standing:0,joinedAt:0};refuse(lost,'c',act(s));
 const changed=structuredClone(s);changed.estateCharters.grants.manor.amount++;refuse(changed,'c',act(s));
 const arrears=structuredClone(s);arrears.time+=10*day;refuse(arrears,'c',act(s));
 const before=structuredClone(s),old=estateLedger(s,'manor');
 s=perform(s,'c',act(s)).state;
 assert.equal(before.politicalGeography.provinces.manor.sovereign,'liege');
 assert.equal(estateLedger(s,'manor').liege,'crown');
 assert.equal(estateLedger(s,'manor').next,old.next-300);
 assert.equal(crossingView(s,'yard','port').kind,'provincial');
 assert.equal(crossingView(s,'yard','hall').kind,'international');
 assert.deepEqual(s.families,before.families);assert.deepEqual(s.economy,before.economy);
 assert.equal(s.civilianSettlements.town.founder,'house');
 assert.deepEqual(s.actors.a.knowledge,before.actors.a.knowledge);
 assert.deepEqual(s.geopolitics.settlements[key(s)].handovers,[]);
 refuse(s,'c',act(s));refuse(s,'b',{...x,to:'liege'});validate(JSON.parse(JSON.stringify(s)));
});
test('Either court may refuse, a hearing may expire, and no remote participant obtains an early vote',()=>{
 for(const id of ['b','d','c']){
  let s=file(world());
  if(id!=='b')s=send(s,'b');
  if(id==='c')s=send(s,'d');
  s.time=matter(s).hearings.at(-1).arrives;
  const finished=perform(s,id,act(s,'reject-transfer')).state;
  assert.equal(matter(finished).rejectedBy,id);
  refuse(finished,id,act(finished));refuse(finished,'b',x);
  assert.equal(estateLedger(finished,'manor').liege,'liege');
  assert.deepEqual(finished.geopolitics.annals,{});
  s.time=matter(s).expires;refuse(s,id,act(s));assert.deepEqual(settlementView(s,id),[]);
 }
});
function assembly(){
 const s=world();
 for(const [org,id] of [['guard','e'],['temple','f']]){
  s.world.entities[org]={kind:'guild',name:org,summary:org,links:[],revision:0};
  s.actors[id]={...structuredClone(s.actors.a),controller:id,location:'port'};
  s.lifecycles[id]=structuredClone(s.lifecycles.a);
  s.economy.balances[id]=5;s.goods.stocks[id]={};
  s.organisations[org]={...structuredClone(s.organisations.crown),members:{[id]:{joinedAt:0,standing:0,role:'leader'}}};
  s.economy.balances[org]=25;s.goods.stocks[org]={};
 }
 s.courtGovernment.seats.court={form:'assembly',delegations:['guard','temple']};validate(s);
 return s;
}
test('A receiving assembly needs a real majority even after both other offices consented',()=>{
 let s=ready(assembly());
 const support=act(s,'support-transfer');refuse(s,'e',support);
 s.time=matter(s).hearings.at(-1).arrives+3600;
 s=perform(s,'e',support).state;refuse(s,'c',act(s));refuse(s,'e',support);
 const split=perform(s,'f',act(s,'oppose-transfer')).state;refuse(split,'c',act(split));
 s=perform(s,'f',support).state;
 const departed=structuredClone(s);departed.actors.e.location='yard';refuse(departed,'c',act(s));
 assert.equal(perform(s,'c',act(s)).state.politicalGeography.provinces.manor.sovereign,'crown');
});
test('Old campaigns retain their parties when the same district changes allegiance in peacetime',()=>{
 let s=company(world(),'b','town');
 s=perform(s,'d',{kind:'press-claim',home:'town',target:'east'}).state;
 refuse(s,'b',x);s.time+=3600;
 s=warOrder(s,'d','issue-ultimatum');const k=crisis(s);
 s.time=s.conquest.wars[k].arrives+day;s=warOrder(s,'b','commit-company');s=warOrder(s,'d','declare-war');
 refuse(s,'b',x);
 const front=s.conquest.wars[k].origin,before=structuredClone(s.conquest.wars[k]);
 s=warOrder(s,'d','abandon-offensive');s=complete(s);
 assert.deepEqual(matter(s).handovers,[front]);assert.equal(s.conquest.wars[k].from,before.from);
 assert.equal(s.conquest.wars[k].to,before.to);assert.equal(ownerAt(s,'yard'),'house');
 assert.equal(isCurrentFront(s,front),false);assert.equal(s.militaryFronts[front].owner,'crown');
 assert.deepEqual(Object.values(s.geopolitics.annals).map(e=>e.kind),['war','withdrawal','transfer']);
 validate(JSON.parse(JSON.stringify(s)));
});
test('A posted account can compete with ongoing civil duties without teaching a foreign court ahead of time',()=>{
 let s=complete(world());
 const a=s.actors.d;
 a.controller='world';
 a.agency={personality:{ambition:30,compassion:30,diligence:50,caution:40,sociability:60},
  goals:[{done:false,repeat:true}],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
 assert.equal(nextAnnalsBoundary(s,'d'),s.time+2400);assert.deepEqual(annalsChoices(s,'d',true),[]);
 s.time+=2400;
 const [read]=annalsChoices(s,'d',true);assert.ok(read);assert.equal(annalsPriority(s,'d'),73);
 assert.equal(politicalSignal(s,'d','crown').score,0);
 delete a.agency;a.controller='d';s=perform(s,'d',read).state;
 assert.ok(politicalSignal(s,'d','crown').score>0);s.time+=366*day;
 assert.equal(politicalSignal(s,'d','crown').score,0);assert.ok(s.actors.d.knowledge.includes(read.entry));
});
test('Invalid hearings, forged control and counterfeit transitions fail on load',()=>{
 const s=complete(world());
 for(const mutate of [w=>w.hearings[1].arrives=w.opened,w=>w.hearings[2].by=w.by,
   w=>w.hearings.pop(),w=>delete w.handovers,w=>w.handovers=['missing'],w=>w.enacted--,
   w=>w.revision--,w=>w.priorLiege='court',w=>w.rejected=w.opened]){
  const copy=structuredClone(s);mutate(matter(copy));assert.throws(()=>validate(copy));
 }
});
test('An ambitious administrator needs local grounds before proposing a transfer. A player keeps the choice',()=>{
 const s=world(),a=s.actors.b,c=s.civilianSettlements.town;
 a.controller='world';a.agency={personality:{ambition:95,compassion:80,diligence:70,caution:10,sociability:60}};
 assert.deepEqual(settlementChoices(s,'b',true),[]);
 c.displaced=30;c.resident-=30;c.stability=39;
 assert.deepEqual(settlementChoices(s,'b',true),[x]);
 a.agency.personality.caution=95;a.agency.personality.ambition=20;
 assert.deepEqual(settlementChoices(s,'b',true),[]);
 a.controller='b';delete a.agency;
 assert.deepEqual(settlementChoices(s,'b',true),[]);
 assert.deepEqual(settlementChoices(s,'b'),[x]);
 assert.deepEqual(s.geopolitics.settlements,{});
});
