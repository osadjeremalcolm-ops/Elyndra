import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryHuman} from './living-actor.mjs';
import {currentFixture,worldView,validate,decodeCurrent,resolveCurrent as resolve} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {turnBrief} from './turn-brief.mjs';
const at='yard',subject='red-paw',source='fact-report-ferryman';
const tale={id:'ferryman',location:at,source:'Sera of the First Ferry',witnesses:['a'],
 subject:{id:subject,name:'Red Paw',kind:'person'},text:'A beastkin broke the ice with his heel.',
 trail:{location:at,description:'Check the ice under the landing.',seconds:120,dc:1,cost:0,finding:'The cut in the ice is square.'}};
const other={id:'diver',location:at,source:'The diving bell log',subject,text:'The ice was sawn before he arrived.'};
function command(s,inputs){
 return {campaignId:s.campaignId,requestId:'resolve-'+s.revision,rulesVersion:s.rulesVersion,
  intent:'gm-register',expectedRevision:s.revision,inputs};
}
function commit(s,inputs){
 const q=command(s,inputs),{state:n,result:r}=resolve(s,q,'gm');
 assert.equal(r.status,'committed',r.detail);assert.equal(n.time,s.time);
 assert.equal(resolve(n,q,'gm').state,n);
 return n;
}
function reject(s,inputs){
 const raw=JSON.stringify(s),r=resolve(s,command(s,inputs),'gm');
 assert.equal(r.result.status,'rejected');assert.equal(r.state,s);assert.ok(raw===JSON.stringify(s));
}
function place(){
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mara');
 return commit(s,{entities:{yard:{kind:'village',name:'Ferry End',summary:'A bridge of ice.',links:[]},
  bank:{kind:'forest',name:'Hazel Bank',summary:'A rival ferry.',links:[]}},
  facts:{'fact-place':{kind:'fact',text:'The village lives from ice cutting.',entityId:at,discovery:'narrative'}}});
}
const read=(s,x)=>gmContext(s,'gm','a',{worldbuilding:x}).worldbuilding;
const known=s=>worldView(s,'player','a').facts.map(f=>f.id);
test('a rumour reaches its listener, not every actor. Looking into a clue still takes a real action',()=>{
 const s=place(),before=JSON.stringify(s);
 assert.equal(resolve(s,command(s,{report:tale}),'player').result.reason,'unauthorized');
 reject(s,{report:{...tale,location:'bank'}});
 const n=commit(s,{report:tale});assert.ok(JSON.stringify(s)===before);
 assert.deepEqual(known(n),[source]);assert.equal(n.world.facts[source].kind,'rumour');
 assert.equal(n.targets['trace-ferryman'].progress,0);
 reject(n,{report:{...tale,id:'copy'}});
 const p=commit(n,{report:other});
 assert.deepEqual(known(p),[source]);
 assert.throws(()=>gmContext(p,'player','a',{worldbuilding:{}}),/unauthorized/);
 assert.throws(()=>read(p,{location:'missing'}));
 const brief=read(p,{subject});
 assert.equal(brief.subjects[0].actorId,undefined);
 assert.equal(brief.subjects[0].sources.length,3);
 assert.deepEqual(brief.subjects[0].sources.filter(x=>x.known).map(x=>x.fact),[source]);
 assert.ok(turnBrief(p,'a',{topics:['Red Paw']}).privateGM.connections.subjects.some(x=>x.id===subject));
 const investigate={campaignId:p.campaignId,rulesVersion:p.rulesVersion,actorId:'a',requestId:'cut',
  expectedRevision:p.revision,intent:'attempt',targetId:'trace-ferryman'};
 const {state:q,result:r}=resolve(p,investigate,'player');
 assert.equal(r.status,'committed',r.reason);assert.equal(q.time,p.time+120);
 assert.deepEqual(known(q),[source,'fact-trace-ferryman']);assert.equal(resolve(q,investigate,'player').state,q);
 const d={subject,account:'The two ferrymen invented the hero to sell crossings.',dismissed:true,sources:[source,'fact-report-diver']};
 reject(q,{developSubject:{...d,sources:['fact-place']}});
 const end=commit(q,{developSubject:d});assert.ok(read(end,{subject}).subjects[0].dismissed);
 assert.deepEqual(known(end),known(q));reject(end,{developSubject:d});
});
test('private development can register a new institution and real kin without creating a forced relationship',()=>{
 const s=commit(place(),{report:tale});
 const createClan={id:'reed',name:'Reed clan',seat:at,history:'After the river froze the Reed line won the right to cut at night.',
  anchors:['bank'],chief:{id:'tash',gender:'woman',age:67,race:'beastfolk',name:'Tash Reed',story:'Tash commands the night cutters.'}};
 const character={id:'orin',name:'Orin Reed',age:32,location:at,parents:['tash'],context:['fact-place'],
  relationships:{tash:{respect:60}},story:'Orin works the saw when his mother takes the night shift.'};
 const d={subject,createClan,character,account:'The ferryman saw Orin, but the ice was already cut.',sources:[source]};
 reject(s,{developSubject:{...d,character:{...character,context:[source]}}});
 assert.ok(!s.families?.reed&&!s.actors.tash);
 const after=commit(s,{developSubject:d}),n=decodeCurrent(JSON.stringify(after),s.campaignId);
 assert.equal(n.organisations.reed.members.tash.role,'chief');assert.equal(n.organisations.reed.members.orin.role,'member');
 assert.deepEqual(n.kinship.orin.parents,['tash']);assert.deepEqual(n.kinship.orin.houses,['reed']);
 assert.equal(n.actors.orin.agency.relationships.tash.respect,60);assert.deepEqual(n.actors.orin.agency.consents,[]);
 assert.ok(!n.actors.orin.knowledge.includes(source));assert.deepEqual(known(n),[source]);
 const plan=read(n,{subject});
 assert.equal(plan.subjects[0].actorId,'orin');assert.equal(plan.lives[0].actorId,'orin');
 assert.equal(plan.lives[0].offices[0].role,'member');assert.ok(n.targets['greet-orin']);
 assert.equal(n.actors.orin.living.race,'beastfolk');reject(n,{developSubject:d});
 const p=commit(n,{report:{...other,subject:{id:'sawyer',name:'The Sawyer',kind:'person'}}});
 const r=commit(p,{developSubject:{subject:'sawyer',sources:['fact-report-diver'],actorId:'orin',account:'Same saw marks and seal.'}});
 assert.deepEqual(r.actors,n.actors);assert.equal(read(r,{subject:'sawyer'}).subjects[0].actorId,'orin');
 assert.deepEqual(known(r),known(n));validate(r);
});
test('the name of a beast uses an actual herd slot and an independent spirit needs no pact',()=>{
 let s=commit(place(),{entities:{
  sky:{kind:'realm',name:'Sky',summary:'Two suns',links:[]},isle:{kind:'world',name:'Isle',summary:'In orbit',links:[]},
  west:{kind:'region',name:'West',summary:'Western bank',links:[]},doe:{kind:'species',name:'Red doe',summary:'A small deer',links:[]}},
  facts:Object.fromEntries(['sky','isle','west','doe'].map(k=>['fact-'+k,{entityId:k,kind:'fact',text:'Western survey of '+k,discovery:'narrative'}])),
  worldScopes:{sky:{kind:'realm',fact:'fact-sky',resistance:2},isle:{kind:'world',fact:'fact-isle',parent:'sky',resistance:2},
   west:{kind:'region',fact:'fact-west',parent:'isle',resistance:2,locations:['yard','bank']}},
  wildSpecies:{doe:{family:'beast',fact:'fact-doe'}},biospheres:{west:{capacity:4,populations:{doe:1}}}});
 const beast={species:'doe',anatomy:['head','legs','torso'],attribute:18,hp:68,mana:60};
 for(const [id,name,kind] of [['spear','Spear','beast'],['dart','Dart','beast'],['old-wind','Old Wind','spirit']]){
  s=commit(s,{report:{...other,id,subject:{id,name,kind},text:'Spotted at the crossing.'}});
  const d={subject:id,sources:['fact-report-'+id],account:'Verified in the west survey.',
   creature:{name,id:'visitor-'+id,age:7,story:'A frequent visitor to the crossing.',location:'bank',context:['fact-west'],
    ...(kind==='beast'?{beast}:{spirit:{nature:'wind',axis:1}})}};
  if(id==='dart'){reject(s,{developSubject:d});continue;}
  s=commit(s,{developSubject:d});
 }
 assert.equal(s.biospheres.west.populations.doe,1);
 assert.equal(s.actors['visitor-spear'].wildlife.region,'west');
 assert.equal(s.spirits['visitor-old-wind'].nature,'wind');
 assert.equal(s.actors['visitor-old-wind'].living.origin,'spirit');
 assert.deepEqual(known(s),[]);assert.ok(!s.covenantPacts?.['visitor-old-wind']);validate(s);
});
test('a GM can find a willing teller and their actual request route in the private brief',()=>{
 const s=commit(place(),{characters:{location:at,context:['fact-place'],
  members:[{id:'sera',name:'Sera',race:'human',age:45,story:'Sera owns the ferry.'}]}});
 const n=commit(s,{report:{...tale,witnesses:['sera'],tellers:['sera']}});
 const story=turnBrief(n,'a',{worldbuilding:{subject}}).privateGM.worldbuilding;
 const rumour=story.subjects[0].sources.find(f=>f.fact===source);
 assert.deepEqual(rumour.tellers,['sera']);assert.equal(rumour.known,false);
 assert.equal(n.targets[rumour.routes[0].targetId].social.npc,'sera');
 assert.equal(n.targets[rumour.routes[0].targetId].social.topic,source);
 assert.deepEqual(known(n),[]);assert.ok(!s.actors.sera.knowledge.includes(source));
});

test('the ordinary GM brief delegates open fiction even without a matched subject',()=>{
 const s=place(),before=JSON.stringify(s);
 const brief=turnBrief(s,'a',{exchange:'I fold my shadow into the shape of a kite.'});
 const full=gmContext(s,'gm','a',{play:{}});
 const guidance=brief.privateGM.judgement;
 assert.match(guidance,/invent/i);
 assert.match(guidance,/rumour/i);
 assert.match(guidance,/once/);
 assert.ok(full.gmGuide.includes(guidance));
 assert.ok(!JSON.stringify(brief.grounding).includes(guidance));
 assert.ok(!JSON.stringify(worldView(s,'player','a')).includes(guidance));
 assert.equal(JSON.stringify(s),before);
});

test('an invented event can change in the telling without replacing the version a traveller heard',()=>{
 const name='frost-vigil',key='fact-vigil-';
 let s=commit(place(),{entities:{[name]:{kind:'observance',name:'The Vigil',summary:'A local custom.',
  links:[{kind:'entity',id:at}]}},facts:{[key+0]:{kind:'rumour',entityId:name,discovery:'narrative',
   text:'The ferryman says the glass bells have fallen silent.'}}});
 const q={...command(s,{actorId:'a',facts:[key+0]}),intent:'gm-reveal'};
 const heard=resolve(s,q,'gm');assert.equal(heard.result.status,'committed');s=heard.state;
 for(const [i,text] of ['The boatmen blame the frost.','The singers blame the tide.',
  'The baker says the bell rope snapped.','The priest claims the bells went upriver.',
  'The joiner found the missing wooden tongues in a basket.'].entries())
  s=commit(s,{facts:{[key+(i+1)]:{kind:i===4?'fact':'rumour',entityId:name,discovery:'narrative',text}}});
 const saved=JSON.stringify(s),n=decodeCurrent(saved,s.campaignId);
 const topic=read(n,{subject:name}).anchors[0];
 assert.equal(topic.facts[0].fact,key+5);
 assert.equal(topic.facts[0].known,false);
 assert.equal(topic.facts.find(f=>f.fact===key+0)?.known,true);
 assert.equal(topic.facts.length,4);
 assert.equal(read(n,{query:'glass bells'}).anchors.find(a=>a.id===name)?.facts.find(f=>f.fact===key+0)?.kind,'rumour');
 assert.deepEqual(known(n),[key+0]);assert.equal(known(n).length,1);
 assert.equal(n.time,s.time);assert.equal(JSON.stringify(n),saved);
});
