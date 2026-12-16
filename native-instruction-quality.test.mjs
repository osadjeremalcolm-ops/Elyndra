import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {prepareArcane,applyArcane,historicalArcane} from './arcane.mjs';
import {prepareRunic,applyRunic} from './runic.mjs';
import {prepareMartial} from './martial.mjs';
import {prepareSoul,applySoul} from './soul.mjs';
import {academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {resolve,validate} from './engine.mjs';
const make=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-quality-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function heritage(s,id,nativeLaw){
 const c=s.inheritanceCatalog[id],d=s.actors.a.living.development;
 assert.equal(c.nativeLaw,nativeLaw);
 d.ancestry.lineages.push(id);
 d.constitutions.push({id,nativeLaw,origin:'inherited',lineage:id,expression:'dormant'});
}
function actorFor(s,system,t){return Object.keys(s[system]).find(a=>s.actors[a].location===t.location&&s.organisations[t.affiliation.id].members[a]&&s.actors[a].knowledge.includes(s.organisations[t.affiliation.id].entryFact??'fact-'+t.affiliation.id));}
test('actual academy instruction improves paid Arcane and Runic preparation, not access or proof',()=>{
 const s=make('arcane'),t=s.targets['asteria-arcane-essence'],a=actorFor(s,'arcane',t);
 assert.ok(a);const q={actorId:a},ign=prepareArcane(s,q,s.targets['asteria-arcane-ignite']);assert.equal(ign.reason,undefined);applyArcane(s,q,ign,true);
 const plain=prepareArcane(s,q,{...t,affiliation:undefined}),taught=prepareArcane(s,q,t);
 assert.deepEqual(taught.trainingEnvironment,{kind:'academy-instruction',factor:2});
 assert.equal(taught.gain,Math.min(plain.sustainedRemaining,plain.gain*2));assert.ok(taught.gain>plain.gain);assert.equal(taught.action.cost,plain.action.cost);
 const before=s.arcane[a].study[t.arcane.subject]??0;s.actors[a].mana-=taught.action.cost;s.time+=taught.action.seconds;applyArcane(s,q,taught,true);
 assert.equal(s.arcane[a].study[t.arcane.subject]-before,taught.gain);assert.equal(s.arcane[a].circle,0);
 const r=s.targets['asteria-runic-study'],b=actorFor(s,'runic',r);assert.ok(b);
 const rp=prepareRunic(s,{actorId:b},{...r,affiliation:undefined}),rt=prepareRunic(s,{actorId:b},r);
 assert.equal(rt.gain,Math.min(rp.sustainedRemaining,rp.gain*2));assert.ok(rt.gain>=rp.gain);assert.equal(rt.action.cost,rp.action.cost);
 const order=s.runic[b].order;s.actors[b].mana-=rt.action.cost;s.time+=rt.action.seconds;applyRunic(s,{actorId:b},rt,true);assert.equal(s.runic[b].order,order);
 const honours=s.targets['asteria-honours-arcane'],l=s.arcaneLaws[t.arcane.law],member=s.organisations[t.affiliation.id].members[a];
 member.standing=4;assert.equal(academyCultivationEnvironment(s,a,honours,l,honours.arcane.seconds),null);
 member.standing=5;assert.deepEqual(academyCultivationEnvironment(s,a,honours,l,honours.arcane.seconds),{kind:'honours-instruction',factor:3});
 assert.equal(academyCultivationEnvironment(s,a,s.targets['asteria-patron-training'],l,300),null);
 const old={...l};delete old.groupedAptitude;assert.equal(academyCultivationEnvironment(s,a,t,old,300),null);
 validate(s);
});
test('canonical dormant Titan Body improves paid conditioning without earning proof',()=>{
 const s=make('martial','dravaryn'),t=s.targets['mc-condition-flesh'],q={actorId:'a'},ordinary=prepareMartial(s,q,t);
 const enhanced=structuredClone(s);heritage(enhanced,'world-bearing-titan-body','martial-v1');
 const p=prepareMartial(enhanced,q,t);assert.equal(p.gain,ordinary.gain*3);assert.deepEqual(p.action,ordinary.action);assert.deepEqual(enhanced.martial.a.proofs,[]);
 enhanced.actors.a.attribute=100;
 const result=resolve(enhanced,{requestId:'titan-conditioning',campaignId:enhanced.campaignId,expectedRevision:enhanced.revision,rulesVersion:enhanced.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId:'mc-condition-flesh'},'player');
 assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.equal(result.state.martial.a.training.flesh,p.gain);assert.deepEqual(result.state.martial.a.proofs,[]);validate(result.state);
});
test('Ten Thousand Minds enhances paid Soul comprehension without completing a transformation',()=>{
 const s=make('soul','elaris'),q={actorId:'a'},m=s.souls.a;
 const awaken=prepareSoul(s,q,s.targets['elaris-soul-awaken']);assert.equal(awaken.reason,undefined);applySoul(s,q,awaken,true);
 const meditate=prepareSoul(s,q,s.targets['elaris-soul-meditate']);assert.equal(meditate.reason,undefined);applySoul(s,q,meditate,true);
 const t=s.targets['elaris-soul-study-perception'],before=prepareSoul(s,q,t);
 const enhanced=structuredClone(s);heritage(enhanced,'ten-thousand-minds','soul-v1');
 const p=prepareSoul(enhanced,q,t);assert.equal(p.reason,undefined);assert.ok(p.gain>=3*before.gain);assert.equal(p.p.su,before.p.su);assert.deepEqual(p.action,before.action);
 const reserve=enhanced.souls.a.su;enhanced.time+=p.action.seconds;applySoul(enhanced,q,p,true);assert.equal(enhanced.souls.a.su,reserve-p.p.su);assert.equal(enhanced.souls.a.perception,p.gain);assert.equal(enhanced.souls.a.proofs.length,1);validate(enhanced);
});

import {ordinaryHuman} from './living-actor.mjs';
import {historicalSoul} from './soul.mjs';
import {historicalDimensional,prepareDimensional} from './dimensional.mjs';
import {historicalGenesis,prepareTransmutation} from './transmutation.mjs';
import {historicalCovenant,prepareCovenant} from './covenant.mjs';
import {historicalMysticism,prepareMysticism} from './mysticism.mjs';
import {nativeStudyEnvironment} from './academy-sponsorship.mjs';
test('all remaining personal paths can use actual local institutional curricula without free proof or resource',ctx=>{
 let base=make('arcane','elaris');
 const location='elaris-academy',org=base.organisations[location],fact=org.entryFact??'fact-'+location;
 const peer='root-echo',peerFact=base.spirits[peer].fact,site='academy-study-shrine',original=base.mysticismSites['sacred-site-hearth'];
 const shrineFact='fact-'+site;
 base.world.entities[site]={...structuredClone(base.world.entities['sacred-site-hearth']),name:'Academy study shrine'};
 base.world.facts[shrineFact]={...structuredClone(base.world.facts[original.fact]),entityId:site};
 base.actors[original.patron].knowledge.push(shrineFact);
 base.mysticismSites[site]={...original,location,fact:shrineFact};
 const fields=[
 ['martial','martial',prepareMartial,{kind:'condition',subject:'flesh',effort:12,cost:0,vitalCost:0},'gain','training','flesh'],
 ['soul','souls',prepareSoul,{kind:'study-perception',effort:4,su:1,cost:0},'gain',null,'perception'],
 ['dimensional','dimensional',prepareDimensional,{kind:'study',subject:'orientation',effort:4},'gain','study','orientation'],
 ['transmutation','transmutation',prepareTransmutation,{kind:'study',subject:'vital',effort:4},'studyGain','study','vital'],
 ['covenant','covenant',prepareCovenant,{kind:'study',subject:'communication',effort:4},'studyGain','study','communication'],
 ['mysticism','mysticism',prepareMysticism,{kind:'study-liturgy',site,amount:4},'gain','liturgy',1]
 ];
 const inputs={actors:{}};
 for(const [key] of fields){
  const id='tuition-'+key;
  inputs.actors[id]={controller:'world',location,mana:100,attribute:100,proficiency:0,knowledge:[fact,peerFact,shrineFact],living:ordinaryHuman(id),agency:{personality:{ambition:80,diligence:80,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  inputs[key+'Enroll']={[id]:{law:'foundation-'+key,talent:{group:key,disciplines:[key],profile:'B'}}};
 }
 const registered=resolve(base,{requestId:'register-horizontal-tuition',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));base=registered.state;
 const h=base.organisations[location];
 for(const [key,owner] of fields){
  const id='tuition-'+key,actor=base.actors[id];
  h.members[id]={role:h.entryRole,joinedAt:base.revision,standing:5};
  const m=base[owner][id];
  if(key==='soul')Object.assign(m,historicalSoul(base,id,{stage:1,su:2}));
  if(key==='dimensional')Object.assign(m,historicalDimensional(base,id,{attainment:1,sru:4}));
  if(key==='transmutation')Object.assign(m,historicalGenesis(base,id,{stage:1,gcu:4,metabolic:8}));
  if(key==='covenant')Object.assign(m,historicalCovenant(base,id,{grade:1,spirit:peer,cru:4,strain:0}));
  if(key==='mysticism')Object.assign(m,historicalMysticism(base,id,{consecration:1,site,charge:0}));
 }
 validate(base);
 const rows=[];
 for(const [key,owner,prepare,practice,gainField,container,subject] of fields){
  const s=structuredClone(base),id='tuition-'+key,m=s[owner][id],q={actorId:id};
  const plain={location,progress:0,[key]:{law:m.law,seconds:120,dc:1,...practice}};
  const taught={...plain,affiliation:{id:location,roles:[h.entryRole],minimumStanding:5,standing:1}};
  const targetId='test-tuition-'+key;s.targets[targetId]=taught;
  const ordinary=prepare(s,q,plain),lesson=prepare(s,q,taught);
  assert.equal(ordinary.reason,undefined,JSON.stringify({key,ordinary}));assert.equal(lesson.reason,undefined,JSON.stringify({key,lesson}));
  assert.deepEqual(lesson.trainingEnvironment,{kind:'honours-instruction',factor:3},key);
  assert.ok(lesson[gainField]>=ordinary[gainField]*2,key);assert.deepEqual(lesson.action,ordinary.action,key);
  const poor=structuredClone(s);poor.organisations[location].members[id].standing=4;
  assert.equal(prepare(poor,q,taught).trainingEnvironment,undefined,key);
  const read=x=>(container?x[container]?.[subject]:x[subject])??0,prior=read(m);
  const request={...q,requestId:targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'cultivate-'+key,targetId};
  validate(s);assert.equal(resolve(s,request,id).result.reason,'unauthorized',key);
  assert.equal(resolve(poor,request,'gm').result.reason,'unauthorized',key);
  const out=resolve(s,request,'gm');
  assert.equal(out.result.status,'committed',JSON.stringify({key,result:out.result}));assert.equal(out.result.success,true,key);
  assert.equal(out.state.time-s.time,lesson.action.seconds,key);
  assert.equal(read(out.state[owner][id])-prior,lesson[gainField],key);
  assert.deepEqual(out.state[owner][id].proofs,m.proofs,key);
  assert.equal(out.state.actors[id].mana,s.actors[id].mana-lesson.action.cost,key);
  assert.deepEqual(out.result.trainingEnvironment,lesson.trainingEnvironment,key);
  assert.deepEqual(resolve(out.state,request,'gm').result,out.result,key);
  assert.equal(out.result.npcAction?.targetId,targetId,key);assert.ok(out.state.actors[id].agency,key);
  validate(out.state);
  assert.equal(nativeStudyEnvironment(s,id,taught,s[key+'Laws'][m.law],120,{kind:'native',factor:4}).factor,4);
  assert.equal(nativeStudyEnvironment(s,id,taught,s[key+'Laws'][m.law],120,{kind:'silent',factor:0.25}).factor,0.25);
  rows.push({discipline:key,ordinary:ordinary[gainField],instruction:lesson[gainField],seconds:lesson.action.seconds});
 }
 ctx.diagnostic(JSON.stringify(rows));
});

// The fresh-world curriculum regression lives with the focused instruction tests.
test('fresh academy tuition performs full native study and gives actual instruction advantages without unpaid proof',ctx=>{
 const base=createStartingWorld({campaignId:'academy-effective-workload',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty:'high'});
 const academy='asteria-academy',results=[];
 for(const [key,ordinaryId,honoursId,actorId,prepare,effort,fundedId] of [
  ['arcane','asteria-arcane-essence','asteria-honours-arcane','asteria-student-3',prepareArcane,6,'asteria-patron-training'],
  ['runic','asteria-runic-study','asteria-honours-runic','asteria-student-4',prepareRunic,4,'asteria-patron-runic-training']
 ]){
  const s=structuredClone(base),actor=s.actors[actorId],m=s[key][actorId],ordinary=s.targets[ordinaryId],honours=s.targets[honoursId];
  assert.ok(m&&actor.location===academy&&s.organisations[academy].members[actorId]);
  if(key==='arcane')Object.assign(m,historicalArcane(s,actorId,{circle:0,learnedSpells:[],stability:s.arcaneLaws[m.law].stability}));
  else assert.equal(m.order,0);
  actor.attribute=100;actor.mana=50;
  // Preserve the student's independent agency and resolve the GM's actual choice.
  const fact=s.organisations[academy].entryFact??'fact-'+academy;
  if(!actor.knowledge.includes(fact))actor.knowledge.push(fact);
  s.organisations[academy].members[actorId].standing=5;
  const plain=structuredClone(ordinary);delete plain.affiliation;
  assert.equal(ordinary[key].effort,effort);assert.equal(ordinary[key].seconds,120);
  assert.equal(honours[key].effort,effort);assert.equal(honours[key].seconds,120);
  assert.equal(s.targets[fundedId][key].effort,2*effort);assert.equal(s.targets[fundedId][key].seconds,240);
  const q={actorId},a=prepare(s,q,plain),b=prepare(s,q,ordinary),c=prepare(s,q,honours);
  for(const p of [a,b,c])assert.equal(p.reason,undefined,JSON.stringify({key,p}));
  assert.equal(b.action.seconds,a.action.seconds);assert.equal(c.action.seconds,b.action.seconds);
  assert.equal(b.action.cost,a.action.cost);assert.equal(c.action.cost,b.action.cost);
  assert.equal(b.trainingEnvironment.factor,2);assert.equal(c.trainingEnvironment.factor,3);
  assert.ok(b.gain>a.gain);assert.ok(c.gain>=b.gain);
  const subject=ordinary[key].subject,prior=m.study[subject]??0;
  validate(s);
  const request={...q,requestId:'tuition-'+key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'cultivate-'+key,targetId:ordinaryId};
  const out=resolve(s,request,'gm');
  assert.equal(out.result.status,'committed',JSON.stringify({key,result:out.result}));assert.equal(out.result.success,true);
  assert.equal(out.state.time-s.time,120);assert.equal(actor.mana-out.state.actors[actorId].mana,b.action.cost);
  assert.equal(out.state[key][actorId].study[subject]-prior,b.gain);
  assert.equal(out.state[key][actorId][key==='arcane'?'circle':'order'],m[key==='arcane'?'circle':'order']);
  assert.deepEqual(resolve(out.state,request,'gm').result,out.result);
  results.push({discipline:key,subject,seconds:b.action.seconds,selfStudy:a.gain,ordinaryInstruction:b.gain,honoursInstruction:c.gain,mana:b.action.cost,required:s[key+'Laws'][m.law][key==='arcane'?'principles':'glyphs'][subject].study});
 }
 ctx.diagnostic(JSON.stringify({comparison:'Native academy preparation at equal paid effort',results}));
});
