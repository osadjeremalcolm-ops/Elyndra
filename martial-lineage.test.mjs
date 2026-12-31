import test from 'node:test';
import assert from 'node:assert/strict';
import {martialProductionFoundation,martialWorldLaw as law} from './world-martial-law.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {registerMartial,prepareMartial,applyMartial,validateMartial,martialCapacity,martialAttainedHealth} from './martial.mjs';
import {martialArchitecture} from './martial-architecture.mjs';
import {martialGift,martialLineageDetail,elasticRelease} from './martial-lineage.mjs';
import {martialTraitBonuses,validateGiftTarget} from './martial-identity.mjs';
import {heritageProtection} from './martial-heritage.mjs';

const pillar='heritage-bone-heavenly',q={actorId:'hero'};
function setup(k=pillar,progressionDifficulty='standard'){
 const s={...martialProductionFoundation({progressionDifficulty}),time:1,targets:{},actors:{hero:{location:'court',knowledge:[],living:ordinaryHuman('Hero')}}};
 const d=s.inheritanceCatalog[k],c={id:k,origin:'inherited',nativeLaw:d.nativeLaw,lineage:d.lineage,expression:'dormant'};
 s.actors.hero.living.development={ancestry:{lineages:[d.lineage]},constitutions:[c],potential:[]};
 registerMartial(s,{martialEnroll:{hero:{law,focus:'physical-architecture',talent:{group:'test',disciplines:['martial'],profile:'A'}}}});
 const l=s.martialLaws[law],m=s.martial.hero;
 const plan=(kind,subject,fields={})=>prepareMartial(s,q,{martial:{law,kind,seconds:60,cost:0,dc:8,vitalCost:0,...subject&&{subject},...fields}});
 const perform=(kind,subject,fields={},success=true)=>{
  const p=plan(kind,subject,fields);
  assert.equal(p.reason,undefined,kind+' '+subject+' '+p.reason);
  s.time+=p.action.seconds;
  return applyMartial(s,q,p,success);
 };
 return {s,m,l,c,plan,perform};
}

test('Matching conditioning and proof work before expression. No free awakening or reserve.',()=>{
 const {s,m,l,c,plan,perform}=setup(pillar,'high');
 const bonus=(kind,subject)=>martialTraitBonuses(s,'hero',l,{kind,subject});
 assert.equal(bonus('condition','bone').learning,6);
 assert.equal(bonus('prove','bone').control,4);
 assert.equal(bonus('prove','flesh').control,0);
 assert.equal(plan('awaken-trait',pillar).reason,'martial-capability');
 for(const tissue of ['flesh','tendon','bone']){
  while(m.training[tissue]<l.benchmarks[tissue])perform('condition',tissue,{effort:100});
  perform('prove',tissue);
 }
 perform('awaken-trait',pillar,{},false);
 assert.equal(s.actors.hero.living.development.constitutions[0].expression,'dormant');
 perform('awaken-trait',pillar);
 assert.equal(s.actors.hero.living.development.constitutions[0].expression,'expressed');
 assert.equal(bonus('prove','marrow').control,0);
 assert.equal(martialCapacity(s,'hero'),0);
 assert.equal(plan('awaken-trait',pillar).reason,'martial-capability');
 assert.equal(plan('express-gift',pillar,{vitalCost:12}).reason,'martial-capability');
 validateMartial(s);
});
test('Continental upper lines all have earned stages, canonical lower lines have matching innate affinity',()=>{
 const {l,s}=setup();
 const before=structuredClone(l);
 let active=0,innate=0;
 for(const [id,d] of Object.entries(s.inheritanceCatalog)){
  if(d.grade==='supreme')continue;
  const info=martialLineageDetail(l,id);
  assert.equal(info.tissue,l.traits[id].requires[0]);
  assert.ok(info.learning>0&&info.control>0);
  innate++;
  if(!['legendary','heavenly','divine'].includes(d.grade))continue;
  assert.equal(martialArchitecture(l,id).stages.length,2);
  const g=martialGift(l,id);
  assert.equal(g.requiresStage,1);
  assert.throws(()=>validateGiftTarget(l,{subject:id,vitalCost:g.cost-1}));
  active++;
 }
 assert.equal(innate,48);assert.equal(active,12);
 assert.deepEqual(l,before);
});

function train(k){
 const z=setup(k),{s,l,m,perform}=z;
 for(const tissue of Object.keys(l.benchmarks)){
  perform('condition',tissue,{effort:12});perform('prove',tissue);
 }
 perform('awaken-trait',k);perform('awaken-vital');
 const supply=()=>perform('circulate',undefined,{effort:24});
 supply();
 for(let i=1;i<=12;i++){
  const path='meridian-primary-'+i;
  perform('open-pathway',path,{vitalCost:2});
  if(i<=4)perform('refine-pathway',path,{effort:12,vitalCost:3});
 }
 for(let i=1;i<=48;i++)perform('open-gate','gate-foundation-'+i,{vitalCost:1});
 perform('prove-network','opening',{vitalCost:l.mc01.network[0].cost});
 supply();
 validateMartial(s);
 return z;
}
test('Pillar transforms a paid, bounded number of kinetic impacts and persists without a law rewrite',()=>{
 const {s,m,l,plan,perform}=train(pillar);
 const cast={vitalCost:12},evolve={step:1,vitalCost:10};
 assert.equal(plan('express-gift',pillar,cast).reason,'martial-capability');
 assert.equal(plan('evolve-constitution',pillar,{step:2,vitalCost:20}).reason,'martial-capability');
 const prior=m.vital;
 perform('evolve-constitution',pillar,evolve);
 assert.equal(m.vital,prior-10);
 assert.equal(plan('evolve-constitution',pillar,evolve).reason,'martial-capability');
 assert.equal(martialAttainedHealth(s,'hero'),s.actors.hero.living.health.maxHp-100);
 const receipt=perform('express-gift',pillar,cast);
 assert.equal(receipt.vitalDelta,-12);assert.equal(receipt.gift.remaining,2);
 assert.equal(plan('express-gift',pillar,cast).reason,'gift-active');
 const hit=damageKind=>heritageProtection(s,'hero',{}, {onSuccess:{damage:42,damageKind}},true).absorbed;
 assert.equal(hit('magical'),0);
 // A composite hit can spend a prepaid brace once. Permanent resistance remains.
 assert.equal(heritageProtection(s,'hero',{}, {onSuccess:{damage:42,damageKind:'kinetic'}},true,true).absorbed,12);
 assert.equal(m.gifts[pillar].remaining,2);
 assert.equal(hit('kinetic'),24);
 assert.equal(hit('kinetic'),24);
 assert.equal(hit('kinetic'),12);
 assert.equal(l.traits[pillar].architecture,undefined);
 validateMartial(structuredClone(s));
 m.gifts[pillar].remaining=3;
 assert.throws(()=>validateMartial(s),/gift state/);
});
test('Marrow, lung and tendon gifts stay distinct',()=>{
 for(const branch of ['marrow','breath','tendon']){
  const k='heritage-'+branch+'-legendary';
  const {s,m,l,perform,plan}=train(k);
  const g=martialGift(l,k);
  perform('evolve-constitution',k,{step:1,vitalCost:10});
  const h=s.actors.hero.living.health;h.hp-=50;h.maxStamina=100;h.stamina=10;
  const p={vitalCost:g.cost},r=perform('express-gift',k,p);
  if(branch==='marrow')assert.ok(r.gift.hpDelta>0&&h.stamina===10);
  if(branch==='breath')assert.ok(r.gift.staminaDelta>0&&h.hp===h.maxHp-50);
  if(branch==='tendon'){
   assert.equal(elasticRelease(s,'hero',m,'projection',2),undefined);
   assert.equal(elasticRelease(s,'hero',m,'strike',2).constitution,k);
   assert.equal(elasticRelease(s,'hero',m,'strike',g.duration),undefined);
  }
  assert.ok(plan('express-gift',k,p).reason);
  validateMartial(s);
 }
});

test('Second Pillar structure requires a skeletal route and lower chamber. The final contact can save a limb.',()=>{
 const {s,m,l,plan,perform}=train(pillar);
 perform('evolve-constitution',pillar,{step:1,vitalCost:10});
 const advance=()=>perform('circulate',undefined,{effort:24});
 const need=cost=>{if(m.vital<cost)advance();};
 const refine=subject=>{
  if(!m.open.includes(subject)){need(2);perform('open-pathway',subject,{vitalCost:2});}
  need(3);perform('refine-pathway',subject,{effort:12,vitalCost:3});
 };
 for(const id of Object.keys(l.depth.refinement).slice(4,108))refine(id);
 for(const id of Object.keys(l.pathways).filter(x=>x.startsWith('gate-')).slice(48,192)){
  need(1);perform('open-gate',id,{vitalCost:1});
 }
 for(const [i,key] of ['expansion','unification'].entries()){
  const vitalCost=l.mc01.network[i+1].cost;
  need(vitalCost);perform('prove-network',key,{vitalCost});
 }
 const next={step:2,vitalCost:20};
 assert.equal(plan('evolve-constitution',pillar,next).reason,'martial-capability');
 need(52);perform('form-chamber','lower',{vitalCost:l.mc01.chambers.lower.cost});
 perform('evolve-constitution',pillar,next);
 perform('express-gift',pillar,{vitalCost:12});
 const hit=()=>heritageProtection(s,'hero',{}, {onSuccess:{damage:52,damageKind:'kinetic',injury:{site:'arm'}}},true).plan.onSuccess;
 assert.ok(hit().injury);assert.ok(hit().injury);
 assert.deepEqual(hit(),{damage:20,damageKind:'kinetic',injury:undefined});
 assert.equal(hit().damage,40);
 validateMartial(s);
});
test('Rare skin extends protection to exposure only on successful expression',()=>{
 const k='heritage-skin-rare',{s,perform}=setup(k);
 const exposure=()=>heritageProtection(s,'hero',{}, {onFailure:{damage:10,damageKind:'environment'}},false);
 assert.equal(exposure().absorbed,0);
 perform('condition','flesh',{effort:12});perform('prove','flesh');perform('awaken-trait',k);
 assert.equal(exposure().absorbed,2);
 validateMartial(s);
});
