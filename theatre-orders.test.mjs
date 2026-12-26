import {test} from 'node:test';
import assert from 'node:assert/strict';
import {warWorld,war,crisis} from './war-world.fixture.mjs';
import {step,scope} from './estate-charters.fixture.mjs';
import {resolveCurrent} from './engine.mjs';
import {prepareWarfare} from './warfare.mjs';
import {theatreRoads,installTheatreOrders,validateOrders,theatreOrderAllowed,theatreGoals,theatreStrategyAllowed} from './theatre-orders.mjs';

const started=()=>war(warWorld());
const book=s=>s.conquest.wars[crisis(s)];
const company=(s,id)=>Object.values(s.militaryUnits).find(u=>u.commander===id);
const orders=(s,id)=>Object.keys(book(s).orders).filter(k=>s.targets[k].context.actorId===id);
const target=(s,id,kind)=>orders(s,id).find(k=>s.targets[k].warfare.kind===kind&&s.targets[k].location===s.actors[id].location);
function run(s,id,kind){
 const targetId=target(s,id,kind);
 assert.ok(targetId,kind);
 return step(s,{actorId:id,intent:'attempt',targetId});
}
test('a theatre needs public roads both ways and never selects a hidden or special leg',()=>{
 const s=warWorld(false);
 s.targets.shortcut={...structuredClone(s.targets.road),secret:true};
 s.targets.shortcut.travel.seconds=1;
 assert.deepEqual(theatreRoads(s,'yard','port'),{outbound:'road',inbound:'back'});
 for(const alter of [
  t=>t.travel.rift='rift',t=>t.travel.knowledge='password',t=>t.travel.requires=['fly'],
  t=>t.affiliation={org:'house'},t=>t.dimensionalGateAccess={},t=>t.treatyAccess={},
  t=>t.travel.cost=1,t=>t.travel.journey={},t=>t.travel.concealed=true
 ]){
  const n=structuredClone(s);
  alter(n.targets.back);
  assert.equal(theatreRoads(n,'yard','port'),undefined);
 }
});
test('both companies receive exactly one reusable set, collision-safe and tamper-evident',()=>{
 const s=started(),w=book(s),campaign=crisis(s);
 const count=11+2*[w.origin,w.objective].filter(k=>s.militaryFronts[k].terrain==='fortified').length;
 for(const id of ['b','c']){
  const ids=orders(s,id),unit=s.targets[ids[0]].warfare.unit;
  assert.equal(ids.length,count);
  assert.equal(ids.filter(k=>s.targets[k].warfare.kind==='withdraw').length,1);
  installTheatreOrders(s,campaign,unit);
  assert.deepEqual(orders(s,id),ids);
  for(const k of ids)assert.equal(s.targets[k].context.uses,1);
 }
 const ids=orders(s,'b'),unit=s.targets[ids[0]].warfare.unit;
 const collision=ids[0];
 for(const k of ids){delete w.orders[k];delete s.targets[k];}
 s.targets[collision]=structuredClone(s.targets.back);
 installTheatreOrders(s,campaign,unit);
 assert.deepEqual(s.targets[collision],s.targets.back);
 assert.ok(w.orders[collision+'-1']);
 validateOrders(s,campaign);
 for(const change of [
  t=>t.context.actorId='a',t=>t.context.seconds=1,t=>t.context.uses=2,
  t=>t.context.cost=1,t=>t.warfare.kind='capture',t=>t.secret=true
 ]){
  const n=structuredClone(s);
  change(n.targets[target(n,'b','march')]);
  assert.throws(()=>validateOrders(n,campaign));
 }
 delete w.orders[orders(s,'b')[0]];
 assert.throws(()=>validateOrders(s,campaign));
});
test('regular military movement follows the real route with commander, spends rations and checks a later closure',()=>{
 const s=started(),id=target(s,'b','march'),t=s.targets[id],road=s.targets[t.warfare.route];
 const supplies=company(s,'b').supplies;
 assert.equal(theatreOrderAllowed(s,t),true);
 assert.ok(prepareWarfare(s,{actorId:'a',intent:'attempt'},t).reason);
 const moved=run(s,'b','march').state;
 assert.equal(moved.actors.b.location,'port');
 assert.equal(company(moved,'b').location,'port');
 assert.equal(moved.time-s.time,road.travel.seconds);
 assert.equal(company(moved,'b').supplies,supplies-1);
 assert.equal(moved.targets[id].context.uses,1);
 const back=run(moved,'b','withdraw').state;
 assert.equal(company(back,'b').location,'yard');
 assert.equal(back.actors.b.location,'yard');
 assert.equal(theatreOrderAllowed(back,back.targets[id]),true);
 s.creatureTerritories={c:{location:'port'}};
 assert.equal(theatreOrderAllowed(s,t),false);
 delete s.creatureTerritories;
 road.travel.rift='unavailable';
 validateOrders(s,crisis(s));
 assert.equal(theatreOrderAllowed(s,t),false);
 assert.ok(prepareWarfare(s,{actorId:'b',intent:'attempt'},t).reason);
 assert.equal(theatreOrderAllowed(s,{warfare:{kind:'muster',campaign:'other'}}),true);
});
test('after peace only a legal withdrawal home remains, including from occupied ground',()=>{
 const s=run(started(),'b','march').state,w=book(s);
 s.militaryCampaigns[crisis(s)].status='ended';
 s.politics.rivalries=[];
 s.militaryFronts[w.objective].owner='house';
 for(const id of orders(s,'b')){
  const t=s.targets[id];
  assert.equal(theatreOrderAllowed(s,t),t.warfare.kind==='withdraw');
 }
 const t=s.targets[target(s,'b','withdraw')];
 assert.ok(prepareWarfare(s,{actorId:'b',intent:'attempt'},t).travel);
 s.militaryFronts[w.origin].owner='crown';
 assert.equal(theatreOrderAllowed(s,t),false);
});
test('a formation can assemble, spend real time scouting and resolve a contested battle once',()=>{
 let s=started();
 const assembly=target(s,'b','assemble');
 s=run(s,'b','assemble').state;
 assert.equal(company(s,'b').assembly.target,assembly);
 assert.equal(s.targets[assembly].context.uses,1);
 s=run(s,'b','march').state;
 assert.equal(company(s,'b').assembly,undefined);
 const before=s.time;
 s=run(s,'b','recon').state;
 assert.ok(s.time>before);
 assert.equal(company(s,'b').intel.formations,1);
 const fought=run(s,'b','battle');
 assert.notEqual(fought.state.rng,s.rng);
 assert.equal(fought.result.military.kind,'battle');
 assert.equal(fought.result.military.attackers.length,1);
 assert.equal(fought.result.military.defenders.length,1);
});
test('independent commanders scout before deployment and do not inspect hidden opposing strength',()=>{
 const s=started(),n=s.actors.b;
 assert.deepEqual(theatreGoals(s,'b'),[]);
 n.controller='world';
 n.agency={personality:{ambition:70,diligence:80,caution:60,compassion:50},goals:[]};
 const actions=()=>theatreGoals(s,'b').map(g=>s.targets[g.targetId].warfare.kind);
 assert.deepEqual(actions(),['recon']);
 const u=company(s,'b');
 u.intel={front:book(s).origin,time:s.time,formations:0,estimate:'none'};
 assert.ok(actions().includes('march'));
 company(s,'c').active=100000;
 assert.ok(actions().includes('march'));
 n.agency.militaryStrategy={campaigns:[crisis(s)],objective:'defend'};
 assert.deepEqual(actions(),[]);
 delete n.agency.militaryStrategy;
 n.location='port';
 assert.deepEqual(actions(),[]);
});
test('fortified posts get actual siege orders and cannot be taken through walls or a ready defending company',()=>{
 const initial=warWorld();
 initial.world.entities.port.kind='castle';
 const s=run(war(initial),'b','march').state;
 const gate=s.militaryFronts[book(s).objective];
 assert.equal(gate.terrain,'fortified');
 assert.ok(target(s,'b','breach'));
 assert.ok(target(s,'c','repair-wall'));
 const order=(actorId,kind)=>prepareWarfare(s,{actorId,intent:'attempt'},s.targets[target(s,actorId,kind)]);
 assert.equal(order('b','breach').certain,false);
 assert.equal(order('b','capture').reason,'military-fortification');
 gate.fortification=0;
 assert.equal(order('b','capture').reason,'military-contested');
 assert.equal(order('c','repair-wall').certain,true);
 company(s,'c').morale=0;
 const capture=run(s,'b','capture').state;
 assert.equal(capture.militaryFronts[book(capture).objective].owner,'house');
 assert.equal(capture.targets[target(capture,'b','capture')].context.uses,1);
});
test('a pledged house follows the sovereign truce even if it has a separate grievance',()=>{
 const s=started(),w=book(s),campaign=s.militaryCampaigns[crisis(s)];
 w.from='liege';
 campaign.sides=['liege','house','crown'];
 campaign.coalitions=[['liege','house'],['crown']];
 campaign.joined=['house'];
 s.militaryFronts[w.origin].owner='liege';
 s.politics.rivalries.push({from:'liege',to:'crown',revision:s.revision});
 const march=s.targets[target(s,'b','march')];
 assert.equal(theatreOrderAllowed(s,march),true);
 s.politics.treaties.peace={from:'liege',to:'crown',status:'active',kind:'truce'};
 assert.equal(theatreOrderAllowed(s,march),false);
 assert.ok(prepareWarfare(s,{actorId:'b',intent:'attempt'},march).reason);
});
test('a return home does not trigger an immediate new sortie for autonomous or explicit strategies',()=>{
 const s=started(),actor=s.actors.b,u=company(s,'b'),w=book(s);
 const k=crisis(s),march=target(s,'b','march'),withdraw=orders(s,'b').find(id=>s.targets[id].warfare.kind==='withdraw');
 actor.controller='world';
 actor.agency={personality:{ambition:90,diligence:80,caution:40,compassion:50},goals:[],memory:[],
  militaryStrategy:{objective:'conquer',campaigns:[k]}};
 assert.equal(theatreStrategyAllowed(s,'b',march),false);
 u.intel={time:s.time,front:w.origin,formations:0,estimate:'none'};
 assert.equal(theatreStrategyAllowed(s,'b',march),true);
 actor.location=u.location='port';
 u.intel.front=w.objective;
 assert.equal(theatreStrategyAllowed(s,'b',target(s,'b','march')),false);
 assert.equal(theatreStrategyAllowed(s,'b',withdraw),true);
 actor.location=u.location='yard';
 u.intel.front=w.origin;
 actor.agency.memory.push({time:s.time,actorId:'b',targetId:withdraw,outcome:'success'});
 assert.equal(theatreStrategyAllowed(s,'b',march),false);
 delete actor.agency.militaryStrategy;
 assert.deepEqual(theatreGoals(s,'b'),[]);
 assert.equal(theatreOrderAllowed(s,s.targets[march]),true);
 s.time+=86400;
 assert.ok(theatreGoals(s,'b').some(g=>g.targetId===march));
});
test('real commander turns stop after a sortie instead of marching back and forth',()=>{
 for(const policy of [undefined,'conquer','defend','preserve']){
  let s=started();
  const actor=s.actors.b;
  actor.controller='world';
  actor.agency={personality:{ambition:70,diligence:80,caution:50,compassion:30,sociability:20},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:s.time}};
  if(policy)actor.agency.militaryStrategy={campaigns:[crisis(s)],objective:policy};
  const actions=[];
  for(let i=0;i<24;i++){
   s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);
   const out=resolveCurrent(s,{...scope(s),actorId:'b',intent:'npc-turn',targetId:'b'},'world');
   if(out.result.reason==='no-feasible-goal')break;
   assert.equal(out.result.status,'committed',out.result.reason);
   if(out.result.military)actions.push(out.result.military.kind);
   s=out.state;
  }
  assert.equal(actions[0],'recon');
  assert.equal(actions.filter(k=>k==='march').length,!policy||policy==='conquer'?1:0);
  assert.equal(company(s,'b').location,'yard');
 }
});
