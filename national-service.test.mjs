import test from 'node:test';
import assert from 'node:assert/strict';
import {nationalService,settleNational,validateNational} from './national-service.mjs';
import {cultureContext,culturePractice} from './people-cultures.mjs';

const k='fact-national-charter',country='river-council';
function town(){
 const person=()=>({location:'ford',knowledge:[],mana:100,living:{name:'Reader',origin:'mortal',
  race:'human',health:{hp:30,stamina:100,injuries:[]}}});
 const actors={a:person(),b:person(),c:person(),d:person()};
 const entities={ford:{name:'Stone Ford',kind:'city'},hill:{name:'Pine Hill',kind:'village'},
  [country]:{name:'River Council',kind:'organisation'},keel:{name:'Keel',kind:'archive',links:[]}};
 const facts={[k]:{entityId:'ford',text:'The ferry lease names two keepers.',kind:'fact',discovery:'narrative',revision:1}};
 const s={actors,targets:{},time:100,revision:4,world:{entities,facts},nationalStudies:{readers:{}},
  organisations:{[country]:{members:{}}},
  politicalGeography:{provinces:{valley:{name:'Low valley',seat:'ford',locations:['ford','hill'],sovereign:country}}}};
 for(const id of ['a','b']){
  actors[id].knowledge.push(k);
  s.nationalStudies.readers[id]={[k]:{org:country,site:'ford',kind:'country',title:'The ferry charter',
   at:10,revision:id==='a'?2:3}};
 }
 return s;
}
const get=(s,id,kind='edit',path)=>nationalService(s,id).options.find(o=>
 o.kind==='archive-'+kind&&o.subject===k&&o.path===(kind==='edit'?(path??'ordinary'):undefined));
function doWork(s,h,id,kind,path){
 const o=get(s,id,kind,path);
 assert.ok(o,[id,kind,path].join(' '));
 const targetId='paper-'+(++s.revision);
 s.targets[targetId]={location:o.location};
 s.time+=o.seconds;
 if(o.stamina)s.actors[id].living.health.stamina-=o.stamina;
 const extra=settleNational(s,{...o,targetId,intent:'attempt'});
 const civic={actorId:id,targetId,kind:o.kind,subject:o.subject,...(o.path?{path:o.path}:{}),at:s.time,...extra};
 h.push({success:true,roll:null,revision:s.revision,elapsed:o.seconds,staminaDelta:-o.stamina,
  manaDelta:0,civic,discovery:{learned:[...extra.learned]}});
 validateNational(s,h);
 return civic;
}
test('A practitioner can design a reading only from an attained path, with independent checking and distinct costs',()=>{
 const costs=new Set(),captions=new Set();
 for(const path of ['ordinary','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  const s=town(),h=[],row={proofs:[],order:0,circle:0};
  if(path!=='ordinary'){
   s[path==='soul'?'souls':path]={a:row};
   assert.ok(!get(s,'a','edit',path));
   row.proofs.push('attained');row.order=row.circle=1;
  }
  const first=structuredClone(s);
  assert.ok(get(s,'a','edit',path));
  assert.deepEqual(s,first);
  const draft=doWork(s,h,'a','edit',path);
  assert.equal(s.world.facts[draft.fact],undefined);
  assert.ok(!get(s,'a','check'));
  assert.ok(!get(s,'c','read'));
  const review=doWork(s,h,'b','check');
  assert.deepEqual(review.learned,[draft.fact]);
  assert.ok(!s.actors.a.knowledge.includes(draft.fact));
  assert.ok(!get(s,'a','edit'));
  assert.ok(!get(s,'b','read'));
  assert.equal(doWork(s,h,'c','read').fact,draft.fact);
  assert.ok(!get(s,'c','read'));
  assert.ok(!s.actors.c.knowledge.includes(k));
  assert.equal(s.actors.c.mana,100);
  assert.deepEqual(s.world.facts[k],first.world.facts[k]);
  assert.deepEqual(s.organisations,first.organisations);
  if(path!=='ordinary')assert.deepEqual(row,first[path==='soul'?'souls':path].a);
  costs.add(h.map(r=>r.elapsed).join(','));
  captions.add(s.world.facts[draft.fact].text);
 }
 assert.equal(captions.size,9);assert.equal(costs.size,9);
});
test('A checked reading can travel, preserving the original author, copy site and attribution without opening a new source',()=>{
 const s=town(),h=[];
 doWork(s,h,'a','edit');const {fact}=doWork(s,h,'b','check');
 assert.ok(!get(s,'b','carry'));
 doWork(s,h,'c','read');
 assert.ok(cultureContext(s,'c').teachable.includes(fact));
 assert.ok(culturePractice(s,{actorId:'c',fact}).attempt);
 s.actors.d.location='keel';
 s.actors.a.location='keel';
 assert.ok(!get(s,'a','carry'));
 assert.ok(!get(s,'d','read'));
 s.actors.c.location='hill';
 assert.ok(!get(s,'c','carry'));
 s.actors.c.location='keel';
 doWork(s,h,'c','carry');
 s.actors.b.location='keel';
 assert.ok(!get(s,'c','carry'));
 assert.ok(!get(s,'b','carry'));
 assert.equal(doWork(s,h,'d','read').fact,fact);
 const e=s.nationalArchives.editions[k];
 assert.equal(e.checker,'b');assert.equal(e.editor,'a');
 assert.equal(s.nationalArchives.copies.keel[k].carrier,'c');
 assert.equal(s.nationalArchives.readers.d[k].location,'keel');
 assert.deepEqual(s.actors.d.knowledge,[fact]);
 assert.ok(!get(s,'d','edit'));
 assert.equal(s.world.facts[fact].entityId,'ford');
 assert.match(s.world.facts[fact].text,/Stone Ford/);
});
test('A compiler can take a draft back. A second reviewer requires their own timely direct study.',()=>{
 const s=town(),h=[];
 s.actors.c.knowledge.push(k);
 doWork(s,h,'a','edit');
 assert.ok(!get(s,'c','check'));
 assert.ok(!get(s,'b','withdraw'));
 doWork(s,h,'a','withdraw');
 assert.ok(!get(s,'b','check'));
 doWork(s,h,'b','edit');
 const review=get(s,'a','check');
 const until=s.nationalArchives.drafts[k].until;
 s.time=until-review.seconds;
 assert.ok(!get(s,'a','check'));
 s.time=until;
 assert.ok(!get(s,'b','withdraw'));
 doWork(s,h,'a','edit');
 doWork(s,h,'b','check');
 assert.equal(s.nationalArchives.editions[k].editor,'a');
});
test('False, secret, privately transmitted and ineligible sources cannot become public exhibits',()=>{
 for(const f of [{kind:'belief'},{kind:'rumour'},{discovery:'resolved'},{sceneAt:100},{method:'appraisal'}]){
  const s=town();Object.assign(s.world.facts[k],f);assert.ok(!get(s,'a'));
 }
 const s=town();s.actors.a.living.race='builder';
 s.martial={a:{proofs:['earned']}};s.runic={a:{order:1}};
 assert.ok(get(s,'a','edit','runic')&&!get(s,'a','edit','martial'));
 s.actors.a.living.health.stamina=0;
 assert.ok(!get(s,'a'));
 s.actors.a.living.health.stamina=100;
 s.actors.a.possession={};
 assert.ok(!get(s,'a'));
 delete s.actors.a.possession;
 s.worldScopes={valley:{kind:'region',locations:['ford'],terrainIntegrity:0}};
 assert.ok(!get(s,'a'));
});
test('Historical receipts retain their desk after political change. Forged text, provenance, travel and costs fail replay.',()=>{
 const s=town(),h=[];
 doWork(s,h,'a','edit');const {fact}=doWork(s,h,'b','check');
 s.actors.b.location='keel';doWork(s,h,'b','carry');
 delete s.politicalGeography;
 validateNational(s,h);
 for(const damage of [
  (v,r)=>r[0].elapsed--,(v,r)=>r[1].staminaDelta++,
  (v,r)=>r[1].civic.actorId='a',v=>v.world.facts[fact].text='A new ruler was installed.',
  v=>v.nationalArchives.copies.keel[k].carrier='d',v=>v.nationalArchives.editions[k].editor='d',
  v=>v.targets['paper-7'].location='ford',v=>delete v.nationalStudies.readers.b[k]
 ]){
  const v=structuredClone(s),r=structuredClone(h);
  damage(v,r);assert.throws(()=>validateNational(v,r));
 }
});
test('Hearing a cultural retelling supplies words. Carriage needs a separate visit to an exhibit and cannot duplicate the fact.',()=>{
 const s=town(),h=[];
 doWork(s,h,'a','edit');const {fact}=doWork(s,h,'b','check');
 s.actors.c.knowledge.push(fact);
 s.actors.c.location='keel';
 assert.ok(!get(s,'c','carry'));
 s.actors.c.location='ford';
 assert.deepEqual(doWork(s,h,'c','read').learned,[]);
 assert.deepEqual(s.actors.c.knowledge,[fact]);
 s.actors.c.location='keel';
 doWork(s,h,'c','carry');
 s.actors.d.location='keel';
 doWork(s,h,'d','read');
 const forged=structuredClone(h);
 forged.at(-1).civic.at=h.at(-2).civic.at;
 assert.throws(()=>validateNational(s,forged));
});
