import test from 'node:test';
import assert from 'node:assert/strict';
import {territoryContext,settleTerritory,validateTerritories} from './homeland-territories.mjs';
import {homelandSites,homelandMap,registerHomelands} from './homeland-registry.mjs';

const entity=(name,kind='town')=>({name,kind,links:[]});
function town(){
 return {time:1,revision:1,targets:{},actors:{
  a:{location:'port',knowledge:[],living:{health:{hp:24,stamina:14}}}},
  world:{facts:{},entities:{port:entity('Windholm Ward','city'),inlet:entity('Inlet'),hall:entity('River Hall','guild')}},
  civilianSettlements:{store:{location:'inlet',founder:'hall',resident:4,displaced:0}},
  mortalSubtypes:{first:{race:'elf',settlements:{port:1}}}};
}
function choose(s,v){return territoryContext(s,'a').options.find(o=>o.kind==='homeland-'+v)}
function act(s,v){
 const o=choose(s,v);assert.ok(o,v);
 const targetId='visit-'+(++s.revision),actorId='a';
 s.targets[targetId]={location:s.actors.a.location};
 s.time+=o.seconds;
 const x=settleTerritory(s,{...o,actorId,targetId});
 const civic={actorId,targetId,kind:o.kind,subject:o.subject,at:s.time,...x};
 return {revision:s.revision,civic,elapsed:o.seconds,staminaDelta:-o.stamina,discovery:{learned:x.learned}};
}
test('A founder remains in the original account after the last household has gone',()=>{
 const s=town();s.actors.a.location='inlet';
 const visit=act(s,'visit');
 assert.match(visit.civic.account,/River Hall/);
 s.civilianSettlements.store.resident=0;
 assert.equal(homelandSites(s,'inlet')[0].institution,'River Hall');
 validateTerritories(s,[visit]);
 s.world.facts[visit.civic.learned[0]].text='Forged report';
 assert.throws(()=>validateTerritories(s,[visit]));
});
test('Adding a community later cannot rewrite a travelling proposal. Withdrawal removes it without founding a seat.',()=>{
 const s=town(),visit=act(s,'visit'),key=visit.civic.subject;
 const admission={revision:++s.revision,civic:{kind:'belong-accept',actorId:'a',subject:key,location:'port'}};
 s.homelandBelonging={members:{a:{[key]:{site:'port',revision:admission.revision,name:'Three Fires'}}},requests:{}};
 s.actors.a.location='inlet';
 const offer=act(s,'offer');
 s.mortalSubtypes.second={race:'human',settlements:{port:3}};
 assert.deepEqual(homelandSites(s,'port')[0].peoples,['elf','human']);
 validateTerritories(s,[visit,admission,offer]);
 assert.deepEqual(s.culturalTerritories.offers.a.tradition.peoples,['elf']);
 const cancel=act(s,'cancel');
 validateTerritories(s,[visit,admission,offer,cancel]);
 assert.ok(!homelandSites(s,'inlet').some(t=>t.id===key));
});
test('A remembered seat can be read without a resident. Closed lands cannot be used to host a circle.',()=>{
 const s=town(),t={name:'Water Readers',peoples:['builder'],seats:{inlet:{
  anchor:'inlet',role:'lost-seat',institution:'Old House',custom:'Dry the leaves before writing.',tension:'Who keeps the book?'}}};
 for(const id of ['three-fires','place-123456789012345678901234','seeded-frontier-2','constructor'])
  assert.throws(()=>registerHomelands(s,{[id]:t}));
 registerHomelands(s,{readers:t});s.actors.a.location='inlet';
 assert.ok(territoryContext(s,'a').options.some(o=>o.subject==='readers'));
 s.worldScopes={lake:{kind:'region',locations:['inlet'],terrainIntegrity:0}};
 assert.equal(territoryContext(s,'a').options.length,0);
 assert.ok(homelandMap(s).traditions.find(t=>t.id==='readers').seats[0].suspended);
});
