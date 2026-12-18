import {patternPracticeRequired,runicOrderStudy} from './runic-refinement.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveWithinTime,validate,view} from './engine.mjs';
import {prepareRunicUse} from './runic.mjs';
import {nativeOffense} from './combat-offense.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-world-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},npc(actorId){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;},learn(facts){const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},train(intent,targetId){
 const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,inputs:{sustainedSessions:1000}};
 const r=resolveWithinTime(s,q,'player',s.time+30*86400,true);
 if(r.result.status==='rejected'&&['sustained-not-safe','period-not-quiet','period-boundary'].includes(r.result.reason))return this.step(intent,targetId);
 assert.equal(r.result.status,'committed',JSON.stringify({targetId,result:r.result}));assert.equal(r.result.success,true,JSON.stringify(r.result));assert.ok(r.result.sustained?.sessions>=1);
 s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);return r.result;
 },step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
function earnRunicV(){
 const s=fresh('runic');
 // The full-world journey exercises paid construction and independently accepted
 // transfers, not a lifetime of repeated pattern practice. Select coherent SS
 // aptitude and the existing congenital precision gift before any attainment.
 const d=s.actors.a.living.development,trait='heavens-inscription-hand';for(const g of d.potential)if(g.disciplines.includes('runic')||g.group.startsWith('runic-'))g.profile='SS';
 const def=s.inheritanceCatalog[trait];assert.equal(def.grade,'supreme');if(!d.ancestry.lineages.includes(def.lineage))d.ancestry.lineages.push(def.lineage);if(!d.constitutions.some(c=>c.id===trait))d.constitutions.push({id:trait,nativeLaw:def.nativeLaw,origin:'inherited',lineage:def.lineage,expression:'dormant'});validate(s);
 // Ordinary money only; no native rank, pattern, material, glyph or energy is pre-seeded.
 s.economy.balances.a=120;
 const h=harness(s),m=()=>h.state.runic.a,l=s.runicLaws['foundation-runic'];
 const rest=()=>{while(h.state.actors.a.mana<60)h.step('rest','mana-rest-asteria-capital');};
 const step=(k,batch=false)=>{rest();return h[batch?'train':'step']('cultivate-runic','continental-runic-'+k);};
 const study=(key,glyph)=>{while((m().study[glyph]??0)<l.glyphs[glyph].study)step(key,true);};
 study('warm','thermal-warm');
 for(let i=1;i<=5;i++){
  if(i===2)study('precision','precision-1');if(i===3)study('light','light-illuminate');if(i===5)study('reinforcement','reinforcement-1');
  const pattern='continental-warm-pattern-'+i,site='continental-inscription-bench-'+i;
  assert.equal(h.act('cultivate-runic','continental-runic-order-'+i).status,'rejected');
  h.step('buy','buy-continental-plate');if(i>=4)h.step('buy','buy-continental-core');
  step('draft-'+i);while(m().patterns[pattern]<patternPracticeRequired(l,h.state.runicPatterns[pattern]))step('practice-'+i,true);
  step('inscribe-'+i);assert.equal(h.state.runicArtifacts[site].proven,false);
  if(i>=4){assert.equal(h.state.goods.stocks.a['continental-inscription-core'],undefined);assert.equal(h.act('attempt','continental-runic-prove-'+i).status,'rejected');step('charge-'+i);}
  rest();h.step('attempt','continental-runic-prove-'+i);step('order-'+i);assert.equal(m().order,i);
 }
 return h;
}

test('Runic practitioner earns Orders VI–XVI using actual repair, accepted transfer, routed charge, delegated construct, realm relay and unified authority',async ctx=>{
 const h=earnRunicV(),m=()=>h.state.runic.a,l=h.state.runicLaws['foundation-runic'],p='continental-runic-',ap='runic-apex-',coreId='continental-inscription-core',recipient='guild-artificers-leader';
 const rest=n=>{for(let i=0;h.state.actors.a.mana<n&&i<5;i++)h.step('rest','mana-rest-'+h.state.actors.a.location);assert.ok(h.state.actors.a.mana>=n,'ordinary recovery funds the paid action');};
 const step=(k,batch=false)=>{rest(90);return h[batch?'train':'step']('cultivate-runic',p+k);},cast=k=>h.step('attempt',p+k);
 const apex=(k,batch=false)=>{rest(90);return h[batch?'train':'step']('cultivate-runic',ap+k);},use=k=>h.step('attempt',ap+k);
 const buy=powered=>{h.step('buy','buy-continental-plate');if(powered)h.step('buy','buy-continental-core');};
 const order=n=>{assert.equal(h.act('cultivate-runic',n<=10?p+'order-'+n:ap+'order-'+n).status,'rejected','proof not yet earned '+n);};
 const advance=n=>{
  const glyph=runicOrderStudy(l,n);
  if(glyph){
   assert.equal(h.act('cultivate-runic',(n<=10?p:ap)+'order-'+n).status,'rejected','Order glyph not mastered');
   while((m().study[glyph]??0)<l.glyphs[glyph].study)apex('study-order-'+n,true);
  }
  if(n<=10)step('order-'+n);else apex('order-'+n);assert.equal(m().order,n);
 };
 const artifacts=()=>h.state.runicArtifacts;
 order(6);buy(false);step('repair-1');advance(6);
 buy(true);step('build-portable');step('charge-portable');cast('prove-portable');
 const portable='continental-runic-site-portable';order(7);step('offer-portable');
 assert.equal(artifacts()[portable].owner,'a');assert.equal(artifacts()[portable].offer,recipient);
 const portableCharge=artifacts()[portable].charge;
 const accepted=h.npc(recipient);assert.equal(accepted.npcAction.targetId,p+'accept-portable');assert.equal(artifacts()[portable].owner,recipient);assert.equal(artifacts()[portable].creator,'a');assert.equal(artifacts()[portable].charge,portableCharge);
 advance(7);
 const donor='continental-inscription-bench-4',receiver='continental-inscription-bench-5',sum=ids=>ids.reduce((n,id)=>n+artifacts()[id].charge,0);
 order(8);step('link-benches');step('charge-4');const sumBefore=sum([donor,receiver]);step('transfer-benches');assert.equal(sum([donor,receiver]),sumBefore);cast('prove-network');assert.ok(sum([donor,receiver])<sumBefore);advance(8);
 const build=(key,powered)=>{const pattern='continental-runic-pattern-'+key;for(const glyph of h.state.runicPatterns[pattern].glyphs)while((m().study[glyph]??0)<l.glyphs[glyph].study)step('study-'+glyph,true);buy(powered);step('draft-'+key);while(m().patterns[pattern]<patternPracticeRequired(l,h.state.runicPatterns[pattern]))step('practice-'+key,true);step('build-'+key);};
 order(9);build('extended',false);rest(90);h.step('move','road-runic-annex');cast('prove-extended');assert.equal(h.state.actors.a.location,'continental-runic-annex');h.step('move','road-runic-annex-return');advance(9);
 order(10);build('expanded',true);
 const expanded='continental-runic-site-expanded',baseCapacity=l.cores[coreId].capacity;
 // The refinement law increases the actual core capacity. Pay for every
 // increment instead of assuming a hard-coded unrefined capacity of 80.
 while(artifacts()[expanded].charge+90<=baseCapacity)step('charge-expanded');
 while(artifacts()[expanded].charge<=baseCapacity)step('charge-expanded-increment');
 assert.ok(artifacts()[expanded].charge>baseCapacity);assert.ok(artifacts()[expanded].expanded);
 cast('prove-expanded');step('link-expanded');step('charge-4');cast('prove-expanded-network');advance(10);
 // A real source, middle and receiving artifact, all owned by the actor.
 order(11);buy(true);apex('build-source');apex('charge-source');use('prove-source');apex('link-source');
 const source='continental-runic-apex-source',chain=[expanded,donor,source],beforeRoute=sum(chain),integrity=chain.map(id=>artifacts()[id].integrity);
 // Spend enough charge to leave room for the 10-unit routed transfer if
 // the preceding proof used less energy because of native aptitude.
 // Expanded pattern already spent ordinary warm use before the link.
 const routed=apex('route');assert.deepEqual(routed.runicCultivation.path,chain);assert.equal(sum(chain),beforeRoute);chain.forEach((id,i)=>assert.equal(artifacts()[id].integrity,integrity[i]-1));advance(11);
 order(12);step('charge-4');const array=use('array');assert.equal(array.runeUse.charges.length,2);advance(12);
 // Exercise the actual earned coordinated array in a disposable combat
 // branch. Ordinary routed charge is not a second activated inscription.
 {
  let duel=structuredClone(h.state);duel.actors.a.attribute=1000;
  const original=duel.targets[ap+'array'],make=(site,array=false)=>({...structuredClone(original),progress:0,context:{...original.context,dc:1,uses:1},runicUse:{site,application:'warm',...(array?{array:true}:{})},combat:{kind:'strike',damageKind:'magical',scaling:'native',opponent:recipient,damage:10}});
  duel.targets.arrayContact=make(expanded,true);
  const output=(state,target)=>{
   const plan=prepareRunicUse(state,{actorId:'a'},target);assert.ok(!plan.reason,JSON.stringify(plan));
   const result=nativeOffense(state,'a',target,{runicUse:plan});assert.ok(!result.reason);return result.potentialDamage;
  };
  for(let i=0;i<6;i++)duel.targets['donorWear-'+i]={...structuredClone(original),progress:0,context:{...original.context,dc:1,uses:1},runicUse:{site:donor,application:'warm'}};
  validate(duel);
  const before=output(duel,duel.targets.arrayContact),primary=output(duel,make(expanded)),secondary=output(duel,make(donor));
  assert.ok(before>primary&&before>secondary);
  const request=(state,targetId)=>({requestId:'array-calibration-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent:'attempt',targetId});
  const req=request(duel,'arrayContact'),hit=resolve(duel,req,'player');
  assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
  assert.equal(hit.result.combat.impact.output,before);assert.equal(hit.result.elapsed,2);
  assert.equal(hit.result.runeUse.charges.length,2);
  for(const debit of hit.result.runeUse.charges){
   assert.equal(hit.state.runicArtifacts[debit.site].charge,duel.runicArtifacts[debit.site].charge+debit.chargeDelta);
   assert.equal(hit.state.runicArtifacts[debit.site].integrity,duel.runicArtifacts[debit.site].integrity+debit.integrityDelta);
  }
  validate(hit.state);assert.deepEqual(resolve(hit.state,req,'player'),hit);
  const primaryOpening=structuredClone(duel.runicArtifacts[expanded]),donorOpening=structuredClone(duel.runicArtifacts[donor]);
  for(let i=0;i<6;i++){
   const r=resolve(duel,request(duel,'donorWear-'+i),'player');
   assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);duel=r.state;
  }
  validate(duel);assert.deepEqual(duel.runicArtifacts[expanded],primaryOpening);
  assert.ok(duel.runicArtifacts[donor].integrity<donorOpening.integrity);
  const worn=output(duel,duel.targets.arrayContact);
  assert.ok(worn<before&&worn>primary,'array contribution follows actual secondary wear');
  ctx.diagnostic('Earned Runic XII array combat '+JSON.stringify({primary,secondary,array:before,worn,charges:hit.result.runeUse.charges}));
 }
 order(13);apex('commission');order(13);
 const oldCharge=artifacts()[expanded].charge,npcMana=h.state.actors[recipient].mana,operated=h.npc(recipient);
 assert.equal(operated.npcAction.targetId,ap+'operate');assert.equal(h.state.actors[recipient].mana,npcMana);assert.ok(artifacts()[expanded].charge<oldCharge);assert.ok(artifacts()[expanded].apex.construct);advance(13);
 // Both realm endpoints are constructed from purchased components and
 // actually powered. Travel is real; the later relay observation is not.
 order(14);buy(true);buy(true);h.step('move','road-runic-annex');h.step('attempt','runic-map-relay');
 apex('build-anchor');apex('charge-anchor');use('prove-anchor');
 h.step('move','road-runic-relay');apex('build-remote');apex('charge-remote');use('prove-remote');h.step('move','road-runic-relay-return');
 apex('link-realm');const anchor='continental-runic-apex-anchor',remote='continental-runic-apex-remote',preRelay=sum([anchor,remote]);
 const relay=use('relay');assert.equal(h.state.actors.a.location,'continental-runic-annex');assert.ok(h.state.actors.a.knowledge.includes('fact-runic-relay-observation'));assert.ok(artifacts()[anchor].apex.realmUsed);assert.ok(sum([anchor,remote])<preRelay);
 h.step('move','road-runic-annex-return');advance(14);
 order(15);rest(90);apex('authority');
 // Avoid a 30-minute rest between this timed activation and application.
 const authority=use('authority-use');assert.ok(artifacts()[expanded].apex.authorityUsed);advance(15);
 order(16);while((m().study['light-dim']??0)<l.glyphs['light-dim'].study)apex('study-dim',true);buy(true);apex('draft-unified');
 const pat='continental-runic-unified-pattern';while(m().patterns[pat]<patternPracticeRequired(l,h.state.runicPatterns[pat]))apex('practice-unified',true);
 apex('build-unified');apex('charge-unified');use('prove-unified');apex('link-unified');apex('authority-unified');
 const final=use('unified'),finalSite='continental-runic-apex-unified';assert.equal(final.runeUse.charges.length,2);assert.ok(artifacts()[finalSite].apex.unified);advance(16);
 assert.equal(m().order,16);
 // The earned Order XVI body uses 5120 scale, the current growth cap of eight and mature Runic tolerance of five.
 assert.equal(h.state.actors.a.living.health.maxHp,100+25*(5120-1)*8*5);
 // Real fresh funding and authority for the completed design, after the
 // advancement action has allowed the original finite authority to expire.
 apex('charge-unified');apex('authority-unified');
 {
  const {currentApexSetup,apexReady,renewWorld,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
  let mage=renewWorld(apexReady(20,currentApexSetup()));mage=arcFill(arcStep(arcStep(mage,'unity'),'circle-20'));
  const s=structuredClone(h.state),loc=s.actors.a.location,site=finalSite,donor=s.runicArtifacts[site].donor;
  for(const [id,e] of Object.entries(mage.world.entities))if(!s.world.entities[id])s.world.entities[id]={...e,revision:0};
  for(const [id,f] of Object.entries(mage.world.facts))if(!s.world.facts[id])s.world.facts[id]={...f,revision:0};
  Object.assign(s.arcaneLaws,mage.arcaneLaws);Object.assign(s.arcaneSpells,mage.arcaneSpells);
  s.actors.mage={...structuredClone(mage.actors.a),controller:'defender',attribute:1000,location:loc};s.arcane.mage=structuredClone(mage.arcane.a);
  for(const id of ['a','mage'])s.actors[id].living.health.stamina=s.actors[id].living.health.maxStamina;
  s.actors.a.attribute=1000;
  const source=s.targets[ap+'unified'],make=u=>({...structuredClone(source),progress:0,context:{...source.context,dc:1,uses:1},runicUse:u,combat:{kind:'strike',opponent:'mage',damage:1,damageKind:'magical',scaling:'native'}});
  s.targets.direct16=make({site,application:'warm'});s.targets.unified16=make(source.runicUse);
  s.targets.guard16={...make(source.runicUse),combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
  s.targets.reply16={location:loc,progress:0,context:{actorId:'mage',description:'Paid native arcane attack',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',investment:3},arcaneUse:{spell:'spell-20',application:'heat'}};
  validate(s);
  const req=(n,id,who,intent='attempt')=>({requestId:'runic16-cross-'+n.revision+'-'+id,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:who,intent,targetId:id});
  const go=(n,id,who='a',intent='attempt')=>{const q=req(n,id,who,intent),r=resolve(n,q,n.actors[who].controller);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.deepEqual(resolve(r.state,q,n.actors[who].controller),r);return r;};
  // Isolate delivered output, not comparative accuracy or an asserted win.
  const attack=structuredClone(s);attack.actors.a.attribute=2000;
  const direct=go(attack,'direct16'),unified=go(attack,'unified16');
  assert.ok(direct.result.combat.damage>0);
  assert.ok(unified.result.combat.damage>1000000&&unified.result.combat.damage>direct.result.combat.damage);
  assert.equal(unified.result.runeUse.charges.length,2);
  for(const debit of unified.result.runeUse.charges){
   assert.equal(unified.state.runicArtifacts[debit.site].charge,s.runicArtifacts[debit.site].charge+debit.chargeDelta);
   assert.equal(unified.state.runicArtifacts[debit.site].integrity,s.runicArtifacts[debit.site].integrity+debit.integrityDelta);
  }
  const defend=structuredClone(s);defend.actors.mage.attribute=2000;
  const reply=go(defend,'reply16','mage'),ward=go(defend,'guard16'),guarded=go(ward.state,'reply16','mage');
  assert.ok(reply.result.combat.damage>1000000);
  assert.ok(reply.state.actors.a.living.health.hp>0);
  assert.ok(guarded.result.combat.counter.absorbed>0);
  assert.ok(guarded.result.combat.damage<reply.result.combat.damage);
  assert.ok(guarded.state.actors.a.living.health.hp>0);
  assert.equal(guarded.state.actors.a.combatGuard,undefined);
  assert.deepEqual(guarded.state.runicArtifacts[site],ward.state.runicArtifacts[site]);
  assert.deepEqual(guarded.state.runicArtifacts[donor],ward.state.runicArtifacts[donor]);
  const dry=structuredClone(attack);dry.runicArtifacts[site].charge=0;validate(dry);
  assert.equal(resolve(dry,req(dry,'unified16','a'),'player').result.reason,'runic-capability');
  // An actual finite authority can support maintenance between contacts.
  // This branch controls landed accuracy and does not claim a duel result.
  const {prepareRunic}=await import('./runic.mjs');
  let sustained=go(attack,'buy-continental-plate','a','buy').state;
  const start=sustained.time,openingMana=sustained.actors.a.mana,openingStock=sustained.goods.stocks.a['continental-inscription-plate'];
  for(let j=0;j<4;j++)sustained.targets['burst-'+j]=structuredClone(sustained.targets.unified16);
  sustained.targets.recharge16={...structuredClone(sustained.targets[ap+'charge-unified']),runic:{...sustained.targets[ap+'charge-unified'].runic,amount:20}};
  const records=[];
  for(let j=0;j<3;j++){const out=go(sustained,'burst-'+j);sustained=out.state;records.push(out.result.combat.damage);}
  assert.equal(sustained.runicArtifacts[site].charge,14);
  assert.equal(resolve(sustained,req(sustained,'burst-3','a'),'player').result.reason,'runic-capability');
  const recharge=sustained.targets.recharge16,repair=sustained.targets[ap+'repair-unified'];
  const expired=structuredClone(sustained);expired.time=expired.runicArtifacts[site].apex.authority.until;
  assert.equal(prepareRunic(expired,{actorId:'a'},recharge).action.seconds,120);
  assert.equal(prepareRunic(expired,{actorId:'a'},repair).action.seconds,120);
  const unfunded=structuredClone(sustained);unfunded.actors.a.mana=19;
  assert.equal(resolve(unfunded,req(unfunded,'recharge16','a','cultivate-runic'),'player').result.reason,'resource');
  const noPlate=structuredClone(sustained);delete noPlate.goods.stocks.a['continental-inscription-plate'];
  assert.equal(prepareRunic(noPlate,{actorId:'a'},repair).reason,'materials-or-tools');
  const donorBefore=structuredClone(sustained.runicArtifacts[donor]),integrity=sustained.runicArtifacts[site].integrity;
  const replenished=go(sustained,'recharge16','a','cultivate-runic');assert.equal(replenished.result.elapsed,8);assert.equal(replenished.result.manaDelta,-20);assert.equal(replenished.state.runicArtifacts[site].charge,34);
  const repaired=go(replenished.state,ap+'repair-unified','a','cultivate-runic');assert.equal(repaired.result.elapsed,8);assert.equal(repaired.result.manaDelta,-2);assert.equal(repaired.state.runicArtifacts[site].integrity,integrity+5);
  assert.deepEqual(repaired.state.runicArtifacts[donor],donorBefore);assert.equal(repaired.state.goods.stocks.a['continental-inscription-plate']??0,openingStock-1);
  assert.equal(repaired.state.actors.a.mana,openingMana-22);
  const fourth=go(repaired.state,'burst-3');assert.ok(fourth.result.combat.damage>0);
  assert.equal(fourth.state.time-start,24);assert.equal(fourth.state.runicArtifacts[site].charge,16);
  assert.ok(fourth.state.runicArtifacts[site].apex.authority.until>fourth.state.time);
  records.push(fourth.result.combat.damage);ctx.diagnostic('Unified maintenance contact sequence '+JSON.stringify({elapsed:24,damage:records,charge:fourth.state.runicArtifacts[site].charge}));
  ctx.diagnostic('Earned Order XVI cross contact '+JSON.stringify({hp:s.actors.a.living.health.maxHp,direct:direct.result.combat.damage,unified:unified.result.combat.damage,reply:reply.result.combat.damage,guarded:guarded.result.combat.damage,charge:unified.result.runeUse.charges}));
 }
 ctx.diagnostic('Native Order XVI comparison '+JSON.stringify({route:routed.runicCultivation,array:array.runeUse,construct:operated.runeUse,relay:relay.runeUse,authority:authority.runeUse,unified:final.runeUse}));
});
