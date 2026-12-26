import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {personalPaths} from './people-origins.mjs';
import {otherworldOrigin,otherworldOrigins,validOtherworldProfile} from './otherworld-origins.mjs';
import {otherworldArrival} from './otherworld-arrival.mjs';
import {biologicalBeast,innateBeastAbility} from './biological-evolution.mjs';

test('distinct supernatural traditions cover eight disciplines without assigning a class or a loyalty',()=>{
 const paths=new Set(),powers=new Set();
 for(const [kind,profile] of Object.entries(otherworldOrigins)){
  assert.ok(validOtherworldProfile(profile),kind);
  assert.ok(profile.custom&&profile.society&&profile.need&&profile.anchor);
  assert.equal(profile.loyalty,undefined);
  profile.paths.forEach(p=>paths.add(p));powers.add(profile.ability);
 }
 assert.deepEqual(paths,new Set(personalPaths));
 assert.equal(powers.size,10);
 assert.equal(otherworldOrigins.angel.release,false);
 assert.equal(otherworldOrigins.ghost.release,true);
 assert.equal(otherworldOrigins.monster.restore,true);
});

test('legacy spirits keep a personal nature and an active supernatural morph changes the displayed power',()=>{
 const actor=species=>({living:{name:'Old guest'},wildlife:{species}});
 const s={actors:{flame:actor('species-cinderwake-elemental'),shade:actor('species-veilshade-spirit-beast'),
  guard:actor('species-oathgrave-revenant'),chest:actor('species-gilded-mimic'),pool:{living:{name:'Ripple'}}},
  spirits:{pool:{nature:'shallows',axis:2,fact:'fact-pool'}},world:{facts:{'fact-pool':{text:'Remembers the old ford.'}}}};
 assert.equal(otherworldOrigin(s,'guard').anchor,'oath-sigil');
 assert.equal(otherworldOrigin(s,'shade').voice,true);
 assert.equal(otherworldOrigin(s,'flame').voice,false);
 assert.equal(otherworldOrigin(s,'chest'),undefined);
 const p=otherworldOrigin(s,'pool');
 assert.equal(p.name,'Ripple');assert.equal(p.anchor,'shallows');assert.equal(p.axis,2);
 assert.equal(p.origin,'Remembers the old ford.');
 assert.notEqual(p.ability,otherworldOrigins.spirit.ability);
 s.biologicalForms={flame:{form:'bright'}};
 s.wildSpecies={'species-cinderwake-elemental':{evolutionForms:{bright:{species:'species-cinderwake-elemental',ability:{name:'Spark',channel:'magical'}}}}};
 assert.equal(otherworldOrigin(s,'flame').ability,'Spark');
});

test('a newly authored people can arrive, deploy a paid ability and share a custom without inheriting another member’s loyalty',()=>{
 let s=createStartingWorld({campaignId:'open-choir',playerName:'Reed',region:'elaris'});
 const visitor='a',home=s.actors[visitor].location;
 const prompt=(fields,principal='gm')=>{
  const q={campaignId:s.campaignId,requestId:'gate-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...fields};
  return {q,...resolveCurrent(s,q,principal)};
 };
 function act(fields,principal){
  const {q,state,result}=prompt(fields,principal);
  assert.equal(result.status,'committed',result.reason);s=state;
  assert.deepEqual(resolveCurrent(s,q,principal??'gm').result,result);
  return result;
 }
 const arrival={actorId:visitor,id:'sirrel',name:'Sirrel',kind:'angel',aggressive:true,
  loyalty:'The ferry captains of Highmere.',ally:'root-echo',power:{damage:36,cost:10,recovery:50},
  profile:{name:'Pilots of Dusk',ability:'Silent Knell',channel:'magical',paths:['dimensional','mysticism']}};
 const old=structuredClone(s),m=otherworldArrival(s,arrival),{intent,inputs}=m;
 assert.deepEqual(s,old);
 assert.equal(prompt({intent,inputs},'player').result.status,'rejected');
 const corrupt=structuredClone(inputs);corrupt.wildSpecies[m.species].otherworld.channel='kinetic';
 assert.equal(prompt({intent,inputs:corrupt}).result.status,'rejected');
 for(const profile of [{anchor:''},{paths:['soul','soul']},{paths:['godhood']},{release:1},{voice:undefined},{freeRank:true}]){
  assert.throws(()=>otherworldArrival(s,{...arrival,profile}));
 }
 act({intent,inputs});
 const p=otherworldOrigin(s,m.actorId);
 assert.equal(p.name,'Pilots of Dusk');assert.equal(p.loyalty,arrival.loyalty);
 assert.equal(p.channel,'magical');assert.equal(biologicalBeast(s,m.actorId),false);
 assert.equal(s.actors[m.actorId].agency.relationships['root-echo'].loyalty,65);
 assert.equal(s.actors['root-echo'].agency.relationships[m.actorId],undefined);
 assert.ok(s.actors[m.actorId].agency.shareable.includes(m.custom));
 assert.ok(!s.actors[visitor].knowledge.includes(m.custom));
 assert.ok(!s.actors[m.actorId].agency.shareable.includes('fact-sirrel-loyalty'));
 assert.equal(innateBeastAbility(m.species,s).damage,36);
 assert.ok(!Object.values(inputs.targets).some(t=>t.goods?.carcass));
 const mana=s.actors[m.actorId].mana;
 act(m.approach,'player');
 assert.equal(s.actors[visitor].location,m.site);
 const hit=act({actorId:m.actorId,targetId:m.actorId,intent:'npc-turn'},'world');
 assert.equal(hit.evolvedAbility.form,m.species);
 assert.equal(hit.evolvedAbility.readyAt,s.time+50);
 assert.equal(s.actors[m.actorId].mana,mana-10);
 assert.equal(hit.evolvedAbility.name,'Silent Knell');
 act(m.departure,'player');
 assert.equal(s.actors[visitor].location,home);
 const second=otherworldArrival(s,{actorId:visitor,id:'renna',name:'Renna',species:m.species,loyalty:'The keeper of the east lamp.'});
 act({intent:second.intent,inputs:second.inputs});
 const newcomer=otherworldOrigin(s,second.actorId);
 assert.equal(newcomer.society,p.society);assert.equal(newcomer.custom,p.custom);
 assert.notEqual(newcomer.loyalty,p.loyalty);
 assert.deepEqual(s.actors[second.actorId].agency.relationships,{});
 assert.equal(s.biospheres[second.region].populations[m.species],1);
 assert.equal(s.biospheres[m.region].populations[m.species],1);
 validate(JSON.parse(JSON.stringify(s)));
});
