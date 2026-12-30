import {professionalHistory} from './campaign-history.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const hour=3600,day=24*hour;

// A paid, certain shift followed by enough time off for one shift per day.
// Each scribe owns a separate job, but all draw on one employer's funds.
function workshop({starts=[0],funds=1000,shift=hour}={}){
 const s=currentFixture('calendar-workshop');
 s.world={gm:'gm',entities:{},facts:{}};
 s.actors.a.living=ordinaryHuman('Visitor');
 s.economy={balances:{guild:funds},professions:{scribe:{levels:[{cp:0,title:'Scribe'}],skills:[],qualifications:[]}}};
 for(const [i,nextAt] of starts.entries()){
  const id='scribe'+i,targetId='work'+i;
  s.economy.balances[id]=0;
  s.actors[id]={controller:'world',location:'shop',mana:30,attribute:14,proficiency:2,knowledge:[],
   living:ordinaryHuman('Scribe '+i),career:{scribe:{cp:0,skills:[],qualifications:[],reputation:0}},
   agency:{personality:{ambition:60,diligence:70,caution:40,compassion:50,sociability:50},relationships:{},
    goals:[{id:'copy',targetId,intent:'work',motive:'duty',priority:100,repeat:true,done:false}],
    memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:day-shift,nextAt}}};
  s.targets[targetId]={location:'shop',progress:0,profession:{kind:'work',profession:'scribe',seconds:shift,
   minimumCP:0,cost:0,cp:1,dc:1,uses:365,requiresSkills:[],requiresQualifications:[],
   wage:1,fee:0,employer:'guild',reputation:0}};
 }
 validate(s);
 return s;
}

function skip(s,seconds,repeat=1){
 const request={actorId:'a',expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  requestId:'wait-'+s.revision,intent:'wait',targetId:(seconds>hour?'wait-period-':'wait-')+seconds};
 const options={maxSeconds:seconds*repeat,worldTurns:5,repeat};
 const out=lockedGameplayOperation(s,request,'player',options);
 assert.equal(out.result.status,'committed',out.result.reason);
 validate(out.state);
 return {...out,request,options};
}

function checkShifts(s,counts,funds=1000){
 const balances={guild:funds};
 for(const [i,count] of counts.entries()){
  const actor=s.actors['scribe'+i],job=s.targets['work'+i];
  balances.guild-=count;
  balances['scribe'+i]=count;
  assert.equal(actor.career.scribe.cp,0);
  const work=professionalHistory(s,'scribe'+i).scribe;
  assert.equal(work?.paidShifts??0,count);
  assert.equal(work?.seconds??0,count*job.profession.seconds);
  assert.equal(job.progress,count);
  assert.equal(job.profession.uses,365-count);
 }
 assert.deepEqual(s.economy.balances,balances);
}

test('a month of ordinary wages matches daily and unevenly partitioned waits',()=>{
 const initial=workshop(),month=skip(initial,30*day).state,daily=skip(initial,day,30).state;
 let uneven=initial;
 for(const span of [2*day+900,5*day-900,11*day+1800,12*day-1800])uneven=skip(uneven,span).state;
 for(const state of [month,daily,uneven]){
  assert.equal(state.time,30*day);
  checkShifts(state,[30]);
  assert.equal(state.actors.scribe0.agency.routine.nextAt,month.actors.scribe0.agency.routine.nextAt);
 }
 checkShifts(initial,[0]);
});

test('a local worker completes one shift across two waits without receiving an advance',()=>{
 const initial=workshop();
 initial.actors.scribe0.location=initial.targets.work0.location='yard';
 const first=skip(initial,900).state;
 checkShifts(first,[0]);
 const second=skip(first,2700).state;
 checkShifts(second,[1]);
 assert.equal(second.time,hour);
 assert.equal(second.actors.scribe0.agency.routine.nextAt,day);
});

test('two independent scribes share a finite purse in due order',()=>{
 const initial=workshop({starts:[0,0],funds:7});
 const bulk=skip(initial,10*day).state,daily=skip(initial,day,10).state;
 for(const state of [bulk,daily])checkShifts(state,[4,3],7);
});

test('staggered starts permit only complete shifts and preserve the earlier worker’s priority',()=>{
 const initial=workshop({starts:[2*day+hour,0]});
 const {state}=skip(initial,4*day);
 checkShifts(state,[2,4]);
 const lastCoin=workshop({starts:[2*day+hour,0],funds:3});
 checkShifts(skip(lastCoin,4*day).state,[0,3],3);
});

function market(s,opensAt,known){
 s.world.entities.market={kind:'place',name:'Market',summary:'Market square',links:[],revision:0};
 s.world.facts['fact-market']={entityId:'market',kind:'fact',discovery:'narrative',revision:0,text:'Market opening'};
 if(known)s.actors.a.knowledge.push('fact-market');
 s.targets.event={location:'yard',progress:0,opportunity:{knowledge:'fact-market',opensAt,closesAt:opensAt+300,
  uses:1,priority:100,motive:'duty',intent:'practice'}};
 validate(s);
 return s;
}

for(const [label,seconds,opensAt,shift,completed,total] of [
 ['hourly',hour,1200,600,1,1],
 ['monthly',30*day,5*day,hour,5,30]
]){
 test(label+' wait stops at a disclosed opening with earlier shifts already paid',()=>{
  const {state,result}=skip(market(workshop({shift}),opensAt,true),seconds);
  assert.equal(state.time,opensAt);
  assert.equal(result.activity.stop,'period-boundary');
  assert.equal(result.activity.remaining,seconds-opensAt);
  checkShifts(state,[completed]);
  assert.equal(state.targets.event.opportunity.uses,1);
 });
 test(label+' wait passes an undisclosed opening without revealing it',()=>{
  const {state,result}=skip(market(workshop({shift}),opensAt,false),seconds);
  assert.equal(state.time,seconds);
  assert.equal(result.activity.stop,'time-limit');
  assert.deepEqual(state.actors.a.knowledge,[]);
  assert.doesNotMatch(JSON.stringify(result),/Market opening/);
  checkShifts(state,[total]);
 });
}

test('an internal clock step honours an opening tied with the next wage and preserves each receipt',()=>{
 const initial=market(workshop({starts:[0,600],shift:600}),1200,true),before=structuredClone(initial);
 const {state,result,request,options}=skip(initial,1800);
 assert.equal(result.activity.stop,'period-boundary');
 assert.equal(state.time,1200);
 checkShifts(state,[1,1]);
 const records=Object.values(state.history).map(h=>h.result);
 assert.deepEqual(records.map(r=>[r.revision,r.waiting?'clock':r.npcAction.targetId,r.elapsed]),
  [[1,'clock',600],[2,'work0',600],[3,'clock',600],[4,'work1',600]]);
 const step=records[2];
 assert.deepEqual(step.waiting,{seconds:600,period:{requested:600,boundary:true}});
 assert.equal(step.manaDelta,0);
 assert.equal(step.roll,null);
 assert.equal(step.resolution,'certain');
 assert.equal(state.rng,initial.rng);
 assert.equal(state.targets.event.opportunity.uses,1);
 const replay=lockedGameplayOperation(state,request,'player',options);
 assert.deepEqual(replay.state,state);
 assert.deepEqual(initial,before);
});

test('replaying a bounded calendar skip never issues duplicate wages or changes time',()=>{
 const {state,result,request,options}=skip(workshop(),3*day);
 const snapshot=structuredClone(state);
 const replay=lockedGameplayOperation(state,request,'player',options);
 assert.deepEqual(replay.result,result);
 assert.deepEqual(replay.state,snapshot);
 checkShifts(replay.state,[3]);
 const changed=lockedGameplayOperation(state,request,'player',{...options,maxSeconds:4*day});
 assert.equal(changed.result.reason,'activity-conflict');
 assert.deepEqual(changed.state,snapshot);
});

test('a higher priority conversation occupies its listener before either scribe may work',()=>{
 const initial=workshop({starts:[0,0]});
 initial.targets.greeting={location:'shop',progress:0,social:{npc:'scribe1',kind:'greet',seconds:60}};
 initial.actors.scribe0.agency.goals[0].priority=1;
 initial.actors.scribe0.agency.goals.push({id:'introduce',targetId:'greeting',intent:'interact',motive:'duty',priority:100,repeat:false,done:false});
 const before=structuredClone(initial);
 const {state,result}=skip(initial,2*hour);
 assert.deepEqual(initial,before);
 assert.equal(state.targets.greeting.progress,1);
 const events=Object.values(state.history).map(h=>h.result).filter(x=>x.npcAction);
 assert.deepEqual(events.map(x=>x.npcAction.intent),['interact','work']);
 assert.ok(events[1].concurrent.startedAt>=events[0].concurrent.completedAt);
 checkShifts(state,[0,1]);
 assert.equal(JSON.stringify(result).includes('greeting'),false);
});

test('a known opening gives an otherwise idle NPC a real choice, with no player disclosure',()=>{
 const s=workshop();
 s.actors.scribe0.agency.goals=[];
 market(s,900,false);
 s.targets.event.location='shop';
 s.actors.scribe0.knowledge=['fact-market'];
 const {state,result}=skip(s,day);
 assert.equal(state.targets.event.progress,1);
 assert.equal(state.targets.event.opportunity.uses,0);
 assert.equal(state.time,day);
 const work=Object.values(state.history).find(h=>h.result.npcAction?.targetId==='event');
 assert.equal(work.result.concurrent.startedAt,900);
 assert.equal(result.action.elapsed,day);
 assert.equal(JSON.stringify(result).includes('fact-market'),false);
});

test('a distant employee pays for the route and has to arrive before working',()=>{
 const s=workshop(),a=s.actors.scribe0;
 a.location='home';
 a.agency.routine.interval=300;
 s.targets.route={location:'home',progress:0,travel:{to:'shop',seconds:600,cost:3}};
 const {state}=skip(s,4500);
 assert.equal(state.actors.scribe0.location,'shop');
 assert.equal(state.actors.scribe0.mana,a.mana-3);
 checkShifts(state,[1]);
 const receipts=Object.values(state.history).map(h=>h.result).filter(r=>r.npcAction);
 assert.deepEqual(receipts.map(r=>[r.npcAction.intent,r.concurrent.startedAt,r.concurrent.completedAt]),[['move',0,600],['work',900,4500]]);
 const poor=structuredClone(s);
 poor.actors.scribe0.mana=2;
 const stranded=skip(poor,4500).state;
 assert.equal(stranded.actors.scribe0.location,'home');
 checkShifts(stranded,[0]);
});

test('a busy month keeps each worker’s starting time, pay and history in a large registry',()=>{
 const starts=Array.from({length:24},(_,i)=>i*300+7);
 const s=workshop({starts});
 for(let i=0;i<5000;i++)s.targets['far'+i]={...s.targets.work0,location:'far',profession:{...s.targets.work0.profession,uses:0}};
 validate(s);
 const {state}=skip(s,30*day);
 assert.equal(state.time,30*day);
 checkShifts(state,starts.map(()=>30));
 checkShifts(s,starts.map(()=>0));
 const shifts=Object.values(state.history).map(h=>h.result).filter(r=>r.occupation);
 assert.equal(shifts.length,720);
 for(const [i,start] of starts.entries()){
  const work=shifts.filter(r=>r.occupation.actorId==='scribe'+i);
  assert.deepEqual(work.map(r=>r.concurrent.startedAt),Array.from({length:30},(_,n)=>start+n*day));
  assert.ok(work.every(r=>r.concurrent.completedAt===r.concurrent.startedAt+hour&&r.occupation.coinDelta===1));
 }
});

test('wide decisions preserve one treasury, reserved partners, ID order and exact replay',()=>{
 const original=process.env.ELYNDRA_CALENDAR_WORKERS;
 const s=workshop({starts:Array(164).fill(0),funds:19});
 s.targets.greeting={location:'shop',progress:0,social:{npc:'scribe1',kind:'greet',seconds:60}};
 s.actors.scribe0.agency.goals[0].priority=1;
 s.actors.scribe0.agency.goals.push({id:'introduce',targetId:'greeting',intent:'interact',motive:'duty',priority:100,repeat:false,done:false});
 const snapshot=structuredClone(s);
 try{
  process.env.ELYNDRA_CALENDAR_WORKERS='0';
  const reference=skip(s,hour);
  delete process.env.ELYNDRA_CALENDAR_WORKERS;
  const out=skip(s,hour);
  assert.equal(JSON.stringify(out),JSON.stringify(reference));
  assert.deepEqual(s,snapshot);
  assert.equal(out.state.economy.balances.guild,0);
  assert.equal(out.state.targets.greeting.progress,1);
  assert.equal(out.state.targets.work1.progress,0);
  const paid=Object.keys(s.actors).filter(k=>k.startsWith('scribe')&&k!=='scribe0'&&k!=='scribe1').sort().slice(0,19);
  assert.deepEqual(Object.keys(s.actors).filter(k=>out.state.economy.balances[k]===1).sort(),paid);
  assert.equal(lockedGameplayOperation(out.state,out.request,'player',out.options).state,out.state);
 }finally{
  if(original===undefined)delete process.env.ELYNDRA_CALENDAR_WORKERS;
  else process.env.ELYNDRA_CALENDAR_WORKERS=original;
 }
});

import {runGmBatch,reconcileGmBatch,compactScene} from './gm-turn.mjs';
import {decodeCurrent} from './engine.mjs';

function passageBatch(s,passage={},seconds=30*day){
 const {campaignId,rulesVersion,revision:expectedRevision}=s;
 return {campaignId,actorId:'a',expectedRevision,steps:[{
  principal:'player',passage,options:{worldTurns:1,maxSeconds:seconds},
  action:{campaignId,rulesVersion,actorId:'a',requestId:'passage-'+expectedRevision,
   intent:'wait',targetId:'wait-period-'+seconds}
 }]};
}
test('GM month preserves every tied wage through 9000 settlements and replays its exact span',()=>{
 const workers=25,period=day/12,total=30*12*workers;
 const s=workshop({starts:Array(workers).fill(0),funds:total,shift:hour});
 for(const a of Object.values(s.actors))if(a.agency)a.agency.routine.interval=period-hour;
 const batch=passageBatch(s,{focus:['scribe1','scribe0']});
 const {state,result}=runGmBatch(s,batch);
 assert.equal(state.time,30*day);
 const report=result.steps[0];
 assert.equal(report.activity.remaining,0);
 assert.equal(report.activity.stop,'time-limit');
 checkShifts(state,Array(workers).fill(360),total);
 const paid=Object.values(state.history).filter(h=>h.result.occupation);
 assert.equal(paid.length,total);
 assert.equal(paid.at(-1).result.concurrent.completedAt,30*day-period+hour);
 assert.equal(report.passage.totals.npcActions,total);
 assert.equal(report.passage.people.find(x=>x.actorId==='scribe0').actions,360);
 assert.equal(report.passage.changedRecords.balances.count,workers+1);
 assert.equal(runGmBatch(state,batch).result.reason,'revision-or-replay');
 const reopened=decodeCurrent(JSON.stringify(state),s.campaignId);
 assert.deepEqual(reconcileGmBatch(reopened,batch,'gm').steps[0].passage,report.passage);
 assert.equal(s.time,0);
});

test('GM can stop after observed work, preserve tied settlements and fill only the confirmed interval',()=>{
 const s=workshop({starts:[0,0],funds:2});
 const snapshot=structuredClone(s);
 const query={seconds:3*day,focus:['scribe0','scribe1'],targets:['work0']};
 const preview=compactScene(s,'a',{passage:query}).passageBaseline;
 assert.equal(preview.gmOnly,true);
 assert.equal(preview.quietThrough,3*day);
 assert.equal(preview.population.scheduled,2);
 assert.equal(preview.people[0].preview.intent,'work');
 assert.equal(preview.people[0].preview.seconds,hour);
 assert.equal(preview.people[0].preview.terms.wage,1);
 assert.deepEqual(preview.unquoted,['work0']);
 assert.deepEqual(s,snapshot);
 const batch=passageBatch(s,{focus:['scribe1'],reviewOn:['work']},3*day);
 const {state,result}=runGmBatch(s,batch);
 assert.equal(result.steps[0].activity.stop,'gm-review');
 assert.equal(result.steps[0].activity.remaining,3*day-hour);
 assert.equal(state.time,hour);
 checkShifts(state,[1,1],2);
 assert.equal(result.steps[0].passage.totals.npcActions,2);
 assert.equal(JSON.stringify(result.steps[0].activity).includes('scribe1'),false);
 assert.equal(compactScene(state,'a').passageBaseline,undefined);
 const {campaignId,rulesVersion,revision:expectedRevision}=state;
 const action={campaignId,rulesVersion,intent:'gm-register',requestId:'guild-scene',
  inputs:{entities:{guildhall:{kind:'place',name:'Hall',summary:'Scribes meet here.',links:[]}},
   facts:{'fact-ink-story':{entityId:'guildhall',kind:'fact',discovery:'narrative',text:'The scribes left matching ink prints on the lintel.'}}}};
 const later=runGmBatch(state,{campaignId,expectedRevision,actorId:'a',steps:[{principal:'gm',action}]});
 assert.equal(later.result.status,'committed',JSON.stringify(later.result.steps));
 assert.ok(later.state.world.facts['fact-ink-story']);
 assert.equal(later.state.time,hour);
 assert.equal(later.state.actors.a.knowledge.includes('fact-ink-story'),false);
 assert.deepEqual(reconcileGmBatch(later.state,batch,'gm').steps[0].passage,result.steps[0].passage);
 for(const input of [{},undefined,{focus:['scribe1']},{focus:['scribe0'],reviewOn:['work']}]){
  const changed=structuredClone(batch);changed.steps[0].passage=input;
  assert.throws(()=>reconcileGmBatch(later.state,changed,'gm'),/passage conflict/);
 }
 assert.throws(()=>reconcileGmBatch(state,batch,'player'),/unauthorized/);
});

test('an authored review cannot displace actual openings or award unfinished work',()=>{
 const s=workshop({starts:[0]});
 const first=runGmBatch(s,passageBatch(s,{reviewAfter:1800}));
 assert.equal(first.state.time,1800);
 assert.equal(first.result.steps[0].activity.stop,'gm-review');
 checkShifts(first.state,[0]);
 const next=runGmBatch(first.state,passageBatch(first.state,{reviewAfter:1800}));
 checkShifts(next.state,[1]);
 const disclosed=market(workshop(),1800,true);
 const early=runGmBatch(disclosed,passageBatch(disclosed,{reviewAfter:hour}));
 assert.equal(early.state.time,1800);
 assert.equal(early.result.steps[0].activity.stop,'period-boundary');
 checkShifts(early.state,[0]);
 assert.equal(compactScene(disclosed,'a',{passage:{seconds:2*day}}).passageBaseline.decisionAt,1800);
});
test('GM passage direction refuses forced outcomes, bad roles, clocks and hidden commands',()=>{
 const s=workshop(),old=structuredClone(s);
 for(const plan of [null,{actors:['scribe0']},{focus:['a']},{focus:['missing']},{focus:['scribe0','scribe0']},
  {grants:20},{reviewAfter:0},{reviewAfter:30*day},{reviewOn:['work']},{focus:['scribe0'],reviewOn:[42]}]){
  assert.throws(()=>runGmBatch(s,passageBatch(s,plan)),/invalid/);
 }
 for(const patch of [{worldTurns:0},{maxSeconds:60},{repeat:2},{sequence:[{}]}]){
  const b=passageBatch(s);Object.assign(b.steps[0].options,patch);
  assert.throws(()=>runGmBatch(s,b),/invalid/);
 }
 assert.throws(()=>compactScene(s,'a',{passage:{seconds:day,success:true}}),/invalid/);
 assert.throws(()=>compactScene(s,'a',{passage:{seconds:day,focus:['a']}}),/invalid/);
 assert.deepEqual(s,old);
});

test('a sleeper keeps the completed recovery and every intervening shift when a wait is split',()=>{
 const s=workshop({starts:[0,0],shift:600});
 s.targets.bed={location:'shop',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 Object.assign(s.actors.scribe0.agency.goals[0],{intent:'rest',targetId:'bed'});
 validate(s);
 const before=JSON.stringify(s);
 const whole=skip(s,1800).state,mid=skip(s,900).state;
 assert.equal(mid.actors.scribe0.mana,30);
 assert.equal(mid.economy.balances.scribe1,1);
 const split=skip(mid,900).state;
 for(const after of [whole,split]){
  assert.equal(after.actors.scribe0.mana,55);
  assert.equal(after.economy.balances.scribe1,1);
  assert.equal(after.economy.balances.guild,999);
  assert.equal(after.targets.bed.progress,1);
  assert.equal(after.actors.scribe0.agency.memory.filter(m=>m.intent==='rest').length,1);
 }
 assert.equal(JSON.stringify(s),before);
});
