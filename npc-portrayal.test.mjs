import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,worldView,resolve} from './engine.mjs';
import {gmContext,emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {turnBrief} from './turn-brief.mjs';
import {focusTurn,runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {populationInputs} from './population.mjs';

const actorIds=['b','c','d','e','f','g'];
function yard(){
 const s=currentFixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'settlement',name:'Yard',summary:'Dockside',links:[],revision:0};
 return s;
}
function village(){
 const s=yard();
 for(const [i,id] of actorIds.entries()){
  const name=['Bao','Cy','Dev','Elle','Fei','Gea'][i];
  const actor={controller:'world',location:'yard',mana:100,attribute:18,proficiency:2,knowledge:[],
   living:ordinaryHuman(name),agency:{personality:{ambition:60,diligence:50,caution:25+i*10,compassion:72,sociability:15+i*14},
    relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  s.actors[id]=actor;
  s.world.entities['person-'+id]={kind:'person',name,summary:'A dock worker.',links:[{kind:'actor',id}],revision:0};
  const note=(key,text,disclosed=false)=>{
   s.world.facts[key]={entityId:'person-'+id,text,kind:'fact',discovery:'narrative',revision:0};
   if(disclosed)s.actors.a.knowledge.push(key);
   actor.knowledge.push(key);
  };
  note('fact-met-'+id,name+' arrived.',true);
  note('fact-'+id+'-conversation',name+' keeps a private diary.'); // skip private text
  note('fact-'+id+'-outlook',name+' likes carving little boats.');
  note('fact-motive-'+id,'A personal ambition of '+name+'.');
  note('fact-beyond-'+id,'Enjoys a quiet hour by the dock.');
 }
 validate(s);return s;
}
const brief=(s,interaction)=>turnBrief(s,'a',{actorIds,interaction}).privateGM.portrayal;
const forActor=(p,id)=>p.cast.find(a=>a.id===id);
const reaction=(s,k,reactions)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',expectedRevision:s.revision,
 account:{requestId:'add-'+k,entityId:'yard',factId:'fact-'+k,text:'Bao and Cy spoke beside the jetty.',
  witnesses:{a:k+'-a',b:k+'-b',c:k+'-c'},reactions}});
test('a large six-person brief retains separate motives and voices, with no ungrounded friends, leaked dossiers or player changes',()=>{
 const s=village();
 s.world.facts['fact-beyond-c'].text='Very long personal material. '.repeat(2000);
 for(const id of actorIds)s.actors[id].living.presentation={profile:{voice:'Voice of '+id}};
 const before=JSON.stringify(s),selection={actorIds},b=turnBrief(s,'a',selection),p=b.privateGM.portrayal;
 assert.equal(p.cast.length,6);assert.equal(p.speaker,undefined);
 assert.equal(new Set(p.cast.map(a=>a.voice)).size,6);
 assert.equal(new Set(p.cast.map(a=>a.motive)).size,6);
 assert.ok(b.privateGM.people.every(a=>a.voice));
 assert.ok(b.privateGM.consultFullPlay.includes('people'));
 assert.doesNotMatch(JSON.stringify(b),/Very long|private diary/);
 assert.doesNotMatch(JSON.stringify(b.grounding),/personal ambition|Voice of|carving little/);
 assert.deepEqual(p,gmContext(s,'gm','a',{play:selection}).play.portrayal);
 assert.deepEqual(p,focusTurn(s,{actorId:'a',portrayal:{actorIds:actorIds.slice().reverse()}}).portrayal);
 assert.deepEqual(p.ties,[]);
 assert.equal(JSON.stringify(s),before);
});
test('a fresh population keeps its own generated outlooks across reloads without drawing or assigning new personalities',()=>{
 const s=yard(),b=populationInputs(s,{location:'yard',count:5}).batch;
 const ids=Object.keys(b.actors);
 Object.assign(s.actors,b.actors);Object.assign(s.world.entities,b.entities);Object.assign(s.world.facts,b.facts);
 for(const id of ids)s.actors.a.knowledge.push('fact-'+id+'-biography');
 const before=JSON.stringify(s),read=s=>turnBrief(s,'a',{actorIds:ids}).privateGM.portrayal,p=read(s);
 assert.equal(p.cast.length,5);
 for(const x of p.cast){
  assert.equal(x.anchor.id,'fact-'+x.id+'-outlook');
  assert.deepEqual(x.temperament,s.actors[x.id].agency.personality);
  assert.ok(!s.actors.a.knowledge.includes(x.anchor.id));
 }
 assert.ok(new Set(p.cast.map(x=>x.delivery)).size>1);
 assert.deepEqual(p,read(JSON.parse(before)));assert.equal(JSON.stringify(s),before);
});
test('duty, fatigue, audience, other speakers and mixed loyalties alter suggestions without forcing outcomes',()=>{
 const s=village(),h=s.actors.c.living.health;
 h.stamina=1;h.maxStamina=100;
 const n=s.actors.b.agency;
 n.relationships.a={trust:1};n.relationships.c={affection:38,resentment:30};
 n.goals=[{priority:7,done:false,intent:'work',motive:'duty'},{priority:9,done:false,intent:'buy',motive:'aid',requiresKnowledge:'fact-hidden'}];
 const p=brief(s,{tone:'playful',addressed:['b'],onDuty:['e'],busy:['g'],public:true});
 assert.match(forActor(p,'b').attention,/literal/);assert.deepEqual(forActor(p,'b').goal,{intent:'work',motive:'duty'});
 assert.ok(forActor(p,'c').strained);assert.equal(forActor(p,'d').situation,'aside');
 assert.ok(forActor(p,'e').onDuty);assert.ok(forActor(p,'g').busy);
 assert.match(forActor(brief(s,{tone:'playful',addressed:['g'],public:true}),'g').attention,/embarrassment/);
 assert.match(forActor(brief(s,{speaker:'c',addressed:['b'],tone:'serious'}),'b').attention,/coexist/);
 assert.equal(forActor(brief(s,{speaker:'c'}),'c').situation,'speaking');
 assert.ok(!p.ties.some(t=>t.from==='b'&&t.to==='a'));
 assert.doesNotMatch(JSON.stringify(p),/npcDecision|consentGranted|fact-hidden/);
});
test('meaningful responses stay with their witnesses and counterpart, survive replay and are revisable by later conduct',()=>{
 const s=village(),first=reaction(s,'one',{b:{kind:'banter',to:'a'},c:{kind:'laugh',to:'a'}});
 const {state:n,result}=runGmBatch(s,first);
 assert.equal(result.stop,'complete');assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);
 assert.deepEqual(n.actors.b.agency,s.actors.b.agency);assert.equal(result.steps.length,4);
 assert.ok(!n.actors.d.knowledge.includes('fact-one'));
 const replay=JSON.parse(JSON.stringify(n));validate(replay);
 assert.equal(reconcileGmBatch(replay,first,'gm').committed,4);
 assert.doesNotMatch(JSON.stringify(worldView(n,'player','a')),/reactions|banter/);
 assert.doesNotMatch(JSON.stringify(result.facts),/reactions|banter/);
 assert.match(brief(replay).review.join(' '),/joke/);
 const next=(s,k,kind)=>runGmBatch(s,reaction(s,k,{b:{kind,to:'c'}})).state;
 const two=next(replay,'two','boundary'),three=next(two,'three','boundary');
 const read=(s,speaker)=>brief(s,{speaker,addressed:['b'],tone:'playful'});
 assert.match(forActor(read(three,'c'),'b').attention,/earlier limit/);
 assert.doesNotMatch(forActor(read(three,'a'),'b').attention,/earlier limit/);
 assert.match(read(three,'c').review.join(' '),/repeated/);
 const four=next(three,'four','repair');
 assert.doesNotMatch(forActor(read(four,'c'),'b').attention,/earlier limit/);
 assert.equal(forActor(read(four,'c'),'b').recent.length,3);
 const changed=structuredClone(first);changed.account.reactions.b.kind='answer';
 assert.throws(()=>reconcileGmBatch(n,changed,'gm'));
});
test('passing banter needs no write, and reminders cannot become facts',()=>{
 const s=village(),before=JSON.stringify(s);
 const recent=[{actor:'c',kind:'banter'},{actor:'c',kind:'banter'},{actor:'d',kind:'laugh'}];
 const p=brief(s,{tone:'playful',recent});
 assert.match(p.review.join(' '),/repeated/);assert.match(p.review.join(' '),/joke/);
 assert.ok(!forActor(p,'c').recent);assert.equal(JSON.stringify(s),before);
 assert.doesNotMatch(brief(s).review.join(' '),/repeated|joke/);
});
test('only eligible actors and actual witness accounts may supply reactions',()=>{
 const s=village();
 assert.throws(()=>gmContext(s,'player','a',{portrayal:{actorIds}}),/unauthorized/);
 assert.throws(()=>focusTurn(s,{actorId:'b',portrayal:{actorIds}}));
 for(const interaction of [{speaker:'outsider'},{addressed:['b','b']},{tone:'always-accept'},{recent:[{actor:'a',kind:'banter'}]},{consent:true}])
  assert.throws(()=>brief(s,interaction));
 assert.throws(()=>runGmBatch(s,reaction(s,'x',{d:{kind:'answer',to:'a'}})));
 for(const reactions of [{b:{kind:'banter',to:'b'}},{a:{kind:'challenge',to:'b'}},
    {b:{kind:'consent',to:'a'}},{b:{kind:'answer',to:'a',trust:40}}]){
  const out=runGmBatch(s,reaction(s,'bad',reactions));assert.equal(out.result.status,'rejected');assert.equal(out.state,s);
 }
 s.actors.b.location='elsewhere';
 assert.throws(()=>focusTurn(s,{actorId:'a',portrayal:{actorIds}}));
 assert.equal(runGmBatch(s,reaction(s,'away',{b:{kind:'answer',to:'c'}})).result.status,'rejected');
});
test('the brief gives a generated infant and a silent beast no spoken delivery',()=>{
 const s=village();
 s.actors.b.wildlife={species:'moth'};
 s.populationOrigins={c:{location:'yard'}};s.lifecycles={c:{ageSeconds:0,registeredAt:s.time}};
 const p=brief(s);
 for(const id of ['b','c']){
  const a=forActor(p,id);assert.ok(a.nonverbal);assert.equal(a.voice,undefined);
  assert.equal(a.attention,undefined);assert.match(a.delivery,/Behaviour only/);
 }
});
test('a private NPC exchange can matter to its two participants without educating the viewpoint',()=>{
 const s=village(),r=reaction(s,'aside',{c:{kind:'challenge',to:'b'}});
 delete r.account.witnesses.a;r.account.text='Cy objected to the order of the boats.';
 const {state:n}=runGmBatch(s,r);
 assert.equal(forActor(brief(n,{speaker:'b'}),'c').recent[0].to,'b');
 assert.ok(!n.actors.a.knowledge.includes('fact-aside'));
 assert.ok(!JSON.stringify(worldView(n,'player','a')).includes('boats'));
 assert.doesNotMatch(JSON.stringify(turnBrief(n,'a',{actorIds}).grounding),/fact-aside|order of the boats/);
});
