import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,decodeCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {advanceMastery,careerView,professionalTerms,skillDegrees} from './professions.mjs';
import {createStartingWorld} from './starting-world.mjs';

function worker(profile='E',level=21){
 const s=currentFixture(),a=s.actors.a;
 a.living=ordinaryHuman('Artisan');
 a.living.development={potential:[{group:'tools',disciplines:['metalwork'],profile}],ancestry:{lineages:[]},constitutions:[]};
 a.attribute=40;
 a.career={smithing:{skills:['forging'],mastery:{forging:level},reputation:0,qualifications:[]}};
 s.economy={masteryCurve:2,balances:{a:0,shop:50},professions:{smithing:{
   skills:['forging'],qualifications:[],talent:{forging:'metalwork'},levels:[{cp:0,title:'Smith'}]}}};
 for(const [name,seconds] of [['short',1800],['long',3600]]){
  s.targets[name]={location:a.location,progress:0,profession:{kind:'work',profession:'smithing',skill:'forging',
   employer:'shop',wage:seconds/1800,fee:0,reputation:0,seconds,uses:8,cost:1,dc:8,
   requiresSkills:['forging'],requiresQualifications:[],development:{skills:['forging'],challenge:25}}};
 }
 return s;
}
function practice(s,seconds,challenge=25,extra={}){
 const a=s.actors.a;
 return advanceMastery(a.career.smithing,['forging'],challenge,a,s.economy.professions.smithing,s,{seconds,success:true,...extra});
}
function shift(s,targetId){
 const q={campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,requestId:'shift-'+s.revision,
  actorId:'a',intent:'work',targetId};
 const out=resolve(s,q,'player');
 assert.equal(out.result.status,'committed',out.result.reason);
 assert.equal(out.result.success,true);
 assert.deepEqual(resolve(out.state,q,'player').result,out.result);
 validate(out.state);
 return out;
}

test('equal paid work at the same challenge earns the same practice across a reload',()=>{
 const s=worker(),first=shift(s,'short'),one=shift(s,'long');
 const two=shift(decodeCurrent(JSON.stringify(first.state),s.campaignId),'short');
 assert.equal(first.result.occupation.mastery.forging.experience.earned,40);
 assert.equal(one.result.occupation.mastery.forging.experience.earned,80);
 assert.equal(two.state.time,one.state.time);
 assert.deepEqual(two.state.economy.balances,one.state.economy.balances);
 assert.deepEqual(two.state.actors.a.career,one.state.actors.a.career);
 assert.equal(careerView(two.state,'a').career[0].history.paidShifts,2);
 assert.equal(careerView(one.state,'a').career[0].history.paidShifts,1);
});

test('sub-point effort cannot be farmed or lost by splitting an action, including across save boundaries',()=>{
 const whole=worker(),split=worker();
 practice(whole,3600);
 for(let i=0;i<3600;i++)practice(split,1);
 assert.deepEqual(split.actors.a.career,whole.actors.a.career);
 const few=worker();
 practice(few,44);
 const read=decodeCurrent(JSON.stringify(few),few.campaignId);
 assert.equal(read.actors.a.career.smithing.masteryExperience,undefined);
 assert.equal(practice(read,1).forging.experience.earned,1);
 assert.equal(read.actors.a.career.smithing.masteryRemainder,undefined);
 for(const x of [0,-1,1.5,1080000]){
  const bad=worker();bad.actors.a.career.smithing.masteryRemainder={forging:x};
  assert.throws(()=>validate(bad),/fraction/);
 }
});

test('a near miss teaches less, an interruption or empty duration teaches nothing and failure cannot graduate a learner',()=>{
 const s=worker('F',19),before=structuredClone(s.actors.a);
 for(const opts of [{interrupted:true},{success:false,total:2,dc:10}])assert.deepEqual(practice(s,3600,20,opts),{});
 assert.deepEqual(practice(s,0),{});
 assert.deepEqual(s.actors.a,before);
 const miss=practice(s,3600,20,{success:false,total:9,dc:10});
 assert.equal(miss.forging.experience.earned,20);
 practice(s,36000,20,{success:false,total:7,dc:10});
 assert.equal(s.actors.a.career.smithing.mastery.forging,19);
 assert.equal(practice(s,3600,20).forging.after,20);
 assert.deepEqual(s.actors.a.career.smithing.qualifications,[]);
});

test('routine work stalls at its challenge and better instruction requires real superior expertise',()=>{
 const s=worker();
 for(let i=0;i<40;i++)practice(s,3600);
 assert.equal(s.actors.a.career.smithing.mastery.forging,25);
 const rate=extra=>practice(worker(),3600,25,extra).forging.experience.earned;
 assert.equal(rate({instructed:true}),80);
 assert.equal(rate({instructed:true,mentorMastery:{forging:21}}),80);
 assert.equal(rate({instructed:true,mentorMastery:{forging:71}}),140);
 assert.ok(practice(s,3600,30).forging.after>25);
});

test('all aptitude grades preserve their ordering through every degree and never bypass mastery or qualifications',()=>{
 for(const {minimum} of skillDegrees.slice(0,-1)){
  let previous=0;
  for(const profile of ['F','E','D','C','B','A','S','SS']){
   const s=worker(profile,minimum);
   const before=JSON.stringify(s.actors.a.career),rng=s.rng;
   const amount=practice(s,3600,100).forging.experience.earned;
   assert.ok(amount>previous,profile+' at '+minimum);
   assert.notEqual(JSON.stringify(s.actors.a.career),before);
   assert.deepEqual(s.actors.a.career.smithing.qualifications,[]);
   assert.equal(s.rng,rng);previous=amount;
  }
 }
});

test('stock classes can reach their published thresholds at ordinary aptitude and keep private terms intact',()=>{
 const w=createStartingWorld({campaignId:'training-coverage',playerName:'Lee',region:'asteria'});
 const schools=Object.entries(w.organisations).flatMap(([id,o])=>{
  const path=o.academy?.paths.find(p=>p.kind==='professional'&&p.profession==='scholarship'&&p.subject==='research');
  return path?[[id.replace(/-academy$/,'-public-preparation'),path.minimum]]:[];
 });
 assert.equal(schools.length,4);
 for(const [id,goal] of [['hunt-forging-training',30],['hunt-enchantment-training',30],['hunt-alchemy-training',35],
  ['adventurer-fieldcraft',20],['adventurer-monster-lore',20],...schools]){
  const p=professionalTerms(w.targets[id].profession),k=p.skill;
  assert.equal(p.seconds,k==='research'||k==='preparation'?10800:7200);
  if(k==='research'){
   const old={...p,seconds:3600,cost:1,uses:100};
   assert.deepEqual(professionalTerms(old),{...p,uses:100});
   assert.equal(old.seconds,3600);
  }
  const a={living:ordinaryHuman('Novice')},c={skills:[k],qualifications:[],reputation:0};
  const d={skills:[k],talent:{[k]:'craft'}};
  a.living.development={potential:[{group:'trade',disciplines:['craft'],profile:'F'}]};
  let lessons=0;
  while(lessons<Math.min(100,p.uses)&&(c.mastery?.[k]??10)<goal){
   advanceMastery(c,[k],p.development.challenge,a,d,w,{seconds:p.seconds,success:true});
   lessons++;
  }
  assert.ok(c.mastery?.[k]>=goal,id);
  assert.deepEqual(c.qualifications,[]);
  const negotiated={...p,seconds:600,cost:1,dc:1,fee:3};
  assert.equal(professionalTerms(negotiated),negotiated);
 }
});

test('every skill used by the standard trades has a reusable aptitude, independent of service jobs',()=>{
 const w=createStartingWorld({campaignId:'all-fields',playerName:'Lee',region:'asteria'});
 const fields=Object.entries(w.economy.professions);
 assert.ok(fields.length>=16);
 for(const [field,d] of fields){
  if(!d.skills.length){assert.equal(field,'market-assistance');continue;}
  for(const k of d.skills){
   const a={living:ordinaryHuman('Trainee')},c={skills:[k],qualifications:[],reputation:0};
   const exercise=()=>advanceMastery(c,[k],25,a,d,w,{seconds:1800,success:true});
   exercise();
   assert.equal(a.living.development?.potential.length,1,field+'/'+k);
   const rng=w.rng;
   exercise();assert.equal(w.rng,rng,field+'/'+k);
   assert.equal(c.cp,undefined);assert.deepEqual(c.qualifications,[]);
  }
 }
});
