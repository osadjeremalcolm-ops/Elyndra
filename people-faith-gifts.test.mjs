import {test} from 'node:test';
import assert from 'node:assert/strict';
import {personalPaths} from './people-origins.mjs';
import {seedGifts,settleSeedGift,validateSeedGifts,seedProtection} from './seed-gifts.mjs';
import {evolvedProtection} from './biological-evolution.mjs';
import {giftThroughContact,resonantRelease,ancestralWard} from './combat-ancestry.mjs';
import {nativeOffense} from './combat-offense.mjs';

function world(domain='hearth'){
 const health={hp:100,maxHp:100,stamina:100,maxStamina:100,injuries:[]};
 const a={mana:100,location:'yard',living:{name:'Keeper',origin:'mortal',health},knowledge:['altar']};
 return {time:100,revision:0,actors:{a,b:structuredClone(a),g:{living:{name:'Aureth',health:{hp:1}}}},
  targets:{sow:{patronage:{kind:'offer-seed',patron:'g',recipient:'a',site:'site'}}},
  divineSeeds:{sow:'accepted'},patronages:{g:{status:'recognised'}},divineFirmaments:{g:{domain:'house'}},
  divineDomains:{house:{concept:domain}},mysticismSites:{site:{location:'yard',patron:'g',fact:'altar'}},
  patronageShrines:{site:{patron:'g',status:'built'}}};
}
const options=s=>seedGifts(s,'a').options;
function act(s,kind,path){
 const o=options(s).find(o=>o.kind===kind&&o.path===path);
 assert.ok(o,kind+' '+(path??''));
 const a=s.actors.a;
 if(o.stamina)a.living.health.stamina-=o.stamina;
 a.mana-=o.cost;
 s.time+=o.seconds;
 return {revision:++s.revision,roll:null,success:true,elapsed:o.seconds,staminaDelta:-o.stamina,manaDelta:-o.cost,
  faith:{kind,subject:o.subject,actorId:'a',at:s.time,...(path?{path}:{}),...settleSeedGift(s,{...o,actorId:'a'})}};
}
const hit=(s,damageKind='kinetic')=>evolvedProtection(s,'a',{onSuccess:{damage:100,damageKind}},true).plan.onSuccess.damage;
test('An accepted seed protects only its living bearer and cannot stack with stronger natural resistance',()=>{
 const s=world(),a=s.actors.a;
 s.divineSeeds.sow='pending';
 assert.equal(hit(s),100);
 s.divineSeeds.sow='accepted';
 assert.equal(hit(s),92);
 assert.equal(seedProtection(s,'b','kinetic'),0);
 assert.deepEqual(options(s).map(o=>o.kind),['gift-invoke']);
 a.location='hill';
 const r=act(s,'gift-invoke');
 assert.equal(r.faith.name,'The Last Coal');
 assert.equal(hit(s),75);
 assert.equal(hit(s,'magical'),100);
 a.living.health.hp=49;
 assert.equal(hit(s),65);
 a.wildlife={species:'species-cinderwake-elemental'};
 assert.equal(hit(s),55);
 delete a.wildlife;
 s.actors.g.living.health.hp=0;
 assert.equal(hit(s),100);
 s.actors.g.living.health.hp=1;
 s.divineSeeds.sow='revoked';
 assert.equal(hit(s),100);
 assert.deepEqual(options(s),[]);
 validateSeedGifts(s,[r]);
});
test('Three sparks, paid renewal only at the known giving shrine and provenance after expiry',()=>{
 const s=world(),results=[],a=s.actors.a;
 for(let i=0;i<3;i++){
  results.push(act(s,'gift-invoke'));
  assert.deepEqual(options(s),[]);
  s.time+=120;
 }
 assert.equal(hit(s),92);
 assert.equal(seedGifts(s,'a').charge,0);
 a.location='hill';
 assert.deepEqual(options(s),[]);
 a.location='yard';
 a.knowledge=[];
 assert.deepEqual(options(s),[]);
 a.knowledge=['altar'];
 s.patronageShrines.site.patron='b';
 assert.deepEqual(options(s),[]);
 s.patronageShrines.site.patron='g';
 results.push(act(s,'gift-vigil'));
 assert.equal(a.mana,92);
 assert.equal(a.living.health.stamina,88);
 assert.equal(seedGifts(s,'a').charge,1);
 validateSeedGifts(s,results);
 for(const change of [{charge:1},{patron:'b'},{actorId:'b'},{until:120}]){
  const corrupt=structuredClone(results);
  Object.assign(corrupt[0].faith,change);
  assert.throws(()=>validateSeedGifts(s,corrupt));
 }
 s.seedGifts.sow.charge=3;
 assert.throws(()=>validateSeedGifts(s,results));
});
test('Beasts and bodies without stamina use real reserves, even without personal paths',()=>{
 const s=world('stars'),a=s.actors.a;
 a.wildlife={species:'species-cinderwake-elemental'};
 delete a.living.health.stamina;
 delete a.living.health.maxStamina;
 a.mana=2;
 assert.deepEqual(options(s),[]);
 a.mana=3;
 const r=act(s,'gift-invoke');
 assert.equal(a.mana,0);
 assert.equal(seedProtection(s,'a','spiritual'),35);
 assert.equal(seedProtection(s,'a','kinetic'),0);
 assert.equal(a.living.health.stamina,undefined);
 validateSeedGifts(s,[r]);
});
const stages={martial:{mc01:{},proofs:['flesh']},arcane:{circle:1},runic:{order:1}};
const t={arcaneUse:{},runicUse:{site:'seal'},dimensionalUse:{},soulAccess:{},mysticismUse:{},martialUse:{},context:{}};
const p={technique:{},arcaneUse:{},soulAccess:{},dimensional:{},transmutation:{},runicUse:{},covenant:{consumePermission:true},mysticism:{}};
for(const path of personalPaths)test('Seed release pays for one attained path and ends at contact · '+path,()=>{
 const s=world('tides'),key=path==='soul'?'souls':path;
 s.runicArtifacts={seal:{owner:'a'}};
 s.runicSites={seal:{}};
 s[key]={a:{proofs:[],order:0,circle:0}};
 assert.deepEqual(options(s).map(o=>o.kind),['gift-invoke']);
 s[key].a=stages[path]??{proofs:['first']};
 const r=act(s,'gift-channel',path);
 assert.equal(r.faith.charge,1);
 const gain=(secs,system=path,target=t)=>resonantRelease(s,'a',target,p,system,giftThroughContact(s,'a',secs),60n);
 assert.equal(gain(119),10n);
 assert.equal(gain(120),0n);
 assert.equal(gain(5,path==='martial'?'arcane':'martial'),0n);
 assert.equal(gain(5,path,{...t,context:{manifestation:{supplyMana:5}}}),0n);
 s.ancestralGifts={a:{effect:'resonance',until:s.time+60}};
 assert.equal(gain(5),15n);
 delete s.ancestralGifts;
 s.divineSeeds.sow='revoked';
 assert.equal(gain(5),0n);
 validateSeedGifts(s,[r]);
});

test('A stronger pact changes the result without increasing the seed share or granting consent',()=>{
 const s=world('provision');
 s.covenant={a:{law:'law',proofs:['link'],open:[],study:{harmony:2},strain:0},peer:{open:[]}};
 s.covenantLaws={law:{maxStrain:100}};
 s.covenantPacts={link:{spirit:'peer'}};
 const target={combat:{kind:'strike',scaling:'native',damageKind:'spiritual',damage:5},covenantUse:{pact:'link',mode:'embodiment'}};
 const plan={covenant:{kind:'channel-harmony',consumePermission:true,pactId:'link',cru:18,modifier:2}};
 act(s,'gift-channel','covenant');
 const cast=gift=>nativeOffense(s,'a',target,plan,null,gift).bonus;
 const gift=giftThroughContact(s,'a',5),early=cast();
 assert.equal(cast(gift)-early,3);
 s.covenant.peer.open=Array.from({length:30},(_,i)=>'nexus-'+i);
 assert.ok(cast()>early);
 assert.equal(cast(gift)-cast(),3);
 delete plan.covenant.consumePermission;
 assert.equal(cast(gift),cast());
});

test('A kinetic impact uses the stronger of an inherited ward and a patron seed',()=>{
 const s=world();
 s.ancestralGifts={a:{effect:'ward',until:s.time+100}};
 function damage(){
  const plan={onSuccess:{damageKind:'kinetic',damage:100}};
  const ward=ancestralWard(s,'a',{combatImpact:true},plan,true);
  return evolvedProtection(s,'a',ward.plan,true,!!ward.report).plan.onSuccess.damage;
 }
 assert.equal(damage(),85);
 act(s,'gift-invoke');
 assert.equal(damage(),75);
});
