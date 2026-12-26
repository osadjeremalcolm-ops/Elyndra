import test from 'node:test';
import assert from 'node:assert/strict';
import {warHistory,warMemory,settleWarMemory,validateWarMemory} from './historical-wars.mjs';
import {knownTraces,registerLegacyRecords,legacyReading,settleLegacy,validateLegacy} from './legacy-records.mjs';
import {annalsChoices,politicalSignal} from './political-annals.mjs';
import {warWorld,war,warning,company} from './war-world.fixture.mjs';
import {perform,register,step} from './estate-charters.fixture.mjs';
import {civilisationContext} from './civilisation.mjs';
import {validate} from './engine.mjs';

const site='era-polity-capital',fires=['fact-windholm-three-fires','fact-era-polity-authority-lineage'];
const actor=()=>({location:site,living:{origin:'mortal',health:{hp:100,stamina:30,injuries:[]}},knowledge:[]});
const fact=(entityId,text,kind='fact')=>({entityId,kind,text,discovery:'narrative',revision:1});
const readings=keys=>Object.fromEntries(keys.map(k=>[k,{origin:site,type:'history',at:12,revision:2}]));
const context=(s,id,kind)=>warMemory(s,id).options.find(x=>x.kind==='remembrance-'+kind);
function ward(){
 const city={kind:'city',name:'Windholm Ward',links:[]};
 const s={time:30,revision:3,actors:{a:actor(),b:actor(),c:actor()},world:{entities:{[site]:city,
  ford:{...city,name:'Stoneridge Crossing'}},facts:{
   [fires[0]]:fact('era-polity','The hill feuds concerned roads and rights of instruction.'),
   [fires[1]]:fact('era-polity-authority','The house kept its mutual protection agreements.')}},
  civilMemory:{studies:{},copies:{}},targets:{},civilianSettlements:{ward:{location:site,displaced:4,deceased:2}}};
 for(const id of ['a','b']){
  s.actors[id].knowledge.push(...fires);
  s.civilMemory.studies[id]=readings(fires);
 }
 return {s,events:[]};
}
function act({s,events},actorId,verb){
 const o=context(s,actorId,verb),a=s.actors[actorId];
 assert.ok(o,verb);
 const revision=++s.revision,targetId='test-'+revision;
 s.time+=o.seconds;
 s.targets[targetId]={location:a.location};
 if(o.stamina)a.living.health.stamina-=o.stamina;
 const civic={actorId,targetId,kind:o.kind,subject:o.subject,at:s.time,...settleWarMemory(s,{...o,actorId,targetId})};
 events.push({revision,civic,elapsed:o.seconds,staminaDelta:-o.stamina,discovery:{learned:civic.learned}});
 validateWarMemory(s,events);
 return civic.subject;
}
test('Three Fires needs two personal studies and separate decisions. A hearer remembers the public account alone',()=>{
 const d=ward(),{s,events}=d;
 assert.equal(warHistory(s).earlier[0].id,'windholm-three-fires');
 delete s.civilMemory.studies.b[fires[1]];
 assert.deepEqual(warMemory(s,'b').options,[]);
 const k=act(d,'a','pair');
 assert.ok(!context(s,'a','second')&&!context(s,'b','second'));
 assert.equal(s.world.facts[k],undefined);
 s.civilMemory.studies.b=readings(fires);
 act(d,'b','second');
 assert.equal(s.world.facts[k].kind,'fact');
 assert.match(s.world.facts[k].text,/4 displaced, 2 deceased.*does not give a cause/);
 assert.ok(!s.actors.a.knowledge.includes(k));
 assert.deepEqual(s.actors.c.knowledge,[]);
 s.civilianSettlements.ward.displaced=0;
 s.actors.c.location='ford';
 assert.ok(!context(s,'c','hear'));
 s.actors.c.location=site;
 delete s.actors.c.living.health.stamina;
 act(d,'c','hear');
 assert.deepEqual(s.actors.c.knowledge,[k]);
 assert.equal(warMemory(s,'c').readings[0].fact,k);
 assert.deepEqual(knownTraces(s,'c').map(t=>[t.fact,t.kind]),[[k,'war']]);
 assert.ok(!context(s,'c','hear'));
 assert.equal(s.time,30+720+480+180);
 assert.equal(s.actors.b.living.health.stamina,28);
 const snapshot=JSON.parse(JSON.stringify(s));
 validateWarMemory(snapshot,events);
 for(const change of [
   t=>{t.warMemories.memorials[k].second='a'},t=>{t.world.facts[k].text+=' invented'},
   t=>{delete t.civilMemory.studies.b[fires[1]]},t=>{t.actors.c.knowledge=[]},
   t=>{t.warMemories.memorials[k].roll.deceased=100}]){
  const bad=structuredClone(s);change(bad);assert.throws(()=>validateWarMemory(bad,events));
 }
 const bad=structuredClone(events);bad[0].staminaDelta=0;assert.throws(()=>validateWarMemory(s,bad));
});
test('A proposal can be withdrawn or lapse. A changing civilian roll supplies no common observation',()=>{
 const d=ward(),{s}=d;
 act(d,'a','pair');assert.ok(!context(s,'b','withdraw'));
 act(d,'a','withdraw');assert.ok(!context(s,'b','second'));
 const k=act(d,'a','pair');
 s.time=s.warMemories.proposals[k].until-1;
 assert.ok(!context(s,'b','second'));
 s.time++;
 act(d,'b','pair');
 s.actors.a.possession={};
 assert.ok(!context(s,'a','second'));
 delete s.actors.a.possession;
 s.actors.a.living.health.stamina=0;
 assert.ok(!context(s,'a','second'));
 s.actors.a.living.health.stamina=10;
 s.civilianSettlements.ward.displaced++;
 act(d,'a','second');
 assert.doesNotMatch(s.world.facts[k].text,/deceased/);
});
test('A displaced household tradition and a fort record can coexist without becoming an agreed verdict',()=>{
 const d=ward(),{s,events}=d;
 registerLegacyRecords(s,{wars:{pass:{name:'The winter at the ford',period:'Before the thaw',
  sides:['first-empire','serpent-dynasty'],accounts:[
   {site,title:'Fort ledger',text:'The register dates the closing of the gate to frostfall.'},
   {site:'ford',title:'Refugee testimony',text:'Families driven from the ford remember an earlier closing.',belief:true}]}}});
 const keys=s.legacyRecords.wars.pass.accounts.map(x=>x.fact);
 function visit(actorId,place){
  const a=s.actors[actorId];a.location=place;
  const o=legacyReading(s,actorId).options.find(v=>v.kind==='legacy-account');
  const revision=++s.revision,targetId='test-'+revision;
  s.time+=o.seconds;
  s.targets[targetId]={location:place};
  a.living.health.stamina-=o.stamina;
  const civic={actorId,targetId,kind:o.kind,subject:o.subject,at:s.time,...settleLegacy(s,{...o,actorId,targetId})};
  events.push({revision,civic,elapsed:o.seconds,staminaDelta:-o.stamina,discovery:{learned:civic.learned}});
 }
 for(const id of ['a','b'])s.actors[id].knowledge=[];
 visit('a','ford');visit('a',site);
 const k=act(d,'a','pair');
 s.actors.b.knowledge.push(keys[1]);
 visit('b',site);
 assert.ok(!context(s,'b','second'));
 visit('b','ford');
 assert.ok(!context(s,'b','second'));
 s.actors.b.location=site;
 act(d,'b','second');act(d,'c','hear');
 assert.deepEqual(knownTraces(s,'c'),[]);
 validateLegacy(s,events);
 assert.equal(s.world.facts[k].kind,'belief');
 assert.match(s.world.facts[k].text,/frostfall.*Disputed account.*earlier/);
 assert.deepEqual(s.actors.c.knowledge,[k]);
});
test('A seeded reserve is preparation. Only a known and delivered declaration can accompany its public notice',()=>{
 const {s}=ward(),name='seeded-frontier-1-era-formation',key='fact-'+name,news='fact-annal-2-1';
 s.targets[name+'-notice']={location:site,context:{publicNotice:true,successFacts:[key]}};
 s.world.facts[key]=fact('north','The council assigned a reserve.');
 s.actors.a.knowledge=[key];
 s.militaryCampaigns={'era-frontier-conflict':{sides:['north','south'],name:'Dispute',status:'planned',revision:1}};
 assert.equal(warHistory(s).preparedness.length,1);
 assert.deepEqual(warHistory(s).campaigns,[]);
 assert.ok(!context(s,'a','pair'));
 s.militaryCampaigns['era-frontier-conflict'].status='active';
 s.world.facts[news]={...fact('ford','The council declared war.'),discovery:'resolved',revision:2};
 s.geopolitics={annals:{[news]:{kind:'war',revision:2,location:'ford',from:'north',to:'south',at:22,copies:{[site]:35}}}};
 s.actors.a.knowledge.push(news);
 assert.ok(!context(s,'a','pair'));
 s.time=35;
 assert.ok(context(s,'a','pair'));
 s.targets[name+'-notice'].secret=true;
 assert.ok(!context(s,'a','pair'));
 s.history={raid:{result:{status:'committed',success:false,revision:3,military:{kind:'battle',campaign:'era-frontier-conflict',
  civilian:{settlement:'ward',displaced:1}}}}};
 assert.deepEqual(warHistory(s).campaigns[0].displacements,[{revision:3,settlement:'ward',displaced:1}]);
});
const world=()=>register(warWorld(),{geopolitics:{version:1}});
test('An ultimatum is private. A real truce reaches the opposing capital by road. Remembrance grants no political leverage',()=>{
 const w=warning(company(world(),'b','town'));
 assert.equal(warHistory(w).claims[0].status,'warning');
 assert.equal(warHistory(w).campaigns.length,0);
 assert.deepEqual(warMemory(w,'a').options,[]);
 const first=perform(war(world()),'b',{kind:'draft-accord',other:'crown',term:'truce'}),mission=first.result.finance.mission;
 let s=first.state;
 s.time+=3600;s=perform(s,'b',{kind:'send-accord',mission,round:1}).state;
 s.time+=4800;s=perform(s,'c',{kind:'accept-accord',mission,round:1}).state;
 const book=warHistory(s),[row]=book.campaigns;
 assert.equal(row.status,'ended');
 assert.deepEqual(row.annals,book.annals.map(e=>e.fact));
 assert.equal(row.ceasefire.at,s.time);
 assert.equal(row.outcome,undefined);
 const early=structuredClone(s);
 early.actors.a.knowledge.push(...row.annals);
 assert.ok(!context(early,'a','pair'));
 s.time=book.annals[1].copies.yard;
 const read=id=>{for(const x of annalsChoices(s,id))s=perform(s,id,x).state};
 function civic(id,verb){
  const choice=civilisationContext(s,id).options.find(o=>o.kind==='remembrance-'+verb);
  assert.ok(choice,verb);
  const n=step(s,{actorId:id,targetId:choice.targetId,intent:'attempt'});
  assert.equal(n.result.roll,null);
  assert.equal(n.result.elapsed,choice.seconds);
  s=n.state;
  return choice.subject;
 }
 read('a');const k=civic('a','pair');
 assert.ok(!context(s,'b','second'));
 read('b');civic('b','second');civic('d','hear');
 assert.ok(s.actors.d.knowledge.includes(k)&&!s.actors.d.knowledge.some(v=>row.annals.includes(v)));
 assert.equal(politicalSignal(s,'d','house').score,0);
 assert.equal(annalsChoices(s,'d').length,2);
 assert.equal(warHistory(s).campaigns[0].status,'ended');
 validate(JSON.parse(JSON.stringify(s)));
});
