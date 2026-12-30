import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withCalendarHistory,socialHistory,checkHistory,partyHistory} from './campaign-history.mjs';
import {currentFixture,resolveCurrent,decodeCurrent,validate} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateGodhoodLaw,withGodhoodProgressionDifficulty,withMiddleGodhood,withAdvancedGodhood,
 withApexGodhood,withGodhoodIdentity,withGodhoodRefinement} from './godhood.mjs';

// These two inhabitants compete for the same finite essence. The third
// has a one-off appointment with one of them, taking both off the clock.
function spring(){
 const s=currentFixture('calendar-spring');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 const law='sky',location='heavens',actors={},divinities={},divineFirmamentEnroll={};
 for(const id of ['caller','dawn','dusk']){
  const caller=id==='caller';
  actors[id]={controller:'world',location,mana:100,attribute:26,proficiency:3,knowledge:['fact-well'],
   living:{...ordinaryHuman(id),origin:'divine'},agency:{
    personality:{ambition:60,diligence:65,caution:35,compassion:55,sociability:60},
    relationships:{},shareable:[],consents:[],carePolicy:'open',memory:[],routine:{interval:30,nextAt:caller?60:0},
    goals:[{id:'task',priority:90,done:false,...(caller?
     {intent:'interact',targetId:'meeting',motive:'duty',repeat:false}:
     {intent:'cultivate-godhood',targetId:'draw',motive:'growth',repeat:true})}]}};
  divinities[id]={origin:'traditional'};
  if(!caller)divineFirmamentEnroll[id]={law,talent:{group:'divine',disciplines:['godhood'],profile:'A'},focus:'affinity'};
 }
 actors.caller.agency.goals.push({id:'look',intent:'attempt',targetId:'inspect',motive:'duty',priority:1,repeat:false,done:false});
 const full=withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))));
 const inputs={actors,divinities,divineFirmamentEnroll,
  entities:{well:{kind:'divine-source',name:'Well',summary:'A shared spring.',links:[]}},
  facts:{'fact-well':{entityId:'well',kind:'fact',discovery:'narrative',text:'The spring is finite.'}},
  divineFirmamentLaws:{[law]:withGodhoodProgressionDifficulty(full,'high')},
  divineEssenceSources:{well:{law,location,fact:'fact-well',capacity:52}},
  targets:{
   inspect:{location,progress:0,context:{actorId:'caller',description:'Inspect the gate',seconds:30,
    cost:0,uses:1,requiresKnowledge:[],successFacts:[],dc:14,check:{skill:'observation',effort:'none'}}},
   meeting:{location,progress:0,social:{npc:'dawn',kind:'greet',seconds:60}},
   draw:{location,progress:0,godhood:{law,kind:'draw-essence',seconds:30,dc:1,subject:'well',amount:5}}
  }};
 const out=resolveCurrent(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'found',intent:'gm-register',inputs},'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 return out.state;
}

function wait(s,seconds){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'skip-'+s.revision,intent:'wait',targetId:'wait-'+(seconds>3600?'period-':'')+seconds,actorId:'a'};
 const options={worldTurns:1,maxSeconds:seconds};
 const out=lockedGameplayOperation(s,q,'player',options);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 validate(out.state);
 return out.state;
}

// At 120 seconds the conversation and a draw finish together. At 601
// one refinement settles while the other still has 29 seconds of work.
// Cutting there changes the player wait request, but the internal clock
// already had that boundary. Even receipt IDs and private memories agree.
test('a saved mid-refinement cut preserves competing draws, ties and the exact NPC journal',()=>{
 const initial=spring(),before=structuredClone(initial);
 const whole=wait(initial,4000),part=wait(initial,601);
 assert.deepEqual(initial,before);
 const pending=part.actors.dusk.agency.routine.pending;
 assert.equal(pending.startedAt,510);
 assert.equal(pending.through,601);
 const resumed=wait(decodeCurrent(JSON.stringify(part),part.campaignId),3399);
 const {history,...world}=whole,{history:continued,...later}=resumed;
 assert.deepEqual(later,world);
 const routine=rows=>Object.entries(rows).filter(([,entry])=>entry.result.npcAction);
 const events=routine(history);
 assert.deepEqual(routine(continued),events);
 const actions=events.map(([,entry])=>entry.result);
 assert.equal(actions.length,27);
 assert.deepEqual(actions.filter(r=>r.concurrent.completedAt===120).map(r=>r.npcAction.targetId),['meeting','draw']);
 assert.equal(actions.filter(r=>r.check).length,1);
 assert.notEqual(whole.rng,initial.rng);
 assert.equal(whole.divineEssenceSources.well.remaining,0);
 const draws=actions.filter(r=>r.godhood?.kind==='draw-essence');
 assert.deepEqual(draws.map(r=>r.godhood.deuGained),[...Array(10).fill(5),2]);
 assert.deepEqual(whole.divineFirmaments.dawn.alignment,[400]);
 assert.deepEqual(whole.divineFirmaments.dusk.alignment,[432]);
 assert.equal(whole.time,4000);
});

test('calendar history preserves numeric opening order and releases both journals even on failure',()=>{
 const record=id=>({result:{social:{party:id},check:{id}}});
 const start={history:{older:record(1),quiet:{result:{}}}},draft=structuredClone(start);
 assert.throws(()=>withCalendarHistory(start,append=>{
  draft.history['5']=record(2);
  append(draft,'5');
  draft.history['routine-3']=record(3);
  append(draft,'routine-3');
  assert.deepEqual(partyHistory(draft).map(([key])=>key),['5','older','routine-3']);
  assert.deepEqual(checkHistory({...draft}).map(h=>h.result.check.id),[2,1,3]);
  assert.deepEqual(socialHistory(start),[start.history.older]);
  throw new Error('interrupted');
 }),/interrupted/);
 for(const state of [start,draft]){
  state.history.later=record(4);
  assert.equal(checkHistory(state).at(-1),state.history.later);
  assert.deepEqual(socialHistory(state),Object.values(state.history));
 }
});
