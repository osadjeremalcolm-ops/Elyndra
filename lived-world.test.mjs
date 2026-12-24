import {test} from 'node:test';
import assert from 'node:assert/strict';
import {livedWorld} from './lived-world.mjs';
import {currentFixture} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {compactScene,runGmBatch} from './gm-turn.mjs';
import {inspectSceneState} from './gameplay.mjs';

function ward(){
 const s={actors:{a:{location:'ford',knowledge:[]}},world:{entities:{},facts:{}}};
 function entity(id,kind,place,actor){
  const links=[];
  if(place)links.push({kind:'entity',id:place});
  if(actor)links.push({kind:'actor',id:actor});
  s.world.entities[id]={kind,links};
 }
 function note(id,entityId,text,extra={}){
  s.world.facts[id]={id,entityId,kind:'fact',discovery:'narrative',text,revision:s.actors.a.knowledge.length,...extra};
  s.actors.a.knowledge.push(id);
 }
 entity('reed','kingdom');
 entity('ford','city','reed');
 entity('port','city','reed');
 entity('moth','spirit','ford','b');
 entity('far','rift','port');
 entity('boatmen','guild','ford');
 entity('fletcher','person','ford','c');
 entity('self','person','ford','a');
 function read(topic='',people=[],recent=[]){
  const facts=[];
  const result=livedWorld(s,'a',{known:s.actors.a.knowledge.map(k=>s.world.facts[k]),people,topic,recent,include:f=>facts.push(f.id)});
  assert.deepEqual(facts,result?.context.map(r=>r.fact)??[]);
  return result;
 }
 return {s,note,read,entity};
}

test('local concerns and a related trade survive quiet dialogue and a long interruption',()=>{
 const {s,note,read}=ward();
 note('river','moth','She refuses to leave the old ferry while her brood feeds.');
 note('trade','boatmen','Ferry crews pay a Runic worker to renew the signs each spring.');
 note('account','reed','A ballad about a gate into the divine realm.');
 for(let i=0;i<20;i++)note('parcel-'+i,'ford','A parcel arrived.');
 const before=JSON.stringify(s),brief=read();
 assert.deepEqual(brief.context.map(x=>[x.fact,x.facet]),[['river','spirit'],['trade','institution']]);
 assert.deepEqual(brief,read());
 assert.equal(JSON.stringify(s),before);
 assert.equal(read('sing the ballad').context[0].facet,'telling');
});

test('a disclosed teacher and a civic consequence coexist without granting a power or a witness',()=>{
 const {s,note,read}=ward();
 note('signs','fletcher','Bea reached External Force after a career making arrows.');
 note('market','ford','Arcane practitioners offer schools a night market in illusion.');
 note('stale','fletcher','Bea used a spell at the market last year.',{sceneAt:0});
 note('private','self','I imagine my own divine manifestation.');
 s.actors.c={location:'ford',knowledge:['signs','secret']};
 s.world.facts.secret={id:'secret',entityId:'fletcher',text:'Bea has a hidden spell.'};
 const r=read('Practise with Bea',[{id:'c'}]);
 assert.deepEqual(r.context.map(x=>[x.fact,x.origin]),[['signs','cast'],['market','local']]);
 assert.equal(read('market stalls').context[0].fact,'market');
 assert.doesNotMatch(JSON.stringify(r),/secret|stale|private|hidden spell/);
});

test('knowledge and locality both bound recall, even for requests naming a hidden subject',()=>{
 const {s,note,read}=ward();
 assert.equal(read(),undefined);
 note('portal','far','The far port houses a rift and a guild of gate pilots.');
 note('doubt','ford','The baker keeps a dragon.',{kind:'rumour'});
 note('faith','ford','Our gods walk beside us.',{kind:'belief'});
 note('anon','moth','A voice in the reeds.');
 s.spirits={b:{fact:'meeting'}};
 assert.equal(read('rift dragon gods spirit'),undefined);
 note('meeting','moth','A winged figure looks after the reeds.');
 assert.equal(read().context[0].fact,'meeting');
 s.actors.a.location='port';
 assert.deepEqual(read().context.map(x=>x.fact),['portal']);
});

test('typed native sites need no magic words and local records stay bounded',()=>{
 const {entity,note,read}=ward();
 entity('threshold','rift','ford');
 note('flood','threshold','Three boats were lost when the water ran uphill.');
 for(let i=0;i<20;i++)note('market-'+i,'ford','Carters grumble about the cost of runes on the market boats.');
 note('fair','reed','A tournament song tells of a serpent that swallowed a dragon.');
 const {context}=read(['water','boats']);
 assert.equal(context[0].fact,'flood');
 assert.equal(context.length,2);
});

test('a change of subject favours local practice over manuals and incidental named bystanders',()=>{
 const {s,note,read}=ward();
 s.actors.a.living={name:'Pip'};
 note('manual','ford','The River Within describes the hidden meridians.',{discovery:'resolved'});
 note('trade','ford','Carts and carriers use the streets below the spatial portals.');
 note('display','ford','Pip watched the public demonstration of a bow that fired Arcane arrows.');
 note('private','fletcher','Pip and Lark watched Bea discuss a planned sword spell.');
 note('boatman','fletcher','Bea was a ferry pilot before learning to use mana.');
 const people=[{id:'c',name:'Bea'},{id:'d',name:'Lark'}];
 const recent=[{text:'Lark missed the bow shooting the arrows.'}];
 const crossing=read('Take the ferry over the river.',people,recent);
 assert.deepEqual(crossing.context.map(x=>x.fact),['trade']);
 assert.equal(crossing.context[0].activity,'travel');
 assert.equal(read('What happened to Lark?',people,recent).context[0].fact,'display');
});

test('a GM batch and a fresh scene retain local evidence without altering player knowledge',()=>{
 const s=currentFixture('neighbourhood');
 s.world=emptyWorld('gm');
 const gm=(requestId,intent,inputs)=>({principal:'gm',action:{campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId,intent,inputs}});
 const fact=text=>({entityId:'yard',kind:'fact',discovery:'narrative',text});
 const inputs={entities:{yard:{kind:'site',name:'Boatyard',summary:'Under the bridge',links:[]}},facts:{
  'fact-cranes':fact('Arcane cranes are scarce. Guild clerks rent the hand winches first.'),
  'fact-hidden':fact('A hidden shrine under the winch houses a sleeping dragon.'),
  'fact-scene':{...fact('The foreman asks who took the last winch.'),scene:true}
 }};
 const {state,result}=runGmBatch(s,{campaignId:s.campaignId,expectedRevision:s.revision,actorId:'a',steps:[
  gm('yard-register','gm-register',inputs),gm('yard-view','gm-reveal',{actorId:'a',facts:['fact-cranes','fact-scene']})
 ]});
 assert.equal(result.stop,'complete');
 const loaded=JSON.parse(JSON.stringify(state)),before=JSON.stringify(loaded);
 const {grounding}=compactScene(loaded,'a');
 assert.deepEqual(grounding.world,result.grounding.world);
 assert.deepEqual(grounding.world.context.map(x=>x.fact),['fact-cranes']);
 assert.ok(grounding.facts.some(f=>f.id==='fact-cranes'));
 assert.doesNotMatch(JSON.stringify(grounding),/hidden|dragon/);
 assert.equal(inspectSceneState(loaded,'player','a',{}).grounding,undefined);
 assert.equal(JSON.stringify(loaded),before);
});
