import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,worldView,resolve,nextNpcTurn,resolveScheduledNpcTurn} from './engine.mjs';
import {turnBrief} from './turn-brief.mjs';
import {runGmBatch} from './gm-turn.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {mentorshipGoals,prepareMentorshipDialogue} from './professions.mjs';
import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
import {goalScore} from './npc-agency.mjs';
import {learningReluctance} from './npc-learning.mjs';

function npc(name,preferences={}){
 return {controller:'world',location:'yard',attribute:14,proficiency:2,mana:100,knowledge:[],living:ordinaryHuman(name),
  agency:{personality:{ambition:80,diligence:80,caution:20,compassion:50,sociability:40,...preferences},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
}
const goal=(id,intent='attempt')=>({id,intent,targetId:id,priority:70,done:false,repeat:false,motive:'growth'});
const bond=(trust,respect)=>({trust,respect,affection:5,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0});
function opening(){
 const s=currentFixture('passage');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Nell');
 s.world.entities.yard={name:'Training yard',summary:'At the old gate',kind:'site',links:[],revision:0};
 s.actors.b=npc('Ada');
 s.world.entities.pupil={name:'Ada',summary:'A pupil',kind:'person',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.facts['fact-met']={kind:'fact',discovery:'narrative',text:'They know Ada.',entityId:'pupil',revision:0};
 s.actors.a.knowledge.push('fact-met');
 return s;
}
function exercise(s,id,skill,dc=5){
 s.targets[id]={location:'yard',progress:0,context:{description:'Practice in the courtyard',actorId:'b',seconds:30,cost:0,
  uses:1,check:{skill,effort:'none'},dc,requiresKnowledge:[],successFacts:[]}};
 s.actors.b.agency.goals.push(goal(id));
}
test('independent people pursue different available work with the same priorities, and keep genuine obligations',()=>{
 const s=opening();
 exercise(s,'bells','concentration');
 exercise(s,'tracks','observation');
 validate(s);
 const cautious=structuredClone(s);
 cautious.actors.b.agency.personality.caution=92;
 for(const [state,choice] of [[s,'tracks'],[cautious,'bells']]){
  const raw=JSON.stringify(state);
  const planned=nextNpcTurn(state,'world');
  const out=resolveScheduledNpcTurn(state,'world');
  assert.equal(out.result.npcAction.targetId,choice);
  assert.deepEqual(out,resolve(state,planned,'world'));
  assert.equal(state.time+30,out.state.time);
  assert.equal(JSON.stringify(state),raw);
  validate(out.state);
 }
 // A real duty keeps its own priority and never receives study adjustments.
 const duty={...goal('bells'),motive:'duty',priority:100};
 const score=goalScore(s,'b',duty);
 assert.equal(score,goalScore(cautious,'b',duty));
 assert.equal(learningReluctance(s,'b',duty,s.targets.bells),0);
 // The appealing exercise has already been used. Only a feasible plan can win.
 const after=resolveScheduledNpcTurn(s,'world').state;after.time++;
 assert.equal(resolveScheduledNpcTurn(after,'world').result.npcAction.targetId,'bells');
});
test('a personal setback can motivate a return across reloads without briefing the onlooker',()=>{
 const s=opening();
 exercise(s,'outside','observation',18);
 const fail=resolveScheduledNpcTurn(s,'world');
 assert.equal(fail.result.success,false);
 const n=JSON.parse(JSON.stringify(fail.state));
 exercise(n,'bells','concentration');
 exercise(n,'sunset','observation');
 n.actors.b.agency.goals.shift();
 n.actors.b.agency.personality.caution=49;
 n.time++;
 validate(n);
 const brief=turnBrief(n,'a',{actorIds:['b'],topics:['Training my footwork']});
 assert.equal(turnBrief(n,'a',{actorIds:['b'],topics:['Where are the boats?']}).privateGM.portrayal.cast[0].learning,undefined);
 const cue=brief.privateGM.portrayal.cast[0].learning;
 assert.deepEqual(cue.last,{outcome:'failure',subject:'observation',revision:fail.result.revision});
 assert.match(cue.approach,/miss/);
 assert.equal(resolveScheduledNpcTurn(n,'world').result.npcAction.targetId,'sunset');
 const other=structuredClone(n);other.actors.b.agency.memory=[];
 assert.equal(resolveScheduledNpcTurn(other,'world').result.npcAction.targetId,'bells');
 assert.doesNotMatch(JSON.stringify([worldView(n,'player','a'),brief.grounding]),/miss may make|learningPortrayal/);
});
test('an idea can change the owner’s next choice, without a grant or a lesson for bystanders',()=>{
 const s=opening();
 exercise(s,'bells','concentration');
 exercise(s,'tracks','observation');
 const inspired=actor=>runGmBatch(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',
  expectedRevision:s.revision,commands:[],accounts:[{
   requestId:'hear',factId:'fact-bells',entityId:'yard',text:'Each chime seems to lead the next.',
   learning:{actor,kind:'inspiration',subject:'following a chime',skill:'concentration'},
   witnesses:{[actor]:'hear-'+actor}}]});
 const mine=inspired('b');
 assert.equal(mine.result.stop,'complete');
 const n=JSON.parse(JSON.stringify(mine.state));
 validate(n);
 assert.equal(n.time,s.time);
 assert.deepEqual(n.actors.b.living,s.actors.b.living);
 const brief=state=>turnBrief(state,'a',{actorIds:['b'],learning:true}).privateGM.portrayal.cast[0].learning;
 assert.equal(brief(n).idea.subject,'following a chime');
 assert.doesNotMatch(JSON.stringify(worldView(n,'player','a')),/following a chime/);
 const tried=resolveScheduledNpcTurn(n,'world');
 assert.equal(tried.result.npcAction.targetId,'bells');
 assert.equal(brief(tried.state).idea,undefined);
 const other=inspired('a');
 assert.equal(other.result.stop,'complete');
 assert.equal(brief(other.state).idea,undefined);
 assert.equal(resolveScheduledNpcTurn(other.state,'world').result.npcAction.targetId,'tracks');
});
test('a pupil prefers the teacher they trust, subject to access, refusal and the actual lesson',()=>{
 const s=opening(),n=s.actors.b.agency;
 n.personality.diligence=43;
 const law='foundation-dimensional';
 const def=spatialLifeFoundation({progressionDifficulty:'high'}).dimensionalLaws[law];
 s.dimensionalLaws={[law]:def};
 s.dimensional={b:{law,proofs:['awaken'],study:{}}};
 s.targets.lesson={location:'yard',progress:0,dimensional:{law,kind:'study',subject:'orientation',effort:1,seconds:30,dc:1}};
 n.goals=[goal('lesson','cultivate-dimensional')];
 for(const id of ['elder','friend']){
  s.actors[id]=npc(id);
  s.targets[id]={location:'yard',progress:0,social:{kind:'greet',npc:id,seconds:8}};
  s.dimensional[id]={law,proofs:['awaken','orient'],study:{orientation:def.studyRequirements.orientation}};
 }
 n.relationships.elder=bond(25,25);
 n.relationships.friend=bond(70,60);
 const pick=()=>mentorshipGoals(s,'b')[0]?.targetId;
 assert.equal(pick(),'friend');
 assert.deepEqual(s.dimensional.b.study,{});
 // The pupil's affection does not give the teacher the same relationship
 // or decide their answer. A change in delivery leaves the terms intact.
 const ask=npcDecision=>prepareMentorshipDialogue(s,{actorId:'b',requestId:'offer',
  inputs:{...mentorshipGoals(s,'b')[0].inputs,npcDecision}},'friend',10,8);
 const distant=ask(true);
 assert.equal(distant.outcome,'accepted');
 s.actors.friend.agency.relationships.b=bond(50,55);
 const warm=ask(true);
 assert.notEqual(warm.dialogue.reply,distant.dialogue.reply);
 assert.deepEqual(warm.mentorship,distant.mentorship);
 assert.equal(ask(false).outcome,'declined');
 assert.equal(ask(false).mentorship,undefined);
 s.actors.friend.location='gate';
 assert.equal(pick(),'elder');
 s.actors.friend.location='yard';s.dimensional.friend.study.orientation=0;
 assert.equal(pick(),'elder');
 s.dimensional.friend.study.orientation=def.studyRequirements.orientation;
 s.history.declined={result:{revision:1,social:{dialogue:{speaker:'b',purpose:'request-mentorship',lessonTarget:'lesson',npc:'friend'}}}};
 assert.equal(pick(),'elder');
 n.relationships.elder=bond(-75,20);
 assert.equal(pick(),undefined);
});
test('activity choices use the same bounded preference for all native preparations, with urgent work intact',()=>{
 const s=opening();
 for(const k of Object.keys(s.actors.b.agency.personality))s.actors.b.agency.personality[k]=50;
 const kinds={martial:'condition',soul:'study-resonance',arcane:'practice-spell',runic:'study-glyph',
  dimensional:'study',transmutation:'study',covenant:'study',mysticism:'study-liturgy',godhood:'refine-firmament'};
 for(const [sys,kind] of Object.entries(kinds)){
  const t={location:'yard',progress:0,[sys]:{kind}};
  const g={...goal('learn','cultivate-'+sys),source:'native-development'};
  const n=learningReluctance(s,'b',g,t);
  assert.equal(n,3,sys);
  assert.equal(learningReluctance(s,'b',{...g,source:'social-obligation'},t),0);
  assert.equal(learningReluctance(s,'b',{...g,motive:'survival'},t),0);
  assert.equal(learningReluctance(s,'b',g,{...t,[sys]:{kind:'recover'}}),0);
 }
});
