import {decisionPool} from './calendar-evaluation.mjs';
import {routeToward} from './world-routines.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarTargetView,calendarSubplan,calendarCatalogue,targetsAt} from './validation-targets.mjs';
import {canOpenDivinePosition,registerGodhood,candidateGodhoodLaw,firmamentTrainingOptions,applyGodhood,prepareGodhood} from './godhood.mjs';

test('each calendar reuses only unchanged, relevant inputs to a plan',()=>{
 const study=site=>({location:site,progress:0,arcane:{kind:'study',subject:'flame'}});
 const s={time:0,targets:{book:study('academy'),meal:{location:'inn',goods:{uses:4}}}};
 const read=calendarTargetView(),law={},open=['spark'];
 let calls=0;
 const plan=(view,who='a',location='academy',code=law)=>calendarSubplan(view,who,'lesson',
  [location,code,...open],()=>{
   calls++;
   return targetsAt(view,location,'arcane').map(([id,t])=>[id,t.arcane.subject]);
  },'arcane');
 const first=plan(read(s));
 assert.deepEqual(first,[['book','flame']]);
 s.time++;
 s.targets.meal.goods.uses--;
 assert.equal(plan(read(s,new Set(['meal']))),first);
 s.targets.book=structuredClone(s.targets.book);
 s.targets.book.progress++;
 assert.equal(plan(read(s,new Set(['book']))),first);
 assert.equal(calls,1);
 assert.notEqual(plan(read(s,new Set()),'b'),first);
 assert.notEqual(plan(read(s,new Set()),'a','academy',{}),first);
 const previous=plan(read(s,new Set()));
 open[0]='wave';
 assert.notEqual(plan(read(s,new Set())),previous);
 assert.deepEqual(plan(read(s,new Set()),'a','inn'),[]);
 s.targets.book.arcane.subject='water';
 assert.deepEqual(plan(read(s,new Set(['book']))),[['book','water']]);
 s.targets.new=study('academy');
 assert.deepEqual(plan(read(s,new Set(['new']))),[['book','water'],['new','flame']]);
 s.targets.book.arcane.subject='wind';
 assert.equal(plan(read(s))[0][1],'wind');
 const prior=plan(read(s,new Set()));
 assert.notEqual(plan(calendarTargetView()(s)),prior);
 assert.notEqual(plan(s),prior);
 assert.deepEqual(Object.keys(s),['time','targets']);
});

test('a reusable divine opening plan never caches cost, funding, knowledge or an earned position',()=>{
 const s={time:0,actors:{a:{location:'realm',mana:100,knowledge:['spring'],living:{health:{hp:100,maxHp:100,injuries:[]}}}},
  targets:{},divinities:{a:{dp:0}},world:{facts:{spring:{kind:'fact',entityId:'well'}}}};
 registerGodhood(s,{divineFirmamentLaws:{sky:candidateGodhoodLaw()},
  divineFirmamentEnroll:{a:{law:'sky',talent:{group:'divine',disciplines:['godhood'],profile:'F'}}},
  divineEssenceSources:{well:{law:'sky',location:'realm',fact:'spring',capacity:100000}}});
 const read=calendarTargetView(),m=s.divineFirmaments.a;
 const options=()=>{
  const out=firmamentTrainingOptions(read(s,new Set()),'a');
  assert.deepEqual(out,firmamentTrainingOptions(s,'a'));
  return out;
 };
 const offer=kind=>options().find(x=>x.target.godhood.kind===kind);
 function take(kind){
  const target=offer(kind).target,q={actorId:'a'};
  applyGodhood(s,q,prepareGodhood(s,q,target),true);
  return target.godhood.subject;
 }
 assert.ok(offer('draw-essence'));
 s.actors.a.knowledge=[];
 assert.equal(offer('draw-essence'),undefined);
 s.actors.a.knowledge=['spring'];
 const eligible=id=>canOpenDivinePosition(m,s.divineFirmamentLaws.sky,id);
 assert.equal(eligible('axis-identity'),false);
 take('draw-essence');
 take('ignite-spark');
 assert.equal(eligible('axis-identity'),true);
 assert.equal(eligible('channel-1'),false);
 const before=m.deu;
 assert.ok(offer('open-position'));
 m.deu=0;
 assert.equal(offer('open-position'),undefined);
 m.deu=before;
 const opened=take('open-position');
 assert.equal(eligible(opened),false);
 assert.equal(eligible(opened==='axis-identity'?'channel-1':'channel-2'),true);
 assert.ok(!options().some(x=>x.target.godhood.subject===opened));
});

test('a failed snapshot or a small wave leaves every action for the ordinary selector',()=>{
 const pool=decisionPool();
 try{
  assert.equal(pool.worthwhile(8),false);
  const ids=Array.from({length:180},(_,i)=>'scribe'+i);
  const result=pool.evaluate({invalid:()=>{}},ids,'a',()=>assert.fail('selector ran on a failed snapshot'));
  assert.equal(result?.local.size??0,0);
  assert.equal(result?.remote.size??0,0);
  assert.equal(pool.worthwhile(ids.length),false);
 }finally{pool.close();}
});

test('route ranking tracks access, current costs, travel time and new roads without retaining returned arrays',()=>{
 const road=(location,to,seconds,cost=0)=>({location,progress:0,travel:{to,cost,seconds}});
 const s={time:0,actors:{a:{location:'mill',knowledge:[],mana:9}},targets:{
  bridge:road('mill','port',20),ford:road('mill','bank',4,5),path:road('bank','port',4)}};
 const read=calendarTargetView(),a=s.actors.a;
 function rank(keys=[]){
  const result=routeToward(read(s,new Set(keys)),a,'port');
  assert.deepEqual(result,routeToward(s,a,'port'));
  return result;
 }
 assert.deepEqual(rank(),['ford','bridge']);
 rank().splice(0);
 assert.deepEqual(rank(),['ford','bridge']);
 a.mana=4;
 assert.deepEqual(rank(),['bridge']);
 a.mana=9;s.targets.ford.travel.seconds=25;
 assert.deepEqual(rank(['ford']),['bridge','ford']);
 s.targets.gate=road('mill','port',1);
 assert.deepEqual(rank(['gate']),['gate','bridge']);
 a.location='bank';
 assert.deepEqual(rank(),['path']);
});

import {currentFixture,resolveCurrent,decodeCurrent,validate} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {withGodhoodProgressionDifficulty,withMiddleGodhood,withAdvancedGodhood,
 withApexGodhood,withGodhoodIdentity,withGodhoodRefinement} from './godhood.mjs';

test('the same local priority is quoted afresh after each draw and each paid refinement',()=>{
 const s=currentFixture('calendar-refinement'),law='sky',location='heavens';
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 const full=withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))));
 const inputs={
  actors:{dawn:{controller:'world',location,mana:100,attribute:26,proficiency:3,knowledge:['fact-well'],
   living:{...ordinaryHuman('Dawn'),origin:'divine'},agency:{
    personality:{ambition:60,diligence:65,caution:35,compassion:55,sociability:60},
    relationships:{},shareable:[],consents:[],carePolicy:'open',memory:[],routine:{interval:30,nextAt:0},
    goals:[{id:'spark',priority:95,done:false,intent:'cultivate-godhood',targetId:'opening',motive:'growth',repeat:false}]}}},
  divinities:{dawn:{origin:'traditional'}},
  divineFirmamentEnroll:{dawn:{law,talent:{group:'divine',disciplines:['godhood'],profile:'A'},focus:'affinity'}},
  entities:{well:{kind:'divine-source',name:'Well',summary:'A finite spring.',links:[]}},
  facts:{'fact-well':{entityId:'well',kind:'fact',discovery:'narrative',text:'The spring is finite.'}},
  divineFirmamentLaws:{[law]:withGodhoodProgressionDifficulty(full,'high')},
  divineEssenceSources:{well:{law,location,fact:'fact-well',capacity:12}},
  targets:{
   opening:{location,progress:0,godhood:{law,kind:'open-position',subject:'axis-identity',seconds:30,dc:1}},
   draw:{location,progress:0,godhood:{law,kind:'draw-essence',seconds:30,dc:1,subject:'well',amount:6}},
   refine:{location,progress:0,godhood:{law,kind:'refine-firmament',seconds:300,dc:1,amount:6}}
  }};
 const scope={campaignId:s.campaignId,rulesVersion:s.rulesVersion};
 const start=resolveCurrent(s,{...scope,expectedRevision:s.revision,requestId:'found',intent:'gm-register',inputs},'gm');
 assert.equal(start.result.status,'committed',JSON.stringify(start.result));
 const wait=(state,seconds)=>lockedGameplayOperation(state,{...scope,expectedRevision:state.revision,
  requestId:'skip-'+state.revision,intent:'wait',targetId:'wait-'+seconds,actorId:'a'},'player',{worldTurns:1,maxSeconds:seconds}).state;
 const whole=wait(start.state,1800),first=wait(start.state,300);
 const resumed=wait(decodeCurrent(JSON.stringify(first),s.campaignId),1500);
 validate(whole);
 const actions=x=>Object.values(x.history).map(entry=>entry.result).filter(r=>r.npcAction);
 assert.deepEqual(actions(whole).map(r=>r.npcAction.targetId),['draw','refine','draw','refine']);
 assert.equal(whole.actors.dawn.agency.goals[0].done,false);
 assert.equal(whole.divineEssenceSources.well.remaining,0);
 assert.equal(whole.divineFirmaments.dawn.deu,0);
 assert.deepEqual(resumed.divineFirmaments,whole.divineFirmaments);
 assert.deepEqual(actions(resumed).map(r=>r.godhood),actions(whole).map(r=>r.godhood));
});

import {registerArcane,historicalArcane} from './arcane.mjs';
import {heritageFoundation} from './starting-world-heritage.mjs';
import {passageOutlook} from './engine.mjs';

test('a competing spell invention keeps its rank, ID tie break and ordinary validation',()=>{
 const s=currentFixture('calendar-invention');
 s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Visitor');
 s.actors.student={controller:'world',location:'tower',mana:100,attribute:18,proficiency:2,knowledge:[],
  living:ordinaryHuman('Pupil'),agency:{personality:{ambition:50,diligence:50,caution:35,compassion:30,sociability:50},
  relationships:{},shareable:[],consents:[],carePolicy:'open',memory:[],routine:{interval:30,nextAt:0},goals:[]}};
 const law=heritageFoundation({progressionDifficulty:'high'}).arcaneLaws['foundation-arcane'];
 law.control[0]=3;
 registerArcane(s,{arcaneLaws:{magic:law},arcaneSpells:{heat:{law:'magic',name:'Heat',components:['flame','lance'],seconds:2}},
  arcaneEnroll:{student:{law:'magic',focus:'comprehension',talent:{group:'arcane',disciplines:['arcane'],profile:'A'}}}});
 const m=s.arcane.student;
 Object.assign(m,{circle:0},historicalArcane(s,'student',{circle:0,learnedSpells:['heat']}));
 m.study.focus=law.principles.focus.study;
 const goal={id:'begin',priority:25,intent:'cultivate-arcane',targetId:'lesson',motive:'growth',repeat:true,done:false};
 s.actors.student.agency.goals.push(goal);
 s.targets.lesson={location:'tower',progress:0,arcane:{law:'magic',kind:'study-principle',subject:'light',seconds:30,effort:1,dc:1}};
 validate(s);
 const view=()=>passageOutlook(s,'a',60,['student']).people[0].preview?.targetId;
 // A new design belongs to the full turn. The calendar can quote
 // a stronger lesson or a tied one whose ID sorts first.
 assert.equal(view(),'lesson');
 goal.id='zebra';
 assert.equal(view(),undefined);
 goal.priority++;
 assert.equal(view(),'lesson');
 goal.priority-=2;
 assert.equal(view(),undefined);
 // Losing the modifier removes the design. Even a weaker ordinary
 // lesson must then be considered on the next decision.
 delete m.study.focus;
 validate(s);
 assert.equal(view(),'lesson');
 assert.deepEqual(Object.keys(s.arcaneSpells),['heat']);
 assert.equal(s.time,0);
});

test('local practice catalogues share only ordered postings and always read the current lesson',()=>{
 const s={targets:{}},read=calendarTargetView();
 const paths=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'];
 const row=(key,location,kind='a')=>({location,progress:0,[key]:{kind,law:'learning'}});
 for(const key of paths){
  s.targets[key]=row(key,'tower');
  s.targets[key+'away']=row(key,'inn');
 }
 const menu=(view,key,location='tower')=>calendarCatalogue(view,location,key,'learning',()=>
  targetsAt(view,location,key).filter(([,t])=>t[key].kind==='a'&&!t.affiliation));
 const start=read(s),first=paths.map(k=>menu(start,k));
 for(const name of paths){
  s.targets[name+'away'][name].kind='b';
  const view=read(s,new Set([name+'away']));
  assert.equal(menu(view,name,'inn').length,0);
  assert.equal(menu(view,name),first[paths.indexOf(name)]);
 }
 s.targets.martial=structuredClone(s.targets.martial);
 s.targets.martial.progress++;
 const cut=read(s,new Set(['martial']));
 assert.equal(menu(cut,'martial'),first[0]);
 assert.equal(menu(cut,'martial')[0][1],s.targets.martial);
 assert.equal(menu(cut,'martial')[0][1].progress,1);
 s.targets.martial.martial.kind='b';
 const next=read(s,new Set(['martial']));
 assert.equal(menu(next,'martial').length,0);
 assert.equal(menu(next,'soul'),first[1]);
 s.targets.last=row('soul','tower');
 assert.deepEqual(menu(read(s,new Set(['last'])),'soul').map(([k])=>k),['soul','last']);
 s.targets.soul.affiliation={id:'school'};
 assert.deepEqual(menu(read(s,new Set(['soul'])),'soul').map(([k])=>k),['last']);
 s.targets.last.soul.kind='b';
 assert.equal(menu(read(s),'soul').length,0);
 s.targets.last.soul.kind='a';
 assert.equal(menu(s,'soul').length,1);
 assert.equal(menu(calendarTargetView()(s),'soul').length,1);
});
