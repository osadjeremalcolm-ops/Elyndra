import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {validateMethod} from './authored-methods.mjs';
import {prepareCombat,applySustainedReinforcement,validateCombat} from './combat.mjs';

// Start at the combat planner's boundary with the native application's
// prepared debit and the architecture it actually reads. Never inject a
// combatReinforcement record. Each path must produce its own funded window.
const sources={
 martial(s){
  s.martial={a:{law:'law',awake:true,mc01:{network:3,chambers:[]},proofs:['flesh','tendon','bone','marrow','organ'],depth:{techniques:{tech:{proven:true}}},vital:100}};
  s.martialTechniques={tech:{name:'Rooting',law:'law',applications:['reinforcement'],vitalCost:2}};
  s.martialLaws={law:{}};
  return [{martialUse:{law:'law',application:'reinforcement',technique:'tech'}},{technique:{technique:'tech',cost:2}},()=>s.martial.a.depth.techniques.tech.proven=false];
 },
 soul(s){
  s.souls={a:{law:'law',proofs:['awaken','perceive','fortify','resonate','condense','core','palace','refine','projection','incarnation'],consciousness:100,integrity:100,coherence:100,resonance:10,su:100,manifestations:{incarnation:{location:'yard',until:999}}}};
  s.soulLaws={law:{refinementLaw:{version:1}}};
  return [{soulAccess:{law:'law',form:'incarnation'}},{soulAccess:{su:1,coherence:1}},()=>delete s.souls.a.manifestations.incarnation];
 },
 arcane(s){
  s.arcane={a:{law:'law',circle:5,open:['core'],spells:{ward:{proven:true}},stability:100,middle:{sustained:{spell:'ward',location:'yard',until:999}}}};
  s.arcaneLaws={law:{refinementLaw:{version:1},stability:100,control:{5:6}}};
  s.arcaneSpells={ward:{law:'law',sustained:true}};
  return [{arcaneUse:{spell:'ward',application:'bodily-enchantment'}},{arcaneUse:{sustained:true,spell:'ward',cost:1}},()=>delete s.arcane.a.middle.sustained];
 },
 dimensional(s){
  s.dimensional={a:{law:'law',proofs:['awaken','orient','anchor','weave','fold','passage','boundary'],open:['nucleus-1','boundary-1'],anchors:['shore'],integrity:100,boundary:{anchor:'shore',until:999},sru:100,strain:0}};
  s.dimensionalLaws={law:{refinementLaw:{version:1},integrity:100,positions:{'boundary-1':{group:'boundary'}},strain:100}};
  s.dimensionalAnchors={shore:{law:'law',fact:'anchor',location:'yard'}};
  s.actors.a.knowledge.push('anchor');
  return [{dimensionalUse:{law:'law',application:'fold',anchor:'shore'}},{dimensional:{kind:'fold',sru:1,strain:1}},()=>delete s.dimensional.a.boundary];
 },
 transmutation(s){
  s.transmutation={a:{law:'law',proofs:['perception','attunement','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis'],refinement:'resilience',integrated:['bone','muscle'],form:{kind:'resilience',until:999,remaining:3},gcu:100,metabolic:100,strain:0}};
  s.transmutationLaws={law:{refinementLaw:{version:1},strain:100}};
  return [{transmutationUse:{law:'law',application:'metamorphic'}},{transmutation:{metamorph:true,gcu:1,metabolic:1,strain:1}},()=>delete s.transmutation.a.form];
 },
 runic(s){
  s.runic={a:{law:'law',order:6}};
  s.runicSites={brace:{portable:true,pattern:'sigil'}};
  s.runicArtifacts={brace:{proven:true,owner:'a',integrity:100,charge:100}};
  s.runicPatterns={sigil:{law:'law',core:'stone',glyphs:['brace'],material:'iron'}};
  s.runicLaws={law:{glyphs:{brace:{kind:'root',mu:1,load:2,family:'structure',application:'brace'}},cores:{stone:{throughput:6}},materials:{iron:{durability:100,tolerance:10}}}};
  return [{runicUse:{site:'brace',application:'brace'}},{runicUse:{site:'brace',modifier:1,charge:1,wear:1,cost:0}},()=>delete s.runicArtifacts.brace.owner];
 },
 mysticism(s){
  s.mysticism={a:{law:'law',proofs:['Communion','Consecration','Benediction','Intercession','Sacred Vessel','Divine Manifestation'],vessel:true,patron:'other',manifestation:{site:'gift',remaining:3,until:999},charge:100}};
  s.mysticismLaws={law:{refinementLaw:{version:1}}};
  s.mysticismSites={gift:{patron:'other',fact:'gift',location:'yard'}};
  s.actors.a.knowledge.push('gift');
  return [{mysticismUse:{law:'law',mode:'manifestation',focus:1,site:'gift'}},{mysticism:{kind:'use-manifestation',charge:1}},()=>delete s.mysticism.a.manifestation];
 },
 covenant(s){
  s.covenant={a:{law:'law',proofs:['perception','communion','attunement','binding','harmony','refinement','coordination','projection','embodiment'],open:['core'],study:{harmony:8},cru:100,strain:0}};
  s.covenantLaws={law:{refinementLaw:{version:1},maxStrain:100}};
  s.covenantPacts={pact:{law:'law',initiator:'a',spirit:'other',fact:'consent',state:{status:'fulfilled',channeled:true,embodied:true,embodimentUsed:true,until:999,permission:{target:'stance',source:'yard',mode:'embodiment',until:999}}}};
  for(const k of ['a','other'])s.actors[k].knowledge.push('consent');
  return [{covenantUse:{law:'law',mode:'embodiment',pact:'pact'}},{covenant:{manifestation:'embodiment',consumePermission:true,pactId:'pact',cru:1,strain:1}},()=>s.covenantPacts.pact.state.embodied=false];
 }
};
function world(){
 const s=currentFixture();
 s.embodiedAscension=true;
 s.checkProfiles={a:{specialties:['swordsmanship','unarmed']}};
 s.actors.a.living=ordinaryHuman('Actor');
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 // Keep reaction DC above its floor and the sword's force limit above
 // every tested body. A weak blade is covered independently below.
 s.actors.b={...structuredClone(s.actors.a),controller:'world',proficiency:60};
 s.actors.other={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Independent patron')};
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.goods={items:{blade:{kind:'weapon',name:'Sword',functionalProperties:{'weapon-kinetic':1000,'durability-max':2000,'durability-wear':1}}},stocks:{a:{blade:1}},equipment:{a:{weapon:'blade'}}};
 return s;
}
const target=(combat,cost=1)=>({location:'yard',progress:0,context:{actorId:'a',description:'Close contact',dc:1,cost,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat});

function prepare(s,targetId,plans){
 const q={actorId:'a',targetId,intent:'attempt',requestId:'prepare-'+targetId};
 const t=s.targets[targetId],p=prepareCombat(s,q,t,t.context.seconds,plans);
 assert.equal(p.reason,undefined,targetId+' failed with '+p.reason);
 return p;
}
function setup(system){
 const s=world(),[use,plans,revoke]=sources[system](s);
 const focus=system==='runic'?'defense':'balanced';
 const cost=use.dimensionalUse||use.covenantUse||use.mysticismUse?1:0;
 s.targets.stance={...target({kind:'reinforce',reinforcement:true,requires:['movement','reinforcement'],repeatable:true,allocation:{focus,output:1,seconds:12}},cost),...use};
 const strike={kind:'strike',opponent:'b',damage:3,damageKind:'kinetic',requires:['grip','movement'],tempo:'quick',repeatable:true};
 s.targets.unarmed=target(strike);
 s.targets.swordsmanship=target({...strike,weapon:true});
 validateCombat(s);
 return {s,plans,revoke};
}
function activate(s,plans){
 const p=prepare(s,'stance',plans);
 assert.equal(p.fighting,undefined);
 s.time+=s.targets.stance.context.seconds;
 s.revision++;
 const established=applySustainedReinforcement(s,{actorId:'a',targetId:'stance',requestId:'prepare-stance'},p,true);
 assert.equal(established.established,true);
 assert.equal(established.until-s.time,12);
 return established.reinforcement;
}

const expected={
 martial:{cost:{vitalCost:6},force:2,reflexes:2},
 arcane:{cost:{manaCost:3},reflexes:2},
 soul:{cost:{suCost:3,coherenceCost:3},reflexes:4},
 runic:{cost:{chargeCost:3,integrityCost:3}},
 dimensional:{cost:{sruCost:3,strainCost:3}},
 transmutation:{cost:{gcuCost:3,metabolicCost:3,strainCost:3,formUses:1},force:10},
 covenant:{cost:{cruCost:3,strainCost:3},force:3,reflexes:3},
 mysticism:{cost:{chargeCost:3,manifestationUses:1},reflexes:2}
};
for(const [system,{cost,force=0,reflexes=0}] of Object.entries(expected)){
 test(system+' funding coexists with learned unarmed and sword skills for exactly its own window',()=>{
  const {s,plans,revoke}=setup(system);
  const skills=['unarmed','swordsmanship'];
  const grant=activate(s,plans);
  // Compare within the same revision so the wound keys are identical.
  const inactive=structuredClone(s);
  delete inactive.actors.a.combatReinforcement;
  const before=skills.map(skill=>prepare(inactive,skill));
  assert.equal(grant.system,system);
  assert.ok(grant.addedResistance>0);
  assert.equal(grant.addedForce??0,force);
  assert.equal(grant.addedReflexes??0,reflexes);
  const unchanged=structuredClone(s);
  for(const [i,skill] of skills.entries()){
   const normal=before[i],active=prepare(s,skill);
   assert.equal(normal.reinforcement,undefined);
   assert.equal(active.fighting.skill,skill);
   assert.equal(active.fighting.bonus,2);
   assert.equal(active.fighting.practice,0);
   assert.deepEqual(active.fighting,normal.fighting);
   assert.equal(active.reinforcement.system,system);
   assert.equal(active.reinforcement.prepaid,true);
   for(const [field,amount] of Object.entries(cost)){
    assert.equal(grant[field],amount,field);
    assert.equal(active.reinforcement[field],0,field);
   }
   // Reflexes affect the contest once. Only real bodily force enters
   // contact damage, and never multiplies the passive edge bonus.
   assert.equal(active.dc,normal.dc-reflexes);
   assert.equal(active.bodilyForce,normal.bodilyForce+force);
   assert.equal(active.physical.onSuccess.damage,normal.physical.onSuccess.damage+3*force);
   if(active.weapon){
    assert.equal(active.weapon.wear,normal.weapon.wear+force);
    assert.equal(active.weapon.bonus,normal.weapon.bonus);
   }
  }
  assert.deepEqual(s,unchanged);
  // The *whole* strike must fit, including its final second.
  const until=s.actors.a.combatReinforcement.until;
  s.time=until-2;
  for(const skill of skills)assert.equal(prepare(s,skill).reinforcement.prepaid,true);
  s.time++;
  inactive.time=s.time;
  for(const skill of skills)assert.deepEqual(prepare(s,skill),prepare(inactive,skill));
  s.time=unchanged.time;
  revoke();
  for(const [i,skill] of skills.entries())assert.deepEqual(prepare(s,skill),before[i]);
 });
}
test('learned skill cannot waive funding for a full native window',()=>{
 // Enough for one application, insufficient for the twelve-second grant.
 const drain={
  martial:s=>s.martial.a.vital=5,
  arcane:s=>s.actors.a.mana=2,
  soul:s=>s.souls.a.su=2,
  runic:s=>s.runicArtifacts.brace.charge=2,
  dimensional:s=>s.dimensional.a.sru=2,
  transmutation:s=>s.transmutation.a.gcu=2,
  covenant:s=>s.covenant.a.cru=2,
  mysticism:s=>s.mysticism.a.charge=2
 };
 for(const system of Object.keys(sources)){
  const {s,plans}=setup(system);
  drain[system](s);
  const result=prepareCombat(s,{actorId:'a',targetId:'stance',intent:'attempt'},s.targets.stance,2,plans);
  assert.equal(result.reason,{
   martial:'vital-force',arcane:'resource',soul:'soul-units',runic:'runic-charge',
   dimensional:'spatial-resonance',transmutation:'genesis-charge',covenant:'covenant-resonance',mysticism:'mysticism-charge'
  }[system],system);
  assert.equal(s.actors.a.combatReinforcement,undefined);
  for(const skill of ['swordsmanship','unarmed']){
   const contact=prepare(s,skill);
   assert.equal(contact.reinforcement,undefined);
   assert.equal(contact.fighting.bonus,2);
  }
 }
});
test('reinforced sword contact cannot bypass the actual blade or teach its user for free',()=>{
 const {s,plans}=setup('martial');
 delete s.checkProfiles;
 const item=s.goods.items.blade;
 item.functionalProperties['durability-max']=3;
 activate(s,plans);
 const contact=prepare(s,'swordsmanship');
 assert.equal(contact.reinforcement.addedForce,2);
 assert.equal(contact.weapon.bodilyForce,3);
 assert.equal(contact.weapon.wear,3);
 assert.equal(contact.fighting?.bonus??0,0);
 assert.equal(contact.fighting?.practice??0,0);
 delete s.goods.stocks.a.blade;
 const result=prepareCombat(s,{actorId:'a',targetId:'swordsmanship',intent:'attempt'},s.targets.swordsmanship,2);
 assert.equal(result.reason,'equipment-capability');
});
test('a charged body does not confer sword training or contact amplification on a projectile',()=>{
 const {s,plans}=setup('martial');
 activate(s,plans);
 // Even at point blank a bow does not become a melee weapon. Equally,
 // an extended delivery cannot acquire sword contact through its name.
 for(const [name,reach] of [['Longbow',2],['Sword',10]]){
  s.goods.items.blade.name=name;
  s.targets.swordsmanship.combat.reach=reach;
  const contact=prepare(s,'swordsmanship');
  assert.equal(contact.fighting,undefined);
  assert.equal(contact.reinforcement,undefined);
  assert.equal(contact.weapon.bodilyForce,undefined);
  assert.equal(contact.weapon.wear,1);
 }
});

// Isolate contact from lesson resolution. The prior drill supplies practice
// evidence only. As above, every powered contact needs an actual native plan.
function riverCut(system,required,{inline=false}={}){
 const scene=setup(system),{s}=scene,fact='river-cut',move='cut',skill='swordsmanship';
 const step={id:move,name:'Ripple',skill,role:'student',seconds:10,win:[],loss:[],form:'attack',intensity:1};
 if(required)step.system=required;
 s.world=emptyWorld('gm');
 s.world.facts[fact]={kind:'fact',discovery:'narrative',text:'River Cut',revision:0,
  method:{kind:'fighting',author:'a',name:'River Cut',limit:1,starts:[move],moves:[step]}};
 validateMethod(s,s.world.facts[fact]);
 s.actors.a.knowledge.push(fact);
 s.history.lesson={result:{status:'committed',success:true,revision:1,elapsed:10,roll:15,total:17,dc:12,
  check:{actorId:'a',skill,outcome:'win',method:{fact,move}}}};
 s.revision=1;
 s.time=10;
 const t=s.targets.swordsmanship;
 t.context.requiresKnowledge=[fact];
 t.combat.style={fact,move};
 if(inline){
  const {location,progress,context,combat,...application}=s.targets.stance;
  Object.assign(t,application);
  t.combat.reinforcement=true;
  if(s.covenantPacts)s.covenantPacts.pact.state.permission.target=skill;
 }
 validateCombat(s);
 return scene;
}
function cutDenied(s,plans,reason='fighting-style-source'){
 const before=structuredClone(s);
 const p=prepareCombat(s,{actorId:'a',targetId:'swordsmanship',intent:'attempt'},s.targets.swordsmanship,2,plans);
 assert.equal(p.reason,reason);
 assert.equal(p.style,undefined);
 assert.deepEqual(s,before);
}
function compareCut(s,plans){
 const control=structuredClone(s),before=structuredClone(s);
 delete control.targets.swordsmanship.combat.style;
 const plain=prepare(control,'swordsmanship',structuredClone(plans));
 const styled=prepare(s,'swordsmanship',plans);
 assert.equal(styled.style.fact,'river-cut');
 assert.equal(styled.style.move,'cut');
 assert.equal(styled.style.skill,'swordsmanship');
 assert.equal(styled.style.form,'attack');
 assert.equal(styled.style.weapon,'blade');
 assert.equal(styled.style.system,s.world.facts['river-cut'].method.moves[0].system);
 assert.equal(styled.style.practice,2);
 assert.equal(styled.style.contacts,0);
 assert.equal(styled.style.rank,0);
 assert.equal(styled.style.bonus,1);
 assert.equal(styled.style.effort,1);
 assert.equal(styled.precision,plain.precision+1);
 // A learned form changes precision, never the carrier, the base skill or
 // the native technique's force, funding, duration, charges or wear.
 for(const field of ['fighting','reinforcement','weapon','bodilyForce','physical','dc']){
  assert.deepEqual(styled[field],plain[field],field);
 }
 assert.deepEqual(s,before);
 return styled;
}
for(const system of Object.keys(sources)){
 test(system+' supports an ordinary River Cut and a form bound to live reinforcement',()=>{
  const physical=riverCut(system);
  assert.equal(compareCut(physical.s).reinforcement,undefined);
  activate(physical.s,physical.plans);
  assert.equal(compareCut(physical.s).reinforcement.system,system);
  physical.revoke();
  assert.equal(compareCut(physical.s).reinforcement,undefined);

  const {s,plans,revoke}=riverCut(system,system);
  cutDenied(s);
  activate(s,plans);
  const powered=compareCut(s);
  assert.equal(powered.reinforcement.system,system);
  assert.equal(powered.reinforcement.prepaid,true);
  for(const debit of Object.keys(expected[system].cost))assert.equal(powered.reinforcement[debit],0);

  const expires=structuredClone(s);
  expires.time=s.actors.a.combatReinforcement.until-1;
  cutDenied(expires);
  const wrong=structuredClone(s);
  wrong.world.facts['river-cut'].method.moves[0].system=system==='arcane'?'soul':'arcane';
  cutDenied(wrong);
  revoke();
  cutDenied(s);
 });
}
test('single-use sword enhancements attach to the same learned cut without a second grant',()=>{
 for(const system of ['martial','arcane','soul','transmutation','covenant']){
  const {s,plans}=riverCut(system,system,{inline:true});
  const styled=compareCut(s,plans);
  assert.equal(styled.reinforcement.system,system);
  assert.ok(!styled.reinforcement.prepaid);
  const debit={martial:'vitalCost',arcane:'manaCost',soul:'suCost',transmutation:'gcuCost',covenant:'cruCost'}[system];
  assert.equal(styled.reinforcement[debit],expected[system].cost[debit]/3);
  assert.equal(s.actors.a.combatReinforcement,undefined);
  const wrong=riverCut(system,system==='arcane'?'martial':'arcane',{inline:true});
  cutDenied(wrong.s,wrong.plans);
 }
});
test('a live enchantment cannot replace the cut lesson or the correct weapon family',()=>{
 const {s,plans}=riverCut('arcane','arcane');
 activate(s,plans);
 const novice=structuredClone(s);
 delete novice.history.lesson;
 cutDenied(novice,undefined,'fighting-style-unavailable');
 const borrowed=structuredClone(s);
 borrowed.history.lesson.result.check.actorId='b';
 cutDenied(borrowed,undefined,'fighting-style-unavailable');
 const wrong=structuredClone(s);
 wrong.goods.items.blade.name='Spear';
 cutDenied(wrong,undefined,'fighting-style-carrier');
});
