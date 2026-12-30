import test from 'node:test';
import assert from 'node:assert/strict';
import {q,liveArcaneSetup,ready,gm} from './arcane-test-fixture.mjs';
import {resolve,view,validate,nativeProgressionReport} from './engine.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {evaluateRequirements} from './technique-requirements.mjs';
import {withCalendarHistory} from './campaign-history.mjs';
import {energyState,usableStability,releasePressure,validateEnergyUse,energyPayment} from './energy-behaviour.mjs';
import {weaveYield} from './aether-works.mjs';
import {gameplayActionWindows} from './system-windows.mjs';

function study(){
 const s=ready(liveArcaneSetup('SS'));
 s.actors.a.mana=12;
 s.targets.second=structuredClone(s.targets.cast);
 s.targets.second.context.successFacts=[];
 const x=gm(s,{techniqueRequirements:{second:{use:{mandatory:{quality:{stability:99}}}}}});
 assert.equal(x.result.status,'committed');return x.state;
}
const show=s=>view(s,'a','player').resourceMastery.find(x=>x.system==='arcane');
const act=(s,id)=>resolve(s,q(s,id,'attempt'),'player');
const wait=(s,time)=>resolve(s,q(s,'wait-'+time,'wait'),'player').state;
test('a real release settles once, briefly prevents an exacting technique and earns only its own practical work',()=>{
 const s=study(),before=JSON.stringify(s),request=q(s,'cast','attempt'),o=resolve(s,request,'player'),x=o.state;
 assert.equal(JSON.stringify(s),before);
 assert.equal(o.result.status,'committed');
 assert.equal(o.result.spellUse.manaDelta,-5);
 const h=x.history[request.requestId],e=h.energyUse;
 assert.equal(e.paid,5);assert.equal(e.available,12);assert.equal(e.at,x.time);
 const live=show(x),prior=show(s);
 assert.equal(prior.energy.flow,'Settled');
 assert.equal(live.energy.flow,'Strained');
 assert.equal(live.energy.stability,94);assert.equal(live.quality.stability,100);
 assert.equal(live.energy.load,40);assert.equal(live.energy.settlesIn,20);
 assert.equal(o.result.energyFlow.load,live.energy.load);
 assert.match(JSON.stringify(gameplayActionWindows(o.result)),/Strained/);
 assert.deepEqual(nativeProgressionReport(x,'a','player').resourceMastery[0].energy,live.energy);
 const credit=k=>k.practice*60+k.towardPractice;
 assert.equal(credit(live.skills.weaving)-credit(prior.skills.weaving),22);
 for(const k of ['purification','compression','parallel','circulation'])assert.deepEqual(prior.skills[k],live.skills[k]);
 const missing=act(x,'second');
 assert.equal(missing.result.reason,'technique-foundation');assert.equal(missing.state,x);
 const gate={mandatory:{quality:{stability:99}}};
 assert.equal(evaluateRequirements(x,'a',gate,'arcane',null,'learn').ready,true);
 assert.equal(evaluateRequirements(x,'a',gate,'arcane',null,'prove').ready,false);
 const reloaded=JSON.parse(JSON.stringify(x));validate(reloaded);
 assert.deepEqual(show(reloaded),live);
 const replay=resolve(reloaded,request,'player');assert.deepEqual(replay.result,o.result);
 assert.equal(replay.state,reloaded);
 const briefly=wait(reloaded,3);assert.equal(show(briefly).energy.load,34);
 const rested=wait(reloaded,20),split=wait(briefly,17);
 assert.deepEqual(show(rested),show(split));assert.deepEqual(show(rested).energy,prior.energy);
 assert.equal(rested.actors.a.mana,7);assert.deepEqual(show(rested).skills,live.skills);
 const follow=act(rested,'second');assert.equal(follow.result.status,'committed');
 assert.equal(follow.state.actors.a.mana,2);assert.equal(show(follow.state).energy.flow,'Turbulent');
 assert.equal(JSON.stringify(s),before);
});
test('an unsuccessful cast pays for its release without teaching a success or repairing actual damage on expiry',()=>{
 const s=ready(liveArcaneSetup('SS'));
 s.actors.a.mana=12;s.targets.cast.context.dc=20;s.actors.a.attribute=1;
 const prior=show(s),o=act(s,'cast');
 assert.equal(o.result.status,'committed');assert.equal(o.result.success,false);
 assert.equal(o.state.actors.a.mana,7);
 assert.equal(show(o.state).energy.load,40);
 assert.equal(o.state.arcane.a.stability,s.arcane.a.stability-1);
 const rested=wait(o.state,60),later=show(rested);
 assert.equal(later.energy.load,0);
 // Learned control may compensate for a small wound. The native meter
 // and its condition still retain that loss after the pressure clears.
 assert.equal(rested.arcane.a.stability,o.state.arcane.a.stability);
 assert(later.foundation.condition<prior.foundation.condition);
 assert(later.quality.stability<prior.quality.stability);
 assert.deepEqual(later.skills,prior.skills);
});
test('a second release carries only the remaining pressure, without adding time on a replay',()=>{
 const s=ready(liveArcaneSetup('SS'));
 s.actors.a.mana=12;
 s.targets.second=structuredClone(s.targets.cast);s.targets.second.context.successFacts=[];
 const x=act(s,'cast').state,req=q(x,'second','attempt');
 const r=resolve(x,req,'player');assert.equal(r.result.success,true);
 assert.equal(show(r.state).energy.load,100);
 assert.equal(show(r.state).energy.flow,'Turbulent');
 assert.equal(show(r.state).energy.settlesIn,50);
 assert.equal(r.state.actors.a.mana,2);
 const retry=resolve(r.state,req,'player');assert.equal(retry.state,r.state);
 assert.deepEqual(retry.result,r.result);
 assert.equal(show(wait(r.state,50)).energy.load,0);
});
test('payment evidence, payer, clock and native path are checked on reload',()=>{
 const s=study(),x=act(s,'cast').state,id='act-'+s.revision;
 for(const edit of [{paid:0},{paid:3},{available:4},{rate:0},{rate:6},{system:'soul'},{actorId:'ghost'},
  {at:x.time+1},{load:-1},{load:101},{authority:1}]){
  const changed=structuredClone(x);Object.assign(changed.history[id].energyUse,edit);
  assert.throws(()=>validate(changed),/personal energy release/);
 }
 const empty=structuredClone(x);delete empty.history[id].result.spellUse;
 assert.throws(()=>validate(empty),/personal energy release/);
 assert.equal(energyPayment({manaDelta:-12},'runic'),0);
 assert.equal(energyPayment({manaDelta:-12,runeUse:{chargeDelta:0,manaDelta:-5}},'runic'),5);
 assert.equal(energyPayment({mysticism:{kind:'use-domain',charge:70,chargeSpent:12}},'mysticism'),12);
 assert.equal(energyPayment({mysticism:{kind:'use-domain',charge:70,chargeSpent:0}},'mysticism'),0);
 assert.equal(energyPayment({mysticism:{kind:'prepare-rite',chargeDelta:15}},'mysticism'),0);
});
test('residual load is local, reads the last real settlement despite numeric request IDs and never ticks on inspection',()=>{
 const before={energyUse:{system:'arcane',actorId:'a',at:19,load:75,rate:2},result:{status:'committed',revision:2}};
 const latest={energyUse:{system:'arcane',actorId:'a',at:20,load:90,rate:3},result:{status:'committed',revision:3}};
 const s={time:22,history:{'5':latest,first:before}},saved=JSON.stringify(s);
 const run=()=>{
  assert.equal(energyState(s,'a','arcane').load,84);
  assert.equal(energyState(s,'a','soul').load,0);
  assert.equal(energyState(s,'b','arcane').load,0);
  assert.equal(energyState(s,'a','arcane',null,19).load,75);
 };
 run();withCalendarHistory(s,run);run();
 assert.equal(JSON.stringify(s),saved);
});
test('pressure follows the actual share of the source and quality affects both settlement and a local working',()=>{
 const basic={purity:60,density:100,stability:100,throughput:100,recovery:100,affinity:50};
 const pinnacle={purity:100,density:240,stability:100,throughput:120,recovery:120,affinity:100};
 const wound={...basic,stability:30};
 assert.equal(releasePressure(basic,1,1000).load,0);
 assert.deepEqual(releasePressure(basic,4,5),releasePressure(basic,40000,50000));
 assert.deepEqual(releasePressure(basic,Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER),{load:100,rate:2});
 assert(releasePressure(pinnacle,4,5).load<releasePressure(basic,4,5).load);
 assert(releasePressure(wound,4,5).load>releasePressure(basic,4,5).load);
 assert(releasePressure(pinnacle,4,5).rate>releasePressure(basic,4,5).rate);
 assert(usableStability(pinnacle,40)>usableStability(basic,40));
 assert.equal(weaveYield(16,basic,0),5);
 assert(weaveYield(16,pinnacle,0)>weaveYield(16,basic,0));
 assert(weaveYield(16,wound,95)<weaveYield(16,basic,0));
 assert.equal(weaveYield(999999,pinnacle,0),10);
});
