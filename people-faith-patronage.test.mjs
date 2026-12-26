import test from 'node:test';
import assert from 'node:assert/strict';
import {preparePatronage,applyPatronage,validatePatronageTarget} from './patronage.mjs';
import {seedGifts,settleSeedGift} from './seed-gifts.mjs';
import {seedStrength} from './seed-influence.mjs';
import {seedProposal} from './seed-proposal.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';

const proposal={site:'harbour',recipient:'bird'};
function temple(origin='wildlife'){
 const actor=(location,origin)=>({knowledge:['temple','charter'],location,mana:100,
  living:{origin,name:origin,health:{hp:100,maxHp:100,stamina:40,maxStamina:40,injuries:[]}}});
 const s={time:100,targets:{},campaignId:'shoals',revision:5,
  actors:{god:actor('heavens','divine'),bird:actor('pier',origin),elder:actor('pier','mortal')},
  patronages:{god:{organisation:'shoals',location:'pier',fact:'charter',status:'recognised',spent:0}},
  patronageFaith:{bird:'god'},divinities:{god:{origin:'traditional',dp:1500}},
  divineFirmaments:{god:{proofs:Array(9).fill('proof'),deu:50000,domain:'sea'}},
  divineDomains:{sea:{concept:'tides'}},mysticismSites:{harbour:{patron:'god',location:'pier',fact:'temple'}},
  mysticismTemples:{harbour:{organisation:'shoals',charter:{active:true}}}};
 const q=seedProposal(s,'god',proposal);
 Object.assign(s.targets,q.inputs.targets);
 for(const t of Object.values(s.targets))validatePatronageTarget(s,t);
 const prepare=x=>preparePatronage(s,x,s.targets[x.targetId]);
 function act(x){
  const plan=prepare(x);
  assert.equal(plan.reason,undefined);
  s.time+=plan.action.seconds;
  s.revision++;
  return applyPatronage(s,x,plan);
 }
 return {s,q,prepare,act};
}

test('A registered traditional temple can host a seed only with a live charter, relationship and real power',()=>{
 const {s,q,prepare,act}=temple();
 for(const [obj,k,v] of [
  [s.mysticismTemples.harbour.charter,'active',false],[s.mysticismTemples.harbour,'organisation','rival'],
  [s.divinities.god,'origin','living'],[s.mysticismSites.harbour,'patron','rival'],[s.patronageFaith,'bird','rival'],
  [s.actors.bird,'knowledge',['charter']],[s.actors.god,'knowledge',['charter']],
  [s.divinities.god,'dp',1499],[s.divineFirmaments.god,'deu',49999],[s.divineFirmaments.god,'proofs',Array(8).fill('proof')]
 ]){
  const old=obj[k];obj[k]=v;
  assert.equal(prepare(q.offer).reason,'patronage-capability');
  obj[k]=old;
 }
 assert.equal(act(q.offer).status,'offered');
 assert.equal(s.divinities.god.dp,0);
 assert.equal(s.divineFirmaments.god.deu,0);
 assert.ok(prepare(q.offer).reason);
 assert.ok(prepare({...q.accept,actorId:'elder'}).reason);
 s.mysticismTemples.harbour.charter.active=false;
 assert.ok(prepare(q.accept).reason);
 s.mysticismTemples.harbour.charter.active=true;
 assert.equal(act(q.accept).status,'accepted');
 const opts=()=>seedGifts(s,'bird').options;
 const o=opts().find(x=>x.kind==='gift-invoke');
 s.time+=o.seconds;
 s.actors.bird.mana-=o.cost;
 s.actors.bird.living.health.stamina-=o.stamina;
 settleSeedGift(s,{...o,actorId:'bird'});
 s.time+=120;
 assert.ok(opts().some(o=>o.kind==='gift-vigil'));
 s.mysticismTemples.harbour.charter.active=false;
 assert.ok(!opts().some(o=>o.kind==='gift-vigil'));
});
test('Decline, unaccepted withdrawal and registration have no backlash or hidden consent',()=>{
 for(const answer of ['decline','revoke']){
  const {s,q,prepare,act}=temple();
  assert.ok(prepare(q.accept).reason);
  const before=structuredClone(s.actors.bird);
  act(q.offer);
  assert.equal(act(q[answer]).backlash,undefined);
  assert.deepEqual(s.actors.bird,before);
  assert.ok(prepare(q.revoke).reason);
  assert.ok(prepare(q.accept).reason);
 }
});
test('Only direct severance after acceptance costs body and reserves, with mastery and a one-HP floor',()=>{
 for(const [origin,best,hp,percent] of [['wildlife',0,100,60],['mortal',12,100,25],['mortal',4,20,49],['wildlife',0,1,60]]){
  const {s,q,act,prepare}=temple(origin),a=s.actors.bird,h=a.living.health;
  if(best)s.arcane={bird:{circle:best}};
  if(hp===1){delete h.stamina;delete h.maxStamina;}
  h.hp=hp;
  act(q.offer);act(q.accept);
  assert.ok(prepare({...q.revoke,actorId:'elder'}).reason);
  const {backlash:r}=act(q.revoke);
  assert.equal(r.recipient,'bird');
  assert.equal(r.percent,percent);
  assert.equal(r.hpDelta,h.hp-hp);
  assert.equal(h.hp,Math.max(1,hp-percent));
  assert.equal(a.mana,100-percent);
  assert.equal(h.stamina,hp===1?undefined:40-Math.ceil(40*percent/100));
  assert.ok(!r.incapacitated);
  assert.deepEqual(seedGifts(s,'bird').options,[]);
  assert.ok(prepare(q.revoke).reason);
 }
});
test('An ending charter or a departed bearer never causes retroactive damage',()=>{
 for(const end of [true,false]){
  const {s,q,act}=temple();
  act(q.offer);act(q.accept);
  if(!end)s.lifecycles={bird:{death:{time:s.time}}};
  else s.targets.end={location:'heavens',progress:0,patronage:{kind:'end-patronage',patron:'god',seconds:30}};
  const before=structuredClone(s.actors.bird);
  assert.equal(act(end?{targetId:'end',actorId:'god'}:q.revoke).backlash,undefined);
  assert.deepEqual(s.actors.bird,before);
  assert.equal(s.divineSeeds[q.offer.targetId],'revoked');
 }
});
test('Elyndra’s Hearth proposal registers four actions through the world registry, without supplying power or consent',()=>{
 const s=createStartingWorld({campaignId:'first-vigil',playerName:'Siri',region:'valedorn'}),site='sacred-site-hearth',recipient='a';
 const actorId='deity-hearth',x=seedProposal(s,actorId,{site,recipient});
 assert.throws(()=>seedProposal(s,actorId,{site:'sacred-site-stars',recipient}));
 assert.throws(()=>seedProposal(s,actorId,{site,recipient,status:'accepted'}));
 const q={campaignId:s.campaignId,requestId:'offer-vigil',expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,intent:x.intent,inputs:x.inputs};
 const {result,state}=resolveCurrent(s,q,s.world.gm);
 assert.equal(result.status,'committed',result.reason);
 validate(state);
 for(const {targetId} of [x.offer,x.accept,x.decline,x.revoke])assert.ok(state.targets[targetId].patronage);
 assert.equal(state.targets[x.accept.targetId].location,s.mysticismSites[site].location);
 assert.deepEqual(state.divineSeeds,s.divineSeeds);
 assert.deepEqual(state.divinities,s.divinities);
 assert.equal(state.time,s.time);
 assert.equal(resolveCurrent(state,q,s.world.gm).state,state);
});
test('Power compares actual spirit forms and beast ascents independently of nexus identity',()=>{
 const {s,q,act}=temple();
 s.spirits={bird:{axis:8}};
 const strength=()=>seedStrength(s,'god','bird');
 assert.equal(strength().bearer,0);
 s.spirits.bird.axis=1;
 s.covenant={bird:{proofs:['first'],spiritForm:{form:'vigil',prior:{form:'veil'}}}};
 assert.equal(strength().bearer,12);
 delete s.covenant;
 delete s.spirits;
 s.beastAscents={bird:{band:4}};
 assert.equal(strength().mode,'permission');
 act(q.offer);act(q.accept);
 const r=act(q.revoke);
 assert.equal(r.backlash.percent,25);
 assert.equal(r.backlash.mastery,24);
});
