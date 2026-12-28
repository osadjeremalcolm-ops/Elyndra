import {test} from 'node:test';
import assert from 'node:assert/strict';
import {vocationalHistory} from './vocational-history.mjs';
import {extendNpcBackground} from './character-history.mjs';
import {validateCheckProfiles} from './contextual-checks.mjs';
import {validateProfessions} from './professions.mjs';
import {trainingEvidence} from './skill-practice.mjs';
import {closeTraining} from './close-combat.mjs';
import {YEAR} from './species.mjs';

function sample(text){
 const actor={controller:'world',attribute:19,proficiency:3,agency:{personality:{sociability:72,diligence:88,caution:65}},
  living:{origin:'mortal',name:'Nala'},knowledge:['bio']};
 const world={entities:{speaker:{kind:'person',name:'Nala',links:[{kind:'actor',id:'n'}],summary:text}},
  facts:{bio:{text,entityId:'speaker',kind:'fact',discovery:'narrative'}}};
 return {world,actors:{n:actor},lifecycles:{n:{ageSeconds:37*YEAR,registeredAt:0}},time:0,revision:1,
  history:{},targets:{},economy:{balances:{n:0},masteryCurve:2,professions:{governance:{skills:['administration','diplomacy'],qualifications:[],levels:[{cp:0,title:'Clerk'}]}}}};
}
test('a proposed vocational history is reproducible, career-specific and preserves earned work',()=>{
 const s=sample('Nala negotiates contracts for an island council.');
 const c=s.actors.n.career={governance:{cp:24,skills:['administration','diplomacy'],qualifications:[],reputation:10,
  mastery:{administration:38},masteryExperience:{diplomacy:90}}};
 const before=structuredClone(s),proposal=vocationalHistory(s,'n');
 assert.deepEqual(proposal,vocationalHistory(s,'n'));assert.deepEqual(s,before);
 assert.equal(Object.keys(proposal.profile.attributes).length,9);
 assert.ok(proposal.profile.specialties.includes('negotiation'));
 const {mastery}=proposal.career.governance;
 assert.deepEqual(Object.keys(mastery),['diplomacy']);assert.ok(mastery.diplomacy>50);
 c.governance.cp=0;assert.deepEqual(vocationalHistory(s,'n'),proposal);c.governance.cp=24;
 s.checkProfiles={n:proposal.profile};validateCheckProfiles(s);
 extendNpcBackground(s,'n','bio',proposal.career);validateProfessions(s);
 assert.deepEqual(c.governance,{...before.actors.n.career.governance,mastery:{administration:38,...mastery}});
 assert.ok(trainingEvidence(s,'n','diplomacy').mastery>=5);
 assert.deepEqual(vocationalHistory(s,'n').career,{});
 assert.equal(trainingEvidence(s,'n','diplomacy').count,0);
});
test('biographical work changes a nonworker profile, without creating a profession or stealing a stranger’s history',()=>{
 const s=sample('Nala works as a copyist.');
 const writer=vocationalHistory(s,'n');
 assert.ok(writer.profile.specialties.includes('recall'));
 assert.deepEqual(writer.career,{});
 s.world.entities.speaker.links[0].id='other';
 assert.deepEqual(vocationalHistory(s,'n').profile.specialties,[]);
 const ferry=sample('Nala works as a ferry hand.');
 const {profile}=vocationalHistory(ferry,'n');
 assert.ok(profile.specialties.includes('swimming'));
 assert.ok(profile.attributes.constitution>writer.profile.attributes.constitution);
 ferry.checkProfiles={n:{attributes:{dexterity:21},specialties:['tactics'],traits:['reckless']}};
 const filled=vocationalHistory(ferry,'n').profile;
 assert.equal(filled.attributes.dexterity,21);
 assert.deepEqual(filled.specialties,['tactics']);assert.deepEqual(filled.traits,['reckless']);
 ferry.actors.n.controller='player';assert.throws(()=>vocationalHistory(ferry,'n'),/NPC/);
});
test('a dormant career cannot turn elapsed time or a legacy counter into mastery',()=>{
 const s=sample('Nala keeps a garden.');
 const c=s.actors.n.career={governance:{cp:999,skills:['diplomacy'],qualifications:[],reputation:0}};
 assert.deepEqual(vocationalHistory(s,'n').career,{});
 s.time+=20*YEAR;
 assert.deepEqual(vocationalHistory(s,'n').career,{});
 const changes=extendNpcBackground(s,'n','bio',{governance:{cp:0,mastery:{diplomacy:31}}});
 assert.deepEqual(changes,{governance:{mastery:{diplomacy:31}}});
 assert.equal(c.governance.cp,999);
 assert.equal(c.governance.mastery.diplomacy,31);
 validateProfessions(s);
});
test('actual weapon training informs contact without writing practice or promoting an untrained observer',()=>{
 const s=sample('Nala is a spear disciple.');
 s.martial={n:{proofs:[],training:{flesh:0}}};
 assert.deepEqual(vocationalHistory(s,'n').profile.specialties,[]);
 s.martial.n.training.flesh=200;
 assert.ok(vocationalHistory(s,'n').profile.specialties.length);
 s.martial.n.proofs=['flesh','bone','tendon'];
 s.checkProfiles={n:vocationalHistory(s,'n').profile};validateCheckProfiles(s);
 const result=closeTraining(s,'n','polearms');
 assert.equal(result.bonus,3);assert.equal(result.practice,0);assert.deepEqual(s.history,{});
});
test('an animal uses its actual niche and anatomy, independent of a court title or civilian profession',()=>{
 const s=sample('Nala presides over a court of the shoals.');
 s.actors.n.wildlife={species:'ray',anatomy:['fins','tail']};s.actors.n.living.origin='wildlife';
 s.wildSpecies={ray:{fieldProfile:{niche:'predator',hazards:{force:5,mobility:4,special:2}}}};
 const {profile,career}=vocationalHistory(s,'n');
 assert.deepEqual(career,{});assert.ok(profile.specialties.includes('swimming'));
 assert.ok(!profile.specialties.includes('leadership'));s.checkProfiles={n:profile};validateCheckProfiles(s);
});

test('earlier work shares a working life across trades and uses only established talent',()=>{
 const s=sample('Nala negotiates contracts for the island council.');const a=s.actors.n;
 s.economy.professions.governance.talent={diplomacy:'voices'};
 a.career={governance:{cp:0,skills:['diplomacy'],qualifications:[],reputation:0}};
 const estimate=()=>vocationalHistory(s,'n').career.governance.mastery.diplomacy;
 const ordinary=estimate();
 assert.equal(a.living.development,undefined);
 a.living.development={potential:[{group:'speech',disciplines:['voices','song'],profile:'S'}]};
 const skilled=estimate();
 assert.ok(skilled>ordinary);
 s.backgrounds={n:{careers:{trade:'bio'},events:[{fact:'bio',ageSeconds:26*YEAR}]}};
 s.economy.professions.trade={skills:['barter'],qualifications:[]};
 a.career.trade={cp:0,skills:['barter'],qualifications:[],reputation:0};
 const copy=structuredClone(s);
 assert.ok(estimate()<skilled);
 assert.ok(vocationalHistory(s,'n').career.trade.mastery.barter>10);
 assert.deepEqual(s,copy);
 s.time+=YEAR*60;
 assert.equal(estimate(),vocationalHistory(copy,'n').career.governance.mastery.diplomacy);
});

test('ordinary shared attributes cannot teach missing mastery in an unrelated trade',()=>{
 const s=sample('Nala worked as a copyist.'); // Both call on concentration.
 s.actors.n.career={smithing:{cp:200,skills:['forging'],qualifications:[],reputation:0}};
 assert.deepEqual(vocationalHistory(s,'n').career,{});
 s.world.facts.bio.text='Nala worked as a smith.';
 assert.ok(vocationalHistory(s,'n').career.smithing.mastery.forging>10);
});
