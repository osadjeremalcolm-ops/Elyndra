import test from 'node:test';
import assert from 'node:assert/strict';
import {homelandFact} from './homeland-registry.mjs';
import {homelandPractice,settlePractice,validatePractice} from './homeland-practice.mjs';
import {cultureContext,culturePractice,cultureLesson} from './people-cultures.mjs';

const key='reed-ferry',day=86400;
function village(){
 const seat=(anchor,role)=>({role,anchor,custom:'Keep a bowl for the last arrival.',
  institution:anchor==='ford'?'The ferrymen':'Second bank',tension:'Who counts as local?'});
 const seats={ford:seat('ford','heartland'),isle:seat('isle','diaspora'),old:seat('old','lost-seat')};
 const facts={},entities={};
 for(const [id,t] of Object.entries(seats)){
  entities[id]={name:id,kind:'village',links:[]};
  facts[homelandFact(id,key)]={entityId:id,text:t.institution+' · '+t.custom,
   kind:'fact',discovery:'narrative',revision:1};
 }
 const actor=()=>({location:'ford',living:{origin:'mortal',race:'human',
  health:{hp:100,stamina:100,injuries:[]}},mana:100,knowledge:[homelandFact('ford',key)]});
 const district={location:'ford',resident:100,displaced:0,food:'grain',productivity:15,
  infrastructure:100,stability:80,governance:{grievances:0}};
 return {time:10,revision:1,world:{facts,entities},actors:{a:actor(),b:actor(),c:actor(),d:actor()},
  culturalHomelands:{[key]:{name:'Reed ferry',peoples:['elf'],seats}},targets:{},
  goods:{stocks:{bank:{grain:40}}},civilianSettlements:{bank:district}};
}
function move(s,id,site){
 s.actors[id].location=site;
 s.actors[id].knowledge.push(homelandFact(site,key));
}
const find=(s,id,kind='prepare',path='ordinary')=>homelandPractice(s,id).options
 .find(o=>o.kind==='workshop-'+kind&&o.path===path&&o.subject===key);
function take(s,h,id,kind,path){
 const o=find(s,id,kind,path);
 assert.ok(o,[kind,path,id].join(' '));
 s.time+=o.seconds;
 if(o.stamina)s.actors[id].living.health.stamina-=o.stamina;
 const targetId='event-'+(++s.revision);
 s.targets[targetId]={location:s.actors[id].location};
 const x=settlePractice(s,{...o,targetId,intent:'attempt'});
 const civic={actorId:id,targetId,kind:o.kind,subject:o.subject,path:o.path,at:s.time,...x};
 h.push({success:true,roll:null,revision:s.revision,elapsed:o.seconds,staminaDelta:-o.stamina,
  manaDelta:0,civic,discovery:{learned:[...x.learned]}});
 validatePractice(s,h);
 return civic;
}

test('The institution pays attention to local needs and actual training across all eight disciplines',()=>{
 const needs={martial:'damage',runic:'damage',arcane:'provisions',transmutation:'provisions',
  soul:'grievances',mysticism:'grievances',dimensional:'displacement',covenant:'displacement'};
 const texts=new Set();
 for(const [path,issue] of Object.entries(needs)){
  const s=village(),h=[],c=s.civilianSettlements.bank,row={proofs:[],order:0,circle:0};
  s[path==='soul'?'souls':path]={a:row};
  assert.ok(!find(s,'a','prepare',path));
  row.proofs.push('earned');row.order=row.circle=1;
  assert.equal(find(s,'a','prepare',path).places,2);
  if(issue==='damage')c.infrastructure=68;
  if(issue==='provisions')s.goods.stocks.bank.grain=1;
  if(issue==='grievances')c.governance.grievances=65;
  if(issue==='displacement'){c.displaced=5;c.resident-=5;}
  const before=structuredClone(row),district=structuredClone(c);
  const x=take(s,h,'a','prepare',path);
  assert.equal(x.issue,issue);
  assert.equal(x.places,3);
  assert.ok(h[0].elapsed>0&&h[0].staminaDelta<0);
  assert.ok(!find(s,'a','attend',path));
  assert.equal(take(s,h,'b','attend',path).fact,x.fact);
  assert.deepEqual(row,before);
  assert.equal(s.actors.b.mana,100);
  assert.equal(s[path==='soul'?'souls':path].b,undefined);
  assert.deepEqual(c,district);
  texts.add(s.world.facts[x.fact].text);
 }
 assert.equal(texts.size,8);
});

test('Participants can take an exercise abroad, teach it and exhibit one copy at a second institution',()=>{
 const s=village(),h=[];
 s.runic={a:{order:1}};
 const before=structuredClone(s);
 assert.ok(find(s,'a','prepare','runic'));
 assert.deepEqual(s,before);
 const x=take(s,h,'a','prepare','runic'),fact=x.fact;
 assert.equal(s.actors.b.knowledge.includes(fact),false);
 assert.match(s.world.facts[fact].text,/The ferrymen/);
 assert.ok(!find(s,'c','prepare'));
 move(s,'a','isle');
 assert.ok(!find(s,'a'));
 const y=take(s,h,'b','attend','runic');
 assert.deepEqual(y.learned,[fact]);
 assert.ok(!find(s,'b','attend','runic'));
 assert.equal(homelandPractice(s,'c').tables[0].left,1);
 take(s,h,'c','attend','runic');
 assert.ok(!find(s,'d','attend','runic'));
 assert.ok(find(s,'c'));
 s.actors.b.location='isle';
 assert.ok(!find(s,'b','pass','runic'));
 s.actors.b.knowledge.push(homelandFact('isle',key));
 assert.ok(!find(s,'b','prepare','runic'));
 assert.ok(cultureContext(s,'b').teachable.includes(fact));
 const rehearse=culturePractice(s,{actorId:'b',fact});
 assert.deepEqual(Object.values(rehearse.inputs.targets)[0].context.requiresKnowledge,[fact]);
 move(s,'d','isle');
 s.actors.d.controller='world';
 s.actors.d.agency={relationships:{},shareable:[],personality:{ambition:80,diligence:80,caution:30}};
 assert.ok(cultureLesson(s,{actorId:'b',teacher:'b',student:'d',fact}).attempt);
 assert.equal(take(s,h,'b','pass','runic').places,1);
 assert.equal(take(s,h,'d','attend','runic').fact,fact);
 assert.equal(s.world.facts[fact].entityId,'ford');
 assert.ok(!find(s,'b','pass','runic'));
 assert.deepEqual(s.runic,{a:{order:1}});
 assert.equal(Object.keys(s.homelandWorkshops.originals).length,1);
});

test('Craft mastery prices real preparation. Members can offer another place until they dissent',()=>{
 const s=village(),h=[],c=s.actors.a;
 const base=find(s,'a');
 c.career={smithing:{skills:[],mastery:{forging:40}}};
 assert.equal(find(s,'a').seconds,base.seconds);
 c.career.smithing.skills.push('forging');
 assert.equal(find(s,'a').seconds,base.seconds-240);
 s.homelandBelonging={members:{a:{[key]:{dissent:false}}}};
 assert.equal(find(s,'a').places,base.places+1);
 s.homelandBelonging.members.a[key].dissent=true;
 assert.equal(take(s,h,'a','prepare').places,base.places);
 assert.deepEqual(c.career.smithing.mastery,{forging:40});
 const end=homelandPractice(s,'b').tables[0].until;
 s.time=end-100;
 assert.ok(!find(s,'b','attend'));
 s.time=end;
 assert.ok(find(s,'b'));
 assert.ok(!find(s,'a'));
 s.time+=day;
 const second=take(s,h,'a','prepare');
 assert.deepEqual(second.learned,[]);
});

test('A personal visit, an accessible seat and the actor’s own condition are required',()=>{
 const s=village();
 s.arcane={a:{circle:3}};s.runic={a:{order:1}};
 s.actors.a.living.race='builder';
 assert.ok(!find(s,'a','prepare','arcane'));assert.ok(find(s,'a','prepare','runic'));
 for(const change of [a=>a.knowledge=[],a=>a.living.health.stamina=0,
   a=>a.living.health.injuries=[{blocks:['exertion']}],a=>a.possession={director:'other'},a=>a.living.health.hp=0]){
  const v=structuredClone(s);change(v.actors.a);
  assert.deepEqual(homelandPractice(v,'a').options,[]);
 }
 move(s,'a','old');
 assert.deepEqual(homelandPractice(s,'a').options,[]);
 delete s.actors.b.living.health.stamina;
 assert.equal(take(s,[],'b','prepare').unmetered,true);
 s.civilianSettlements.bank.resident=0;
 assert.ok(!find(s,'c','attend'));
});

test('Replay detects fictitious seats, refunds, new lessons and duplicate attendees after the institution closes',()=>{
 const s=village(),h=[];
 const {fact}=take(s,h,'a','prepare');
 take(s,h,'b','attend');
 s.culturalHomelands[key].seats.ford.role='lost-seat';
 move(s,'b','isle');
 validatePractice(s,h);
 for(const edit of [
  (v,r)=>r[0].civic.places++,
  (v,r)=>r[0].elapsed--,
  (v,r)=>r[1].staminaDelta=0,
  (v,r)=>r[1].civic.actorId='a',
  (v,r)=>r.push(structuredClone(r[1])),
  v=>v.world.facts[fact].text+=' A hidden technique.',
  v=>v.homelandWorkshops.tables.ford[key].left++
 ]){
  const v=structuredClone(s),r=structuredClone(h);
  edit(v,r);
  assert.throws(()=>validatePractice(v,r),/invalid homeland workshop/);
 }
});

test('A seasonal circle must still be open when a maker, pupil or visiting presenter finishes',()=>{
 const s=village(),h=[],t=s.culturalHomelands[key];
 const entry=site=>({from:'old',tradition:{name:t.name,peoples:t.peoples,...t.seats[site]},until:day});
 s.culturalTerritories={seats:{ford:{[key]:entry('ford')},isle:{[key]:entry('isle')}}};
 delete t.seats.ford;delete t.seats.isle;
 function boundary(id,kind){
  const e=s.culturalTerritories.seats[s.actors[id].location][key],o=find(s,id,kind);
  e.until=s.time+o.seconds;
  assert.ok(!find(s,id,kind));
  e.until++;
  assert.ok(find(s,id,kind));
  e.until=day;
  return take(s,h,id,kind);
 }
 boundary('a','prepare');
 const x=boundary('b','attend');
 move(s,'b','isle');
 assert.equal(boundary('b','pass').fact,x.fact);
 s.time=day;
 assert.deepEqual(homelandPractice(s,'b').options,[]);
 validatePractice(s,h);
});

test('A later visiting circle cannot revive unused seats from an earlier season',()=>{
 const s=village(),h=[],t=s.culturalHomelands[key];
 const entry={from:'isle',tradition:{name:t.name,peoples:t.peoples,...t.seats.ford},until:1800};
 s.culturalTerritories={seats:{ford:{[key]:entry}}};
 delete t.seats.ford;
 take(s,h,'a','prepare');
 assert.equal(homelandPractice(s,'b').tables[0].until,1800);
 s.time=3600;
 entry.until=day;
 assert.ok(!find(s,'b','attend'));
 assert.ok(find(s,'b'));
 validatePractice(s,h);
});
