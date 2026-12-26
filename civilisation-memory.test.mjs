import test from 'node:test';
import assert from 'node:assert/strict';
import {settlementMemory,settleMemory,validateMemory} from './civilisation-memory.mjs';

const chronicle='fact-era-history-hills',legend=chronicle+'-tradition',charter='fact-three-fires';
const entity=(kind,name,link)=>({name,kind,links:link?[{kind:'entity',id:link}]:[]});
const fact=(entityId,text,kind='fact')=>({entityId,kind,discovery:'narrative',text,revision:1});
function district(){
 const actor=(location)=>({location,living:{origin:'mortal',health:{hp:100,stamina:20,injuries:[]}},knowledge:[]});
 const s={time:100,revision:3,actors:{a:actor('ward'),b:actor('ford'),c:actor('ward')},
  world:{entities:{ward:entity('city','Windholm Ward'),ford:entity('village','Stoneridge Crossing'),
   border:entity('wilderness','Borderland'),country:entity('kingdom','Lineage Confederacy'),hills:entity('region','Windholm Country'),
   'era-history-hills':entity('archive','Country Annals','hills'),house:entity('house','Stillwater')},
   facts:{[chronicle]:fact('era-history-hills','The opening year is 316.'),
    [legend]:fact('era-history-hills','Accounts differ about events preceding the recorded foundation.','belief'),
    [charter]:fact('country','A pact between former rivals.'),'fact-house':fact('house','A sealed history.'),
    'fact-personal-history':fact('ward','A private account.'),
    'fact-false-history':{...fact('ward','A hard-won discovery.'),discovery:'resolved'},
    'fact-secret-history':{...fact('house','A method.'),method:{}}}},
  worldScopes:{hills:{kind:'region',locations:['ward','ford','border'],parent:'world'},world:{kind:'world'}},
  targets:{notice:{location:'ward',context:{publicNotice:true,requiresKnowledge:[],cost:0,uses:1,seconds:60,successFacts:[charter]}},
   secret:{secret:true,location:'ward',context:{publicNotice:true,uses:1,successFacts:['fact-house']}}}};
 return {s,events:[]};
}
const find=(s,id,kind,key)=>settlementMemory(s,id).options.find(o=>o.kind===kind&&o.subject===key);
function act({s,events},id,kind,key){
 const o=find(s,id,kind,key);
 assert.ok(o,kind+' '+key);
 const a=s.actors[id],h=a.living.health,revision=++s.revision;
 const targetId='memory-'+revision;
 s.targets[targetId]={location:a.location};
 s.time+=o.seconds;
 if(o.stamina)h.stamina-=o.stamina;
 const civic={actorId:id,targetId,kind,subject:key,at:s.time,...settleMemory(s,{...o,actorId:id,targetId})};
 events.push({revision,civic,elapsed:o.seconds,success:true,roll:null,staminaDelta:-o.stamina,manaDelta:0,discovery:{learned:civic.learned}});
 validateMemory(s,events);
 return civic;
}
test('A dated opening and its older oral tradition are separate sources even in the same village',()=>{
 const d=district(),{s}=d,before=structuredClone(s);
 assert.equal(find(s,'a','memory-tradition',legend),undefined);
 assert.deepEqual(s,before);
 const first=act(d,'a','memory-study',chronicle);
 assert.equal(first.type,'opening');
 assert.equal(s.actors.a.living.health.stamina,19);
 assert.equal(s.time,280);
 assert.ok(!find(s,'a','memory-study',chronicle));
 const second=act(d,'a','memory-tradition',legend);
 assert.equal(second.type,'tradition');
 assert.equal(s.world.facts[legend].kind,'belief');
 assert.deepEqual(s.actors.a.knowledge,[chronicle,legend]);
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.ok(!find(s,'b','memory-tradition',legend));
 assert.deepEqual(s.world,before.world);
});
test('A traveller carries a consulted account. A public copy requires a new reader and cannot satisfy the original charter',()=>{
 const d=district(),{s,events}=d;
 s.actors.a.knowledge.push(charter);
 s.actors.a.location='ford';
 assert.ok(!find(s,'a','memory-deposit',charter));
 s.actors.a.location='ward';
 assert.deepEqual(act(d,'a','memory-study',charter).learned,[]);
 assert.ok(!find(s,'a','memory-deposit',charter));
 s.actors.a.location='ford';
 const {copy}=act(d,'a','memory-deposit',charter);
 assert.equal(s.world.facts[copy].entityId,'ford');
 assert.match(s.world.facts[copy].text,/Windholm Ward/);
 assert.ok(!find(s,'a','memory-deposit',charter));
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.ok(!find(s,'c','memory-consult',copy));
 assert.deepEqual(act(d,'b','memory-consult',copy).learned,[copy]);
 assert.deepEqual(s.actors.b.knowledge,[copy]);
 assert.ok(!find(s,'b','memory-consult',copy));
 s.actors.b.location='ward';
 assert.ok(!find(s,'b','memory-deposit',charter));
 assert.ok(find(s,'b','memory-study',charter));
 const bad=structuredClone(s);bad.world.facts[copy].text='A certain victory.';
 assert.throws(()=>validateMemory(bad,events));
 const forged=structuredClone(events);forged[1].civic.origin='ford';
 assert.throws(()=>validateMemory(s,forged));
 const underpaid=structuredClone(events);underpaid[2].elapsed=0;
 assert.throws(()=>validateMemory(s,underpaid));
});
test('Conflicting successor histories and disputed traditions can coexist without founding a state',()=>{
 const d=district(),{s}=d;
 const predecessor='fact-era-transition-bridge',local=predecessor+'-hill',other=predecessor+'-ford';
 s.world.entities['era-transition-bridge']=entity('archive','The earlier union','country');
 Object.assign(s.world.facts,{[predecessor]:fact('era-transition-bridge','The union dissolved.'),
  [local]:fact('country','The regent withdrew.'),[other]:fact('country','The council expelled the regent.')});
 s.targets.notice.context.successFacts=[predecessor,local];
 s.targets.fordNotice={location:'ford',context:{publicNotice:true,uses:1,successFacts:[predecessor,other]}};
 assert.equal(act(d,'a','memory-study',local).type,'predecessor');
 act(d,'a','memory-study',predecessor);
 act(d,'a','memory-study',chronicle);
 act(d,'a','memory-tradition',legend);
 s.world.entities.port=entity('town','Far Harbour');
 s.actors.a.location='ford';
 assert.ok(!find(s,'a','memory-deposit',predecessor));
 const story=act(d,'a','memory-deposit',local).copy;
 act(d,'b','memory-study',other);act(d,'b','memory-consult',story);
 assert.deepEqual(s.actors.b.knowledge,[other,story]);
 s.actors.a.location='port';
 const dispute=act(d,'a','memory-deposit',legend).copy;
 assert.equal(s.world.facts[dispute].kind,'belief');
 assert.equal(s.politicalGeography,undefined);
});
test('No search by keyword can expose secrets, methods, resolved discoveries, personal notes or sealed passages',()=>{
 const d=district(),{s}=d;
 s.targets.notice.context.successFacts.push('fact-secret-history','fact-false-history');
 s.world.entities.house.links.push({kind:'entity',id:'ward'});
 assert.deepEqual(settlementMemory(s,'a').options.map(o=>o.subject),[charter,chronicle]);
 s.actors.a.location='border';
 assert.deepEqual(settlementMemory(s,'a').options,[]);
 s.actors.a.location='ward';
 s.actors.a.possession={offer:'held'};
 assert.deepEqual(settlementMemory(s,'a').options,[]);
 delete s.actors.a.possession;
 s.actors.a.living.health.stamina=0;
 assert.deepEqual(settlementMemory(s,'a').options,[]);
 delete s.actors.a.living.health.stamina;
 assert.equal(find(s,'a','memory-study',charter).stamina,0);
 act(d,'a','memory-study',charter);
 assert.equal(Object.hasOwn(s.actors.a.living.health,'stamina'),false);
});
test('An older court and a settlement beyond a rift draw on the opening chronicle of their own connected world',()=>{
 const {s}=district(),entities=s.world.entities;
 entities.capital=entity('city','Highmere','valedorn');
 entities.valedorn=entity('kingdom','Valedorn');
 entities.wild=entity('region','Willowfen','valedorn');
 s.worldScopes.wild={kind:'region',parent:'world',locations:['highlands']};
 entities.haven=entity('city','Glassreach Haven');
 s.worldScopes.basin={kind:'region',parent:'glassreach',locations:['haven']};
 s.worldScopes.glassreach={kind:'world'};
 for(const id of ['world','glassreach']){
  const archive='era-history-'+id;
  entities[archive]=entity('archive',id+' records',id);
  s.world.facts['fact-'+archive]=fact(archive,'Opening records of '+id);
 }
 s.actors.a.location='capital';s.actors.b.location='haven';
 assert.deepEqual(settlementMemory(s,'a').options.map(o=>o.subject),['fact-era-history-world']);
 assert.deepEqual(settlementMemory(s,'b').options.map(o=>o.subject),['fact-era-history-glassreach']);
 s.actors.a.location='ward';
 assert.deepEqual(settlementMemory(s,'a').options.map(o=>o.subject),[charter,chronicle,'fact-era-history-world']);
});
test('No automatic literacy for a feral animal. A speaking creature may consult a public record at the same cost',()=>{
 const d=district(),{s}=d;
 const a=s.actors.a;
 a.wildlife={species:'crane'};a.living.origin='wildlife';
 assert.deepEqual(settlementMemory(s,'a').options,[]);
 s.beastAscents={a:{band:1}};
 assert.equal(find(s,'a','memory-study',chronicle).seconds,find(s,'c','memory-study',chronicle).seconds);
 act(d,'a','memory-study',chronicle);
 assert.deepEqual(a.knowledge,[chronicle]);
 assert.deepEqual(s.actors.c.knowledge,[]);
});
