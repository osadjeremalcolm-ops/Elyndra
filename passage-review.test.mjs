import test from 'node:test';
import assert from 'node:assert/strict';
import {passageReview} from './passage-review.mjs';

const record=(revision,data)=>({result:{status:'committed',revision,success:true,elapsed:10,...data}});
function sleep(){
 const worldEvents=[{id:'festival',status:'open'}],machinery=[{site:'mill',outcome:'produced'}];
 return {revision:12,history:{
  before:record(1,{death:{}}),
  rest:record(2,{waiting:{seconds:10,passageSeconds:20},worldEvents,machinery,
   gameplayActivity:{steps:['rest'],endRevision:9,maxSeconds:60,elapsed:20,stop:'review'}}),
  study:{...record(3,{npcAction:{intent:'study'},arcaneCultivation:{kind:'study-principle'},
    sustained:{sessions:15,requested:20}}),encounterAction:{actorId:'mage',intent:'study'}},
  '12':record(4,{waiting:{seconds:10},worldEvents,machinery}),
  offer:record(5,{npcAction:{intent:'alliance'},political:{kind:'ratify-treaty',status:'active'},
    worldEvents:[{id:'other',status:'resolved'}]}),
  work:record(6,{npcAction:{intent:'craft'},currencyUnit:'copper',
    occupation:{actorId:'smith',coinDelta:12,newSpecialisations:['beast-forging']}}),
  spend:record(7,{npcAction:{intent:'buy'},currencyUnit:'copper',inventory:{coinDelta:-3}}),
  talk:record(8,{npcAction:{intent:'invite'},social:{npcId:'smith',dialogue:{speaker:'mage',utterance:'secret'},outcome:'refused'}}),
  failed:record(9,{npcAction:{intent:'study'},success:false,check:{actorId:'mage'}}),
  later:record(10,{death:{}})}};
}
test('exact elapsed, folded tick effects once, distinct choices, deltas and evidence',()=>{
 const s=sleep(),before=structuredClone(s),r=passageReview(s,'player','rest',['mage','smith']);
 assert.deepEqual(s,before);
 assert.deepEqual([r.gmOnly,r.startRevision,r.endRevision,r.elapsed,r.remaining,r.stop],[true,2,9,20,40,'review']);
 assert.deepEqual(r.totals,{receipts:8,actions:7,sessions:15,failed:1,playerActions:1,npcActions:6,
  unattributed:2,passageCuts:1,sustainedActions:1,milestones:1,worldEvents:2,machinery:1});
 assert.equal(r.systems.death,undefined);
 assert.equal(r.systems.political,1);
 assert.equal(r.systems.social,1);
 assert.equal(r.choices[0].actions,2);
 assert.equal(r.choices[0].sessions,15);
 assert.deepEqual(r.economy,[{unit:'copper',credits:12,debits:3,net:9,requestId:'work'}]);
 assert.equal(r.highlights.find(x=>x.category==='milestone').specialisation,'beast-forging');
 assert.deepEqual(r.people.map(x=>x.actions),[1,3,1]);
 assert.deepEqual(r.people[1].rows.map(x=>x.requestId),['talk','failed']);
 assert.ok(!JSON.stringify(r).includes('secret'));
 s.actors={mage:{location:'elsewhere'}};s.history.later.result.success=false;
 assert.deepEqual(passageReview(JSON.parse(JSON.stringify(s)),'player','rest',['mage','smith']),r);
});
test('single span excludes concurrent time and preserves distinct player steps',()=>{
 const history={go:record(1,{gameplaySpan:{endRevision:2}}),
  act:record(2,{concurrent:{worldElapsed:0},npcAction:{intent:'wait'}})};
 const r=passageReview({history},'a','go');
 assert.equal(r.elapsed,10);
 assert.equal(r.remaining,undefined);
 delete history.go.result.gameplaySpan;
 history.go.result.gameplayActivity={steps:['go','next'],endRevision:3,elapsed:20};
 history.next=record(3,{waiting:{seconds:10}});
 const review=passageReview({history},'a','go',Array.from({length:30},(_,i)=>'npc'+i));
 assert.equal(review.people.length,9);
 assert.equal(review.people[0].actions,2);
 assert.equal(review.totals.passageCuts,0);
});
test('missing, partial, mismatched or ambiguous spans never fall back to the present',()=>{
 for(const change of [
  h=>delete h.rest.result.gameplayActivity,h=>delete h.spend,h=>h.talk.result.status='rejected',
  h=>h.rest.result.gameplaySpan={endRevision:9},h=>h.later.result.revision=3,
  h=>h.rest.result.gameplayActivity.steps.push('later'),h=>h.rest.passage={viewer:'other'},
  h=>h.rest.result.gameplayActivity.endRevision=99999999]){
  const s=sleep();change(s.history);
  assert.equal(passageReview(s,'player','rest'),undefined);
 }
});
