import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {currentFixture,beastDevelopment,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {dialogueDecision} from './dialogue.mjs';
import {applyInteraction,prepareInteraction} from './npc-agency.mjs';
import {partyEntry,partyActive,preparePartyDialogue,ordinaryPartyPerson} from './adventurer-contracts.mjs';
import {cultureEncounter,cultureContext,cultureLesson,cultureLessonBarrier,speechOptions,settleSpeech} from './people-cultures.mjs';

const fact='fact-culture-ford',other='fact-culture-day',privateFact='fact-culture-lineage';
function ford(){
 const s=currentFixture('ford'),a=s.actors.a;
 a.living=ordinaryHuman('Traveller');
 a.career={'beast-training':{skills:['handling']}};
 s.actors.b={controller:'world',location:a.location,living:{...ordinaryHuman('Rill'),origin:'wildlife'},
  knowledge:[fact,privateFact,'fact-culture-spell','fact-culture-rumour'],
  wildlife:{species:'reed',region:'river',anatomy:['head','torso','legs'],aggressive:false},
  agency:{relationships:{a:{trust:90,resentment:0,fear:0}},memory:[],goals:[],shareable:[],
   personality:{ambition:75,diligence:70,compassion:60,sociability:65,caution:20}}};
 const account={kind:'fact',discovery:'narrative',text:'Set the first reed boat adrift before dawn.',revision:0,entityId:a.location};
 s.world={entities:{[a.location]:{kind:'site',name:'Ford',links:[]},elder:{kind:'person',links:[]}},facts:{
  [fact]:account,[other]:{...account,text:'The second boat marks midsummer.'},
  [privateFact]:{...account,entityId:'elder'},'fact-culture-spell':{...account,method:'spell'},
  'fact-culture-rumour':{...account,kind:'rumour'}}};
 return s;
}
const awaken=s=>s.beastAscents={b:{band:1}};
const question={actorId:'a',intent:'interact',targetId:'ford-chat',inputs:{purpose:'ask',topic:fact,utterance:'When do the reed boats go out?'}};
const chat=s=>prepareInteraction(s,s.actors.a,{social:{kind:'greet',seconds:10,npc:'b'}},question);

test('a newly speaking individual offers one account, without granting anyone knowledge or power',()=>{
 const s=ford(),b=s.actors.b;
 assert.deepEqual(speechOptions(s,'b'),[]);
 assert.equal(chat(s).dialogue.reply,undefined);
 awaken(s);
 assert.equal(chat(s).outcome,'declined');
 assert.ok(chat(s).dialogue.reply);
 const [offer]=speechOptions(s,'b');
 assert.deepEqual(speechOptions(s,'b').map(x=>x.subject),[fact]);
 assert.equal(offer.kind,'share-custom');
 for(const subject of [other,privateFact,'fact-culture-spell','fact-culture-rumour'])
  assert.throws(()=>settleSpeech(s,'b',{...offer,subject}),/unavailable/);
 assert.deepEqual(settleSpeech(s,'b',offer),{subject:fact});
 assert.throws(()=>settleSpeech(s,'b',offer),/unavailable/);
 assert.deepEqual(b.agency.shareable,[fact]);
 assert.ok(!s.actors.a.knowledge.includes(fact));
 assert.deepEqual(cultureContext(s,'b').teachable,[fact]);
 const lesson=cultureLesson(s,{actorId:'a',teacher:'b',student:'a',fact});
 const t=lesson.inputs.targets[lesson.attempt.targetId];
 assert.equal(cultureLessonBarrier(s,t),undefined);
 const answer=chat(s);
 assert.equal(answer.outcome,'shared');
 assert.match(answer.dialogue.reply,/reed boat/);
 ++s.revision;s.time+=answer.action.seconds;
 applyInteraction(s,question,answer);
 assert.ok(s.actors.a.knowledge.includes(fact));
 const [retract]=speechOptions(s,'b');
 assert.equal(retract.kind,'withhold-custom');
 settleSpeech(s,'b',retract);
 assert.ok(s.actors.a.knowledge.includes(fact));
 assert.equal(cultureLessonBarrier(s,t),'cultural-lesson-unavailable');
 assert.equal(chat(s).outcome,'declined');
 assert.equal(dialogueDecision(s,{...question,inputs:{...question.inputs,npcDecision:true}},'b',70).outcome,'declined');
 assert.equal(b.living.origin,'wildlife');
});

test('a registered question cannot substitute for the ability to speak',()=>{
 const s=ford();
 s.actors.b.agency.shareable.push(fact);
 const direct=()=>prepareInteraction(s,s.actors.a,{social:{kind:'request-knowledge',npc:'b',topic:fact,seconds:10}},{...question,inputs:undefined});
 assert.equal(direct().outcome,'declined');
 assert.deepEqual(cultureContext(s,'b').teachable,[]);
 s.creatureTerritories={b:{warning:other,permission:'conduct'}};
 assert.equal(direct().outcome,'shared');
 assert.deepEqual(cultureContext(s,'b').teachable,[fact]);
});

test('an awakened NPC can refuse a hostile visitor, including through a registered question or lesson',()=>{
 const s=ford(),n=s.actors.b.agency;
 awaken(s);
 settleSpeech(s,'b',speechOptions(s,'b')[0]);
 const direct=()=>prepareInteraction(s,s.actors.a,{social:{kind:'request-knowledge',npc:'b',topic:fact,seconds:10}},{...question,inputs:undefined});
 assert.equal(direct().outcome,'shared');
 n.memory.push({actorId:'a',outcome:'attacked-hit'});
 assert.equal(direct().outcome,'declined');
 assert.equal(chat(s).outcome,'declined');
 assert.throws(()=>cultureLesson(s,{actorId:'a',teacher:'b',student:'a',fact}),/unavailable/);
 n.memory.push({actorId:'a',outcome:'accepted-apology'});
 assert.equal(chat(s).outcome,'shared');
 n.relationships.a.fear=70;
 assert.equal(chat(s).outcome,'declined');
 assert.deepEqual(n.shareable,[fact]);
 s.actors.b.living.health.hp=0;
 assert.deepEqual(speechOptions(s,'b'),[]);
});

test('companionship survives awakening while riding and handling rights lapse',()=>{
 const s=ford(),q={actorId:'a',requestId:'offer'};
 const ask=purpose=>preparePartyDialogue(s,{...q,inputs:{purpose}},'b',70,15);
 const social=ask('bond-beast');
 assert.equal(social.party.beastBond,true);
 s.history.offer={result:{success:true,revision:++s.revision,social}};
 assert.equal(partyActive(s,'offer').beastBond,true);
 awaken(s);
 assert.equal(ordinaryPartyPerson(s,'b'),true);
 assert.equal(partyActive(s,'offer').companion,'b');
 assert.equal(partyActive(s,'offer').beastBond,undefined);
 assert.equal(partyEntry(s,'offer').beastBond,true);
 assert.equal(ask('bond-beast').reason,'beast-bond-capability');
 assert.equal(ask('request-mount').reason,'mount-capability');
});

test('a guardian retains existing speech while awakening permits independent peer invitations',()=>{
 const s=ford();
 s.creatureTerritories={b:{warning:other,permission:fact}};
 assert.ok(chat(s).dialogue.reply);
 assert.deepEqual(speechOptions(s,'b'),[]);
 assert.equal(ordinaryPartyPerson(s,'b'),false);
 awaken(s);
 assert.deepEqual(speechOptions(s,'b'),[]);
 const invite=()=>preparePartyDialogue(s,{actorId:'a',requestId:'offer',inputs:{purpose:'invite-party'}},'b',70,15);
 assert.equal(invite().outcome,'accepted');
 assert.equal(invite().party.beastBond,undefined);
 s.actors.b.agency.relationships.a.fear=70;
 assert.equal(invite().outcome,'declined');
});

test('an awakened player chooses their own lesson without needing NPC permissions',()=>{
 const s=ford(),b=s.actors.b;
 s.beastAscents={a:{band:1},b:{band:1}};
 s.actors.a.wildlife=structuredClone(b.wildlife);
 s.actors.a.living.origin='wildlife';
 s.actors.a.knowledge.push(fact);
 b.knowledge=[];
 assert.deepEqual(speechOptions(s,'a'),[]);
 const lesson=cultureLesson(s,{actorId:'a',teacher:'a',student:'b',fact});
 assert.equal(cultureLessonBarrier(s,lesson.inputs.targets[lesson.attempt.targetId]),undefined);
});

test('Ithral awakens, attends the Elven orchard dance and chooses whether to retell it',()=>{
 const id='treant-ithral';
 let s=createStartingWorld({campaignId:'branch-song',playerName:'Lantern',region:'elaris'});
 const actor=()=>s.actors[id],option=(kind,route)=>beastDevelopment(s,id).options.find(x=>x.kind===kind&&x.route===route);
 const request=action=>({requestId:'willow-'+s.revision,campaignId:s.campaignId,
  expectedRevision:s.revision,rulesVersion:s.rulesVersion,...action});
 function commit(q,principal='gm'){
  const answer=resolveCurrent(s,q,principal);
  assert.equal(answer.result.status,'committed',JSON.stringify(answer.result));
  s=answer.state;
  return answer.result;
 }
 const act=(intent,targetId,actorId='a',principal='player')=>commit(request({intent,targetId,actorId}),principal);
 const choose=({intent,targetId,actorId})=>request({intent,targetId,actorId});
 for(let i=0;i<3;i++){
  const delay=actor().agency.routine.nextAt-s.time;
  if(delay>0)act('wait','wait-'+delay);
  const turn=act('npc-turn',id,id,'world');
  if(i===2)assert.equal(turn.evolution.form,'heartwood-warden');
 }
 for(const route of ['voice','instinct']){
  for(let i=0;i<8;i++)if(commit(choose(option('prove',route))).success)break;
 }
 assert.ok(commit(choose(option('rise'))).success);
 assert.equal(beastDevelopment(s,id).band,1);
 assert.equal(option('share-custom'),undefined);
 const {intent,inputs,attempt,fact:subject}=cultureEncounter(s,{actorId:id,tradition:'graft'});
 commit(request({intent,inputs}));
 assert.deepEqual(commit(request(attempt)).discovery.learned,[subject]);
 const share=option('share-custom');
 assert.equal(share.subject,subject);
 const q=choose(share),before=actor().living.health.stamina,time=s.time,rng=s.rng;
 assert.equal(resolveCurrent(s,q,'player').result.status,'rejected');
 const receipt=commit(q);
 assert.equal(receipt.beastRise.subject,subject);
 assert.equal(receipt.roll,null);
 assert.equal(before-actor().living.health.stamina,1);
 assert.equal(s.time-time,60);
 assert.equal(s.rng,rng);
 assert.equal(resolveCurrent(s,q,'gm').state,s);
 assert.ok(!s.actors.a.knowledge.includes(subject));
 act('attempt','notice-elderwood');
 act('move','road-elderwood');
 const ask=()=>commit(request({actorId:'a',targetId:'greet-treant-ithral',intent:'interact',
  inputs:{purpose:'ask',topic:subject,utterance:'Why do the dancers leave room on the bench?'}}),'player');
 const answer=ask();
 assert.equal(answer.social.topic,subject);
 assert.match(answer.social.dialogue.reply,/The Bench That Blossoms/);
 assert.ok(s.actors.a.knowledge.includes(subject));
 const withdrew=commit(choose(option('withhold-custom')));
 assert.equal(withdrew.elapsed,6);
 assert.equal(ask().social.outcome,'declined');
 assert.ok(s.actors.a.knowledge.includes(subject));
 assert.ok(actor().agency.shareable.includes(s.creatureTerritories[id].permission));
 validate(s);
 const forged=structuredClone(s);
 forged.actors[id].agency.shareable.push(subject);
 assert.throws(()=>validate(forged),/cultural disclosure/);
});
