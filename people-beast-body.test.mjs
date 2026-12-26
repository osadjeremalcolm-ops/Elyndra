import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate} from './engine.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareCombat} from './combat.mjs';
import {personificationEvidence,evolutionView,evolvedProtection,prepareEvolution,biologicalForm} from './biological-evolution.mjs';

test('a wild Frostmaw can qualify without a territory by earning its form and demonstrating an ability',()=>{
 let s=createStartingWorld({campaignId:'frost-step',playerName:'Rime',region:'dravaryn'});
 const id='wildlife-dravaryn',read=()=>personificationEvidence(s,id);
 function act(intent,targetId,actorId='a',principal='player'){
  const q={intent,targetId,actorId,campaignId:s.campaignId,requestId:'frost-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion};
  const {state,result}=resolveCurrent(s,q,principal);
  assert.equal(result.status,'committed',JSON.stringify(result));
  s=state;
  return result;
 }
 function next(){
  const delay=s.actors[id].agency.routine.nextAt-s.time;
  if(delay>0)act('wait','wait-'+delay);
  return act('npc-turn',id,id,'world');
 }
 for(const other of ['spirit-veilshade','elemental-cinderwake','revenant-oathgrave']){
  assert.equal(personificationEvidence(s,other).biological,false);
 }
 assert.equal(personificationEvidence(s,'mimic-gilded').biological,true);
 assert.equal(read().eligible,false);
 assert.equal(read().depth,0);
 for(let i=0;i<3;i++)assert.ok(next().success);
 assert.equal(read().depth,1);
 assert.equal(read().territorial,false);
 assert.equal(read().eligible,false);
 act('move','road-wild-dravaryn');
 const hit=next();
 assert.equal(hit.evolvedAbility.form,'rimefang');
 assert.ok(hit.combat.hit&&read().demonstrated);
 assert.equal(read().eligible,false);
 act('wait','wait-'+(hit.evolvedAbility.readyAt-s.time));
 assert.ok(read().eligible);
 validate(s);
});

// Use the combat planner with a priced natural target. Its species definition
// remains the same when the body changes between the quote and contact.
function coast(key='iron-tideclaw'){
 const s=currentFixture('low-water'),f=biologicalForm(key),p=f.ability;
 const a=s.actors.a;
 a.living=ordinaryHuman('Ebb');
 a.living.origin='wildlife';
 a.wildlife={species:f.species,anatomy:[p.part]};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Guard')};
 delete s.actors.b.wildlife;
 s.biologicalForms={a:{form:key}};
 const q={actorId:'a',targetId:'strike',intent:'attempt'};
 const t={location:'yard',context:{actorId:'a',cost:p.cost,seconds:5,dc:1,uses:1},
  combat:{kind:'strike',opponent:'b',damage:p.damage,damageKind:p.channel,requires:[p.part],naturalForm:key,repeatable:true}};
 const body=()=>Object.assign(a.living,{race:'beastfolk',beastOrigin:f.species});
 const impact=()=>{
  assert.equal(prepareEvolution(s,q,t),null);
  const combat=prepareCombat(s,q,t,5,{});
  assert.equal(combat.reason,undefined);
  return combat.physical.onSuccess.damage;
 };
 const absorbed=kind=>evolvedProtection(s,'a',{onSuccess:{damage:100,damageKind:kind}},true).report.absorbed;
 return {s,t,body,impact,absorbed,read:()=>evolutionView(s,'a')};
}

test('Tideclaw force and hide return only for a funded Beastification lasting through contact',()=>{
 const {s,t,body,impact,absorbed,read}=coast();
 const original=structuredClone(t);
 assert.equal(impact(),25);
 assert.equal(absorbed('kinetic'),30);
 body();
 assert.equal(impact(),12);
 assert.equal(read().biologicalForm.ability.damage,12);
 assert.equal(read().biologicalForm.naturalAttackBonus,2);
 assert.equal(absorbed('kinetic'),10);
 s.actors.a.wildlife.heritage='abyssal-tideclaw';
 assert.equal(absorbed('kinetic'),15);
 assert.equal(read().beastPower.heritage.ability.damage,22);
 s.ancestralGifts={a:{until:s.time+100,effect:'might'}};
 assert.equal(impact(),12);
 s.ancestralGifts.a.beastForm=true;
 assert.equal(impact(),25);
 assert.equal(absorbed('kinetic'),45);
 assert.equal(read().biologicalForm.naturalAttackBonus,4);
 s.time+=95;
 assert.equal(impact(),12);
 assert.equal(read().beastPower.ability.damage,12);
 assert.equal(absorbed('kinetic'),45);
 s.time+=5;
 assert.equal(absorbed('kinetic'),15);
 assert.deepEqual(t,original);
 assert.equal(biologicalForm('iron-tideclaw').ability.damage,25);
});

test('a personified Tideclaw retains magical brine at its own cost and keeps its reduced environment protection',()=>{
 const {s,t,body,impact,absorbed,read}=coast('salt-tideclaw');
 body();
 assert.equal(impact(),20);
 assert.equal(t.context.cost,6);
 assert.equal(read().beastPower.ability.cost,6);
 assert.equal(read().biologicalForm.environmentResistance,10);
 assert.equal(absorbed('environment'),10);
 s.evolvedAbilities={a:{readyAt:s.time+35}};
 assert.equal(prepareEvolution(s,{actorId:'a',intent:'attempt'},t).reason,'natural-recovery');
});

test('human contact methods and deliberate force limits open to the same actor after personification',()=>{
 const {s,body}=coast();
 for(const [id,x] of [['a',0],['b',1]]){
  s.actors[id].combatCoordinates={location:'yard',x,y:0};
  Object.assign(s.actors[id].living.health,{stamina:90,maxStamina:100});
 }
 function plan(actorId,combat){
  const q={actorId,targetId:'spar',intent:'attempt'};
  const t={location:'yard',context:{actorId,cost:1,seconds:2,dc:1,uses:1},
   combat:{opponent:actorId==='a'?'b':'a',...combat}};
  return prepareCombat(s,q,t,2,{});
 }
 const hold=()=>plan('a',{kind:'control',mode:'grapple'});
 const trick=()=>plan('b',{kind:'control',mode:'feint',carrier:'unarmed'});
 const light=()=>plan('a',{kind:'strike',damage:1,damageKind:'kinetic',forceCap:1});
 assert.ok(hold().reason);
 assert.equal(trick().reason,'combat-feint-unavailable');
 assert.equal(light().reason,'combat-force-capability');
 body();
 assert.equal(hold().fighting?.skill,'wrestling');
 assert.equal(trick().fighting?.skill,'unarmed');
 assert.equal(light().fighting?.skill,'unarmed');
});
