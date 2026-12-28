import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {compactScene,runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
import {inspectSceneState} from './gameplay.mjs';
import {mortalDisciplines} from './world-inheritance.mjs';
import {ordinarySkillNames} from './contextual-checks.mjs';

function school(){
 const s=currentFixture('teaching');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Finch');
 s.actors.b={controller:'world',location:'yard',mana:30,attribute:14,proficiency:2,knowledge:[],
  living:ordinaryHuman('Tern'),agency:{personality:{ambition:60,diligence:50,caution:80,compassion:40,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}};
 for(const [id,name] of [['a','Finch'],['b','Tern']])
  s.world.entities['person-'+id]={kind:'person',name,summary:name,links:[{kind:'actor',id}],revision:0};
 s.world.entities.yard={kind:'site',name:'Willow Court',summary:'At the ford',links:[],revision:0};
 return s;
}
function note(s,id,entityId,text,holders='ab',extra={}){
 s.world.facts[id]={entityId,kind:'fact',text,revision:0,discovery:'narrative',...extra};
 for(const k of holders)s.actors[k].knowledge.push(id);
}
function apprentice(s){
 s.economy={balances:{a:10,b:10,guild:100},professions:{smith:{skills:['temper'],qualifications:[],levels:[{cp:0,title:'Apprentice'}]}}};
 s.targets.iron={location:'yard',progress:0,profession:{kind:'apprentice',profession:'smith',skill:'temper',
  minimumCP:0,cost:1,seconds:5,dc:1,cp:4,uses:1,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:1}};
}
const read=(s,selection)=>compactScene(s,'a',selection).grounding;
const action=(s,intent,targetId)=>({principal:'player',action:{campaignId:s.campaignId,rulesVersion:s.rulesVersion,
 requestId:'do-'+targetId,actorId:'a',intent,targetId},options:{worldTurns:0}});
const batch=(s,steps)=>({campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps});

test('voice, culture and earlier attempts survive a long interruption without borrowing a teacher’s private history',()=>{
 const s=school();
 note(s,'fact-player-profile','person-a','Finch is playful and impatient with long demonstrations.','a');
 note(s,'fact-teacher-profile','person-b','A former caravan guard, Tern teaches by example.');
 note(s,'fact-life-tern','person-b','In private Tern whittles oxen and prefers silence.','b');
 note(s,'fact-culture-ford','yard','Willow Court teaching uses a brimming bowl and one slow step.');
 note(s,'fact-early','yard','Finch learned to keep balance carrying water.','a',{discovery:'resolved'});
 note(s,'fact-gossip','yard','Willow Court pupils are all expert duelists.','a',{kind:'rumour'});
 for(let i=0;i<19;i++)note(s,'fact-box-'+i,'yard','Crates newly arrived.');
 note(s,'fact-before','person-b','Tern asked Finch to explain the step.', 'ab',{sceneAt:0});
 note(s,'fact-now','person-b','Finch predicted a wobble in the balance drill at Willow Court. Tern has yet to reply.','ab',{sceneAt:0});
 const before=JSON.stringify(s),g=read(s),l=g.learning;
 assert.deepEqual(l.skills,['balance']);
 assert.deepEqual(l.traditions,['fact-culture-ford']);
 assert.ok(l.earlier.includes('fact-early'));
 assert.match(l.direction,/recap/);
 const [student,guard]=l.voices;
 assert.equal(student.actorId,'a');assert.match(student.possibility,/game/);
 assert.equal(guard.actorId,'b');assert.match(guard.possibility,/danger/);
 assert.deepEqual(g.facts.find(f=>f.id==='fact-early').knownBy,['a']);
 assert.doesNotMatch(JSON.stringify(g),/whittles|fact-life-tern/);
 const recall={actorIds:['b'],learning:{skill:'balance'}};
 const privateRead=gmContext(s,'gm','a',{recall}).recall;
 assert.ok(privateRead.learning.voices.find(p=>p.actorId==='b').accounts.includes('fact-life-tern'));
 assert.deepEqual(privateRead.facts.find(f=>f.id==='fact-life-tern').knownBy,['b']);
 assert.throws(()=>gmContext(s,'player','a',{recall}),/unauthorized/);
 assert.deepEqual(read(s,{topics:['Tern','Willow Court']}).learning.skills,['balance']);
 assert.equal(read(s,{exchange:'When is supper?'}).learning,undefined);
 assert.equal(read(s,{learning:false}).learning,undefined);
 assert.equal(read(s,{actorIds:[],learning:true}).learning.voices.length,1);
 assert.equal(JSON.stringify(s),before);
});

test('all personal disciplines and ordinary skill names support fresh read-only teaching queries',()=>{
 const s=school(),before=JSON.stringify(s),cues=new Set();
 assert.equal(read(s),undefined);
 assert.ok(read(s,{scene:'training'}).learning);
 for(const discipline of mortalDisciplines){
  const g=read(s,{exchange:'How would they teach '+discipline+' here?'});
  assert.equal(g.learning.paths[0].discipline,discipline);
  cues.add(g.learning.paths[0].possibility);
 }
 assert.equal(cues.size,8);
 for(const skill of ordinarySkillNames)assert.ok(read(s,{exchange:'Practise '+skill.replaceAll('-',' ')}).learning.skills.includes(skill));
 const learning={discipline:'runic',skill:'ink-mixing',profession:'scribe'};
 const l=read(s,{learning}).learning;
 assert.equal(l.experience,undefined);assert.equal(l.craft,undefined);
 assert.deepEqual(l.professions,['scribe']);assert.deepEqual(l.skills,['ink-mixing']);
 assert.equal(l.paths[0].discipline,'runic');
 assert.equal(inspectSceneState(s,'player','a',{scene:'training'}).grounding,undefined);
 for(const bad of [null,[],{}, {discipline:'godhood'},{skill:'oops!'},{actorIds:['secret']},{profession:'constructor'}]){
  assert.throws(()=>read(s,{learning:bad}),/invalid learning/);
  assert.throws(()=>gmContext(s,'gm','a',{recall:{learning:bad}}),/invalid learning/);
 }
 assert.equal(JSON.stringify(s),before);
});

test('ordinary failure and an apprenticeship use committed evidence, with no discovery or advancement from recall',()=>{
 const s=school();
 apprentice(s);
 s.targets.dye={location:'yard',progress:0,context:{actorId:'a',cost:0,uses:1,requiresKnowledge:[],successFacts:[],dc:19,seconds:10,
  check:{skill:'dye-matching',attribute:'perception'},description:'Match an unfamiliar dye by eye'}};
 const b=batch(s,[action(s,'apprentice','iron'),action(s,'attempt','dye'),action(s,'attempt','absent')]);
 const {state,result}=runGmBatch(s,b);
 assert.equal(result.status,'committed',JSON.stringify(result.steps));
 assert.ok(state.history['do-dye'],JSON.stringify([result.stop,result.steps]));
 assert.equal(state.history['do-dye'].result.success,false);
 assert.deepEqual(result.grounding.learning.professions,['smith']);
 assert.deepEqual(result.grounding.learning.skills,['temper','dye-matching']);
 assert.deepEqual(result.grounding.learning.experience,[{skill:'dye-matching',successes:0,setbacks:1}]);
 assert.match(result.grounding.learning.skillCue,/false start/);
 assert.deepEqual(result.grounding.learning.craft,[{profession:'smith',skills:['temper'],qualifications:[]}]);
 assert.equal(state.history['do-absent'],undefined);
 assert.equal(result.grounding.learning.paths,undefined);
 const before=JSON.stringify(state);
 assert.deepEqual(read(state).learning.skills,['dye-matching']);
 assert.deepEqual(read(state,{exchange:'Practise temper'}).learning.professions,['smith']);
 assert.equal(reconcileGmBatch(state,b,'gm').grounding,undefined);
 assert.equal(runGmBatch(state,b).state,state);
 assert.equal(before,JSON.stringify(state));validate(state);
});

test('a named local mentor can resurface without treating namesakes or bystanders as participants',()=>{
 const s=school();
 note(s,'fact-tern-biography','person-b','Tern was a copyist and teaches by comparing manuscripts.');
 for(let i=0;i<15;i++)note(s,'fact-fair-'+i,'yard','A jug of milk at the fair.');
 const exchange='Could Tern teach me to copy runes?';
 const g=read(s,{exchange});
 assert.equal(g.learning.paths[0].discipline,'runic');
 assert.match(g.learning.voices.find(x=>x.actorId==='b').possibility,/copies/);
 assert.equal(read(s,{exchange,actorIds:[]}).learning.voices,undefined);
 s.actors.c=structuredClone(s.actors.b);
 s.actors.c.knowledge=[];
 s.world.entities['person-c']={...s.world.entities['person-b'],links:[{kind:'actor',id:'c'}]};
 note(s,'fact-stranger-biography','person-c','Another Tern was a guard.',['a','c']);
 for(let i=0;i<4;i++)note(s,'fact-shop-'+i,'yard','The fair is busy.');
 const both=read(s,{exchange});
 assert.equal(both.learning.voices,undefined);
 assert.deepEqual(both.people,[]);
});

test('private cast recall keeps the viewpoint boundary for daily life even outside a lesson',()=>{
 const s=school();
 note(s,'fact-boats','yard','Runic boatmen mend the market ropes each morning.','a');
 note(s,'fact-hidden','yard','The dragon asks for a secret market offering.','b');
 note(s,'fact-today','yard','Finch is buying bread.','a',{sceneAt:0});
 const q={recall:{actorIds:['b'],topics:['market','dragon']}};
 const {recall}=gmContext(s,'gm','a',q);
 assert.deepEqual(recall.facts.find(f=>f.id==='fact-hidden').knownBy,['b']);
 assert.deepEqual(recall.world.context.map(row=>row.fact),['fact-boats']);
 const view=compactScene(s,'a',{topics:q.recall.topics,learning:false});
 assert.equal(view.grounding.learning,undefined);
 assert.deepEqual(view.grounding.facts.slice(0,2).map(f=>f.id),['fact-today','fact-boats']);
 assert.doesNotMatch(JSON.stringify(view.grounding),/dragon|fact-hidden/);
});

test('unattributed work is never recovered from an NPC merely sharing the location',()=>{
 const s=school();
 apprentice(s);
 const step=action(s,'apprentice','iron');
 step.action.actorId='b';step.principal='gm';delete step.options;
 s.actors.b.agency.goals.push({id:'iron',targetId:'iron',intent:'apprentice',motive:'growth',priority:100,repeat:false,done:false});
 const {state,result}=runGmBatch(s,batch(s,[step]));
 assert.equal(result.status,'committed',JSON.stringify(result.steps));
 assert.equal(result.steps[0].playerReceipt,undefined);
 const c=state.actors.b.career.smith;
 assert.deepEqual(c.skills,['temper']);
 assert.equal(c.reputation,1);
 assert.equal(c.cp??0,0);
 assert.equal(result.grounding?.learning,undefined);
 assert.equal(read(state)?.learning,undefined);
 assert.equal(read(state,{learning:{profession:'smith'}}).learning.craft,undefined);
});

function problem(s,targetId,skill,dc,successFacts=[]){
 // Existing saved checks, including historical attempts with no discovery.
 s.targets[targetId]={location:'yard',progress:0,context:{
  actorId:'a',cost:0,uses:1,requiresKnowledge:[],successFacts,dc,seconds:10,
  check:{skill,effort:'none'},description:'Work out the hidden route through the maze.'}};
 return runGmBatch(s,batch(s,[action(s,'attempt',targetId)]));
}

test('certain work does not create a lesson, even when it turns up a new record',()=>{
 const s=school(),quiet=problem(s,'sort','recall',1);
 assert.equal(quiet.state.history['do-sort'].result.roll,null);
 assert.equal(quiet.result.grounding?.learning,undefined);
 assert.equal(read(quiet.state)?.learning,undefined);
 note(s,'fact-inventory','yard','The late shipment was counted twice.','',{discovery:'resolved'});
 const opened=problem(s,'open','investigation',1,['fact-inventory']);
 for(const g of [opened.result.grounding,read(opened.state)]){
  assert.deepEqual(g.learning.discoveries,['fact-inventory']);
  assert.equal(g.learning.practice,undefined);
  assert.equal(g.learning.transfer,undefined);
 }
});

test('a personal discovery can suggest an intuitive connection outside its field without granting execution',()=>{
 const s=school();
 note(s,'fact-echo','yard','The bell carries a false echo through the hollow arch.','',{discovery:'resolved'});
 note(s,'fact-hearsay','yard','The bell carries a false echo. Finch heard this from Tern.','a',{discovery:'resolved'});
 note(s,'fact-private','person-b','A false echo of a bell. Tern alone knows why.','b',{discovery:'resolved'});
 const {state,result}=problem(s,'echo','observation',6,['fact-echo']);
 assert.deepEqual(result.grounding.learning.discoveries,['fact-echo']);
 assert.equal(result.grounding.learning.transfer,undefined);
 const saved=JSON.stringify(state),n=JSON.parse(saved);
 for(const learning of [...mortalDisciplines.map(discipline=>({discipline})),{skill:'tactics'},{profession:'smith'}]){
  const g=read(n,{learning,exchange:'I trust my instincts about that false echo.'});
  assert.equal(g.learning.transfer.length,1);
  assert.deepEqual(g.learning.transfer[0],{fact:'fact-echo',revision:1,skill:'observation',shared:['false','echo']});
  assert.ok(g.facts.some(f=>f.id==='fact-echo'));
  assert.doesNotMatch(JSON.stringify(g),/fact-private/);
  assert.equal(g.learning.discoveries,undefined);
  assert.equal(g.learning.experience,undefined);
 }
 const recalled=gmContext(n,'gm','a',{recall:{actorIds:['b'],topics:['false echo'],learning:{skill:'tactics'}}}).recall;
 assert.deepEqual(recalled.learning.transfer.map(x=>x.fact),['fact-echo']);
 assert.equal(read(n,{exchange:'Can I study the mushroom harvest?'}).learning.transfer,undefined);
 assert.equal(JSON.stringify(n),saved);
});

test('fresh chat and a follow-up keep a missed observation apart from a successful inference with no new finding',()=>{
 const s=school();
 note(s,'fact-start','yard','Tern and Finch are ready.','a',{sceneAt:s.time});
 const first=problem(s,'watch','observation',19),second=problem(first.state,'infer','investigation',5);
 const n=second.state;
 assert.equal(first.result.status,'committed');
 assert.equal(second.result.status,'committed');
 assert.deepEqual(first.result.grounding.learning.discoveries,[]);
 assert.deepEqual(second.result.grounding.learning.discoveries,[]);
 assert.equal(second.result.grounding.learning.transfer,undefined);
 note(n,'fact-study','yard','After sparring Finch missed a feint but could reconstruct the route.','a',{sceneAt:n.time,revision:2});
 note(n,'fact-draft','person-a','Finch sketched a guess.','a',{revision:2});
 note(n,'fact-reply','yard','Finch asks Tern how early she spotted the feint.','a',{sceneAt:n.time,revision:2});
 const restored=JSON.parse(JSON.stringify(n));
 for(const exchange of [undefined,'How did she do that?','How early did she spot the feint?']){
  const l=read(restored,{exchange}).learning;
  assert.deepEqual(l.practice,[{revision:1,skill:'observation',outcome:'loss'},{revision:2,skill:'investigation',outcome:'win'}]);
  assert.deepEqual(l.discoveries,[]);
  assert.equal(l.paths?.[0].possibility,undefined);
 }
 assert.equal(read(restored,{exchange:'What is she having for supper?'}).learning,undefined);
});

test('a solitary working check does not manufacture an analogy or follow the pupil home',()=>{
 const s=school();
 note(s,'fact-before','yard','The shutters are open.','a',{sceneAt:s.time});
 const {state,result}=problem(s,'colour','observation',6);
 assert.deepEqual(result.grounding.learning.discoveries,[]);
 assert.equal(result.grounding.learning.transfer,undefined);
 assert.equal(result.grounding.learning.skillCue,undefined);
 // A later unrelated account must not bridge back to the working check.
 const finish=runGmBatch(state,batch(state,[action(state,'wait','wait-60')]));
 assert.equal(finish.result.status,'committed');
 const n=finish.state;
 note(n,'fact-evening','yard','Tern asks what there is for supper.','a',{sceneAt:n.time,revision:n.revision});
 assert.equal(read(n).learning,undefined);
});
