import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {prepareSponsoredTraining,sponsoredTrainingUntil,academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {nativePreparationSeconds} from './native-development.mjs';
import {prepareMysticism} from './mysticism.mjs';
import {validate,resolve} from './engine.mjs';
test('current academies author distinct honours and funded training without giving access',()=>{
 const make=progressionDifficulty=>createStartingWorld({campaignId:'methods-'+progressionDifficulty,playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty});
 const h=make('high');assert.throws(()=>make('standard'),/legacy-native-law/);
 assert.equal(h.targets['asteria-honours-arcane'].arcane.effort,6);
 assert.equal(h.targets['asteria-honours-runic'].runic.effort,4);
 assert.equal(h.targets['asteria-patron-training'].arcane.effort,12);
 assert.equal(h.targets['asteria-patron-runic-training'].runic.effort,8);
 for(const k of ['asteria-patron-training','asteria-patron-runic-training']){
  const t=h.targets[k];assert.equal(sponsoredTrainingUntil(h,'a',t),null);
  assert.equal(prepareSponsoredTraining(h,'a',t,t.arcane?.seconds??t.runic.seconds).reason,'sponsorship-access');
 }
 // These are actual registered world curricula, not fixtures installed at
 // test time. Each native planner still decides rank, reserves and proof.
 for(const [region,key,subject] of [['dravaryn','martial','flesh'],['elaris','soul','perception'],['asteria','dimensional','orientation'],['elaris','transmutation','vital'],['elaris','covenant','communication']]){
  const prefix=region+'-curriculum-'+key+'-'+subject,ordinary=h.targets[prefix],honours=h.targets[prefix+'-honours'],funded=h.targets[prefix+'-funded'],l=h[key+'Laws']['foundation-'+key];
  assert.ok(ordinary&&honours&&funded,prefix);
  for(const t of [ordinary,honours,funded]){
   assert.equal(t.location,region+'-academy');assert.equal(t[key].seconds,120);
   assert.equal(nativePreparationSeconds(key,l,t[key]),120);
   assert.deepEqual(t[key],ordinary[key]);
  }
  assert.equal(honours.affiliation.minimumStanding,5);
  assert.equal(prepareSponsoredTraining(h,'a',funded,120).reason,'sponsorship-access');
  const id=region+'-student-1',actor=h.actors[id],org=h.organisations[region+'-academy'],member=org.members[id],before=member.standing;
  assert.equal(academyCultivationEnvironment(h,id,ordinary,l,120)?.factor,2);
  member.standing=5;assert.equal(academyCultivationEnvironment(h,id,honours,l,120)?.factor,3);member.standing=before;
 }
 // Sacred education uses the existing known institution and actual shrine,
 // not an academy or permission from the deity. Resolve a genuine lesson.
 const key='hearth-instructed-liturgy',t=h.targets[key],student='power-hearth-worker',actor=h.actors[student],m=h.mysticism[student],q={actorId:student};
 assert.ok(t&&m);assert.equal(t.location,h.mysticismSites[t.mysticism.site].location);assert.equal(t.mysticism.seconds,180);
 const plain=prepareMysticism(h,q,h.targets['hearth-study-liturgy']),lesson=prepareMysticism(h,q,t);
 assert.equal(plain.reason,undefined);assert.equal(lesson.reason,undefined);
 assert.equal(lesson.gain,Math.min(h.mysticismLaws[m.law].liturgyRequirements[0],plain.gain*2));
 assert.deepEqual(lesson.trainingEnvironment,{kind:'sacred-instruction',factor:2});assert.deepEqual(lesson.action,plain.action);
 actor.attribute=100;actor.mana=100;validate(h);
 const request={...q,requestId:'real-sacred-tuition',campaignId:h.campaignId,expectedRevision:h.revision,rulesVersion:h.rulesVersion,intent:'cultivate-mysticism',targetId:key};
 const out=resolve(h,request,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.state.mysticism[student].liturgy[0],lesson.gain);
 assert.deepEqual(out.state.mysticism[student].proofs,m.proofs);
 assert.equal(out.state.mysticismRequests?.[student],h.mysticismRequests?.[student]);
 assert.equal(out.state.actors[student].mana,actor.mana-lesson.action.cost);
 assert.equal(out.state.time-h.time,180);assert.deepEqual(resolve(out.state,request,'gm').result,out.result);
 validate(out.state);
});
