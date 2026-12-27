import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {martialAttainedHealth} from './martial.mjs';
import {beastScale} from './native-durability.mjs';
import {enduranceDevelopment,growEndurance,growEmbodiedHealth} from './physical-health.mjs';
import {reconcileEmbodiedHealth} from './embodied-health.mjs';

// Isolate the health owner using the same permanent anatomy read by live
// growth. Tests never assign combat output, advance a rank or heal wounds.
const id='watcher';
function subject(){
 const s=currentFixture('health');
 const living=ordinaryHuman('Watcher');
 Object.assign(living.health,{hp:87,stamina:93,maxStamina:100,effortRemainder:53,
  injuries:[{id:'cut',site:'hand',description:'Split palm',blocks:['grip']}]});
 s.actors[id]={controller:'world',living};
 return s;
}
const body=s=>s.actors[id].living.health;
function martial(s){
 Object.assign(s,martialProductionFoundation({progressionDifficulty:'high'}));
 s.martial={[id]:{law:martialWorldLaw}};
 Object.assign(s.martial[id],historicalMC01(s,id,{realm:20,vital:16}));
}
function path(s,key,native){
 const registry=key==='soul'?'souls':key;
 s[key+'Laws']={foundation:{refinementLaw:{version:1},masteryGrowth:true,refinementRequirements:{},
  liturgyRequirements:[3600],studyRequirements:{communication:28800,orientation:43200,vital:57600}}};
 s[registry]={[id]:{law:'foundation',...native}};
}
const proofs=n=>Array.from({length:n},(_,i)=>'attained-'+i);
const paths=[
 ['martial',martial,27648],
 ['arcane',s=>path(s,'arcane',{open:['core'],circle:4}),32],
 ['soul',s=>path(s,'soul',{proofs:proofs(8)}),160],
 ['runic',s=>path(s,'runic',{order:9}),72],
 ['dimensional',s=>path(s,'dimensional',{open:['nucleus-1'],proofs:proofs(6)}),120],
 ['transmutation',s=>path(s,'transmutation',{open:['genesis-core'],proofs:proofs(4)}),40],
 ['covenant',s=>path(s,'covenant',{open:['core'],proofs:proofs(5)}),44],
 ['mysticism',s=>path(s,'mysticism',{patron:'hearth',proofs:proofs(6)}),128]
];
function unchanged(s){
 const before=structuredClone(s);
 assert.deepEqual(reconcileEmbodiedHealth(s,id),{maxHpDelta:0,maxStaminaDelta:0});
 assert.deepEqual(s,before);
}
function credit(h,hp,stamina){
 h.hp+=hp;h.maxHp+=hp;h.stamina+=stamina;h.maxStamina+=stamina;
}
for(const [name,attain,scale] of paths)test(name+' legacy health agrees with direct historical growth and preserves actual losses',()=>{
 const s=subject(),before=structuredClone(s);attain(s);
 const direct=martialAttainedHealth(s,id),expected=structuredClone(s);
 const growth=growEmbodiedHealth(before,expected,id),endurance=growEndurance(before,expected,id);
 expected.actors[id].living.health.stamina+=endurance;
 credit(body(expected),direct,0);
 const old=25*(scale-1);credit(body(s),old+direct,endurance);
 const result=reconcileEmbodiedHealth(s,id);
 assert.deepEqual(result,{basis:'linear-health',maxHpDelta:growth-old,maxStaminaDelta:0});
 assert.deepEqual(s,expected);
 if(name==='martial'){
  assert.equal(body(s).maxHp,5529614);
  assert.equal(body(s).maxStamina,2211860);
  assert.equal(s.martial[id].vital,16);
 }
 unchanged(s);
});
test('an omitted body contribution never creates a second health or endurance pool',()=>{
 for(const absent of [false,true]){
  const s=subject(),h=body(s);paths.at(-1)[1](s);
  if(absent){delete h.stamina;delete h.maxStamina;delete h.effortRemainder;}
  assert.deepEqual(reconcileEmbodiedHealth(s,id),{basis:'missing-health',maxHpDelta:8980,maxStaminaDelta:absent?3910:3810});
  assert.equal(h.maxHp,9080);assert.equal(h.hp,9067);
  assert.equal(h.maxStamina,3910);assert.equal(h.stamina,absent?3910:3903);
  unchanged(s);
 }
});
test('hybrids credit the strongest attained contribution once and retain racial health',()=>{
 const s=subject(),h=body(s);
 s.actors[id].living.race='elf';h.hp-=5;h.maxHp-=5;
 paths[1][1](s);paths[2][1](s);
 credit(h,3975,enduranceDevelopment(s,id));
 const result=reconcileEmbodiedHealth(s,id);
 assert.equal(result.maxHpDelta,8595);
 assert.equal(h.maxHp,12665);assert.equal(h.maxStamina,3280);
 unchanged(s);
});
test('a player, an ordinary bystander, the dead and an ambiguous health total receive no credit',()=>{
 const s=subject();unchanged(s);
 martial(s);
 for(const adjust of [
  x=>{x.actors[id].controller='player';},
  x=>{body(x).hp=0;},
  x=>{x.lifecycles={[id]:{death:{revision:7}}};},
  x=>{x.embodiedAscension=false;},
  x=>{credit(body(x),289,enduranceDevelopment(x,id));}
 ]){
  const copy=structuredClone(s);adjust(copy);unchanged(copy);
 }
});
function beast(band){
 const s=subject(),a=s.actors[id];
 a.living.origin='wildlife';
 a.wildlife={species:'species-tidevault-leviathan',anatomy:['torso','fins','scales'],potential:'leviathan-tide'};
 s.biologicalForms={[id]:{form:'worldtide-leviathan',prior:{form:'abyssal-leviathan'}}};
 if(band)s.beastAscents={[id]:{band,branch:'shelter',form:'worldtide-leviathan'}};
 return s;
}
test('all nine beast stages preserve species, morph, unrelated bonuses, wounds and fatigue',()=>{
 const scales=[1,4,36,384,3584,32768,45056,56320,69632];
 const endurance=[1,1,2,4,8,12,15,18,21];
 for(const [band,scale] of scales.entries()){
  const s=beast(band);credit(body(s),330,17);
  const expected=structuredClone(s),before=beast(0);
  growEmbodiedHealth(before,expected,id);
  body(expected).stamina+=growEndurance(before,expected,id);
  const prior=scale===1?0:Math.floor(25*(scale-1)*Math.max(1,Math.min(8,Math.sqrt(scale/16)))*
   (1+Math.min(1,Math.log2(Math.max(1,scale/256))/4)));
  credit(body(s),prior,10*(scale-1)*endurance[band]);
  const r=reconcileEmbodiedHealth(s,id);
  assert.equal(r.basis,beastScale(s,id)>scale?'beast-scale':undefined);
  assert.deepEqual(s,expected,'band '+band);
  unchanged(s);
 }
});
test('a new beast HP contribution can overtake a Martial body without replacing its greater endurance',()=>{
 const s=subject(),a=s.actors[id],h=body(s);
 martial(s);
 a.living.origin='wildlife';
 a.wildlife={species:'shore-crawler',anatomy:['claws']};
 credit(h,martialAttainedHealth(s,id)+5529400,enduranceDevelopment(s,id));
 const before=structuredClone(s);
 s.beastAscents={[id]:{band:4,branch:'shelter',form:a.wildlife.species}};
 const expected=structuredClone(s);
 assert.ok(growEmbodiedHealth(before,expected,id)>0);
 assert.equal(growEndurance(before,expected,id),0);
 const r=reconcileEmbodiedHealth(s,id);
 assert.ok(r.maxHpDelta>0);assert.equal(r.maxStaminaDelta,0);
 assert.deepEqual(s,expected);unchanged(s);
});
test('applying the correction to a previously bare evolved creature restores only the uncredited growth',()=>{
 const s=beast(4),expected=structuredClone(s);
 const before=beast(0);
 growEmbodiedHealth(before,expected,id);
 body(expected).stamina+=growEndurance(before,expected,id);
 reconcileEmbodiedHealth(s,id);
 assert.deepEqual(s,expected);unchanged(s);
});
