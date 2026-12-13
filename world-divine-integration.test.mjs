import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveWithinTime,validate,view,nativeProgressionOptions} from './engine.mjs';
import {incomeRate} from './patronage.mjs';
import {prepareMysticism} from './mysticism.mjs';
const fresh=creation=>createStartingWorld({campaignId:'divine-integration',playerName:'Mira',region:'valedorn',...(creation?{creation}:{})});
const q=(s,intent,targetId,actorId='a')=>({requestId:'div-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
test('normal world activates all existing divine refinement laws without granting new powers or income',()=>{
 const s=fresh(),g=s.divineFirmamentLaws['foundation-godhood'],m=s.mysticismLaws['foundation-mysticism'];
 assert.equal(g.maxRank,16);assert.equal(g.refinementLaw.version,1);assert.ok(g.identity&&g.apex);
 assert.equal(m.maxConsecration,18);assert.equal(m.refinementLaw.version,1);assert.ok(m.identity&&m.infrastructure&&m.transcendent);
 for(const id of ['deity-hearth','deity-stars','deity-tides','thornefield-patron','dravenhart-patron']){
  assert.equal(s.divineFirmaments[id].proofs.length,0);assert.equal(s.divineFirmaments[id].deu,0);
  assert.equal(s.divinities[id].dp,0);assert.equal(s.patronages[id].refinement,true);assert.equal(incomeRate(s,id).total,0);
  assert.equal(s.actors[id].living.development.potential.filter(x=>x.group.startsWith('godhood-')).length,9);
 }
 assert.equal(s.mysticism['power-hearth-worker'].proofs.length,0);assert.equal(s.mysticism['power-hearth-worker'].charge,0);validate(s);
});
test('mortal sacred enrollment starts uninitiated and requires actual independently approved communion',()=>{
 let s=fresh({origin:'commoner',discipline:'mysticism'});
 s.actors.a.attribute=100;
 const act=(intent,targetId,actorId='a')=>{const r=resolve(s,q(s,intent,targetId,actorId),actorId==='a'?'player':'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;};
 const step=(target)=>{const r=act('cultivate-mysticism',target);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));};
 const initial=view(s,'a','player').mysticism;assert.equal(initial.consecration.number,0);assert.equal(initial.charge.capacity,0);assert.equal(initial.aptitudes,undefined);
 assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 const reveal={requestId:'div-site-fact',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-sacred-site-hearth']}};
 const r=resolve(s,reveal,'gm');assert.equal(r.result.status,'committed');s=r.state;
 step('hearth-assess-sacred');assert.equal(Object.keys(view(s,'a','player').mysticism.aptitudes).length,6);
 const fundMana=need=>{for(let i=0;s.actors.a.mana<need;i++){assert.ok(i<100);const before=s.actors.a.mana,z=act('rest','mana-rest-valedorn-capital');assert.equal(z.status,'committed',JSON.stringify(z));assert.ok(s.actors.a.mana>before);}};
 const liturgy=()=>{
  const targetId='hearth-study-liturgy',r=s.mysticism.a.proofs.length,l=s.mysticismLaws[s.mysticism.a.law];
  for(let i=0;(s.mysticism.a.liturgy?.[r]??0)<l.liturgyRequirements[r];i++){
   assert.ok(i<10000);const p=prepareMysticism(s,{actorId:'a'},s.targets[targetId]);assert.equal(p.reason,undefined);
   fundMana(p.action.cost);
   const before=s.mysticism.a.liturgy?.[r]??0,request={...q(s,'cultivate-mysticism',targetId),inputs:{sustainedSessions:100}};
   const out=resolveWithinTime(s,request,'player',s.time+100*p.action.seconds,true);
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);assert.ok(s.mysticism.a.liturgy[r]>before);
  }
  fundMana(30);
 };
 const minimum=()=>view(s,'a','player').mysticism.breakthroughCharge?.minimum??0;
 const prepareCharge=(need,target='hearth-pilgrim-prepare')=>{
  assert.ok(need<=view(s,'a','player').mysticism.charge.capacity);
  for(let i=0;s.mysticism.a.charge<need;i++){
   assert.ok(i<1000);const p=prepareMysticism(s,{actorId:'a'},s.targets[target]);assert.equal(p.reason,undefined);fundMana(p.action.cost);
   const before=s.mysticism.a.charge;step(target);assert.ok(s.mysticism.a.charge>before);
  }
  fundMana(30);
 };
 liturgy();
 step('hearth-petition-communion');assert.equal(s.mysticismRequests.a.status,'pending');assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 // Isolate the already registered answer goal to test its real NPC transaction.
 // The fixture does not change the request, grant consent, or issue a deity action directly.
 const deity='deity-hearth';s.actors[deity].agency.goals=s.actors[deity].agency.goals.filter(x=>x.id==='answer-player');s.actors[deity].agency.routine.nextAt=0;
 const answer=act('npc-turn',deity,deity);assert.equal(answer.status,'committed',JSON.stringify(answer));assert.equal(answer.npcAction.targetId,'hearth-answer-player');assert.equal(s.mysticismRequests.a.status,'approved');
 step('hearth-commune');assert.equal(s.mysticism.a.proofs.length,1);assert.equal(s.mysticism.a.patron,deity);assert.equal(s.mysticismRequests.a.status,'spent');
 liturgy();step('hearth-consecrate');assert.equal(s.mysticism.a.proofs.length,2);assert.equal(s.mysticism.a.charge,0);
 const mana=s.actors.a.mana;step('hearth-prepare-rite');assert.ok(s.mysticism.a.charge>0);assert.equal(s.actors.a.mana,mana-2);
 assert.equal(act('cultivate-mysticism','hearth-benediction').status,'rejected');
 liturgy();prepareCharge(Math.max(4,minimum()));
 step('hearth-petition-benediction');assert.equal(s.mysticismRequests.a.status,'pending');
 const second=act('npc-turn',deity,deity);assert.equal(second.status,'committed',JSON.stringify(second));assert.equal(s.mysticismRequests.a.status,'approved');
 const charge=s.mysticism.a.charge,cost=prepareMysticism(s,{actorId:'a'},s.targets['hearth-benediction']).charge,request=q(s,'cultivate-mysticism','hearth-benediction');
 const blessing=resolve(s,request,'player');assert.equal(blessing.result.success,true,JSON.stringify(blessing.result));s=blessing.state;validate(s);
 assert.equal(s.mysticism.a.proofs.length,3);assert.equal(s.mysticism.a.charge,charge-cost);assert.equal(s.mysticismBlessings.a.status,'ready');assert.deepEqual(resolve(s,request,'player').result,blessing.result);
 const prefix='hearth-pilgrim-',worker='power-hearth-worker',m=()=>s.mysticism.a;
 const sacred=id=>step(prefix+id),fill=need=>prepareCharge(need);
 const approve=purpose=>{sacred('petition-'+purpose);const z=act('npc-turn',deity,deity);assert.equal(z.status,'committed',JSON.stringify(z));assert.equal(s.mysticismRequests.a.status,'approved');};
 const attempt=id=>{const z=act('attempt',prefix+id);assert.equal(z.status,'committed',JSON.stringify(z));assert.equal(z.success,true,JSON.stringify(z));return z;};
 attempt('blessing-work');assert.equal(s.mysticismBlessings.a.status,'spent');
 liturgy();fill(Math.max(10,minimum()));approve('intercession');sacred('offer-intercession');assert.equal(m().proofs.length,3);
 assert.equal(act('cultivate-mysticism',prefix+'accept-intercession').status,'rejected');
 // Test harness isolates the already authored recipient decision goal;
 // neither the offer nor acceptance is inserted into state.
 s.actors[worker].agency.goals=s.actors[worker].agency.goals.filter(x=>x.targetId===prefix+'accept-intercession');s.actors[worker].agency.routine.nextAt=0;
 const priorHealth=structuredClone(s.actors.a.living.health),priorRecipient=structuredClone(s.actors[worker].living.health);
 const consentRequest=q(s,'npc-turn',worker,worker),consent=act('npc-turn',worker,worker);assert.equal(consent.status,'committed',JSON.stringify(consent));assert.equal(consent.npcAction.targetId,prefix+'accept-intercession');assert.equal(m().proofs.length,4);
 const growth=s.actors.a.living.health;
 // The independently accepted fourth proof now carries the calibrated bodily tolerance.
 assert.equal(growth.maxHp-priorHealth.maxHp,617);assert.equal(growth.hp-priorHealth.hp,617);
 assert.equal(growth.maxStamina-priorHealth.maxStamina,430);assert.equal(growth.stamina,priorHealth.stamina);
 assert.deepEqual(s.actors[worker].living.health,priorRecipient);
 assert.deepEqual(consent.mysticism.embodiedGrowth,{actorId:'a',maxStaminaDelta:430,maxHpDelta:617});
 assert.deepEqual(resolve(s,consentRequest,'world'),{state:s,result:consent});
 liturgy();fill(Math.max(10,minimum()));approve('vessel');sacred('vessel');assert.equal(m().proofs.length,5);
 liturgy();fill(Math.max(24,minimum()));approve('manifestation');sacred('manifest');assert.equal(m().proofs.length,6);
 // A long period of study may expire the prior manifestation; renewal
 // requires a fresh approval and payment, not artificial extension.
 const renew=()=>{
  if(m().manifestation.until>s.time&&m().manifestation.remaining>0){const option=nativeProgressionOptions(s,'a','player').find(o=>o.kind==='dismiss-manifestation');assert.ok(option);step(option.targetId);}
  approve('manifestation');sacred('manifest');
 };
 liturgy();fill(Math.min(view(s,'a','player').mysticism.charge.capacity,minimum()+24));renew();
 const uses=m().manifestation.remaining;approve('legate');attempt('legate-work');assert.equal(m().proofs.length,7);assert.equal(m().manifestation.remaining,uses-1);
 liturgy();fill(Math.min(view(s,'a','player').mysticism.charge.capacity,Math.max(12,minimum())+24));renew();
 approve('sanctification');sacred('sanctify');assert.equal(m().proofs.length,8);
 const shared=m().sanctification.remaining;attempt('sanctified-work');assert.equal(m().sanctification.remaining,shared-1);validate(s);
 // Expired permissions and manifestations cannot create an unapproved renewal.
 s.time=Math.max(s.time,m().sanctification.until,m().manifestation.until)+1;validate(s);
 fill(Math.min(view(s,'a','player').mysticism.charge.capacity,40));assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='manifest'||x.kind==='sanctify'));
 approve('manifestation');const before=JSON.stringify(s),option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='manifest');assert.ok(option);assert.equal(JSON.stringify(s),before);
 const pre=m().charge;step(option.targetId);assert.ok(m().charge<pre);assert.equal(s.mysticismRequests.a.status,'spent');assert.equal(m().proofs.length,8);
 approve('sanctification');const sanctify=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='sanctify');assert.ok(sanctify);const remaining=m().manifestation.remaining;step(sanctify.targetId);assert.equal(m().manifestation.remaining,remaining-1);assert.equal(s.mysticismRequests.a.status,'spent');assert.equal(m().proofs.length,8);validate(s);
});

test('higher sacred opportunities are real mission definitions without seeded charge, approval, injury or treasury expenditure',()=>{
 const s=fresh({origin:'commoner',discipline:'mysticism'});validate(s);
 for(const slug of ['hearth','stars','tides']){
  const p=slug+'-pilgrim-',site='sacred-site-'+slug,patient='power-'+slug+'-worker';
  assert.equal(s.targets[p+'petition-legate'].mysticism.mission,p+'legate-work');
  assert.equal(s.targets[p+'ministry'].mysticism.patient,patient);
  assert.equal(s.targets[p+'ministry'].mysticism.organisation,'power-'+slug);
  assert.equal(s.targets[p+'mandate-work'].mysticismUse.site,site);
  assert.equal(s.targets[p+'link-sanctum'].mysticism.destination,site+'-chapel');
  assert.equal(s.mysticismSites[site+'-chapel'].patron,'deity-'+slug);
  assert.equal(s.targets[p+'accept-concord'].location,slug+'-quiet-chapel');
  assert.equal(s.targets[p+'seal-theophany'].location,'divine-heavens');
  assert.equal(s.mysticismTemples[site].charter,undefined);
  assert.equal(s.mysticismTemples[site].credential.qualification,'ritual-service-competency');
  assert.ok(s.actors[patient].agency.goals.some(x=>x.targetId===p+'accept-miracle'));
  assert.ok(s.actors['power-'+slug+'-leader'].agency.goals.some(x=>x.targetId===p+'approve-ministry'));
 }
 assert.equal(s.mysticism.a.proofs.length,0);assert.equal(s.mysticism.a.charge,0);assert.equal(s.mysticismRequests?.a,undefined);
 for(const key of ['vessel','manifest','sanctify','miracle','domain','ministry'])assert.equal(resolve(s,q(s,'cultivate-mysticism','hearth-pilgrim-'+key),'player').result.status,'rejected');
});

test('higher divine curricula use existing gods and bounded wells without pre-granted authority',()=>{
 const s=fresh(),realm='divine-heavens',outer='divine-heavens-outskirts';validate(s);
 assert.equal(s.divineEssenceSources['essence-heavens-deep'].remaining,10000000000000);
 assert.equal(s.divineEssenceSources['essence-heavens-outskirts'].location,outer);
 assert.equal(s.divineFirmaments['custodian-hearth'].proofs.length,0);
 assert.equal(s.divineDomains['domain-hearth-threshold'].concept,s.divineDomains['domain-hearth'].concept);
 for(const slug of ['hearth','stars','tides']){
  const god='deity-'+slug,p='firmament-'+god+'-',domain='domain-'+slug;
  assert.equal(s.divineDomains[domain+'-outer'].concept,s.divineDomains[domain].concept);
  assert.equal(s.divineDomains[domain+'-threshold'].concept,s.divineDomains[domain].concept);
  assert.equal(s.divineFirmaments['custodian-'+slug].proofs.length,0);
  assert.equal(s.targets[p+'opposition'].godhood.rival,'custodian-'+slug);
  assert.ok(s.actors[god].agency.goals.some(g=>g.targetId===p+'opposition'));
  assert.ok(s.actors['custodian-'+slug].agency.goals.some(g=>g.targetId==='firmament-custodian-'+slug+'-opposition'));
  assert.equal(s.divineDomains[domain+'-outer'].location,outer);
  assert.equal(s.targets[p+'reservoir'].godhood.subject,domain);
  assert.equal(s.targets[p+'personal-law'].godhoodUse.domain,domain+'-outer');
  assert.equal(s.divineFirmaments[god].reservoir,undefined);assert.equal(s.divineFirmaments[god].kingdom,undefined);
 }
 assert.equal(s.targets['road-divine-outskirts'].location,realm);
 assert.equal(resolve(s,q(s,'cultivate-godhood','firmament-deity-hearth-reservoir'),'player').result.status,'rejected');
});
