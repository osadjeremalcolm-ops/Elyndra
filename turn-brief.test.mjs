import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {gmContext,emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {runGmBatch} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';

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
