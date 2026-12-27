import {closeTraining} from './close-combat.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,inspectFightingDevelopment,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {candidateSoulLaw} from './soul.mjs';
import {withSoulRefinement} from './soul-refinement.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {candidateRunicLaw} from './runic.mjs';
import {candidateTransmutationLaw} from './transmutation.mjs';
import {candidateMysticismLaw,withMiddleMysticism} from './mysticism.mjs';

// Independent GM-authored opening scenes. Each actor has just the one
// native architecture. The ordinary weapon has no native enchantment.
const contact={opponent:'a',tempo:'quick',investment:1};
const talent=(system,group=system)=>({group,disciplines:[system],profile:'B'});
function register(s,inputs){
 const q={requestId:'author-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};
 const o=resolve(s,q,'gm');
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));
 return o.state;
}
function person(b,id){
 const a={controller:'world',location:'yard',mana:100,attribute:80,proficiency:3,knowledge:['fact-'+id],living:ordinaryHuman(id),
  agency:{personality:{ambition:70,diligence:70,caution:40,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}};
 b.actors[id]=a;
 b.entities[id]={kind:'person',name:id,summary:'Veteran of the training court',links:[{kind:'actor',id}]};
 b.facts['fact-'+id]={entityId:id,text:'Earlier practice of '+id,kind:'fact',discovery:'narrative'};
 b.lifecycles[id]={ageSeconds:40*31536000};
 return a;
}
function landmark(b,id){
 b.entities[id]={kind:'site',name:id,summary:'Local focus of study',links:[]};
 b.facts['fact-'+id]={entityId:id,text:'Known '+id,kind:'fact',discovery:'narrative'};
 b.actors.adept.knowledge.push('fact-'+id);
 return {location:'yard',fact:'fact-'+id};
}
function preparePresence(s,system,targetId,actorId='adept'){
 const q={requestId:'prepare-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'cultivate-'+system,targetId};
 const o=resolve(s,q,'gm');
 assert.equal(o.result.success,true,JSON.stringify(o.result));
 return o.state;
}
const cases={
 martial(b,n){
  const kit=martialProductionFoundation();
  kit.martialTechniques.fist={law:martialWorldLaw,name:'River Fist',pathways:['meridian-primary-1','meridian-organ-1'],sea:true,benchmark:36,vitalCost:8,modifier:8,applications:['punch','strike']};
  b.martialEnroll={adept:{law:martialWorldLaw,talent:talent('martial','body')}};
  n.martial={realm:11,learnedTechniques:['fist'],vital:1000};
  return [kit,{martialStrike:{...contact,technique:'fist',application:'strike'}}];
 },
 arcane(b,n){
  b.arcaneEnroll={adept:{law:'academy',talent:talent('arcane','magic')}};
  n.arcane={circle:1,learnedSpells:['flare']};
  const kit={arcaneLaws:{academy:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flare:{law:'academy',name:'Flare',components:['flame','lance'],seconds:2}}};
  return [kit,{arcaneCast:{...contact,spell:'flare',application:'heat'}}];
 },
 soul(b,n){
  b.soulEnroll={adept:{law:'watch',talent:talent('soul','spirit')}};
  n.soul={stage:10,manifestationAnchors:{projection:'anchor-1',incarnation:'anchor-2'}};
  const presence=(kind,subject,su)=>({location:'yard',progress:0,soul:{law:'watch',kind,subject,seconds:4,dc:1,cost:1,su}});
  b.targets={meditate:{location:'yard',progress:0,soul:{law:'watch',kind:'meditate',effort:10,seconds:10,cost:1,dc:1,su:0}},
   project:presence('project-soul','anchor-1',6),incarnate:presence('incarnate-soul','anchor-2',8)};
  return [{soulLaws:{watch:withSoulRefinement(candidateSoulLaw(2))}},{soulCast:{...contact,form:'incarnation'}}];
 },
 dimensional(b,n){
  const law='foundation-dimensional';
  b.dimensionalEnroll={adept:{law,talent:talent('dimensional','space')}};
  b.dimensionalAnchors={bridge:{law,...landmark(b,'bridge')}};
  n.dimensional={attainment:7,anchors:['bridge'],sru:100};
  return [{dimensionalLaws:spatialLifeFoundation().dimensionalLaws},{spatialCast:{...contact,anchor:'bridge',application:'weave'}}];
 },
 runic(b,n){
  const law=candidateRunicLaw();
  law.materials.slate={tolerance:40,durability:20,families:['thermal','light','structure']};
  b.items={slate:{name:'Slate',kind:'material'}};
  b.entities.heater={kind:'site',name:'Thermal plate',summary:'A proven warm slate.',links:[{kind:'actor',id:'adept'}]};
  b.runicPatterns={warm:{law:'runes',name:'Warm slate',glyphs:['thermal-warm'],material:'slate'}};
  b.runicSites={heater:{location:'yard',pattern:'warm'}};
  b.runicEnroll={adept:{law:'runes'}};
  n.runic={order:5,learnedPatterns:['warm'],inscriptions:{heater:{integrity:12}}};
  b.runicLaws={runes:law};
  return [null,{runicCast:{...contact,site:'heater',application:'warm'}}];
 },
 transmutation(b,n){
  const law=candidateTransmutationLaw('fruit','biomass');
  Object.assign(law,{maxStage:17,infrastructure:true,charge:200,metabolic:100,strain:100});
  b.items={fruit:{name:'Fruit',kind:'food'},biomass:{name:'Substrate',kind:'material'}};
  b.transmutationLaws={life:law};
  const {fact}=landmark(b,'grove');
  person(b,'peer').knowledge.push(fact);
  b.transmutationEnroll=Object.fromEntries(['adept','peer'].map(id=>[id,{law:'life',talent:talent('transmutation','genesis')}]));
  n.transmutation={stage:12,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:100,metabolic:100,legacy:{fact,partner:'peer'}};
  b.targets={change:{location:'yard',progress:0,transmutation:{law:'life',kind:'activate-metamorphosis',subject:'resilience',seconds:12,dc:1}}};
  b.historicalAttainment.peer={fact:'fact-peer',native:{transmutation:{stage:1}}};
  return [null,{genesisCombat:{...contact}}];
 },
 mysticism(b,n){
  const shrine=landmark(b,'shrine');
  const patron=person(b,'patron');
  patron.living.origin='divine';
  patron.knowledge.push(shrine.fact);
  b.divinities={patron:{origin:'traditional'}};
  b.mysticismLaws={faith:withMiddleMysticism(candidateMysticismLaw())};
  b.mysticismSites={shrine:{law:'faith',patron:'patron',...shrine}};
  b.mysticismEnroll={adept:{law:'faith',talent:talent('mysticism')}};
  const rite=(kind,extra)=>({location:'yard',progress:0,mysticism:{law:'faith',site:'shrine',kind,seconds:6,dc:1,...extra}});
  b.targets={petition:rite('petition',{purpose:'manifestation'}),answer:rite('answer',{subject:'adept'}),manifest:rite('manifest')};
  n.mysticism={consecration:6,site:'shrine',charge:10};
  return [null,{sacredCast:{...contact,site:'shrine',damageKind:'magical'}}];
 }
};
function yard(system,warded=false){
 let s=currentFixture('imbuement');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Fencer');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.combatCoordinates={location:'yard',x:1,y:0};
 const native={},b={actors:{},facts:{},entities:{},lifecycles:{},historicalAttainment:{adept:{fact:'fact-adept',native}}};
 const a=person(b,'adept');
 a.combatCoordinates={location:'yard',x:0,y:0};
 b.entities.fencer={kind:'person',name:'Fencer',summary:'A known opponent',links:[{kind:'actor',id:'a'}]};
 b.facts['fact-opponent']={entityId:'fencer',text:'Training partner',kind:'fact',discovery:'narrative'};
 a.knowledge.push('fact-opponent');
 const [kit,choice]=cases[system](b,native);
 if(warded){
  const guard=person(b,'guard');
  guard.attribute=18;
  guard.combatCoordinates={location:'yard',x:1,y:0};
  a.knowledge.push('fact-guard');
  b.arcaneEnroll.guard=structuredClone(b.arcaneEnroll.adept);
  kit.arcaneSpells.sigil={law:'academy',name:'Flame sigil',components:['flame','lance','focus'],seconds:2};
  b.historicalAttainment.guard={fact:'fact-guard',native:{arcane:{circle:2,learnedSpells:['flare','sigil']}}};
  choice.arcaneCast.opponent='guard';
  b.targets={shield:{location:'yard',progress:0,arcane:{kind:'form-mana-barrier',law:'academy',seconds:2,dc:1}}};
 }
 if(kit)s=register(s,kit);
 s=register(s,b);
 // Prior attainment alone supplies no active presence. Resolve each
 // preparation, including the patron's separate reply, through the engine.
 if(system==='soul'){
  // The veteran starts at capacity. Spend SU on projection first and
  // meditate briefly enough to incarnate while that projection lasts.
  const opening=s.souls.adept.su;
  s=preparePresence(s,system,'project');
  const spent=s.souls.adept.su;
  assert.equal(opening-spent,s.targets.project.soul.su);
  s=preparePresence(s,system,'meditate');
  const recovered=s.souls.adept.su;
  assert.ok(recovered>spent&&recovered<=opening);
  s=preparePresence(s,system,'incarnate');
  assert.equal(recovered-s.souls.adept.su,s.targets.incarnate.soul.su);
  assert.ok(s.time<=s.souls.adept.manifestations.projection.until);
 }
 if(system==='transmutation')s=preparePresence(s,system,'change');
 if(system==='mysticism'){
  s=preparePresence(s,system,'petition');
  s=preparePresence(s,system,'answer','patron');
  s=preparePresence(s,system,'manifest');
 }
 const g=s.goods??={items:{},stocks:{},recipes:{}};
 g.items.blade={kind:'weapon',name:'Riveted sabre',functionalProperties:{'weapon-kinetic':4,'durability-max':80,'durability-wear':1}};
 g.stocks.adept={blade:1};
 g.equipment={adept:{weapon:'blade'}};
 s.checkProfiles={adept:{specialties:['swordsmanship','unarmed']}};
 validate(s);
 return {s,choice};
}

function inspect(s,choice){
 return inspectCombatComposition(s,'adept','gm',choice);
}
function release(s,p){
 const q={requestId:'release-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,actorId:'adept',intent:p.intent,targetId:p.targetId,inputs:p.inputs};
 const out=resolve(s,q,'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);
 const replay=resolve(out.state,q,'gm');
 assert.deepEqual(replay.result,out.result);
 assert.equal(replay.state,out.state);
 return out;
}
// Compare every quoted debit to its actual owner, including a plate and
// the sword as separate objects. Strain increases as other resources drain.
const reserve={
 mana:s=>s.actors.adept.mana,
 stamina:s=>s.actors.adept.living.health.stamina,
 vital:s=>s.martial.adept.vital,
 SU:s=>s.souls.adept.su,
 SRU:s=>s.dimensional.adept.sru,
 'spatial-strain':s=>-s.dimensional.adept.strain,
 GCU:s=>s.transmutation.adept.gcu,
 metabolic:s=>s.transmutation.adept.metabolic,
 'regulatory-strain':s=>-s.transmutation.adept.strain,
 'metamorphic-uses':s=>s.transmutation.adept.form.remaining,
 'sacred-manifestation-uses':s=>s.mysticism.adept.manifestation.remaining,
 'runic-integrity':s=>s.runicArtifacts.heater.integrity,
 'equipment-integrity':s=>-(s.goods.wear?.blade??0)
};
const nativeCosts=p=>p.expenditure.filter(x=>!['stamina','equipment-integrity'].includes(x.resource));
const drain={
 martial:s=>s.martial.adept.vital=0,
 arcane:s=>s.actors.adept.mana=0,
 soul:s=>s.souls.adept.su=0,
 dimensional:s=>s.dimensional.adept.sru=0,
 runic:s=>s.runicArtifacts.heater.integrity=0,
 transmutation:s=>s.transmutation.adept.gcu=0,
 mysticism:s=>s.mysticism.adept.manifestation.remaining=0
};
for(const system of Object.keys(cases)){
 test(system+' pays for one local native application through a sword or an unarmed strike',()=>{
  const {s,choice}=yard(system),before=structuredClone(s);
  for(const carrier of ['weapon','unarmed']){
   const direct=structuredClone(choice);
   if(direct.martialStrike&&carrier==='unarmed')direct.martialStrike.application='punch';
   const plain=inspect(s,direct),mix={...direct,imbue:carrier},p=inspect(s,mix);
   assert.ok(plain.ready,JSON.stringify(plain));
   assert.ok(p.ready,JSON.stringify(p));
   assert.ok(nativeCosts(plain).length);
   assert.deepEqual(nativeCosts(p),nativeCosts(plain));
   assert.equal(p.imbuement.system,system);
   assert.equal(p.imbuement.carrier,carrier);
   assert.equal(p.imbuement.channel,plain.preparedDelivery.channel);
   assert.ok(p.imbuement.physical>0&&p.imbuement.native>0);
   assert.equal(p.preparedDelivery.output,p.imbuement.physical+p.imbuement.native);
   assert.equal(p.fighting.skill,carrier==='weapon'?'swordsmanship':'unarmed');
   assert.equal(p.fighting.bonus,3);
   const {state,result}=release(s,p),c=result.combat;
   assert.equal(result.success,true);
   assert.deepEqual(c.imbuement,p.imbuement);
   assert.equal(c.offense.system,system);
   assert.equal(c.offense.bonus,p.imbuement.native);
   assert.equal(c.fighting.skill,p.fighting.skill);
   assert.equal(c.contact.distance,1);
   assert.equal(c.contact.reach,2);
   assert.equal(c.impact.output,p.preparedDelivery.output);
   assert.equal(s.actors.a.living.health.hp-state.actors.a.living.health.hp,c.damage);
   assert.equal(result.elapsed,p.seconds);
   assert.equal(state.time,s.time+p.seconds);
   assert.equal(state.revision,s.revision+1);
   assert.deepEqual(c.execution.expenditure,p.expenditure);
   for(const {resource,amount} of p.expenditure){
    const balance=reserve[resource];
    assert.ok(balance,resource);
    assert.equal(balance(s)-balance(state),amount,resource);
   }
   assert.ok(result.staminaDelta<0);
   if(carrier==='weapon'){
    assert.equal(c.weapon.item,'blade');
    assert.equal(state.goods.wear.blade,c.weapon.integrity.wear);
   }else{
    assert.equal(c.weapon,undefined);
    assert.equal(state.goods.wear?.blade,undefined);
   }
   assert.deepEqual(s,before);
   const far=structuredClone(s);
   far.actors.a.combatCoordinates.x=3;
   assert.equal(inspect(far,mix).ready,false);
   const empty=structuredClone(s);
   drain[system](empty);
   validate(empty);
   assert.equal(inspect(empty,mix).ready,false);
  }
 });
}
// The ordinary opening pulls its force to keep even a novice opponent
// standing against an advanced practitioner's body. It still costs time,
// spends stamina, makes contact and establishes actual exertion.
const quickHand={unarmed:{opponent:'a',tempo:'quick'}};
const pulledHand={unarmed:{...quickHand.unarmed,forceCap:1}};
const staminaQuote=p=>p.expenditure.filter(x=>x.resource==='stamina').reduce((sum,x)=>sum+x.amount,0);

function switchDuringExertion(s,opener,next){
 const reference=inspect(s,next);
 assert.ok(reference.ready,JSON.stringify(reference));
 const first=release(s,inspect(s,opener)),n=first.state,from=first.result.revision;
 assert.equal(first.result.combat.hit,true);
 assert.equal(first.result.combat.tempo,'quick');
 assert.equal(first.result.combat.opponent,'a');
 assert.ok(n.actors.a.living.health.hp>0);
 const recovery=n.actors.adept.combatRecovery;
 assert.equal(recovery.cause,'exertion');
 assert.equal(recovery.revision,from);
 assert.ok(recovery.until>n.time);
 const before=structuredClone(n),request={...next,combination:{from,mode:'switch'}};
 assert.equal(inspect(n,next).reason,'combat-recovering');
 const p=inspect(n,request);
 assert.ok(p.ready,JSON.stringify(p));
 assert.deepEqual(inspect(n,request),p);
 assert.deepEqual(n,before);
 assert.equal(p.combination.from,from);
 assert.equal(p.combination.startedAt,n.time);
 assert.equal(p.combination.mode,'switch');
 assert.equal(p.combination.step,2);
 assert.ok(Number.isInteger(p.combination.bonus));
 assert.ok(p.combination.effort>0);
 assert.equal(staminaQuote(p),staminaQuote(reference)+p.combination.effort);
 assert.deepEqual(nativeCosts(p),nativeCosts(reference));
 assert.equal(p.seconds,reference.seconds);
 assert.ok(p.seconds<=5);
 const {result,state}=release(n,p),c=result.combat;
 assert.equal(result.success,true);
 assert.equal(result.revision,from+1);
 assert.equal(state.time,n.time+p.seconds);
 assert.equal(result.elapsed,p.seconds);
 assert.equal(c.opponent,'a');
 assert.equal(c.contact.distance,1);
 assert.equal(c.execution.investment,1);
 assert.deepEqual(c.combination,p.combination);
 assert.equal(state.actors.adept.combatRecovery.until,state.time+c.combination.recovery);
 assert.deepEqual(c.execution.expenditure,p.expenditure);
 assert.equal(-result.staminaDelta,staminaQuote(p));
 for(const {resource,amount} of p.expenditure){
  assert.equal(reserve[resource](n)-reserve[resource](state),amount,resource);
 }
 assert.deepEqual(n,before);
 return {n,request,p,c,state};
}
for(const system of Object.keys(cases)){
 test(system+' switches from an ordinary opening to one paid sword contact during exertion',()=>{
  const {s,choice}=yard(system);
  const {n,request,p,c}=switchDuringExertion(s,pulledHand,{...choice,imbue:'weapon'});
  assert.equal(c.fighting.skill,'swordsmanship');
  assert.equal(c.imbuement.system,system);
  assert.equal(c.imbuement.carrier,'weapon');
  assert.deepEqual(c.imbuement,p.imbuement);
  assert.ok(nativeCosts(p).length);
  assert.equal(c.impact.output,p.preparedDelivery.output);
  // The previous hit supplies neither the next native cost nor its range.
  const empty=structuredClone(n);
  drain[system](empty);
  assert.equal(inspect(empty,request).ready,false);
  const far=structuredClone(n);
  far.actors.a.combatCoordinates.x=3;
  assert.equal(inspect(far,request).ready,false);
  assert.equal(inspect(n,{...request,combination:{from:n.revision-1,mode:'switch'}}).ready,false);
 });
}
test('a paid opening can switch back to ordinary hands without copying the spell or spending it twice',()=>{
 const {s,choice}=yard('arcane');
 s.actors.a.knowledge.push('fact-adept');
 const {n,p,c,state}=switchDuringExertion(s,{...choice,imbue:'weapon'},quickHand);
 assert.ok(n.actors.adept.mana<s.actors.adept.mana);
 assert.equal(c.fighting.skill,'unarmed');
 assert.equal(c.imbuement,undefined);
 assert.equal(c.weapon,undefined);
 assert.deepEqual(nativeCosts(p),[]);
 assert.equal(state.actors.adept.mana,n.actors.adept.mana);
 assert.equal(state.goods.wear.blade,n.goods.wear.blade);
 // The other fighter knows the attacker and can act, but cannot take
 // the attacker's contact as their own first step.
 const reply={unarmed:{opponent:'adept',tempo:'quick'}};
 assert.equal(inspectCombatComposition(n,'a','player',reply).ready,true);
 assert.equal(inspectCombatComposition(n,'a','player',{...reply,combination:{from:n.revision,mode:'switch'}}).ready,false);
});
test('a miss cannot fuel a press, and neither a certain hit nor an impossible attempt earns practice',()=>{
 for(const hit of [true,false]){
  const {s}=yard('arcane');
  if(!hit)s.actors.a.proficiency=500;
  const {state,result}=release(s,inspect(s,quickHand));
  assert.equal(result.combat.hit,hit);
  assert.equal(result.combat.fighting.learning,undefined);
  assert.equal(state.actors.adept.combatRecovery.cause,'exertion');
  const before=structuredClone(state);
  const press={...quickHand,combination:{from:result.revision,mode:'press'}};
  const p=inspect(state,press);
  assert.equal(p.ready,hit,JSON.stringify(p));
  if(hit){
   assert.equal(p.fighting.practice,0);
   const follow=release(state,p);
   assert.equal(follow.result.combat.combination.mode,'press');
   assert.equal(follow.result.combat.fighting.learning,undefined);
  }
  assert.deepEqual(state,before);
 }
});
test('a missed cut still spends both the thermal plate and the actual blade once',()=>{
 const {s,choice}=yard('runic');
 s.actors.a.proficiency=500;
 const p=inspect(s,{...choice,imbue:'weapon'});
 assert.ok(p.ready,JSON.stringify(p));
 const {state,result}=release(s,p);
 assert.equal(result.success,false);
 assert.equal(result.combat.hit,false);
 assert.equal(state.actors.a.living.health.hp,s.actors.a.living.health.hp);
 assert.equal(state.runicArtifacts.heater.integrity,s.runicArtifacts.heater.integrity-1);
 assert.ok(state.goods.wear.blade>0);
 for(const {resource,amount} of p.expenditure)assert.equal(reserve[resource](s)-reserve[resource](state),amount,resource);
});
test('native knowledge cannot substitute for a held, usable close weapon',()=>{
 const {s,choice}=yard('arcane');
 for(const disable of [
  x=>delete x.goods.equipment,
  x=>x.goods.items.blade.name='Longbow',
  x=>x.goods.wear={blade:80}
 ]){
  const n=structuredClone(s);
  disable(n);
  assert.equal(inspect(n,{...choice,imbue:'weapon'}).ready,false);
  assert.equal(inspect(n,{...choice,imbue:'unarmed'}).ready,true);
 }
});
function armour(s,actor,channel){
 const g=s.goods;
 g.items.plate={name:'Ridge coat',kind:'armor',functionalProperties:{['armor-'+channel]:4,'durability-max':8,'durability-wear':1}};
 g.stocks[actor]={plate:1};
 g.equipment[actor]={armor:'plate'};
 validate(s);
}
test('physical armour and an active mana barrier handle different parts of one cut',()=>{
 let {s,choice}=yard('arcane',true);
 armour(s,'guard','kinetic');
 s=preparePresence(s,'arcane','shield','guard');
 const p=inspect(s,{...choice,imbue:'weapon'}),out=release(s,p),c=out.result.combat;
 assert.equal(c.hit,true);
 const {physical,native}=p.imbuement,i=c.impact;
 assert.equal(i.equipmentAbsorbed,4);
 assert.ok(c.manaBarrier.absorbed>0&&c.manaBarrier.absorbed<=native);
 assert.equal(s.actors.guard.mana-out.state.actors.guard.mana,c.manaBarrier.manaSpent);
 assert.equal(out.state.goods.wear.plate,1);
 assert.ok(i.beforeFinalProtection.kinetic<=physical-4);
 assert.ok(i.beforeFinalProtection.native<=native-c.manaBarrier.absorbed);
 assert.equal(i.output,i.nativeAbsorbed+i.equipmentAbsorbed+i.guardAndCover+i.delivered);
 assert.equal(i.delivered,c.damage+i.excess);
});
test('the blade is stopped independently of its heat and the cast cannot substitute an arbitrary effect',()=>{
 const {s,choice}=yard('arcane');
 const mix={...choice,imbue:'weapon'};
 armour(s,'a','kinetic');
 const p=inspect(s,mix),out=release(s,p),i=out.result.combat.impact;
 assert.equal(p.imbuement.application,'heat');
 assert.equal(i.beforeFinalProtection.kinetic,p.imbuement.physical-4);
 assert.equal(i.beforeFinalProtection.native,p.imbuement.native);
 const fake=structuredClone(out.state);
 fake.history['release-'+s.revision].result.combat.imbuement.application='storm';
 assert.throws(()=>validate(fake),/imbued/);
 const reject=composition=>{
  const q={requestId:'invalid',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
   actorId:'adept',intent:'attempt',targetId:p.targetId,inputs:{composition}};
  const out=resolve(s,q,'gm');
  assert.equal(out.result.status,'rejected');
  assert.equal(out.state,s);
 };
 for(const extra of [{application:'storm'},{outputCap:2},{powered:true},{weapon:true},{projection:true},{opponents:['a','adept']}]){
  reject({...mix,arcaneCast:{...mix.arcaneCast,...extra}});
 }
 reject({...mix,imbue:'bow'});
 reject({...mix,unarmed:{opponent:'a',tempo:'quick'}});
 const tired=structuredClone(s);
 tired.actors.adept.living.health.stamina=0;
 assert.equal(inspect(tired,mix).ready,false);
 assert.equal(inspect(tired,choice).ready,true);
});
test('a physical brace diverts only the weapon load',()=>{
 const {s,choice}=yard('arcane'),p=inspectCombatComposition(s,'a','player',{stance:'brace'});
 const q={requestId:'brace',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:p.targetId,inputs:p.inputs};
 const guard=resolve(s,q,'player');
 assert.equal(guard.result.combat.established,true);
 const n=guard.state,hit=inspect(n,{...choice,imbue:'weapon'}),o=release(n,hit),i=o.result.combat.impact;
 assert.ok(i.guardAndCover>0&&i.guardAndCover<=hit.imbuement.physical);
 assert.equal(i.beforeFinalProtection.native,hit.imbuement.native);
 assert.equal(o.state.actors.a.combatGuard,undefined);
});
test('a nearby tactical mage can answer a witnessed attack with an independently selected spell and sword',()=>{
 const {s}=yard('arcane'),npc=s.actors.adept;
 Object.assign(npc.agency,{combatTactics:true,routine:{interval:1,nextAt:0}});
 Object.assign(npc.agency.personality,{ambition:100,caution:5});
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Close attack',seconds:1,cost:1,
  dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'adept',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
 const request=(s,id,targetId,intent)=>({requestId:'reply-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,
  rulesVersion:s.rulesVersion,actorId:id,intent,targetId});
 const probe=resolve(s,request(s,'a','probe','attempt'),'player');
 assert.equal(probe.result.status,'committed');
 const n=probe.state,q=request(n,'adept','adept','npc-turn');
 const answer=resolve(n,q,'world'),c=answer.result.combat;
 assert.equal(c?.imbuement?.carrier,'weapon',JSON.stringify(answer.result));
 assert.equal(c.imbuement.application,'heat');
 assert.equal(c.opponent,'a');
 assert.equal(c.weapon.item,'blade');
 assert.equal(n.actors.adept.mana-answer.state.actors.adept.mana,6);
 validate(answer.state);
 assert.deepEqual(resolve(answer.state,q,'world').result,answer.result);
});
test('a magical counter meets only the paid heat, even when the blade carries more force',()=>{
 const {s,choice}=yard('arcane',true);
 const g=inspectCombatComposition(s,'guard','gm',{arcaneCast:{spell:'sigil',application:'heat',investment:1}});
 assert.ok(g.ready,JSON.stringify(g));
 const q={requestId:'ward',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,
  actorId:'guard',intent:'attempt',targetId:g.targetId,inputs:g.inputs};
 const o=resolve(s,q,'gm');
 assert.equal(o.result.combat.established,true);
 const n=o.state,p=inspect(n,{...choice,imbue:'weapon'}),hit=release(n,p),c=hit.result.combat;
 assert.ok(c.counter.absorbed>0&&c.counter.absorbed<=p.imbuement.native);
 assert.equal(c.impact.guardAndCover,c.counter.absorbed);
 assert.equal(hit.state.actors.guard.combatGuard,undefined);
 const plain=release(s,inspect(s,{...choice,imbue:'weapon'})).result.combat;
 assert.equal(plain.impact.beforeFinalProtection.kinetic,c.impact.beforeFinalProtection.kinetic);
});

// These fixtures differ in their native laws, earned bodies and live preparations.
// Give each a form suited to the delivery they actually prefer in this encounter.
// Nobody is assigned a drill, an attack goal or a teaching receipt.
for(const system of Object.keys(cases)){
 test(system+' NPC learns a local form and independently uses it against a witnessed attack',()=>{
  let {s,choice}=yard(system);
  const npc=s.actors.adept;
  Object.assign(npc.agency,{combatTactics:true,routine:{interval:1,nextAt:0}});
  Object.assign(npc.agency.personality,{ambition:100,diligence:100,caution:5});
  const bare=['martial','soul','dimensional','transmutation'].includes(system);
  const skill=bare?'unarmed':'swordsmanship',imbue=bare?'unarmed':'weapon';
  if(system==='martial')choice.martialStrike.application='punch';
  const style={fact:'fact-bridge-school',move:'salute'};
  const method={kind:'fighting',name:'Bridge School',author:'a',limit:1,starts:[style.move],
   moves:[{id:style.move,name:'Cross the Bridge',role:'pupil',skill,form:'attack',
    system,intensity:1,seconds:10,win:[],loss:[]}]};
  // A hybrid could also practise the first listed form. This pupil has
  // no such architecture, even though they can read the whole manual.
  method.starts.unshift('foreign');
  method.moves.unshift({...method.moves[0],id:'foreign',name:'Distant Bank',system:system==='arcane'?'soul':'arcane'});
  const school={kind:'manual',name:method.name,summary:'Collected fighting forms',links:[]};
  s=register(s,{entities:{school},facts:{[style.fact]:{kind:'fact',discovery:'narrative',text:method.name,entityId:'school',method}}});
  const act=(state,data,principal)=>{
   const q={requestId:'bridge-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,
    rulesVersion:state.rulesVersion,...data};
   const o=resolve(state,q,principal);
   assert.equal(o.result.status,'committed',JSON.stringify(o.result));
   validate(o.state);
   const replay=resolve(o.state,q,principal);
   assert.equal(replay.state,o.state);
   assert.deepEqual(replay.result,o.result);
   return o;
  };
  const turn=state=>act(state,{actorId:'adept',targetId:'adept',intent:'npc-turn'},'world');
  const drill=state=>inspectFightingDevelopment(state,'adept','gm').options.find(x=>x.method?.fact===style.fact);
  assert.equal(drill(s),undefined);
  s=act(s,{intent:'gm-reveal',inputs:{actorId:'adept',facts:[style.fact]}},'gm').state;
  const move={...choice,imbue,style};
  assert.equal(inspect(s,move).ready,false);
  const before=structuredClone(s),offer=drill(s);
  assert.equal(inspectFightingDevelopment(s,'adept','gm').options.some(x=>x.method?.move==='foreign'),false);
  assert.equal(offer?.method.move,style.move);
  assert.equal(offer.skill,skill);
  assert.equal(offer.seconds,10);
  assert.equal(offer.effort,'moderate');
  assert.equal(s.targets[offer.targetId],undefined);
  assert.deepEqual(s.actors.adept.agency.goals,[]);
  assert.deepEqual(s,before);
  const lesson=turn(s),n=JSON.parse(JSON.stringify(lesson.state));
  validate(n);
  assert.equal(lesson.result.npcAction.targetId,offer.targetId);
  assert.equal(lesson.result.check.method.system,system);
  assert.equal(lesson.result.success,true);
  assert.equal(n.time-s.time,offer.seconds);
  assert.equal(reserve.stamina(s)-reserve.stamina(n),offer.stamina);
  assert.ok(n.actors.adept.living.health.effortRemainder>0);
  const prepared=inspect(n,move);
  assert.ok(prepared.ready,JSON.stringify(prepared));
  assert.equal(prepared.style.rank,0);
  const empty=structuredClone(n);
  drain[system](empty);
  assert.equal(inspect(empty,move).ready,false);
  n.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Close attack',seconds:1,cost:1,
   dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'adept',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
  const probe=act(n,{intent:'attempt',actorId:'a',targetId:'probe'},'player');
  const reply=turn(probe.state),c=reply.result.combat;
  assert.equal(c?.style?.system,system,JSON.stringify(reply.result));
  assert.equal(c.style.fact,style.fact);
  assert.equal(c.style.move,style.move);
  assert.equal(c.fighting.skill,skill);
  assert.equal(c.offense.system,system);
  assert.equal(c.opponent,'a');
  assert.ok(nativeCosts(c.execution).length);
  for(const {resource,amount} of c.execution.expenditure)
   assert.equal(reserve[resource](probe.state)-reserve[resource](reply.state),amount,resource);
 });
}

// Bring the fencer into the rollable band of each fixture. The physical
// gap differs by attainment. The benefit of the same sword training does
// not. One swing uses one d20 and one practice entry, even on a miss.
for(const system of Object.keys(cases)){
 test(system+' applies a sword specialty once, separate from native force and funding',()=>{
  const {s,choice}=yard(system);
  s.actors.a.proficiency=system==='martial'?150:system==='transmutation'?60:45;
  const contact={...choice,imbue:'weapon'};
  for(const [seed,hit] of [[0,false],[3,true]]){
   s.rng=seed;
   const novice=structuredClone(s);
   novice.checkProfiles.adept.specialties=['unarmed'];
   const p=inspect(s,contact),other=inspect(novice,contact);
   assert.ok(p.ready&&other.ready);
   assert.deepEqual(p.expenditure,other.expenditure);
   assert.deepEqual(p.imbuement,other.imbuement);
   const {state,result:r}=release(s,p),plain=release(novice,other).result;
   assert.equal(r.success,hit);
   assert.ok(Number.isInteger(r.roll));
   assert.equal(r.roll,plain.roll);
   assert.equal(r.dc,plain.dc);
   assert.equal(r.total-plain.total,s.actors.adept.proficiency);
   assert.equal(r.combat.fighting.learning.gained,hit?2:1);
   const restored=JSON.parse(JSON.stringify(state));
   validate(restored);
   assert.equal(closeTraining(restored,'adept','swordsmanship').practice,hit?2:1);
   assert.equal(closeTraining(restored,'adept','unarmed').practice,0);
   assert.equal(closeTraining(restored,'a','swordsmanship').practice,0);
   for(const {resource,amount} of p.expenditure)
    assert.equal(reserve[resource](s)-reserve[resource](state),amount,resource);
  }
 });
}

import {gameplaySceneData} from './engine.mjs';
for(const system of Object.keys(cases))test(system+' has the same authorised combat quote for a player and a world actor',()=>{
 const {s,choice}=yard(system),move={...choice,imbue:'weapon'};
 const expected=inspect(s,move);
 assert.ok(expected.ready,JSON.stringify(expected));
 const player=structuredClone(s);
 delete player.actors.adept.agency;
 player.actors.adept.controller='visitor';
 const before=structuredClone(player);
 const selection={scene:'combat',local:true,compositions:[move]};
 assert.throws(()=>gameplaySceneData(player,'adept','player',selection),/unauthorized/);
 const proposed=gameplaySceneData(player,'adept','visitor',selection).compositions;
 assert.equal(proposed.length,1);
 const [actual]=proposed;
 assert.deepEqual(actual.expenditure,expected.expenditure);
 assert.deepEqual(actual.imbuement,expected.imbuement);
 assert.equal(actual.seconds,expected.seconds);
 assert.deepEqual(actual.inputs,expected.inputs);
 assert.deepEqual(player,before);
});
