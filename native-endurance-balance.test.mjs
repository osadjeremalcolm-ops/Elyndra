import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,createStartingWorld} from './starting-world.mjs';
import {validate,resolve} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {registerMartial,prepareMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {conventionalMartialPreparationHours,historicalGuildMartialRealm,conventionalGuildCurriculum,historicalGuildCurriculum} from './historical-eras.mjs';
import {registerArcane,historicalArcane} from './arcane.mjs';
import {registerDimensional,historicalDimensional} from './dimensional.mjs';
import {growEmbodiedHealth,naturalRecovery} from './physical-health.mjs';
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
  t.diagnostic(JSON.stringify({id,hp:s.actors[id].living.health.maxHp,resistance:r,old:output-r,delivered:n,heavy,contacts:Math.ceil(s.actors[id].living.health.maxHp/n)}));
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
 assert.ok(historicalGuildMartialRealm(l,'B',1e9,24)===24); // no live grade ceiling
});

test('generated personal historical curricula respect actual preparation and potential without granting external permissions',ctx=>{
 const s=createStartingWorld({campaignId:'historical-native-workload',region:'valedorn',playerName:'Witness',creation:{origin:'commoner',discipline:'soul'},progressionDifficulty:'high'});
 for(const [system,key,maximum] of [['arcane','circle',5],['soul','stage',8],['runic','order',5],['dimensional','attainment',2],['transmutation','stage',3]]){
  const low=conventionalGuildCurriculum(s,system,'F'),high=conventionalGuildCurriculum(s,system,'SS');
  assert.equal(low.at(-1).native[key],maximum,system);
  assert.ok(low.at(-1).hours>high.at(-1).hours,system);
  for(const profile of ['F','E','D','C','B','A','S','SS']){
   const entries=conventionalGuildCurriculum(s,system,profile);
   for(let i=1;i<entries.length;i++)assert.ok(entries[i].hours>=entries[i-1].hours);
   for(const budget of [0,1,30,300,3000]){
    const history=historicalGuildCurriculum(s,system,profile,budget,maximum);
    const attainable=entries.filter(x=>x.hours<=budget).at(-1);
    assert.deepEqual(history,attainable?.native);
    if(history)assert.ok(!history.inscriptions&&!history.anchors&&!history.modifications&&!history.pacts);
   }
  }
  ctx.diagnostic(JSON.stringify({system,foundationHoursF:Math.round(low.at(-1).hours),foundationHoursSS:Math.round(high.at(-1).hours)}));
 }
});
