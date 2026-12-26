import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareCombat} from './combat.mjs';
import {biologicalForm,evolutionView,prepareEvolution,beastThreat} from './biological-evolution.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
import {beastScale,embodiedCapability,intrinsicDurability,applyIntrinsicDurability} from './native-durability.mjs';
import {growBeastBody,growEmbodiedHealth,growEndurance,preparePhysicalExertion,naturalRecovery} from './physical-health.mjs';

// Compact planner states at contact. Promotion, proof and receipt validation
// belong to the advancement tests, not these independent balance probes.
function coast(key='iron-tideclaw'){
 const s=currentFixture('tidal-trials'),f=biologicalForm(key),p=f.ability,a=s.actors.a;
 a.living=ordinaryHuman('Ebb');
 a.living.origin='wildlife';
 a.wildlife={species:f.species,anatomy:[p.part]};
 s.wildSpecies={[f.species]:{family:'crustacean',fieldProfile:fieldProfile('predator','solitary',2,1,2,2,1)}};
 s.biologicalForms={a:{form:key}};
 const h=a.living.health;
 Object.assign(h,{stamina:72,maxStamina:100,hp:68});
 s.actors.b={...structuredClone(a),controller:'world',living:ordinaryHuman('Guard')};
 delete s.actors.b.wildlife;
 const q={actorId:'a',targetId:'strike',intent:'attempt'};
 const t={location:'yard',context:{actorId:'a',cost:p.cost,seconds:5,dc:1,uses:1},
  combat:{kind:'strike',opponent:'b',damage:p.damage,damageKind:p.channel,requires:[p.part],naturalForm:key,repeatable:true}};
 const plan=(combat=t.combat)=>{
  const r=prepareCombat(s,q,{...t,combat},5,{});
  assert.equal(r.reason,undefined);
  return r;
 };
 const rise=(band,branch)=>{
  const before=structuredClone(s);
  s.beastAscents={a:{band,...(branch?{branch}:{})}};
  return growBeastBody(before,s,'a');
 };
 return {s,a,h,q,t,f,plan,rise};
}

test('five earned bands raise the same living maxima without restoring a wound or spent stamina',()=>{
 const {s,h,rise,plan}=coast(),species=structuredClone(s.wildSpecies);
 const wound={site:'arm',description:'Hook cut',blocks:['grip']};
 h.injuries.push(wound);
 assert.equal(beastScale(s,'a'),1);
 assert.equal(plan().physical.onSuccess.damage,25);
 const scales=[1,4,36,384,3584,32768];
 for(let band=1;band<=5;band++){
  const hp=h.maxHp,stamina=h.maxStamina,gain=rise(band,band>1?'shelter':undefined);
  assert.equal(beastScale(s,'a'),scales[band]);
  assert.ok(gain.maxHpDelta>0&&gain.maxStaminaDelta>0);
  assert.equal(h.maxHp,hp+gain.maxHpDelta);
  assert.equal(h.maxStamina,stamina+gain.maxStaminaDelta);
  assert.equal(h.hp,68);
  assert.equal(h.stamina,72);
  assert.deepEqual(h.injuries,[wound]);
  assert.equal(embodiedCapability(s,'a').force,scales[band]);
  assert.equal(beastScale(s,'b'),1);
  assert.equal(plan().physical.onSuccess.damage,25*scales[band]);
 }
 assert.equal(h.maxHp,100+400*32767);
 assert.equal(h.maxStamina,100+120*32767);
 assert.ok(naturalRecovery(s,'a',1800)>0);
 assert.deepEqual(rise(5,'shelter'),{maxHpDelta:0,maxStaminaDelta:0});
 assert.equal(beastThreat(s,'a').powerRank,'SSS');
 assert.deepEqual(s.wildSpecies,species);
});

test('a first stamina reservoir starts empty, and lethal contact cannot grow a body',()=>{
 const {h,rise}=coast();
 delete h.stamina;delete h.maxStamina;
 assert.deepEqual(rise(1),{maxHpDelta:75,maxStaminaDelta:130});
 assert.equal(h.stamina,0);
 h.hp=0;
 const dead=structuredClone(h);
 assert.deepEqual(rise(2,'shelter'),{maxHpDelta:0,maxStaminaDelta:0});
 assert.deepEqual(h,dead);
});

test('Pursuit affects the paid natural attack once. Unarmed effort, unrelated magic and recovery remain distinct',()=>{
 const {s,q,a,t,h,plan,rise}=coast(),target=structuredClone(t);
 rise(2,'pursuit');
 const natural=plan();
 assert.equal(natural.physical.onSuccess.damage,25*36*1.2);
 assert.equal(prepareEvolution(s,q,t),null);
 assert.equal(evolutionView(s,'a').biologicalForm.ability.damage,natural.physical.onSuccess.damage);
 assert.deepEqual(preparePhysicalExertion(a,t,natural,t.context),{cost:23,mana:0});
 h.stamina=22;
 assert.equal(preparePhysicalExertion(a,t,natural,t.context).reason,'stamina');
 const strike=kind=>plan({kind:'strike',opponent:'b',damage:10,damageKind:kind}).physical.onSuccess.damage;
 assert.equal(strike('kinetic'),(10+4)*36);
 assert.equal(strike('magical'),10);
 assert.equal(strike('spiritual'),10);
 s.evolvedAbilities={a:{readyAt:s.time+1}};
 assert.equal(prepareEvolution(s,q,t).reason,'natural-recovery');
 assert.deepEqual(t,target);
});

test('Personification suppresses kinetic expression through the last instant of contact and leaves magical prices intact',()=>{
 for(const key of ['iron-tideclaw','salt-tideclaw']){
  const {s,a,h,t,plan,rise,f}=coast(key);
  rise(2,'pursuit');
  const full=plan(),magical=key==='salt-tideclaw',max=h.maxHp;
  Object.assign(a.living,{race:'beastfolk',beastOrigin:f.species});
  const slight=plan();
  assert.equal(slight.physical.onSuccess.damage,Math.floor((magical?20:12)*36*1.2));
  assert.equal(embodiedCapability(s,'a').force,18);
  if(magical)assert.deepEqual(preparePhysicalExertion(a,t,slight,t.context),{cost:0,mana:6});
  else assert.equal(slight.bodilyForce,18);
  s.ancestralGifts={a:{beastForm:true,effect:'might',until:s.time+5}};
  assert.equal(plan().physical.onSuccess.damage,slight.physical.onSuccess.damage);
  assert.equal(plan().bodilyForce,slight.bodilyForce);
  s.ancestralGifts.a.until++;
  assert.equal(plan().physical.onSuccess.damage,full.physical.onSuccess.damage);
  assert.equal(plan().bodilyForce,full.bodilyForce);
  assert.equal(h.maxHp,max);
 }
});

test('Shelter strengthens kinetic structure only. A real overpowering contact still penetrates',()=>{
 const {s,rise}=coast();
 rise(2,'shelter');
 const protection=intrinsicDurability(s,'a');
 assert.equal(protection.kinetic,336);
 assert.equal(protection.magical??0,0);
 assert.equal(protection.spiritual,0);
 const hit=damage=>applyIntrinsicDurability(s,'a',{combatImpact:true},{onSuccess:{damage,damageKind:'kinetic',fatal:true}},true);
 assert.equal(hit(320).plan.onSuccess.damage,0);
 assert.equal(hit(320).plan.onSuccess.fatal,false);
 assert.ok(hit(5000).plan.onSuccess.damage>0);
 s.beastAscents.a.branch='pursuit';
 assert.equal(intrinsicDurability(s,'a').kinetic,280);
 assert.ok(hit(320).plan.onSuccess.damage>0);
});

// Project only the attainment fields the existing eight native body laws
// consume. This test does not register or grant any path in a campaign.
const proofs=n=>Array(n).fill('attained');
const peaks=[
 ['martial',65536,{proofs:['flesh','tendon','bone','marrow','organ'],awake:true,depth:{sea:true},mc01:{network:3,chambers:['lower'],condensed:true,core:true,embodiment:proofs(5),apex:{completed:proofs(6)}}},{mc01:{refinementDepthPercent:10}}],
 ['arcane',13440,{circle:20,open:['core']},{masteryGrowth:true}],
 ['soul',8576,{proofs:proofs(18)},{refinementRequirements:{}}],
 ['runic',5120,{order:16},{masteryGrowth:true}],
 ['dimensional',11264,{proofs:proofs(19),open:['nucleus-1']},{studyRequirements:{orientation:43200}}],
 ['transmutation',17408,{proofs:proofs(17),open:['genesis-core']},{studyRequirements:{vital:57600}}],
 ['covenant',6144,{proofs:proofs(15),open:['core']},{studyRequirements:{communication:28800}}],
 ['mysticism',9472,{proofs:proofs(18),patron:'star'},{liturgyRequirements:[3600]}]
];
for(const [system,force,attained,law] of peaks)test('the '+system+' architecture and a Primordial beast share one body without a second grant',()=>{
 const {s,h,rise}=coast(),{h:beast,rise:onlyBeast,plan:attack}=coast();
 onlyBeast(5,'pursuit');
 const before=structuredClone(s);
 s[system==='soul'?'souls':system]={a:{...attained,law:'native'}};
 s[system+'Laws']={native:{refinementLaw:{version:1},...law}};
 growEmbodiedHealth(before,s,'a');
 growEndurance(before,s,'a');
 const native=structuredClone(h),personal=embodiedCapability(s,'a',system);
 assert.equal(personal.force,force);
 // Offer the same paid Tideclaw impact to each native architecture before
 // mixing them. A mortal claw cannot penetrate, a Primordial one can, and
 // an intact peer has enough actual capacity to survive that first hit.
 const impact=damage=>applyIntrinsicDurability(s,'a',{combatImpact:true},{onSuccess:{damage,damageKind:'kinetic'}},true).plan.onSuccess.damage;
 assert.equal(impact(25),0);
 const blow=attack().physical.onSuccess.damage;
 assert.ok(impact(blow)>0&&impact(blow)<h.maxHp);
 rise(5,'pursuit');
 assert.deepEqual(embodiedCapability(s,'a',system),personal);
 assert.equal(embodiedCapability(s,'a').force,Math.max(32768,force));
 assert.equal(embodiedCapability(s,'a','beast').force,32768);
 assert.equal(h.maxHp,Math.max(native.maxHp,beast.maxHp));
 assert.equal(h.maxStamina,Math.max(native.maxStamina,beast.maxStamina));
 assert.equal(h.hp,native.hp);
 assert.equal(h.stamina,native.stamina);
});
