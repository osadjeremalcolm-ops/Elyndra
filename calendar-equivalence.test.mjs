import {socialObligations} from './dialogue.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validationView,calendarTargetView,observeTargetWrites,targetsOfKindsAt,targetsAt,targetEntries,targetValues,withPreviewTarget} from './validation-targets.mjs';
import {experience,trainingEvidence,recordPractice} from './skill-practice.mjs';
import {missingDemonstrations} from './professions.mjs';
import {familyDependents} from './families.mjs';
import {activeControl,reconcileControl,surrenderOffers} from './combat.mjs';
import {completionQueue} from './world-routines.mjs';
import {regionAt} from './world-scope.mjs';
import {actionDraft,finishDraft,withCalendarHistory,calendarChecks,demonstrationHistory,socialHistory,checkHistory,partyHistory} from './campaign-history.mjs';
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
 n.actors.a.knowledge.push('mill');
 n.goods.stocks.b.oil--;n.goods.wear.a.boots--;delete n.goods.equipment.a.feet;
 n.economy.balances.a--;n.martial.a.training.flesh++;
 assert.deepEqual(s,before);
 const dawn=actionDraft(s,'passage-3',{actorId:'a',targetId:'wait-60',simple:false});
 dawn.civilianSettlements.mill.resident++;
 assert.deepEqual(s,before);
});
test('shift settlement keeps payroll, firm obligations, career evidence and stock independent',()=>{
 const mobility={people:{a:{saved:2}},work:{experience:{a:1},posts:{}}};
 const s={history:{},actors:{a:{}},targets:{mill:{profession:{}}},
  goods:{stocks:{mill:{grain:6}}},organisations:{mill:{members:[]}},
  economy:{balances:{a:4,mill:8},circulation:{enterprises:{mobility,firms:{mill:{interest:'0'}}}}}};
 const before=structuredClone(s);
 const n=actionDraft(s,'shift-2',{actorId:'a',targetId:'mill'});
 const registry=n.economy.circulation.enterprises;
 n.goods.stocks.mill.grain--;n.organisations.mill.members.push('a');
 n.economy.balances.a++;n.economy.balances.mill--;
 registry.mobility.work.experience.a++;registry.firms.mill.interest='1';
 assert.deepEqual(s,before);
});

test('private cuts repair copied offers and indirect registrations without visiting unrelated rows',()=>{
 const read=calendarTargetView(),site='quay';
 let visits=0;
 const offer=uses=>({location:site,goods:{uses}});
 const s={targets:{a:offer(2),b:{...offer(1),social:{}},c:{location:site,social:{}}}};
 Object.defineProperty(s.targets.c,'other',{get(){visits++;return 3;},enumerable:true});
 const group=v=>targetsOfKindsAt(v,site,'goods','social').map(([id])=>id);
 const first=read(s);
 assert.deepEqual(group(first),['a','b','c']);
 withPreviewTarget(first,'tmp',offer(1),()=>{});
 const cut=(id,change)=>{
  const writes=new Set();
  s.targets[id]=structuredClone(s.targets[id]);
  const finish=observeTargetWrites(s,id,writes);
  try{change(s.targets);}finally{finish();}
  return read(s,writes);
 };
 visits=0;
 const v=cut('a',t=>t.a.goods.uses--);
 assert.equal(targetsAt(v,site,'goods')[0][1],s.targets.a);
 assert.equal(targetValues(v,'goods')[0].goods.uses,1);
 assert.equal(visits,0);
 withPreviewTarget(v,'tmp',offer(1),preview=>assert.equal(preview.targets.a,s.targets.a));
 assert.deepEqual(group(cut('b',t=>{t.b.location='hill';t.new=offer(2);t[3]=offer(1);})),['3','a','c','new']);
 assert.deepEqual(group(cut('a',t=>{delete t.a;t.a=offer(0);})),['3','c','new','a']);
 assert.deepEqual(group(cut('a',t=>{delete t.a.goods;t.a.context={};t.b=offer(5);})),['3','b','c','new']);
 assert.deepEqual(structuredClone(s),JSON.parse(JSON.stringify(s)));
});

test('personal practice sees only completed work, both sides, past lessons and detached drafts',()=>{
 const check=(actorId,skill,outcome='win')=>({actorId,skill,outcome});
 const receipt=(actor,skill,outcome)=>({result:{roll:10,dc:11,total:13,elapsed:60,success:true,check:check(actor,skill,outcome)}});
 const s={actors:{a:{},b:{},c:{}},targets:{old:{context:{actorId:'b'}}},history:{
  one:{...receipt('a','blade','loss'),resistance:check('b','guard')},
  two:{priorPractice:{targetId:'old',skill:'footwork',personalDc:15},result:{roll:9,total:12,dc:8,elapsed:60}},
  three:{result:{combat:{fighting:check('a','balance')},elapsed:2,roll:12,total:14,dc:12,success:true}},
  four:{result:{combat:{fighting:check('a','balance')},elapsed:2,roll:12,total:28,dc:10,success:true}},
  five:{result:{roll:null,elapsed:30,check:check('a','blade')}}
 }};
 for(let i=0;i<200;i++)s.history['other-'+i]=receipt('c','archery');
 const raw=structuredClone(s);
 withCalendarHistory(s,append=>{
  const compare=state=>{
   const direct=structuredClone(state);
   for(const id of Object.keys(state.actors))assert.deepEqual(experience(state,id),experience(direct,id));
  };
  compare(s);
  assert.equal(calendarChecks(s,'b').length,2);
  assert.equal(trainingEvidence(s,'a','balance').count,2);
  assert.equal(trainingEvidence(s,'b','footwork').count,1);
  assert.equal(trainingEvidence(s,'b','guard').count,2);
  const d=structuredClone(s);
  d.history[2]=receipt('a','balance');append(d,'2');
  compare(d);
  const practice=experience(d,'a');practice[0].successes=100;
  compare(d);
  const next=receipt('a','blade');
  recordPractice(d,next.result.check,true);
  assert.equal(trainingEvidence(d,'a','blade').count,1);
  d.history['routine-3']=next;append(d,'routine-3');
  assert.equal(trainingEvidence(d,'a','blade').count,3);
  assert.equal(trainingEvidence(s,'a','blade').count,1);
  assert.equal(next.result.check.learning.practice,3);
  d.history.job={result:{status:'committed',success:true,occupation:{actorId:'b',profession:'smith',targetId:'forge'}}};
  append(d,'job');
  d.history.discovery={result:{status:'committed',success:true,discovery:{practice:{actorId:'a',profession:'smith',targetId:'study'}}}};
  append(d,'discovery');
  assert.deepEqual(demonstrationHistory(d,'a'),[d.history.discovery]);
  assert.equal(demonstrationHistory(d).length,2);
  assert.deepEqual([...missingDemonstrations(d,'a','smith',['forge','study'])],['forge']);
  compare(d);
 });
 assert.deepEqual(s,raw);
 assert.equal(calendarChecks(s,'a'),undefined);
});
test('local training isolates institutional standing and old practitioner evidence',()=>{
 const mark={earned:2},s={history:{},actors:{a:{memory:[mark,mark],knowledge:['branch']}},
  targets:{study:{location:'hall',progress:0,affiliation:{id:'guild'},arcane:{kind:'study-principle'}}},
  organisations:{guild:{members:{a:{standing:5}},objectives:{first:{progress:1}}}},
  goods:{items:{},recipes:{},stocks:{a:{oil:2}}},arcane:{a:{opened:['base']}}};
 const before=structuredClone(s),prior=s.targets.study;
 const n=actionDraft(s,'lesson-2',{actorId:'a',targetId:'study'});
 const office=n.organisations.guild;
 office.members.a.standing++;office.objectives.first.progress++;
 n.actors.a.memory[0].earned++;n.actors.a.knowledge.push('second');
 n.arcane.a.opened.push('next');n.goods.stocks.a.oil--;
 assert.equal(n.actors.a.memory[1].earned,3);
 assert.notEqual(n.targets.study,prior);
 assert.deepEqual(s,before);
});

test('the next finish survives earlier interruptions, tied jobs and new work scheduled between events',()=>{
 const q=completionQueue(),expected=new Map();
 function schedule(time,actor){
  q.schedule(time,actor);
  if(!expected.has(time))expected.set(time,[]);
  expected.get(time).push(actor);
 }
 assert.equal(q.next(),Infinity);
 for(let i=512;i>=0;i--)schedule(400+(i*79)%127,'person-'+i);
 while(expected.size){
  const now=Math.min(...expected.keys());
  assert.equal(q.next(),now);
  assert.deepEqual(q.take(now-1),[]);
  assert.deepEqual(q.take(now),expected.get(now).sort());
  assert.deepEqual(q.take(now),[]);
  expected.delete(now);
  if(now===401){schedule(490,'just-hired');schedule(600,'traveller');}
 }
 assert.equal(q.next(),Infinity);
});

test('a noncombat wait keeps live restraints and surrender deadlines across detachment and cleanup',()=>{
 const person=name=>({location:'mill',living:ordinaryHuman(name),combatCoordinates:{x:0,y:0}});
 const s={time:10,targets:{},history:{},actors:{a:person('Guard'),b:person('Pupil'),c:person('Rival')}};
 s.actors.b.combatHold={holder:'a',until:20};
 s.actors.c.combatSurrender={recipient:'a',until:15};
 withCalendarHistory(s,append=>{
  const n=structuredClone(s);
  n.history.cut={result:{elapsed:1}};append(n,'cut');
  assert.equal(activeControl(n,'a').victim,'b');
  assert.equal(activeControl(n,'b').role,'held');
  assert.deepEqual(surrenderOffers(n,'a'),[{opponent:'c',until:15}]);
  n.time=15;reconcileControl(n);
  assert.deepEqual(surrenderOffers(n,'a'),[]);
  assert.equal(activeControl(n,'a').victim,'b');
  n.time=20;reconcileControl(n);
  assert.equal(activeControl(n,'a'),null);
  assert.equal(n.actors.b.combatHold,undefined);
  assert.equal(s.actors.b.combatHold.until,20);
 });
 s.actors.a.combatSurrender={recipient:'b',until:12};
 assert.deepEqual(surrenderOffers(s,'b'),[{opponent:'a',until:12}]);
});

test('new actions append to cached local and global choices without reordering an earlier site',()=>{
 const read=calendarTargetView(),goods=location=>({location,goods:{uses:1}});
 const s={targets:{prior:goods('market'),unchanged:goods('inn')}};
 const before=read(s);
 assert.equal(targetEntries(before,'goods').length,2);
 assert.equal(targetsOfKindsAt(before,'market','social','goods').length,1);
 withPreviewTarget(before,'maybe',goods('inn'),()=>{});
 const writes=new Set(),finish=observeTargetWrites(s,'prior',writes);
 s.targets.later=goods('market');
 s.targets.talk={location:'market',social:{npc:'owner'}};
 s.targets.far=goods('dock');
 finish();
 const after=read(s,writes);
 assert.deepEqual(targetEntries(after),Object.entries(s.targets));
 assert.deepEqual(targetValues(after,'goods'),Object.values(s.targets).filter(t=>t.goods));
 assert.deepEqual(targetsOfKindsAt(after,'market','social','goods').map(([id])=>id),['prior','later','talk']);
 assert.equal(targetsAt(after,'dock','goods')[0][1],s.targets.far);
 withPreviewTarget(after,'trial',goods('market'),p=>{
  assert.equal(p.targets.talk,s.targets.talk);
  assert.equal(p.targets.maybe,undefined);
 });
});
import {advanceMilitary} from './military-logistics.mjs';
import {advanceNaturalEcology,untrackedPopulation} from './world-scope.mjs';
import {advancePressure} from './ecological-pressure.mjs';
import {observeAccounts,settleMobility} from './economic-mobility.mjs';
test('batch shortage arithmetic matches daily desertions, illness, deaths and partial rations',()=>{
 function daily(u,days){
  for(let i=0;i<days;i++)for(const r of [u,u.custody]){
   const need=Math.ceil((r.active+r.wounded)/10),paid=Math.min(need,r.supplies);
   r.supplies-=paid;if(paid===need)continue;
   const active=Math.ceil(r.active/100),lost=Math.ceil(r.wounded/50);
   r.active-=active;r.wounded-=lost;u.dead+=lost;
   if(r===u){u.deserted+=active;u.morale=Math.max(0,u.morale-10);}
   else {r.shortfallDays++;r.losses+=lost;r.wounded+=active;}
  }
  u.revision=2;
 }
 for(const [active,wounded] of [[1,0],[0,1],[50,10],[99,49],[100,50],[101,51],[5000,0],[777,872],[900000,100000]])
 for(const days of [1,2,5,30,93,5000])
 for(const supplies of [0,3,100,20000]){
  const unit={active,wounded,supplies,morale:97,dead:0,deserted:0,revision:1,custody:{active,wounded,supplies,losses:0,shortfallDays:0}};
  const prior={time:0,militaryUnits:{g:unit}},next=structuredClone(prior);
  next.time=days*86400;next.revision=2;
  advanceMilitary(prior,next);
  daily(unit,days);
  assert.deepEqual(next.militaryUnits.g,unit);
 }
});

test('independent habitat cycles keep shared corridors in order and protect embodied wildlife',()=>{
 const habitat=(hares,wolves,migration=[])=>({capacity:120,populations:{hares,wolves},
  diet:{wolves:{prey:'hares',daily:3}},reproduction:{hares:3,wolves:1},
  pressure:{cohorts:{wolves:3},starveAfter:4,loss:1,migration}});
 const route=to=>({species:'wolves',to,rate:2,after:1,reserve:1});
 const s={time:0,actors:{cub:{wildlife:{region:'den',species:'wolves'}},doe:{wildlife:{region:'meadow',species:'hares'}}},
  biospheres:{den:habitat(1,12,[route('meadow')]),forest:habitat(4,8,[route('meadow')]),
   meadow:habitat(40,2,[route('den')]),island:habitat(80,6),cliff:habitat(2,5)}};
 const expected=structuredClone(s);
 for(let i=0;i<163;i++)advancePressure(expected,1,untrackedPopulation);
 s.time=163*86400;advanceNaturalEcology(s,0);
 assert.equal(JSON.stringify(s.biospheres),JSON.stringify(expected.biospheres));
 assert.ok(s.biospheres.den.populations.wolves>=1);
 assert.ok(s.biospheres.meadow.populations.hares>=1);
});

test('narrow settlements include indirect transfers, new accounts and dawn reassessment',()=>{
 const living={origin:'divine',health:{hp:10}},person=()=>({living,location:'mill'});
 const entry=()=>({saved:0,peak:'7',received:'0',spent:'0',recoveries:0});
 const state={actors:{a:person(),b:person(),c:person(),d:person()},time:100,history:{},targets:{},
  economy:{balances:{a:7,b:7,c:7,d:7},circulation:{version:1,enterprises:{mobility:{people:{a:entry(),b:entry(),c:entry()}}}}}};
 const copy=s=>({...s,actors:{...s.actors,a:structuredClone(s.actors.a)},economy:{...s.economy,balances:{...s.economy.balances}}});
 const scope=()=>{},q={actorId:'a',intent:'wait'},r={success:true};
 let slow=structuredClone(state),fast=state;
 for(let i=0;i<4;i++){
  const f=copy(fast),d=copy(slow);
  const finish=observeAccounts(fast,f,'a',scope);
  for(const n of [f,d]){
   if(i===0){n.economy.balances.b-=2;n.economy.balances.c+=2;}
   if(i===1){n.actors.e=person();n.economy.balances.e=6;}
   if(i===2)n.economy.balances.e+=1;
   if(i===3){n.time=86400;n.economy.circulation.enterprises.mobility.people.b.lowSince=50;}
  }
  const touched=finish();
  if(i===1)assert.equal(touched,undefined);
  settleMobility(slow,d,q,r);settleMobility(fast,f,q,r,touched);
  assert.deepEqual(f,d);assert.deepEqual(structuredClone(f),f);
  fast=f;slow=d;
 }
});

import {finishGoal} from './npc-agency.mjs';

test('private drills retain old observations but isolate the last annotation, active goal, routine and new memory',()=>{
 const memory=Array.from({length:1000},(_,i)=>({revision:i+1,actorId:'b',outcome:'success',defence:{damage:i}}));
 const goals=[{id:'other',done:false},{id:'study',done:false,cooldown:12}];
 const s={time:4000,revision:1000,targets:{art:{}},history:{},actors:{a:{agency:{memory,goals,routine:{interval:3,nextAt:4000}}}}};
 const original=structuredClone(s);
 const opening=actionDraft(s,'opening');
 opening.actors.a.agency.memory[0].outcome='changed';
 assert.deepEqual(s,original);
 const n=actionDraft(s,'routine-1001',{actorId:'a',targetId:'art',simple:true,goalId:'study'});
 const agency=n.actors.a.agency;
 assert.equal(agency.memory[0],memory[0]);
 assert.notEqual(agency.memory,memory);
 assert.notEqual(agency.goals,goals);
 assert.equal(agency.goals[0],goals[0]);
 assert.notEqual(agency.goals[1],goals[1]);
 agency.memory.at(-1).defence.damage=0;
 n.time+=60;n.revision++;
 finishGoal(n,'a',goals[1],'art','cultivate-godhood',{success:true});
 assert.equal(agency.memory.length,1001);
 assert.equal(agency.memory.at(-1).revision,1001);
 assert.equal(agency.goals[1].nextAt,4072);
 assert.equal(agency.goals[1].done,true);
 assert.equal(agency.routine.nextAt,4063);
 const next=actionDraft(n,'routine-1002',{actorId:'a',targetId:'art',simple:false});
 next.actors.a.agency.goals[0].done=true;
 assert.equal(agency.goals[0].done,false);
 assert.deepEqual(s,original);
});

test('passage reuses only untouched stocks and isolates every potential stock-changing boundary',()=>{
 const fixture=()=>({time:300,actors:{a:{}},history:{},targets:{},
  goods:{items:{},recipes:{},equipment:{a:{feet:'boots'}},wear:{boots:{remaining:8}},stocks:{a:{bread:2},mill:{grain:10}}},
  runicArtifacts:{kiln:{machinery:{nextAt:361}}},
  dimensionalAnchors:{gate:{emergence:{opensAt:375,key:'new'}}}});
 const cut=(s,changes={})=>actionDraft(s,'passage-7',{actorId:'a',targetId:'wait-60',simple:true,
  stockCheckAt:360,manifestationIds:[],...changes});
 const s=fixture(),original=structuredClone(s),n=cut(s);
 assert.equal(n.goods.stocks,s.goods.stocks);
 n.goods.wear.boots.remaining--;delete n.goods.equipment.a.feet;
 assert.deepEqual(s,original);
 function isolated(s,changes){
  const d=cut(s,changes);
  d.goods.stocks.mill.grain--;d.goods.stocks.a.bread--;
  assert.equal(s.goods.stocks.mill.grain,10);
  assert.equal(s.goods.stocks.a.bread,2);
 }
 isolated(s,{stockCheckAt:361});
 isolated(s,{stockCheckAt:undefined});
 isolated(s,{manifestationIds:undefined});
 isolated(s,{simple:false});
 delete s.runicArtifacts;
 isolated(s,{stockCheckAt:375});
 s.dimensionalRifts={'natural-new-out':{}};
 assert.equal(cut(s,{stockCheckAt:375}).goods.stocks,s.goods.stocks);
 isolated(s,{stockCheckAt:86400});
 for(const manifestation of [{store:'bread'},{archive:{kind:'contribute'}}]){
  s.targets.hold={progress:1,context:{manifestation}};
  isolated(s,{manifestationIds:['hold']});
 }
});

import {runGmBatch,reconcileGmBatch,compactScene} from './gm-turn.mjs';

test('hybrid study prices every unit and interval, preserves the shared source and leaves selected people in detail',()=>{
 const s=spring(),seconds=5400;
 const {campaignId,rulesVersion,revision:expectedRevision}=s;
 const run=(focus,initial=s)=>{
  const batch={campaignId,actorId:'a',expectedRevision,steps:[{principal:'player',passage:{focus},
   action:{campaignId,rulesVersion,actorId:'a',requestId:'season',intent:'wait',targetId:'wait-period-'+seconds},
   options:{maxSeconds:seconds,worldTurns:1}}]};
  const {state,result}=runGmBatch(initial,batch);
  assert.equal(result.status,'committed');
  const confirmed=reconcileGmBatch(decodeCurrent(JSON.stringify(state),campaignId),batch,'gm');
  assert.deepEqual(result.steps[0].passage,confirmed.steps[0].passage);
  const actions=Object.values(state.history).filter(h=>h.result.npcAction);
  return {actions,state,review:confirmed.steps[0].passage};
 };
 const snap=JSON.stringify(s);
 const detailed=run(['caller','dawn','dusk']),hybrid=run([]);
 const original=wait(s,seconds);
 assert.deepEqual(detailed.state.actors,original.actors);
 assert.deepEqual(detailed.state.divineFirmaments,original.divineFirmaments);
 assert.deepEqual(detailed.actions, Object.values(original.history).filter(h=>h.result.npcAction));
 assert.equal(hybrid.state.time,seconds);
 assert.equal(hybrid.state.targets.meeting.progress,1);
 assert.equal(hybrid.state.targets.inspect.progress,1);
 assert.equal(hybrid.state.rng,detailed.state.rng);
 assert.deepEqual(hybrid.state.divineEssenceSources,detailed.state.divineEssenceSources);
 assert.equal(hybrid.state.divineEssenceSources.well.remaining,0);
 const blocks=hybrid.actions.filter(x=>x.result.sustained?.intervals);
 assert.ok(blocks.length>0);
 for(const {result:r} of blocks){
  assert.equal(r.godhood.kind,'refine-firmament');
  assert.equal(r.sustained.intervals,(r.sustained.sessions-1)*30);
  assert.equal(r.concurrent.completedAt-r.concurrent.startedAt,r.elapsed);
  assert.equal(r.elapsed,r.sustained.sessions*120+r.sustained.intervals);
  assert.equal(r.resolution,'certain');
 }
 assert.equal(hybrid.review.totals.npcActions,hybrid.actions.length);
 for(const id of ['dawn','dusk']){
  const completed=hybrid.actions.filter(h=>h.encounterAction?.actorId===id).map(h=>h.result.godhood).filter(Boolean);
  const spent=completed.reduce((n,g)=>n+g.deuSpent,0);
  const gained=completed.reduce((n,g)=>n+(g.alignmentGain??0),0);
  assert.equal(hybrid.state.divineFirmaments[id].alignment[0],gained);
  assert.ok(spent>0);
 }
 const spent=hybrid.actions.reduce((n,h)=>n+(h.result.godhood?.deuSpent??0),0);
 assert.equal(spent+hybrid.state.divineFirmaments.dawn.deu+hybrid.state.divineFirmaments.dusk.deu,52);
 assert.equal(JSON.stringify(s),snap);
});

test('work-hour forecasts reuse the market but reconsider expiring holds and clinic support',async()=>{
 const {clockPreview,attendingClinics,localClinics,medicalResponder}=await import('./validation-targets.mjs');
 const person=name=>({location:'yard',knowledge:[],living:ordinaryHuman(name),combatCoordinates:{x:0,y:0}});
 const s={time:4,actors:{one:person('One'),two:person('Two')},
  targets:{job:{location:'yard',profession:{wage:3}},care:{location:'yard',
    healthCare:{clinic:{healer:'two'},medicine:{institution:'guild'}}}},
  organisations:{guild:{members:{one:{}},logistics:{supply:{},shipments:{}}}}};
 s.actors.two.combatHold={holder:'one',until:5};
 const read=calendarTargetView(),v=read(s);
 assert.equal(activeControl(v,'one').victim,'two');
 assert.deepEqual(localClinics(v,'yard'),[['care',s.targets.care]]);
 assert.equal(medicalResponder(v,'one'),true);
 const next=clockPreview(v,5);
 assert.equal(activeControl(next,'one'),null);
 assert.equal(next.targets,s.targets);
 assert.equal(targetEntries(v,'profession'),targetEntries(next,'profession'));
 assert.equal(v.time,4);
 s.targets.care.healthCare.clinic.healer='one';
 delete s.organisations.guild.members.one;
 const changed=read(s,new Set(['care']));
 assert.deepEqual(attendingClinics(changed,'one'),[['care',s.targets.care]]);
 assert.deepEqual(attendingClinics(changed,'two'),[]);
 assert.equal(medicalResponder(changed,'one'),false);
});

test('settlement scans see live terms, replacements and removals before the observer closes',()=>{
 const s={targets:{a:{profession:{uses:1}},b:{goods:{uses:1}}}},raw=s.targets;
 const writes=new Set(),finish=observeTargetWrites(s,'a',writes);
 try{
  s.targets.a.profession.uses--;
  s.targets.b={profession:{uses:4}};
  s.targets[7]={goods:{uses:1}};
  assert.deepEqual(targetEntries(s,'profession'),[['a',s.targets.a],['b',s.targets.b]]);
  assert.deepEqual(targetValues(s),Object.values(s.targets));
  delete s.targets.b;
  assert.deepEqual(targetEntries(s),Object.entries(s.targets));
  assert.deepEqual(targetValues(s,'profession'),[s.targets.a]);
 }finally{finish();}
 assert.equal(s.targets,raw);
 assert.deepEqual([...writes],['a','b','7',null]);
});

test('same-day waits keep machinery, rifts and events private, and a shift detaches both institutions',()=>{
 const s={time:200,history:{},actors:{a:{}},targets:{job:{profession:{employer:'mill'},affiliation:{id:'guild'}}},
  organisations:{mill:{members:[]},guild:{members:{a:{standing:1}}},other:{}},
  economy:{balances:{a:1,mill:9},circulation:{enterprises:{mobility:{people:{},work:{posts:{},experience:{a:1}}}}}},
  divineEssenceSources:{spring:{remaining:2}},runicArtifacts:{forge:{charge:4}},
  dimensionalRifts:{portal:{uses:1}},worldEvents:{storm:{status:'open'}}};
 const before=structuredClone(s);
 const idle=actionDraft(s,'pause',{simple:true,actorId:'a',targetId:'wait-60',stockCheckAt:260,manifestationIds:[]});
 assert.equal(idle.divineEssenceSources,s.divineEssenceSources);
 idle.runicArtifacts.forge.charge--;
 idle.dimensionalRifts.portal.uses--;
 idle.worldEvents.storm.status='closed';
 // Even a same-day deadline must leave the earlier records detached.
 s.runicArtifacts.forge.machinery={nextAt:240};
 const cycle=actionDraft(s,'cycle',{simple:true,actorId:'a',targetId:'wait-60',stockCheckAt:260,manifestationIds:[]});
 cycle.divineEssenceSources.spring.remaining--;
 delete s.runicArtifacts.forge.machinery;
 const dawn=actionDraft(s,'day',{simple:false,actorId:'a',targetId:'wait-86400',stockCheckAt:86600});
 dawn.divineEssenceSources.spring.remaining--;
 const n=actionDraft(s,'shift',{actorId:'a',targetId:'job'});
 n.organisations.mill.members.push('a');
 n.organisations.guild.members.a.standing++;
 n.economy.circulation.enterprises.mobility.work.experience.a++;
 n.economy.circulation.enterprises.mobility.work.posts.opening={};
 n.economy.balances.a++;
 assert.deepEqual(s,before);
});

test('household loan reads honour repayments, failures and expiry inside a private passage',()=>{
 const loan={kind:'issued',borrower:'a',lender:'b',amount:4,id:'one',due:60};
 const row=(loan,success=true)=>({result:{success,social:{loan}}});
 const state={time:60,history:{talk:{result:{success:true,social:{}}},issued:row(loan)}};
 const debts=()=>socialObligations(state,'a');
 const baseline=debts();
 withCalendarHistory(state,append=>{
  assert.deepEqual(debts(),baseline);
  state.time++;
  state.history.failed=row({kind:'repaid',id:'one'},false);append(state,'failed');
  assert.deepEqual(debts(),[{...loan,status:'overdue'}]);
  state.history.paid=row({kind:'repaid',id:'one'});append(state,'paid');
  assert.deepEqual(debts(),[]);
 });
 assert.deepEqual(debts(),[]);
});

test('private ledgers detach indirect payments and affected stock while preserving order and aliases',()=>{
 const shared={grain:8};
 const s={history:{},time:120,actors:{a:{},b:{},mill:{}},targets:{job:{profession:{employer:'mill'}}},
  economy:{balances:{a:3,b:4,mill:5},circulation:{enterprises:{mobility:{people:{a:{},b:{},mill:{}}}}}},
  goods:{stocks:{a:{loaf:1},b:shared,mill:shared,station:{oil:4}},items:{},recipes:{}}};
 const before=structuredClone(s);
 const draft=changes=>actionDraft(s,'pay',{actorId:'a',targetId:'study',deferred:true,simple:true,...changes});
 const untouched=draft({}),seen=observeAccounts(s,untouched,'a',()=>{});
 assert.equal(untouched.economy.balances.a,3);
 assert.deepEqual(seen(),['a']);
 finishDraft(untouched);
 assert.equal(untouched.economy.balances,s.economy.balances);
 assert.equal(untouched.goods.stocks,s.goods.stocks);
 const n=draft({}),finish=observeAccounts(s,n,'a',()=>{});
 n.economy.balances.mill-=2;
 n.economy.balances.b+=2;
 delete n.economy.balances.a;
 n.economy.balances.a=0;
 assert.deepEqual(Object.entries(n.economy.balances),[['b',6],['mill',3],['a',0]]);
 assert.deepEqual(finish(),['a','b','mill']);
 const stocks=n.goods.stocks;
 stocks.mill.grain-=2;
 assert.equal(stocks.b.grain,6);
 assert.equal(stocks.mill,stocks.b);
 stocks.new={bread:1};
 delete stocks.a;
 assert.equal('a' in stocks,false);
 assert.deepEqual(Object.keys(stocks),['b','mill','station','new']);
 finishDraft(n);
 assert.equal(n.goods.stocks.mill,n.goods.stocks.b);
 assert.equal(n.goods.stocks.mill.grain,6);
 assert.equal(n.goods.stocks.new.bread,1);
 assert.deepEqual(structuredClone(n),n);
 assert.deepEqual(Object.entries(n.economy.balances),[['b',6],['mill',3],['a',0]]);
 assert.deepEqual(s,before);
 const paid=draft({targetId:'job',simple:false});
 paid.goods.stocks.mill.grain--;
 finishDraft(paid);
 assert.equal(paid.goods.stocks.b,paid.goods.stocks.mill);
 assert.equal(paid.goods.stocks.b.grain,7);
 assert.equal(paid.goods.stocks.station,s.goods.stocks.station);
 assert.deepEqual(structuredClone(paid),paid);
 assert.deepEqual(s,before);
});
