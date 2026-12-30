import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceProfile,resourcePracticeBoundary,resourceSkills,recordResourcePromotion,focusOptions} from './resource-mastery.mjs';
import {validateEnergyUse} from './energy-behaviour.mjs';
import {withCalendarHistory} from './campaign-history.mjs';

// Each example supplied to the practice owner is a closed native payment.
// Issuing those payments and checking consent remain the native owner's job.
const cases={
 martial:['techniqueUse','vitalDelta','control',{awake:true},{depth:{techniques:{sweep:{practice:10,proven:true}}}}],
 arcane:['spellUse','manaDelta','weaving',{circle:0,stability:100},{spells:{bolt:{practice:10,proven:true}}}],
 soul:['soulUse','suDelta','pressure',{proofs:['awaken'],integrity:100,coherence:100},{proofs:['awaken','perceive']}],
 runic:['runeUse','chargeDelta','activation',{order:0},{patterns:{pair:10}}],
 dimensional:['dimensional','sruDelta','coordinates',{proofs:['awaken'],strain:0,integrity:100},{proofs:['awaken','orient']}],
 transmutation:['transmutation','gcuDelta','cellular',{proofs:['perception'],strain:0},{proofs:['perception','attunement','cellular']}],
 covenant:['covenant','cruDelta','synchronisation',{proofs:['perception'],strain:0},{proofs:['perception','communion','attunement']}],
 mysticism:['mysticism','chargeSpent','invocation',{proofs:['Communion']},{proofs:['Communion','Consecration','Benediction']}]
};
function fixture(k,proven=false){
 const [,,,initial,proof]=cases[k];
 const state={law:'local',...initial,...(proven?proof:{})};
 return {time:6000,actors:{a:{controller:'player'},b:{controller:'world'}},targets:{},history:{},
  [k==='soul'?'souls':k]:{a:state,b:structuredClone(state)},
  runicPatterns:{pair:{glyphs:['heat','light']}},[k+'Laws']:{local:{mastery:10,glyphs:{heat:{kind:'root'},light:{kind:'root'}},
   strain:10,maxStrain:10,integrity:100,stability:100}}};
}
function use(system,paid=50,available=100,elapsed=60){
 const [field,delta]=cases[system];
 return {result:{status:'committed',elapsed,success:true,[field]:{[delta]:delta==='chargeSpent'?paid:-paid}},
  energyUse:{actorId:'a',system,at:3600,rate:2,load:50,paid,available}};
}
const lesson=(s,k)=>resourceProfile(s,'a',k).skills[cases[k][2]];
test('specific native proof across eight systems sets a floor without creating journal practice',()=>{
 assert.deepEqual(Object.keys(cases),Object.keys(resourceSkills));
 for(const [k,[,,skill]] of Object.entries(cases)){
  const s=fixture(k,true),before=structuredClone(s),raw=fixture(k);
  const p=lesson(s,k);
  assert.equal(lesson(raw,k).bonus,0,k);
  assert.equal(p.practice,0,k);
  assert.equal(p.practiceStage,'Novice',k);
  assert.equal(p.demonstratedStage,'Initiate',k);
  assert.equal(p.bonus,1,k);
  assert.equal(p.next,240,k);
  assert.deepEqual(s,before);
  withCalendarHistory(s,append=>{
   for(let i=1;i<=120;i++){
    const h=use(k);
    validateEnergyUse(s,h);
    recordResourcePromotion(s,{actorId:'a',intent:'attempt'},null,h.result,h.energyUse);
    if(i===120)assert.deepEqual(h.result.resourcePromotion,{system:k,skill,bonus:2});
    else assert.equal(h.result.resourcePromotion,undefined);
    s.history['action-'+i]=h;
    append(s,'action-'+i);
    const x=lesson(s,k);
    assert.equal(x.practice,2*i,k);
    assert.equal(x.bonus,i<120?1:2,k);
   }
   assert.deepEqual(lesson(s,k),resourceProfile({...s,history:structuredClone(s.history)},'a',k).skills[skill]);
  });
  assert.equal(resourceProfile(s,'b',k).skills[skill].practice,0,k);
  assert.equal(Object.values(resourceProfile(s,'a',k).skills).filter(x=>x.practice).length,1,k);
 }
});

test('a large short release counts, a nearly empty vessel cannot exaggerate a trick, and one use can never pay twice',()=>{
 const k='arcane',s=fixture(k);
 const tiny=use(k,1,1,1),heavy=use(k,50,100,1);
 s.history={tiny};
 assert.equal(lesson(s,k).towardPractice,5);
 s.history={heavy};
 assert.equal(lesson(s,k).practice,1);
 assert.equal(lesson(s,k).towardPractice,1);
 s.history={expensive:use(k,Number.MAX_SAFE_INTEGER-1,Number.MAX_SAFE_INTEGER,1)};
 assert.equal(lesson(s,k).practice,2);
 assert.equal(lesson(s,k).towardPractice,0);
 for(const change of [
  h=>h.result.success=false,h=>h.result.elapsed=0,h=>h.result.combat={interrupted:true},
  h=>h.result.status='rejected',h=>h.energyUse.actorId='b',h=>h.energyUse.paid=51,
  h=>h.energyUse.available=49,h=>h.energyUse.system='martial',h=>h.result.spellUse.manaDelta=0,
  h=>h.encounterAction={actorId:'b',intent:'attempt'},h=>h.encounterAction={actorId:'a',intent:'cultivate-arcane'},
  h=>h.result.resourceFocus={system:'arcane',skill:'weaving'},h=>delete h.energyUse
 ]){
  const h=use(k);
  change(h);s.history={h};
  assert.equal(lesson(s,k).practice,0);
  assert.equal(lesson(s,k).towardPractice,0);
 }
});

test('each earned tier needs its own full practice threshold and gives exactly one notice on crossing',()=>{
 const k='arcane',s=fixture(k);
 const target=s.targets.class={arcane:{kind:'study-principle',law:'local'}};
 const q={actorId:'a',targetId:'class',intent:'cultivate-arcane'};
 function success(count){
  return {status:'committed',success:true,elapsed:60*count,sustained:{requested:count,sessions:count},
   resourceFocus:{system:k,skill:'weaving'},arcaneCultivation:{kind:'study-principle',success:true,studyDelta:count}};
 }
 // These compressed journal entries check the threshold arithmetic only.
 // One real request still obeys the native session and time limits.
 const points=[60,240,960,3840,15360,61440,245760,983040,3932160,15728640];
 for(const [i,threshold] of points.entries()){
  const before=lesson(s,k);
  const count=(threshold-before.practice)*(i>=4?4:1)/2;
  assert.equal(resourcePracticeBoundary(s,'a',k,target.arcane.kind,'weaving',60),count);
  const almost=success(count-1);
  recordResourcePromotion(s,q,target,almost);
  assert.equal(almost.resourcePromotion,undefined);
  s.history['almost-'+i]={encounterAction:q,result:almost};
  assert.equal(lesson(s,k).bonus,i);
  const final=success(1);
  recordResourcePromotion(s,q,target,final);
  assert.equal(final.resourcePromotion.bonus,i+1);
  s.history['done-'+i]={encounterAction:q,result:final};
  assert.equal(lesson(s,k).practice,threshold);
  assert.equal(lesson(s,k).bonus,i+1);
 }
 assert.equal(resourcePracticeBoundary(s,'a',k,target.arcane.kind,'weaving',60),Infinity);
 assert.equal(lesson(s,k).stage,'Pinnacle');
});

test('practical work, paced study, and hard proofs use different weights without counting idle time',()=>{
 const s=fixture('arcane');
 const points=(kind,elapsed)=>{
  s.targets.course={arcane:{kind,law:'local'}};
  s.history={h:{encounterAction:{actorId:'a',intent:'cultivate-arcane',targetId:'course'},
   result:{status:'committed',success:true,elapsed,manaDelta:1,
    arcaneCultivation:{kind,success:true,studyDelta:1,practiceDelta:1}}}};
  return Object.values(resourceProfile(s,'a','arcane').skills).reduce((n,p)=>n+p.practice,0);
 };
 assert.equal(points('circulate',300),1);
 assert.equal(points('study-principle',300),5);
 assert.equal(points('practice-spell',300),10);
 assert.equal(points('practice-spell',86400),10);
 assert.equal(points('prove-spell',8),6);
 assert.equal(points('prove-spell',300),15);
 for(const kind of ['assess','dismiss-sustained','decline','offer-pact','wait'])assert.equal(points(kind,3600),0);
});

test('even fifteen proven spells cannot supply Expert, Master, a native grant, or unearned hours',()=>{
 const s=fixture('arcane');
 s.arcane.a.circle=12;
 s.arcane.a.spells=Object.fromEntries(Array.from({length:15},(_,i)=>['spell-'+i,{practice:10000,proven:false}]));
 assert.equal(lesson(s,'arcane').bonus,0);
 for(const x of Object.values(s.arcane.a.spells))x.proven=true;
 assert.equal(lesson(s,'arcane').bonus,3);
 assert.equal(lesson(s,'arcane').practice,0);
 assert.equal(resourcePracticeBoundary(s,'a','arcane','circulate','weaving',60),1920);
 s.arcane.a.circle=-1;
 assert.equal(resourceProfile(s,'a','arcane'),undefined);
});

test('weighted seconds with a proof floor, old setbacks, pauses, short work and ambient fractions cross on the exact paid session',()=>{
 for(const [kind,duration,density] of [['practice-spell',17,93],['study-principle',180,118],['circulate',27,151],['practice-spell',600,22]]){
  const s=fixture('arcane',true);
  s.targets.training={arcane:{kind,law:'local'}};
  const event=(sessions,success=true,intervals=0)=>({
   encounterAction:{actorId:'a',targetId:'training',intent:'cultivate-arcane'},
   result:{status:'committed',roll:success?17:2,elapsed:duration*sessions+intervals,success,
    resourceFocus:{system:'arcane',skill:'weaving'},manaDelta:1,...(success?{aetherDensity:density}:{}),
    ...(sessions>1?{sustained:{requested:10000,sessions,intervals}}:{}),
    arcaneCultivation:{kind,success,studyDelta:1,practiceDelta:1}}
  });
  for(let i=0;i<17;i++)s.history['failure-'+i]=event(1,false);
  s.history.first=event(1);
  const remaining=()=>resourcePracticeBoundary(s,'a','arcane',kind,'weaving',duration,density);
  const n=remaining(),prior=structuredClone(s);
  assert(n>1&&Number.isFinite(n));
  s.history.near=event(n-1,true,n>2?234:0);
  assert.equal(remaining(),1);
  assert.equal(lesson(s,'arcane').stage,'Initiate');
  const last=event(1);
  recordResourcePromotion(s,last.encounterAction,s.targets.training,last.result);
  assert.equal(last.result.resourcePromotion.bonus,2);
  s.history.last=last;
  assert.equal(lesson(s,'arcane').stage,'Apprentice');
  for(let i=0;i<n;i++)prior.history['single-'+i]=event(1);
  assert.deepEqual(lesson(s,'arcane'),lesson(prior,'arcane'));
 }
});

test('every speciality has a path through ordinary practice, separate from one-time proofs or senior arts',()=>{
 const work={
  martial:['circulate','reinforce'],arcane:['circulate','practice-spell'],soul:['meditate','study-perception'],
  runic:['charge-core','repair-artifact'],dimensional:['recover','stabilize','traverse'],
  transmutation:['generate-charge','study'],covenant:['resonate','study'],mysticism:['prepare-rite']
 };
 for(const [k,kinds] of Object.entries(work)){
  const choices=new Set(kinds.flatMap(kind=>focusOptions({[k]:{kind}})));
  assert.deepEqual([...choices].sort(),Object.keys(resourceSkills[k]).sort(),k);
 }
});

test('the old mastery total earns Expert and no background can supply high mastery',()=>{
 const s=fixture('arcane'),k='arcane';
 const add=(kind,count)=>{
  const t=s.targets[kind]={arcane:{kind,law:'local'}};
  const q={actorId:'a',intent:'cultivate-arcane',targetId:kind};
  const r={status:'committed',success:true,elapsed:count*60,resourceFocus:{system:k,skill:'weaving'},
   sustained:{sessions:count,requested:count},arcaneCultivation:{kind,success:true,studyDelta:1,practiceDelta:1},manaDelta:1};
  recordResourcePromotion(s,q,t,r);
  s.history['payment-'+Object.keys(s.history).length]={encounterAction:q,result:r};
  return r.resourcePromotion;
 };
 add('study-principle',1920);
 assert.equal(lesson(s,k).routineRate,25);
 add('circulate',240);
 assert.equal(lesson(s,k).stage,'Expert');
 assert.equal(lesson(s,k).practice,3960);
 assert.equal(resourcePracticeBoundary(s,'a',k,'study-principle','weaving',60),22800);
 assert.equal(resourcePracticeBoundary(s,'a',k,'practice-spell','weaving',60),2850);
 assert.equal(add('practice-spell',2850).bonus,5);
 assert.equal(lesson(s,k).stage,'Virtuoso');
 for(let i=0;i<12;i++)add('practice-spell',959);
 add('practice-spell',11);
 assert.equal(lesson(s,k).practice,61436);
 assert.equal(resourcePracticeBoundary(s,'a',k,'practice-spell','weaving',60),1);
 assert.equal(add('practice-spell',1).bonus,6);
 assert.equal(lesson(s,k).stage,'Master');
 assert.equal(lesson(s,k).practice,61440);
 assert.equal(lesson(s,k).next,245760);
});

test('a partial drill crossing the taper preserves quarters, local density and mixed work across splitting and reordering',()=>{
 const s=fixture('martial');
 const k='martial',get=x=>resourceProfile(x,'a',k).skills.control;
 function pay(kind,seconds,n=1,density,intervals=0){
  s.targets[kind]={martial:{law:'local',kind}};
  return {encounterAction:{actorId:'a',intent:'cultivate-martial',targetId:kind},
   result:{status:'committed',success:true,elapsed:seconds*n+intervals,resourceFocus:{system:k,skill:'control'},
    ...(density?{aetherDensity:density}:{}),...(n>1?{sustained:{sessions:n,requested:n,intervals}}:{}),
    cultivation:{kind,success:true,vitalDelta:1,practiceDelta:1}}};
 }
 const initial=pay('circulate',60,1919),bridge=pay('circulate',59),part=pay('circulate',1,7,117,38);
 const practical=pay('study-technique',60,2879);
 s.history={initial,bridge,part,practical};
 const row=get(s);
 assert.equal(row.practice,15356);assert.equal(row.routineRate,25);
 assert.equal(row.towardPractice,3.2975);
 assert.equal(row.bonus,4);
 const split={...s,history:{practical,initial,bridge}};
 for(let i=0;i<7;i++)split.history['p'+i]=pay('circulate',1,1,117);
 assert.deepEqual(get(split),row);
 const boundary=state=>resourcePracticeBoundary(state,'a',k,'circulate','control',17,117);
 const n=boundary(s);
 assert.equal(n,26);
 s.history.near=pay('circulate',17,n-1,117);
 assert.equal(boundary(s),1);
 assert.equal(get(s).bonus,4);
 s.history.last=pay('circulate',17,1,117);assert.equal(get(s).bonus,5);
});

test('opening practice uses each handling skill’s own ladder, then live work continues on the same thresholds',()=>{
 for(const k of Object.keys(cases)){
  const s=fixture(k,true),[,,skill]=cases[k];
  for(const key of Object.keys(resourceSkills[k])){
   for(const [hours,stage] of [[1,'Initiate'],[2,'Apprentice'],[8,'Adept'],[32,'Expert'],[128,'Virtuoso'],
     [511,'Virtuoso'],[512,'Master'],[2048,'Grandmaster'],[8192,'Sage'],[32768,'Transcendent'],[131072,'Pinnacle']]){
    s.openingResourcePractice={fact:'fact-life',resourcePractice:{[k]:{[key]:hours}}};
    const p=resourceProfile(s,'a',k);
    assert.equal(p.skills[key].stage,stage,k+' '+key);
    assert.equal(p.skills[key].practice,120*hours);
    assert.equal(p.skills[key].successes,0);
    assert.equal(p.skills[key].routineRate,100);
    for(const x of Object.values(p.skills))if(x.skill!==key)assert.equal(x.practice,0);
   }
  }
  s.openingResourcePractice={fact:'fact-life',resourcePractice:{[k]:{[skill]:511}}};
  for(let i=0;i<60;i++){
   const h=use(k);
   recordResourcePromotion(s,{actorId:'a',intent:'attempt'},null,h.result,h.energyUse);
   assert.deepEqual(h.result.resourcePromotion,i<59?undefined:{system:k,skill,bonus:6});
   s.history['application-'+i]=h;
  }
  assert.equal(lesson(s,k).stage,'Master');
  assert.equal(lesson(s,k).practice,61440);
  assert.equal(resourceProfile(s,'b',k).skills[skill].practice,0);
 }
});

test('a prior art supports only its practised handling. It never creates paid receipts or stacks with an explicit history',()=>{
 for(const [k,[,,skill]] of Object.entries(cases)){
  const s=fixture(k,true),get=()=>resourceProfile(s,'b',k).skills[skill];
  s.lifecycles={b:{ageSeconds:70*31536000,registeredAt:0}};
  s.actors.b.living={origin:'mortal',race:'human'};
  const entry=(world,revision)=>({result:{world,revision,status:'committed',elapsed:0}});
  const earlier={owner:'b',id:'art',discipline:k,maturity:'mature',design:{},mastered:['one','two','three']};
  s.history.opening=entry({historicalAttainment:{b:{fact:'life',systems:[k]}}},1);
  assert.equal(get().practice,0);
  s.history.arts=entry({priorPractice:{b:{fact:'art',systems:[k]}},personalArts:[earlier]},2);
  assert.equal(get().estimated,true);
  assert.equal(get().stage,'Master');
  assert.equal(get().successes,0);
  assert.equal(lesson(s,k).practice,0);
  const start=get();
  s.time+=365*86400;
  assert.deepEqual(get(),start);
  withCalendarHistory(s,append=>{
   assert.deepEqual(get(),start);
   s.history.correction=entry({priorPractice:{b:{fact:'record',systems:[],resourcePractice:{[k]:{[skill]:40}}}}},3);
   append(s,'correction');
   assert.equal(get().estimated,undefined);
   assert.equal(get().practice,4800);
   s.history.later=entry({npcDevelopment:{b:{fact:'later',time:120000,resourcePractice:{[k]:{[skill]:1}}}}},4);
   append(s,'later');
   assert.equal(get().historical,4920);
  });
  assert.equal(get().practice,4920);
  assert.equal(get().stage,'Expert');
 }
});
