import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,decodeCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {professionalApproach,professionalPrerequisites,eligibleSpecialisation,meetsRecognition} from './professions.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {emptyWorld} from './world-registry.mjs';

const role='navigation',focus='pilotage',notes='fact-shoals',chart='fact-chart';
const job=(extra={})=>({location:'yard',progress:0,profession:{kind:'work',profession:role,requiresSkills:['steering'],
 requiresQualifications:[],uses:10,cost:2,seconds:120,dc:1,wage:1,fee:0,reputation:0,employer:'port',...extra}});
function harbour(){
 const s=currentFixture('crossing');
 const a=s.actors.a;
 Object.assign(a,{living:ordinaryHuman('Pilot'),attribute:60,mana:100,
  career:{navigation:{skills:['steering'],qualifications:[],mastery:{steering:20},reputation:0}}});
 s.world=emptyWorld('gm');
 s.world.entities.port={name:'Harbour',kind:'guild',summary:'River pilots',links:[],revision:0};
 for(const [key,text] of [[notes,'The shoals shift after rain.'],[chart,'Take bearings from the western star.']]){
  s.world.facts[key]={entityId:'port',text,kind:'fact',discovery:'resolved',revision:0};
 }
 s.economy={balances:{port:100,a:10},professions:{
  navigation:{skills:['steering','bearings'],qualifications:['seal'],
   techniques:{bearings:{name:'Star bearings',foundations:{steering:20},source:chart,specialisation:focus}},
   specialisations:{pilotage:{mastery:{steering:40},precision:2,workmanship:3,
    generalist:{mastery:{steering:'Apprentice'},knowledge:[notes],demonstrations:['ferry'],experiment:true}}}},
  diving:{skills:['swim'],qualifications:[]}}};
 s.targets.ferry=job();s.targets.channel=job({specialisation:focus});
 s.targets.office=job({specialisation:focus,recognition:{specialisations:[focus]}});
 s.targets.lesson=job({kind:'apprentice',skill:'bearings',wage:0,development:{skills:['bearings'],challenge:60}});
 validate(s);return s;
}
const route=s=>professionalApproach(s,'a',role,focus);
const field=s=>s.economy.professions.navigation.specialisations.pilotage;
function perform(s,targetId,reason){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,actorId:'a',requestId:'passage-'+s.revision,
  expectedRevision:s.revision,targetId,intent:s.targets[targetId].profession.kind};
 const r=resolveCurrent(s,q,'player');
 if(reason){assert.equal(r.result.reason,reason);assert.equal(r.state,s);return;}
 assert.equal(r.result.status,'committed',r.result.reason);
 assert.deepEqual(resolveCurrent(r.state,q,'player').result,r.result);
 validate(r.state);
 return r;
}
test('a pilot can experiment, study or demonstrate on real work, without inheriting the office or the confidential technique',()=>{
 let s=harbour();s.actors.a.attribute=10;s.actors.a.proficiency=2;s.rng=2;s.targets.channel.profession.dc=5;
 assert.equal(route(s).route,'experiment');
 const x=perform(s,'channel');
 assert.equal(x.result.success,true);
 assert.equal(s.actors.a.mana-x.state.actors.a.mana,4);
 assert.equal(x.result.occupation.approach.precision,-4);
 assert.match(JSON.stringify(gameplayActionWindows(x.result)),/Experiment/i);
 assert.deepEqual(x.state.actors.a.career.navigation.skills,['steering']);
 assert.deepEqual(x.state.actors.a.career.navigation.qualifications,[]);
 assert.equal(route(x.state).route,'experiment');
 s=x.state;s.actors.a.knowledge.push(notes,chart);
 s.rng=2;const k=perform(s,'channel');
 assert.equal(k.result.occupation.approach.route,'knowledge');
 assert.equal(s.actors.a.mana-k.state.actors.a.mana,3);
 assert.equal((k.result.total-k.result.roll)-(x.result.total-x.result.roll),2);
 k.state.actors.a.attribute=60;const completed=perform(k.state,'ferry');
 s=decodeCurrent(JSON.stringify(completed.state),s.campaignId);
 assert.equal(route(s).route,'experience');
 const e=perform(s,'channel');
 assert.equal(s.actors.a.mana-e.state.actors.a.mana,2);
 assert.equal(eligibleSpecialisation(s.actors.a,s.economy.professions.navigation,s.actors.a.career.navigation,focus),null);
 assert.equal(meetsRecognition(s,'a',role,{specialisations:[focus]}),false);
 perform(s,'office','professional-recognition');
 perform(s,'lesson','professional-capability');
 assert.equal(professionalPrerequisites(s,s.targets.lesson.profession,'a').minimumMastery.steering,40);
 s.actors.a.career.navigation.mastery.steering=40;
 assert.equal(route(s).route,'specialist');
 assert.equal(perform(s,'office').result.occupation.approach.precision,2);
 assert.ok(perform(s,'lesson').state.actors.a.career.navigation.skills.includes('bearings'));
});
test('failed demonstrations, unrelated facts and missing practice cannot unlock a route',()=>{
 const s=harbour();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.ferry.profession.dc=20;
 const missed=perform(s,'ferry');
 assert.equal(missed.result.success,false);
 const next=missed.state;
 delete field(next).generalist.experiment;next.actors.a.knowledge.push(chart);
 perform(next,'channel','professional-capability');
 assert.deepEqual(professionalPrerequisites(next,next.targets.channel.profession,'a').recognition.demonstrations,['ferry']);
 next.actors.a.knowledge.push(notes);
 assert.equal(professionalPrerequisites(next,next.targets.channel.profession,'a').recognition,undefined);
 next.actors.a.career.navigation.mastery.steering=19;
 perform(next,'channel','professional-capability');
 next.actors.a.career.navigation.mastery.steering=20;
 assert.equal(route(next).route,'knowledge');
 field(next).qualifications=['seal'];
 perform(next,'channel','professional-capability');
 next.actors.a.career.navigation.qualifications.push('seal');
 assert.equal(route(next).route,'knowledge');
 delete field(next).generalist;
 perform(next,'channel','professional-capability');
});
test('terms on the work itself, a named technique and an inherited ability stay compulsory',()=>{
 const s=harbour(),p=s.targets.channel.profession;
 p.requiresKnowledge=[chart];perform(s,'channel','professional-knowledge');
 delete p.requiresKnowledge;p.requiresSkills.push('bearings');
 perform(s,'channel','professional-capability');
 p.requiresSkills.pop();p.requiresQualifications.push('seal');
 perform(s,'channel','professional-capability');
 p.requiresQualifications.pop();field(s).constitution={id:'sea-born',nativeLaw:'tide'};
 perform(s,'channel','professional-capability');
 s.actors.a.career.navigation.mastery.steering=40;
 perform(s,'channel','professional-capability');
 delete field(s).constitution;
 perform(s,'lesson','professional-knowledge');
});
test('a generalist foundation cannot invent a skill, borrow proof from another trade, or create a circular method',()=>{
 const s=harbour();
 s.targets.pool=job({profession:'diving',requiresSkills:['swim']});
 const x=field(s);
 for(const bad of [{experiment:false},{mastery:{steering:41}},{mastery:{}},{mastery:{bearings:20}},
  {knowledge:['fact-missing']},{demonstrations:['pool']},{demonstrations:[]},{precision:50}]){
  const tmp=structuredClone(s);Object.assign(field(tmp).generalist,bad);
  assert.throws(()=>validate(tmp),/profession/);
 }
 x.mastery.bearings=10;
 assert.throws(()=>validate(s),/profession/);
});
