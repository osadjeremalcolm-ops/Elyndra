import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent as resolve,validate,worldView,inspectFightingDevelopment} from './engine.mjs';
import {gmContext,emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {culturePractice,cultureEncounter,cultureContext} from './people-cultures.mjs';

const request=(s,x)=>({requestId:'culture-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...x});
function step(s,x,principal='gm'){
 const r=resolve(s,request(s,x),principal);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 return r;
}
const publish=(s,{intent,inputs})=>step(s,{intent,inputs}).state;
function world(){
 const s=currentFixture();
 s.world=emptyWorld('gm');
 const body=name=>{const l=ordinaryHuman(name);Object.assign(l.health,{stamina:80,maxStamina:80});return l;};
 s.actors.a.living=body('Reader');
 const b={controller:'world',location:'yard',mana:100,attribute:10,proficiency:2,knowledge:[],living:body('Traveller'),
  agency:{personality:{ambition:75,diligence:65,caution:20,compassion:50,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:5,nextAt:0}}};
 const entities={yard:{kind:'city',name:'Stone yard',summary:'A small yard.',links:[]},inn:{kind:'site',name:'Inn',summary:'A distant inn.',links:[]}};
 return publish(s,{intent:'gm-register',inputs:{entities,actors:{b}}});
}
test('one performance, individual discoveries and choice, a timed rehearsal, no check or free ability',()=>{
 let s=world();
 const before=structuredClone(s),proposal=cultureEncounter(s,{actorId:'a',tradition:'stacks'}),{fact,attempt}=proposal;
 assert.deepEqual(s,before);
 s=publish(s,proposal);
 assert.deepEqual(gmContext(s,'gm','a').culture.gatherings[0].listeners,['a','b']);
 assert.throws(()=>culturePractice(s,{actorId:'a',fact}));
 assert.equal(worldView(s,'player','a').facts.length,0);
 assert.equal(resolve(s,request(s,{...attempt,actorId:'b'}),'player').result.reason,'unauthorized');
 const attended=step(s,{...attempt,actorId:'b'});
 assert.equal(attended.state.time-s.time,180);
 assert.deepEqual(attended.result.discovery.learned,[fact]);
 assert.equal(attended.result.check,undefined);
 assert.deepEqual(attended.state.rng,s.rng);
 s=attended.state;
 assert.deepEqual(cultureContext(s,'a').accounts,[]);
 assert.deepEqual(gmContext(s,'gm','a').culture.gatherings[0].listeners,['a']);
 assert.deepEqual(s.actors.b.agency.shareable,[]);
 assert.throws(()=>culturePractice(s,{actorId:'b',fact,discipline:'runic'}));
 const p=culturePractice(s,{actorId:'b',fact});
 s=publish(s,p);
 const rehearsed=step(s,p.attempt);
 assert.equal(rehearsed.result.check,undefined);
 assert.equal(rehearsed.state.time-s.time,120);
 assert.ok(rehearsed.state.actors.b.living.health.stamina<s.actors.b.living.health.stamina);
 assert.equal(rehearsed.state.runic?.b,undefined);
 assert.deepEqual(resolve(rehearsed.state,request(s,p.attempt),'gm').state,rehearsed.state);
 s=step(rehearsed.state,attempt,'player').state;
 assert.equal(gmContext(s,'gm','a').culture.gatherings,undefined);
 assert.equal(resolve(s,request(s,attempt),'player').result.reason,'already-known');
 assert.deepEqual(cultureContext(s,'a').accounts,[{entityId:'yard',local:true,facts:[fact]}]);
 assert.deepEqual(worldView(s,'player','a').facts.map(f=>f.id),[fact]);
 validate(s);
});
test('travelling accounts survive a change of place and never imply identity, enrolment or publication',()=>{
 let s=world();
 const tradition={name:'Forked twig',text:'A farmer invites a guest to choose which branch to follow.',seconds:43};
 const p=cultureEncounter(s,{actorId:'a',tradition});
 const visit=step(publish(s,p),p.attempt,'player');
 assert.equal(visit.state.time-s.time,43);
 s=visit.state;
 s.actors.a.location='inn';
 assert.deepEqual(cultureContext(s,'a').accounts,[{entityId:'yard',local:false,facts:[p.fact]}]);
 assert.equal(culturePractice(s,{actorId:'a',fact:p.fact}).inputs.targets['rehearse-gathering-'+s.revision].location,'inn');
 s.actors.a.living.race='elf';
 assert.deepEqual(cultureContext(s,'a').rehearse,['ordinary']);
 assert.throws(()=>cultureEncounter(s,{actorId:'a',tradition:'three-lights'}));
 for(const bad of [{...tradition,fact:p.fact},{...tradition,seconds:0},{...tradition,kind:'belief'},'constructor']){
  assert.throws(()=>cultureEncounter(s,{actorId:'a',tradition:bad}));
 }
 for(const id of ['graft','ferry','mantle','tracks','witness']){
  const proposal=cultureEncounter(s,{actorId:'a',tradition:id});
  assert.ok(proposal.inputs.facts[proposal.fact].text.length>100);
 }
});
test('Windholm’s actual theatre tradition supports distinct plain rehearsals in each enrolled system',()=>{
 const s=world(),fact='fact-culture-depth-windholm-performing-arts';
 s.world.entities.yard.name='Windholm Ward';
 assert.throws(()=>cultureEncounter(s,{actorId:'a',tradition:'three-lights'}));
 s.world.facts[fact]={entityId:'yard',discovery:'narrative',text:'The Three-Light pieces use lanterns.',kind:'fact',revision:s.revision};
 const show=cultureEncounter(s,{actorId:'a',tradition:'three-lights'});
 assert.ok(show.inputs.facts[show.fact].text.includes('ladle'));
 assert.throws(()=>culturePractice(s,{actorId:'a',fact}));
 s.actors.a.knowledge.push(fact);
 const cues=new Set();
 for(const [discipline,owner] of Object.entries({martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism'})){
  s[owner]={a:{}};
  const p=culturePractice(s,{actorId:'a',fact,discipline}),t=p.inputs.targets[p.attempt.targetId];
  assert.deepEqual(t.context.requiresKnowledge,[fact]);
  assert.deepEqual(t.context.successFacts,[]);
  assert.ok(t.context.description.includes('lantern shadows'));
  assert.equal(t.context.dc,undefined);
  cues.add(t.context.description);
 }
 assert.equal(cues.size,8);
 for(const kind of ['rumour','belief']){
  s.world.facts[fact].kind=kind;
  assert.throws(()=>culturePractice(s,{actorId:'a',fact}));
 }
});

test('a witnessed movement can inspire a real practice attempt without teaching a style',()=>{
 const p=cultureEncounter(world(),{actorId:'a',tradition:'tracks'});
 let s=publish(world(),p);
 const drill=(actorId,who)=>inspectFightingDevelopment(s,actorId,who).options.find(x=>x.tradition===p.fact);
 assert.equal(drill('a','player'),undefined);
 s=step(s,p.attempt,'player').state;
 assert.equal(drill('b','gm'),undefined);
 const x=drill('a','player');
 assert.equal(x.skill,'footwork');
 const r=step(s,{actorId:'a',intent:x.intent,targetId:x.targetId,inputs:x.inputs},'player');
 assert.equal(r.result.check.skill,'footwork');
 assert.equal(r.state.time-s.time,x.seconds);
 assert.deepEqual(r.state.actors.b.knowledge,[]);
 const imitation=cultureEncounter(s,{actorId:'b',tradition:{name:'Two Ways Through Rushes',text:'At the inn it is just a song.'}});
 s=step(publish(s,imitation),imitation.attempt).state;
 assert.equal(inspectFightingDevelopment(s,'b','gm').options.some(x=>x.tradition===imitation.fact),false);
});

test('private people selection separates observed accounts from ancestry across a gathering',async()=>{
 const {inspectGmContextState}=await import('./bridge.mjs');
 const s=world(),before=structuredClone(s);
 const select={peoples:{actorIds:['b'],tradition:'graft'}};
 assert.throws(()=>inspectGmContextState(s,'player','a',select),/unauthorized/);
 const {peoples:v}=inspectGmContextState(s,'gm','a',select);
 assert.equal(v.people[0].race.id,'human');
 assert.equal(v.people[0].culture.accounts.length,0);
 assert.ok(v.demigod&&!v.people[0].divineSeed);
 v.profiles.human.paths.splice(0);
 assert.equal(inspectGmContextState(s,'gm','a',select).peoples.profiles.human.paths.length,8);
 assert.deepEqual(s,before);
 const n=step(publish(s,v.proposal),v.proposal.attempt,'player').state;
 const x=inspectGmContextState(n,'gm','a',{peoples:{actorIds:['b'],rehearsal:{fact:v.proposal.fact}}}).peoples;
 assert.deepEqual(x.people[0].culture.accounts[0].facts,[v.proposal.fact]);
 assert.deepEqual(x.people[1].culture.accounts,[]);
 assert.equal(x.proposal.attempt.actorId,'a');
 assert.throws(()=>inspectGmContextState(n,'gm','b',{peoples:{rehearsal:{fact:v.proposal.fact}}}));
});
