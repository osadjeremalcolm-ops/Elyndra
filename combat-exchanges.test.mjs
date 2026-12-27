import {ordinaryHuman} from './living-actor.mjs';
import {nativeCapacity} from './personal-reserves.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {continentalBeasts} from './starting-world-lives.mjs';
import {historicalGuildCurriculum} from './historical-eras.mjs';
import {inspectCombatComposition,inspectNpcCombatPreparation,resolveCurrent,validate} from './engine.mjs';
import {beastBand} from './beast-ranks.mjs';
import {registerMartial,martialCapacity} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {registerArcane,developHistoricalArcane} from './arcane.mjs';
import {registerSoul,historicalSoul,developHistoricalSoul} from './soul.mjs';
import {registerTransmutation,historicalGenesis,transmutationView} from './transmutation.mjs';
import {registerRunic,historicalRunic} from './runic.mjs';
import {registerDimensional,historicalDimensional} from './dimensional.mjs';
import {registerMysticism,historicalMysticism} from './mysticism.mjs';
import {registerCovenant,historicalCovenant} from './covenant.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';

const dragon='dragon-veyrath',leviathan='leviathan-nhalor',manticore='wildlife-redspire';
const design='continental-runic-pattern-expanded',site='sacred-site-hearth';
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'exchange-'+s.revision});
const start=createStartingWorld({campaignId:'crossing',playerName:'Tester',region:'asteria',progressionDifficulty:'high'});
const inputs={
 entities:{plate:{kind:'object',name:'Thermal plate',summary:'A marked stone beside the roost.',links:[{kind:'actor',id:'a'}]}},
 facts:{'fact-plate':{entityId:'plate',kind:'fact',discovery:'narrative',text:'The artisan cut this diagram in the frost.'}},
 dimensionalAnchors:{plate:{law:'foundation-dimensional',location:start.actors[dragon].location,fact:'fact-plate'}},
 runicSites:{plate:{location:start.actors[dragon].location,pattern:design}}
};
const {state:base,result}=resolveCurrent(start,{...scope(start),intent:'gm-register',inputs},'gm');
assert.equal(result.status,'committed',result.detail);

// Each row is a separate meeting at the creature's home. Use the same
// opening pressure, then choose another genuine application after observing
// the response. The rows exercise contact over time, not equal power.
const core=base.runicPatterns[design].core,charge=base.runicLaws['foundation-runic'].cores[core].capacity;
const matches=[
 [0,dragon,'covenant',registerCovenant,historicalCovenant,{grade:1,spirit:'root-echo',cru:2,strain:0}],
 [1,dragon,'dimensional',registerDimensional,historicalDimensional,{attainment:4,anchors:['plate'],sru:12,strain:0}],
 [2,'wildlife-ashglass','mysticism',registerMysticism,historicalMysticism,{consecration:6,site,charge:1}],
 [3,'treant-ithral','soul',registerSoul,historicalSoul,{stage:8,su:20}],
 [3,manticore,'transmutation',registerTransmutation,historicalGenesis,{stage:8,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',gcu:2,metabolic:10,strain:0}],
 [4,dragon,'runic',registerRunic,historicalRunic,{order:15,learnedPatterns:[design],inscriptions:{plate:{charge}}}],
 [5,manticore,'arcane',registerArcane,developHistoricalArcane,historicalGuildCurriculum(base,'arcane','B',1e12,15)],
 [6,leviathan,'martial',registerMartial,historicalMC01,{realm:22,vital:1000}],
 [7,dragon,'martial',registerMartial,historicalMC01,{realm:23,vital:1000,adaptedRealm:'glassreach-realm'}],
 [8,leviathan,'martial',registerMartial,historicalMC01,{realm:24,vital:1000,adaptedRealm:'glassreach-realm'}]
];

function meeting(band,id,key,enroll,build,params){
 const background=continentalBeasts(base);
 let s;
 if(band){
  background.beastHistory[id].band=band;
  if(band===1)delete background.beastHistory[id].branch;
  const out=resolveCurrent(base,{...scope(base),intent:'gm-register',inputs:background},'gm');
  assert.equal(out.result.status,'committed',out.result.detail);
  s=out.state;
 }else s=structuredClone(base);
 if(key==='transmutation'){
  // An earlier symbiosis establishes the prerequisite. This encounter
  // draws on the practitioner's own activated form and reserves.
  const partner={controller:'world',location:s.actors.a.location,mana:100,attribute:40,proficiency:1,
   knowledge:['fact-symbiosis'],living:ordinaryHuman('Rill'),agency:{personality:{ambition:30,diligence:80,caution:60,sociability:45,compassion:75},
    relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  const history=resolveCurrent(s,{...scope(s),intent:'gm-register',inputs:{
   actors:{partner},transmutationEnroll:{partner:{law:'foundation-transmutation',talent:{group:key,disciplines:[key],profile:'B'}}},
   entities:{archive:{kind:'object',name:'Bone and muscle',summary:'The two practitioners recorded their former symbiosis.',links:[{kind:'actor',id:'a'},{kind:'actor',id:'partner'}]}},
   facts:{'fact-symbiosis':{entityId:'archive',kind:'fact',discovery:'narrative',text:'Rill and the adept completed their joint practice.'}}
  }},'gm');
  assert.equal(history.result.status,'committed',history.result.detail);
  s=history.state;s.actors.a.knowledge.push('fact-symbiosis');
 }
 const a=s.actors.a,location=a.location=s.actors[id].location;
 a.knowledge.push(band?background.beastHistory[id].fact:'fact-species-auroral-dragon');
 if(key==='runic'||key==='dimensional')a.knowledge.push('fact-plate');
 if(key==='covenant')a.knowledge.push(s.spirits['root-echo'].fact);
 if(key==='mysticism')a.knowledge.push(s.mysticismSites[site].fact);
 const talent=key==='runic'?{talent:'B',focus:'inscription-control'}:{talent:{group:key,disciplines:[key],profile:'B'}};
 enroll(s,{[key+'Enroll']:{a:{law:'foundation-'+key,...talent}}});
 const before=structuredClone(s);
 if(key==='transmutation'){
  Object.assign(s.transmutation.partner,build(s,'partner',params));
  Object.assign(s.transmutation.a,build(s,'a',{...params,stage:12,refinement:'resilience',legacy:{fact:'fact-symbiosis',partner:'partner'}},
   {registered:{facts:['fact-symbiosis'],actors:['partner']}}));
  growEmbodiedHealth(before,s,'partner');growEndurance(before,s,'partner');
 }else if(key==='arcane')build(s,'a',params);
 else Object.assign(s[key==='soul'?'souls':key].a,build(s,'a',params,{registered:{runicSites:['plate'],entities:['plate']}},'fact-plate'));
 if(key==='soul')developHistoricalSoul(s,'a',{stage:9,manifestationAnchors:{projection:'anchor-1'}});
 growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');
 if(key==='martial')s.martial.a.vital=martialCapacity(s,'a');
 const h=a.living.health;
 h.hp=h.maxHp;h.stamina=h.maxStamina;
 if(key==='transmutation')a.proficiency=30;
 a.combatCoordinates={location,x:0,y:0};
 s.actors[id].combatCoordinates={location,x:2,y:0};
 if(key==='transmutation'){
  const m=s.transmutation.a,v=transmutationView(s,'a').transmutation;
  m.gcu=v.charge.capacity;m.metabolic=v.metabolic.capacity;
  s.targets.form={location,progress:0,transmutation:{law:m.law,kind:'activate-metamorphosis',subject:'resilience',seconds:6,dc:1}};
  const {t,r}=paid(s,{actorId:'a',intent:'cultivate-transmutation',targetId:'form'},'player');
  assert.ok(r.success&&r.transmutation.gcuDelta<0&&r.transmutation.metabolicDelta<0);
  assert.equal(t.transmutation.a.form.kind,'resilience');
  assert.deepEqual(t.transmutation.partner,s.transmutation.partner);s=t;
 }
 if(key==='covenant')s.targets.rally={location,progress:0,covenant:{law:s.covenant.a.law,kind:'resonate',amount:2,seconds:4,dc:1}};
 if(key==='soul'){
  s.souls.a.su=nativeCapacity(s,'a','soul');
  const law=s.souls.a.law,su=s.soulLaws[law].manifestation.costs[0];
  s.targets.projection={location,progress:0,soul:{law,kind:'project-soul',subject:'anchor-1',seconds:4,dc:1,cost:1,su}};
  const {t,r}=paid(s,{actorId:'a',intent:'cultivate-soul',targetId:'projection'},'player');
  assert.ok(r.success);
  assert.ok(r.soulCultivation.suDelta<0);assert.equal(t.souls.a.su-s.souls.a.su,r.soulCultivation.suDelta);
  s=t;
 }
 return s;
}
function approach(opponent,key,round){
 const contact={opponent,tempo:'quick',investment:1};
 if(round===1){
  if(key==='martial')return {martialStrike:{...contact,technique:'mc-external',application:'projection'}};
  if(key==='dimensional')return {spatialCast:{...contact,anchor:'plate',application:'weave'}};
  if(key==='transmutation')return {genesisCombat:contact};
  if(key==='soul')return {soulCast:{...contact,form:'projection'}};
  if(key==='arcane')return {arcaneCast:{...contact,spell:'academy-flame-lance',application:'heat'}};
  if(key==='runic')return {runicCast:{...contact,site:'plate',application:'warm'}};
 }
 if(round===3||round===4){
  const application=round===3?'intent':'manifestation';
  return {martialStrike:{opponent,technique:'mc-'+application,application,tempo:'committed',investment:2}};
 }
 return {unarmed:{opponent,tempo:round?'committed':'quick'}};
}
function paid(s,action,principal){
 const q={...scope(s),...action},id=q.actorId;
 const {state:t,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason??r.detail);
 assert.equal(t.time-s.time,r.elapsed);
 assert.ok(r.elapsed>0);
 assert.equal(t.actors[id].mana-s.actors[id].mana,r.manaDelta??0);
 assert.equal(t.actors[id].living.health.stamina-s.actors[id].living.health.stamina,r.staminaDelta??0);
 if(r.combat?.kind==='strike'){
  const target=r.combat.opponent;
  assert.equal(s.actors[target].living.health.hp-t.actors[target].living.health.hp,r.combat.damage);
 }
 return {t,r};
}

for(const row of matches){
 const [band,id,key]=row;
 test(key+' faces '+id+' at band '+band+' over consecutive paid exchanges',()=>{
  let s=meeting(...row);
  const methods=[],exchanges=band===7?6:band>=6?3:2;
  let overlapping=false,reopened=false,rested=false;
  for(let round=0;round<exchanges;round++){
   if(key==='covenant'&&round===1){
    // A perceiver can recover personal resonance after the first breath.
    // A remote spirit has never agreed to act as this person's weapon.
    const old=structuredClone(s.covenantPacts);
    const step=paid(s,{actorId:'a',intent:'cultivate-covenant',targetId:'rally'},'player');
    assert.equal(step.r.covenant.cruDelta,step.t.covenant.a.cru-s.covenant.a.cru);
    assert.equal(step.r.covenant.strainDelta,step.t.covenant.a.strain-s.covenant.a.strain);
    assert.equal(step.r.success,true);
    assert.ok(step.t.covenant.a.cru>s.covenant.a.cru);
    assert.deepEqual(step.t.covenantPacts,old);
    s=step.t;
    const attempt=inspectCombatComposition(s,'a','player',{covenantCombat:{mode:'cooperative',opponent:id,pact:'root-player-pact',tempo:'quick',investment:1}});
    assert.equal(attempt.ready,false);
   }
   if(key==='mysticism'&&round===1){
    // The sacred vessel's former manifestation has expired. Ordinary
    // travel from the shrine could not carry a new one this far.
    const travel=s.targets['road-valedorn-dravaryn'].travel.seconds+s.targets['road-ashglass'].travel.seconds;
    assert.ok(travel>s.mysticismLaws[s.mysticism.a.law].middle.manifestSeconds);
    assert.notEqual(s.actors.a.location,s.mysticismSites[site].location);
    const charge=s.mysticism.a.charge;
    const unavailable=inspectCombatComposition(s,'a','player',{sacredCast:{site,damageKind:'magical',opponent:id,tempo:'quick',investment:1}});
    assert.equal(unavailable.ready,false);
    assert.equal(s.mysticism.a.charge,charge);
   }
   const p=inspectCombatComposition(s,'a','player',approach(id,key,round));
   assert.ok(p.ready,p.reason);
   const {t,r}=paid(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},'player');
   assert.equal(r.elapsed,p.seconds);
   assert.equal(r.combat.opponent,id);
   if(s.actors[id].combatGuard?.until>=t.time){
    const g=s.actors[id].combatGuard;
    assert.equal(r.combat.guard,g.mode);
    if(g.interceptions===2&&!r.combat.staggered){
     assert.equal(g.mode,'brace');
     assert.ok(s.targets[g.targetId].beastUtility);
     assert.deepEqual(t.actors[id].combatGuard,{...g,interceptions:1});
    }else assert.equal(t.actors[id].combatGuard,undefined);
   }
   if(p.inputs.composition.martialStrike)assert.ok(t.martial.a.vital<s.martial.a.vital);
   if(round===1&&key==='runic')assert.ok(t.runicArtifacts.plate.charge<s.runicArtifacts.plate.charge);
   if(round===1&&key==='dimensional')assert.ok(t.dimensional.a.sru<s.dimensional.a.sru);
   if(round===1&&key==='transmutation'){
    assert.equal(t.transmutation.a.form.remaining,s.transmutation.a.form.remaining-1);
    assert.ok(t.transmutation.a.gcu<s.transmutation.a.gcu&&t.transmutation.a.metabolic<s.transmutation.a.metabolic);
    assert.deepEqual(t.transmutation.partner,s.transmutation.partner);
   }
   if(round===1&&key==='soul')assert.ok(t.souls.a.su<s.souls.a.su);
   if(round===1&&key==='arcane')assert.ok(r.manaDelta<0);
   const preview=inspectNpcCombatPreparation(t,id,'gm');
   const ready=t.evolvedAbilities?.[id]?.readyAt;
   const breath=t.creatureBreaths?.[id]?.readyAt;
   for(const [channel,until] of [['natural',ready],['breath',breath]])
    assert.deepEqual(preview.recovery?.[channel],until>t.time?{until,remaining:until-t.time}:undefined);
   const choice=preview.tactics?.preferred;
   assert.ok(choice);
   const response=paid(t,{actorId:id,intent:'npc-turn',targetId:id},'world');
   assert.equal(response.r.elapsed,choice.seconds);
   for(const {resource,amount} of choice.expenditure)
    if(resource==='mana'||resource==='stamina')assert.equal(response.r[resource+'Delta'],-amount);
   if(response.r.combat?.kind==='strike')assert.equal(response.r.combat.opponent,'a');
   if(response.r.combat?.kind==='guard')assert.equal(response.t.actors[id].combatGuard.mode,choice.mode);
   if(response.r.combat?.kind==='recover'){
    assert.ok(ready>t.time);rested=true;
    assert.ok(response.r.staminaDelta>0);
    assert.equal(response.r.staminaDelta,response.r.combat.staminaGain);
    assert.equal(response.t.actors[id].living.health.hp-t.actors[id].living.health.hp,response.r.combat.hpGain??0);
    assert.deepEqual(response.t.evolvedAbilities[id],t.evolvedAbilities[id]);
   }else assert.ok(response.r.manaDelta<0||response.r.staminaDelta<0);
   if(ready>t.time&&breath>t.time)overlapping=true;
   if(overlapping&&ready<=t.time&&breath>t.time&&response.r.evolvedAbility)reopened=true;
   assert.equal(beastBand(response.t,id),band);
   if(ready>t.time)assert.equal(response.r.evolvedAbility,undefined);
   methods.push(response.r.npcAction.targetId);
   s=response.t;
  }
  assert.ok(new Set(methods).size>1);
  // Daybreak Fang and territorial breath recover independently. A new
  // natural choice becomes possible before the breath can be used again.
  if(band===7)assert.ok(rested&&reopened);
  validate(s);
 });
}
