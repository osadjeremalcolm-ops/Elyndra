import {ordinaryHuman} from './living-actor.mjs';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {continentalBeasts} from './starting-world-lives.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {nativeCapacity,reserveFields,personalReservoirs} from './personal-reserves.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {registerArcane,developHistoricalArcane} from './arcane.mjs';
import {historicalGuildCurriculum} from './historical-eras.mjs';
import {registerSoul,historicalSoul,developHistoricalSoul} from './soul.mjs';
import {registerRunic,historicalRunic} from './runic.mjs';
import {historicalDimensional} from './dimensional.mjs';
import {registerTransmutation,historicalGenesis} from './transmutation.mjs';
import {covenantFoundationStructures,historicalCovenant} from './covenant.mjs';
import {middleProofs} from './covenant-middle.mjs';
import {advancedProofs} from './covenant-advanced.mjs';
import {apexProofs} from './covenant-apex.mjs';
import {mysticismNames} from './mysticism.mjs';

// These are independent initial states. Start with validated final-rank
// biographies, matching ordinary combat attributes and full native reserves.
// The histories grant no active blessing, manifestation or strike permission.
// Only the practitioner is scripted. The leviathan takes ordinary NPC turns.
const foe='leviathan-nhalor',spirit='root-echo',pact='root-player-pact',site='sacred-site-hearth';
const scope=s=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'apex-'+s.revision});
function accepted(s,action,principal){
 const q={...scope(s),...action},out=resolveCurrent(s,q,principal),{result:r,state:t}=out;
 assert.equal(r.status,'committed',q.targetId+' '+(r.detail??r.reason));
 assert.equal(t.revision,s.revision+1);
 if(r.combat?.tempo==='heavy'){
  const replay=resolveCurrent(t,q,principal);
  assert.equal(replay.state,t);
  assert.deepEqual(replay.result,r);
 }
 assert.equal(t.time-s.time,r.elapsed??0);
 if(q.actorId){
  const a=s.actors[q.actorId],b=t.actors[q.actorId];
  assert.ok(r.elapsed>0);
  assert.equal(b.mana-a.mana,r.manaDelta??0);
  assert.equal((b.living.health.stamina??0)-(a.living.health.stamina??0),r.staminaDelta??0);
 }
 if(r.combat?.kind==='strike'){
  const id=r.combat.opponent;
  assert.equal(s.actors[id].living.health.hp-t.actors[id].living.health.hp,r.combat.damage);
 }
 return out;
}
function coast(key='base',region='asteria'){
 const s=createStartingWorld({campaignId:'high-'+key,playerName:'Ash',region,progressionDifficulty:'high',
  ...(key==='base'?{}:{creation:{origin:'commoner',discipline:key}})});
 const inputs=continentalBeasts(s);
 inputs.beastHistory[foe].band=8;
 return accepted(s,{intent:'gm-register',inputs},'gm').state;
}
const common=coast();
const local=(s,key)=>s[key==='soul'?'souls':key].a;
const learn=(s,...facts)=>{s.actors.a.knowledge=[...new Set([...s.actors.a.knowledge,...facts])];};
function enroll(s,key,register){
 const talent=key==='runic'?{talent:'B',focus:'inscription-control'}:{talent:{group:key,disciplines:[key],profile:'B'}};
 register(s,{[key+'Enroll']:{a:{law:'foundation-'+key,...talent}}});
}
const builds={
 martial(s){
  enroll(s,'martial',registerMartial);
  Object.assign(s.martial.a,historicalMC01(s,'a',{realm:24,adaptedRealm:'glassreach-realm'}));
 },
 arcane(s){
  enroll(s,'arcane',registerArcane);
  const study=historicalGuildCurriculum(s,'arcane','B',1e12,15);
  for(let i=16;i<=20;i++)study.learnedSpells.push(study.milestones[i]='academy-circuit-'+i);
  const realm=s.actors.a.location='arcane-prism-realm',astralFact='fact-arcane-mirror-realm';
  learn(s,astralFact);
  developHistoricalArcane(s,'a',{...study,circle:20,realm,astralFact,personalApplication:'heat'});
 },
 soul(s){
  enroll(s,'soul',registerSoul);
  Object.assign(s.souls.a,historicalSoul(s,'a',{stage:8}));
  const world='glassreach-realm',astralFact='fact-'+world;
  s.actors.a.location='glassreach-basin';learn(s,astralFact);
  developHistoricalSoul(s,'a',{stage:16,world,manifestationAnchors:{projection:'anchor-1',incarnation:'anchor-2',split:'anchor-3'}});
  s.actors.a.location=s.actors[foe].location;
  developHistoricalSoul(s,'a',{stage:18,astralFact});
 },
 runic(s,roots=4){
  enroll(s,'runic',registerRunic);
  const pattern='long-wave',location=s.actors[foe].location,design=s.runicPatterns['continental-runic-unified-pattern'];
  // The proven four-root pattern is an Order XV design. A duration
  // glyph permits the full eight-second discharge. Order alone cannot.
  s.runicPatterns[pattern]={...design,name:'Long wave',glyphs:[...design.glyphs.slice(0,roots),'duration-1']};
  const sites=['plate','spare'];
  for(const id of sites){
   s.world.entities[id]={kind:'object',name:'Thermal '+id,summary:'A thermal diagram at the waterline.',links:[{kind:'actor',id:'a'}],revision:s.revision};
   s.runicSites[id]={location,pattern};
  }
  s.world.facts['fact-plate']={entityId:'plate',kind:'fact',discovery:'narrative',text:'The runesmith cut this plate.',revision:s.revision};
  learn(s,'fact-plate');
  const charge=s.runicLaws['foundation-runic'].cores[s.runicPatterns[pattern].core].capacity;
  Object.assign(s.runic.a,historicalRunic(s,'a',{order:16,learnedPatterns:[pattern],inscriptions:{plate:{charge},spare:{charge}}},{registered:{runicSites:sites,entities:sites}},'fact-plate'));
 },
 dimensional(s){
  const seed='spatial-player-world-seed',d=s.dimensionalWorldSeeds[seed],rift='glassreach-rift-outward',anchor='glassreach-lattice';
  const anchors=[d.anchor,anchor,'coast'];
  s.world.entities.coast={kind:'site',name:'Beach stone',summary:'A marker at the tide line.',links:[],revision:s.revision};
  s.world.facts['fact-coast']={entityId:'coast',text:'The mason knows the tide marker.',kind:'fact',discovery:'narrative',revision:s.revision};
  s.dimensionalAnchors.coast={law:d.law,location:s.actors[foe].location,fact:'fact-coast'};
  learn(s,...anchors.map(k=>s.dimensionalAnchors[k].fact),s.dimensionalRifts[rift].fact);
  for(const [id,name,kind] of [[d.entry,d.name,'inner-world'],[d.region,d.regionName,'inner-region']])
   s.world.entities[id]={kind,name,summary:'A previously formed inner world.',links:[{kind:'actor',id:'a'}],revision:s.revision};
  const inner={seed,boundary:{until:s.time,remaining:0},corridor:{rift,anchor,used:true},genesis:true,visited:true,primordial:true};
  Object.assign(s.dimensional.a,historicalDimensional(s,'a',{attainment:19,anchors,pocket:'spatial-player-pocket',riftHistory:[rift],inner}),{authorityUsed:d.anchor});
 },
 transmutation(s){
  enroll(s,'transmutation',registerTransmutation);
  const partner='power-grovekeepers-worker',site='archive',fact='fact-archive',law=s.transmutation.a.law;
  s.world.entities[site]={kind:'site',name:'Reed archive',summary:'The partners preserved a seed stock.',links:[{kind:'actor',id:'a'}],revision:s.revision};
  s.world.facts[fact]={entityId:site,kind:'fact',discovery:'narrative',text:'The partners once shared an adaptation.',revision:s.revision};
  s.actors[partner].knowledge.push(fact);
  learn(s,fact,...s.targets['genesis-survey-conservation-scopes'].context.successFacts);
  s.goods.stocks[site]={};
  registerTransmutation(s,{genesisSites:{[site]:{owner:'a',law,location:'genesis-conservation-grove',fact,output:s.transmutationLaws[law].nutrient}}});
  const apex={speciesMission:'genesis-reconstruct-reed',dominionMission:'genesis-claim-conservation-region',genesisMission:'genesis-form-conservation-biosphere',primordialMission:'genesis-unify-conservation-realm'};
  const prior={registered:{actors:[partner],facts:[fact],entities:[site],targets:Object.values(apex)}};
  Object.assign(s.transmutation.a,historicalGenesis(s,'a',{stage:17,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',
   refinement:'resilience',metabolic:30,legacy:{fact,site,partner,cycles:1,stock:0,apex}},prior));
 },
 covenant(s){
  // An existing network and funded pacts confer no current strike permission.
  const network='rootwater-twin-accord',n=s.covenantNetworks[network],m=s.covenant.a,l=s.covenantLaws[m.law];
  const sovereignScope='rootwater-echo-region',worldManifestation='rootwater-echo-world',realmManifestation='rootwater-echo-realm';
  const second='mist-echo',communion='fact-root-echo-observance';
  learn(s,communion,n.fact,...[spirit,second].map(k=>s.spirits[k].fact),...[sovereignScope,worldManifestation,realmManifestation].map(k=>s.worldScopes[k].fact));
  for(const id of n.pacts){
   const p=s.covenantPacts[id];
   learn(s,p.fact);
   p.state={status:'fulfilled',paid:{...p.terms},until:s.time+p.duration,channeled:true};
  }
  Object.assign(s.covenantPacts[pact].state,{extended:120,coordinated:true,projected:true,embodied:true,embodimentUsed:true});
  n.state={joined:Object.fromEntries(n.pacts.map(k=>[k,true])),formed:true,uses:1,permissions:{}};
  Object.assign(m,historicalCovenant(s,'a',{grade:3,spirit,communionFact:communion}),
   {open:covenantFoundationStructures(l,15),study:{...l.studyRequirements},additionalAttunement:second,binding:pact,harmony:pact,
    refinement:pact,coordination:pact,projection:pact,embodiment:pact,transformation:pact,network,integration:network,sovereignScope,worldManifestation,realmManifestation});
  m.proofs.push('binding','harmony',...middleProofs,...advancedProofs,...apexProofs);
  Object.assign(s.covenant[spirit],historicalCovenant(s,spirit,{grade:1,spirit}),{aspect:{pact,nature:s.spirits[spirit].nature}});
  s.covenant[spirit].cru=nativeCapacity(s,spirit,'covenant');
  s.actors[spirit].location=s.actors[foe].location;
 },
 mysticism(s){
  // Earlier missions are on record. All earlier permissions and fields are spent.
  const m=s.mysticism.a,l=s.mysticismLaws[m.law],patron=s.mysticismSites[site].patron,partner='power-hearth-worker';
  const destination=site+'-chapel',prior={site,until:s.time,remaining:0};
  const record=id=>({site,mission:'hearth-pilgrim-'+id});
  learn(s,'fact-'+site,'fact-'+destination);
  s.targets.restoration={location:s.mysticismSites[site].location,progress:0,mysticism:{law:m.law,site,kind:'restore-injury',patient:partner,injury:'burn',subject:'a',dc:1,seconds:8}};
  Object.assign(m,{proofs:[...mysticismNames],liturgy:[...l.liturgyRequirements],site,patron,vessel:{site},manifestation:{...prior},
   legate:record('legate-work'),sanctification:{...prior},miracle:record('miracle'),domain:{...prior},mandate:record('mandate-work'),ministry:record('ministry'),
   restoration:{site,mission:'restoration'},incarnation:{...prior,domainUntil:s.time},sovereignty:record('sovereignty-work'),
   sanctum:{...record('link-sanctum'),destination,domainUntil:s.time,revoked:true},concord:{...record('concord-work'),partner},theophany:{...record('theophany-work'),partner}});
 }
};
function meeting(key,roots){
 const s=key==='mysticism'?coast(key,'valedorn'):key==='covenant'?coast(key,'elaris'):key==='dimensional'?coast(key):structuredClone(common);
 const before=structuredClone(s),a=s.actors.a;
 a.attribute=s.actors[foe].attribute;a.proficiency=s.actors[foe].proficiency;
 builds[key](s,roots);
 if(key!=='runic')(key==='arcane'?a:local(s,key))[reserveFields[key]]=nativeCapacity(s,'a',key);
 if(key==='transmutation')s.transmutation.a.metabolic=personalReservoirs(s,'a').transmutation.metabolic.capacity;
 growEndurance(before,s,'a');growEmbodiedHealth(before,s,'a');
 const h=a.living.health;
 h.hp=h.maxHp;h.stamina=h.maxStamina;
 learn(s,'fact-range-training-'+foe);
 validate(s);
 return s;
}
// Keep one validated pre-encounter opening per biography in these tests.
// Every comparison pays its own subsequent costs on an independent copy.
const openings=new Map();
function ready(key,roots){
 const id=JSON.stringify([key,roots]);
 if(!openings.has(id))openings.set(id,prepared(key,roots));
 return structuredClone(openings.get(id));
}
function prepared(key,roots){
 let s=meeting(key,roots);
 if(key==='mysticism'){
  const patron=s.mysticism.a.patron;
  // A focused audience with a patron willing to hear this pilgrim.
  const audience=s.actors[patron].agency;
  audience.goals=audience.goals.filter(g=>g.targetId==='hearth-answer-player');
  const rite=id=>({actorId:'a',intent:'cultivate-mysticism',targetId:'hearth-pilgrim-'+id});
  for(const [purpose,id] of [['manifestation','manifest'],['sanctification','sanctify'],['domain','domain'],['incarnation','incarnate']]){
   s=accepted(s,rite('petition-'+purpose),'player').state;
   assert.equal(s.mysticismRequests.a.status,'pending');
   s=accepted(s,{actorId:patron,intent:'npc-turn',targetId:patron},'world').state;
   assert.equal(s.mysticismRequests.a.status,'approved');
   const paid=accepted(s,rite(id),'player').state;
   assert.ok(paid.mysticism.a.charge<s.mysticism.a.charge);
   assert.equal(paid.mysticismRequests.a.status,'spent');
   s=paid;
  }
  // Only incarnation can be carried off-site on this trip.
  s.targets.gate={location:s.actors.a.location,progress:0,travel:{to:s.actors[foe].location,cost:6,seconds:30,requires:['walk']}};
  s=accepted(s,{actorId:'a',intent:'move',targetId:'gate'},'player').state;
 }
 const location=s.actors.a.location=s.actors[foe].location;
 s.actors.a.combatCoordinates={location,x:0,y:0};s.actors[foe].combatCoordinates={location,x:1,y:0};
 if(key==='runic'){
  const material=s.runicPatterns[s.runicSites.plate.pattern].material;
  s.goods.stocks.a[material]=2;
  s.targets.mend={location,progress:0,runic:{law:s.runic.a.law,kind:'repair-artifact',subject:'plate',seconds:8,dc:1}};
  s.targets.refine={location,progress:0,runic:{law:s.runic.a.law,kind:'calibrate-artifact',subject:'plate',seconds:8,dc:1}};
  s=accepted(s,{actorId:'a',intent:'cultivate-runic',targetId:'refine'},'player').state;
  assert.equal(s.runicArtifacts.plate.calibration.level,1);
 }
 if(key==='transmutation'){
  const m=s.transmutation.a;
  s.targets.form={location,progress:0,transmutation:{law:m.law,kind:'activate-metamorphosis',subject:'resilience',seconds:6,dc:1}};
  const paid=accepted(s,{actorId:'a',intent:'cultivate-transmutation',targetId:'form'},'player').state;
  assert.ok(paid.transmutation.a.gcu<m.gcu&&paid.transmutation.a.metabolic<m.metabolic);
  s=paid;
 }
 validate(s);
 return s;
}
const forms={
 martial:{martialStrike:{technique:'mc-external',application:'projection'}},
 arcane:{arcaneCast:{spell:'academy-circuit-20',application:'heat'}},
 soul:{soulCast:{form:'primordial'}},
 runic:{runicCast:{site:'plate',application:'warm'}},
 dimensional:{spatialCast:{anchor:'coast',application:'weave'}},
 transmutation:{genesisCombat:{}},
 mysticism:{sacredCast:{site,mode:'incarnation',damageKind:'magical'}},
 covenant:{covenantCombat:{pact,mode:'cooperative'}}
};
function budget(s,key,plate){
 if(key==='mysticism')return s.mysticism.a.incarnation.remaining;
 if(key==='runic')return s.runicArtifacts[plate].charge;
 if(key==='arcane')return s.actors.a.mana;
 return local(s,key)[reserveFields[key]];
}
function recruit(s,companion='warden',full=false){
 const location=s.actors.a.location,defender=companion==='warden';
 const name=defender?'Mirren':'Orra',fact='fact-'+companion,greet=defender?'greetWarden':'greetLancer';
 const volunteer={location,controller:'world',attribute:60,proficiency:5,knowledge:[fact,'fact-range-training-'+foe],living:ordinaryHuman(name),mana:100,
  combatCoordinates:{location,x:0,y:defender?1:-1},agency:{personality:{ambition:defender?45:95,diligence:85,caution:defender?90:35,compassion:95,sociability:60},
   relationships:{a:{trust:90,respect:70,affection:50,fear:0,resentment:0,loyalty:60,dependence:0,compatibility:70}},
   goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
 Object.assign(volunteer.living.health,{stamina:100,maxStamina:100});
 const inputs={actors:{[companion]:volunteer},entities:{[companion]:{kind:'person',name,summary:defender?'The surviving guard of the salt court.':'A whale hunter from the same coast.',links:[{kind:'actor',id:companion}]}},
  facts:{[fact]:{entityId:companion,kind:'fact',discovery:'narrative',text:defender?'Mirren trained beneath the sea for four centuries.':'Orra learnt to punch through a shell the size of a temple.'}},
  martialEnroll:{[companion]:{law:'foundation-martial',talent:{group:'body',disciplines:['martial'],profile:'B'}}},
  historicalAttainment:{[companion]:{fact,native:{martial:{realm:24,adaptedRealm:'glassreach-realm'}}}},
  lifecycles:{[companion]:{ageSeconds:520*31536000}},targets:{[greet]:{location,progress:0,social:{npc:companion,kind:'greet',seconds:2}}}};
 s=accepted(s,{intent:'gm-register',inputs},'gm').state;
 const joined=accepted(s,{actorId:'a',intent:'interact',targetId:greet,inputs:{purpose:'invite-party',utterance:'Will you cross the bay with me?'}},'player');
 assert.equal(joined.result.social.party?.kind,'accepted');
 return full?crew(joined.state):joined.state;
}

export {foe,spirit,pact,site,accepted,coast,common,local,builds,meeting,ready,forms,budget,recruit};

// In the full expedition Mirren catches the breaking water for others.
// Orra insists on pressing through the seam instead of bracing beside her.
function crew(start){
 let s=structuredClone(start);
 const shape=(id,name,composition)=>({id,name,composition});
 const ward=investment=>({martialCounter:{technique:'mc-primordial',against:'kinetic',investment}});
 const pierce=(tempo,investment)=>({martialStrike:{technique:'mc-primordial',application:'primordial',opponent:'$opponent',tempo,investment}});
 const lives={
  warden:{
   history:'Mirren once walked a drowned village home beneath an upturned hull. She wants the sea road opened to ordinary pilgrims and will take a second blow to keep it open.',
   name:'The Boat Turned Over',appearance:'The keel of a green copper ark surfaces along her back. Each rib unfolds over a different passenger.',
   principle:'Meet the crest with the keel, divide its force across the ribs and let the hull roll into the next wave.',
   responses:[shape('keel','Set the keel',ward(1)),shape('ribs','A hundred ribs',ward(2)),shape('roll','Roll her upright',pierce('committed',2))]},
  lancer:{
   history:'Orra broke her first harpoon against a reef and learnt to drive the broken shaft into the same crack. She would dearly love to hang a single shed scale over her mother’s tavern.',
   name:'The Harpoon That Broke',appearance:'An ivory shaft thrusts through her knuckles. Each blow shatters it and leaves a shorter, denser point.',
   principle:'Pin a moving target with the whole shaft, then drive the broken point in with the heel of the hand.',
   responses:[shape('pin','Pin the wake',pierce('quick',1)),shape('split','Break the shaft',pierce('committed',2)),shape('heel','The last handspan',pierce('heavy',4))]}
 };
 const facts={},priorPractice={},positions={};
 for(const [id,{history,...design}] of Object.entries(lives)){
  const fact='fact-sea-'+id;
  facts[fact]={entityId:id,kind:'fact',discovery:'narrative',text:history};
  positions[id]=s.actors[id].combatCoordinates;delete s.actors[id].combatCoordinates;
  priorPractice[id]={fact,personalArts:[{discipline:'martial',opponent:foe,design,maturity:'true',mastered:design.responses.map(x=>x.id)}]};
 }
 positions[foe]=s.actors[foe].combatCoordinates;delete s.actors[foe].combatCoordinates;
 s=accepted(s,{intent:'gm-register',inputs:{facts,priorPractice}},'gm').state;
 for(const [id,at] of Object.entries(positions))if(at)s.actors[id].combatCoordinates=at;
 validate(s);
 return s;
}
