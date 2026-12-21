import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,createStartingWorld} from './starting-world.mjs';
import {validate,resolve,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {registerMartial,prepareMartial,martialCapacity} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {prepareTechniqueUse} from './martial-depth.mjs';
import {nativeOffense} from './combat-offense.mjs';
import {conventionalMartialPreparationHours,historicalGuildMartialRealm,conventionalGuildCurriculum,historicalGuildCurriculum,conventionalCovenantCurriculum,conventionalMysticismCurriculum,historicalMartialSpecialist} from './historical-eras.mjs';
import {registerArcane,historicalArcane} from './arcane.mjs';
import {registerDimensional,historicalDimensional} from './dimensional.mjs';
import {growEmbodiedHealth,growEndurance,naturalRecovery} from './physical-health.mjs';
import {applyIntrinsicDurability,intrinsicDurability,embodiedCapability} from './native-durability.mjs';
const talent=discipline=>({group:discipline,disciplines:[discipline],profile:'B'});
const world=()=>prepareStartingWorld({campaignId:'endurance-calibration',foundation:'authored'}).state;
const actor=(s,id)=>{if(id!=='a')s.actors[id]={controller:'world',location:'reserved-player',mana:0,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman(id)};else s.actors.a.living=ordinaryHuman('Test practitioner');s.actors[id].mana=0;};
const damage=(s,a,output,kind='kinetic',extra={})=>applyIntrinsicDurability(s,a,{combatImpact:true,...extra},{onSuccess:{damage:output,damageKind:kind}},true);
const enrollMartial=(s,id)=>{actor(s,id);registerMartial(s,{martialEnroll:{[id]:{law:'foundation-martial',talent:talent('martial')}}});};
const attain=(s,id,realm)=>{const before=structuredClone(s);Object.assign(s.martial[id],historicalMC01(s,id,{realm,vital:0}));growEmbodiedHealth(before,s,id);};
test('authored Martial conditioning cannot compress the same effort into less elapsed work',()=>{
 const s=world();enrollMartial(s,'a');
 const t={location:'reserved-player',progress:0,martial:{law:'foundation-martial',kind:'condition',subject:'flesh',cost:0,vitalCost:0,dc:1,effort:100,seconds:1}};
 const p=prepareMartial(s,{actorId:'a'},t),q=prepareMartial(s,{actorId:'a'},{...t,martial:{...t.martial,seconds:1000}});
 assert.equal(p.reason,undefined);assert.equal(p.action.seconds,1000);assert.equal(p.gain,q.gain);assert.equal(p.action.cost,q.action.cost);
 s.targets.condition=t;s.actors.a.attribute=100;validate(s);
 const request={requestId:"conditioning",campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:"a",intent:"cultivate-martial",targetId:"condition"};
 const out=resolve(s,request,"player");assert.equal(out.result.status,"committed",JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.time-s.time,1000);assert.equal(out.state.martial.a.training.flesh,p.gain);assert.deepEqual(resolve(out.state,request,"player").result,out.result);validate(out.state);
});
test('compatible architecture disperses peer contact, not overwhelming attacks or unrelated channels',t=>{
 const s=world();actor(s,'a');actor(s,'spatial');
 registerArcane(s,{arcaneEnroll:{a:{law:'foundation-arcane',talent:talent('arcane')}}});
 registerDimensional(s,{dimensionalEnroll:{spatial:{law:'foundation-dimensional',talent:talent('dimensional')}}});
 const spells=Object.fromEntries(Array.from({length:5},(_,i)=>['test-spell-'+i,{law:'foundation-arcane',name:'Test spell '+i,components:['flame','lance','focus','extend','shape','stabilize'].slice(0,i+2),seconds:6}]));
 registerArcane(s,{arcaneSpells:spells});
 const before=structuredClone(s);
 Object.assign(s.arcane.a,historicalArcane(s,'a',{circle:5,learnedSpells:Object.keys(spells),stability:s.arcaneLaws['foundation-arcane'].stability}));
 Object.assign(s.dimensional.spatial,historicalDimensional(s,'spatial',{attainment:5,anchors:[],sru:0,strain:0,integrity:s.dimensionalLaws['foundation-dimensional'].integrity}));
 for(const id of ['a','spatial'])growEmbodiedHealth(before,s,id);
 validate(s);
 for(const [id,output] of [['a',789],['spatial',625]]){
  const r=intrinsicDurability(s,id).magical,hit=damage(s,id,output,'magical'),n=hit.plan.onSuccess.damage;
  assert.ok(n>0&&n<(output-r)/3);assert.equal(hit.report.absorbed+n,output);
  const preview=applyIntrinsicDurability(s,id,{combatImpact:true},{onSuccess:{damage:output,damageKind:'magical'}},true,null,false);assert.equal(preview.plan.onSuccess.damage,output-r);
  assert.equal(damage(s,id,output-preview.plan.onSuccess.damage,'magical').plan.onSuccess.damage,0);
  assert.equal(damage(s,id,12*r,'magical').plan.onSuccess.damage,11*r);
  assert.equal(damage(s,id,output,'spiritual').plan.onSuccess.damage,output);
  const heavy=damage(s,id,output*2,'magical').plan.onSuccess.damage;
  assert.ok(heavy>2*n);
  // A real same-native structural reinforcement changes the compatible
  // dispersion threshold as well as the initial interception. This is
  // a local calculation; actual paid reinforcement is tested separately.
  const active={system:id==='a'?'arcane':'dimensional',channel:'magical',resistance:r*2};
  const reinforced=applyIntrinsicDurability(s,id,{combatImpact:true},{onSuccess:{damage:output,damageKind:'magical'}},true,active);
  const flat=applyIntrinsicDurability(s,id,{combatImpact:true},{onSuccess:{damage:output,damageKind:'magical'}},true,active,false);
  assert.ok(reinforced.plan.onSuccess.damage<n);assert.ok(reinforced.plan.onSuccess.damage<=flat.plan.onSuccess.damage);
  assert.equal(reinforced.report.absorbed+reinforced.plan.onSuccess.damage,output);
  assert.equal(damage(s,id,output,'spiritual').plan.onSuccess.damage,output);
  // Concentration changes only the residual spreading of an otherwise
  // identical contact. The real funded delivery is exercised below.
  const focused=[2,3,4].map(nativeConcentration=>damage(s,id,output,'magical',{nativeConcentration}));
  for(const invalid of [0,1,5,2.5])assert.equal(damage(s,id,output,'magical',{nativeConcentration:invalid}).plan.onSuccess.damage,n);
  assert.ok(focused[0].plan.onSuccess.damage>n);
  assert.ok(focused.every((x,i)=>i===0||x.plan.onSuccess.damage>=focused[i-1].plan.onSuccess.damage));
  for(const [i,x] of focused.entries()){
   assert.equal(x.report.absorbed+x.plan.onSuccess.damage,output);
   assert.ok(x.plan.onSuccess.damage<=output-r);
   assert.equal(damage(s,id,r,'magical',{nativeConcentration:i+2}).plan.onSuccess.damage,0);
   assert.equal(damage(s,id,12*r,'magical',{nativeConcentration:i+2}).plan.onSuccess.damage,11*r);
  }
  t.diagnostic(JSON.stringify({id,hp:s.actors[id].living.health.maxHp,resistance:r,old:output-r,delivered:n,heavy,contacts:Math.ceil(s.actors[id].living.health.maxHp/n)}));
  // A disposable already-wounded specimen performs a real ten-second
  // deliberate recovery, rather than receiving an implicit heal on a turn.
  const wounded=structuredClone(s),a=wounded.actors[id],h=a.living.health;
  h.hp-=n;
  const gain=naturalRecovery(wounded,id,10,true),quiet=naturalRecovery(wounded,id,10,false);
  assert.ok(gain>0&&gain<n,JSON.stringify({id,gain,n}));assert.ok(quiet>=gain);
  const key='recover-'+id;
  wounded.targets[key]={location:a.location,progress:0,context:{actorId:id,description:'Deliberately restore bodily function',seconds:10,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
  if(id!=='a')a.controller='test-'+id;
  validate(wounded);
  const q={requestId:key,campaignId:wounded.campaignId,expectedRevision:wounded.revision,rulesVersion:wounded.rulesVersion,actorId:id,intent:'attempt',targetId:key};
  const out=resolve(wounded,q,a.controller);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.hpGain,gain);
  assert.equal(out.state.time-wounded.time,10);assert.equal(out.state.actors[id].living.health.hp-h.hp,gain);
  assert.equal(out.state.actors[id].mana,a.mana);assert.deepEqual(out.state.arcane,wounded.arcane);assert.deepEqual(out.state.dimensional,wounded.dimensional);
  assert.deepEqual(resolve(out.state,q,a.controller).result,out.result);validate(out.state);
  const disabled=structuredClone(wounded);
  disabled.actors[id].living.health.injuries.push({id:'repair-disabled',site:'torso',description:'Functional wound',blocks:['recovery']});
  assert.equal(naturalRecovery(disabled,id,10,true),0);
  t.diagnostic(JSON.stringify({discipline:id,deliberateRecovery:gain,quietRecovery:quiet,elapsed:10}));
 }
});
test('mature bodily endurance does not grant a weaker actor protection or unrestricted healing',t=>{
 const s=world();for(const id of ['a','peer','novice'])enrollMartial(s,id);attain(s,'a',20);attain(s,'peer',21);attain(s,'novice',7);validate(s);
 const h=s.actors.peer.living.health,output=12*embodiedCapability(s,'a').force,hit=damage(s,'peer',output),n=hit.plan.onSuccess.damage;
 assert.ok(n>0);assert.ok(n<output-intrinsicDurability(s,'peer').kinetic);
 const weaker=damage(s,'novice',output).plan.onSuccess.damage;assert.ok(weaker>=s.actors.novice.living.health.maxHp);
 h.hp=Math.floor(h.maxHp/2);const recovery=naturalRecovery(s,'peer',10,true);assert.ok(recovery>0);assert.ok(recovery<2*n);assert.ok(naturalRecovery(s,'peer',10,false)>recovery);
 t.diagnostic(JSON.stringify({output,delivered:n,hp:h.maxHp,recovery,unopposedContacts:Math.ceil(h.maxHp/n)}));
});

test('mature Martial peers exchange actual funded techniques, interceptions and deliberate recuperation',ctx=>{
 let s=world();for(const id of ['a','peer'])enrollMartial(s,id);
 const unformed=structuredClone(s),location=s.actors.a.location;
 for(const [i,id] of ['a','peer'].entries()){
  attain(s,id,20);growEndurance(unformed,s,id);
  const actor=s.actors[id],h=actor.living.health;
  actor.attribute=100;actor.proficiency=3;actor.combatCoordinates={location,x:i,y:0};
  if(id!=='a')actor.controller='test-peer';
  if(Object.hasOwn(h,'stamina'))h.stamina=h.maxStamina;
  s.martial[id].vital=martialCapacity(s,id);
  const other=id==='a'?'peer':'a',context=(seconds)=>({actorId:id,description:'Mature native encounter',seconds,cost:0,dc:8,uses:1,requiresKnowledge:[],successFacts:[]});
  const use={law:'foundation-martial',technique:'mc-external',application:'projection'};
  s.targets[id+'-release']={location,progress:0,context:context(5),martialUse:use,combat:{kind:'strike',opponent:other,damage:1,damageKind:'kinetic',scaling:'native',reach:8,tempo:'committed',repeatable:true}};
  s.targets[id+'-concentrate']={location,progress:0,context:context(8),martialUse:use,combat:{kind:'strike',opponent:other,damage:1,damageKind:'kinetic',scaling:'native',reach:8,tempo:'heavy',investment:2,repeatable:true}};
  const soul={law:use.law,technique:s.martialLaws[use.law].mc01.apex.soul.technique,application:'soul'};
  s.targets[id+'-advanced']={location,progress:0,context:context(8),martialUse:soul,combat:{kind:'strike',opponent:other,damage:1,damageKind:'kinetic',scaling:'native',reach:8,tempo:'heavy',investment:2,repeatable:true}};
  s.targets[id+'-full']={...structuredClone(s.targets[id+'-advanced']),combat:{...s.targets[id+'-advanced'].combat,investment:4}};
  for(const key of ['release','advanced']){
   const target=s.targets[id+'-'+key],plan=prepareTechniqueUse(s,{actorId:id},target);
   assert.equal(plan.reason,undefined);
   const offense=nativeOffense(s,id,target,{technique:plan});
   assert.equal(offense.reason,undefined);assert.ok(offense.potentialDamage>0);
   if(key==='advanced')ctx.diagnostic(JSON.stringify({nativeArt:soul.technique,paid:plan.cost,output:offense.potentialDamage}));
  }
  s.targets[id+'-intercept']={location,progress:0,context:context(5),martialUse:use,combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',repeatable:true}};
  s.targets[id+'-breath']={location,progress:0,context:{...context(10),dc:1},combat:{kind:'recover',repeatable:true}};
  s.targets[id+'-circulate']={location,progress:0,martial:{law:'foundation-martial',kind:'circulate',seconds:10,cost:0,vitalCost:0,dc:8,effort:5}};
 }
 validate(s);
 // The same earned art is available through ordinary contextual play.
 // Check a real transaction on a disposable copy before the long exchange.
 const composition={martialStrike:{technique:s.martialLaws['foundation-martial'].mc01.apex.soul.technique,application:'soul',opponent:'peer',tempo:'heavy',investment:2}};
 const offered=inspectCombatComposition(s,'a','player',composition);
 assert.equal(offered.ready,true,JSON.stringify(offered));
 const q={requestId:'contextual-mature-art',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:offered.intent,targetId:offered.targetId,inputs:offered.inputs};
 const composed=resolve(s,q,'player');
 assert.equal(composed.result.status,'committed',JSON.stringify(composed.result));
 assert.ok(composed.state.martial.a.vital<s.martial.a.vital);assert.equal(composed.state.time-s.time,offered.seconds);
 assert.deepEqual(resolve(composed.state,q,'player').result,composed.result);validate(composed.state);
 const start=s.time,initial=structuredClone(s),receipts=[];
 let seq=0;
 const act=(id,suffix,intent='attempt')=>{
  const q={requestId:'mature-contact-'+seq++,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent,targetId:id+'-'+suffix};
  const before=s,out=resolve(s,q,s.actors[id].controller);
  if(out.result.status!=='committed'){receipts.push({id,suffix,rejected:out.result.reason});return false;}
  const r=out.result;s=out.state;
  assert.ok(s.time>before.time);assert.deepEqual(resolve(s,q,s.actors[id].controller).result,r);
  const vital=s.martial[id].vital-before.martial[id].vital;
  if(['release','advanced','full','concentrate','intercept'].includes(suffix))assert.ok(vital<0);
  if(suffix==='full'){
   const target=before.targets[id+'-full'],plan=prepareTechniqueUse(before,{actorId:id},target);
   // Four funded streams, with the same conduction overhead as the
   // equivalent composed release. The latter must not buy extra force.
   const quote=inspectCombatComposition(before,id,before.actors[id].controller,
    {martialStrike:{...composition.martialStrike,investment:4,opponent:target.combat.opponent}});
   assert.equal(quote.ready,true,JSON.stringify(quote));
   assert.ok(-vital>4*plan.cost);
   assert.equal(-vital,quote.expenditure.find(x=>x.resource==='vital').amount);
   assert.equal(-vital,r.combat.execution.expenditure.find(x=>x.resource==='vital').amount);
  }
  if(suffix==='circulate'&&r.success)assert.ok(vital>0);
  if(suffix==='breath')assert.equal(vital,0);
  receipts.push({id,suffix,success:r.success,damage:r.combat?.damage??0,output:r.combat?.impact?.output??0,dispersed:r.combat?.intrinsicProtection?.dispersed??0,absorbed:r.combat?.counter?.absorbed??0,hpGain:r.combat?.hpGain??0,vital,seconds:s.time-before.time});
  validate(s);return true;
 };
 // Directly controlled peers, not forced NPC choices. Real committed
 // releases, finite counters and their recovery openings compete with
 // ordinary circulation. No mid-fight balance is edited or dice supplied.
 for(let i=0;i<72;i++){
  if(!s.actors.a.living.health.hp||!s.actors.peer.living.health.hp)break;
  const attacker=i%2?'peer':'a',defender=attacker==='a'?'peer':'a';
  // Direct controllers alternate two genuine tactical decisions:
  // intercept a contact, or devote the interval to their own maintenance.
  // A paid counter may legitimately stop even a doubled release entirely.
  // The alternative is not a forced NPC choice or a change to resistance.
  if(i%6>=4){
   if(s.martial[defender].vital<martialCapacity(s,defender))act(defender,'circulate','cultivate-martial');
   else act(defender,'breath');
   // Both controlled peers get an opportunity to focus; neither is
   // assigned a favourable roll or a reduced defensive reserve.
   act(attacker,Math.floor(i/6)%2?'full':'advanced');
  }else{
   act(defender,'intercept');act(attacker,i%3===2?'concentrate':'release');
  }
  if(!s.actors[defender].living.health.hp)break;
  act(attacker,'breath');act(defender,'breath');
  if(s.martial[attacker].vital<martialCapacity(s,attacker))act(attacker,'circulate','cultivate-martial');
  if(s.martial[defender].vital<martialCapacity(s,defender))act(defender,'circulate','cultivate-martial');
 }
 assert.ok(receipts.filter(r=>r.suffix==='release'&&!r.rejected).length>=2,JSON.stringify(receipts));
 assert.ok(receipts.some(r=>r.suffix==='intercept'&&r.vital<0));
 assert.ok(receipts.some(r=>r.suffix==='circulate'&&r.vital>0));
 assert.ok(receipts.some(r=>r.suffix==='release'&&r.absorbed>0),JSON.stringify(receipts));
 assert.ok(receipts.some(r=>r.suffix==='concentrate'&&r.vital<0),JSON.stringify(receipts.slice(-12)));
 assert.ok(receipts.some(r=>r.suffix==='advanced'&&r.vital<0),JSON.stringify(receipts.slice(-12)));
 assert.ok(receipts.some(r=>r.suffix==='full'&&r.vital<0&&r.damage>0),JSON.stringify(receipts.filter(r=>r.suffix==='full')));
 assert.ok(receipts.some(r=>r.damage>0),JSON.stringify(receipts.slice(-12)));
 assert.ok(receipts.some(r=>r.hpGain>0),JSON.stringify(receipts.slice(-12)));
 for(const id of ['a','peer']){
  assert.deepEqual(s.martial[id].mc01,initial.martial[id].mc01);
  assert.deepEqual(s.martial[id].depth,initial.martial[id].depth);
  assert.equal(s.actors[id].living.health.maxHp,initial.actors[id].living.health.maxHp);
 }
 ctx.diagnostic(JSON.stringify({encounter:'Mature paid Martial peer exchange',elapsed:s.time-start,committed:receipts.filter(r=>!r.rejected).length,focusedContacts:receipts.filter(r=>['advanced','full'].includes(r.suffix)),netWounds:['a','peer'].reduce((sum,id)=>sum+initial.actors[id].living.health.hp-s.actors[id].living.health.hp,0),rejected:receipts.filter(r=>r.rejected),damage:receipts.reduce((n,r)=>n+(r.damage??0),0),absorbed:receipts.reduce((n,r)=>n+(r.absorbed??0),0),restored:receipts.reduce((n,r)=>n+(r.hpGain??0),0),actors:['a','peer'].map(id=>({id,hp:s.actors[id].living.health.hp,maxHp:s.actors[id].living.health.maxHp,vital:s.martial[id].vital}))}));
});

test('ordinary historical guild attainment follows native paid workload rather than an inflated title',ctx=>{
 const s=world(),l=s.martialLaws['foundation-martial'],profiles=['F','E','D','C','B','A','S','SS'];
 let previous=Infinity;
 for(const profile of profiles){
  const h=conventionalMartialPreparationHours(l,profile);
  assert.equal(h.length,25);assert.ok(h[24]<previous);previous=h[24];
  for(let rank=8;rank<=24;rank++)assert.ok(h[rank]-h[rank-1]>h[rank-1]-h[rank-2],JSON.stringify({profile,rank,h}));
  const ordinary=historicalGuildMartialRealm(l,profile,20*480,13);
  assert.ok(ordinary<=13&&h[ordinary]<=9600);if(ordinary<13)assert.ok(h[ordinary+1]>9600);
  const learner=historicalGuildMartialRealm(l,profile,480,13);
  assert.ok(learner<=ordinary);
  ctx.diagnostic(JSON.stringify({profile,openingHours:Math.round(h[7]),coreHours:Math.round(h[13]),sovereigntyHours:Math.round(h[22]),apexHours:Math.round(h[24]),ordinaryGuildRealm:ordinary}));
 }
 const broad=conventionalMartialPreparationHours(l,'F'),body=conventionalMartialPreparationHours(l,'F','physical-architecture'),regulation=conventionalMartialPreparationHours(l,'F','vital-regulation');
 assert.ok(body[5]<broad[5]);assert.equal(regulation[5],broad[5]);assert.ok(regulation[24]<broad[24]);assert.ok(regulation[24]<body[24]);
 assert.equal(historicalGuildMartialRealm(l,'F',regulation[24],24,'vital-regulation'),24);
 assert.ok(historicalGuildMartialRealm(l,'F',regulation[24],24)<24);
 assert.ok(historicalGuildMartialRealm(l,'B',1e9,24)===24); // no live grade ceiling
});

test('generated personal historical curricula respect actual preparation and potential without granting external permissions',ctx=>{
 const s=createStartingWorld({campaignId:'historical-native-workload',region:'valedorn',playerName:'Witness',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 for(const [system,key,maximum] of [['arcane','circle',15],['soul','stage',12],['runic','order',10],['dimensional','attainment',2],['transmutation','stage',9]]){
  const low=conventionalGuildCurriculum(s,system,'F'),high=conventionalGuildCurriculum(s,system,'SS');
  assert.equal(low.at(-1).native[key],maximum,system);
  assert.ok(low.at(-1).hours>high.at(-1).hours,system);
  for(const profile of ['F','E','D','C','B','A','S','SS']){
   const entries=conventionalGuildCurriculum(s,system,profile);
   if(['arcane','dimensional','transmutation'].includes(system)){
    assert.ok(entries[0].hours>0,system);
    assert.equal(historicalGuildCurriculum(s,system,profile,0,maximum),undefined);
   }
   for(let i=1;i<entries.length;i++){
    assert.ok(entries[i].hours>=entries[i-1].hours);
    if(['arcane','soul','runic','dimensional','transmutation'].includes(system))assert.ok(entries[i].hours>entries[i-1].hours,'actual new structure or transformation consumes work');
   }
   for(const budget of [0,1,30,300,3000]){
    const history=historicalGuildCurriculum(s,system,profile,budget,maximum);
    const attainable=entries.filter(x=>x.hours<=budget).at(-1);
    assert.deepEqual(history,attainable?.native);
    if(history){assert.ok(!history.inscriptions&&!history.anchors&&!history.pacts&&!history.sustained&&!history.domain&&!history.form);if(history.modifications)assert.equal(system,'transmutation');}
   }
  }
  const focus={arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension',dimensional:'perception',transmutation:'regulation'}[system];
  const focused=conventionalGuildCurriculum(s,system,'F',focus);
  assert.ok(focused.at(-1).hours<low.at(-1).hours,system);
  const budget=focused.at(-1).hours;
  assert.deepEqual(historicalGuildCurriculum(s,system,'F',budget,maximum,focus),focused.at(-1).native);
  assert.ok((historicalGuildCurriculum(s,system,'F',budget,maximum)?.[key]??-1)<maximum);
  ctx.diagnostic(JSON.stringify({system,foundationHoursF:Math.round(low.at(-1).hours),foundationHoursSS:Math.round(high.at(-1).hours),focusedFHours:Math.round(budget),focus,marginalHoursF:low.map((x,i)=>Math.round(x.hours-(low[i-1]?.hours??0))),marginalHoursSS:high.map((x,i)=>Math.round(x.hours-(high[i-1]?.hours??0)))}));
 }
});

test('Covenant historical study prices personal nexus architecture separately from a closed agreement',ctx=>{
 const s=world();
 for(const profile of ['F','E','D','C','B','A','S','SS']){
  const alone=conventionalCovenantCurriculum(s,profile,'communication'),shared=conventionalCovenantCurriculum(s,profile,'communication',1,true);
  assert.deepEqual(alone,shared.slice(0,3));assert.equal(shared.at(-1).grade,5);
  assert.ok(shared.every((x,i)=>x.hours>(shared[i-1]?.hours??0)));
  ctx.diagnostic(JSON.stringify({profile,covenant:shared.map(x=>({grade:x.grade,hours:Math.round(x.hours)}))}));
 }
 assert.ok(conventionalCovenantCurriculum(s,'F','communication',1,true).at(-1).hours>conventionalCovenantCurriculum(s,'SS','communication',1,true).at(-1).hours);
});


test('ordinary and exceptional Martial historical curricula distinguish trained repertoire and world adaptation',()=>{
 const s=world(),focus='physical-architecture',l=s.martialLaws['foundation-martial'];
 for(const profile of ['F','B','SS']){
  const h=conventionalMartialPreparationHours(l,profile,focus,s.martialTechniques);
  const ordinary=historicalMartialSpecialist(s,profile,h[22]+100,focus,false),advanced=historicalMartialSpecialist(s,profile,h[22]+100,focus,true);
  assert.equal(ordinary.realm,13);assert.equal(advanced.realm,22);
  assert.equal(advanced.adaptedRealm,undefined);assert.ok(advanced.learnedTechniques.includes('mc-vital-mantle'));
  assert.ok(historicalMartialSpecialist(s,profile,h[13],focus,true).realm<=13);
 }
});


test('higher Covenant study budgets use all fifteen grades and the actual full nexus without awarding shared proofs',async ctx=>{
 const {covenantFoundationStructures,covenantNexusRequirements}=await import('./covenant.mjs');
 const s=world(),l=s.covenantLaws['foundation-covenant'];
 for(const profile of ['F','B','SS']){
  const entries=conventionalCovenantCurriculum(s,profile,'communication',1,true,true);
  assert.equal(entries.length,15);
  assert.deepEqual(entries.slice(0,5),conventionalCovenantCurriculum(s,profile,'communication',1,true));
  for(const e of entries.slice(5)){
   assert.ok(e.preparationOnly);assert.ok(e.hours>entries[e.grade-2].hours);
   const open=covenantFoundationStructures(l,e.grade);
   assert.equal(e.positions,open.length);
   for(const [group,count] of Object.entries(covenantNexusRequirements(l,e.grade)))assert.ok(open.filter(k=>l.positions[k].group===group).length>=count);
   assert.ok(open.every((k,i)=>l.positions[k].minimum<e.grade&&l.positions[k].requires.every(dep=>open.indexOf(dep)<i)));
  }
  assert.equal(entries.at(-1).positions,538);
  const previous={...s,covenantLaws:{...s.covenantLaws,'foundation-covenant':{...l,studyRequirements:Object.fromEntries(Object.keys(l.studyRequirements).map((k,i)=>[k,Math.round(28800*1.85**i*1.12**Math.max(0,i-7))]))}}};
  const prior=conventionalCovenantCurriculum(previous,profile,'communication',1,true,true);
  assert.deepEqual(entries.slice(0,5),prior.slice(0,5));
  assert.ok(entries[5].hours>prior[5].hours);
  assert.ok(entries.at(-1).hours>prior.at(-1).hours*100);
  ctx.diagnostic(JSON.stringify({profile,covenantPreparation:entries.map(x=>({grade:x.grade,hours:Math.round(x.hours),positions:x.positions}))}));
 }
 assert.ok(conventionalCovenantCurriculum(s,'F',undefined,1,true,true).at(-1).hours>conventionalCovenantCurriculum(s,'SS',undefined,1,true,true).at(-1).hours);
});


test('fresh Covenant masters may author closed intermediate histories only with both participants knowing the distinct past achievements',async()=>{
 const {currentFixture}=await import('./engine.mjs'),{emptyWorld}=await import('./world-registry.mjs');
 const base=currentFixture('closed-covenant-history');base.world=emptyWorld('gm');base.actors.a.living=ordinaryHuman('Witness');
 const law='foundation-covenant',s=world();
 const agency=()=>({personality:{ambition:60,diligence:80,caution:60,compassion:70,sociability:70},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'});
 const people={keeper:'Ilyra',spirit:'Whisper in Reeds'},allFacts=['fact-keeper','fact-spirit','fact-teaching','fact-past','fact-amendment','fact-coordinated'];
 const actors=Object.fromEntries(Object.entries(people).map(([id,name])=>[id,{controller:'world',location:'yard',attribute:15,proficiency:2,mana:100,knowledge:[...allFacts],living:ordinaryHuman(name),agency:agency()}]));
 const entities=Object.fromEntries(Object.entries(people).map(([id,name])=>[id,{kind:'person',name,summary:'Independent practitioner '+name,links:[{kind:'actor',id}]}]));
 entities.past={kind:'covenant',name:'Earlier river agreement',summary:'Completed shared work with no continuing obligation.',links:[{kind:'actor',id:'keeper'},{kind:'actor',id:'spirit'}]};
 const facts=Object.fromEntries(allFacts.map((f,i)=>[f,{entityId:i===0?'keeper':i<3?'spirit':'past',kind:'fact',discovery:'narrative',text:['The keeper developed her nexus through actual study and cooperation.','An independent spirit with its own perception.','The spirit taught the keeper about its resonance.','The two fulfilled an earlier agreement and closed it.','Both freely amended the terms and extended the agreed work.','They separately authorized and demonstrated a local coordinated resonance art.'][i]}]));
 const inputs={actors,entities,facts,lifecycles:{keeper:{ageSeconds:40*31536000},spirit:{ageSeconds:70*31536000}},covenantLaws:{[law]:s.covenantLaws[law]},covenantEnroll:{keeper:{law,talent:talent('covenant')},spirit:{law,talent:talent('covenant')}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'water'}},covenantPacts:{past:{law,initiator:'keeper',spirit:'spirit',fact:'fact-past',duration:3600,terms:{initiator:3,spirit:3}}},historicalAttainment:{keeper:{fact:'fact-keeper',native:{covenant:{grade:7,spirit:'spirit',communionFact:'fact-teaching',completedPact:'past',completedMilestones:{refinement:'fact-amendment',coordination:'fact-coordinated'},cru:0,strain:0}}},spirit:{fact:'fact-spirit',native:{covenant:{grade:1,spirit:'spirit',cru:0,strain:0}}}}};
 const request=inputs=>({requestId:'history',campaignId:base.campaignId,expectedRevision:base.revision,rulesVersion:base.rulesVersion,intent:'gm-register',inputs});
 const missing=structuredClone(inputs);missing.actors.spirit.knowledge=missing.actors.spirit.knowledge.filter(k=>k!=='fact-coordinated');
 const rejected=resolve(base,request(missing),'gm');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,base);
 const repeated=structuredClone(inputs);repeated.historicalAttainment.keeper.native.covenant.completedMilestones.coordination='fact-amendment';
 assert.equal(resolve(base,request(repeated),'gm').result.status,'rejected');
 const q=request(inputs),out=resolve(base,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
 const m=out.state.covenant.keeper,p=out.state.covenantPacts.past;
 assert.deepEqual(m.proofs.slice(-2),['refinement','coordination']);assert.equal(m.refinement,'past');assert.equal(m.coordination,'past');
 assert.deepEqual(p.state,{status:'closed',paid:p.terms,until:out.state.time,channeled:true,extended:120,coordinated:true});
 assert.equal(m.cru,0);assert.equal(out.state.spiritMessages?.keeper,undefined);assert.deepEqual(resolve(out.state,q,'gm').result,out.result);
});


test('Sacred liturgy preparation uses its own attained throughput without granting divine assent',ctx=>{
 const s=world(),l=s.mysticismLaws['foundation-mysticism'],before=structuredClone(s.mysticismRequests);
 const slow=conventionalMysticismCurriculum(s,'F'),fast=conventionalMysticismCurriculum(s,'SS'),focused=conventionalMysticismCurriculum(s,'F','liturgy');
 assert.equal(slow.length,l.maxConsecration);
 for(const [i,x] of slow.entries()){
  assert.equal(x.consecration,i+1);assert.equal(x.required,l.liturgyRequirements[i]);assert.ok(x.preparationOnly);
  assert.ok(x.hours>(slow[i-1]?.hours??0));assert.ok(x.studyHours>=fast[i].studyHours);
  assert.ok(focused[i].studyHours<=x.studyHours);
 }
 assert.ok(slow.at(-1).studyHours>slow[0].studyHours*100);
 assert.ok(fast.at(-1).studyHours>fast[0].studyHours*100);
 assert.ok(slow.at(-1).hours>fast.at(-1).hours);
 assert.deepEqual(s.mysticismRequests,before);
 ctx.diagnostic(JSON.stringify({discipline:'Mysticism',ordinary:slow.map(x=>Math.round(x.studyHours)),supremePotential:fast.map(x=>Math.round(x.studyHours)),conditional:true}));
});


test('generated sacred fellows have real study opportunities and no inherited live divine assent',ctx=>{
 const s=prepareStartingWorld({campaignId:'sacred-biography-generation',seed:123456789}).state;
 const fellows=Object.keys(s.mysticism).filter(a=>/^power-seeded-tradition(?:-\d+)?-worker$/.test(a));
 assert.ok(fellows.length>0);
 for(const a of fellows){
  const m=s.mysticism[a],slug=a.slice(6,-7),site='sacred-site-'+slug,study=s.targets[slug+'-study-liturgy'];
  assert.equal(study.mysticism.kind,'study-liturgy');assert.equal(study.mysticism.site,site);
  assert.ok(s.actors[a].agency.goals.some(g=>g.targetId===slug+'-study-liturgy'&&g.repeat));
  assert.ok(m.proofs.length<=3);assert.equal(m.charge,0);assert.equal(s.mysticismRequests?.[a],undefined);
  assert.equal(s.mysticismBlessings?.[a],undefined);assert.equal(m.manifestation,undefined);
  if(m.proofs.length){
   const key='fact-'+a+'-native-history',f=s.world.facts[key];
   assert.ok(f?.text.includes('no present duty'));assert.ok(s.actors[a].knowledge.includes(key));
   assert.ok(s.actors[m.patron].knowledge.includes(key));assert.equal(m.site,site);
   assert.deepEqual(m.liturgy.slice(0,m.proofs.length),s.mysticismLaws[m.law].liturgyRequirements.slice(0,m.proofs.length));
  }
 }
 ctx.diagnostic(JSON.stringify({fellows:fellows.map(a=>({actor:a,consecration:s.mysticism[a].proofs.length}))}));
});
