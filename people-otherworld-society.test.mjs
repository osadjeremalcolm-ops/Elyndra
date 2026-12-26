import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {otherworldDecision,otherworldAccord} from './otherworld-society.mjs';
import {otherworldOrigins} from './otherworld-origins.mjs';
import {speakingBeast,handleableBeast} from './beast-speech.mjs';
import {contextualConversations,dialogueDecision} from './dialogue.mjs';
import {ordinaryPartyPerson,preparePartyDialogue} from './adventurer-contracts.mjs';
import {cultureLesson,cultureLessonBarrier} from './people-cultures.mjs';

// Private social decisions in isolation. Discovery, spending and settlement
// use the engine tests rather than installing these hypothetical contacts.
const fact='fact-culture-watch',species='species-oathgrave-revenant';
function vault(){
 const s=currentFixture('echoes'),a=s.actors.a;
 a.living=ordinaryHuman('Pilgrim');
 a.career={'beast-training':{skills:['handling']}};
 s.actors.b={location:a.location,living:{...ordinaryHuman('Keeper'),origin:'wildlife'},controller:'world',
  wildlife:{species,anatomy:['oath-sigil'],region:'vault',aggressive:true},knowledge:[fact],
  agency:{personality:{ambition:45,diligence:65,caution:80,compassion:25,sociability:10},memory:[],shareable:[fact],relationships:{}}};
 s.world={entities:{[a.location]:{kind:'site',name:'Vault',links:[]}},
  facts:{[fact]:{kind:'fact',discovery:'narrative',text:'Return the last bell in silence.',revision:0,entityId:a.location}}};
 s.actors.c={...structuredClone(a),controller:'other',living:ordinaryHuman('Walker')};
 s.otherworld={b:{discoveries:{a:true}}};
 const decision=()=>otherworldDecision(s,'b','a');
 function accept(){s.otherworld.b.accords={a:{revision:++s.revision,until:s.time+300}};}
 return {s,b:s.actors.b,accept,decision};
}

test('the Oathgrave keeper can accept a temporary truce, aid and departure as separate decisions',()=>{
 const {s,b,accept,decision}=vault();
 assert.equal(decision().bargain,true);
 assert.equal(decision().release,false);
 assert.equal(otherworldDecision(s,'b','c').reason,'undiscovered');
 accept();
 assert.ok(decision().restore&&decision().release);
 assert.ok(!otherworldAccord(s,'b','c'));
 assert.ok(otherworldAccord(s,'b','a',299));
 assert.ok(!otherworldAccord(s,'b','a',300));
 assert.equal(decision().bargain,false);
 b.agency.personality.ambition=100;
 assert.ok(decision().restore&&!decision().release);
 b.possession={};
 assert.equal(decision().reason,'controlled');
 delete b.possession;
 s.actors.a.location='home';
 assert.equal(decision().reason,'absent');
 s.actors.a.location=b.location;
 s.time=300;
 assert.ok(!decision().restore&&decision().bargain);
});

test('attacks from either side break the personal truce even after an accepted apology',()=>{
 for(const defender of ['a','b']){
  const {s,b,accept,decision}=vault();
  accept();
  s.actors[defender].agency??={memory:[]};
  const memory=s.actors[defender].agency.memory;
  memory.push({actorId:defender==='b'?'a':'b',revision:++s.revision,outcome:'attacked-miss'});
  assert.ok(!otherworldAccord(s,'b','a'));
  if(defender==='b')assert.equal(decision().reason,'distrust');
  memory.push({actorId:defender==='b'?'a':'b',revision:++s.revision,outcome:'accepted-apology'});
  assert.ok(!otherworldAccord(s,'b','a'));
  assert.equal(decision().restore,false);
  b.agency.relationships.a={fear:60,trust:80};
  assert.equal(decision().reason,'distrust');
 }
});

test('an actual faction can ease negotiations while a vow or dependent allegiance still matters',()=>{
 const {s,b,decision,accept}=vault();
 const p=b.agency.personality;
 p.sociability=0;p.compassion=10;
 assert.equal(decision().reason,'wary');
 s.organisations={guard:{name:'Last Gate',members:{a:{},b:{}}}};
 assert.equal(decision().bargain,true);
 assert.match(decision().loyalty,/Last Gate/);
 accept();
 s.covenantPacts={oath:{initiator:'a',spirit:'b',state:{status:'active'}}};
 assert.equal(decision().reason,'covenant');
 assert.ok(decision().restore&&!decision().release);
 s.covenantPacts.oath.state.status='ended';
 assert.ok(decision().release);
 b.agency.relationships.c={loyalty:85};
 assert.equal(decision().reason,'allegiance');
 delete b.agency.relationships.c;
 s.history.p={result:{success:true,revision:++s.revision,commitment:{kind:'promised',id:'p',promisor:'b',beneficiary:'c',due:400}}};
 assert.equal(decision().reason,'promise');
});

test('investigating a voice permits an anonymous conversation and a voluntary lesson, never handling',()=>{
 const {s,b,accept,decision}=vault();
 const q={actorId:'a',requestId:'offer',inputs:{purpose:'converse',utterance:'Can we talk?'}};
 const [contact]=contextualConversations(s,'a');
 assert.equal(contact.name,'Unidentified person');
 assert.equal(contact.npcId,'b');
 assert.ok(!contextualConversations(s,'c').length);
 assert.equal(dialogueDecision(s,q,'b',0).outcome,'reserved');
 accept();
 assert.equal(dialogueDecision(s,q,'b',0).outcome,'welcomed');
 assert.deepEqual(s.actors.a.knowledge,[]);
 assert.equal(handleableBeast(s,'b'),false);
 q.inputs.purpose='bond-beast';
 assert.equal(preparePartyDialogue(s,q,'b',90,10).reason,'beast-bond-capability');
 const proposal=()=>cultureLesson(s,{actorId:'a',teacher:'b',student:'a',fact});
 assert.throws(proposal,/unavailable/);
 b.agency.relationships.a={trust:80,resentment:0,fear:0};
 const x=proposal();
 const t=x.inputs.targets[x.attempt.targetId];
 assert.equal(cultureLessonBarrier(s,t),undefined);
 q.inputs.purpose='invite-party';
 const social=preparePartyDialogue(s,q,'b',80,10);
 assert.equal(social.outcome,'accepted');
 s.history.offer={result:{success:true,revision:++s.revision,social}};
 assert.equal(decision().reason,'party');
 s.otherworld.b.released=true;
 assert.equal(cultureLessonBarrier(s,t),'cultural-participant-unavailable');
 assert.deepEqual(contextualConversations(s,'a'),[]);
 assert.ok(!ordinaryPartyPerson(s,'b')&&!otherworldAccord(s,'b','a'));
});

test('an unvoiced elemental is neither a trained animal nor a speaking companion until restored',()=>{
 const {s,b,accept,decision}=vault();
 b.wildlife.species='species-cinderwake-elemental';
 assert.ok(!handleableBeast(s,'b')&&!ordinaryPartyPerson(s,'b')&&!speakingBeast(s,'b'));
 assert.deepEqual(contextualConversations(s,'a'),[]);
 accept();
 assert.ok(decision().restore&&!decision().release);
 s.otherworld.b.restored=true;
 assert.ok(speakingBeast(s,'b')&&ordinaryPartyPerson(s,'b'));
 assert.equal(contextualConversations(s,'a').length,1);
 assert.equal(handleableBeast(s,'b'),false);
});

test('personal roots may matter, while an outsider’s name grants no faction or forced friendship',()=>{
 const {s,b,decision}=vault();
 s.wildSpecies={[species+'-new']:{otherworld:otherworldOrigins.djinn}};
 b.wildlife.species=species+'-new';
 b.agency.personality.sociability=0;b.agency.personality.compassion=10;
 assert.equal(decision().reason,'wary');
 s.actors.a.wildlife={...b.wildlife};
 assert.ok(decision().bargain);
 assert.deepEqual(b.agency.relationships,{});
 assert.equal(s.organisations,undefined);
});
