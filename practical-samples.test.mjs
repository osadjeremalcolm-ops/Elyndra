import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepareProfession} from './professions.mjs';

function setup(){
 const s=currentFixture('trial-samples');
 const worker=s.actors.a;
 worker.living=ordinaryHuman('Dyer');
 worker.career={dyeing:{skills:['mordant'],qualifications:[],reputation:0,mastery:{mordant:21}}};
 s.economy={balances:{a:10,guild:50},professions:{dyeing:{skills:['mordant','fixing'],qualifications:['guild-seal']}}};
 s.goods={items:{
  pigment:{kind:'material',name:'Blue dust'},fibre:{kind:'material',name:'Linen test strip'},
  scales:{kind:'tool',name:'Dye scales',functionalProperties:{'durability-max':4,'durability-wear':2}},
  bowl:{kind:'tool',name:'Small dish'}
 },recipes:{},stocks:{a:{pigment:4,fibre:2,scales:1,bowl:2}}};
 const task=(kind,extra)=>({location:'yard',progress:0,profession:{
  kind,profession:'dyeing',employer:'guild',uses:5,cost:1,seconds:10,dc:1,
  requiresSkills:['mordant'],requiresQualifications:[],wage:0,fee:0,reputation:0,
  practice:{tools:{scales:1,bowl:2},samples:{pigment:2,fibre:1}},...extra
 }});
 s.targets.work=task('work',{wage:4,development:{skills:['mordant'],challenge:40}});
 s.targets.lesson=task('apprentice',{skill:'fixing',fee:1});
 s.targets.exam=task('qualify',{fee:2,qualification:'guild-seal',dc:20});
 validate(s);return s;
}
function request(s,targetId='work',intent=s.targets[targetId].profession.kind){
 return {actorId:'a',targetId,intent,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  requestId:'attempt-'+s.revision,expectedRevision:s.revision};
}
function attempt(s,key='work'){
 const q=request(s,key),r=resolve(s,q,'player');
 assert.equal(r.result.status,'committed',r.result.reason);
 const n=decode(JSON.stringify(r.state),s.campaignId);
 assert.deepEqual(resolve(n,q,'player'),{state:n,result:r.result});
 return r;
}
function reject(s,key='work',reason='materials-or-tools'){
 const prior=structuredClone(s),out=resolve(s,request(s,key),'player');
 assert.equal(out.result.reason,reason);
 assert.equal(out.state,s);assert.deepEqual(out.state,prior);
}
test('paid work debits a single batch per attempt and wears each retained tool once',()=>{
 const s=setup(),q=request(s);
 const prior=structuredClone(s),preview=prepareProfession(s,s.actors.a,s.targets.work,q);
 assert.deepEqual(preview.conditioning.success,{pigment:-2,fibre:-1});
 assert.deepEqual(s,prior);
 const r=attempt(s),o=r.result.occupation;
 assert.equal(r.result.success,true);assert.equal(o.coinDelta,4);
 assert.deepEqual(o.materials,{pigment:-2,fibre:-1});
 assert.deepEqual(o.toolWear,[{item:'scales',wear:2,remaining:2,maximum:4,broken:false}]);
 assert.deepEqual(r.state.goods.stocks.a,{pigment:2,fibre:1,scales:1,bowl:2});
 assert.ok(o.mastery.mordant.experience.earned>0);
 assert.equal(r.state.actors.a.career.dyeing.skills.includes('fixing'),false);
 const n=attempt(r.state).state;
 assert.deepEqual(n.goods.stocks.a,{scales:1,bowl:2});
 assert.equal(n.goods.wear.scales,4);
 assert.equal(n.time,20);assert.equal(n.economy.balances.a,18);
 assert.equal(n.targets.work.profession.uses,3);
 Object.assign(n.goods.stocks.a,{pigment:2,fibre:1});reject(n);
});
test('a failed examination still uses the sample, fee and tool, without awarding the seal',()=>{
 const s=setup();s.actors.a.attribute=10;s.actors.a.proficiency=0;
 const {state:n,result:r}=attempt(s,'exam');
 assert.equal(r.success,false);assert.equal(r.elapsed,10);assert.equal(n.economy.balances.a,8);
 assert.deepEqual(n.actors.a.career.dyeing.qualifications,[]);
 assert.deepEqual(n.goods.stocks.a,{pigment:2,fibre:1,scales:1,bowl:2});
 assert.deepEqual(r.occupation.materials,{pigment:-2,fibre:-1});
 assert.equal(n.goods.wear.scales,2);assert.equal(n.targets.exam.profession.uses,4);
});
test('missing supplies, insufficient funds and impossible work have no side effects',()=>{
 const s=setup();
 s.goods.stocks.a.bowl=1;reject(s);s.goods.stocks.a.bowl=2;
 s.goods.stocks.a.pigment=1;reject(s,'lesson');s.goods.stocks.a.pigment=2;
 delete s.goods.stocks.a.fibre;reject(s,'exam');s.goods.stocks.a.fibre=1;
 s.economy.balances.a=0;reject(s,'exam','funds');
 s.targets.work.profession.dc=100;reject(s,'work','capability');
 delete s.goods.stocks.a;reject(s,'lesson');
});
test('a lesson can use only tools, or use only samples without wearing an idle tool',()=>{
 const s=setup();s.targets.lesson.profession.practice.samples={};
 const taught=attempt(s,'lesson');
 assert.equal(taught.result.occupation.skill,'fixing');
 assert.equal(taught.result.occupation.materials,undefined);
 assert.deepEqual(taught.state.goods.stocks.a,s.goods.stocks.a);
 assert.equal(taught.state.goods.wear.scales,2);
 taught.state.targets.work.profession.practice.tools={};
 const work=attempt(taught.state);
 assert.equal(work.state.goods.wear.scales,2);
 assert.deepEqual(work.result.occupation.materials,{pigment:-2,fibre:-1});
});
test('invalid practical requirements fail validation instead of creating resources',()=>{
 const s=setup(),p=s.targets.work.profession;
 for(const practice of [null,{},{tools:{},samples:{}},{tools:{bowl:1}},{tools:[],samples:{fibre:1}},
   {tools:{fibre:1},samples:{}},{tools:{},samples:{scales:1}},{tools:{},samples:{missing:1}},
   {tools:{bowl:0},samples:{}},{tools:{},samples:{fibre:1.5}},{tools:{},samples:{fibre:-1}},
   {tools:{},samples:{fibre:1},output:'sample'}]){
  p.practice=practice;assert.throws(()=>validate(s),/invalid professional practice goods/);
 }
 p.practice={tools:{},samples:{fibre:1}};p.beastTraining={material:'fibre'};
 assert.throws(()=>validate(s),/invalid professional practice goods/);
});
function scheduled(){
 const s=setup();
 s.actors.b={...structuredClone(s.actors.a),controller:'world',location:'lane',knowledge:['notice'],
  agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},
   relationships:{},goals:[{id:'earn',intent:'work',targetId:'work',motive:'duty',priority:50,done:false,repeat:true}],
   memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.targets.work.location='lane';s.economy.balances.b=0;
 s.goods.stocks.b={bowl:2,pigment:2,fibre:1};
 s.targets.work.profession.practice.tools={bowl:2};
 validate(s);return s;
}
test('concurrent NPC work uses its own supplies and stops on exhaustion',()=>{
 const s=scheduled(),q=request(s,'wait-60','wait');
 const {state:n}=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(n.time,60);assert.equal(n.economy.balances.b,4);
 assert.deepEqual(n.goods.stocks.b,{bowl:2});
 assert.deepEqual(n.goods.stocks.a,s.goods.stocks.a);
 assert.equal(n.targets.work.profession.uses,4);
 assert.equal(nextNpcTurn(n,'world'),null);
 validate(n);
});
test('an NPC protects the stock already reserved for their livelihood',()=>{
 const s=scheduled();
 s.actors.b.agency.livelihood={coinReserve:0,stock:{pigment:1},opportunities:{work:'notice'}};
 validate(s);assert.equal(nextNpcTurn(s,'world'),null);
 s.goods.stocks.b.pigment=3;
 const turn=nextNpcTurn(s,'world');
 assert.equal(turn.actorId,'b');
 const n=resolve(s,turn,'world').state;
 assert.equal(n.goods.stocks.b.pigment,1);assert.equal(n.economy.balances.b,4);
});
