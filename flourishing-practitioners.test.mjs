import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {validate,resolveCurrent as resolve,currentRulesReason} from './engine.mjs';
import {practitionerBatch} from './flourishing-practitioners.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {nativeLesson} from './professions.mjs';
import {YEAR,racialAdultYears} from './species.mjs';

test('only the relevant continental cohort supplies these earlier lives',()=>{
 assert.deepEqual(practitionerBatch({}),{});
 const common={era:'Golden Age of Cultivation',year:316,day:0,second:0,weekday:0,
  weekdays:['Dawn'],months:[{name:'Rain',days:365}]};
 const s={time:0,embodiedAscension:true,calendars:{common},world:{facts:{},entities:{}}};
 assert.deepEqual(practitionerBatch(s),{}); // an independently authored world
});

test('the golden cohort has eight established disciplines, finite histories and no outstanding permissions',()=>{
 const {state:s}=prepareStartingWorld({campaignId:'golden-cohort',seed:16540028,era:'cultivation'});
 const record=Object.values(s.history).find(h=>h.result.world?.greatFlourishing)?.result;
 assert.ok(record);
 assert.equal(record.elapsed,0);
 assert.equal(currentRulesReason(s),null);
 assert.deepEqual(practitionerBatch(s),{});
 const history=record.world.historicalAttainment,locations=new Set();
 for(const [key,floor] of Object.entries({martial:13,arcane:11,soul:8,runic:9,dimensional:7,transmutation:8,covenant:7,mysticism:6})){
  const id='flourishing-'+key,a=s.actors[id],row=history[id],m=s[key==='soul'?'souls':key][id];
  const attained=key==='martial'?mcRealm(m):m.order??m.circle??m.proofs.length;
  assert.ok(attained>=floor,key);
  assert.ok(a.agency&&s.targets['greet-'+id].social.npc===id);
  assert.ok(a.knowledge.includes(row.fact)&&!s.actors.a.knowledge.includes(row.fact));
  assert.equal(s.world.facts[row.fact].entityId,'person-'+id);
  assert.ok(s.lifecycles[id].ageSeconds>racialAdultYears(a.living,s)*YEAR);
  assert.deepEqual(row.systems,[key]);
  const skills=resourceProfile(s,id,key).skills;
  assert.ok(Object.values(skills).some(x=>['Expert','Virtuoso'].includes(x.stage)),key);
  for(const [k,h] of Object.entries(row.resourcePractice[key])){
   assert.equal(skills[k].practice,h*120);
   assert.equal(skills[k].successes,0);
  }
  assert.ok(Object.values(skills).every(x=>x.bonus<=6));
  locations.add(a.location);
 }
 assert.ok(locations.size>=5);
 const speaker='flourishing-covenant',spirit='flourishing-spirit',keeper='flourishing-mysticism';
 const pact=s.covenantPacts[s.covenant[speaker].binding];
 assert.equal(pact.state.status,'closed');
 assert.equal(pact.spirit,spirit);
 assert.equal(s.covenantPacts[speaker+'-echo-pact'].state,undefined);
 assert.ok(s.actors[spirit].agency.goals.some(g=>s.targets[g.targetId].covenant?.kind==='prove-spirit-form'));
 assert.equal(s.covenant[spirit].spiritForm,undefined);
 assert.equal(s.mysticism[keeper].manifestation.remaining,0);
 assert.equal(s.mysticismRequests?.[keeper],undefined);
 assert.equal(s.dimensional['flourishing-dimensional'].anchors.length,2);
 const teacher='flourishing-martial',location=s.actors[teacher].location;
 const club=s.world.entities[location].name.split(' ')[0]+' Kites';
 assert.ok(s.world.facts[history[teacher].fact].text.includes(club));
 assert.ok(s.checkProfiles[teacher].specialties.includes('footwork'));
 const account='fact-public-302-voss';
 assert.ok(s.actors[teacher].knowledge.includes(account));
 assert.ok(s.actors[teacher].agency.shareable.includes(account));
 assert.ok(!s.actors[teacher].agency.shareable.includes(history[teacher].fact));
 assert.equal(s.actors.a.knowledge.includes(account),false);
 assert.ok(s.actors[teacher].agency.goals.some(g=>g.targetId==='read-public-skyball'));
 assert.equal(s.world.facts['fact-public-316-fans'].publicDate.day,12);
 assert.equal(s.dynasticChronicles['harvest-mill-retelling'].disputes,'harvest-mill');
 assert.equal(s.dynasticChronicles['harvest-redress'].after,'harvest-mill');
 assert.ok(s.world.entities['public-223-harvest-cup'].links.some(l=>l.id==='public-220-harvest-seed'));
 assert.ok(s.targets['read-public-harvest-cup'].context.publicNotice);
 const student='flourishing-student';
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'meet-new-student',intent:'gm-register',inputs:{
   characters:{context:['fact-era-history-elyndra-world'],location,members:[{id:student,age:19,
    race:'human',name:'Tor',story:'A new runner trying to steady both feet.'}]},
   martialEnroll:{[student]:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}}
  }};
 const out=resolve(s,q,'gm');
 assert.equal(out.result.status,'committed',out.result.detail);
 const n=out.state;
 assert.equal(nativeLesson(n,student,teacher,n.targets[teacher+'-practice'])?.key,'martial');
 assert.equal(n.martial[student].proofs.length,0);
 assert.equal(n.actors[student].knowledge.includes(history[teacher].fact),false);
 assert.equal(n.time,s.time);
 validate(JSON.parse(JSON.stringify(n)));
});
