import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,nativeProgressionReport,resolve,view} from './engine.mjs';
import {gmContext,emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch,compactScene} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';
import {step,know,gm,liveArcaneSetup,ready,q} from './arcane-test-fixture.mjs';
import {resourceSkills} from './resource-mastery.mjs';

function dock(){
 const s=currentFixture('alpha');
 s.actors.a.living=ordinaryHuman('Traveller');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,
  knowledge:[],living:ordinaryHuman('Pilot'),agency:{personality:{ambition:50,diligence:50,
   caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.world=emptyWorld('gm');
 s.world.entities.pilot={kind:'person',name:'Pilot',summary:'A pilot.',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.entities.dock={kind:'site',name:'Dock',summary:'The west pier.',links:[],revision:0};
 return s;
}
test('contextual breakthroughs reach private briefs and full GM reads across creation and reload',()=>{
 const fresh=dock(),before=JSON.stringify(fresh);
 for(const s of [fresh,JSON.parse(before)]){
  const {privateGM,...scene}=turnBrief(s,'a');
  const guide=privateGM.judgement;
  for(const path of ['Martial','Arcane','Soul','Runic','Dimensional','Living Transmutation','Spirit Covenant','Divine Mysticism'])
   assert.ok(guide.includes(path),path);
  assert.match(guide,/breakthroughs by players and NPCs/);
  assert.match(guide,/native floors/);
  assert.match(guide,/honour certainty/);
  assert.ok(gmContext(s,'gm','a').gmGuide.includes(guide));
  assert.ok(compactScene(s,'a').gmGuide.includes(guide));
  assert.doesNotMatch(JSON.stringify([scene,view(s,'a','player')]),/Contextual breakthroughs|breakthroughs by players and NPCs/);
  assert.equal(JSON.stringify(s),before);
 }
});
test('one GM read retains the scene, actual holders, corrected terms and private portrayal',()=>{
 const s=dock();
 const note=(id,text,holders,extra={})=>{
  s.world.facts[id]={entityId:'dock',kind:'fact',discovery:'narrative',text,revision:0,...extra};
  for(const actor of holders)s.actors[actor].knowledge.push(id);
 };
 note('fact-name','Pilot works at the dock.','ab',{entityId:'pilot'});
 note('fact-motive-b','She wants a ship of her own.','b',{entityId:'pilot'});
 note('fact-secret','A private wager.','b');
 note('fact-plan','Pilot promised passage across the emerald ford tomorrow.','ab');
 note('fact-change','The emerald ford crossing was cancelled.','a');
 note('fact-gossip','The emerald ford may be impassable.','a',{kind:'rumour'});
 for(let i=0;i<19;i++)note('fact-planks-'+i,'The dock needs repair.','ab');
 note('fact-now','Pilot looks up from the charts.','ab',{sceneAt:0});
 note('fact-aside','A letter arrives.','a');
 const before=JSON.stringify(s),selection={exchange:'Are we crossing the emerald ford?',actorIds:['b'],topics:['emerald ford']};
 const read=turnBrief(s,'a',selection);
 const full=gmContext(s,'gm','a',{play:selection}).play;
 assert.deepEqual(read.resume,{latestAccount:'fact-aside',lastObservation:{id:'fact-now',at:0,secondsAgo:0}});
 assert.deepEqual(read.grounding.earlierTerms,full.grounding.earlierTerms);
 const find=id=>read.grounding.facts.find(f=>f.id===id);
 assert.deepEqual(find('fact-plan').knownBy,['a','b']);
 assert.deepEqual(find('fact-change').knownBy,['a']);
 assert.equal(find('fact-gossip').kind,'rumour');
 assert.equal(read.privateGM.people[0].portrayal.motive,'She wants a ship of her own.');
 assert.doesNotMatch(JSON.stringify(read.grounding),/her own|private wager|crossing the emerald ford\?/);
 assert.deepEqual(turnBrief(s,'a',{actorIds:[]}).privateGM.people,[]);
 assert.equal(JSON.stringify(s),before);
});
test('oversized accounts remain explicitly addressable and do not displace the scene',()=>{
 const s=dock();
 for(const [id,text] of [['fact-wall','scroll '.repeat(15000)],['fact-boat','The boat rocks.']]){
  s.world.facts[id]={entityId:'dock',text,kind:'fact',discovery:'narrative',revision:0,...(id==='fact-boat'?{sceneAt:0}:{})};
  s.actors.a.knowledge.push(id);
 }
 const read=turnBrief(s,'a',{topics:['scroll']});
 assert.equal(read.grounding.facts[0].id,'fact-boat');
 assert.ok(read.grounding.moreFacts.includes('fact-wall'));
 assert.ok(JSON.stringify(read).length<12000);
});
test('trusted read refuses a non-GM world, NPC viewpoint and invalid selection',()=>{
 const s=dock();
 assert.throws(()=>turnBrief(s,'b'),/unauthorized/);
 assert.throws(()=>turnBrief(s,'a',{actorIds:['unknown']}),/invalid scene participants/);
 assert.throws(()=>turnBrief(s,'a',{scene:'combat'}),/invalid play selection/);
 s.world.gm='someone-else';
 assert.throws(()=>turnBrief(s,'a'),/unauthorized/);
});
test('an independent surrender still interrupts play and remains a live decision in the brief',()=>{
 const s=dock();
 const agency=s.actors.b.agency;
 agency.goals.push({id:'yield',targetId:'yield',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false});
 agency.routine={interval:60,nextAt:0};
 for(const [id,x] of [['a',0],['b',1]]){
  s.actors[id].combatCoordinates={location:'yard',x,y:0};
  Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});
 }
 s.targets.yield={location:'yard',progress:0,context:{actorId:'b',description:'Yield',dc:1,cost:0,seconds:1,
  uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'surrender',opponent:'a',requires:[],repeatable:true}};
 const scope={campaignId:'alpha',actorId:'a',rulesVersion:s.rulesVersion};
 const action={...scope,requestId:'one',intent:'wait',targetId:'wait-1'};
 const account={requestId:'continue',factId:'fact-quiet',text:'The river is quiet.',entityId:'dock',witnesses:{a:'saw'}};
 const {state,result}=runGmBatch(s,{...scope,expectedRevision:0,commands:[{principal:'player',intent:action.intent,requestId:action.requestId,targetId:action.targetId,options:{worldTurns:1}}],account});
 assert.equal(state.history.continue,undefined);
 assert.equal(state.world.facts['fact-quiet'],undefined);
 assert.equal(result.stop,'interruption');
 const before=JSON.stringify(state),read=turnBrief(state,'a');
 assert.equal(read.conditions.blocked,'period-not-quiet');
 assert.equal(read.conditions.surrenderOffers[0].opponent,'b');
 assert.equal(JSON.stringify(state),before);
});
test('an unusually long private portrayal keeps a pointer to the full GM read',()=>{
 const s=dock(),fact={entityId:'pilot',kind:'fact',discovery:'narrative',revision:0};
 s.world.facts['fact-pilot']={...fact,text:'Pilot steers the barge.'};
 s.world.facts['fact-motive-b']={...fact,text:'A private account. '.repeat(5000)};
 s.actors.a.knowledge.push('fact-pilot');
 const query={actorIds:['b']};
 const read=turnBrief(s,'a',query);
 assert.ok(read.privateGM.consultFullPlay.includes('people'));
 assert.equal(read.privateGM.people[0].id,'b');
 assert.doesNotMatch(JSON.stringify(read),/private account/);
 assert.equal(gmContext(s,'gm','a',{play:query}).play.people[0].portrayal.motive,s.world.facts['fact-motive-b'].text);
});

test('a named technique recalls personal proof, mandatory foundations and soft support independently',()=>{
 const s=dock(),fact='fact-crosswind';
 const opening={id:'step',name:'Crosswind',form:'evasion',skill:'footwork',seconds:120,role:'pupil',intensity:1,win:['turn'],loss:[]};
 const turn={...opening,id:'turn',name:'Twisting Return',win:[],requiresMoves:['step'],
  foundations:{mandatory:{skills:{balance:'Expert'}},supporting:{skills:{footwork:'Apprentice'}}}};
 s.world.facts[fact]={kind:'fact',entityId:'dock',discovery:'narrative',text:'Step across the boards',revision:0,
  method:{kind:'fighting',author:'b',name:'Breakwater',starts:['step'],limit:2,moves:[opening,turn]}};
 const topics=['Twisting Return'];
 s.actors.b.knowledge.push(fact);
 assert.equal(turnBrief(s,'a',{topics}).grounding.learning,undefined);
 s.actors.a.knowledge.push(fact);
 const before=JSON.stringify(s),learn=turnBrief(s,'a',{topics}).grounding.learning;
 const [movement]=learn.foundations.moves;
 assert.equal(learn.foundations.moves.length,1);
 assert.equal(movement.stage,'Unproven');
 assert.equal(movement.foundation.ready,false);
 assert.ok(movement.foundation.requirements.some(x=>x.role==='mandatory'&&x.minimum==='Expert'&&!x.met));
 assert.ok(movement.foundation.requirements.some(x=>x.kind==='moves'&&x.key==='step'&&!x.met));
 assert.ok(movement.foundation.requirements.some(x=>x.role==='supporting'&&x.key==='footwork'&&!x.met));
 assert.equal(turnBrief(s,'a',{topics:['Breakwater']}).grounding.learning.foundations.moves.length,2);
 assert.equal(turnBrief(s,'a',{topics,learning:false}).grounding.learning,undefined);
 assert.equal(turnBrief(s,'a',{exchange:'When is supper?'}).grounding.learning,undefined);
 assert.equal(JSON.stringify(s),before);
});

test('named resource skills across eight disciplines do not awaken an inactive reserve or expose a resident',()=>{
 const s=dock();
 s.aether={yard:{nature:{equilibrium:135,potential:165},density:121}};
 const before=JSON.stringify(s);
 for(const [system,skills] of Object.entries(resourceSkills))for(const name of Object.values(skills)){
  const f=turnBrief(s,'a',{topics:[name]}).grounding.learning.foundations;
  assert.deepEqual(f.resources,[{system,active:false}],name);
  assert.deepEqual(f.worldSource,{name:'Aether',density:121,equilibrium:135,potential:165,trend:'rising'});
 }
 assert.equal(JSON.stringify(s),before);
});

test('exact study quotes share the planner, keep gated work unpaid and hide unoffered targets',()=>{
 let s=know(step(liveArcaneSetup(),'ignite'));
 s=gm(s,{techniqueRequirements:{'practice-1':{learn:{mandatory:{resources:{weaving:'Apprentice'}}}}}}).state;
 for(const id of ['study-flame','study-lance'])s=step(s,id);
 const before=JSON.stringify(s),report=nativeProgressionReport(s,'a','player');
 const get=trainingTarget=>turnBrief(s,'a',{learning:{discipline:'arcane'},trainingTarget}).privateGM.training;
 const offer=report.options.find(x=>x.targetId==='fill');
 assert.ok(offer.resourceFocus.includes('circulation'));
 assert.deepEqual(get('fill'),{status:'offered',offer});
 const unmet=report.unmet.find(x=>x.targetId==='weave-1');
 assert.equal(unmet.foundation.missing[0].minimumStage,'Apprentice');
 assert.deepEqual(get('weave-1'),{status:'foundation',unmet});
 assert.deepEqual(get('cast'),get('unknown-target'));
 assert.throws(()=>get({actorId:'b'}),/invalid training target/);
 assert.throws(()=>turnBrief(s,'a',{learning:{discipline:'godhood'}}),/invalid learning/);
 assert.equal(JSON.stringify(s),before);
});

test('the current release, usable stability and demonstrated floors reach the same lesson after reload',()=>{
 const s=ready(liveArcaneSetup('SS'));s.actors.a.mana=12;
 const out=resolve(s,q(s,'cast','attempt'),'player');
 assert.equal(out.result.status,'committed');
 const n=JSON.parse(JSON.stringify(out.state)),before=JSON.stringify(n);
 const record=view(n,'a','player').resourceMastery.find(x=>x.system==='arcane');
 assert.ok(record.energy.load>0);
 const topic={exchange:'Mana circulation'};
 const lesson=turnBrief(n,'a',topic).grounding.learning.foundations;
 assert.deepEqual(lesson,compactScene(n,'a',{scene:'training',...topic}).grounding.learning.foundations);
 assert.deepEqual(lesson,gmContext(n,'gm','a',{play:topic}).play.grounding.learning.foundations);
 const [path]=lesson.resources;
 assert.deepEqual(path.energy,record.energy);assert.deepEqual(path.quality,record.quality);
 for(const row of path.skills)for(const [k,v] of Object.entries(row))assert.deepEqual(v,record.skills[row.skill][k]);
 assert.equal(JSON.stringify(n),before);
});

test('a named style counts inherited movements once and preserves independent gates across revisions',()=>{
 const s=dock();
 const move={id:'step',name:'Ripple',form:'evasion',skill:'footwork',seconds:120,role:'pupil',intensity:1,win:[],loss:[]};
 for(const [id,parent] of [['fact-school',null],['fact-edition','fact-school']]){
  s.world.facts[id]={kind:'fact',entityId:'dock',discovery:'narrative',text:'Cross the water.',revision:0,
   method:{kind:'fighting',author:'a',name:'Spring Rain',starts:['step'],limit:1,moves:[{...move}],...(parent?{parent}:{})}};
  s.actors.a.knowledge.push(id);
 }
 const read=()=>turnBrief(s,'a',{exchange:'Spring Rain'}).grounding.learning.foundations.moves;
 assert.deepEqual(read().map(x=>x.fact),['fact-edition']);
 s.world.facts['fact-edition'].method.moves[0].foundations={mandatory:{skills:{balance:'Master'}}};
 assert.deepEqual(read().map(x=>[x.fact,x.foundation.ready]),[['fact-school',true],['fact-edition',false]]);
});

test('GM creation distinguishes the eight practice vocabularies without copying any practitioner',()=>{
 const s=dock(),before=JSON.stringify(s);
 const read=development=>gmContext(s,'gm','a',{development}).development;
 const creation=read({newCharacter:true});
 assert.deepEqual(creation.disciplines,resourceSkills);
 assert.equal(creation.actorId,undefined);
 assert.equal(creation.resources,undefined);
 assert.match(creation.guide,/historicalAttainment/);
 for(const discipline of Object.keys(resourceSkills)){
  const guide=read({newCharacter:true,discipline});
  assert.deepEqual(guide.disciplines,{[discipline]:resourceSkills[discipline]});
  const existing=read({actorId:'b',discipline});
  assert.deepEqual(existing.resources,[{system:discipline,active:false,enrolled:false}]);
  assert.equal(existing.anchor,undefined);
 }
 for(const development of [null,{},[],{actorId:'absent'},{actorId:'a',newCharacter:true},{newCharacter:false},
   {newCharacter:true,discipline:'godhood'},{actorId:'b',discipline:'constructor'},{actorId:'a',stage:'Master'}])
  assert.throws(()=>read(development),/invalid character development/);
 assert.throws(()=>gmContext(s,'player','a',{development:{actorId:'b'}}),/unauthorized/);
 assert.throws(()=>turnBrief(s,'a',{development:{actorId:'b'}}),/invalid play/);
 assert.equal(JSON.stringify(s),before);
});

test('one teacher’s history and source remain private in another actor’s training brief',()=>{
 const s=liveArcaneSetup(),b=dock().actors.b;
 b.mana=0;b.location='harbour';b.knowledge.push('fact-life-b');
 const biography='The pilot spent ten seasons studying the arcane tide.';
 const out=gm(s,{actors:{b},entities:{harbour:{kind:'site',name:'Harbour',summary:'A harbour.',links:[]},
  pilot:{kind:'person',name:'Pilot',summary:'A pilot.',links:[{kind:'actor',id:'b'}]}},
  facts:{'fact-life-b':{entityId:'pilot',text:biography,kind:'fact',discovery:'narrative'}},lifecycles:{b:{ageSeconds:45*31536000}},
  arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}},
  historicalAttainment:{b:{fact:'fact-life-b',native:{arcane:{circle:0,learnedSpells:[]}},resourcePractice:{arcane:{weaving:40}}}}});
 assert.equal(out.result.status,'committed');
 const n=JSON.parse(JSON.stringify(out.state)),before=JSON.stringify(n);
 const read=()=>gmContext(n,'gm','a',{development:{actorId:'b',discipline:'arcane'}}).development;
 const d=read();
 assert.equal(d.resources[0].active,true);
 assert.equal(d.history[0].knownToSubject,true);
 assert.equal(d.history[0].knownToViewer,false);
 assert.equal(d.history[0].text,biography);
 assert.match(d.guide,/priorPractice/);
 assert.equal(d.remainingPriorHours,45*480-40);
 assert.equal(d.resources[0].practiceSource.source,'authored');
 assert.equal(d.resources[0].practiceSource.fact,'fact-life-b');
 assert.equal(d.resources[0].skills.weaving.historical,4800);
 d.resources[0].skills.weaving.practice=100000;
 assert.notEqual(read().resources[0].skills.weaving.practice,100000);
 const learner=turnBrief(n,'a',{exchange:'Teach me mana circulation.'});
 assert.equal(learner.grounding.learning.foundations.resources[0].active,false);
 assert.equal(JSON.stringify(learner.grounding).includes(biography),false);
 assert.equal(JSON.stringify(view(n,'a','player')).includes(biography),false);
 assert.equal(JSON.stringify(n),before);
 const departed=gm(n,{facts:{'fact-depart':{entityId:'pilot',kind:'fact',discovery:'narrative',text:'The pilot sets out.'}},
  npcDevelopment:{b:{fact:'fact-depart'}}});
 assert.equal(departed.result.status,'committed');
 const after=gmContext(departed.state,'gm','a',{development:{actorId:'b'}}).development;
 assert.equal(after.anchor.from,'gm-'+n.revision);
 assert.equal(after.anchor.elapsed,0);
 assert.equal(after.anchor.fact,'fact-depart');
 assert.deepEqual(after.resources,read().resources);
});

test('a teaching exchange points the GM to separate records without appending a teacher profile',()=>{
 const s=dock(),query={actorIds:['b'],topics:['Training my footwork']};
 s.world.facts['fact-pilot']={kind:'fact',entityId:'pilot',discovery:'narrative',text:'Pilot is at the dock.',revision:0};
 s.actors.a.knowledge.push('fact-pilot');
 const lesson=turnBrief(s,'a',query);
 assert.match(lesson.privateGM.developmentGuide,/development.actorId/);
 assert.equal(lesson.privateGM.developmentGuide,gmContext(s,'gm','a',{play:query}).play.developmentGuide);
 assert.equal(lesson.grounding.developmentGuide,undefined);
 assert.match(turnBrief(s,'a',{actorIds:[],topics:['Find a teacher']}).privateGM.developmentGuide,/development.newCharacter/);
 assert.equal(turnBrief(s,'a',{actorIds:['b'],topics:['Where is the boat?']}).privateGM.developmentGuide,undefined);
});
