import test from 'node:test';
import assert from 'node:assert/strict';
import {divinePresence,settlePrayer,validatePrayers} from './divine-presence.mjs';
import {pantheonAffairs,settleCouncil} from './pantheon-affairs.mjs';

function scene(){
 const actor=(name,location,knowledge=[])=>({location,knowledge,living:{name,health:{hp:50,stamina:80,injuries:[]}}});
 const s={time:10,revision:1,divinities:{stars:{origin:'traditional'},ancestor:{origin:'postmortem',mortal:'dead'}},
  actors:{stars:actor('Nysara','heavens',['lamp','order']),ancestor:actor('Rurik','heavens',['house']),
   a:actor('First pilgrim','bank',['face']),b:actor('Second pilgrim','bank'),c:actor('Third pilgrim','basin')},
  divineFirmaments:{stars:{deu:100},ancestor:{deu:100}},
  world:{facts:{face:{kind:'fact',entityId:'star',discovery:'narrative'},lamp:{kind:'fact',entityId:'shrine',discovery:'narrative'}},
   entities:{star:{links:[{kind:'actor',id:'stars'}]},shrine:{links:[]},heavens:{name:'Heavens',kind:'realm'},
    bank:{name:'Dawn bank'},basin:{name:'Glass basin'},house:{name:'Family hall'}}},
  mysticismSites:{lamp:{patron:'stars',location:'bank',fact:'lamp'}},
  patronages:{stars:{status:'recognised',organisation:'power-stars',location:'bank',fact:'order'},
    ancestor:{status:'recognised',organisation:'house',location:'house',fact:'house'}},
  worldScopes:{valley:{kind:'region',locations:['basin'],parent:'high'},high:{kind:'world',parent:'glass'}},
  dimensionalRifts:{gate:{from:'near',to:'far',opensAt:10,closesAt:750}},
  dimensionalAnchors:{near:{location:'bank'},far:{location:'basin'}}};
 const rows=[];
 function choice(actorId,kind,subject){return divinePresence(s,actorId).options.find(o=>o.kind==='prayer-'+kind&&o.subject===subject);}
 function act(actorId,kind,subject){
  const x=choice(actorId,kind,subject);assert.ok(x,[actorId,kind,subject].join(' '));
  s.time+=x.seconds;s.revision++;s.actors[actorId].living.health.stamina-=x.stamina;
  const faith={actorId,subject,kind:x.kind,at:s.time,...settlePrayer(s,{...x,actorId})};
  rows.push({revision:s.revision,elapsed:x.seconds,staminaDelta:-x.stamina,manaDelta:0,success:true,roll:null,
   discovery:{learned:faith.learned??[]},faith});
  validatePrayers(s,rows);return faith;
 }
 return {s,rows,choice,act};
}

test('Prayer requires a known name and an independent response. Recognition alone teaches the guidance',()=>{
 const {s,rows,choice,act}=scene(),original=structuredClone(s);
 assert.equal(choice('b','petition','stars'),undefined);
 assert.ok(choice('a','petition','stars'));
 assert.deepEqual(s,original);
 act('a','petition','stars');
 assert.equal(choice('a','petition','stars'),undefined);
 assert.equal(s.actors.a.living.health.stamina,79);
 assert.equal(divinePresence(s,'ancestor').pending.length,0);
 assert.equal(divinePresence(s,'stars').pending[0].petitioner,'a');
 assert.equal(choice('b','receive','stars'),undefined);
 s.actors.a.location='house';assert.equal(choice('stars','answer','a'),undefined);
 s.actors.a.location='bank';act('stars','answer','a');
 assert.equal(s.divineFirmaments.stars.deu,92);
 assert.deepEqual(s.actors.a.knowledge,['face']);
 assert.equal(choice('stars','answer','a'),undefined);
 assert.equal(choice('b','witness','stars'),undefined);
 const answer=act('a','receive','stars');
 assert.equal(answer.learned.length,2);
 assert.ok(s.actors.a.knowledge.includes('lamp'));
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.equal(choice('a','receive','stars'),undefined);
 assert.equal(s.patronageFaith,undefined);
 const bad=structuredClone(rows);bad[1].faith.deuSpent=2;assert.throws(()=>validatePrayers(s,bad));
 delete s.world.facts[answer.learned[0]];assert.throws(()=>validatePrayers(s,rows));
});

test('Declining, fear of the petitioner and withdrawal cannot teach, answer or spend divine resources',()=>{
 const {s,choice,act}=scene();
 s.actors.stars.agency={memory:[],relationships:{a:{fear:60}},personality:{compassion:40}};
 act('a','petition','stars');assert.equal(choice('stars','omen','a'),undefined);
 act('stars','decline','a');
 assert.equal(choice('a','receive','stars'),undefined);
 assert.equal(s.divineFirmaments.stars.deu,100);
 s.time+=600;act('a','petition','stars');act('a','withdraw','stars');
 assert.equal(choice('stars','decline','a'),undefined);
 s.time+=600;s.actors.stars.agency.relationships.a.fear=0;
 act('a','petition','stars');act('stars','omen','a');
 assert.equal(act('a','receive','stars').learned.length,1);
 assert.deepEqual(s.actors.b.knowledge,[]);assert.ok(!s.actors.a.knowledge.includes('lamp'));
});

test('A real outward appearance can be witnessed in the destination realm without teaching travel',()=>{
 const {s,act,choice}=scene();
 const x=act('stars','appear','basin');
 assert.equal(x.realm,'glass');assert.equal(x.bridge.rift,'gate');
 assert.equal(s.divineFirmaments.stars.deu,70);assert.equal(s.actors.stars.location,'heavens');
 assert.deepEqual(s.actors.c.knowledge,[]);
 assert.deepEqual(divinePresence(s,'c').appearances,[{form:'apparition',until:x.until}]);
 assert.equal(choice('b','witness','stars'),undefined);
 assert.equal(choice('stars','appear','bank'),undefined);
 const event=act('c','witness','stars');
 assert.equal(divinePresence(s,'c').appearances[0].name,'Nysara');
 assert.equal(choice('c','witness','stars'),undefined);
 assert.ok(choice('c','petition','stars'));
 assert.deepEqual(s.actors.c.knowledge,event.learned);
 s.actors.b.location='basin';
 assert.deepEqual(act('b','witness','stars').learned,event.learned);
 s.time=x.until;
 assert.equal(choice('stars','appear','basin'),undefined);
 assert.ok(choice('stars','appear','bank'));
});

test('A severed route extinguishes a remote sign, including a sign under a real personal compact',()=>{
 const {s,act,choice}=scene();
 assert.equal(choice('ancestor','appear','basin'),undefined);
 for(const [actorId,kind] of [['ancestor','council-offer'],['stars','council-accept']]){
  const x=pantheonAffairs(s,actorId).options.find(q=>q.kind===kind);
  s.revision++;s.time+=x.seconds;settleCouncil(s,{...x,actorId});
 }
 const x=act('ancestor','appear','basin');assert.equal(x.bridge.ally,'stars');
 assert.ok(choice('c','witness','ancestor'));
 s.dimensionalRifts.gate.severedAt=s.time;assert.equal(choice('c','witness','ancestor'),undefined);
 assert.deepEqual(s.actors.c.knowledge,[]);
});

for(const origin of ['postmortem','living'])test('New '+origin+' ascendant can show a personal sign without exposing the predecessor',()=>{
 const {s,act,choice}=scene();
 s.divinities.ancestor.origin=origin;delete s.patronages.ancestor;delete s.divineFirmaments.ancestor;
 s.actors.c.location='heavens';assert.equal(choice('c','petition','ancestor'),undefined);
 const x=act('ancestor','appear','heavens');
 assert.equal(x.origin,origin);assert.equal(x.deuSpent,0);assert.equal(x.form,'in person');
 const y=act('c','witness','ancestor'),note=s.world.facts[y.learned[0]];
 assert.match(note.text,/Rurik/);assert.doesNotMatch(note.text,/dead/);
 act('c','petition','ancestor');act('ancestor','omen','c');act('c','receive','ancestor');
 assert.equal(s.divineFirmaments.ancestor,undefined);
});

function remoteSeed(){
 const ctx=scene(),{s}=ctx;
 delete s.dimensionalRifts.gate;
 s.targets={bond:{patronage:{kind:'offer-seed',site:'lamp',recipient:'c',patron:'stars'}}};
 s.divineSeeds={bond:'accepted'};
 return ctx;
}
test('An accepted seed carries a private petition across realms and follows the living bearer without revealing a location',()=>{
 const {s,rows,choice,act}=remoteSeed();
 s.divineSeeds.bond='offered';assert.equal(choice('c','petition','stars'),undefined);
 s.divineSeeds.bond='accepted';
 const before=structuredClone(s.actors);
 assert.deepEqual(choice('c','petition','stars').bridge,{source:'seed',offer:'bond'});
 assert.equal(choice('c','petition','ancestor'),undefined);
 assert.equal(choice('stars','appear','basin'),undefined);
 assert.deepEqual(s.actors,before);
 const x=act('c','petition','stars');
 assert.equal(x.realm,'glass');assert.equal(x.bridge.offer,'bond');
 assert.equal(choice('stars','appear','basin'),undefined);
 assert.equal(divinePresence(s,'stars').pending[0].location,undefined);
 s.actors.c.location='house';
 assert.equal(choice('ancestor','answer','c'),undefined);
 const y=act('stars','answer','c');
 assert.equal(y.bridge.source,'seed');assert.equal(y.deuSpent,8);
 assert.deepEqual(s.actors.c.knowledge,[]);
 assert.deepEqual(s.actors.stars.knowledge,before.stars.knowledge);
 assert.equal(choice('b','receive','stars'),undefined);
 act('c','receive','stars');
 assert.ok(s.actors.c.knowledge.includes('lamp'));
 assert.deepEqual(s.actors.b.knowledge,[]);
 assert.equal(s.patronageFaith,undefined);
 s.time+=600;
 act('c','petition','stars');
 assert.equal(act('stars','answer','c').guide,undefined);
 assert.equal(act('c','receive','stars').learned.length,1);
 s.time+=600;
 act('c','petition','stars');act('stars','omen','c');act('c','receive','stars');
 s.time+=600;
 s.divineSeeds.bond='revoked';
 assert.equal(choice('c','petition','stars'),undefined);
 validatePrayers(s,rows);
 const forged=structuredClone(rows);forged[1].faith.bridge.offer='other';
 assert.throws(()=>validatePrayers(s,forged));
});

test('Private contact requires the same living, accepted pair throughout the exchange',()=>{
 const {s,choice,act,rows}=remoteSeed();
 act('c','petition','stars');
 s.actors.stars.living.health.hp=0;assert.equal(choice('stars','answer','c'),undefined);
 s.actors.stars.living.health.hp=50;s.actors.c.living.health.hp=0;
 assert.equal(choice('stars','omen','c'),undefined);
 s.actors.c.living.health.hp=50;
 s.reincarnations={c:{}};assert.equal(choice('stars','omen','c'),undefined);
 delete s.reincarnations;assert.ok(choice('stars','omen','c'));
 s.divineSeeds.bond='revoked';assert.equal(choice('stars','omen','c'),undefined);
 validatePrayers(s,rows);
 assert.equal(s.divineFirmaments.stars.deu,100);
});
