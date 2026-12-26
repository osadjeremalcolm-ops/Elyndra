import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent as resolve,validate,worldView} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {cultureContext,cultureLesson,culturePractice} from './people-cultures.mjs';
import {mortalBody} from './species.mjs';

const fact='fact-culture-winter-knot';
const request=(s,x)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'custom-'+s.revision,...x});
function step(s,x,principal='gm'){
 const q=request(s,x),r=resolve(s,q,principal);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 validate(r.state);
 const repeat=resolve(r.state,q,principal);
 assert.equal(repeat.state,r.state);
 assert.deepEqual(repeat.result,r.result);
 return r;
}
function yard(teacher){
 const s=currentFixture('hearthward');s.world=emptyWorld('gm');
 const body=(name,race)=>{
  const l=mortalBody(name,race);
  Object.assign(l.health,{stamina:80,maxStamina:80});return l;
 };
 s.actors.a.living=body('Loom keeper','builder');
 const neighbour=(name,race,id)=>({controller:'world',location:'yard',mana:80,attribute:10,proficiency:1,
  knowledge:id===teacher?[fact]:[],living:body(name,race),agency:{
   personality:{ambition:70,diligence:70,caution:20,compassion:70,sociability:60},relationships:{},
   goals:[],memory:[],consents:[],shareable:id===teacher?[fact]:[],carePolicy:'open'}});
 const entities={yard:{kind:'city',name:'Ironwatch',summary:'A sheltered courtyard.',links:[]},
  inn:{kind:'site',name:'Hall',summary:'A winter hall.',links:[]}};
 const facts={[fact]:{kind:'fact',entityId:'yard',discovery:'narrative',text:'A loose winter knot goes around the latch to mark a house that will share its fire.'}};
 const n=step(s,{intent:'gm-register',inputs:{entities,facts,actors:{b:neighbour('Weaver','orc','b'),c:neighbour('Traveller','elf','c')}}}).state;
 if(teacher==='a')n.actors.a.knowledge.push(fact);
 validate(n);return n;
}
const offer=(s,{intent,inputs})=>step(s,{intent,inputs}).state;
const terms={teacher:'b',student:'a',actorId:'a',fact};

test('a willing teller passes one account across ancestries with both people paying effort, once',()=>{
 const s=yard('b'),before=structuredClone(s),lesson=cultureLesson(s,terms);
 const selection={peoples:{actorIds:['b'],lesson:{teacher:'b',student:'a',fact}}};
 assert.deepEqual(gmContext(s,'gm','a',selection).peoples.proposal,lesson);
 assert.throws(()=>gmContext(s,'player','a',selection));
 assert.throws(()=>gmContext(s,'gm','a',{peoples:{...selection.peoples,tradition:'ferry'}}));
 assert.deepEqual(s,before);
 assert.deepEqual(cultureContext(s,'b').teachable,[fact]);
 const n=offer(s,lesson);
 assert.deepEqual(worldView(n,'player','a').facts,[]);
 assert.throws(()=>culturePractice(n,{actorId:'a',fact}));
 const {state:u,result}=step(n,lesson.attempt,'player');
 assert.equal(u.time-n.time,120);assert.equal(u.rng,n.rng);
 assert.equal(result.roll,null);assert.equal(result.check,undefined);
 assert.deepEqual(result.discovery.learned,[fact]);
 assert.equal(u.actors.a.living.health.stamina,79);
 assert.equal(u.actors.b.living.health.stamina,79);
 assert.equal(u.actors.a.living.race,'builder');
 assert.equal(u.actors.b.agency.memory.at(-1).outcome,'taught-custom');
 assert.deepEqual(u.actors.c,n.actors.c);
 assert.ok(culturePractice(u,{actorId:'a',fact}));
 assert.throws(()=>cultureLesson(u,terms),/already-known/);
 assert.equal(resolve(u,request(u,lesson.attempt),'player').state,u);
});

test('the player can teach a willing independent pupil without granting permission to teach in turn',()=>{
 const s=yard('a'),terms={teacher:'a',student:'c',actorId:'a',fact};
 assert.throws(()=>cultureLesson(s,{...terms,actorId:'c'}));
 const lesson=cultureLesson(s,terms),n=offer(s,lesson);
 assert.equal(resolve(n,request(n,{...lesson.attempt,actorId:'b'}),'gm').state,n);
 const {state:u,result}=step(n,lesson.attempt,'player');
 assert.deepEqual(result.discovery.learned,[]);
 assert.deepEqual(u.actors.c.knowledge,[fact]);
 assert.deepEqual(u.actors.c.agency.shareable,[]);
 assert.equal(u.actors.c.agency.memory.at(-1).actorId,'a');
 assert.deepEqual(u.actors.b.knowledge,[]);
 assert.throws(()=>cultureLesson(u,{teacher:'c',student:'b',actorId:'c',fact}));
});

test('two NPCs can learn without the player, and registration cannot compel someone after a change of mind',()=>{
 const s=yard('b'),lesson=cultureLesson(s,{...terms,actorId:'b',student:'c'}),n=offer(s,lesson);
 const u=step(n,lesson.attempt).state;
 assert.deepEqual(u.actors.a,n.actors.a);
 assert.deepEqual(u.actors.c.knowledge,[fact]);
 assert.equal(u.actors.c.agency.memory.at(-1).actorId,'b');
 assert.equal(u.actors.b.living.health.stamina,79);
 for(const change of [
  x=>x.actors.b.agency.shareable=[],
  x=>x.actors.b.location='inn',
  x=>x.actors.c.living.health.hp=0,
  x=>x.actors.c.living.health.stamina=0,
  x=>x.actors.c.knowledge.push(fact),
  x=>Object.assign(x.actors.c.agency.personality,{ambition:0,diligence:0}),
  x=>Object.assign(x.actors.b.agency.personality,{compassion:0,sociability:0})]){
  const altered=structuredClone(n);change(altered);validate(altered);
  const out=resolve(altered,request(altered,lesson.attempt),'gm');
  assert.equal(out.result.status,'rejected');
  assert.equal(out.state,altered);
 }
});

test('a speaker needs the real approach and an appropriate account, and neither role nor price is forgeable',()=>{
 const s=yard('b'),lesson=cultureLesson(s,terms);
 assert.throws(()=>cultureLesson(s,{...terms,discipline:'godhood'}));
 assert.throws(()=>cultureLesson(s,{...terms,discipline:'arcane'}));
 assert.throws(()=>cultureLesson(s,{...terms,teacher:'a'}));
 assert.throws(()=>cultureLesson(s,{...terms,npcDecision:true}));
 for(const key of ['rumour','belief','sceneAt','method','finding','epithet']){
  const alt=structuredClone(s),f=alt.world.facts[fact];
  if(['rumour','belief'].includes(key))f.kind=key;else f[key]=1;
  assert.throws(()=>cultureLesson(alt,terms));
 }
 for(const change of [t=>t.context.seconds=1,t=>t.physical.effort='none',t=>t.context.culturalLesson.student='c',
  t=>t.context.culturalLesson.approved=true,t=>t.context.successFacts=[fact],t=>t.context.dc=1,
  t=>t.physical.partner.actorId='c',t=>delete t.physical.partner]){
  const forged=structuredClone(lesson);change(forged.inputs.targets[lesson.attempt.targetId]);
  const out=resolve(s,request(s,{intent:forged.intent,inputs:forged.inputs}),'gm');
  assert.equal(out.result.status,'rejected');
  assert.equal(out.state,s);
 }
});

test('Elaris folk art can be shown through all eight enrolled approaches, without spending a native reserve or enrolling the pupil',async()=>{
 const {createStartingWorld}=await import('./starting-world.mjs');
 const {mortalDisciplines}=await import('./world-inheritance.mjs');
 const s=createStartingWorld({campaignId:'elaris-lessons',playerName:'Mira',playerAge:30,region:'elaris',
  creation:{origin:'commoner',race:'human',discipline:'none'}});
 const enroll=Object.fromEntries(mortalDisciplines.map(k=>[k+'Enroll',{a:{
  law:'foundation-'+k,...(k==='runic'?{}:{talent:{group:k,disciplines:[k]}})
 }}]));
 const n=step(s,{intent:'gm-register',inputs:enroll}).state,examples=new Set();
 const pupil='elaris-ruler',account='fact-culture-elaris-finery';
 for(const discipline of mortalDisciplines){
  const lesson=cultureLesson(n,{actorId:'a',teacher:'a',student:pupil,fact:account,discipline});
  examples.add(lesson.inputs.targets[lesson.attempt.targetId].context.description);
  const ready=offer(n,lesson),{state:u,result}=step(ready,lesson.attempt,'player');
  assert.equal(result.discovery.culturalLesson.discipline,discipline);
  assert.ok(u.actors[pupil].knowledge.includes(account));
  assert.equal(u.actors.a.mana,ready.actors.a.mana);
  assert.equal(ready.rng,u.rng);
  const key=discipline==='soul'?'souls':discipline;
  assert.deepEqual(ready[key].a,u[key].a);
  assert.deepEqual(ready[key][pupil],u[key][pupil]);
 }
 assert.equal(examples.size,8);
});
