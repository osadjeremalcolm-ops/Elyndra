import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estateWorld,scope,register,step,perform} from './estate-charters.fixture.mjs';
import {courtChoices,courtGoals,courtView,nextCourtBoundary} from './court-actions.mjs';
import {courtAt,delegation,officer,reservedByCourt} from './court-government.mjs';
import {installPolitics} from './political-economy.mjs';
import {localDesk} from './family-support.mjs';
import {dutyPercent} from './fiscal-policy.mjs';
import {resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {compactScene} from './gm-turn.mjs';

const day=86400,province='manor';
const law=(form='assembly')=>({courtGovernment:{version:1,seats:{manor:{form,delegations:['guild','temple']},court:{form:'crown'}}}});
const book=s=>s.courtGovernment.seats.manor;
const petition=(s,k='records')=>book(s).docket[k+'@yard'];
const file=(subject='records')=>({kind:'file-petition',province,subject});
const decide=(s,kind,subject='records')=>({kind:kind+'-petition',subject,province,ref:petition(s,subject).ref});
const act=(s,id,kind,k='records')=>perform(s,id,decide(s,kind,k)).state;
const options=(s,id)=>courtChoices(s,id).map(x=>x.kind);
function reject(s,actorId,inputs){
 const out=resolveCurrent(s,{...scope(s),actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs},s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function agency(s,id,high=true){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{diligence:high?75:10,compassion:high?90:20,caution:high?30:90,ambition:40,sociability:high?75:20},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}
function base(){
 const s=estateWorld();
 for(const [org,id] of [['guild','e'],['temple','f']]){
  s.actors[id]={...structuredClone(s.actors.d),controller:id};
  s.lifecycles[id]={...s.lifecycles.d};s.economy.balances[id]=1;s.goods.stocks[id]={};
  s.world.entities[org]={kind:org,name:org,summary:org,links:[{kind:'entity',id:'yard'}],revision:0};
  s.organisations[org]={...structuredClone(s.organisations.house),members:{[id]:{role:'leader',standing:0,joinedAt:0}}};
  s.goods.stocks[org]={};s.economy.balances[org]=10;
 }
 s.world.entities.town={kind:'town',name:'West Ward',summary:'A small ward.',links:[],revision:0};
 s.goods.items.grain={kind:'food',name:'Grain'};s.goods.stocks.town={grain:50};s.economy.balances.town=28;
 s.civilianSettlements={town:{name:'West Ward',location:'yard',founder:'house',food:'grain',population:100,resident:95,displaced:5,
  allocated:0,storage:80,productivity:24,infrastructure:100,stability:68,shortageDays:0,revision:0,
  governance:{confidence:{house:60},grievances:10,serviceDays:{}},fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
 installPolitics(s);validate(s);return s;
}
const begin=(form='assembly')=>register(base(),law(form));
const lodge=(s,k='records')=>perform(s,'a',file(k)).state;
const heard=(s=begin(),k='records')=>act(lodge(s,k),'b','hear',k);
function vote(s,k='records',last='support'){
 const n=act(act(s,'e','support',k),'f',last,k);n.time+=3600;return n;
}
test('governments are additive, require a local institution, and cannot preload office, votes or decisions',()=>{
 const s=base(),n=register(s,law());assert.deepEqual(n.actors,s.actors);assert.deepEqual(n.organisations,s.organisations);
 assert.equal(n.time,s.time);assert.deepEqual(n.economy,s.economy);assert.equal(courtView(s,'a'),undefined);
 for(const [source,form] of [[n,{}],[s,{mandate:{}}],[s,{docket:{}}],[s,{form:'unknown'}],
  [s,{delegations:['temple','temple']}],[s,{delegations:['crown','guild']}],[s,{delegations:['guild']}],[s,{delegations:['guild','house']}]]){
  const inputs=law();Object.assign(inputs.courtGovernment.seats.manor,form);
  const out=resolveCurrent(source,{...scope(source),intent:'gm-register',inputs},'gm');
  assert.equal(out.result.status,'rejected');assert.equal(out.state,source);
 }
});
test('ordinary petitioners have a voice but cannot sign, vote for themselves or import a forged order',()=>{
 const s=begin();reject(s,'b',file());reject(s,'a',{...file(),amount:100});reject(s,'c',file());
 const n=lodge(s);assert.equal(n.time,s.time+300);assert.equal(n.rng,s.rng);reject(n,'d',file());
 assert.equal(nextCourtBoundary(n,'d'),Infinity);reject(n,'e',decide(n,'hear'));
 const m=act(n,'b','hear');reject(m,'a',decide(m,'support'));reject(m,'b',decide(m,'support'));
 reject(m,'c',decide(m,'grant'));reject(m,'d',decide(m,'grant'));reject(m,'a',{...decide(m,'withdraw'),ref:1});
 const z=act(m,'d','support');reject(z,'d',decide(z,'oppose'));reject(z,'b',decide(z,'deny'));
 const w=act(z,'a','withdraw');assert.equal(petition(w).outcome,'withdrawn');
 reject(w,'b',decide(w,'grant'));reject(w,'a',file());
 w.time+=7*day;const again=lodge(w);reject(again,'b',decide(w,'hear'));
});
test('a confederate vote requires two independent institutions and current authority, including when a representative leaves',()=>{
 const s=heard(begin('confederacy')),tie=vote(s,'records','oppose');
 reject(tie,'b',decide(tie,'grant'));assert.equal(petition(act(tie,'b','deny')).outcome,'declined');
 const one=act(act(s,'e','support'),'d','support');one.time+=3600;reject(one,'b',decide(one,'grant'));
 const n=vote(s);n.actors.f.location='port';reject(n,'b',decide(n,'grant'));
 n.actors.f.location='yard';const x=act(n,'b','grant');
 assert.equal(petition(x).outcome,'granted');assert.ok(options(x,'d').includes('consult-register'));
 assert.ok(!options(x,'c').includes('consult-register'));reject(x,'b',decide(x,'grant'));
});
test('a house may override advice, and a previously authorised replacement must still hear an unexamined case',()=>{
 const s=heard(begin('house')),x=act(s,'e','oppose');x.time+=3600;
 assert.equal(petition(act(x,'b','grant')).outcome,'granted');
 const n=lodge(begin('house'));n.time+=3600;
 n.organisations.house.members.d={role:'leader',standing:0,joinedAt:n.revision};
 n.organisations.house.members.b.role='member';
 reject(n,'b',decide(n,'hear'));reject(n,'d',decide(n,'grant'));
 assert.equal(petition(act(n,'d','hear')).heard,'d');
});
test('the hearing reserves its own pending policy, checks the real district, and applies precisely one duty cut',()=>{
 const s=begin(),change={kind:'set-stall-duty',district:'town',percent:0};
 assert.equal(dutyPercent(s,'town'),5);assert.ok(!reservedByCourt(s,change));
 const n=heard(s,'duty');assert.ok(reservedByCourt(n,change));reject(n,'b',change);
 assert.ok(!inspectLocalActions(n,'b','b').options.some(x=>x.inputs?.kind==='set-stall-duty'));
 const x=vote(n,'duty'),y=act(x,'b','grant','duty');
 assert.equal(dutyPercent(y,'town'),0);assert.equal(dutyPercent(x,'town'),5);
 assert.deepEqual(s.economy.balances,y.economy.balances);assert.equal(reservedByCourt(y,change),false);
 reject(y,'b',decide(y,'grant','duty'));
});
test('an urgent supported refusal affects only the responsible civic government and never pays anybody',()=>{
 const n=vote(heard(begin(),'relief'),'relief'),x=act(n,'b','deny','relief');
 const g=x.civilianSettlements.town.governance;
 assert.deepEqual(g.confidence,{house:59});assert.equal(g.grievances,11);
 assert.deepEqual(n.economy.balances,x.economy.balances);
 const unaffordable=structuredClone(n);unaffordable.economy.balances.town=20;
 reject(unaffordable,'b',decide(unaffordable,'grant','relief'));
 assert.equal(act(unaffordable,'b','deny','relief').civilianSettlements.town.governance.grievances,10);
});
test('records, current votes and administrative receipts never list signatories or interrupt dialogue',()=>{
 const n=vote(heard());
 const view=courtView(n,'a');assert.equal(view.petitions[0].own,true);assert.equal(view.petitions[0].yes,2);
 assert.deepEqual(courtView(n,'c').petitions,[]);
 const windows=compactScene(n,'a',{records:['court']}).status.windows;
 assert.equal(windows[0].kind,'court');assert.doesNotMatch(JSON.stringify(windows),/voices|ref"|heardAt|balances|decidedBy|recipient|loyalty/);
 assert.ok(!compactScene(n,'a',{scene:'dialogue'}).status.windows.some(w=>w.kind==='court'));
});
test('a closed road, occupation, expiry or corrupt votes cannot be used to force a decision',()=>{
 const s=vote(heard());
 for(const mutate of [d=>d.voices.push(d.voices[0]),d=>d.voices[0].by=d.by,d=>d.voices[0].org='crown',d=>d.expires++,d=>d.heard=d.by,d=>d.outcome='granted']){
  const bad=structuredClone(s);mutate(petition(bad));assert.throws(()=>validate(bad));
 }
 const held=structuredClone(s);held.militaryFronts={f:{location:'yard',owner:'foreign'}};
 assert.deepEqual(courtChoices(held,'b'),[]);assert.equal(courtView(held,'d').active,false);
 s.time=petition(s).expires-300;reject(s,'b',decide(s,'grant'));s.time+=300;
 assert.equal(courtView(s,'d').petitions[0].status,'expired');assert.equal(book(s).records,undefined);
});
test('a representative supports or opposes according to their own motives while the government keeps the final decision',()=>{
 const s=heard();agency(s,'e');agency(s,'f',false);validate(s);
 assert.ok(delegation(s,'e',courtAt(s,'e')));assert.ok(!officer(s,'e',courtAt(s,'e')));
 assert.deepEqual(courtGoals(s,'e'),[decide(s,'support')]);
 assert.deepEqual(courtGoals(s,'f'),[decide(s,'oppose')]);
 const m=step(s,{actorId:'e',intent:'npc-turn',targetId:'e'}).state;
 assert.equal(petition(m).voices[0].support,true);
 const y=step(m,{actorId:'f',intent:'npc-turn',targetId:'f'}).state;assert.equal(petition(y).voices[1].support,false);
});
test('independent officials and representatives complete a distant hearing on the ordinary world clock',()=>{
 const s=lodge(begin());for(const id of ['b','e','f'])agency(s,id);validate(s);
 const q={...scope(s),actorId:'c',intent:'wait',targetId:'wait-period-10800'};
 const out=lockedGameplayOperation(s,q,'c',{worldTurns:5,maxSeconds:10800});
 assert.equal(out.result.status,'committed',out.result.reason);validate(out.state);
 assert.equal(petition(out.state).outcome,'granted');assert.equal(out.state.time-s.time,10800);
 assert.equal(petition(s).heard,undefined);assert.deepEqual(out.state.economy.balances,s.economy.balances);
});

test('a hearing can lift only the actual inspection the petition challenged',()=>{
 const s=estateWorld(false);
 s.politicalGeography.provinces.manor.sovereign='house';
 const n=register(s,{courtGovernment:{version:1,seats:{manor:{form:'council'}}}});
 const inspect={kind:'inspect-border',province,from:'court'};
 const check=perform(n,'b',inspect).state;
 const h=heard(check,'passage');h.time+=600;
 assert.ok(reservedByCourt(h,{...inspect,kind:'restore-passage'}));
 const fresh=structuredClone(h);fresh.politicalGeography.orders.manor.court.issued++;
 validate(fresh);reject(fresh,'b',decide(fresh,'grant','passage'));
 const end=act(h,'b','grant','passage');
 assert.ok(!end.politicalGeography.orders.manor);assert.ok(h.politicalGeography.orders.manor.court);
});
test('a refused assembly decision is binding for that session without freezing unrelated services',()=>{
 const x=act(vote(heard(begin(),'duty'),'duty','oppose'),'b','deny','duty');
 const change={kind:'set-stall-duty',district:'town',percent:0};
 reject(x,'b',change);
 assert.equal(reservedByCourt(x,{kind:'claim-relief',district:'town'}),false);
 assert.equal(reservedByCourt(x,{kind:'open-works',district:'town'}),false);
 x.time=petition(x,'duty').expires;
 assert.equal(dutyPercent(perform(x,'b',change).state,'town'),0);
});
