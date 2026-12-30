import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validationView,calendarTargetView,targetsAt,targetEntries,targetValues,withPreviewTarget} from './validation-targets.mjs';
import {familyDependents} from './families.mjs';
import {activeControl} from './combat.mjs';
import {regionAt} from './world-scope.mjs';
import {actionDraft,withCalendarHistory,socialHistory,checkHistory,partyHistory} from './campaign-history.mjs';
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

test('shared candidates preserve private family knowledge, current holds and geography across reads',()=>{
 const person=name=>({location:'yard',knowledge:[],living:ordinaryHuman(name),combatCoordinates:{x:0,y:0}});
 const s={time:4,targets:{hello:{location:'yard',social:{kind:'greet',npc:'child'}}},
  actors:{first:person('First'),second:person('Second'),child:person('Child')},
  worldScopes:{north:{kind:'region',locations:['yard']},south:{kind:'region',locations:[]}},
  lifecycles:{child:{ageSeconds:0,registeredAt:0}},
  kinship:{child:{fact:'birth',parents:['first','second'],parentFacts:{second:'parentage'},
   caregivers:{first:{kind:'guardian',fact:'care'}}}}};
 s.actors.first.knowledge=['birth','care'];
 s.actors.second.knowledge=['birth'];
 s.actors.second.combatHold={holder:'first',until:5};
 const view=validationView(s);
 assert.equal(regionAt(view,'yard'),'north');
 assert.equal(activeControl(view,'first').victim,'second');
 assert.equal(activeControl(view,'second').role,'held');
 assert.deepEqual(familyDependents(view,'first'),familyDependents(s,'first'));
 assert.deepEqual(familyDependents(view,'first').map(x=>x.supportTarget),['hello']);
 assert.deepEqual(familyDependents(view,'second'),[]);
 s.time=5;
 s.actors.second.knowledge.push('parentage');
 s.worldScopes.south.locations.push(s.worldScopes.north.locations.pop());
 const next=validationView(s);
 assert.equal(regionAt(next,'yard'),'south');
 assert.equal(activeControl(next,'first'),null);
 assert.equal(familyDependents(next,'second').length,1);
});

test('calendar groups follow live uses, replacements, registrations, travel and changes of kind',()=>{
 const read=calendarTargetView(),stall=uses=>({location:'mill',goods:{uses}});
 const s={targets:{one:stall(2),two:stall(1)}};
 function check(){
  const v=read(s);
  assert.deepEqual(targetEntries(v),Object.entries(s.targets));
  for(const field of ['goods','context']){
   const pairs=Object.entries(s.targets).filter(([,t])=>t[field]);
   assert.deepEqual(targetEntries(v,field),pairs);
   assert.deepEqual(targetValues(v,field),pairs.map(([,t])=>t));
   for(const site of ['mill','dock']){
    const local=targetsAt(v,site,field);
    assert.deepEqual(local,pairs.filter(([,t])=>t.location===site));
    for(const [id,t] of local)assert.equal(t,s.targets[id]);
   }
  }
  withPreviewTarget(v,'possible',stall(1),preview=>{
   assert.equal(preview.targets.one,s.targets.one);
   assert.equal(preview.targets.possible.goods.uses,1);
   assert.equal(preview.targets.failed,undefined);
  });
  assert.equal(s.targets.possible,undefined);
  return v;
 }
 const first=check();
 assert.throws(()=>withPreviewTarget(first,'failed',stall(1),()=>{throw Error('blocked');}),/blocked/);
 s.targets.one=stall(0);
 check();
 s.targets.two.location='dock';
 check();
 s.targets[3]=stall(3);
 check();
 delete s.targets.one.goods;
 s.targets.one.context={uses:4};
 check();
 delete s.targets.two;
 s.targets.other=stall(5);
 check();
 s.targets=structuredClone(s.targets);
 check();
});

test('quiet settlements preserve prior stocks, wear, gear, money and practice and fully copy a new day',()=>{
 const s={history:{},actors:{a:{knowledge:[]}},targets:{'wait-60':{context:{}}},
  goods:{items:{},recipes:{},stocks:{a:{oil:1},b:{oil:2}},wear:{a:{boots:2}},equipment:{a:{feet:'boots'}}},
  martial:{a:{training:{flesh:5}}},economy:{balances:{a:4,b:7}},civilianSettlements:{mill:{resident:2}}};
 const before=structuredClone(s);
 const n=actionDraft(s,'routine-2',{actorId:'a',targetId:'study',simple:true});
 n.goods.stocks.b.oil--;n.goods.wear.a.boots--;delete n.goods.equipment.a.feet;
 n.economy.balances.a--;n.martial.a.training.flesh++;
 assert.deepEqual(s,before);
 const dawn=actionDraft(s,'passage-3',{actorId:'a',targetId:'wait-60',simple:false});
 dawn.civilianSettlements.mill.resident++;
 assert.deepEqual(s,before);
});
