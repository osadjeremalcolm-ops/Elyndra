import test from 'node:test';
import assert from 'node:assert/strict';
import {wonder,currentWonder,validWonder,sacredWonderCandidates,preparePulse} from './sacred-wonders.mjs';
import {covenantHeritage} from './covenant-identity.mjs';
import {mysticismHeritage} from './mysticism-identity.mjs';
import {candidateCovenantLaw,prepareCovenant,applyCovenant,validateCovenantTarget} from './covenant.mjs';
import {candidateMysticismLaw,prepareMysticism,applyMysticism,mysticismNames} from './mysticism.mjs';

const owners={
 covenant:[covenantHeritage(),candidateCovenantLaw,prepareCovenant,applyCovenant,'cru'],
 mysticism:[mysticismHeritage(),candidateMysticismLaw,prepareMysticism,applyMysticism,'charge']
};
function fixture(key,id){
 const [{traits,inheritanceCatalog},base,prepare,apply,resource]=owners[key];
 const {lineage,nativeLaw}=inheritanceCatalog[id];
 const c={id,nativeLaw,lineage,origin:'inherited',expression:'expressed'};
 const l={...base(),identity:{traits},groupedAptitude:true};
 const potential=[key,...new Set(Object.values(traits).map(t=>key+'-'+t.family))].map(k=>({disciplines:[k],profile:'A'}));
 const living={health:{hp:30,maxHp:100,stamina:5,maxStamina:50,injuries:[]},development:{constitutions:[c],potential}};
 const a={location:'yard',knowledge:['word','song','echo'],living},m={law:'law',proofs:[],assessed:false,[resource]:15};
 if(key==='covenant')Object.assign(m,{proofs:['perception','communion','attunement','binding','harmony'],attuned:'b',binding:'pact',harmony:'pact',perceived:'b',communion:{spirit:'b',fact:'song'},open:['core'],strain:3,study:{}});
 else Object.assign(m,{proofs:mysticismNames.slice(0,5),site:'shrine',patron:'b',vessel:{site:'shrine'}});
 const peer={location:'yard',knowledge:['song','echo'],living:{health:{hp:50}}};
 const s={time:100,actors:{a,b:peer},targets:{},[key]:{a:m},[key+'Laws']:{law:l},inheritanceCatalog,
  spirits:{b:{fact:'echo',axis:1}},mysticismSites:{shrine:{patron:'b',fact:'word',location:'yard',law:'law'}},
  covenantPacts:{pact:{spirit:'b',initiator:'a',terms:{initiator:1},state:{channeled:true,paid:{initiator:1}}}}};
 const q={actorId:'a'},plan=t=>prepare(s,q,t),commit=(p,ok=true)=>{s.time+=p.action.seconds;return apply(s,q,p,ok);};
 return {s,a,l,m,c,plan,commit,resource,read:()=>wonder(s,'a',key,c,m,l,traits[id]),invoke:()=>plan(sacredWonderCandidates(s,'a')[0].target)};
}

test('49 distinct paid supernatural workings with native activation, dormancy, bounded uses and live scaling',()=>{
 const names=new Set(),conditions=new Set(),abilities=new Set();
 for(const [key,[{inheritanceCatalog}]] of Object.entries(owners))for(const [id,d] of Object.entries(inheritanceCatalog)){
  const {s,c,m,plan,commit,resource,read}=fixture(key,id);
  if(!['heavenly','divine','supreme'].includes(d.grade)){assert.equal(read(),undefined);continue;}
  const v=read();names.add(v.name);conditions.add(v.condition);abilities.add(v.ability);
  const t=sacredWonderCandidates(s,'a')[0].target;
  if(key==='covenant')validateCovenantTarget(s,t);
  m.proofs.push('later');assert.ok(read().scale.potency>v.scale.potency);m.proofs.pop();
  c.expression='dormant';assert.ok(plan(t).reason);assert.deepEqual(sacredWonderCandidates(s,'a'),[]);c.expression='expressed';
  m[resource]=0;assert.ok(plan(t).reason);m[resource]=15;
  const prior=JSON.stringify(s),p=plan(t);assert.equal(p.reason,undefined,id);assert.equal(JSON.stringify(s),prior);
  assert.equal(p[resource],v.scale.cost);const r=commit(p);
  assert.equal(m[resource],15-v.scale.cost);assert.equal(r.wonder.activated,true);
  assert.equal(currentWonder(s,'a',key).name,v.name);assert.ok(validWonder(s,'a',key,m));
  assert.ok(plan(t).reason);
  m.wonder.remaining+=1;assert.ok(!validWonder(s,'a',key,m));m.wonder.remaining-=1;
  s.time=m.wonder.until;assert.equal(currentWonder(s,'a',key),undefined);
 }
 assert.equal(names.size,49);assert.equal(conditions.size,49);assert.equal(abilities.size,49);
});
test('the elemental bloodline actually unfolds channels without awarding an attainment',()=>{
 const {s,m,read,plan,commit,invoke}=fixture('covenant','primordial-elemental-covenant-bloodline');
 assert.equal(read().met,false);m.open.push('facet-1','axis-1');assert.equal(read().met,true);
 const r=commit(invoke()),before=m.open.length,proofs=m.proofs.length;
 const t={location:'yard',covenant:{kind:'resonate',law:'law',seconds:8,dc:8,amount:1}};
 const p=plan(t);assert.equal(p.reason,undefined);
 const result=commit(p);
 assert.ok(m.open.length>before);assert.ok(result.wonderPulse.opened.includes('channel-1'));
 assert.equal(m.proofs.length,proofs);assert.equal(result.wonderPulse.remaining,r.wonder.remaining-1);
 assert.ok(validWonder(s,'a','covenant',m));
});
test('a sacred hearth carries actual recitation without borrowing the temple, authorizing a blessing or granting rank',()=>{
 const {s,a,l,m,plan,commit,invoke}=fixture('mysticism','mysticism-sanctuary-heavenly');
 l.liturgyRequirements=Array(18).fill(1000);m.liturgy=Array(5).fill(1000);
 const r=commit(invoke());a.location='hill';
 const t=sacredWonderCandidates(s,'a')[0].target;assert.equal(t.mysticism.recite,true);
 const p=plan(t);assert.equal(p.reason,undefined);assert.equal(p.kind,'study-liturgy');
 const result=commit(p);assert.ok(m.liturgy[5]>0);assert.equal(m.proofs.length,5);
 assert.equal(result.wonderPulse.remaining,r.wonder.remaining-1);
 assert.equal(s.mysticismBlessings,undefined);assert.equal(s.mysticismRequests,undefined);
 s.time=m.wonder.until;assert.ok(plan(t).reason);
});
test('failed activation spends charge and gives no imprint or action access',()=>{
 const {s,m,commit,invoke}=fixture('mysticism','merciful-origin-bloodline');
 const before=m.charge,p=invoke(),r=commit(p,false);assert.equal(m.charge,before-p.charge);
 assert.equal(r.wonder.activated,false);assert.equal(m.wonder,undefined);
 assert.equal(currentWonder(s,'a','mysticism'),undefined);
});
test('every distinct condition has a native witness and requires evidence beyond a dormant name',()=>{
 for(const [key,[{inheritanceCatalog}]] of Object.entries(owners))for(const [id,d] of Object.entries(inheritanceCatalog)){
  if(!['heavenly','divine','supreme'].includes(d.grade))continue;
  const {s,a,c,m,l,read}=fixture(key,id);c.expression='dormant';
  const sparse={law:'law',proofs:[],open:[],study:{}};
  const empty={...s,actors:{a:{...a,knowledge:[]}},covenantPacts:{},spirits:{},mysticismSites:{}};
  assert.equal(wonder(empty,'a',key,c,sparse,l,l.identity.traits[id]).met,false,id);
  if(key==='covenant'){
   m.open=Object.keys(l.positions).filter(k=>l.positions[k].minimum<=m.proofs.length);
   m.strain=id==='covenant-environment-heavenly'?8:id==='covenant-resilience-heavenly'?2:0;
   m.study={reciprocity:6,specificity:1};
  }else{
   m.liturgy=[100,100,100,100,100,1];
   s.mysticismBlessings={a:{source:'a',status:'ready',until:200},b:{source:'a',status:'offered',until:200}};
   if(['crown-of-the-boundless-sanctuary','mysticism-sanctuary-divine'].includes(id))a.location='hill';
  }
  assert.equal(read().met,true,id);
 }
});
test('a listening wonder enables willing communion but cannot create a spirit message',()=>{
 const {s,a,m,plan,commit,invoke}=fixture('covenant','covenant-communication-heavenly');
 s.actors.c={location:'yard',knowledge:['song','echo'],living:{health:{hp:1}},agency:{shareable:[]}};
 s.spirits.c={fact:'echo',axis:1};s.covenant.c={law:'law'};
 a.knowledge=['echo'];m.open.push('facet-1');
 const t={location:'yard',covenant:{law:'law',kind:'receive-communion',subject:'c',seconds:4,dc:8,personal:{owner:'a',name:'Whisper',facets:['facet-1']}}};
 commit(invoke());assert.ok(plan(t).reason);
 s.spiritMessages={a:{spirit:'c',fact:'song',until:s.time+20}};
 assert.ok(plan(t).reason);s.actors.c.agency.shareable=['song'];
 const p=plan(t);assert.equal(p.reason,undefined);const r=commit(p);
 assert.ok(a.knowledge.includes('song'));assert.ok(r.wonderPulse);assert.ok(plan(t).reason);
});
test('A mercy invocation includes earlier healing when capping the pending miracle',()=>{
 const {s,m,invoke,commit}=fixture('mysticism','merciful-origin-bloodline');
 m.proofs=mysticismNames.slice(0,9);
 commit(invoke());
 const h=s.actors.b.living.health;
 const predict=hp=>{
  h.maxHp=100;h.hp=hp;
  return preparePulse(s,'a','mysticism',{kind:'perform-miracle',patient:'b',heal:40,action:{seconds:8}}).heal;
 };
 assert.equal(predict(10),63);
 assert.equal(predict(55),45);
 assert.equal(predict(60),40);
 assert.equal(h.hp,60);
});
