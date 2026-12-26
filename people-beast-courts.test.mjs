import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {courtOptions,courtView,courtNotice,settleCourt,validateCourts} from './beast-courts.mjs';
import {prepareCreatureTerritory} from './creature-territory.mjs';
import {wildlifeWitnesses,wildlifeDefenceOpponents} from './wildlife-instincts.mjs';
import {guardedSite} from './territorial-conditions.mjs';

// Isolate court consent and ecology at a populated border. Actual growth,
// priced actions and replay also run through the full sovereign journey.
function ridge(social='solitary'){
 const s=currentFixture('ridge');s.diplomacy={version:1};
 s.worldScopes={ridge:{kind:'region',locations:['trail','crest','port']},forest:{kind:'region',locations:['camp']}};
 s.world={entities:{trail:{kind:'wilderness'},crest:{kind:'wilderness'},port:{kind:'city'},camp:{kind:'wilderness'}}};
 s.wildSpecies={stag:{family:'deer',fieldProfile:{social}},wolf:{family:'wolf',fieldProfile:{social:'solitary'}}};
 s.biospheres={ridge:{capacity:20,habitatMaximum:24,populations:{stag:8,wolf:2}},forest:{capacity:6,populations:{wolf:3}}};
 s.beastAscents={doe:{band:3},equal:{band:3}};
 s.actors.a.location='trail';s.actors.a.living=ordinaryHuman('Traveller');
 for(const id of ['doe','red','white','equal']){
  const body=ordinaryHuman(id);
  body.origin='wildlife';Object.assign(body.health,{stamina:120,maxStamina:120});
  const species=id==='doe'?'stag':'wolf',region=id==='white'?'forest':'ridge';
  s.actors[id]={location:'trail',living:body,controller:'world',wildlife:{species,region,anatomy:['head','legs']},agency:{
   memory:[],relationships:{},personality:{ambition:55,diligence:80,caution:25,sociability:55,compassion:60}}};
 }
 Object.assign(s.actors.white.living,{race:'beastfolk',beastOrigin:'wolf'});
 const results=[];
 const option=(id,kind,subject)=>courtOptions(s,id).find(o=>o.kind==='court-'+kind&&(!subject||o.subject===subject));
 const act=(id,kind,subject)=>{
  const o=option(id,kind,subject);
  assert.ok(o,id+' '+kind);
  s.time+=o.seconds;s.revision++;s.actors[id].living.health.stamina-=o.stamina;
  const x={actorId:id,kind:o.kind,at:s.time,...settleCourt(s,id,o)};
  results.push({revision:s.revision,roll:null,success:true,elapsed:o.seconds,staminaDelta:-o.stamina,beastRise:x});
  validateCourts(s,results);
  return x;
 };
 const attack=(actorId,opponent='a')=>prepareCreatureTerritory(s,{actorId,targetId:'probe'},{location:s.actors[actorId].location,combat:{kind:'strike',opponent}})?.reason;
 return {s,results,option,act,attack};
}

test('weaker beasts can refuse, answer a rally or depart; an active watch can witness only local attacks',()=>{
 const {s,option,act,attack}=ridge();
 act('doe','claim');
 assert.ok(!option('equal','swear'));
 assert.ok(!option('equal','claim'));
 assert.ok(!option('red','watch'));
 s.actors.red.agency.relationships.doe={resentment:90};
 assert.ok(!option('red','swear'));
 delete s.actors.red.agency.relationships.doe;
 act('red','swear');
 assert.deepEqual(wildlifeWitnesses(s,'doe','a'),[]);
 assert.equal(act('doe','tend').restored,1);
 assert.equal(act('doe','rally').residents,0);
 s.actors.red.living.health.hp=1;
 assert.ok(!option('red','watch'));
 s.actors.red.living.health.hp=100;
 act('red','watch');
 assert.ok(!option('doe','crown'));
 act('white','swear');act('white','watch');
 assert.equal(act('doe','crown').confirmed,true);
 assert.equal(courtView(s,'red').kingdom,true);
 assert.equal(attack('doe','red'),'court-truce');
 assert.deepEqual(wildlifeWitnesses(s,'doe','a'),['red','white']);
 s.targets.probe={location:'trail',context:{actorId:'a'},combat:{kind:'strike',opponent:'doe'}};
 const m={time:s.time,revision:0,targetId:'probe',actorId:'a',outcome:'wildlife-witness-hit'};
 s.actors.red.agency.memory.push(m);
 assert.deepEqual(wildlifeDefenceOpponents(s,'red'),[]);
 m.revision=s.revision+1;
 assert.deepEqual(wildlifeDefenceOpponents(s,'red'),['a']);
 s.actors.white.location='camp';
 assert.equal(courtView(s,'doe').kingdom,false);
 act('white','leave');
 act('red','leave');
 assert.deepEqual(wildlifeDefenceOpponents(s,'red'),[]);
 assert.equal(courtView(s,'doe').watches,0);
 assert.equal(s.actors.white.wildlife.region,'forest');
});

test('an actual herd can sustain a wild kingdom, without adding actors or extending the border over a town',()=>{
 const {s,option,act,attack,results}=ridge('herd'),n=Object.keys(s.actors).length;
 act('doe','claim');
 assert.equal(attack('doe'),'creature-warning-period');
 assert.equal(courtNotice(s,'a').wildBorder.warningSeconds,300);
 assert.ok(guardedSite(s,'trail'));
 act('doe','tend');assert.ok(!option('doe','tend'));
 assert.equal(act('doe','rally').residents,7);
 assert.equal(act('doe','crown').confirmed,true);
 assert.equal(Object.keys(s.actors).length,n);
 assert.equal(s.biospheres.ridge.populations.stag,8);
 assert.equal(act('doe','grant','a').royal,true);
 assert.equal(attack('doe'),'creature-safe-conduct');
 assert.equal(courtNotice(s,'a').wildBorder.safeConduct,true);
 act('doe','revoke','a');
 assert.equal(attack('doe'),undefined);
 s.actors.a.location='crest';
 assert.equal(courtNotice(s,'a').wildBorder.kingdom,true);
 s.actors.a.location='port';
 assert.deepEqual(courtNotice(s,'a'),{});
 s.biospheres.ridge.populations.stag=2;
 assert.equal(courtView(s,'doe').kingdom,false);
 s.actors.a.location='trail';
 assert.equal(courtNotice(s,'a').wildBorder.kingdom,false);
 const bad=structuredClone(s);bad.beastCourts.ridge.until++;
 assert.throws(()=>validateCourts(bad,results),/invalid beast court/);
 s.time=s.beastCourts.ridge.until-4000;
 assert.equal(option('doe','tend').autonomous,true);
 s.time=s.beastCourts.ridge.until;
 assert.equal(courtView(s,'doe'),undefined);
 assert.equal(guardedSite(s,'trail'),false);
 act('equal','claim');act('equal','cede');
 assert.deepEqual(s.beastCourts,{});
});

test('a sanctuary keeps its own permission owner; assault, death and ruined land change effective control',()=>{
 const {s,option,act,attack}=ridge();
 s.creatureTerritories={doe:{location:'trail',peaceful:true}};
 act('doe','claim');
 assert.ok(!option('doe','grant'));
 assert.equal(attack('doe'),'creature-nonhostile');
 s.creaturePassages={doe:{a:{revision:s.revision,until:s.time+7200}}};
 assert.equal(attack('doe'),'creature-safe-conduct');
 act('red','swear');act('doe','rally');act('red','watch');
 assert.equal(attack('red'),'creature-safe-conduct');
 s.actors.doe.agency.memory.push({actorId:'a',revision:s.revision+1,outcome:'attacked-hit'});
 assert.equal(attack('doe'),undefined);
 assert.equal(attack('red'),undefined);
 s.biospheres.ridge.capacity=0;
 assert.equal(courtView(s,'doe'),undefined);
 s.biospheres.ridge.capacity=20;
 s.actors.doe.living.health.hp=0;
 assert.equal(courtView(s,'red'),undefined);
});
