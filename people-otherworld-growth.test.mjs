import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {otherworldArrival} from './otherworld-arrival.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {prepareEvolution} from './biological-evolution.mjs';

test('two Falling Bell pilgrims can earn different branches of one registered lineage',()=>{
 let s=createStartingWorld({campaignId:'bells',region:'elaris',playerName:'Reed'});
 const chime={name:'Hollow Bell',proofs:['hear-overtones'],hp:12,attack:2,minimumHp:40,cost:7,seconds:600,
  ability:{name:'Shattering Peal',damage:38,channel:'spiritual',cost:9,recovery:45}};
 const spire={...chime,name:'Singing Spire',parent:'chime',proofs:['carry-the-note'],hp:24,
  ability:{name:'High Chorus',damage:55,channel:'magical',cost:12,recovery:60,part:'throat'}};
 const wing={...chime,name:'Quiet Wing',proofs:['hold-a-rest'],resistance:20,
  ability:{name:'Still Air',damage:24,channel:'kinetic',cost:5,recovery:20,part:'pinions'}};
 const groups={bellward:['chime'],lookout:['wing']};
 const proposal={actorId:'a',id:'sim',name:'Sim',kind:'angel',aggressive:true,potential:'bellward',growth:{forms:{chime,spire,wing},groups}};
 const add=props=>otherworldArrival(s,{...proposal,...props});
 assert.throws(()=>add({potential:'unknown'}));
 assert.throws(()=>add({growth:{forms:{chime,spire,wing},groups:{bellward:['spire'],lookout:['wing']}}}));
 assert.throws(()=>add({growth:{forms:{chime:{...chime,parent:'spire'},spire,wing},groups}}));
 assert.throws(()=>add({growth:{forms:{chime,spire,wing:{...wing,proofs:chime.proofs}},groups}}));
 const first=add({}),species=first.species;
 const enter=({intent,inputs})=>act({intent,inputs},'gm');
 function act(prompt,principal){
  const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'chime-'+s.revision,expectedRevision:s.revision,...prompt};
  const {state,result}=resolveCurrent(s,q,principal);
  assert.equal(result.status,'committed',JSON.stringify(result).slice(0,240));
  s=state;
  assert.deepEqual(resolveCurrent(s,q,principal).result,result);
  return result;
 }
 function turn(id){
  const delay=s.actors[id].agency.routine.nextAt-s.time;
  if(delay>0)act({intent:'wait',actorId:'a',targetId:'wait-'+delay},'player');
  return act({intent:'npc-turn',actorId:id,targetId:id},'world');
 }
 enter(first);
 const other={actorId:'a',id:'linn',name:'Linn',species,potential:'lookout'};
 assert.throws(()=>otherworldArrival(s,{...other,growth:proposal.growth}));
 enter(otherworldArrival(s,other));
 const block=(id,tag,form)=>{
  const t=Object.values(s.targets).find(t=>t[tag]?.actor===id&&t[tag]?.form===species+'--'+form);
  const intent=tag==='biologicalTrial'?'demonstrate':'attempt';
  assert.equal(prepareEvolution(s,{actorId:id,intent},t)?.reason,'biological-capability');
 };
 block('sim','biologicalTrial','wing');
 block('linn','biologicalTrial','chime');
 block('sim','biologicalTrial','spire');
 block('sim','biologicalEvolution','chime');
 assert.equal(s.biologicalForms?.sim,undefined);
 assert.equal(s.actors.sim.wildlife.potential,species+'--bellward');
 assert.equal(turn('sim').manaDelta,-3);
 assert.equal(turn('sim').evolution.form,species+'--chime');
 assert.equal(otherworldOrigin(s,'sim').ability,'Shattering Peal');
 assert.equal(s.actors.sim.living.health.maxHp,122);
 assert.equal(turn('sim').manaDelta,-3);
 assert.equal(turn('sim').evolution.previousForm,species+'--chime');
 assert.equal(otherworldOrigin(s,'sim').ability,'High Chorus');
 assert.equal(s.actors.sim.living.health.maxHp,146);
 assert.equal(s.actors.sim.mana,80);
 assert.equal(turn('linn').manaDelta,-3);
 assert.equal(turn('linn').evolution.form,species+'--wing');
 assert.equal(otherworldOrigin(s,'linn').ability,'Still Air');
 assert.equal(s.actors.linn.mana,90);
 assert.equal(s.actors.linn.wildlife.species,s.actors.sim.wildlife.species);
 act(first.approach,'player');
 const contact=turn('sim');
 assert.equal(contact.evolvedAbility.name,'High Chorus');
 assert.equal(contact.manaDelta,-12);
 assert.equal(contact.evolvedAbility.readyAt,s.time+60);
 validate(JSON.parse(JSON.stringify(s)));
 const tampered=structuredClone(s);
 tampered.actors.sim.wildlife.potential=species+'--lookout';
 assert.throws(()=>validate(tampered));
});
