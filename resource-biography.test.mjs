import test from 'node:test';
import assert from 'node:assert/strict';
import {liveArcaneSetup,gm,q} from './arcane-test-fixture.mjs';
import {resolve,validate,nativeProgressionReport,initializeGenesisHistoricalAttainment} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {registerBackgrounds} from './character-history.mjs';

const fact=(id,text='Ira studied the geometry of woven fire.')=>({[id]:{entityId:'ira',kind:'fact',discovery:'narrative',text}});
const enroll={ira:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'B'}}};
const native={arcane:{circle:1,learnedSpells:['spell-1']}};
const hours=weaving=>({arcane:{weaving}});
function newScholar(){
 const actor={controller:'world',location:'north-hall',mana:10,attribute:50,proficiency:3,knowledge:['fact-ira','fact-manual'],
  living:ordinaryHuman('Ira'),agency:{personality:{ambition:60,diligence:40,caution:50,compassion:50,sociability:50},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 return {actors:{ira:actor},lifecycles:{ira:{ageSeconds:40*31536000}},
  entities:{ira:{kind:'person',name:'Ira',summary:'A scholar of woven fire.',links:[{kind:'actor',id:'ira'}]}},
  facts:fact('fact-ira')};
}
const history=resourcePractice=>({...newScholar(),arcaneEnroll:enroll,historicalAttainment:{ira:{fact:'fact-ira',native,...(resourcePractice?{resourcePractice}:{})}}});
const study=(k,source,offer)=>({facts:fact(source),[k]:{ira:{fact:source,...offer}}});
const read=s=>resourceProfile(s,'ira','arcane')?.skills.weaving;
function commit(s,data){
 const x=gm(s,data);assert.equal(x.result.status,'committed',JSON.stringify(x.result));validate(x.state);
 return x.state;
}
function rejected(s,data){
 const before=JSON.stringify(s),out=gm(s,data);
 assert.equal(out.result.status,'rejected');
 assert.equal(out.state,s);
 assert.equal(JSON.stringify(s),before);
}
function wait(s,seconds){
 while(seconds){
  const n=Math.min(3600,seconds),out=resolve(s,q(s,'wait-'+n,'wait'),'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.equal(out.result.elapsed,n);
  s=out.state;seconds-=n;
 }
 return s;
}
function reload(s){
 const n=JSON.parse(JSON.stringify(s));validate(n);
 return n;
}
function credited(s,hours,live=0){
 const x=read(s);
 assert.equal(x.practice,120*hours+live);
 assert.equal(x.historical,120*hours);
 assert.equal(x.towardPractice,0);
 const profile=nativeProgressionReport(s,'ira','gm').resourceMastery.find(x=>x.system==='arcane');
 assert.deepEqual(profile.skills.weaving,x);
 assert.equal(resourceProfile(s,'a','arcane'),undefined);
}

test('the reserved genesis slot accepts an earlier practice record without playing out a lesson',()=>{
 const id='fact-player-native-attainment',ageSeconds=28*31536000;
 const s=commit(liveArcaneSetup(),{
  entities:{student:{kind:'person',name:'Arcanist',summary:'A scholar of woven fire.',links:[{kind:'actor',id:'a'}]}},
  facts:{[id]:{entityId:'student',kind:'fact',discovery:'narrative',text:'The scholar spent forty hours weaving fire.'}},
  lifecycles:{a:{ageSeconds}}
 });
 s.actors.a.knowledge.push(id,'fact-manual');
 registerBackgrounds(s,{actors:{a:s.actors.a},backgrounds:{a:{events:[{fact:id,ageSeconds}],careers:{},proofs:[]}}});
 const {time,revision}=s,history=structuredClone(s.history);
 initializeGenesisHistoricalAttainment(s,{native,resourcePractice:hours(40)});
 assert.deepEqual([s.time,s.revision],[time,revision]);
 assert.deepEqual(s.history,history);
 const n=reload(s),skill=resourceProfile(n,'a','arcane').skills.weaving;
 assert.equal(skill.practice,4800);
 assert.equal(skill.historical,4800);
 assert.equal(skill.stage,'Expert');
 assert.equal(skill.successes,0);
 rejected(n,{historicalAttainment:{a:{fact:id,native,resourcePractice:hours(50)}}});
 n.openingResourcePractice.resourcePractice.arcane.weaving++;
 assert.throws(()=>validate(n));
});

test('a new historical arcanist starts with documented practice, no extra time, energy or new spells',()=>{
 const s=liveArcaneSetup(),plain=commit(s,history()),n=commit(s,history(hours(40)));
 assert.equal(plain.time,s.time);
 assert.equal(n.time,s.time);
 assert.deepEqual(n.arcane.ira,plain.arcane.ira);
 assert.equal(n.actors.ira.mana,plain.actors.ira.mana);
 assert.equal(read(plain).practice,0);
 assert.equal(read(plain).demonstratedStage,'Initiate');
 assert.equal(read(n).stage,'Expert');
 const restored=reload(n);
 credited(restored,40);
 restored.history['gm-'+s.revision].result.world.historicalAttainment.ira.resourcePractice.arcane.weaving++;
 assert.throws(()=>validate(restored));
 assert.equal(s.actors.ira,undefined);
});

test('a fresh prior enrolment may document earlier weaving exactly once',()=>{
 const s=commit(liveArcaneSetup(),newScholar());
 assert.equal(read(s),undefined);
 const input={arcaneEnroll:enroll,...study('priorExpertise','fact-old-school',{native,resourcePractice:hours(40)})};
 const n=commit(s,input);
 assert.equal(n.time,s.time);
 credited(reload(n),40);
 rejected(n,{arcaneEnroll:enroll,...study('priorExpertise','fact-duplicate',{native,resourcePractice:hours(40)})});
});

test('a private earlier lesson fills an existing gap once and never ignites a dormant path',()=>{
 const s=liveArcaneSetup(),scholar=commit(s,history());
 // Earlier work can be documented after a live lesson without replacing
 // or repeating the already paid action.
 const offer=nativeProgressionReport(scholar,'ira','gm').options.find(x=>x.kind==='circulate');
 const paid=resolve(scholar,{...q(scholar,offer.targetId,offer.intent),actorId:'ira',inputs:{resourceFocus:'weaving'}},'gm');
 assert.equal(paid.result.status,'committed');
 const n=paid.state;
 assert.equal(read(n).practice,1);
 const dormant=commit(s,{...newScholar(),arcaneEnroll:enroll});
 const input=study('priorPractice','fact-early-lesson',{resourcePractice:hours(40)});
 assert.equal(read(dormant),undefined);
 rejected(dormant,input);
 rejected(n,{priorPractice:{ira:{fact:'fact-ira',resourcePractice:hours(40)}}});
 const x=commit(n,input);
 assert.deepEqual(x.arcane.ira,n.arcane.ira);
 assert.equal(x.time,n.time);
 assert.equal(x.actors.ira.mana,n.actors.ira.mana);
 assert.ok(x.actors.ira.knowledge.includes('fact-early-lesson'));
 assert.ok(!x.actors.a.knowledge.includes('fact-early-lesson'));
 const replay=resolve(x,{campaignId:n.campaignId,rulesVersion:n.rulesVersion,intent:'gm-register',
  expectedRevision:n.revision,requestId:'gm-'+n.revision,inputs:input},'gm');
 assert.equal(replay.state,x);
 assert.equal(replay.result.status,'committed');
 const restored=reload(x);
 credited(restored,40,1);
 rejected(restored,study('priorPractice','fact-later-claim',{resourcePractice:hours(40)}));
});

test('unearned, fractional, wrong-discipline and excessive claims leave registration atomic',()=>{
 const s=liveArcaneSetup();
 for(const invalid of [hours(-2),hours(0),hours(1.5),hours(40*480+1),
  {arcane:{weaving:10000,purification:10000}},{martial:{circulation:2}},{arcane:{reinforcement:2}}]){
  rejected(s,history(invalid));
 }
});

test('off-screen practice spends only unoccupied elapsed time and consumes the anchor once',()=>{
 const scholar=commit(liveArcaneSetup(),history());
 const addition={resourcePractice:hours(1)};
 rejected(scholar,study('npcDevelopment','fact-false-start',addition));
 const from='gm-'+scholar.revision;
 const start=commit(scholar,study('npcDevelopment','fact-start',{}));
 const plan=study('npcDevelopment','fact-finish',{from,...addition});
 rejected(start,plan);
 const offer=nativeProgressionReport(start,'ira','gm').options.find(x=>x.kind==='circulate');
 const live=resolve(start,{...q(start,offer.targetId,offer.intent),actorId:'ira'},'gm');
 assert.equal(live.result.status,'committed');
 assert.ok(live.result.elapsed>0&&live.result.elapsed<3600);
 const partial=wait(live.state,21600-live.result.elapsed);
 assert.equal(partial.time-start.time,21600);
 rejected(partial,plan);
 const full=wait(partial,live.result.elapsed);
 const out=commit(full,plan);
 assert.equal(out.time,full.time);
 assert.equal(out.actors.ira.mana,full.actors.ira.mana);
 assert.deepEqual(out.arcane.ira,full.arcane.ira);
 credited(reload(out),1);
 rejected(out,study('npcDevelopment','fact-expired',{from,...addition}));
});

test('a historical course cannot skip a mandatory learned or proven foundation',()=>{
 for(const phase of ['learn','prove']){
  const gates={'practice-1':{[phase]:{mandatory:{resources:{weaving:'Expert'}}}}};
  const s=commit(liveArcaneSetup(),{techniqueRequirements:gates});
  rejected(s,history(hours(31)));
  const next=commit(s,history(hours(32)));
  assert.equal(read(next).stage,'Expert');
  assert.equal(next.arcane.ira.spells['spell-1'].proven,true);
 }
});

test('a first awakening during play cannot be followed by a retrospective personal discipline',()=>{
 const s=commit(liveArcaneSetup(),{...newScholar(),arcaneEnroll:enroll});
 s.targets.ignite.location=s.actors.ira.location;
 const offer=nativeProgressionReport(s,'ira','gm').options.find(x=>x.kind==='ignite');
 assert.ok(offer);
 const out=resolve(s,{...q(s,offer.targetId,offer.intent),actorId:'ira'},'gm');
 assert.equal(out.result.status,'committed');assert.equal(out.result.success,true);
 rejected(out.state,study('priorPractice','fact-older',{resourcePractice:hours(512)}));
});

test('a generated biography uses only time remaining after the curriculum in each personal discipline',async()=>{
 const {earlierApplications}=await import('./resource-biography.mjs');
 const {resourceSkills}=await import('./resource-mastery.mjs');
 const actor=newScholar().actors.ira;
 const attained={martial:{realm:6},arcane:{circle:1},soul:{stage:1},runic:{order:1},
  dimensional:{attainment:1},transmutation:{stage:1},covenant:{grade:2},mysticism:{consecration:1}};
 assert.deepEqual(Object.keys(attained),Object.keys(resourceSkills));
 for(const [k,x] of Object.entries(attained)){
  assert.equal(earlierApplications(k,x,actor,0),undefined);
  const v=earlierApplications(k,x,actor,1000);
  assert.deepEqual(Object.keys(v),[k]);
  assert.ok(Object.keys(v[k]).every(key=>resourceSkills[k][key]));
  assert.equal(Object.values(v[k]).reduce((a,b)=>a+b),70);
  assert.deepEqual(v,earlierApplications(k,x,actor,1000));
 }
 assert.equal(earlierApplications('martial',{realm:5},actor,10000),undefined);
 assert.equal(earlierApplications('godhood',{stage:10},actor,10000),undefined);
 assert.deepEqual(earlierApplications('covenant',{grade:1},actor,1000),{covenant:{resonance:70}});
});
