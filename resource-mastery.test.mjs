import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceProfile,resourceSkills,resourceLesson,resourcePracticeBoundary,focusOptions,validFocus,recordResourcePromotion} from './resource-mastery.mjs';
import {withCalendarHistory} from './campaign-history.mjs';

// Settled native receipts exercise the journal projection independently of
// action preparation and without writing a parallel record of skill points.
const paths={
 martial:['cultivation',{awake:true},['circulate','study-technique']],
 arcane:['arcaneCultivation',{circle:0,stability:100},['circulate','practice-spell']],
 soul:['soulCultivation',{proofs:['awaken'],integrity:100,coherence:100},['meditate','study-perception']],
 runic:['runicCultivation',{order:0},['study-glyph','practice-pattern']],
 dimensional:['dimensional',{proofs:['awaken'],strain:0,integrity:30},['recover','study']],
 transmutation:['transmutation',{proofs:['perception'],strain:0},['generate-charge','study']],
 covenant:['covenant',{proofs:['perception'],strain:0},['resonate','study']],
 mysticism:['mysticism',{proofs:['Communion']},['prepare-rite','study-liturgy']]
};
const gains={
 circulate:{vitalDelta:4},'study-technique':{practiceDelta:3},'practice-spell':{practiceDelta:1},
 meditate:{suDelta:2},'study-perception':{studyDelta:1},'study-glyph':{studyDelta:4},
 'practice-pattern':{practiceDelta:1},recover:{sruDelta:3},study:{studyDelta:3},
 'generate-charge':{gcuDelta:4},resonate:{cruDelta:1},'prepare-rite':{chargeDelta:1},'study-liturgy':{liturgyGain:3}
};
const record=system=>system==='soul'?'souls':system;
function fixture(){
 const s={actors:{a:{},b:{}},targets:{},history:{}};
 for(const [system,[,initial,kinds]] of Object.entries(paths)){
  s[record(system)]={a:{law:system,...initial},b:{law:system,...initial}};
  s[system+'Laws']={[system]:{mastery:3,stability:100,strain:30,maxStrain:24,integrity:30}};
  for(const kind of kinds)s.targets[system+'-'+kind]={[system]:{kind,law:system,seconds:60}};
 }
 return s;
}
function event(system,kind,skill,elapsed=60){
 const [field]=paths[system];
 return {encounterAction:{actorId:'a',intent:'cultivate-'+system,targetId:system+'-'+kind},
  result:{status:'committed',elapsed,roll:12,success:true,manaDelta:system==='arcane'?4:0,
   ...(skill?{resourceFocus:{system,skill}}:{}),[field]:{kind,success:true,...gains[kind]}}};
}
const martial=s=>resourceProfile(s,'a','martial');
test('a player promotion uses the indexed paid lesson exactly once, never an NPC agenda or saved milestone',()=>{
 for(const [system,[,,[kind]]] of Object.entries(paths)){
  const s=fixture(),skill=resourceLesson(system,kind);
  const project=({encounterAction:q,result:r})=>recordResourcePromotion(s,q,s.targets[q.targetId],r);
  const first=event(system,kind,undefined,47*60);
  first.result.sustained={sessions:47,requested:47};
  first.result.aetherDensity=150;
  first.result.resourcePromotion={system,skill,bonus:5};
  let scans=0;
  s.history=new Proxy({first},{ownKeys(t){scans++;return Reflect.ownKeys(t);}});
  const h=event(system,kind);
  h.result.aetherDensity=150;
  s.actors.a.controller='world';
  project(h);
  assert.equal(h.result.resourcePromotion,undefined);
  assert.equal(scans,0);
  s.actors.a.controller='player';
  withCalendarHistory(s,append=>{
   const row=()=>resourceProfile(s,'a',system).skills[skill];
   assert.equal(row().practice,58);
   project(h);
   assert.deepEqual(h.result.resourcePromotion,{system,skill,bonus:1});
   assert.equal(row().practice,58);
   s.history.paid=h;append(s,'paid');
   assert.equal(row().practice,60);
   assert.equal(row().stage,'Initiate');
   const next=event(system,kind);
   project(next);
   assert.equal(next.result.resourcePromotion,undefined);
   assert.equal(scans,1);
  });
 }
});
test('each path can earn all five practices without borrowing from another skill or actor',()=>{
 assert.deepEqual(Object.keys(resourceSkills).sort(),Object.keys(paths).sort());
 for(const [system,[,,kinds]] of Object.entries(paths)){
  const s=fixture(),initial=resourceProfile(s,'a',system);
  assert.equal(Object.keys(initial.skills).length,5);
  for(const skill of Object.keys(resourceSkills[system])){
   const kind=kinds.find(k=>focusOptions(s.targets[system+'-'+k]).includes(skill));
   assert.ok(kind,system+' '+skill);
   const h=event(system,kind,skill);
   assert.ok(validFocus({...s.targets[h.encounterAction.targetId],resourceFocus:h.result.resourceFocus}));
   const applied=['study-technique','practice-spell','practice-pattern'].includes(kind);
   // Exercise long-run arithmetic on compressed, attributed history.
   // The test never requests an actual skip or assumes time is free.
   const sessions=applied?15728640/4:(3840+4*(15728640-3840))/2;
   h.result.sustained={requested:sessions,sessions,stop:'requested'};
   h.result.elapsed=sessions*60;
   s.history={batch:h};
   const p=resourceProfile(s,'a',system);
   assert.equal(p.skills[skill].practice,15728640);
   assert.equal(p.skills[skill].bonus,10);
   assert.equal(p.skills[skill].stage,'Pinnacle');
   assert.equal(p.skills[skill].next,null);
   assert.equal(p.skills[skill].nextStage,null);
   assert.equal(resourcePracticeBoundary(s,'a',system,kind,skill,60),Infinity);
   assert.equal(Object.values(p.skills).filter(e=>e.practice).length,1);
   assert.ok(Object.keys(p.quality).some(k=>p.quality[k]>initial.quality[k]));
   assert.deepEqual(resourceProfile(s,'b',system),initial);
   const other=system==='martial'?'arcane':'martial';
   assert.equal(resourceProfile(s,'a',other).skills.circulation.practice,0);
  }
 }
});

test('one paid focus redirects the default lesson and short cuts cannot multiply an award',()=>{
 const s=fixture(),t=s.targets['martial-circulate'];
 assert.equal(resourceLesson('martial','circulate'),'circulation');
 assert.equal(validFocus({...t,resourceFocus:{system:'arcane',skill:'circulation'}}),false);
 assert.equal(validFocus({...t,resourceFocus:{system:'martial',skill:'reinforcement'}}),false);
 assert.equal(validFocus({...t,resourceFocus:{system:'martial',skill:'constructor'}}),false);
 assert.equal(validFocus({...t,resourceFocus:{system:'martial',skill:'control',practice:80}}),false);
 assert.deepEqual(focusOptions({martial:{kind:'assess'}}),[]);
 s.history.a=event('martial','circulate');
 s.history.b=event('martial','circulate','purification');
 assert.equal(martial(s).skills.circulation.practice,1);
 assert.equal(martial(s).skills.purification.practice,2);
 const split=fixture();
 for(let i=0;i<60;i++){
  split.history['o'+i]=event('martial','circulate',undefined,1);
  split.history['f'+i]=event('martial','circulate','purification',1);
 }
 assert.deepEqual(martial(split),martial(s));
 s.history.a.result.elapsed=86400;
 assert.deepEqual(martial(split),martial(s));
});

test('sustained work counts only completed sessions and reaches the same thresholds as separate actions',()=>{
 const s=fixture(),single=fixture(),h=event('martial','circulate',undefined,14400);
 h.result.sustained={requested:10000,sessions:240,stop:'reserve-full'};
 s.history.batch=h;
 for(let i=0;i<240;i++)single.history[i]=event('martial','circulate');
 assert.deepEqual(martial(single),martial(s));
 assert.equal(martial(s).skills.circulation.bonus,2);
 assert.equal(martial(s).skills.circulation.stage,'Apprentice');
 h.result.sustained.sessions=0;
 assert.equal(martial(s).skills.circulation.practice,0);
});

test('pauses between NPC exercises do not count as handling time',()=>{
 const s=fixture();
 const h=event('martial','circulate',undefined,330);
 h.result.sustained={sessions:4,requested:4,intervals:210};
 s.history.paid=h;
 assert.equal(martial(s).skills.circulation.practice,2);
 h.result.sustained.intervals=-1;
 assert.equal(martial(s).skills.circulation.practice,0);
});

test('ninety seconds of paid channel work leaves a novice, with all practice still credited',()=>{
 const s=fixture();
 for(let i=0;i<3;i++)s.history[i]=event('martial','circulate','compression',30);
 const e=martial(s).skills.compression;
 assert.equal(e.practice,3);
 assert.equal(e.bonus,0);
 assert.equal(e.stage,'Novice');
 assert.equal(e.next,60);
 assert.equal(e.nextStage,'Initiate');
 assert.equal(martial(s).quality.density,100);
 assert.equal(resourcePracticeBoundary(s,'a','martial','circulate','compression',30),57);
});

test('only paid successes use the local density at settlement, with exact pooling and a bounded influence',()=>{
 const exercise=(density,seconds=60)=>{
  const h=event('martial','circulate','compression',seconds);
  if(density!==undefined)h.result.aetherDensity=density;
  return h;
 };
 for(const [density,points,sessions] of [[20,8,38],[60,8,38],[undefined,10,30],[100,10,30],[150,12,24],[200,12,24]]){
  const s=fixture();
  assert.equal(resourcePracticeBoundary(s,'a','martial','circulate','compression',60,density),sessions);
  for(let i=0;i<5;i++)s.history[i]=exercise(density);
  assert.equal(martial(s).skills.compression.practice,points);
  const x=exercise(density,60*5);
  x.result.sustained={requested:100,sessions:5};
  const single={...s,history:{x}};
  assert.deepEqual(martial(s),martial(single));
 }
 const s=fixture(),split=fixture();
 for(const [i,density] of [61,135,149,77,67].entries()){
  s.history[i]=exercise(density);
  for(let n=0;n<60;n++)split.history[i*60+n]=exercise(density,1);
 }
 assert.deepEqual(martial(s),martial(split));
 assert.equal(martial(s).skills.compression.practice,9);
 assert.equal(martial(s).skills.compression.towardPractice,53.4);
 const until=resourcePracticeBoundary(s,'a','martial','circulate','compression',27,137);
 for(let i=0;i<until;i++){
  assert.equal(martial(s).skills.compression.bonus,0);
  s.history['work-'+i]=exercise(137,27);
 }
 assert.equal(martial(s).skills.compression.bonus,1);
 assert.equal(martial(s).quality.density,110);
});

test('the next proficiency boundary includes only setbacks released by further success',()=>{
 const s=fixture();
 for(let i=0;i<100;i++){
  const h=event('martial','circulate','control');
  h.result.aetherDensity=200;
  h.result.cultivation.success=h.result.success=false;
  h.result.cultivation.vitalDelta=0;
  s.history[i]=h;
 }
 assert.equal(martial(s).skills.control.setbacks,100);
 assert.equal(martial(s).skills.control.practice,0);
 assert.equal(resourcePracticeBoundary(s,'a','martial','circulate','control',60),20);
 for(let i=0;i<20;i++){
  assert.equal(martial(s).skills.control.bonus,0);
  s.history['work-'+i]=event('martial','circulate','control');
 }
 assert.equal(martial(s).skills.control.bonus,1);
});

test('no credit from previews, refusals, missing attribution, empty recovery, interruption or a different owner',()=>{
 const s=fixture(),initial=martial(s);
 for(const [id,mutate] of Object.entries({
  missing:h=>delete h.encounterAction,unknown:h=>delete h.encounterAction.actorId,
  other:h=>h.encounterAction.actorId='b',wrong:h=>h.encounterAction.intent='cultivate-soul',
  target:h=>h.encounterAction.targetId='martial-study-technique',
  preview:h=>h.result.status='preview',blocked:h=>h.result.status='blocked',empty:h=>h.result.cultivation.vitalDelta=0,
  invalid:h=>h.result.resourceFocus.system='arcane',bad:h=>h.result.resourceFocus.skill='reinforcement',
  interrupted:h=>h.result.nativeExchange={interrupted:true},zero:h=>h.result.elapsed=0,
  stale:h=>h.result.cultivation.success=false
 })){
  const h=event('martial','circulate','compression');
  mutate(h);s.history[id]=h;
 }
 assert.deepEqual(martial(s),initial);
 s.history.valid=event('martial','circulate','compression');
 s.targets['martial-circulate'].martial.law='other';
 assert.deepEqual(martial(s),initial);
});

test('rolled setbacks teach within the existing cap and repeated calendar reads cannot replay credit',()=>{
 const s=fixture();
 withCalendarHistory(s,append=>{
  assert.equal(martial(s).skills.control.practice,0);
  for(let i=0;i<12;i++){
   const h=event('martial','circulate','control');
   h.result.cultivation.success=h.result.success=false;
   h.result.cultivation.vitalDelta=0;
   s.history[i]=h;append(s,i);
   assert.equal(martial(s).skills.control.practice,0);
   assert.equal(martial(s).skills.control.setbacks,i+1);
  }
  s.history.x=event('martial','circulate','control');append(s,'x');
  const row=martial(s).skills.control;
  assert.equal(row.practice,4);
  row.practice=999;
  assert.equal(martial(s).skills.control.practice,4);
 });
 assert.equal(martial(s).skills.control.practice,4);
});

test('access, structural quality, injury and strain stay live while reserves, permission and history stay unchanged',()=>{
 const s=fixture();
 s.martial.a.awake=false;s.arcane.a.circle=-1;s.mysticism.a.proofs=[];
 for(const k of ['arcane','martial','mysticism','godhood','constructor'])assert.equal(resourceProfile(s,'a',k),undefined);
 s.martial.a.awake=true;s.martial.a.depth={sea:true};s.martial.a.mc01={condensed:true,core:true};
 s.martialLaws.martial.refinementLaw=true;
 s.actors.a.living={health:{injuries:[{site:'meridian'}]}};
 s.covenant.a.strain=12;s.souls.a.coherence=37;
 s.runic.a.patterns={ward:3};s.runicPatterns={ward:{}};
 const untouched=structuredClone(s);
 assert.equal(martial(s).quality.density,140);
 assert.equal(martial(s).quality.stability,80);
 assert.equal(resourceProfile(s,'a','covenant').quality.stability,50);
 assert.equal(resourceProfile(s,'a','soul').quality.stability,37);
 const external=resourceProfile(s,'a','runic');
 assert.equal(external.quality.density,105);
 assert.equal('charge' in external,false);
 assert.deepEqual(s,untouched);
});

test('partial refinement does not count as a finished channel or a fully mastered pattern',()=>{
 const s=fixture();
 s.martialLaws.martial.depth={refinement:{first:20}};
 s.martial.a.depth={refined:{first:19}};
 assert.equal(martial(s).quality.purity,60);
 s.martial.a.depth.refined.first++;
 assert.equal(martial(s).quality.purity,62);
 s.runic.a.patterns={ward:2};s.runicPatterns={ward:{}};
 assert.equal(resourceProfile(s,'a','runic').quality.density,100);
 Object.assign(s.soulLaws.soul,{traits:{},fortification:25});
 s.souls.a.proofs=['awaken','perceive','fortify'];
 const soul=resourceProfile(s,'a','soul');
 assert.equal(soul.foundation.condition,80);
 assert.equal(soul.skills.pressure.demonstrated,1);
 assert.equal(soul.skills.pressure.practice,0);
 assert.equal(soul.quality.stability,80);
});

test('earlier handling moves the live pricing boundary for every skill, never the routine taper',()=>{
 for(const [k,[,,kinds]] of Object.entries(paths))for(const skill of Object.keys(resourceSkills[k])){
  const s=fixture(),id=kinds.find(t=>focusOptions(s.targets[k+'-'+t]).includes(skill));
  s.openingResourcePractice={fact:'life',resourcePractice:{[k]:{[skill]:511}}};
  const count=resourcePracticeBoundary(s,'a',k,id,skill,60);
  assert.ok(Number.isSafeInteger(count)&&count>=2&&count<=120,k+' '+skill);
  const status=()=>resourceProfile(s,'a',k).skills[skill];
  const through=event(k,id,skill,60*(count-1));
  through.result.sustained={sessions:count-1,requested:count};
  s.history.until=through;
  assert.equal(status().stage,'Virtuoso');
  assert.equal(resourcePracticeBoundary(s,'a',k,id,skill,60),1);
  s.history.last=event(k,id,skill);
  assert.equal(status().stage,'Master');assert.equal(status().routineRate,100);
 }
});
