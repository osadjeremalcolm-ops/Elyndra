import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,civilisationContext} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {knownTraces} from './legacy-records.mjs';

const capital='valedorn-capital',estate='aurevane-estate',empire='reed-empire',war='war-of-the-fords';
const records=()=>({
 legacies:{[empire]:{name:'The Reed Empire',period:'Before the banks divided',successors:['valedorn'],accounts:[
  {site:capital,title:'The western toll',text:'A toll board names the ferrymen who maintained the western landing.'},
  {site:estate,title:'The drowned crown',text:'A ferryman sings that the last empress sank her crown at the landing.',belief:true},
  {site:estate,title:'The eastern toll',text:'Three ferrymen on the eastern estate rolls also appear on the western toll board.'}
 ]}},
 wars:{[war]:{name:'The War of the Fords',period:'The last Reed winter',sides:[empire,'first-empire'],accounts:[
  {site:capital,title:'The grain boats',text:'The western quartermaster counted seven grain boats lost to ice.'},
  {site:estate,title:'The boatmen’s roll',text:'The estate paid only four families for boats lost in the ice.'}
 ]}}
});
let base,registered;
function start(){
 return structuredClone(base??=createStartingWorld({campaignId:'old-fords',playerName:'Kia',region:'valedorn'}));
}
const registration=legacyRecords=>({intent:'gm-register',inputs:{legacyRecords}});
const request=(s,x)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'ford-'+s.revision,...x});
function act(s,x,who='player'){
 const q=request(s,x),{state,result}=resolveCurrent(s,q,who);
 assert.equal(result.status,'committed',JSON.stringify([x,result.reason,result.detail]));
 validate(state);
 assert.deepEqual(resolveCurrent(state,q,who).result,result);
 return state;
}
const opened=()=>structuredClone(registered??=act(start(),registration(records()),'gm'));
const find=(s,kind,subject)=>civilisationContext(s,'a').options.find(o=>o.kind===kind&&(!subject||o.subject===subject));
function read(s,kind,subject){
 const o=find(s,kind,subject);
 assert.ok(o,kind+' '+subject);
 const {actorId,intent,targetId}=o,n=act(s,{actorId,intent,targetId}),r=n.history['ford-'+s.revision].result;
 assert.equal(n.time-s.time,o.seconds);
 assert.equal(r.staminaDelta,-o.stamina);
 assert.equal(r.roll,null);
 assert.deepEqual(r.discovery.learned,[o.subject]);
 return n;
}

test('GM registration preserves a fallen empire and an earlier war without creating new sovereigns or informing residents',()=>{
 const s=start(),n=opened(),selection={peoples:{legacies:true}};
 const survey=inspectGmContextState(n,'gm','a',selection).peoples.legacies;
 assert.throws(()=>inspectGmContextState(n,'player','a',selection));
 assert.deepEqual(survey.civilisations.find(x=>x.id===empire).sites,[capital,estate]);
 assert.deepEqual(survey.wars.earlier.find(x=>x.id===war).sides,[empire,'first-empire']);
 assert.equal(n.time,s.time);
 assert.deepEqual(n.organisations,s.organisations);
 assert.deepEqual(n.militaryCampaigns,s.militaryCampaigns);
 assert.deepEqual(n.world.entities,s.world.entities);
 assert.deepEqual(n.actors.a.knowledge,s.actors.a.knowledge);
 assert.deepEqual(knownTraces(n,'a'),[]);
 const [first,story]=n.legacyRecords.legacies[empire].accounts;
 assert.equal(n.world.facts[first.fact].entityId,capital);
 assert.equal(n.world.facts[story.fact].kind,'belief');
 assert.ok(!Object.values(n.actors).some(a=>a.knowledge.includes(first.fact)));
 const corrupt=structuredClone(n);
 corrupt.legacyRecords.legacies[empire].accounts[0].text='The ferry never existed.';
 assert.throws(()=>validate(corrupt),/legacy/);
});

test('Only the reader who visits both archives can compare the two attested toll accounts',()=>{
 let s=opened();
 const [west,rumour,east]=s.legacyRecords.legacies[empire].accounts,[loss]=s.legacyRecords.wars[war].accounts;
 assert.ok(!find(s,'legacy-account',east.fact));
 s=read(s,'legacy-account',west.fact);
 s=read(s,'legacy-account',loss.fact);
 assert.ok(!find(s,'legacy-compare'));
 s=act(s,{actorId:'a',intent:'move',targetId:'road-aurevane'});
 s=read(s,'legacy-account',rumour.fact);
 assert.ok(!find(s,'legacy-compare'));
 assert.ok(!knownTraces(s,'a').some(t=>t.fact===rumour.fact));
 s=read(s,'legacy-account',east.fact);
 const comparison=find(s,'legacy-compare');
 assert.deepEqual(comparison.ref,[east.fact,west.fact].sort());
 s=read(s,'legacy-compare');
 assert.ok(!find(s,'legacy-compare'));
 assert.ok(s.actors.a.knowledge.includes(comparison.subject));
 assert.ok(!s.actors['valedorn-ruler'].knowledge.includes(comparison.subject));
 assert.equal(s.world.facts[rumour.fact].kind,'belief');
 validate(JSON.parse(JSON.stringify(s)));
});

test('Registration is GM-only and rejects unknown sides, reserved names, forged sources and duplicate histories atomically',()=>{
 const s=start(),before=structuredClone(s);
 const reject=(state,payload,who='gm')=>{
  const x=resolveCurrent(state,request(state,registration(payload)),who);
  assert.equal(x.result.status,'rejected');
  assert.deepEqual(x.state.legacyRecords,state.legacyRecords);
 };
 reject(s,records(),'player');
 const invalid=records();
 invalid.wars[war].sides[1]='absent-house';
 reject(s,invalid);
 reject(s,{legacies:{'first-empire':records().legacies[empire]}});
 const forged=records();
 forged.legacies[empire].accounts[0].fact='fact-valedorn';
 reject(s,forged);
 assert.deepEqual(s,before);
 reject(opened(),records());
});
