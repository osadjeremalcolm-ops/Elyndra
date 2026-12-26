import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {ancestralDevelopment,nativeProgressionOptions,resolveCurrent,validate,view} from './engine.mjs';
import {feralRush,beastified} from './ancestral-gifts.mjs';
import {mortalDisciplines} from './world-inheritance.mjs';

test('Ithral keeps the Elderwood sanctuary and grows on both paths after choosing personification',()=>{
 const id='treant-ithral',region='elderwood-sanctuary',species='species-elderwood-treant';
 let s=createStartingWorld({campaignId:'heartwood',playerName:'Scribe',region:'elaris'});
 const actor=()=>s.actors[id];
 const option=kind=>ancestralDevelopment(s,id).options.find(x=>x.kind===kind);
 const request=(intent,fields)=>({requestId:'grove-'+s.revision,campaignId:s.campaignId,
  expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,...fields});
 function commit(q,principal){
  const out=resolveCurrent(s,q,principal);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  s=out.state;
  return out.result;
 }
 function refuse(q,principal){
  const out=resolveCurrent(s,q,principal);
  assert.equal(out.result.status,'rejected');
  assert.equal(out.state,s);
 }
 const act=(intent,targetId,actorId='a',principal='player')=>commit(request(intent,{actorId,targetId}),principal);
 function next(){
  const delay=actor().agency.routine.nextAt-s.time;
  if(delay>0)act('wait','wait-'+delay);
  return act('npc-turn',id,id,'world');
 }
 const enroll=k=>({[k+'Enroll']:{[id]:{law:'foundation-'+k,...(k==='runic'?{}:{talent:{group:k,disciplines:[k]}})}}});
 const register=inputs=>request('gm-register',{inputs});
 const wild=structuredClone(actor().wildlife),known=actor().knowledge.slice(),population=s.biospheres[region].populations[species];
 assert.equal(option('personify'),undefined);
 for(const path of mortalDisciplines)refuse(register(enroll(path)),'gm');
 const road='road-elderwood-return';
 refuse(request('move',{actorId:id,targetId:road}),'gm');

 // No fixtures for evolution evidence. The territorial guardian chooses
 // and pays for each native proof while the visitor waits in the capital.
 for(let i=0;i<2;i++){
  assert.ok(next().success);
  assert.equal(option('personify'),undefined);
 }
 assert.equal(next().evolution.form,'heartwood-warden');
 const {actorId,intent,targetId,seconds,stamina}=option('personify');
 assert.equal(actorId,id);
 // Adding Beastfolk labels alone cannot open a human curriculum.
 const forged=structuredClone(s);
 Object.assign(forged.actors[id].living,{race:'beastfolk',beastOrigin:species});
 assert.throws(()=>validate(forged));
 const q=request(intent,{actorId,targetId});
 refuse(q,'player');
 refuse({...q,actorId:'a'},'player');
 assert.deepEqual([seconds,stamina],[900,24]);
 const before=actor(),clock=s.time,rng=s.rng;
 const receipt=commit(q,'gm');
 assert.equal(receipt.ancestry.kind,'personify');
 assert.equal(receipt.roll,null);
 assert.equal(s.rng,rng);
 assert.equal(s.time-clock,seconds);
 assert.equal(before.living.health.stamina-actor().living.health.stamina,stamina);
 assert.equal(receipt.staminaDelta,-stamina);
 const repeated=resolveCurrent(s,q,'gm');
 assert.equal(repeated.state,s);
 assert.deepEqual(repeated.result,receipt);
 assert.equal(option('personify'),undefined);
 assert.ok(option('beastify'));
 assert.equal(actor().living.origin,'wildlife');
 assert.equal(actor().living.race,'beastfolk');
 assert.equal(actor().living.beastOrigin,species);
 assert.deepEqual(actor().wildlife,wild);
 assert.equal(actor().controller,'world');
 assert.deepEqual(actor().agency.personality,before.agency.personality);
 assert.deepEqual(actor().knowledge,known);
 assert.equal(s.biologicalForms[id].form,'heartwood-warden');
 assert.equal(s.creatureTerritories[id].location,'elderwood-clearing');
 for(const k of mortalDisciplines)assert.equal(s[k==='soul'?'souls':k]?.[id],undefined);
 validate(s);
 const missing=structuredClone(s),substitute=structuredClone(s);
 delete missing.history[q.requestId].result.ancestry;
 assert.throws(()=>validate(missing));
 substitute.actors[id].living.beastOrigin='species-tidevault-leviathan';
 assert.throws(()=>validate(substitute));

 // The second natural form must still be earned with the same body.
 assert.ok(next().success);
 assert.ok(next().success);
 assert.equal(next().evolution.form,'ancient-grovekeeper');
 assert.equal(s.biologicalForms[id].prior.form,'heartwood-warden');
 assert.equal(actor().living.race,'beastfolk');
 assert.equal(s.biospheres[region].populations[species],population);
 assert.ok(actor().mana<=s.arcaneLaws['foundation-arcane'].baseCapacity);

 // Enrolment leaves the actual costs and proofs with each discipline.
 commit(register(Object.assign({},...mortalDisciplines.map(enroll))),'gm');
 for(const k of mortalDisciplines)assert.equal(s[k==='soul'?'souls':k][id].law,'foundation-'+k);
 const exercise=nativeProgressionOptions(s,id,'gm').find(x=>x.kind==='condition'&&x.intent==='cultivate-martial');
 // Practise on a separate continuation of this exact paid journey.
 // Instinct cannot direct the character or grant mastery by waiting.
 const branch=s;
 const choose=kind=>act('attempt',option(kind).targetId,id,'gm');
 for(const [i,rush] of [90,45,15].entries()){
  const activated=choose('beastify');
  assert.equal(activated.staminaDelta,-12);
  assert.equal(feralRush(s,id),rush);
  assert.equal(beastified(s,id),true);
  const blocked=request(exercise.intent,{actorId:id,targetId:exercise.targetId});
  assert.equal(resolveCurrent(s,blocked,'gm').result.reason,'beast-control');
  assert.equal(choose('temper').ancestry.control,i+1);
  assert.equal(feralRush(s,id),0);
  assert.equal(option('temper'),undefined);
  choose('recede');
  assert.equal(beastified(s,id),false);
 }
 choose('beastify');
 assert.equal(feralRush(s,id),0);
 assert.equal(option('temper'),undefined);
 assert.ok(nativeProgressionOptions(s,id,'gm').some(x=>x.kind==='condition'));
 assert.equal(s.biologicalForms[id].form,'ancient-grovekeeper');
 validate(JSON.parse(JSON.stringify(s)));
 s=branch;
 const work=act(exercise.intent,exercise.targetId,id,'gm');
 assert.ok(work.cultivation.trainingDelta>0&&work.staminaDelta<0);

 // The same keeper can still grant a passage, revoke it on assault and
 // answer using the newly earned natural ability on its own cooldown.
 act('attempt','notice-elderwood');
 act('move','road-elderwood');
 act('interact','greet-'+id);
 const grant=act('interact','request-elderwood-survey-conduct');
 assert.equal(grant.creaturePassage.creature,id);
 const passage=()=>view(s,'a','player').creatureTerritories.find(x=>x.creature===id);
 assert.equal(passage().safeConduct,true);
 act('attempt','elderwood-strike');
 assert.equal(passage().safeConduct,false);
 const attack='elderwood-ability-ancient-grovekeeper-a',mana=actor().mana;
 const answer=act('attempt',attack,id,'gm');
 assert.equal(answer.evolvedAbility.form,'ancient-grovekeeper');
 assert.equal(mana-actor().mana,s.targets[attack].context.cost);
 assert.ok(answer.evolvedAbility.readyAt>s.time);
 refuse(request('attempt',{actorId:id,targetId:attack}),'gm');
 // The same road now permits an independent visit. The sanctuary stays
 // at home, and the visitor studies at the capital's existing Soul site.
 const visit=act('move',road,id,'gm');
 assert.equal(visit.movement.to,'elaris-capital');
 assert.equal(visit.movement.relocation,undefined);
 assert.equal(actor().location,'elaris-capital');
 assert.equal(actor().wildlife.region,region);
 assert.equal(s.creatureTerritories[id].location,'elderwood-clearing');
 assert.equal(s.biospheres[region].populations[species],population);
 const awakening=act('cultivate-soul','elaris-soul-awaken',id,'gm');
 assert.ok(awakening.success&&awakening.elapsed>0);
 assert.equal(awakening.soulCultivation.kind,'awaken');
 validate(JSON.parse(JSON.stringify(s)));
});
