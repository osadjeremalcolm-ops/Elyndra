import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {focusedRecall,turnBrief} from './turn-brief.mjs';
import {runGmBatch} from './gm-turn.mjs';

function pier(){
 const s=currentFixture('alpha');
 s.world=emptyWorld('gm');
 s.world.entities.pier={kind:'site',name:'Pier',summary:'The old pier.',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Traveller');
 const note=(k,text,holders,extra={})=>{
  const id='fact-'+k;
  s.world.facts[id]={entityId:'pier',text,kind:'fact',discovery:'narrative',revision:0,...extra};
  for(const actor of holders)s.actors[actor].knowledge.push(id);
 };
 for(const [id,name] of [['b','Mira'],['c','Emil'],['d','Sam']]){
  s.actors[id]={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,
   knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:50,
    compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  s.world.entities[id]={kind:'person',name,summary:'Pilot',links:[{kind:'actor',id}],revision:0};
  if(id!=='d')note(id,name+' works at the pier.','a'+id,{entityId:id});
 }
 note('wall','Large scroll. '.repeat(500),'ab');
 note('ink','Mira gave leave to quote one line. Keep the signature private.','ab',{sceneAt:0});
 note('late','Mira withdrew that leave.','a');
 note('secret','The captain’s hidden account.','b');
 note('unearned','A guessed outcome.','',{discovery:'resolved'});
 note('third','Rumoured to be at the café.','ac',{kind:'rumour'});
 for(let i=0;i<12;i++)note('crate-'+i,'More crates of wool.','a');
 validate(s);
 return s;
}

test('one lookup keeps complete known accounts, holder scope and source kinds, without amending the ordinary brief',()=>{
 const s=pier(),opening=JSON.stringify(s),actorIds=['b','c'];
 const opts={ids:['fact-ink','fact-missing','fact-secret','fact-unearned'],queries:['cafe\u0301','leave','FACT-INK']};
 const direct=focusedRecall(s,'a',{...opts,actorIds});
 const full=turnBrief(s,'a',{actorIds,lookup:opts});
 assert.deepEqual(full.privateGM.lookup,direct);
 delete full.privateGM.lookup;
 assert.deepEqual(full,turnBrief(s,'a',{actorIds}));
 assert.deepEqual(direct.unavailable,['fact-missing','fact-secret','fact-unearned']);
 assert.equal(direct.facts.length,3);
 const [first,third,late]=direct.facts;
 assert.deepEqual(first,{id:'fact-ink',...s.world.facts['fact-ink'],knownBy:['a','b']});
 assert.equal(third.kind,'rumour');assert.deepEqual(third.knownBy,['a','c']);
 assert.deepEqual(late.knownBy,['a']);
 assert.doesNotMatch(JSON.stringify(direct),/hidden account|guessed outcome/);
 assert.equal(JSON.stringify(s),opening);
});

test('requests share the budget fairly and return handles instead of truncated records',()=>{
 const s=pier();
 const direct=focusedRecall(s,'a',{ids:['fact-wall'],queries:['crates','signature'],limit:2,budget:110});
 assert.deepEqual(direct.facts.map(x=>x.id),['fact-crate-11','fact-ink']);
 assert.equal(direct.moreFacts[0],'fact-wall');
 assert.equal(direct.remaining,12);
 assert.equal(direct.facts[1].text,s.world.facts['fact-ink'].text);
 assert.deepEqual(focusedRecall(s,'a',{ids:['fact-ink'],budget:10}).moreFacts,['fact-ink']);
 assert.equal(focusedRecall(s,'a',{ids:['fact-wall'],budget:8000}).facts[0].text,s.world.facts['fact-wall'].text);
});

test('a speaker can use only shared evidence and actual dialogue with the viewpoint, even across reload',()=>{
 const s=pier();
 const commands=['b','c'].map(npc=>{
  const targetId='welcome-'+npc;
  s.targets[targetId]={location:'yard',progress:0,social:{npc,kind:'greet',seconds:60}};
  return {principal:'player',requestId:'greet-'+npc,targetId,intent:'interact',inputs:{purpose:'converse',
   utterance:npc==='b'?'Draw the amber sail.':'Draw the scarlet sail.'},options:{worldTurns:0}};
 });
 const {result,state}=runGmBatch(s,{campaignId:'alpha',rulesVersion:s.rulesVersion,actorId:'a',expectedRevision:0,commands});
 assert.equal(result.stop,'complete');
 const q={speakerId:'b',actorIds:['c'],ids:['fact-late','fact-secret'],queries:['sail','leave']};
 for(const n of [state,JSON.parse(JSON.stringify(state))]){
  const r=focusedRecall(n,'a',q);
  assert.deepEqual(r.unavailable,['fact-late','fact-secret']);
  assert.deepEqual(r.facts.map(f=>f.id),['fact-ink']);
  assert.deepEqual(r.facts[0].knownBy,['a','b']);
  assert.equal(r.dialogue.length,1);assert.equal(r.dialogue[0].utterance,'Draw the amber sail.');
  assert.equal(r.dialogue[0].reply,n.history['greet-b'].result.social.dialogue.reply);
  assert.doesNotMatch(JSON.stringify(r),/scarlet|withdrew|captain/);
  const tiny=focusedRecall(n,'a',{...q,budget:1});
  assert.equal(tiny.dialogue.length,0);assert.deepEqual(tiny.moreDialogue,[n.history['greet-b'].result.revision]);
 }
});

test('reject unknown, undisclosed or distant speakers and malformed scopes before returning anything',()=>{
 const s=pier(),q={queries:['Mira']};s.actors.c.location='road';
 for(const x of [null,[],{},false,'text',{ids:['constructor']},{queries:[' ']},{...q,actorIds:['d']},{...q,actorIds:['b','b']},
  {...q,speakerId:'c'},{...q,speakerId:'unknown'},{...q,limit:33},{...q,budget:12001},{...q,allowPrivate:true}])
  assert.throws(()=>focusedRecall(s,'a',x),/invalid/);
 for(const x of [undefined,'b','constructor','unknown'])assert.throws(()=>focusedRecall(s,x,q),/unauthorized/);
 s.world.gm='other';assert.throws(()=>focusedRecall(s,'a',q),/unauthorized/);
 s.world.gm='gm';s.embodiedAscension=false;assert.throws(()=>focusedRecall(s,'a',q),/legacy/);
});
