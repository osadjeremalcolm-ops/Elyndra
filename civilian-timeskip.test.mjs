import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stonepineServiceBatch} from './starting-world-events.mjs';
import {registerCivilians,advanceCivilians,validateCivilians} from './civilian-economy.mjs';
import {registerEvents,advanceEvents,validateEvents,localEventBoundary,nextWorldEventBoundary,eventView} from './world-events.mjs';
import {currentFixture,resolve,validate} from './engine.mjs';
import {gmPlayerStep} from './gameplay.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';

const day=86400,town='ironwatch-relief-district',service='ironwatch-sanitation-call',provisions='ironwatch-provision-call';
function district(){
 const record=()=>({}),{inputs}=stonepineServiceBatch({entity:record,link:record,fact:record});
 const s={time:14400,revision:1,actors:{visitor:{location:'elsewhere',knowledge:[]}},
  world:{entities:inputs.entities,facts:inputs.facts},targets:inputs.targets,organisations:{'power-passkeepers':{}},
  goods:{stocks:inputs.stocks,items:{'highmere-grain':{kind:'food'}}},economy:{balances:{[town]:20}}};
 registerCivilians(s,inputs);
 registerEvents(s,inputs);
 validateCivilians(s);
 validateEvents(s);
 return s;
}
function advance(s,time){
 const n=structuredClone(s);n.time=time;n.revision++;
 advanceCivilians(s,n);
 advanceEvents(n,{actorId:'visitor',intent:'wait'},{});
 validateCivilians(n);
 validateEvents(n);
 return n;
}

test('a remote district runs out of food, opens a sanitation call and closes both calls at their actual times',()=>{
 const s=district(),end=13*day+17,before=structuredClone(s);
 assert.equal(localEventBoundary(s,'visitor',end),Infinity);
 assert.equal(nextWorldEventBoundary(s,3*day-1),Infinity);
 assert.equal(nextWorldEventBoundary(s,end),3*day);
 assert.deepEqual(s,before);
 let coarse=s;
 for(const time of [3*day,6*day,9*day]){
  assert.equal(nextWorldEventBoundary(coarse,end),time);
  coarse=advance(coarse,time);
 }
 assert.equal(nextWorldEventBoundary(coarse,end),Infinity);
 coarse=advance(coarse,end);
 assert.deepEqual(eventView(coarse,'visitor'),{});
 const food=coarse.worldEvents[provisions],call=coarse.worldEvents[service];
 assert.deepEqual([food.openedAt,food.openingProvisions,food.closedAt],[3*day,5,6*day]);
 assert.deepEqual([call.openedAt,call.openingGrievances,call.closedAt],[6*day,6,9*day]);
 let daily=s;
 for(let t=day;t<=end;t+=day)daily=advance(daily,t);
 daily=advance(daily,end);
 const outcomes=x=>{
  const {revision,...civilian}=x.civilianSettlements[town];
  const events=Object.entries(x.worldEvents).map(([id,{openedRevision,closedRevision,...event}])=>[id,event]);
  return {civilian,events,stock:x.goods.stocks[town]};
 };
 assert.deepEqual(outcomes(coarse),outcomes(daily));
});

test('a delayed or disrupted call cannot use grievances that have already subsided',()=>{
 const s=district(),c=s.civilianSettlements[town],law=s.worldEventLaws[service];
 delete s.worldEventLaws[provisions];
 c.governance.grievances=7;
 assert.equal(nextWorldEventBoundary(s,10*day),s.time+1);
 law.notBefore=2*day;
 assert.equal(nextWorldEventBoundary(s,10*day),5*day);
 delete law.notBefore;
 law.disruptionRift='supply';
 s.dimensionalRifts={supply:{opensAt:day,closesAt:3*day}};
 assert.equal(nextWorldEventBoundary(s,4*day),Infinity);
 assert.equal(nextWorldEventBoundary(s,10*day),5*day);
 assert.equal(advance(s,5*day).worldEvents[service].openingGrievances,6);
 c.productivity=10;
 assert.equal(nextWorldEventBoundary(s,10000*day),Infinity);
});

test('inadequate shelter raises grievances despite sufficient food, with local disclosure and service limits preserved',()=>{
 const s=district(),c=s.civilianSettlements[town],law=s.worldEventLaws[service],a=s.actors.visitor;
 c.infrastructure=50;c.productivity=20;
 assert.equal(nextWorldEventBoundary(s,10*day),6*day);
 a.knowledge.push(law.fact);
 assert.equal(localEventBoundary(s,'visitor',10*day),Infinity);
 a.location=law.location;
 assert.equal(localEventBoundary(s,'visitor',10*day),6*day);
 assert.equal(advance(s,6*day).worldEvents[service].openingGrievances,6);
 s.targets[law.response].context.uses=0;
 assert.equal(nextWorldEventBoundary(s,10*day),Infinity);
});

test('an unknown survey waits for a usable recurring aperture and expires at its unstable closure',()=>{
 const s=district(),{location,fact}=s.worldEventLaws[service];
 s.time=150;
 s.dimensionalRifts={gate:{opensAt:100,closesAt:200,period:500,stability:{initial:3,loss:1,interval:20}}};
 s.targets.survey={location,context:{riftSurvey:'gate',sharedSurvey:true,seconds:20}};
 registerEvents(s,{worldEventLaws:{opening:{location,fact,name:'Survey',surveyRift:'gate',duration:300,response:'survey'}}});
 assert.equal(localEventBoundary(s,'visitor',1000),Infinity);
 assert.equal(nextWorldEventBoundary(s,599),Infinity);
 assert.equal(nextWorldEventBoundary(s,1000),600);
 const opened=advance(s,600);
 assert.equal(nextWorldEventBoundary(opened,1000),660);
 assert.deepEqual(eventView(opened,'visitor'),{});
 const expired=advance(opened,660);
 assert.equal(expired.worldEvents.opening.status,'expired');
 assert.equal(nextWorldEventBoundary(expired,2000),Infinity);
});

test('a bounded GM wait processes an undiscovered call and its expiry without interrupting or informing the player',()=>{
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'register',expectedRevision:s.revision,intent:'gm-register'};
 const opens=2*day+15,duration=2*day,seconds=7*day;
 const setup=resolve(s,{...q,inputs:{
  entities:{market:{kind:'institution',name:'Market',summary:'Grain exchange',links:[]}},
  facts:{'fact-shortage':{entityId:'market',text:'The market is short of grain.',kind:'fact',discovery:'narrative'}},
  accounts:['market','a'],items:{grain:{name:'Grain',kind:'food'}},stocks:{market:{grain:1}},
  targets:{'deliver-grain':{location:'yard',progress:0,goods:{kind:'sell',item:'grain',vendor:'market',cost:0,seconds:60,dc:0,quantity:1,uses:1,price:1,requiresKnowledge:['fact-shortage']}}},
  worldEventLaws:{'grain-call':{name:'Grain shortage',location:'yard',fact:'fact-shortage',response:'deliver-grain',stockOwner:'market',item:'grain',threshold:1,notBefore:opens,duration}}
 }},'gm');
 assert.equal(setup.result.status,'committed');
 const start=setup.state,req={...q,requestId:'quiet-week',actorId:'a',intent:'wait',targetId:'wait-period-'+seconds,expectedRevision:start.revision};
 const {state:n,result}=gmPlayerStep(start,req,'player',{worldTurns:1,maxSeconds:seconds});
 assert.equal(result.status,'committed');
 assert.equal(n.time,seconds);
 assert.equal(result.activity.elapsed,seconds);
 assert.equal(result.activity.endRevision,n.revision);
 const e=n.worldEvents['grain-call'];
 assert.deepEqual([e.status,e.openedAt,e.closedAt],['expired',opens,opens+duration]);
 assert.ok(start.revision<e.openedRevision&&e.openedRevision<e.closedRevision&&e.closedRevision<n.revision);
 assert.deepEqual(n.actors.a.knowledge,[]);
 assert.deepEqual(eventView(n,'a'),{});
 assert.doesNotMatch(JSON.stringify(result),/grain-call|fact-shortage|deliver-grain|Grain shortage/);
 assert.equal(result.action.elapsed,seconds);
 assert.deepEqual(result.activity.actions.map(x=>x.action.elapsed),[seconds]);
 validate(n);
});
