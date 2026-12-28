import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,view,inspectLocalActions,decodeCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {actionWindows} from './system-windows.mjs';
import {professionalPrerequisites,meetsRecognition} from './professions.mjs';
import {maximumProfessionalWage} from './economic-funding.mjs';

const recognised={recognitions:['pilots']};
function harbour(){
 const s=currentFixture('harbour');
 Object.assign(s.actors.a,{attribute:50,mana:100,living:ordinaryHuman('River pilot')});
 s.world={gm:'gm',entities:{guild:{name:'Pilots Guild',summary:'Surveyors of the estuary.',kind:'guild',links:[],revision:0}},facts:{}};
 const pilots={title:'Harbour pilot',recognition:{demonstrations:['trial'],reputation:1,mastery:{survey:10}}};
 s.economy={balances:{a:2,guild:60},professions:{surveying:{skills:['survey'],qualifications:['license'],
  recognitions:{pilots,senior:{title:'Harbour pilot',recognition:{qualifications:['license'],mastery:{survey:60}}}}}}};
 const job=(kind,extra)=>({location:'yard',progress:0,profession:{kind,profession:'surveying',cost:1,seconds:120,
  dc:1,uses:5,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:0,...extra}});
 s.targets.learn=job('apprentice',{skill:'survey'});
 s.targets.trial=job('work',{requiresSkills:['survey'],wage:5,reputation:1,premium:{recognition:recognised,bonus:3}});
 s.targets.channel=job('work',{recognition:recognised,wage:8,fee:1,premium:{recognition:recognised,bonus:4}});
 s.targets.blemish=job('work',{reputation:-2});
 validate(s);return s;
}
function request(s,id,actorId='a'){
 return {requestId:'t-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  actorId,intent:id==='b'?'npc-turn':s.targets[id].profession.kind,targetId:id};
}
function act(s,id){
 const q=request(s,id),before=structuredClone(s),r=resolveCurrent(s,q,'player');
 assert.equal(r.result.status,'committed',r.result.reason);validate(r.state);assert.deepEqual(s,before);
 const retry=resolveCurrent(r.state,q,'player');assert.deepEqual(retry.result,r.result);assert.deepEqual(retry.state,r.state);
 return r;
}
function reject(s,id,reason){
 const r=resolveCurrent(s,request(s,id),'player');assert.equal(r.result.reason,reason);assert.equal(r.state,s);
}
const quote=(s,id)=>inspectLocalActions(s,'a','player').options.find(o=>o.targetId===id);
const tested=()=>act(act(harbour(),'learn').state,'trial').state;
test('the employer quotes and funds one premium, using evidence held before the shift',()=>{
 let s=act(harbour(),'learn').state;
 reject(s,'channel','professional-recognition');
 assert.equal(quote(s,'trial').wage,5);assert.equal(quote(s,'channel'),undefined);
 const trial=act(s,'trial');s=trial.state;
 assert.deepEqual(trial.result.occupation.newRecognitions,['Harbour pilot']);
 assert.equal(trial.result.occupation.bonus,undefined);assert.equal(trial.result.occupation.coinDelta,5);
 assert.equal(quote(s,'trial').wage,8);assert.equal(quote(s,'channel').wage,12);assert.equal(quote(s,'channel').bonus,4);
 assert.equal(maximumProfessionalWage(s.targets.channel.profession),12);
 assert.equal(meetsRecognition(s,'a','surveying',{recognitions:['senior']}),false);
 const r=act(s,'channel');assert.equal(r.result.occupation.coinDelta,11);assert.equal(r.result.occupation.bonus,4);
 assert.deepEqual(r.state.economy.balances,{a:18,guild:44});
 const rows=actionWindows(r.result).windows.flatMap(x=>x.rows);
 assert.equal(rows.find(x=>x.label==='Premium included').value,4);
 assert.equal(rows.filter(x=>x.label==='Coins').length,1);
 s=decodeCurrent(JSON.stringify(r.state),s.campaignId);
 assert.deepEqual(view(s,'a','player').career[0].recognitions,['Harbour pilot']);
 assert.equal(s.actors.a.career.surveying.cp??0,0);
 s=act(s,'blemish').state;reject(s,'channel','professional-recognition');
 assert.equal(quote(s,'trial').wage,5);assert.equal(view(s,'a','player').career[0].recognitions,undefined);
});
test('failed, unaffordable and overflowing offers cannot pay a premium',()=>{
 const s=tested();s.economy.balances.guild=11;
 reject(s,'channel','funds');assert.equal(quote(s,'channel'),undefined);
 s.economy.balances.guild=12;s.economy.balances.a=Number.MAX_SAFE_INTEGER-10;
 reject(s,'channel','overflow');s.economy.balances.a=10;
 s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.channel.profession.dc=20;s.rng=0;
 const r=act(s,'channel');assert.equal(r.result.success,false);
 assert.equal(r.result.occupation.bonus,undefined);assert.equal(r.result.occupation.coinDelta,-1);
 assert.deepEqual(r.state.economy.balances,{a:9,guild:13});
});
test('named evidence combines strongest thresholds and rejects false, circular and self-dependent credentials',()=>{
 const s=harbour(),p=s.targets.channel.profession;
 const combined=professionalPrerequisites(s,{...p,recognition:{recognitions:['pilots','senior'],mastery:{survey:20}}});
 assert.deepEqual(combined.recognition.mastery,{survey:60});
 assert.deepEqual(combined.recognition.qualifications,['license']);
 assert.deepEqual(combined.recognition.demonstrations,['trial']);
 for(const recognition of [{recognitions:['absent']},{recognitions:[]},{recognitions:['pilots','pilots']},{commissions:-1},{commissions:0},{commissions:1.5}]){
  p.recognition=recognition;assert.throws(()=>validate(s),/recognition/);
 }
 p.recognition=recognised;
 for(const bonus of [-1,0,0.5,Number.MAX_SAFE_INTEGER]){
  p.premium.bonus=bonus;assert.throws(()=>validate(s),/premium/);
 }
 p.premium.bonus=4;
 s.targets.learn.profession.premium=p.premium;assert.throws(()=>validate(s),/premium/);delete s.targets.learn.profession.premium;
 s.targets.trial.profession.recognition=recognised;assert.throws(()=>validate(s),/recognition/);delete s.targets.trial.profession.recognition;
 s.economy.professions.surveying.recognitions.pilots.recognition=recognised;
 assert.throws(()=>validate(s),/profession definition/);
});
function applicant(join){
 const s=harbour();
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Applicant'),
  agency:{personality:{ambition:85,diligence:90,caution:15,compassion:70,sociability:60},relationships:{},memory:[],consents:[],shareable:[],carePolicy:'open',
   goals:[{id:'chart',intent:join?'join':'work',targetId:join?'join':'channel',motive:'duty',priority:100,repeat:false,done:false}]}};
 s.economy.balances.b=2;
 if(join){
  const roles={member:{title:'Pilot',rank:0,permissions:[],standard:{profession:'surveying',recognition:recognised}},
   leader:{title:'Master',rank:1,permissions:['appoint','treasury']}};
  s.organisations={guild:{entryRole:'member',open:true,roles,members:{a:{role:'leader',joinedAt:0,standing:0}},objectives:{}}};
  s.targets.join={location:'yard',progress:0,organisation:{id:'guild',kind:'join',seconds:3,cost:0,uses:10}};
 }
 validate(s);return s;
}
for(const join of [false,true])test('a chosen '+(join?'guild role':'job')+' motivates independent study and a paid demonstration',()=>{
 let s=applicant(join);
 for(const id of ['learn','trial',join?'join':'channel']){
  const q=request(s,'b','b'),r=resolveCurrent(s,q,'world');
  assert.equal(r.result.npcAction?.targetId,id,JSON.stringify([r.result.reason,r.result.npcAction]));
  validate(r.state);s=r.state;assert.deepEqual(resolveCurrent(s,q,'world').result,r.result);
 }
 assert.equal(s.economy.balances.b,join?7:18);
 if(join)assert.equal(s.organisations.guild.members.b.role,'member');
 assert.equal(s.actors.a.career,undefined);
});

test('the local business books record the paid wage once, including the earned premium before fees',()=>{
 const s=harbour();
 s.world.entities.guild.kind='market';
 s.economy.currencyUnit='copper';
 s.economy.circulation={version:1,stallDutyPercent:5,retail:{},orders:{},books:{}};
 validate(s);
 const n=act(act(s,'learn').state,'trial').state;
 assert.equal(n.economy.circulation.books.guild.payroll,5);
 const hired=act(n,'channel');
 assert.equal(hired.state.economy.circulation.books.guild.payroll,17);
 assert.equal(hired.state.economy.balances.guild,44);
});
