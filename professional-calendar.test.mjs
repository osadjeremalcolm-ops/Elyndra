import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,decodeCurrent,resolveCurrent} from './engine.mjs';
import {mentorships} from './professions.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';

const worker=(name,interval=3600)=>({
 controller:'world',location:'quay',mana:100,attribute:50,proficiency:2,knowledge:['fact-notice'],living:ordinaryHuman(name),
 agency:{personality:{ambition:85,diligence:90,caution:20,compassion:40,sociability:65},relationships:{},
  goals:[{id:'career',intent:'work',targetId:'soundings',motive:'duty',priority:85,repeat:true,done:false,requiresKnowledge:'fact-notice'}],
  routine:{nextAt:0,interval},memory:[],consents:[],shareable:[],carePolicy:'open'}
});
const opportunity=(kind,terms)=>({location:'quay',progress:0,profession:{kind,profession:'surveying',cost:1,seconds:600,
 dc:1,uses:4,requiresSkills:[],requiresQualifications:[],requiresKnowledge:['fact-notice'],wage:0,fee:0,employer:'port',reputation:0,...terms}});
function harbour(){
 const s=currentFixture('profession-calendar');s.actors.a.living=ordinaryHuman('Observer');s.actors.b=worker('Pilot');
 s.world={gm:'gm',entities:{port:{name:'Harbour pilots',summary:'An association of harbour pilots.',kind:'guild',links:[],revision:0}},
  facts:{'fact-notice':{entityId:'port',kind:'fact',text:'Pilots are hiring surveyors.',discovery:'narrative',revision:0}}};
 s.economy={balances:{a:3,b:5,port:100},professions:{surveying:{skills:['survey'],qualifications:['licence'],
  recognitions:{charted:{title:'Harbour surveyor',recognition:{demonstrations:['soundings'],reputation:1}}}}}};
 s.targets.lesson=opportunity('apprentice',{skill:'survey',fee:1,development:{skills:['survey'],challenge:20}});
 s.targets.exam=opportunity('qualify',{qualification:'licence',requiresSkills:['survey'],fee:2});
 s.targets.soundings=opportunity('work',{requiresSkills:['survey'],requiresQualifications:['licence'],wage:5,reputation:1,
  development:{skills:['survey'],challenge:30},premium:{bonus:2,recognition:{recognitions:['charted']}}});
 validate(s);return s;
}
function wait(s,seconds){
 const q={campaignId:s.campaignId,requestId:'wait-'+s.revision,expectedRevision:s.revision,actorId:'a',intent:'wait',
  targetId:'wait-'+(seconds>3600?'period-':'')+seconds,rulesVersion:s.rulesVersion};
 const opts={worldTurns:1,maxSeconds:seconds},before=structuredClone(s);
 const {state:n,result:r}=lockedGameplayOperation(s,q,'player',opts);
 assert.equal(r.status,'committed',r.reason);assert.deepEqual(s,before);
 validate(n);assert.equal(n.time,s.time+seconds);
 assert.equal(lockedGameplayOperation(n,q,'player',opts).state,n);
 return n;
}
const jobs=s=>Object.values(s.history).map(h=>h.result).filter(r=>r.occupation);
test('ordinary time carries an NPC from a real lesson through an exam to separately funded premium shifts',()=>{
 const s=harbour(),n=wait(s,86400);
 const paid=jobs(n);
 assert.deepEqual(paid.map(x=>x.npcAction.targetId),['lesson','exam','soundings','soundings','soundings','soundings']);
 assert.deepEqual(paid.map(x=>x.occupation.coinDelta),[-1,-2,5,7,7,7]);
 assert.deepEqual(n.economy.balances,{a:3,b:28,port:77});
 assert.deepEqual(paid.map(x=>x.concurrent.startedAt),[0,4200,8400,12600,16800,21000]);
 assert.ok(paid.every(x=>x.concurrent.completedAt===x.concurrent.startedAt+600&&x.elapsed===600&&x.concurrent.worldElapsed===0));
 assert.equal(paid[0].occupation.skill,'survey');
 assert.equal(paid[1].occupation.qualification,'licence');
 assert.deepEqual(paid[2].occupation.newRecognitions,['Harbour surveyor']);
 assert.equal(paid[2].occupation.bonus,undefined);assert.equal(paid[3].occupation.bonus,2);
 const c=n.actors.b.career.surveying;
 assert.deepEqual(c.qualifications,['licence']);assert.equal(c.reputation,4);assert.equal(c.cp??0,0);
 assert.ok(c.mastery.survey>paid[0].occupation.mastery.survey.after);
 assert.equal(n.actors.b.mana,94);assert.equal(n.actors.a.career,undefined);
 assert.equal(n.targets.soundings.profession.uses,0);
 assert.equal(jobs(wait(n,86400)).length,6);
});

function licensed(name){
 const a=worker(name);
 a.career={surveying:{skills:['survey'],qualifications:['licence'],reputation:0,mastery:{survey:20}}};
 return a;
}

test('a partial shift survives reload and settles at its original finish, never on the earlier cuts',()=>{
 const s=harbour();s.actors.b=licensed('Pilot');
 const cut=wait(s,250);assert.equal(jobs(cut).length,0);
 assert.deepEqual(cut.economy,s.economy);assert.equal(cut.actors.b.mana,100);
 assert.equal(cut.actors.b.agency.routine.pending.startedAt,0);
 const continued=wait(decodeCurrent(JSON.stringify(cut),s.campaignId),349);
 assert.equal(continued.actors.b.agency.routine.pending.through,599);
 assert.equal(jobs(continued).length,0);assert.equal(continued.targets.soundings.profession.uses,4);
 const n=wait(continued,1),whole=wait(s,600);
 assert.equal(jobs(n).length,1);assert.deepEqual(jobs(n)[0].concurrent,{startedAt:0,completedAt:600,worldElapsed:0});
 assert.deepEqual(n.economy,whole.economy);assert.deepEqual(n.actors.b.career,whole.actors.b.career);
 assert.equal(n.rng,whole.rng);assert.equal(n.actors.b.agency.routine.pending,undefined);
 assert.equal(n.actors.b.agency.routine.nextAt,4200);
});

test('a changed wage voids unfinished time and a withdrawn job consumes no labour or funds',()=>{
 const s=harbour();s.actors.b=licensed('Pilot');
 const cut=wait(s,240);
 cut.targets.soundings.profession.wage=9;
 const fresh=wait(cut,360);assert.equal(jobs(fresh).length,0);
 assert.equal(fresh.actors.b.agency.routine.pending.startedAt,240);
 const n=wait(fresh,240);assert.equal(jobs(n).length,1);assert.equal(jobs(n)[0].occupation.coinDelta,9);
 assert.equal(jobs(n)[0].concurrent.completedAt,840);
 fresh.targets.soundings.profession.uses=0;
 const cancelled=wait(fresh,3600);
 assert.deepEqual(cancelled.economy,s.economy);assert.equal(jobs(cancelled).length,0);
 assert.equal(cancelled.actors.b.mana,100);assert.deepEqual(cancelled.actors.b.career,s.actors.b.career);
});
for(const limit of ['funds','openings'])test('two pilots finishing together compete for the last available '+limit,()=>{
 const s=harbour();s.actors.b=licensed('First pilot');s.actors.c=licensed('Second pilot');
 s.economy.balances.c=5;
 if(limit==='funds')s.economy.balances.port=5;
 else s.targets.soundings.profession.uses=1;
 const n=wait(s,7200);
 assert.equal(jobs(n).length,1);assert.equal(jobs(n)[0].occupation.actorId,'b');
 assert.equal(n.economy.balances.port,s.economy.balances.port-5);
 assert.equal(n.economy.balances.b,10);assert.equal(n.economy.balances.c,5);
 assert.equal(n.targets.soundings.profession.uses,s.targets.soundings.profession.uses-1);
 assert.deepEqual(n.actors.c.career,s.actors.c.career);
 assert.equal(n.actors.c.mana,100);assert.equal(n.actors.b.mana,99);
});

function shop(){
 const s=harbour();s.actors.b=licensed('Pilot');
 s.economy.balances.port=0;s.economy.balances.c=5;
 s.targets.soundings.profession.uses=1;
 const c=s.actors.c=worker('Captain');
 c.agency.goals=[{id:'map',intent:'buy',targetId:'maps',motive:'duty',priority:95,repeat:false,done:false}];
 s.goods={items:{chart:{name:'Channel chart',kind:'material'}},stocks:{a:{},b:{},c:{},port:{chart:1}},recipes:{}};
 s.targets.maps={location:'quay',progress:0,goods:{kind:'buy',vendor:'port',item:'chart',quantity:1,price:5,uses:1,cost:0,seconds:180,dc:0}};
 validate(s);return s;
}
test('a local purchase can fund an idle surveyor later in the same wait without credit for time spent waiting',()=>{
 const s=shop();
 const n=wait(s,1800);
 assert.equal(n.goods.stocks.c.chart,1);assert.equal(n.economy.balances.c,0);
 assert.equal(jobs(n).length,1);
 assert.deepEqual(jobs(n)[0].concurrent,{startedAt:180,completedAt:780,worldElapsed:0});
 assert.equal(n.economy.balances.port,0);assert.equal(n.economy.balances.b,10);
 const unseen=shop();unseen.actors.b.knowledge=[];
 const noJob=wait(unseen,1800);assert.equal(jobs(noJob).length,0);assert.equal(noJob.economy.balances.port,5);
});

function taught(){
 const s=harbour(),m=s.actors.m=licensed('Tutor');
 m.career.surveying.mastery.survey=60;
 m.agency.goals=[];delete m.agency.routine;
 m.agency.relationships.b={trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 s.economy.balances.m=0;
 s.targets.tutor={location:'quay',progress:0,social:{npc:'m',kind:'greet',seconds:2}};
 Object.assign(s.targets.lesson.profession,{employer:'m',mentor:{actor:'m',fact:'fact-notice',mastery:{survey:40}}});
 validate(s);
 const q={campaignId:s.campaignId,requestId:'request',expectedRevision:0,actorId:'b',intent:'npc-turn',targetId:'b',rulesVersion:s.rulesVersion};
 const {state:n,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.social?.outcome,'accepted',JSON.stringify(r.npcAction??r.reason));
 assert.equal(mentorships(n,'b')[0].status,'active');assert.equal(n.actors.b.career,undefined);
 return n;
}
test('a prior agreement permits a real calendar lesson with a consenting NPC tutor',()=>{
 const s=taught(),start=s.actors.b.agency.routine.nextAt;
 const n=wait(s,start-s.time+4800);
 assert.equal(jobs(n).length,2);
 assert.equal(jobs(n)[1].occupation.qualification,'licence');
 const receipt=jobs(n)[0];assert.equal(receipt.occupation.mentorship,'request');
 assert.equal(receipt.concurrent.startedAt,start);assert.equal(receipt.concurrent.completedAt,start+600);
 assert.equal(n.economy.balances.m,1);assert.equal(n.economy.balances.b,2);
 assert.equal(mentorships(n,'b')[0].status,'completed');
 assert.deepEqual(n.actors.b.career.surveying.skills,['survey']);
 assert.equal(n.actors.m.agency.memory.filter(m=>m.outcome==='lesson-taught').length,1);
 const gone=taught();gone.actors.m.location='elsewhere';
 const empty=wait(gone,7200);
 assert.equal(empty.actors.b.career,undefined);assert.equal(empty.economy.balances.m,0);
});

test('a year of elapsed time settles only the finite quarterly shifts actually worked',()=>{
 const s=harbour(),day=86400;
 s.actors.b=licensed('Pilot');s.actors.b.agency.routine.interval=90*day-600;
 s.lifecycles={b:{ageSeconds:30*365*day,registeredAt:0}};
 s.targets.soundings.profession.uses=3;
 let n=s;
 for(let month=0;month<12;month++)n=wait(n,30*day);
 const m=wait(n,5*day);
 assert.equal(m.time,365*day);
 assert.deepEqual(jobs(m).map(x=>x.concurrent.startedAt),[0,90*day,180*day]);
 assert.equal(m.economy.balances.b,24);assert.equal(m.economy.balances.port,81);
 assert.equal(m.actors.b.mana,97);
 assert.equal(m.actors.b.career.surveying.reputation,3);
 assert.equal(m.actors.b.career.surveying.mastery.survey,jobs(m).at(-1).occupation.mastery.survey.after);
 assert.equal(m.targets.soundings.profession.uses,0);
});

test('a disclosed paid opening accepts work completed at closing time but no later',()=>{
 const open=86400,close=open+600;
 const vacancy=deadline=>{
  const s=harbour();s.actors.b=licensed('Pilot');s.actors.b.agency.goals=[];
  s.targets.soundings.opportunity={intent:'work',motive:'duty',priority:80,knowledge:'fact-notice',opensAt:open,closesAt:deadline,uses:1};
  validate(s);return s;
 };
 const missed=wait(vacancy(close-1),3*86400);
 assert.equal(jobs(missed).length,0);assert.equal(missed.economy.balances.port,100);assert.equal(missed.actors.b.mana,100);
 for(const deadline of [close,close+1]){
  const n=wait(vacancy(deadline),3*86400);
  const cut=wait(vacancy(deadline),open+450);
  assert.equal(jobs(cut).length,0);
  const split=wait(decodeCurrent(JSON.stringify(cut),cut.campaignId),150);
  assert.deepEqual(jobs(split)[0]?.concurrent,{startedAt:open,completedAt:close,worldElapsed:0});
  assert.deepEqual(split.economy.balances,n.economy.balances);
  cut.targets.soundings.profession.wage++;
  assert.equal(jobs(wait(cut,150)).length,0);
  assert.equal(jobs(n).length,1);
  assert.deepEqual(jobs(n)[0].concurrent,{startedAt:open,completedAt:close,worldElapsed:0});
  assert.equal(n.targets.soundings.opportunity.uses,0);assert.equal(n.economy.balances.b,10);
 }
});

test('a supervised lesson needs consent for the full actual interval, with no extra interval charged at settlement',()=>{
 const s=taught(),end=mentorships(s,'b')[0].until;
 s.actors.b.agency.routine.nextAt=end-600;
 const missed=structuredClone(s);missed.actors.b.agency.routine.nextAt++;
 const late=wait(missed,end-missed.time);
 assert.equal(jobs(late).length,0);assert.equal(late.actors.b.career,undefined);
 assert.equal(late.economy.balances.m,0);assert.equal(mentorships(late,'b')[0].status,'expired');
 const n=wait(s,end-s.time);
 assert.equal(jobs(n).length,1);
 assert.deepEqual(jobs(n)[0].concurrent,{startedAt:end-600,completedAt:end,worldElapsed:0});
 assert.equal(n.economy.balances.m,1);assert.equal(mentorships(n,'b')[0].status,'completed');
});

test('a scheduled tutor cannot simultaneously supervise a pupil and earn a separate shift',()=>{
 const s=taught(),start=s.actors.b.agency.routine.nextAt;
 s.actors.m.agency.routine={nextAt:start,interval:3600};
 s.actors.m.agency.goals=[{id:'maps',intent:'work',targetId:'soundings',motive:'duty',priority:90,repeat:false,done:false}];
 const n=wait(s,start-s.time+1800);
 const [lesson,shift]=jobs(n);assert.equal(jobs(n).length,2);
 assert.equal(lesson.occupation.mentorship,'request');assert.equal(lesson.occupation.actorId,'b');
 assert.equal(shift.occupation.actorId,'m');assert.ok(shift.concurrent.startedAt>=lesson.concurrent.completedAt);
 assert.equal(n.economy.balances.m,6);assert.equal(n.economy.balances.b,4);
 assert.equal(n.economy.balances.port,95);assert.equal(n.targets.soundings.profession.uses,3);
});

function journeyman(policy=false){
 const s=harbour(),b=s.actors.b;
 b.career={surveying:{skills:['survey'],qualifications:[],reputation:0,mastery:{survey:10}}};
 s.targets.lesson.profession.uses=0;s.targets.exam.profession.uses=0;
 const ordinary=(challenge,wage=2)=>opportunity('work',{wage,uses:8,requiresSkills:['survey'],reputation:1,
  development:{skills:['survey'],challenge}});
 s.targets.basic=ordinary(11);
 s.targets.coast=ordinary(25);
 s.targets.soundings=opportunity('work',{wage:9,uses:1,requiresSkills:['survey'],minimumMastery:{survey:16},minimumReputation:2});
 if(policy){
  b.agency.goals=[];
  b.agency.livelihood={coinReserve:3,stock:{},opportunities:{basic:'fact-notice',coast:'fact-notice',soundings:'fact-notice'}};
 }
 return s;
}
for(const policy of [true,false])test((policy?'known vacancies':'a chosen career')+' can motivate ordinary paid practice up to a real post',()=>{
 const s=journeyman(policy);
 const n=wait(s,86400),log=jobs(n);
 const finish=policy?0:1;
 assert.ok(log.some(x=>x.npcAction.targetId==='coast'));
 assert.equal(log.filter(x=>x.npcAction.targetId==='soundings').length,finish);
 assert.equal(log.filter(x=>x.npcAction.targetId==='basic').length,0);
 const record=n.actors.b.career.surveying;
 assert.ok(record.mastery.survey>=16&&record.reputation>=2);
 assert.equal(n.economy.balances.b,5+2*(log.length-finish)+9*finish);
 assert.equal(n.economy.balances.b+n.economy.balances.port,105);
 assert.deepEqual(record.qualifications,[]);
 assert.equal(jobs(wait(n,86400)).length,log.length);
});
test('a missing, undisclosed or insolvent contract cannot motivate unrelated paid practice',()=>{
 for(const change of [s=>s.targets.soundings.profession.uses=0,s=>s.economy.balances.port=8,
  s=>s.actors.b.knowledge=[],s=>delete s.actors.b.agency.livelihood.opportunities.soundings]){
  const s=journeyman(true);change(s);const n=wait(s,7200);
  assert.equal(jobs(n).length,0);assert.deepEqual(n.actors.b.career,s.actors.b.career);
 }
});
test('a known practical demonstration can motivate an otherwise unnecessary shift and ends after proof',()=>{
 const s=journeyman(true);
 s.targets.soundings.profession.minimumMastery={survey:10};
 delete s.targets.soundings.profession.minimumReputation;
 s.targets.soundings.profession.recognition={demonstrations:['basic']};
 const n=wait(s,86400);assert.deepEqual(jobs(n).map(x=>x.npcAction.targetId),['basic']);
});
test('a worker short of funds compares actual hourly terms including a recognised premium',()=>{
 const s=journeyman(true);
 s.actors.b.agency.livelihood.coinReserve=9;
 s.targets.soundings.profession.uses=0;
 const job=s.targets.coast.profession;
 job.seconds=300;job.premium={recognition:{mastery:{survey:10}},bonus:2};
 const n=wait(s,900);
 const [shift]=jobs(n);assert.equal(shift?.npcAction.targetId,'coast');assert.equal(shift.occupation.bonus,2);
 assert.equal(n.economy.balances.b,9);
});
test('a local sale can fund an already open, known timed contract before closing',()=>{
 const s=shop();
 s.actors.b.agency.goals=[];
 s.targets.soundings.opportunity={intent:'work',motive:'duty',priority:80,knowledge:'fact-notice',opensAt:0,closesAt:780,uses:1};
 const n=wait(s,1800);assert.equal(jobs(n).length,1);assert.equal(jobs(n)[0].concurrent.completedAt,780);
});

test('a paid introductory shift can teach a required skill without inventing extra proficiency',()=>{
 const s=harbour();
 s.targets.lesson.profession=opportunity('work',{skill:'survey',wage:2,uses:5}).profession;
 s.targets.soundings.profession.uses=1;
 const n=wait(s,12000);
 assert.deepEqual(jobs(n).map(x=>x.npcAction.targetId),['lesson','exam','soundings']);
 assert.equal(jobs(n)[0].occupation.skill,'survey');
 assert.equal(jobs(n)[0].occupation.mastery,undefined);
 assert.equal(n.economy.balances.b,10);
});
