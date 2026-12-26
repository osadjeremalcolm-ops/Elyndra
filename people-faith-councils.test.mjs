import test from 'node:test';
import assert from 'node:assert/strict';
import {pantheonAffairs,settleCouncil,validateCouncils,directReach,councilReach,pilgrimWelcome} from './pantheon-affairs.mjs';

function meeting(){
 const s={time:100,revision:0,divinities:{},actors:{},patronages:{},divineFirmaments:{},
  divinePantheons:{circle:{status:'unchartered',founder:'stars',members:{}}},
  mysticismSites:{lamp:{patron:'stars',location:'shore',fact:'lamp'}},
  patronageShrines:{lamp:{status:'built'}},patronageFaith:{visitor:'hearth'},
  worldScopes:{coast:{kind:'region',parent:'sea',locations:['shore','mouth']},sea:{kind:'world',parent:'blue'},
   basin:{kind:'region',parent:'hills',locations:['landing']},hills:{kind:'world',parent:'glass'}},
  dimensionalAnchors:{west:{location:'mouth'},east:{location:'landing'}},
  dimensionalRifts:{crossing:{from:'west',to:'east',opensAt:100,closesAt:500,fact:'path'}}};
 for(const id of ['hearth','stars','visitor']){
  s.actors[id]={location:'court',knowledge:[id,'lamp'],living:{health:{hp:100},name:id}};
  if(id==='visitor')continue;
  s.divinities[id]={dp:0,origin:id==='stars'?'traditional':'postmortem'};
  s.patronages[id]={status:'recognised',fact:id,location:id+' seat'};
  s.divineFirmaments[id]={deu:100};
 }
 s.actors.visitor.location='shore';
 const events=[];
 const choice=(id,kind)=>pantheonAffairs(s,id).options.find(x=>x.kind==='council-'+kind);
 function act(actorId,kind){
  const o=choice(actorId,kind);
  assert.ok(o,actorId+' '+kind);
  s.time+=o.seconds;s.revision++;
  const faith={actorId,subject:o.subject,kind:o.kind,at:s.time,...settleCouncil(s,{...o,actorId})};
  events.push({revision:s.revision,elapsed:o.seconds,success:true,faith});
  validateCouncils(s,events);return faith;
 }
 return {s,choice,act,events};
}

test('Two independent decisions lend a living sanctuary without chartering a pantheon or converting a visitor',()=>{
 const {s,act,events,choice}=meeting(),before=structuredClone(s);
 assert.deepEqual(pantheonAffairs(s,'visitor').options,[]);
 assert.equal(pantheonAffairs(s,'hearth').origin,'postmortem');
 assert.equal(choice('stars','offer').deuSpent,8);
 assert.deepEqual(s,before);
 act('hearth','offer');
 assert.equal(s.divineFirmaments.hearth.deu,92);
 assert.equal(s.divineFirmaments.stars.deu,100);
 assert.equal(choice('hearth','accept'),undefined);
 assert.equal(councilReach(s,'hearth','shore'),undefined);
 assert.equal(pilgrimWelcome(s,'visitor','stars'),false);
 const x=act('stars','accept');
 assert.equal(x.until,s.time+86400);
 assert.equal(s.divineFirmaments.stars.deu,92);
 assert.equal(councilReach(s,'hearth','shore').ally,'stars');
 assert.equal(pilgrimWelcome(s,'visitor','stars'),true);
 assert.deepEqual(s.patronageFaith,before.patronageFaith);
 assert.deepEqual(s.divinePantheons,before.divinePantheons);
 assert.deepEqual(s.divinities,before.divinities);
 const forged=structuredClone(events);
 forged[1].faith.reserveAfter++;
 assert.throws(()=>validateCouncils(s,forged));
 const pair=Object.values(s.divineHospitality)[0];pair.until++;
 assert.throws(()=>validateCouncils(s,events));pair.until--;
 act('stars','withdraw');
 assert.equal(pilgrimWelcome(s,'visitor','stars'),false);
 assert.equal(choice('stars','offer'),undefined);
 s.time+=3600;assert.ok(choice('stars','offer'));
});

test('A shrine can reach one directed rift from its own region only during the full window',()=>{
 const {s,act}=meeting();
 act('hearth','offer');act('stars','accept');
 const x=directReach(s,'stars','landing',190);
 assert.deepEqual(x,{source:'shrine',site:'shore',rift:'crossing'});
 assert.equal(directReach(s,'hearth','landing'),undefined);
 assert.equal(councilReach(s,'hearth','landing',190).rift,'crossing');
 assert.equal(councilReach(s,'hearth','landing',191),undefined);
 s.actors.visitor.location='landing';
 assert.equal(pilgrimWelcome(s,'visitor','stars'),false);
 s.actors.visitor.knowledge.push('path');
 assert.equal(pilgrimWelcome(s,'visitor','stars'),true);
 s.patronageShrines.lamp.status='offered';assert.equal(directReach(s,'stars','landing'),undefined);
 s.patronageShrines.lamp.status='built';
 s.worldScopes.sea.annihilated=true;assert.equal(directReach(s,'stars','landing'),undefined);
 delete s.worldScopes.sea.annihilated;
 s.dimensionalRifts.crossing.severedAt=s.time;assert.equal(directReach(s,'stars','landing'),undefined);
 s.divineFirmaments.hearth.domain='mount';
 s.divineDomains={mount:{location:'landing'}};
 assert.equal(directReach(s,'hearth','landing').source,'domain');
 assert.equal(directReach(s,'hearth','mouth'),undefined);
 s.actors.hearth.living.health.hp=0;assert.equal(directReach(s,'hearth','landing'),undefined);
 assert.equal(councilReach(s,'hearth','shore'),undefined);
});

test('Refusal, a challenge and reconciliation require distinct active decision makers',()=>{
 const {s,act,choice}=meeting();
 s.actors.stars.agency={memory:[],relationships:{hearth:{fear:46}},personality:{ambition:0,caution:30,diligence:30,compassion:50,sociability:50}};
 act('hearth','offer');
 assert.equal(choice('stars','accept'),undefined);
 assert.ok(pantheonAffairs(s,'stars').agreements[0].refusal);
 act('stars','decline');
 assert.equal(s.divineFirmaments.stars.deu,100);
 s.time+=3600;act('hearth','offer');act('stars','contest');
 assert.equal(choice('stars','reconcile'),undefined);
 act('hearth','reconcile');
 assert.equal(choice('stars','accept'),undefined);
 s.actors.stars.agency.relationships.hearth.fear=0;
 s.actors.stars.location='shore';assert.equal(choice('stars','accept'),undefined);
 s.actors.stars.location='court';act('stars','accept');
 act('hearth','contest');
 assert.equal(councilReach(s,'hearth','shore'),undefined);
 s.divineFirmaments.stars.deu=11;
 assert.equal(choice('stars','reconcile'),undefined);
});

test('Extended sanctuary is contingent on the continuing standing of both signatories',()=>{
 const {s,act}=meeting();
 const c=s.divinePantheons.circle;
 c.status='active';c.members={stars:{},hearth:{}};
 act('hearth','offer');const x=act('stars','accept');
 assert.equal(x.council,'circle');assert.equal(x.until,s.time+3*86400);
 s.time+=86400;assert.ok(councilReach(s,'hearth','shore'));
 delete c.members.hearth;
 assert.equal(councilReach(s,'hearth','shore'),undefined);
 act('hearth','offer');act('stars','accept');
 s.time+=86400;assert.equal(councilReach(s,'hearth','shore'),undefined);
});

test('Physical presence is personal, while an earned and inhabited kingdom may host an ally',()=>{
 const {s,act}=meeting();
 act('hearth','offer');act('stars','accept');
 assert.equal(directReach(s,'stars','court').source,'presence');
 assert.equal(councilReach(s,'hearth','court'),undefined);
 s.divineWorlds={mountain:{patron:'stars',status:'world',built:true,location:'landing'}};
 Object.assign(s.divineFirmaments.stars,{proofs:Array(11).fill('trial'),kingdom:{site:'far'},satellite:'far',network:{}});
 s.divineDomains={far:{location:'outer'}};
 assert.equal(councilReach(s,'hearth','landing').source,'world');
 delete s.divineFirmaments.stars.network;
 assert.equal(councilReach(s,'hearth','landing').rift,'crossing');
 s.patronages.stars.status='ended';
 assert.equal(councilReach(s,'hearth','landing'),undefined);
 assert.equal(directReach(s,'stars','outer').source,'domain');
});

test('A forged reply and an offer on the brink of expiry cannot charge a deity',()=>{
 const {s,act,choice}=meeting();
 const {until}=act('hearth','offer');
 s.time+=90;
 const before=structuredClone(s);
 assert.throws(()=>settleCouncil(s,{actorId:'hearth',kind:'council-accept',subject:'stars'}));
 assert.deepEqual(s,before);
 s.time=until-90;
 assert.equal(choice('stars','accept'),undefined);
 assert.ok(choice('stars','decline'));
 s.time=until;assert.ok(choice('stars','offer'));
});
