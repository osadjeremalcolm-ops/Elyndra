import {decisionPool} from './calendar-evaluation.mjs';
import {routeToward} from './world-routines.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarTargetView,calendarSubplan,targetsAt} from './validation-targets.mjs';
import {registerGodhood,candidateGodhoodLaw,firmamentTrainingOptions,applyGodhood,prepareGodhood} from './godhood.mjs';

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
 take('draw-essence');
 take('ignite-spark');
 const before=m.deu;
 assert.ok(offer('open-position'));
 m.deu=0;
 assert.equal(offer('open-position'),undefined);
 m.deu=before;
 const opened=take('open-position');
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
