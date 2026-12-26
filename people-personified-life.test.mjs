import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {contactTraining} from './close-combat.mjs';
import {ordinaryPartyPerson,partyEntry,partyActive,preparePartyDialogue,prepareHunterCounter,guild} from './adventurer-contracts.mjs';
import {dialogueDecision} from './dialogue.mjs';
import {prepareGoods} from './goods.mjs';
import {validateWorldScopes,untrackedPopulation,reconcileWildScope,removeWildDeath} from './world-scope.mjs';
import {applyApexTransmutation} from './transmutation-apex.mjs';

// Exercise the social, geographical and profession owners on either side
// of the same change. The full choice and proof history are covered by
// the Elderwood journey.
function atFord(){
 const s=currentFixture('ford'),a=s.actors.a;
 a.living=ordinaryHuman('Traveller');
 a.career={'beast-training':{skills:['handling']},adventuring:{qualifications:['field-license']}};
 const living=ordinaryHuman('River Walker');
 living.origin='wildlife';Object.assign(living.health,{stamina:60,maxStamina:60});
 s.actors.b={controller:'world',location:a.location,living,knowledge:[],
  wildlife:{species:'reed',region:'river',anatomy:['head','torso','legs'],aggressive:true},
  agency:{relationships:{a:{trust:90,resentment:0,fear:0}},memory:[],goals:[],shareable:[],
   personality:{ambition:75,diligence:70,compassion:60,sociability:65,caution:20}}};
 s.lifecycles={b:{ageSeconds:30*31536000,registeredAt:0}};
 return s;
}
function person(s){Object.assign(s.actors.b.living,{race:'beastfolk',beastOrigin:'reed'});}

test('a former beast companion can speak, train and keep travelling without remaining a mount or a tame target',()=>{
 const s=atFord(),q={actorId:'a',requestId:'offer'},speak=()=>dialogueDecision(s,{actorId:'a',inputs:{purpose:'thank'}},'b',70);
 const ask=purpose=>preparePartyDialogue(s,{...q,inputs:{purpose}},'b',70,15);
 assert.equal(speak().dialogue.reply,undefined);
 assert.equal(ordinaryPartyPerson(s,'b'),false);
 const trial={actorId:'b',targetId:'drill'};
 assert.equal(contactTraining(s,trial,'unarmed'),null);
 const social=ask('bond-beast');
 assert.equal(social.party.beastBond,true);
 s.history.offer={result:{success:true,revision:++s.revision,social}};
 assert.equal(partyActive(s,'offer').beastBond,true);
 person(s);
 assert.equal(ordinaryPartyPerson(s,'b'),true);
 assert.equal(contactTraining(s,trial,'unarmed').actorId,'b');
 assert.ok(speak().dialogue.reply);
 assert.equal(partyActive(s,'offer').companion,'b');
 assert.equal(partyActive(s,'offer').beastBond,undefined);
 assert.equal(partyEntry(s,'offer').beastBond,true);
 assert.equal(ask('bond-beast').reason,'beast-bond-capability');
 assert.equal(ask('request-mount').reason,'mount-capability');
});

test('a licensed hunter cannot apply a species counter or take a trophy from a personified actor',()=>{
 const s=atFord(),q={actorId:'a',intent:'gather'},site=s.actors.a.location;
 s.organisations={[guild]:{members:{a:{}}}};
 s.goods={stocks:{a:{'hardened-bolt':1}},items:{feather:{kind:'material'}}};
 const counter=()=>prepareHunterCounter(s,q,{combat:{hunterKit:'hardened-bolt',opponent:'b'}});
 assert.equal(counter().item,'hardened-bolt');
 person(s);
 assert.equal(counter().reason,'hunter-kit-unavailable');
 s.targets.blow={context:{actorId:'a'},combat:{opponent:'b',fatal:true}};
 s.lifecycles.b.death={targetId:'blow'};
 s.actors.b.living.health.hp=0;
 const trophy={location:site,goods:{kind:'gather',cost:0,seconds:10,dc:0,uses:1,item:'feather',quantity:1,carcass:{actor:'b',species:'reed'}}};
 assert.equal(prepareGoods(s,s.actors.a,trophy,q).reason,'carcass-access');
});

test('a traveller remains counted once at home, apart from species-wide reconstruction, until actual death',()=>{
 const s=atFord();
 s.world={entities:{},facts:{}};s.worldScopes={};s.wildSpecies={};
 for(const [id,kind] of Object.entries({realm:'realm',world:'world',river:'region',reed:'species',shoal:'species'})){
  const fact='fact-'+id;
  s.world.entities[id]={kind};s.world.facts[fact]={kind:'fact',entityId:id};
  if(kind==='species')s.wildSpecies[id]={family:'river',fact};
  else s.worldScopes[id]={kind,fact,resistance:0,...(kind==='world'?{parent:'realm'}:kind==='region'?{parent:'world',locations:['yard']}: {})};
 }
 s.biospheres={river:{capacity:12,populations:{reed:6}}};
 validateWorldScopes(s);
 s.actors.b.location='quay';
 assert.throws(()=>validateWorldScopes(s),/individual wildlife/);
 person(s);
 validateWorldScopes(s);
 assert.equal(untrackedPopulation(s,'river','reed'),5);
 const e={kind:'reconstruct-species',scope:'river',from:'reed',to:'shoal',affected:6};
 applyApexTransmutation(s,'a',{},{scopeEffect:e});reconcileWildScope(s,e,'shape');
 assert.equal(e.affected,5);
 assert.equal(s.actors.b.wildlife.species,'reed');
 assert.deepEqual(s.biospheres.river.populations,{reed:1,shoal:5});
 assert.equal(untrackedPopulation(s,'river','reed'),0);
 validateWorldScopes(s);
 s.lifecycles.b.death={targetId:'blow'};s.actors.b.living.health.hp=0;
 removeWildDeath(s,'b');validateWorldScopes(s);
 assert.deepEqual(s.biospheres.river.populations,{shoal:5});
});
