import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,validate,resolve,worldView} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {runGmBatch,reconcileGmBatch,focusTurn} from './gm-turn.mjs';
import {turnBrief} from './turn-brief.mjs';
import {familyNameIndex,familySurname} from './family-names.mjs';

function village(){
 const s=currentFixture('alpha');s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Mina');
 for(const id of ['yard','town'])s.world.entities[id]={kind:'settlement',name:id,summary:'Port',links:[],revision:0};
 return s;
}
const npc=(name,location='yard')=>({controller:'world',location,mana:100,attribute:18,proficiency:2,
 knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:50,
 compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
const entity=(id,name,summary)=>({kind:'person',name,summary,links:[{kind:'actor',id}]});
const fact=(entityId,text,names)=>({kind:'fact',discovery:'narrative',entityId,text,...(names?{names}:{})});
const req=(s,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'register-'+s.revision,intent:'gm-register',inputs});
const submit=(s,b)=>resolve(s,req(s,b),'gm');
function commit(s,b){
 const r=submit(s,b);
 assert.equal(r.result.status,'committed',r.result.detail);validate(r.state);return r.state;
}
function refused(s,b,message){
 const before=JSON.stringify(s),r=submit(s,b);
 assert.equal(r.result.status,'rejected');assert.match(r.result.detail,message);
 assert.equal(r.state,s);assert.equal(JSON.stringify(s),before);
}
function teacher(){
 return commit(village(),{actors:{t:npc('Ira'),c:npc('Mara')},entities:{
  teacher:entity('t','Ira','Ira Rill keeps the ferry charts.'),
  pupil:entity('c','Mara','Local pupil.')},
  facts:{'fact-charts':fact('teacher','Ira Rill inherited the charts from her aunt.')}});
}
test('the original failure is caught for raw actors, late introductions and new household members',()=>{
 const s=teacher();
 refused(s,{actors:{d:npc('  Mistress   IRA  rill ')}},/full name/);
 refused(s,{actors:{d:npc('Uma Rill')}},/surname/);
 refused(s,{facts:{'fact-new':fact('yard','Mara Rill and Mina Vale gave their names.')}},/surname/);
 refused(s,{facts:{'fact-new':fact('pupil','Mara Rill is a cartographer.')}},/surname/);
 refused(s,{characters:{location:'yard',context:['fact-charts'],members:[{id:'new',name:'Uma Rill',age:24,story:'A dock worker.'}]}},/surname/);
 refused(s,{actors:{d:npc('Uma Vale'),e:npc('Kay Vale')}},/surname/);
 const remote=commit(s,{actors:{d:npc('Uma Rill','town')}});
 assert.equal(remote.kinship,undefined);
 refused(remote,{actors:{e:npc('Uma Rill')}},/full name/);
});
test('private GM lookup shows local and distant evidence without disclosing it to a player',()=>{
 let s=teacher();
 s=commit(s,{actors:{d:npc('Fern Rill','town')}});
 const before=JSON.stringify(s),nameCheck={name:'Ira Rill'};
 const result=focusTurn(s,{actorId:'a',nameCheck}).nameCheck;
 assert.equal(result.available,false);
 assert.equal(result.matches[0].conflict,'full-name');
 assert.equal(result.matches[0].history[0].id,'fact-charts');
 assert.equal(result.matches.find(r=>r.actorId==='d').local,false);
 assert.deepEqual(turnBrief(s,'a',{nameCheck}).privateGM.nameCheck,result);
 assert.equal(focusTurn(s,{actorId:'a',nameCheck:{name:'Mara Thorne'}}).nameCheck.available,true);
 assert.throws(()=>focusTurn(s,{actorId:'c',nameCheck}));
 assert.ok(!JSON.stringify(worldView(s,'player','a')).includes('charts'));
 assert.equal(JSON.stringify(s),before);
});
test('late names travel with the actual account through saves, disclosure and replay',()=>{
 const s=teacher(),b={...req(s,{}),actorId:'a'};
 delete b.requestId;delete b.intent;delete b.inputs;
 b.account={requestId:'first',factId:'fact-introduction',entityId:'yard',text:'Our guide is Mara Vale.',
  names:{c:'Mara Vale'},witnesses:{a:'heard',c:'spoke'}};
 const {state:n,result}=runGmBatch(s,b);assert.equal(result.stop,'complete',JSON.stringify(result).slice(0,380));
 const loaded=JSON.parse(JSON.stringify(n));validate(loaded);
 assert.equal(n.time,s.time);assert.equal(n.rng,s.rng);
 assert.equal(n.actors.c.living.name,'Mara');
 assert.ok(!n.actors.t.knowledge.includes('fact-introduction'));
 assert.ok(n.actors.a.knowledge.includes('fact-introduction'));
 assert.equal(reconcileGmBatch(loaded,b,'gm').steps.length,3);
 assert.equal(familyNameIndex(loaded).hasSurname('vale','yard'),true);
 refused(loaded,{actors:{i:npc('Iris Vale')}},/surname/);
 refused(loaded,{facts:{'fact-lie':fact('pupil','Mara Hall.',{c:'Mara Hall'})}},/established/);
 const absent=fact('yard','Mara Grove.',{c:'Mara Glen'});
 refused(s,{facts:{'fact-bad':absent}},/invalid personal name/);
 assert.equal(submit(s,{facts:{'fact-missing':fact('yard','Mara Grove.',{z:'Mara Grove'})}}).result.status,'rejected');
 assert.equal(submit(s,{facts:{'fact-bad':fact('yard','Isa Grove.',{c:'Isa Grove'})}}).result.status,'rejected');
});
test('a second house with a similar label does not deny the recorded family its own surname',()=>{
 const family=name=>({kind:'family',name,summary:'Independent craft household.',links:[{kind:'entity',id:'yard'}]});
 const s=commit(village(),{entities:{house:family('Rill family'),other:family('Rill, East Bank family')},
  families:{house:{law:[]},other:{law:[]}},facts:{'fact-roots':fact('house','A line of boatwrights.')}});
 assert.equal(familySurname('House Rill'),'Rill');
 assert.equal(familySurname('Rill, East Bank family'),'Rill');
 assert.equal(familySurname('Clan of the Reed'),'the Reed');
 refused(s,{actors:{x:npc('Tess Rill')}},/surname/);
 const kin={houses:['house'],parents:[],birthOrder:1,legitimacy:'recognised',fact:'fact-roots'};
 const t=commit(s,{actors:{x:npc('Tess Rill')},kinship:{x:kin}});
 const u=commit(t,{actors:{y:npc('Fenn Rill')},kinship:{y:kin}});
 refused(u,{actors:{z:npc('Tess Rill')},kinship:{z:kin}},/full name/);
 assert.deepEqual(u.kinship.y.houses,['house']);
});
test('an independently documented namesake gains no blood relation or rights',()=>{
 const s=teacher(),inputs={actors:{y:npc('Lena Rill')},entities:{stranger:entity('y','Lena Rill','A distant settler.')},
  facts:{'fact-arrival':fact('stranger','Lena Rill is a newcomer from the southern Rills, unrelated to the ferryman.')},
  nameDistinctions:{y:'fact-arrival'}};
 refused(s,{...inputs,nameDistinctions:{y:'fact-charts'}},/biography/);
 const t=commit(s,inputs);
 assert.equal(t.kinship,undefined);
 assert.equal(t.actors.a.knowledge.includes('fact-arrival'),false);
 assert.equal(resolve(t,req(s,inputs),'gm').state,t);
});
test('non-persons, rumour and unrelated words do not become permanent surnames',()=>{
 const s=teacher();
 const n=commit(s,{entities:{book:{kind:'manual',name:'Mara Stone',summary:'A play.',links:[]}},
   facts:{'fact-story':{...fact('pupil','Mara Stone used a different surname.'),kind:'rumour'}}});
 assert.equal(familyNameIndex(n).hasSurname('Stone'),false);
 const next=commit(n,{facts:{'fact-multi':fact('pupil','Mara de la Vega came home.',{c:{name:'Mara de la Vega',surname:'de la Vega'}})}});
 assert.ok(familyNameIndex(next).hasSurname('de la Vega'));
});
