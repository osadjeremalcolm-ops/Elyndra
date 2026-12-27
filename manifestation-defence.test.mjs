import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectNpcCombatPreparation} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {specialistStudy} from './historical-eras.mjs';
import {personalManifestations} from './personal-manifestations.mjs';

const request=(s,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'private-'+s.revision,
 expectedRevision:s.revision,intent:'gm-register',inputs});
function student({trained=true,condition,vital=100}={}){
 const s=currentFixture('foundry');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Visitor');
 const foundation=martialProductionFoundation({progressionDifficulty:'high'});
 const focus='physical-architecture',profile='SS',law='foundation-martial';
 const study=specialistStudy(foundation,'martial',profile,84000,focus,true);
 const record={discipline:'martial',maturity:'developing',...(trained?{mastered:['rim']}:{}),design:{
  name:'A Singing Kiln',principle:'Turn a blow across the rim.',
  responses:[{id:'rim',name:'Catch the Edge',...(condition?{when:condition}:{}),
   composition:{martialCounter:{technique:'mc-external',against:'kinetic',investment:1}}}]}};
 const b={...foundation,
  actors:{potter:{controller:'world',location:'yard',mana:100,attribute:14,proficiency:2,living:ordinaryHuman('Potter'),
   knowledge:['fact-potter'],agency:{personality:{ambition:72,diligence:65,caution:47,sociability:36,compassion:51},
   relationships:{},consents:[],shareable:[],memory:[],carePolicy:'trusted',goals:[],routine:{interval:3600,nextAt:0}}}},
  entities:{'person-potter':{kind:'person',name:'Potter',summary:'A local maker.',links:[{kind:'actor',id:'potter'}]}},
  facts:{'fact-potter':{kind:'fact',discovery:'narrative',entityId:'person-potter',text:'The old kiln trained her to meet a blow from any angle.'}},
  lifecycles:{potter:{ageSeconds:80*31536000}},
  martialEnroll:{potter:{law,focus,talent:{group:'martial',disciplines:['martial'],profile}}},
  historicalAttainment:{potter:{fact:'fact-potter',native:{martial:{...study.native,vital}},personalArts:[record]}}};
 const out=resolveCurrent(s,request(s,b),'gm');assert.equal(out.result.status,'committed',out.result.detail);
 return out.state;
}
function attack(s,channel){
 const actorId='a',targetId='raid-'+s.revision;
 const inputs={targets:{[targetId]:{location:'yard',progress:0,context:{actorId,description:'Assault the potter.',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',damageKind:channel,damage:40,opponent:'potter'}}}};
 const o=resolveCurrent(s,request(s,inputs),'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,192));
 const {inputs:_,...q}=request(o.state);
 const out=resolveCurrent(o.state,{...q,actorId,targetId,intent:'attempt'},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));

 return out.state;
}

function react(s){
 const before=JSON.stringify(s),preview=inspectNpcCombatPreparation(s,'potter','gm').tactics?.preferred;
 assert.equal(JSON.stringify(s),before);
 const {inputs:_,...q}=request(s);
 const turn={...q,actorId:'potter',targetId:'potter',intent:'npc-turn'};
 const {state,result}=resolveCurrent(s,turn,'world');
 assert.equal(result.status,'committed',JSON.stringify(result).slice(0,160));
 assert.equal(result.elapsed,preview.seconds);
 assert.deepEqual(result.personalExpression,preview.personalExpression);
 assert.deepEqual(resolveCurrent(state,turn,'world').result,result);
 validate(state);
 return {state,result,preview};
}

test('a known kinetic manifestation can follow reserve recovery and be used again after another assault',()=>{
 const initial=attack(student(),'kinetic');
 const {state:funded,result:first}=react(initial);
 assert.equal(first.personalExpression,undefined);
 assert.equal(first.cultivation.kind,'circulate');
 assert.ok(funded.martial.potter.vital>initial.martial.potter.vital);
 let s=funded;
 for(let i=1;i<=2;i++){
  const threatened=attack(s,'kinetic');
  const {state,result:r,preview}=react(threatened);
  assert.equal(r.combat.kind,'guard');
  assert.equal(r.personalExpression.name,'A Singing Kiln');
  assert.equal(r.personalExpression.response,'rim');
  const debit=preview.expenditure.find(x=>x.resource==='vital').amount;
  assert.ok(debit>0);
  assert.equal(threatened.martial.potter.vital-state.martial.potter.vital,debit);
  assert.equal(r.staminaDelta,-preview.expenditure.find(x=>x.resource==='stamina').amount);
  s=JSON.parse(JSON.stringify(state));validate(s);
  assert.deepEqual(personalManifestations(s,'potter')[0].demonstrations,{rim:i});
 }
});
test('an unfamiliar, mistimed or mismatched expression never earns a live demonstration',()=>{
 for(const [opts,kind] of [[{trained:false},'kinetic'],[{condition:{healthAtMost:40}},'kinetic'],[{condition:{injured:true}},'kinetic'],[{},'magical']]){
  const {state,result}=react(attack(student({...opts,vital:3004}),kind));
  assert.equal(result.personalExpression,undefined);
  assert.deepEqual(personalManifestations(state,'potter')[0].demonstrations,{});
 }
});
