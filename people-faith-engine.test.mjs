import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,faithContext,inspectLocalActions} from './engine.mjs';
import {compactScene} from './gm-turn.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {seedInfluence,settleInfluence,validateInfluence,clearSeedHolds} from './seed-influence.mjs';

const g='deity-hearth',a='a',site='sacred-site-hearth';
function fixture(){
 const s=createStartingWorld({campaignId:'guard',playerName:'An',region:'valedorn'});
 const q=inspectGmContextState(s,'gm',g,{peoples:{seed:{recipient:a,site}}}).peoples.proposal;
 Object.assign(s.targets,q.inputs.targets);
 const key=q.offer.targetId;
 s.targets[key].progress=1;
 s.divineFirmaments[g].deu=100;
 s.divineSeeds={[key]:'accepted'};
 Object.assign(s.patronages[g],{status:'recognised',opening:1500,spent:1500});
 validate(s);
 return {s,key,q};
}
const choice=(s,id,k,subject)=>faithContext(s,id).options.find(x=>x.kind===k&&(!subject||x.subject===subject));
const request=(s,x)=>({campaignId:s.campaignId,requestId:'p-'+s.revision,rulesVersion:s.rulesVersion,expectedRevision:s.revision,...x});
function apply(s,x){
 const q=request(s,x),principal=q.actorId===a?'player':'gm',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,240));
 validate(out.state);
 assert.deepEqual(resolveCurrent(out.state,q,principal).result,out.result);
 return out.state;
}
function take(s,actorId,k,subject){
 const o=choice(s,actorId,k,subject);
 assert.ok(o,k);
 return apply(s,{actorId,intent:o.intent,targetId:o.targetId});
}

test('A voluntary seed guard acts once with the bearer’s resources and never transfers ownership',()=>{
 const {s,key,q}=fixture();
 const pending=take(s,g,'seed-request');
 const o=choice(pending,a,'seed-permit');
 assert.equal(resolveCurrent(pending,request(pending,{actorId:a,intent:o.intent,targetId:o.targetId}),'gm').result.status,'rejected');
 const granted=take(pending,a,'seed-permit');
 const held=take(granted,g,'seed-direct'),h=held.seedInfluence[key].hold;
 const order={actorId:g,intent:'attempt',targetId:h.guard,inputs:{possession:key}};
 assert.equal(held.actors.a.possession.director,g);
 inspectLocalActions(held,g,'gm');
 const cue=compactScene(held,a,{scene:'dialogue'}).observances;
 assert.equal(cue.bonds[0].heldUntil,h.until);
 assert.deepEqual(cue.bonds[0].decisions.map(x=>x.kind),['seed-resist']);
 const stale=choice(s,a,'gift-invoke');
 assert.equal(resolveCurrent(held,request(held,{actorId:a,intent:'attempt',targetId:stale.targetId}),'player').result.status,'rejected');
 assert.equal(resolveCurrent(held,request(held,{...order,targetId:q.accept.targetId}),'gm').result.status,'rejected');
 const guarded=apply(held,order);
 assert.equal(guarded.actors.a.possession,undefined);
 assert.equal(guarded.actors.a.controller,'player');
 assert.equal(guarded.actors.a.living.health.stamina,held.actors.a.living.health.stamina-5);
 assert.ok(guarded.history['p-'+held.revision].result.combat.established);
 const expired=apply(held,{actorId:a,intent:'wait',targetId:'wait-30'});
 assert.ok(!expired.actors.a.possession);
 assert.equal(resolveCurrent(expired,request(expired,order),'gm').result.status,'rejected');
 const gift=take(s,a,'gift-invoke');
 assert.equal(gift.seedGifts[key].charge,2);
 assert.ok(!choice(gift,a,'gift-invoke'));
 assert.equal(resolveCurrent(guarded,request(guarded,order),'gm').result.status,'rejected');
 const freed=take(held,a,'seed-resist');
 assert.equal(freed.actors.a.possession,undefined);
 const bad=structuredClone(held);bad.actors.a.possession.until++;
 assert.throws(()=>validate(bad));
 const withdrawn=take(granted,a,'seed-withdraw');
 assert.ok(!choice(withdrawn,g,'seed-direct'));
 const severed=apply(held,q.revoke);
 assert.equal(severed.actors.a.possession,undefined);
 assert.ok(severed.actors.a.living.health.hp<held.actors.a.living.health.hp);
 assert.ok(!choice(severed,a,'gift-invoke'));
});

function contestWorld(rank=9){
 const body=()=>({location:'ford',living:{health:{hp:100,stamina:0}},mana:0});
 return {time:100,revision:0,rng:25,actors:{[g]:body(),a:body()},divineSeeds:{seed:'accepted'},
  targets:{seed:{patronage:{kind:'offer-seed',recipient:a,patron:g,site:'hearth'}}},
  patronages:{[g]:{status:'recognised'}},divineFirmaments:{[g]:{deu:100,proofs:Array(rank).fill('proof')}}};
}
const offered=(s,id,v)=>seedInfluence(s,id).options.find(o=>o.kind==='seed-'+v);
function act(s,h,id,v){
 const o=offered(s,id,v);
 assert.ok(o,v);
 const revision=++s.revision;s.time+=o.seconds;
 const faith={actorId:id,kind:o.kind,subject:o.subject,at:s.time,...settleInfluence(s,{...o,actorId:id})};
 h.push({revision,faith,elapsed:o.seconds,success:true,roll:null,manaDelta:0});
 clearSeedHolds(s);
 validateInfluence(s,h);
 return faith;
}
test('Consent changes with actual power, including hybrids, beasts and all eight disciplines',()=>{
 const cap={martial:24,arcane:20,souls:18,runic:16,dimensional:19,transmutation:17,covenant:15,mysticism:18};
 for(const [path,n] of Object.entries(cap)){
  const s=contestWorld(),h=[];
  assert.ok(offered(s,g,'compel'));
  s[path]={a:{circle:n,order:n,proofs:Array(n)}};
  assert.equal(seedInfluence(s,a).bonds[0].mode,'permission',path);
  act(s,h,g,'request');
  assert.ok(!offered(s,g,'compel')&&!offered(s,a,'compact'));
  act(s,h,a,'permit');act(s,h,g,'direct');act(s,h,a,'resist');
  assert.equal(s.actors.a.possession,undefined);
 }
 const s=contestWorld(),h=[];s.beastAscents={a:{band:3}};
 act(s,h,g,'request');act(s,h,a,'compact');act(s,h,g,'direct');
 act(s,h,g,'relinquish');assert.ok(offered(s,g,'direct'));
 s.arcane={a:{circle:20}};
 assert.ok(!offered(s,g,'direct'));act(s,h,a,'withdraw');
 act(s,h,g,'request');act(s,h,a,'decline');assert.ok(!offered(s,g,'direct'));
});
test('Resistance is possible when exhausted, repeated attempts erode coercion, judgement stays with the giver',()=>{
 const s=contestWorld(),h=[];
 const attempt=act(s,h,g,'compel');
 assert.ok(attempt.contest.divineRoll&&attempt.contest.mortalRoll&&attempt.contest.won);
 assert.equal(s.divineFirmaments[g].deu,60);
 for(let i=0;i<5&&s.actors.a.possession;i++)act(s,h,a,'resist');
 assert.ok(!s.actors.a.possession&&!offered(s,g,'compel'));
 assert.ok(offered(s,g,'honour')&&offered(s,g,'censure'));
 const t=structuredClone(s);act(t,structuredClone(h),g,'censure');
 assert.ok(!offered(t,g,'request'));assert.equal(t.divineSeeds.seed,'accepted');
 act(s,h,g,'honour');s.time+=4000;
 assert.ok(!offered(s,g,'compel')&&offered(s,g,'request')&&offered(t,g,'request')===undefined);
 const bad=structuredClone(h);bad[0].faith.contest.won=false;
 assert.throws(()=>validateInfluence(s,bad));
});
test('A certain gap consumes no RNG and a failed coercion still costs energy and starts cooldown',()=>{
 const s=contestWorld(16),rng=s.rng;
 assert.equal(act(s,[],g,'compel').contest.divineRoll,null);
 assert.equal(s.rng,rng);
 const t=contestWorld(3);t.rng=3;
 const result=act(t,[],g,'compel');
 assert.equal(result.contest.won,false);
 assert.equal(t.divineFirmaments[g].deu,60);
 assert.ok(!t.actors.a.possession&&!offered(t,g,'compel'));
});
