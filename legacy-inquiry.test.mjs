import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyInquiry,settleInquiry,validateInquiry,findings} from './legacy-inquiry.mjs';

const k='fact-scar';
function field(kind='war'){
 const person=()=>({location:'ford',knowledge:[],mana:100,living:{name:'Reader',origin:'mortal',
  race:'human',health:{hp:30,stamina:100,injuries:[]}}});
 const actors={a:person(),b:person(),c:person()};
 const entities={ford:{name:'Stone Ford',kind:'city'},hill:{name:'Pine Hill',kind:'village'}};
 const facts={[k]:{entityId:'ford',text:'A tally names two ferrymen.',revision:1,kind:'fact',discovery:'narrative'}};
 const s={actors,targets:{},time:100,revision:4,world:{entities,facts},legacyStudies:{readers:{}}};
 for(const id of ['a','b']){
  actors[id].knowledge.push(k);
  s.legacyStudies.readers[id]={[k]:{id:'toll',site:'ford',title:'Reed ferry ledger',kind,
   legacy:'bridge',revision:id==='a'?2:3,at:10}};
 }
 return s;
}
function get(s,id,kind='study',path='ordinary'){
 return legacyInquiry(s,id).options.find(o=>o.kind==='inquiry-'+kind&&o.subject===k&&o.path===path);
}
function work(s,h,id,kind='study',path='ordinary'){
 const o=get(s,id,kind,path);
 assert.ok(o,'expected '+id+' '+kind+' '+path);
 s.time+=o.seconds;
 if(o.stamina)s.actors[id].living.health.stamina-=o.stamina;
 const targetId='field-'+(++s.revision);
 s.targets[targetId]={location:o.location};
 const extra=settleInquiry(s,{...o,targetId,intent:'attempt'});
 const civic={actorId:id,targetId,kind:o.kind,subject:o.subject,path:o.path,at:s.time,...extra};
 h.push({success:true,roll:null,revision:s.revision,elapsed:o.seconds,staminaDelta:-o.stamina,
  manaDelta:0,civic,discovery:{learned:[...extra.learned]}});
 validateInquiry(s,h);
 return civic;
}
test('Ordinary fieldwork and eight earned methods produce distinct paid notes and a finite joint check',()=>{
 const costs=new Set(),subjects=new Set();
 for(const path of ['ordinary','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  const s=field(),h=[];
  if(path!=='ordinary'){
   const row={proofs:[],order:0,circle:0};
   s[path==='soul'?'souls':path]={a:row};
   assert.ok(!get(s,'a','study',path));
   row.proofs.push('attained');row.order=row.circle=1;
  }
  const original=structuredClone(s);
  const o=get(s,'a','study',path);
  assert.deepEqual(s,original);
  assert.ok(o.seconds>0&&o.stamina>0);
  costs.add(o.seconds+'/'+o.stamina);
  const mine=work(s,h,'a','study',path);
  subjects.add(findings(s,'a')[0].focus);
  assert.match(s.world.facts[mine.fact].text,/Reed ferry ledger/);
  assert.ok(!get(s,'a','study',path));
  assert.deepEqual(findings(s,'b'),[]);
  work(s,h,'a','offer',path);
  assert.ok(!get(s,'a','check',path));
  assert.ok(!get(s,'b','check'));
  const theirs=work(s,h,'b');
  const aTime=s.actors.a.living.health.stamina;
  work(s,h,'b','check');
  const [one]=findings(s,'a'),[two]=findings(s,'b');
  assert.equal(one.checkedBy,'b');
  assert.equal(two.checkedBy,'a');
  assert.equal(one.peerPath,'ordinary');
  assert.equal(two.peerPath,path);
  assert.equal(one.corroboration,path==='ordinary'?'replication':'comparison');
  assert.equal(one.source,k);
  assert.equal(one.trace,'toll');
  assert.ok(!get(s,'a','offer',path)&&!get(s,'b','offer')&&!get(s,'b','check'));
  assert.equal(s.actors.a.living.health.stamina,aTime);
  assert.deepEqual(s.actors.a.knowledge,[k,mine.fact]);
  assert.deepEqual(s.actors.b.knowledge,[k,theirs.fact]);
  assert.equal(s.actors.a.mana,100);
  assert.deepEqual(s.world.facts[k],original.world.facts[k]);
  one.author='forged';
  assert.equal(findings(s,'a')[0].author,'a');
 }
 assert.equal(subjects.size,9);
 assert.equal(costs.size,9);
});
test('Physical access, provenance, exertion and native gates are checked before work',()=>{
 const s=field('ruin'),a=s.actors.a;
 const ordinary=get(s,'a');
 assert.ok(!get(s,'c'));
 s.actors.c.knowledge.push(k);
 assert.ok(!get(s,'c'));
 a.knowledge=[];
 assert.ok(!get(s,'a'));
 a.knowledge=[k];
 s.world.facts[k].kind='belief';
 assert.ok(!get(s,'a'));
 s.world.facts[k].kind='fact';
 s.world.facts[k].discovery='resolved';
 a.location='hill';
 assert.ok(!get(s,'a'));
 a.location='ford';
 a.living.health.stamina=ordinary.stamina-1;
 assert.ok(!get(s,'a'));
 a.living.health.stamina=100;
 a.possession={};
 assert.ok(!get(s,'a'));
 delete a.possession;
 const t=s.legacyStudies.readers.a[k];
 t.survey='toll-survey';
 s.diplomacy={version:1};
 s.actors.c.agency={memory:[]};
 s.creatureTerritories={c:{survey:t.survey,location:'ford'}};
 assert.ok(!get(s,'a'));
 const pass={until:s.time+ordinary.seconds-1,revision:1};
 s.creaturePassages={c:{a:pass}};
 assert.ok(!get(s,'a'));
 pass.until++;
 s.creatureTerritories.b={survey:'neighbouring-ground',location:'ford'};
 assert.ok(!get(s,'a'));
 delete s.creatureTerritories.b;
 const h=[];
 work(s,h,'a');
 assert.equal(pass.until,s.time);
 a.location='hill';
 assert.equal(findings(s,'a').length,1);
 validateInquiry(s,h);
});
test('An unmetered Builder still spends time, cannot invoke a barred path or verify their own second reading',()=>{
 const s=field('remnant'),h=[],body=s.actors.a.living;
 body.race='builder';
 delete body.health.stamina;
 s.runic={a:{order:1}};
 s.arcane={a:{circle:1}};
 assert.ok(!get(s,'a','study','arcane'));
 const ordinary=get(s,'a'),runes=get(s,'a','study','runic');
 assert.ok(ordinary.seconds>0&&runes.seconds>0&&runes.unmetered);
 assert.equal(runes.stamina,0);
 work(s,h,'a');
 work(s,h,'a','study','runic');
 work(s,h,'a','offer','runic');
 assert.ok(!get(s,'a','check','ordinary'));
 assert.equal(findings(s,'a').length,2);
 work(s,h,'b');
 work(s,h,'b','check');
 const notes=findings(s,'a');
 assert.equal(notes.find(x=>x.path==='runic').checkedBy,'b');
 assert.equal(notes.find(x=>x.path==='ordinary').checkedBy,undefined);
 assert.equal(Object.hasOwn(body.health,'stamina'),false);
});
test('Reviews can be withdrawn, require willing peers at the source and expire before a late check can finish',()=>{
 const s=field(),h=[];
 work(s,h,'a');work(s,h,'b');
 work(s,h,'a','offer');
 assert.ok(get(s,'b','check'));
 work(s,h,'a','withdraw');
 assert.ok(!get(s,'b','check'));
 work(s,h,'a','offer');
 s.actors.a.agency={relationships:{b:{fear:80}}};
 assert.ok(!get(s,'b','check'));
 delete s.actors.a.agency;
 s.actors.a.location='hill';
 assert.ok(!get(s,'b','check'));
 s.actors.a.location='ford';
 s.time=s.legacyInquiry.offers[k].until-get(s,'b','check').seconds;
 assert.ok(!get(s,'b','check'));
 s.time+=86400;
 work(s,h,'b','offer');
 work(s,h,'a','check');
 assert.equal(findings(s,'b')[0].checkedBy,'a');
});
test('Research mastery and source type affect work. Notes, chronology and costs must replay',()=>{
 const s=field('legacy'),h=[];
 const base=get(s,'a');
 assert.notEqual(base.seconds,get(field('remnant'),'a').seconds);
 s.actors.a.career={scholarship:{skills:['research'],mastery:{research:65}}};
 assert.ok(get(s,'a').seconds<base.seconds);
 const o=get(s,'a');
 const forged={...o,seconds:o.seconds-1};
 assert.throws(()=>settleInquiry({...s,time:s.time+forged.seconds},forged),/invalid legacy inquiry/);
 assert.ok(!s.legacyInquiry);
 s.world.facts[o.fact]={...s.world.facts[k]};
 assert.ok(!get(s,'a'));
 delete s.world.facts[o.fact];
 const {fact}=work(s,h,'a');
 for(const change of [
  (v,r)=>r[0].elapsed--,(v,r)=>r[0].staminaDelta++,(v,r)=>r[0].civic.path='runic',
  v=>v.legacyStudies.readers.a[k].revision=v.revision,
  v=>v.legacyInquiry.studies.a[fact].checkedBy='b',v=>v.world.facts[fact].text='Forged.',
  v=>v.actors.a.knowledge.pop()
 ]){
  const [v,r]=structuredClone([s,h]);
  change(v,r);
  assert.throws(()=>validateInquiry(v,r),/invalid legacy inquiry/);
 }
 s.actors.c.knowledge.push(k,fact);
 assert.deepEqual(findings(s,'c'),[]);
});

test('Field preparation uses an earlier reading of the right civilisation and never rewrites a past quote',()=>{
 const s=field('ruin'),h=[],id='fact-tollbook',base=get(s,'a').seconds;
 s.world.facts[id]={entityId:'hill',kind:'belief',text:'An early toll book.',revision:1,discovery:'narrative'};
 s.actors.a.knowledge.push(id);
 const v=s.legacyStudies.readers.a[id]={kind:'legacy',site:'hill',title:'Old tolls',legacy:'bridge',at:55,revision:4};
 assert.equal(get(s,'a').seconds,base);
 s.world.facts[id].kind='fact';v.legacy='other';assert.equal(get(s,'a').seconds,base);
 v.legacy='bridge';
 assert.equal(get(s,'a').seconds,base-180);
 const {fact}=work(s,h,'a');
 assert.equal(findings(s,'a')[0].citation,id);
 assert.match(s.world.facts[fact].text,/Old tolls/);
 const other='fact-new-edition';
 s.actors.a.knowledge.push(other);s.world.facts[other]={...s.world.facts[id],revision:6};
 s.legacyStudies.readers.a[other]={...v,revision:6,at:s.time,pair:['left','right']};
 validateInquiry(s,h);
 v.at=s.time;
 assert.throws(()=>validateInquiry(s,h));
});
