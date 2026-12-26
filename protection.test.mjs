import test from 'node:test';
import assert from 'node:assert/strict';
import {validate,resolveCurrent} from './engine.mjs';
import {warWorld} from './war-world.fixture.mjs';
import {register,perform,scope} from './estate-charters.fixture.mjs';
import {localDesk} from './family-support.mjs';
import {diplomaticChoices,diplomaticGoals,diplomaticNotice,diplomacyView,nextDiplomaticBoundary} from './diplomatic-actions.mjs';
import {protector,available,openAppeal} from './protection.mjs';
import {militaryFunds} from './economic-funding.mjs';
import {militaryTreaty} from './military-territory.mjs';

const day=86400,world=()=>register(warWorld(),{geopolitics:{version:1}});
const draft={kind:'draft-accord',other:'crown',term:'protection'};
const mission=s=>Object.keys(s.diplomacy.missions)[0],record=s=>s.diplomacy.missions[mission(s)];
const ask='invoke-protection',pay='honour-protection',leave='end-accord';
const choice=(s,kind)=>({kind,mission:mission(s),round:record(s).round});
const act=(s,id,kind)=>perform(s,id,choice(s,kind)).state;
const aid=(s,id)=>diplomacyView(s,id)?.find(r=>r.label==='Defence aid')?.value;
function reject(s,actorId,x){
 const inputs=typeof x==='string'?choice(s,x):x;
 const q={...scope(s),actorId,targetId:localDesk(s,actorId),intent:'enterprise',inputs};
 const out=resolveCurrent(s,q,s.actors[actorId].controller);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
}
function sign(s=world()){
 const proposed=perform(s,'b',draft).state;
 proposed.time+=3600;
 const sent=act(proposed,'b','send-accord');
 sent.time=record(sent).arrives+3600;
 return act(sent,'c','accept-accord');
}
function request(){
 const s=sign();s.civilianSettlements.town.stability=30;
 return act(s,'b',ask);
}
function agent(s,id,willing){
 const a=s.actors[id];a.controller='world';
 a.agency={personality:{diligence:willing?90:10,compassion:willing?95:5,caution:willing?20:90,ambition:45,sociability:60},
  goals:[],relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:s.time}};
}

test('A protection mandate needs the assembly and a willing second court. Local authority stays intact.',()=>{
 reject(warWorld(),'b',draft);
 const s=world();
 for(const [org,id] of [['guild','a'],['temple','d']]){
  s.world.entities[org]={kind:org,name:org,summary:org,links:[{kind:'entity',id:'yard'}],revision:0};
  s.organisations[org]={...structuredClone(s.organisations.house),members:{[id]:{role:'leader',standing:0,joinedAt:0}}};
  s.economy.balances[org]=10;s.goods.stocks[org]={};
 }
 s.courtGovernment.seats.manor={form:'assembly',delegations:['guild','temple']};validate(s);
 let n=perform(s,'b',draft).state;n.time+=3600;
 reject(n,'b','send-accord');
 n=act(n,'a','support-accord');reject(n,'b','send-accord');
 n=act(n,'d','support-accord');n=act(n,'b','send-accord');
 assert.equal(protector(n,'house'),undefined);
 reject(n,'c','accept-accord');
 n.time=record(n).arrives+3600;
 const refused=act(n,'c','decline-accord');
 assert.equal(protector(refused,'house'),undefined);
 n=act(n,'c','accept-accord');
 assert.equal(protector(n,'house'),'crown');assert.equal(protector(n,'crown'),undefined);
 assert.equal(available(n,'crown','house'),false);
 assert.equal(available(n,'house','crown'),false);
 assert.equal(militaryTreaty(n,'house','crown','alliance'),true);
 assert.deepEqual(n.politicalGeography,s.politicalGeography);
 assert.deepEqual(n.courtGovernment,s.courtGovernment);
 assert.deepEqual(n.militaryUnits,s.militaryUnits);
 assert.deepEqual(n.economy.balances,s.economy.balances);
 assert.equal(diplomacyView(n,'b')[0].label,'Under protection of');
 assert.equal(diplomacyView(n,'c')[0].label,'Protecting');
});

test('Only an emergency and a working dispatch route permit an appeal. Its arrival is private to officials.',()=>{
 let s=sign();reject(s,'b',ask);
 s.civilianSettlements.town.stability=30;
 reject(s,'c',ask);reject(s,'a',ask);
 const closed=structuredClone(s);closed.targets.road.travel.knowledge='fact-house';reject(closed,'b',ask);
 const sent=perform(s,'b',choice(s,ask));s=sent.state;
 assert.equal(sent.result.finance.delivery,1200);
 const m=record(s),arrival=m.appeal.arrives;
 assert.equal(arrival,s.time+1200);
 assert.equal(aid(s,'b'),'Request in transit');
 assert.equal(aid(s,'a'),undefined);assert.equal(aid(s,'c'),undefined);
 assert.equal(nextDiplomaticBoundary(s,'c'),Infinity);
 assert.equal(diplomaticNotice(s,choice(s,ask),'c'),arrival);
 assert.equal(openAppeal(s,m),false);
 reject(s,'c',pay);
 s.time=arrival;
 assert.equal(openAppeal(s,m),true);
 assert.equal(aid(s,'c'),'Awaiting a decision');
 assert.equal(nextDiplomaticBoundary(s,'c'),arrival+14*day);
 reject(s,'b',pay);
 s.time=arrival+14*day-300;reject(s,'c',pay);
 s.time+=300;assert.equal(openAppeal(s,m),false);
 assert.equal(aid(s,'b'),'Appeal lapsed');
});

test('A current treasurer may spend six available copper once, exclusively on the client’s defence',()=>{
 const s=request();s.time=record(s).appeal.arrives;
 s.economy.militaryFunds={house:2,crown:3};
 const reserved=structuredClone(s);
 reserved.organisations.crown.livelihood={coinReserve:95,stock:{},opportunities:{}};
 reject(reserved,'c',pay);
 const retired=structuredClone(s);
 retired.organisations.crown.roles.leader.permissions=['appoint','command'];
 reject(retired,'c',pay);
 const moved=structuredClone(s);moved.actors.c.location='yard';reject(moved,'c',pay);
 const dual=structuredClone(s);dual.organisations.house.members.c={role:'member',standing:0,joinedAt:0};reject(dual,'c',pay);
 const {state:n,result}=perform(s,'c',choice(s,pay));
 assert.deepEqual(result.finance.aid,{from:'crown',to:'house',amount:6});
 assert.equal(n.time,s.time+300);assert.equal(n.rng,s.rng);
 assert.deepEqual(n.economy.balances,{...s.economy.balances,crown:s.economy.balances.crown-6});
 assert.equal(militaryFunds(n,'house'),8);assert.equal(militaryFunds(n,'crown'),3);
 assert.deepEqual(n.goods.stocks,s.goods.stocks);assert.deepEqual(n.militaryUnits,s.militaryUnits);
 assert.equal(aid(n,'c'),'6 copper funded');
 reject(n,'c',pay);reject(n,'b',ask);
 const forged=structuredClone(n);record(forged).appeal.signer='b';
 assert.throws(()=>validate(forged));
 n.time=record(n).appeal.sent+90*day-1;reject(n,'b',ask);
 n.time++;
 const next=act(n,'b',ask);
 assert.equal(record(next).appeal.paid,undefined);
 assert.equal(militaryFunds(next,'house'),8);
});

test('Either court can leave and cancel an unpaid request without erasing the cooldown',()=>{
 for(const id of ['b','c']){
  const s=request(),n=act(s,id,leave);
  assert.equal(protector(n,'house'),undefined);
  assert.equal(militaryTreaty(n,'house','crown','alliance'),false);
  assert.deepEqual(n.economy.balances,s.economy.balances);
  n.time=record(n).appeal.arrives;
  reject(n,'c',pay);reject(n,'b',ask);
  assert.equal(diplomaticChoices(n,'c').some(x=>x.kind===pay),false);
  n.time+=8*day;
  const renewed=signAgain(n);
  const fresh=Object.entries(renewed.diplomacy.missions).find(([,x])=>x.status==='signed')[0];
  reject(renewed,'b',{kind:ask,mission:fresh,round:1});
 }
 function signAgain(s){
  const first=perform(s,'b',draft),k=first.result.finance.mission;
  const order=(n,actor,kind)=>perform(n,actor,{kind,mission:k,round:1}).state;
  first.state.time+=3600;
  const sent=order(first.state,'b','send-accord');
  sent.time=sent.diplomacy.missions[k].arrives+3600;
  return order(sent,'c','accept-accord');
 }
});

test('NPC appeals and responses respect dispatch time, independent judgement and actual funds',()=>{
 const s=sign();s.civilianSettlements.town.stability=30;
 agent(s,'b',true);
 assert.deepEqual(diplomaticGoals(s,'b'),[choice(s,ask)]);
 const n=request(),arrival=record(n).appeal.arrives;
 agent(n,'c',true);
 assert.equal(nextDiplomaticBoundary(n,'c'),arrival);
 assert.deepEqual(diplomaticGoals(n,'c'),[]);
 n.time=arrival;
 assert.deepEqual(diplomaticGoals(n,'c'),[choice(n,pay)]);
 const reluctant=structuredClone(n);agent(reluctant,'c',false);
 assert.deepEqual(diplomaticGoals(reluctant,'c'),[]);
 n.economy.balances.crown=5;
 assert.deepEqual(diplomaticGoals(n,'c'),[]);
});
