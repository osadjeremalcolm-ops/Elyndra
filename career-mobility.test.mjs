import {lockedGameplayOperation} from './gameplay.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {careerGoals,installCareers,mobilityCareerView,validateCareers} from './career-mobility.mjs';

const config={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
 enterpriseNetworks:{version:1},economicMobility:{version:1}};
const cash=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
const work=s=>s.economy.circulation.enterprises.mobility?.work;
const post=(s,senior=false)=>Object.keys(work(s).posts).find(k=>work(s).posts[k].senior===senior);
const helper='casual-shift-stall';
function yard(funds=35){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Assistant');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.b={...structuredClone(s.actors.a),controller:'world',agency:{personality:{ambition:65,diligence:85,caution:30,compassion:55,sociability:75},
  relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 s.lifecycles={b:{ageSeconds:31*31536000,registeredAt:0}};
 s.world={gm:'gm',entities:{yard:{name:'Yard',kind:'place',summary:'Yard',revision:0,links:[]},
  stall:{name:'Tea shop',kind:'market',summary:'Tea shop',links:[{kind:'entity',id:'yard'}],revision:0}},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:0,b:0,stall:funds},professions:{
  commerce:{skills:['accounting'],qualifications:['licence'],levels:[{cp:0,title:'Novice'}]}}};
 s.goods={items:{tea:{name:'Tea',kind:'food'}},recipes:{},stocks:{a:{},b:{},stall:{tea:10}}};
 s.targets.tea={location:'yard',progress:0,goods:{kind:'buy',item:'tea',vendor:'stall',price:2,quantity:1,uses:10,cost:0,dc:0,seconds:60}};
 validate(s);return s;
}
const request=(s,intent,targetId,actorId)=>({requestId:'career-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 intent,...(intent==='gm-register'?{inputs:targetId}:{targetId,actorId})});
function step(s,intent,targetId,id='a'){
 const q=request(s,intent,targetId,id),principal=intent==='gm-register'?'gm':s.actors[id].controller;
 const {state:n,result}=resolveCurrent(s,q,principal);
 assert.equal(result.status,'committed',result.reason);validate(n);
 assert.equal(cash(n),cash(s));assert.equal(resolveCurrent(n,q,principal).state,n);
 return n;
}
const start=funds=>step(yard(funds),'gm-register',config);
const worked=s=>step(s,'work',helper);
const available=(s,id)=>inspectLocalActions(s,'a','player').options.some(x=>x.targetId===id);
const expert=()=>({commerce:{cp:0,skills:['accounting'],qualifications:[],reputation:0,mastery:{accounting:20}}});

test('successful casual jobs allow a voluntary paid trial, not free qualifications or automatic career credit',()=>{
 const s=start(),entry=post(s);
 assert.equal(s.targets[entry].profession.uses,0);assert.equal(s.economy.balances.stall,35);
 const once=worked(s);assert.equal(available(once,entry),false);assert.equal(work(once).experience.a,1);
 const n=worked(once);assert.equal(n.actors.a.career,undefined);assert.equal(n.rng,s.rng);
 assert.equal(available(n,entry),true);assert.deepEqual(mobilityCareerView(n,'a'),{shifts:2,qualified:1});
 assert.equal(mobilityCareerView(n,'b').qualified,0);assert.deepEqual(careerGoals(n,'a'),[]);
 const paid=step(n,'work',entry);
 assert.equal(paid.targets[entry].profession.uses,0);assert.equal(paid.time,10800);
 assert.equal(paid.economy.balances.a,4);assert.equal(work(paid).experience.a,3);
 assert.equal(paid.actors.a.career.commerce.cp,0);
 assert.deepEqual(paid.actors.a.career.commerce.skills,['accounting']);
 assert.deepEqual(paid.actors.a.career.commerce.qualifications,[]);
 assert.equal(resolveCurrent(paid,request(paid,'work',entry,'a'),'player').state,paid);
});
test('an established skill can earn higher wages when actual sales fund new vacancies',()=>{
 const s=start();s.economy.balances.a=5;
 const n=step(s,'buy','tea'),lead=post(n,true);
 assert.equal(n.targets[lead].profession.uses,1);
 assert.equal(available(n,lead),false);
 n.actors.a.career=expert();assert.equal(available(n,lead),true);
 n.actors.a.career.commerce.mastery.accounting=19;assert.equal(available(n,lead),false);
 n.actors.a.career.commerce.cp=999;assert.equal(available(n,lead),false);
 n.actors.a.career=expert();const paid=step(n,'work',lead);
 assert.equal(paid.economy.balances.a,n.economy.balances.a+4);
 assert.equal(paid.economy.circulation.books.stall.payroll,4);
 assert.equal(paid.targets[lead].profession.uses,0);
});
test('portable skill admits a junior worker, and mastery opens skilled vacancies after paid shifts',()=>{
 const n=worked(worked(start())),junior=post(n),lead=post(n,true);
 assert.equal(n.targets[junior].profession.uses,1);
 assert.equal(n.targets[lead].profession.uses,0);
 n.actors.b.career=expert();n.actors.b.career.commerce.mastery.accounting=10;
 assert.deepEqual(mobilityCareerView(n,'b'),{shifts:0,qualified:1});
 const unskilled=structuredClone(n);
 unskilled.actors.b.career.commerce={cp:999,skills:[],qualifications:[],reputation:0};
 assert.deepEqual(mobilityCareerView(unskilled,'b'),{shifts:0,qualified:0});
 n.actors.a.career=expert();
 const funded=worked(n);
 assert.equal(funded.targets[lead].profession.uses,1);
 assert.equal(funded.actors.a.career.commerce.cp,0);
});
test('an independent skilled worker can compete for a scarce post using the shared cash and profession owners',()=>{
 const s=start();s.economy.balances.a=6;s.actors.b.career=expert();
 const n=step(s,'buy','tea'),lead=post(n,true);
 assert.ok(careerGoals(n,'b').some(g=>g.targetId===lead));
 const paid=step(n,'npc-turn','b','b');
 assert.equal(paid.economy.balances.b,4);assert.equal(paid.targets[lead].profession.uses,0);
 assert.equal(work(paid).experience.b,1);assert.equal(work(paid).experience.a,undefined);
});
test('scarce cash stays protected and dormant targets cannot be altered into money or credentials',()=>{
 const s=worked(worked(start(4)));
 assert.equal(work(s).experience.a,2);assert.equal(s.targets[post(s)].profession.uses,0);
 assert.deepEqual(installCareers(s),[]);
 for(const bad of [n=>n.targets[post(n)].profession.wage=20,n=>n.targets[post(n)].profession.uses=2,
     n=>work(n).experience.a=-2,n=>work(n).experience.invented=10,n=>delete work(n).posts[post(n)]]){
  const n=structuredClone(s);bad(n);assert.throws(()=>validateCareers(n));
 }
});
test('unsuccessful skilled work consumes the vacancy without wages, free experience or a licence',()=>{
 const n=worked(worked(start()));
 n.actors.a.attribute=1;n.actors.a.proficiency=0;n.rng=1;validate(n);
 const attempt=step(n,'work',post(n));
 assert.equal(attempt.time,n.time+3600);assert.deepEqual(attempt.economy.balances,n.economy.balances);
 assert.equal(work(attempt).experience.a,2);assert.equal(attempt.targets[post(n)].profession.uses,0);
 assert.equal(attempt.actors.a.career.commerce.cp,0);assert.deepEqual(attempt.actors.a.career.commerce.qualifications,[]);
});
test('earlier helper work keeps its terms, and late adoption does not backfill pay or credit',()=>{
 const {economicMobility,...before}=config;
 const prior=worked(step(yard(),'gm-register',before));
 assert.equal(work(prior),undefined);assert.equal(prior.actors.a.career,undefined);
 const after=step(prior,'gm-register',{economicMobility});
 assert.deepEqual(after.economy.balances,prior.economy.balances);assert.deepEqual(after.targets[helper],prior.targets[helper]);
 assert.deepEqual(after.actors,prior.actors);assert.equal(after.time,prior.time);assert.equal(after.rng,prior.rng);
 assert.deepEqual(mobilityCareerView(after,'a'),{shifts:0,qualified:0});
 const fresh=worked(after);assert.equal(work(fresh).experience.a,1);assert.equal(available(fresh,post(fresh)),false);
});

test('an eligible worker can notice the start of local working hours inside a long wait',()=>{
 const s=start();s.actors.a.mana=100;s.economy.balances.a=6;s.actors.b.career=expert();
 const n=step(s,'buy','tea');n.actors.b.attribute=50;
 n.calendars={common:{name:'Harbour',era:'Port',year:1,day:0,second:6*3600,weekday:0,
  weekdays:['Firstday'],months:[{name:'Harvest',days:30,season:'autumn'}]}};
 validate(n);assert.deepEqual(careerGoals(n,'b'),[]);
 const q=request(n,'wait','wait-period-9000','a'),options={maxSeconds:9000,worldTurns:1};
 const {state:after,result}=lockedGameplayOperation(n,q,'player',options);
 assert.equal(result.status,'committed',result.reason);validate(after);
 const paid=Object.values(after.history).find(h=>h.result.occupation?.targetId===post(n,true))?.result;
 assert.equal(paid?.concurrent?.startedAt,3600);assert.equal(paid.concurrent.completedAt,7200);
 assert.equal(after.economy.balances.b,4);assert.equal(cash(after),cash(n));
 assert.equal(lockedGameplayOperation(after,q,'player',options).state,after);
});
