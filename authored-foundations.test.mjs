import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectCombatComposition,inspectFightingDevelopment,inspectOriginalManuscript,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {fightingStyleView,fightingSources,prepareStyle,guardedStyle} from './fighting-styles.mjs';
import {draftMethod} from './authored-methods.mjs';
import {resourceSkills} from './resource-mastery.mjs';

const fact='fact-river';
function yard(){
 const s=currentFixture('river-school');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Boatwright');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 const agency={personality:{ambition:70,diligence:75,caution:60,sociability:60,compassion:50},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',agency};
 s.world.entities.pier={kind:'manual',name:'Shallow Water',summary:'River school',links:[],revision:0};
 const step={id:'step',name:'Steady landing',skill:'footwork',form:'evasion',role:'pupil',seconds:120,
  intensity:1,win:[],loss:[],foundations:{mandatory:{skills:{balance:1}}}};
 const palm={...step,id:'palm',name:'Open palm',skill:'unarmed',form:'attack',requiresMoves:['step'],
  foundations:{recommended:{skills:{wrestling:2}}}};
 s.world.facts[fact]={kind:'fact',entityId:'pier',discovery:'narrative',text:'Spring ashore',revision:0,
  method:{kind:'fighting',author:'a',name:'Shallow Water',starts:['step','palm'],limit:1,moves:[step,palm]}};
 s.actors.a.knowledge.push(fact);
 validate(s);
 return s;
}
const practice=s=>inspectFightingDevelopment(s,'a','player').options;
const read=s=>inspectOriginalManuscript(s,'a','player',{method:fact});
const moves=s=>s.world.facts[fact].method.moves;
const makeAttempt=(s,targetId,actorId='a',intent='attempt')=>resolveCurrent(s,{actorId,targetId,intent,
 requestId:'lesson-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion},
 actorId==='a'?'player':'world');
function demonstrate(s,move){
 const choice=practice(s).find(x=>x.method?.move===move);
 assert.ok(choice);
 const out=makeAttempt(s,choice.targetId);
 assert.equal(out.result.status,'committed');
 assert.equal(out.result.success,true);
 validate(JSON.parse(JSON.stringify(out.state)));
 return out;
}
function direct(s,move,skill){
 s.targets.lesson={location:'yard',progress:0,context:{actorId:'a',description:'Direct lesson',uses:1,
  seconds:120,dc:12,cost:0,check:{skill,effort:'moderate'},method:{fact,move},requiresKnowledge:[fact],successFacts:[]}};
}

test('a blocked movement stays readable and ordinary paid balance drills can unlock it',()=>{
 let s=yard();
 direct(s,'step','footwork');
 const before=structuredClone(s);
 const page=read(s);
 assert.equal(page.ready,false);
 assert.deepEqual(page.choices.map(x=>x.foundation.missing[0].key),['balance','step']);
 assert.ok(!practice(s).some(x=>x.method));
 const denied=makeAttempt(s,'lesson');
 assert.equal(denied.result.reason,'technique-foundation');
 assert.equal(denied.state,s);
 assert.deepEqual(s,before);
 for(let i=0;i<12&&!read(s).ready;i++){
  const choice=practice(s).find(x=>x.skill==='balance');
  const out=makeAttempt(s,choice.targetId);
  assert.equal(out.result.status,'committed');
  assert.equal(out.result.check.skill,'balance');
  assert.equal(out.state.time-s.time,choice.seconds);
  s=out.state;
 }
 assert.equal(read(s).ready,true);
 assert.deepEqual(practice(s).filter(x=>x.method).map(x=>x.method.move),['step']);
 assert.equal(fightingStyleView(s,'a').fightingStyles[0].moves[0].proven,false);
});

test('one pupil cannot borrow a proof, a recommendation changes the check once, and a rewritten prerequisite invalidates dependent proof',()=>{
 const s=yard();
 s.actors.a.attribute=40;
 s.actors.b.knowledge.push(fact);
 s.checkProfiles={a:{specialties:['balance']},b:{specialties:['balance']}};
 const after=demonstrate(s,'step').state;
 const [step,palm]=read(after).choices;
 assert.equal(step.foundation.ready,true);
 assert.equal(palm.foundation.requiresMoves[0].proven,true);
 assert.equal(palm.foundation.modifier,-1);
 assert.equal(fightingStyleView(after,'b').fightingStyles[0].moves[1].foundation.ready,false);
 const {state:n,result}=demonstrate(after,'palm');
 assert.equal(result.check.parts.foundation,-1);
 const strike={context:{requiresKnowledge:[fact]},combat:{kind:'strike',style:{fact,move:'palm'},damageKind:'kinetic'}};
 const plan=prepareStyle(n,{actorId:'a'},strike,{kind:'strike',fighting:{skill:'unarmed'},precision:2},2);
 assert.equal(plan.precision,2+plan.style.bonus-1);
 const revised=structuredClone(n.world.facts[fact]);
 revised.revision=n.revision;revised.method.parent=fact;
 revised.method.moves[0].foundations.mandatory.skills.balance=3;
 n.world.facts['fact-deep']=revised;
 n.actors.a.knowledge.push('fact-deep');
 validate(n);
 const [original,edition]=fightingStyleView(n,'a').fightingStyles;
 assert.deepEqual(original.moves.map(x=>x.proven),[true,true]);
 assert.deepEqual(edition.moves.map(x=>x.proven),[false,false]);
 assert.deepEqual(edition.moves.map(x=>x.foundation.ready),[false,false]);
});

test('a known fighting school can motivate a civilian to practise a missing skill without inventing a proof',()=>{
 const s=yard();
 s.actors.b.knowledge.push(fact);
 const out=makeAttempt(s,'b','b','npc-turn');
 assert.equal(out.result.status,'committed');
 assert.equal(out.result.check.skill,'balance');
 assert.equal(out.result.check.method,undefined);
 assert.equal(fightingStyleView(out.state,'b').fightingStyles[0].moves[0].proven,false);
});

test('a supported strike earns its bounded precision once, pays full effort and cannot use a lapsed requirement',()=>{
 const s=yard();
 s.actors.a.attribute=40;s.actors.b.attribute=28;
 s.checkProfiles={a:{specialties:['balance','footwork']}};
 moves(s)[1].foundations={mandatory:{skills:{footwork:1}},supporting:{skills:{balance:1}}};
 const n=demonstrate(demonstrate(s,'step').state,'palm').state;
 n.targets.match={location:'yard',progress:0,context:{actorId:'a',description:'Challenge',uses:1,seconds:2,dc:1,cost:0,
  requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'kinetic',tempo:'quick'}};
 const unarmed={opponent:'b',tempo:'quick'},style={fact,move:'palm'};
 function strike(composition){
  const {ready,intent,targetId,inputs}=inspectCombatComposition(n,'a','player',composition);
  assert.ok(ready);
  const out=resolveCurrent(n,{actorId:'a',intent,targetId,inputs,requestId:'strike',campaignId:n.campaignId,
   expectedRevision:n.revision,rulesVersion:n.rulesVersion},'player');
  validate(out.state);
  return out.result;
 }
 const plain=strike({unarmed}),supported=strike({unarmed,style});
 assert.ok(Number.isInteger(plain.roll));
 assert.equal(plain.roll,supported.roll);
 assert.equal(supported.total-plain.total,supported.combat.style.bonus+1);
 assert.equal(plain.staminaDelta-supported.staminaDelta,supported.combat.style.effort);
 n.checkProfiles.a.specialties=['balance'];
 const palm=fightingStyleView(n,'a').fightingStyles[0].moves[1];
 assert.ok(palm.proven&&!palm.foundation.ready);
 assert.equal(inspectCombatComposition(n,'a','player',{unarmed,style}).ready,false);
 assert.equal(inspectCombatComposition(n,'a','player',{unarmed}).ready,true);
});

test('ordinary authored drills accept skill requirements but cannot confer a fighting style',()=>{
 const s=yard(),m=s.world.facts[fact].method;
 m.kind='drill';m.moves.pop();m.starts.pop();
 delete m.moves[0].intensity;delete m.moves[0].form;
 direct(s,'step','footwork');
 assert.equal(makeAttempt(s,'lesson').result.reason,'technique-foundation');
 s.checkProfiles={a:{specialties:['balance']}};
 const out=makeAttempt(s,'lesson');
 assert.equal(out.result.status,'committed');
 assert.deepEqual(fightingStyleView(out.state,'a'),{});
 m.kind='game';assert.throws(()=>validate(s),/invalid method move/);
});

test('an existing evasion gains optional Balance support on contact while its base proof stays intact',()=>{
 const s=yard();
 delete moves(s)[0].foundations;
 assert.equal(read(s).choices[0].foundation.ready,true);
 assert.equal(read(s).choices[0].foundation.modifier,0);
 s.actors.a.attribute=40;
 s.checkProfiles={a:{specialties:['balance']}};
 const n=demonstrate(s,'step').state;
 const composition={stance:'evade',style:{fact,move:'step'}};
 const {ready,intent,targetId,inputs}=inspectCombatComposition(n,'a','player',composition);
 assert.ok(ready);
 const out=resolveCurrent(n,{actorId:'a',intent,targetId,inputs,requestId:'guard',campaignId:n.campaignId,
  expectedRevision:n.revision,rulesVersion:n.rulesVersion},'player');
 validate(out.state);
 const guard=guardedStyle(out.state,'a',{receipt:'guard',targetId,revision:out.state.revision},1);
 assert.equal(out.result.combat.style.bonus,1);
 assert.equal(guard.bonus,2);
 assert.equal(fightingStyleView(out.state,'a').fightingStyles[0].moves[0].contacts,0);
});

test('movement prerequisites reject cycles, inaccessible entrances and editorial copies',()=>{
 const s=yard(),m=s.world.facts[fact].method;
 const [step,palm]=moves(s);
 for(const requiresMoves of [['step'],['palm'],['absent'],['palm','palm'],[]]){
  step.requiresMoves=requiresMoves;
  assert.throws(()=>validate(s),/method move/);
 }
 delete step.requiresMoves;
 m.starts=['palm'];m.limit=2;palm.win=['step'];
 assert.throws(()=>validate(s),/unreachable/);
 m.starts=['step','palm'];m.limit=1;palm.win=[];
 const {author,...proposal}=structuredClone(m);
 proposal.name='Editorial copy';
 const hash=()=> '042'.repeat(12);
 assert.equal(draftMethod(s,author,proposal,hash),null);
 proposal.moves[0].foundations.mandatory.skills.balance=2;
 const draft=draftMethod(s,author,proposal,hash);
 assert.match(draft.entry.text,/balance 2/);
 assert.match(draft.entry.text,/demonstrate Steady landing/);
});

test('a named stage and its numeric floor describe one design and preserve the same personal proof',()=>{
 const s=yard();
 s.actors.a.attribute=40;
 s.checkProfiles={a:{specialties:['balance']}};
 const first=demonstrate(s,'step').state;
 const {author,...proposal}=structuredClone(first.world.facts[fact].method);
 proposal.moves[0].foundations.mandatory.skills.balance='Initiate';
 assert.equal(draftMethod(first,author,proposal,()=> '0123'.repeat(8)),null);
 proposal.parent=fact;
 proposal.moves[1].foundations.recommended.skills.wrestling='Adept';
 const draft=draftMethod(first,author,proposal,()=> '1234'.repeat(8));
 assert.match(draft.entry.text,/balance 1 \(Initiate\)/);
 assert.equal(proposal.moves[0].foundations.mandatory.skills.balance,'Initiate');
 assert.equal(draft.entry.method.moves[0].foundations.mandatory.skills.balance,1);
 const revised=structuredClone(first.world.facts[fact]);
 revised.revision=first.revision;
 revised.method={author,...proposal};
 first.world.facts['fact-expanded']=revised;
 first.actors.a.knowledge.push('fact-expanded');
 validate(first);
 const [,edition]=fightingStyleView(first,'a').fightingStyles;
 assert.equal(edition.moves[0].stage,'Proven');
 assert.equal(edition.moves[1].stage,'Unproven');
 assert.equal(edition.moves[1].foundation.requiresMoves[0].proven,true);
 assert.equal(edition.moves[1].foundation.rows[0].minimumStage,'Adept');
});

test('all eight paths keep their own membership, resource vocabulary and quality on a fighting lesson',()=>{
 assert.deepEqual(Object.keys(fightingSources).sort(),Object.keys(resourceSkills).sort());
 for(const system of Object.keys(fightingSources)){
  const s=yard(),[step]=moves(s);
  step.system=system;
  const skill=Object.keys(resourceSkills[system])[0];
  step.foundations={mandatory:{resources:{[skill]:1},quality:{purity:60}}};
  direct(s,'step','footwork');
  const requirement=read(s).choices[0].foundation;
  assert.equal(requirement.ready,false);
  assert.ok(requirement.missing.some(x=>x.kind==='system'&&x.key===system));
  assert.equal(makeAttempt(s,'lesson').result.reason,'technique-foundation');
  step.foundations.mandatory.resources={unknown:2};
  assert.throws(()=>validate(s),/invalid method move/);
 }
});
