import test from 'node:test';
import assert from 'node:assert/strict';
import {livedFaith,settleRite,validateRites} from './lived-faith.mjs';

function village(){
 const guest=()=>({location:'ford',living:{origin:'mortal',health:{hp:99,stamina:100,injuries:[]}},knowledge:[]});
 return {time:10,revision:0,actors:{a:guest(),b:guest(),c:guest()},
  targets:{ford:{location:'ford'},road:{location:'road'}},
  world:{entities:{ford:{kind:'city',name:'Windholm Ward',links:[]},road:{kind:'town',name:'Road',links:[]}},
   facts:{'fact-culture-windholm-gods-at-supper':{kind:'belief',entityId:'ford',discovery:'narrative',text:'A disputed story',revision:0}}},
  calendars:{common:{year:316,day:3,second:0,weekday:0,weekdays:['day'],name:'Local',era:'X',
   months:[{name:'Sunreach',season:'summer',days:30}]}}};
}
const find=(s,id,kind,path,subject='windholm')=>livedFaith(s,id).options.find(o=>o.kind===kind&&o.subject===subject&&o.path===path);
function act(s,history,id,kind,path){
 const o=find(s,id,kind,path);
 assert.ok(o,kind+' '+id);
 o.actorId=id;o.targetId=s.actors[id].location;
 s.revision++;s.time+=o.seconds;
 const h=s.actors[id].living.health;
 if(o.stamina)h.stamina-=o.stamina;
 const faith={...o,at:s.time,...settleRite(s,o)};
 history.push({faith,elapsed:o.seconds,manaDelta:0,staminaDelta:-o.stamina,revision:s.revision,
  success:true,discovery:{learned:faith.learned??[]}});
 validateRites(s,history);
 return faith;
}
test('A guest can learn a disputed local belief, volunteer and later host a visit elsewhere',()=>{
 const s=village(),history=[],before=structuredClone(s);
 assert.equal(find(s,'a','rite-service','ordinary'),undefined);
 assert.deepEqual(s,before);
 const first=act(s,history,'a','rite-attend');
 assert.equal(first.learned.length,2);
 assert.equal(s.world.facts[first.learned[1]].kind,'belief');
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.equal(find(s,'a','rite-attend'),undefined);
 assert.equal(find(s,'a','rite-festival'),undefined);
 act(s,history,'a','rite-service','ordinary');
 assert.equal(find(s,'a','rite-service','ordinary'),undefined);
 assert.equal(find(s,'b','rite-attend').seconds,first.seconds-15);
 act(s,history,'b','rite-attend');
 act(s,history,'b','rite-service','ordinary');
 assert.equal(find(s,'c','rite-attend').seconds,first.seconds-15);
 act(s,history,'a','rite-festival');
 assert.equal(find(s,'a','rite-festival'),undefined);
 s.actors.a.location=s.actors.c.location='road';
 assert.equal(find(s,'c','rite-carry'),undefined);
 assert.equal(find(s,'c','rite-attend'),undefined);
 act(s,history,'a','rite-carry');
 assert.equal(find(s,'a','rite-carry'),undefined);
 assert.equal(livedFaith(s,'c').local.find(o=>o.subject==='windholm').visibility,'visiting');
 const heard=act(s,history,'c','rite-attend');
 assert.deepEqual(heard.learned,[first.learned[0]]);
 assert.equal(s.patronageFaith,undefined);
 s.time+=86400;
 assert.equal(find(s,'c','rite-attend'),undefined);
 validateRites(s,history);
 Object.values(s.riteLife.gatherings)[0].workers.a='runic';
 assert.throws(()=>validateRites(s,history),/invalid lived/);
});

test('An attained discipline changes the work done and the cost for later guests',()=>{
 const paths=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism'];
 for(const path of paths){
  const s=village(),history=[];
  act(s,history,'a','rite-attend');
  assert.equal(find(s,'a','rite-service',path),undefined);
  const book=path==='soul'?'souls':path;
  s[book]={a:{proofs:[],circle:0,order:0}};
  assert.equal(find(s,'a','rite-service',path),undefined);
  s[book].a=path==='arcane'?{circle:1}:path==='runic'?{order:1}:path==='martial'?{mc01:{},proofs:['flesh']}:{proofs:['first']};
  const previous=structuredClone(s[book]),before=find(s,'b','rite-attend');
  const work=act(s,history,'a','rite-service',path);
  assert.ok(work.stamina>0&&work.seconds>0);
  assert.ok(find(s,'b','rite-attend').seconds<before.seconds);
  assert.equal(find(s,'a','rite-service','ordinary'),undefined);
  assert.deepEqual(s[book],previous);
 }
});

test('Local calendar limits a gathering and only known open rifts support the paired bells',()=>{
 const s=village(),history=[];
 s.calendars.common.day=14;
 s.dimensionalAnchors={x:{location:'ford',fact:'fact-x'}};
 s.dimensionalRifts={r:{from:'x',to:'y',opensAt:0,closesAt:64000,fact:'fact-r'}};
 s.actors.a.knowledge=['fact-x'];
 assert.equal(livedFaith(s,'a').climate.openRifts,0);
 s.actors.a.knowledge.push('fact-r');
 assert.ok(find(s,'a','rite-attend',undefined,'threshold'));
 assert.equal(find(s,'b','rite-attend',undefined,'threshold'),undefined);
 act(s,history,'a','rite-attend');
 act(s,history,'a','rite-festival');
 s.dimensionalRifts.r.severedAt=s.time;
 assert.equal(livedFaith(s,'a').climate.openRifts,0);
 s.time=86399;
 assert.deepEqual(livedFaith(s,'c').options,[]);
 s.time++;
 assert.ok(find(s,'a','rite-attend'));
 assert.equal(livedFaith(s,'a').local[0].festival,false);
});

test('The two names require a living, locally present ascended guest',()=>{
 const s=village(),history=[];
 delete s.actors.c.living.health.stamina;
 s.divinities={a:{origin:'traditional'},b:{origin:'postmortem'}};
 s.actors.b.location='road';
 assert.equal(livedFaith(s,'c').climate.ascended,0);
 assert.equal(find(s,'c','rite-attend',undefined,'ascent'),undefined);
 s.actors.b.location='ford';
 assert.ok(find(s,'c','rite-attend',undefined,'ascent'));
 s.actors.b.living.health.hp=0;
 assert.equal(find(s,'c','rite-attend',undefined,'ascent'),undefined);
 const x=act(s,history,'c','rite-attend');
 assert.equal(x.stamina,0);
 assert.ok(x.seconds>0);
});

test('A built sanctuary honours another patron’s pilgrim only while both houses can offer welcome',()=>{
 const s=village();
 s.actors.b.location=s.actors.c.location='road';
 s.divinities={b:{origin:'traditional'},c:{origin:'traditional'}};
 s.world.entities['power-hearth']={kind:'church',name:'Hearth',links:[]};
 s.patronages={b:{organisation:'power-hearth',location:'road',status:'recognised'},c:{organisation:'stars',location:'road',status:'recognised'}};
 s.mysticismSites={lamp:{patron:'b',location:'ford',fact:'lamp'}};
 s.patronageShrines={lamp:{status:'built'}};
 s.actors.b.knowledge=['lamp'];
 s.divineHospitality={pact:{first:'b',second:'c',at:0,until:1000,status:'signed'}};
 const guest=()=>find(s,'a','rite-attend',undefined,'power-hearth');
 assert.equal(guest().welcome,false);
 s.patronageFaith={a:'c'};
 assert.equal(guest().welcome,true);
 assert.equal(guest().seconds,120);
 assert.equal(guest().stamina,1);
 s.time=881;
 assert.equal(guest().welcome,false);
 s.patronageShrines.lamp.status='planned';
 assert.equal(guest(),undefined);
 assert.deepEqual(s.patronageFaith,{a:'c'});
});
