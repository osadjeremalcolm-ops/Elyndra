import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,resolveScheduledNpcTurn,validate} from './engine.mjs';
import {gm,know,liveArcaneSetup,step} from './arcane-test-fixture.mjs';
import {focusOptions,resourceProfile} from './resource-mastery.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {independentFocus} from './technique-requirements.mjs';

function agency(){
 return {personality:{ambition:85,diligence:80,caution:30,compassion:20,sociability:20},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:180,nextAt:0}};
}
function student(){
 const start=know(step(liveArcaneSetup(),'ignite'));
 const s=gm(start,{techniqueRequirements:{'practice-1':{learn:{mandatory:{resources:{purification:'Master'}}}}}}).state;
 s.targets.fill.arcane.seconds=60;
 const a=s.actors.a;
 a.controller='world';a.agency=agency();a.mana=10;
 a.agency.goals.push({id:'study',targetId:'fill',intent:'cultivate-arcane',motive:'growth',priority:99,repeat:true,done:false},
  {id:'weave',targetId:'weave-1',intent:'cultivate-arcane',motive:'growth',priority:89,repeat:false,done:false});
 validate(s);
 return s;
}
const turn=s=>({requestId:'study',campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 actorId:'a',intent:'npc-turn',targetId:'a'});
const skills=s=>resourceProfile(s,'a','arcane').skills;

test('an independent pupil works on a real barrier during the chosen exercise and pays once',()=>{
 const s=student(),request=turn(s),before=structuredClone(s);
 const {result:r,state:n}=resolve(s,request,'world');
 assert.deepEqual(s,before);
 assert.deepEqual(r.resourceFocus,{system:'arcane',skill:'purification'});
 assert.equal(r.npcAction.targetId,'fill');
 assert.equal(r.resourcePromotion,undefined);
 assert.equal(skills(n).purification.practice,2);
 assert.equal(skills(n).circulation.practice,0);
 assert.equal(n.actors.a.agency.goals[1].done,false);
 const control=student();control.actors.a.agency.goals.pop();
 const ordinary=resolve(control,request,'world');
 assert.equal(ordinary.result.resourceFocus,undefined);
 assert.equal(skills(ordinary.state).circulation.practice,1);
 for(const key of ['roll','elapsed','manaDelta','staminaDelta','success'])assert.equal(r[key],ordinary.result[key]);
 const loaded=JSON.parse(JSON.stringify(n));
 validate(loaded);
 const retry=resolve(loaded,request,'world');
 assert.equal(retry.state,loaded);
 assert.deepEqual(retry.result,r);
 for(const tamper of [h=>h.result.resourceFocus.skill='compression',h=>delete h.encounterAction.resourceFocus,
  h=>delete h.result.resourceFocus,h=>h.result.npcAction.targetId='small',h=>h.fingerprint='0'.repeat(64)]){
  const edited=structuredClone(n);tamper(edited.history.study);
  assert.throws(()=>validate(edited),/invalid resource focus/);
 }
});

test('a grouped independent lesson retains its focus and observes the real reserve ceiling',()=>{
 const s=student();
 const out=resolveScheduledNpcTurn(s,'world',{calendarPassage:4000,completeBy:s.time+5000});
 assert.equal(out.result.sustained.sessions,3);
 assert.deepEqual(out.result.resourceFocus,{system:'arcane',skill:'purification'});
 assert.equal(out.result.elapsed,180);
 assert.equal(out.state.actors.a.mana,out.result.arcaneCultivation.capacity);
 assert.equal(skills(out.state).purification.practice,6);
 validate(JSON.parse(JSON.stringify(out.state)));
});

test('all eight paths respect known personal movement gaps without overriding recovery or unoffered lessons',()=>{
 const cases={
  martial:['circulate',{awake:true}],arcane:['circulate',{circle:0,stability:100}],
  soul:['meditate',{proofs:['awaken'],integrity:100,coherence:100}],runic:['study-glyph',{order:0}],
  dimensional:['recover',{proofs:['awaken'],strain:0,integrity:30}],
  transmutation:['generate-charge',{proofs:['perception'],strain:0}],
  covenant:['resonate',{proofs:['perception'],strain:0}],mysticism:['prepare-rite',{proofs:['Communion']}]
 };
 for(const [system,[kind,initial]] of Object.entries(cases)){
  const law='test',a={controller:'world',agency:agency(),knowledge:[]};
  a.agency.personality.diligence=45;
  const s={actors:{a},targets:{},history:{},world:{facts:{}},[system==='soul'?'souls':system]:{a:{law,...initial}},
   [system+'Laws']:{[law]:{mastery:3,stability:100,strain:30,maxStrain:24,integrity:30}}};
  const q={actorId:'a',intent:'cultivate-'+system},plan={action:{seconds:60},t:{[system]:{kind,law}}};
  const choose=(extra={})=>independentFocus(s,q,{motive:'growth',...extra},plan);
  const skill=focusOptions(plan.t).at(-1);
  const move={system,foundations:{mandatory:{resources:{[skill]:'Master'}}}};
  s.world.facts.school={method:{kind:'fighting',moves:[move]}};
  assert.equal(choose(),undefined);
  a.knowledge.push('school');
  assert.equal(choose(),skill,system);
  assert.equal(choose({motive:'survival'}),undefined);
  assert.equal(choose({readiness:true}),undefined);
  a.knowledge.length=0;
  assert.equal(choose(),undefined);
 }
});

test('a newly registered specialist can select their recorded practice without a second award on reload',()=>{
 const tutor={controller:'world',location:'yard',mana:10,attribute:50,proficiency:3,knowledge:['fact-teacher','fact-manual'],
  living:ordinaryHuman('Tutor'),agency:agency()};
 tutor.agency.goals.push({id:'draw',targetId:'fill',motive:'growth',intent:'cultivate-arcane',repeat:true,done:false,priority:100});
 const opening=liveArcaneSetup();
 opening.targets.fill.arcane.seconds=60;
 const out=gm(opening,{actors:{tutor},lifecycles:{tutor:{ageSeconds:40*31536000}},
  entities:{tutor:{kind:'person',name:'Tutor',summary:'A scholar of woven fire.',links:[{kind:'actor',id:'tutor'}]}},
  facts:{'fact-teacher':{entityId:'tutor',kind:'fact',discovery:'narrative',text:'She spent many hours learning to purify mana.'}},
  arcaneEnroll:{tutor:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},
  historicalAttainment:{tutor:{fact:'fact-teacher',native:{arcane:{circle:1,learnedSpells:['spell-1']}},resourcePractice:{arcane:{purification:150}}}}});
 assert.equal(out.result.status,'committed');
 const s=out.state,read=x=>resourceProfile(x,'tutor','arcane').skills.purification;
 assert.equal(read(s).historical,18000);
 const request={...turn(s),actorId:'tutor',targetId:'tutor'};
 const n=resolve(s,request,'world');
 assert.deepEqual(n.result.resourceFocus,{system:'arcane',skill:'purification'});
 const loaded=JSON.parse(JSON.stringify(n.state));validate(loaded);
 assert.equal(read(loaded).practice,18002);
 assert.equal(read(loaded).historical,18000);
 assert.equal(resolve(loaded,request,'world').state,loaded);
});
