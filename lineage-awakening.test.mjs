import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeProgressionOptions,resolve,validate,view} from './engine.mjs';
import {turnBrief} from './turn-brief.mjs';
import {liveArcaneSetup,q,step} from './arcane-test-fixture.mjs';
import {personalAwakeningCandidates,awakeningEvidence} from './lineage-awakening.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {lineageGuide} from './lineage-guide.mjs';

const id='arcane-heritage-affinity-rare';
function student(profile='SS'){
 const s=liveArcaneSetup(profile,{trait:id,focus:'affinity'});
 s.targets.express.location='tower';
 return s;
}
const offers=s=>nativeProgressionOptions(s,'a','player').filter(x=>x.source==='inheritance');

test('local paid awakening depends on native evidence and stays anonymous through preview and reload',()=>{
 let s=student();
 assert.equal(offers(s).length,0);
 s=step(s,'ignite');
 assert.equal(offers(s).length,0);
 s=step(s,'study-flame');
 const before=JSON.stringify(s),o=offers(s);
 assert.equal(o.length,1);
 assert.equal(o[0].manaCost,4);
 assert.equal(JSON.stringify(o).includes(id),false);
 const {privateGM,...scene}=turnBrief(s,'a',{lineageActor:'a'});
 assert.equal(privateGM.lineage.inheritances[0].personalAwakening.ready,true);
 assert.ok(!JSON.stringify(scene).includes(id));
 assert.equal(JSON.stringify(s),before);
 const request=q(s,o[0].targetId),r=resolve(JSON.parse(before),request,'player');
 assert.equal(r.result.status,'committed');
 assert.equal(r.result.success,true);
 assert.equal(r.state.time-s.time,o[0].seconds);
 assert.equal(s.actors.a.mana-r.state.actors.a.mana,4);
 assert.equal(view(r.state,'a','player').inheritances[0].id,id);
 assert.equal(offers(r.state).length,0);
 validate(r.state);
 const again=resolve(r.state,request,'player');
 assert.equal(again.state.revision,r.state.revision);
 assert.equal(again.state.time,r.state.time);
 assert.equal(again.state.actors.a.mana,r.state.actors.a.mana);
});
test('an authored local initiation retains its price, risk and failed outcome',()=>{
 let s=step(student('F'),'ignite');
 s.targets.express.location='yard';
 s.targets.express.arcane.dc=18;
 s=step(s,'study-flame');
 s.actors.a.attribute=10;
 s.actors.a.proficiency=0;
 validate(s);
 assert.deepEqual(personalAwakeningCandidates(s,'a'),[]);
 assert.deepEqual(offers(s).map(x=>x.targetId),['express']);
 const r=resolve(s,q(s,'express'),'player');
 assert.equal(r.result.status,'committed');
 assert.equal(r.result.success,false);
 assert.equal(r.result.manaDelta,-4);
 assert.equal(r.state.time-s.time,2);
 assert.equal(JSON.stringify(r.result).includes(id),false);
 assert.equal(r.state.actors.a.living.development.constitutions[0].expression,'dormant');
 assert.equal(view(r.state,'a','player').inheritances,undefined);
 validate(r.state);
});
test('a private martial reading projects earned conditions from an unchanged high law',()=>{
 const s=martialProductionFoundation({progressionDifficulty:'high'}),id='heritage-bone-heavenly';
 const {nativeLaw,lineage}=s.inheritanceCatalog[id],c={nativeLaw,lineage,id,expression:'dormant',origin:'inherited'};
 s.targets={};s.actors={student:{location:'court',living:{health:{hp:12},development:{constitutions:[c]}}}};
 const {flesh,tendon,bone}=s.martialLaws['foundation-martial'].benchmarks;
 const m={law:'foundation-martial',proofs:['flesh','tendon'],awake:false,assessed:true,open:[],
  training:{flesh,tendon,bone:0,marrow:0,organ:0}};
 s.martial={student:m};
 const original=JSON.stringify(s);
 const [r]=lineageGuide(s,'student').inheritances;
 assert.equal(r.personalAwakening.ready,false);
 assert.equal(r.evolution.earned,0);
 assert.equal(r.evolution.stages.length,2);
 assert.equal(r.effects.signature.requiresStage,1);
 assert.equal(JSON.stringify(s),original);
 m.training.bone=bone;
 m.proofs.push('bone');
 assert.ok(awakeningEvidence(s,'student',c).ready);
 assert.equal(personalAwakeningCandidates(s,'student')[0].target.martial.vitalCost,0);
 assert.equal(m.awake,false);
 assert.equal(c.expression,'dormant');
 c.lineage='wrong-family';
 assert.deepEqual(personalAwakeningCandidates(s,'student'),[]);
});
