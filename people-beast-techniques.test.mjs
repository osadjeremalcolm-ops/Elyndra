import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {continentalBeasts} from './starting-world-lives.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {intrinsicDurability,embodiedCapability,applyIntrinsicDurability} from './native-durability.mjs';
import {beastMethods,methodTarget} from './beast-techniques.mjs';
import {evolutionView,prepareEvolution} from './biological-evolution.mjs';
import {prepareCombat} from './combat.mjs';
import {growEmbodiedHealth} from './physical-health.mjs';
import {registerMartial} from './martial.mjs';
import {historicalMC01} from './martial-mc01.mjs';
import {ordinaryHuman} from './living-actor.mjs';
const d='dragon-veyrath',n='leviathan-nhalor',tree='treant-ithral';
const base=createStartingWorld({campaignId:'talons',region:'asteria',playerName:'Mika'});
const request=(s,fields)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'test-'+s.revision,expectedRevision:s.revision,...fields});
function grown(band){
 const inputs=continentalBeasts(base);
 if(band)for(const a of [d,n])inputs.beastHistory[a].band=band;
 const {state,result}=resolveCurrent(base,request(base,{intent:'gm-register',inputs}),'gm');
 assert.equal(result.status,'committed',result.detail);return state;
}
function arrival(){
 const s=grown(),a=s.actors[d];
 s.actors.a.location=a.location;
 s.actors.a.knowledge.push('fact-species-auroral-dragon');
 a.combatCoordinates={location:a.location,x:2,y:0};
 s.actors.a.combatCoordinates={location:a.location,x:0,y:0};
 return s;
}
function encounter(){
 const s=arrival(),q=request(s,{actorId:'a',intent:'attempt',targetId:'auroral-strike-dragon'});
 const {state,result}=resolveCurrent(s,q,'player');
 assert.equal(result.status,'committed');return state;
}
const offers=s=>inspectNpcCombatPreparation(s,d,'gm').beastOptions?.filter(x=>x.method)??[];
const offer=(s,key)=>offers(s).find(x=>x.method==='feral-art-'+key);
const view=(s,id=d)=>evolutionView(s,id).beastPower.techniques;
test('an observed attacker opens paid techniques based on anatomy, branch, distance and readiness',()=>{
 assert.equal(view(base),undefined);
 const neutral=arrival();assert.deepEqual(offers(neutral),[]);
 const s=encounter(),before=JSON.stringify(s);
 assert.throws(()=>inspectNpcCombatPreparation(s,d,'player'));
 const dragon=view(s),leviathan=view(s,n),roots=view(s,tree);
 assert.ok(dragon.some(x=>x.name==='Polar Curtain')&&dragon.some(x=>x.name==='Hunt Below the Horizon'));
 assert.ok(leviathan.some(x=>x.name==='The Inverted Sea')&&leviathan.some(x=>x.name==='The Unbroken Shore'));
 assert.ok(!leviathan.some(x=>x.name==='Polar Curtain'||x.name==='Hunt Below the Horizon'));
 assert.ok(roots.some(x=>x.part==='roots'));
 assert.equal(view(s,'spirit-veilshade'),undefined);
 const x=offer(s,'pounce-wings'),p=dragon.find(y=>y.key===x.method);
 assert.equal(x.expenditure.find(v=>v.resource==='stamina').amount,p.expenditure.stamina);
 assert.equal(JSON.stringify(s),before);
 const q=request(s,{actorId:d,intent:'attempt',targetId:x.targetId});
 assert.equal(resolveCurrent(s,q,'player').result.status,'rejected');
 const {state:v,result:r}=resolveCurrent(s,q,'gm');
 assert.equal(r.status,'committed',r.detail);assert.equal(r.evolvedAbility.name,p.name);
 assert.equal(r.elapsed,p.seconds);assert.equal(r.staminaDelta,-p.expenditure.stamina);
 assert.equal(r.manaDelta,0);assert.equal(r.evolvedAbility.readyAt,v.time+p.recovery);
 assert.equal(r.combat.impact.output,p.damage);
 assert.deepEqual(resolveCurrent(v,q,'gm').result,r);
 assert.equal(prepareEvolution(v,q,v.targets[q.targetId]).reason,'natural-recovery');
 validate(JSON.parse(JSON.stringify(v)));
 for(const k of ['reach','damage']){
  const bad=structuredClone(v);bad.targets[q.targetId].combat[k]++;
  assert.throws(()=>validate(bad),/beast technique/);
 }
});
test('one contested strike teaches that motion once and an unopposed strike teaches none',()=>{
 for(const contested of [false,true]){
  const s=encounter();
  if(contested)s.actors.a.proficiency=45;
  const x=offer(s,'pounce-wings'),q=request(s,{actorId:d,intent:'attempt',targetId:x.targetId});
  const {state,result:r}=resolveCurrent(s,q,'gm');
  assert.equal(r.status,'committed',r.detail);
  const replay=resolveCurrent(state,q,'gm');
  assert.deepEqual(replay.result,r);
  const arts=view(replay.state).filter(p=>p.practice);
  assert.equal(arts.length,Number(contested));
  if(contested){
   assert.equal(arts[0].key,x.method);
   assert.equal(arts[0].practice.successes,Number(r.combat.hit));
   assert.equal(arts[0].practice.setbacks,Number(!r.combat.hit));
   assert.equal(arts[0].practice.practice,r.combat.hit?2:1);
  }
 }
});

test('a priced ranged release honours distance, injuries and the original territorial breath clock',()=>{
 const s=encounter();s.actors.a.combatCoordinates.x=25;
 const choices=offers(s);
 assert.ok(!choices.some(x=>x.method==='feral-art-pounce-wings'));
 const {targetId,method}=choices.find(x=>x.method==='feral-art-cast-breath-organ');
 const t=view(s).find(x=>x.key===method);
 const q=request(s,{actorId:d,targetId,intent:'attempt'});
 const weak=structuredClone(s);weak.actors[d].mana=t.cost-1;
 assert.equal(resolveCurrent(weak,q,'gm').result.status,'rejected');
 const wound=structuredClone(s);
 wound.actors[d].living.health.injuries.push({id:'cut',site:'throat',description:'Deep cut',blocks:['breath-organ']});
 assert.equal(resolveCurrent(wound,q,'gm').result.status,'rejected');
 const {state:v,result:r}=resolveCurrent(s,q,'gm');
 assert.equal(r.status,'committed',r.detail);assert.equal(r.manaDelta,-t.cost);
 assert.equal(r.combat.contact.reach,t.reach);
 const breath=s.creatureTerritories[d].breath;
 assert.equal(prepareEvolution(v,{actorId:d,targetId:breath},v.targets[breath]).reason,'natural-recovery');
 validate(v);
});
// Use the same historical curriculum and living health owner as a newly
// established defender. Compare individual impacts without resolving a duel.
function defender(s,id,realm){
 s.actors.rival={attribute:30,proficiency:4,controller:'world',living:ordinaryHuman('Gatekeeper'),
  location:s.actors[id].location,mana:100,knowledge:[]};
 const talent={group:'martial',disciplines:['martial'],profile:'B'};
 registerMartial(s,{martialEnroll:{rival:{law:'foundation-martial',talent}}});
 const before=structuredClone(s);
 Object.assign(s.martial.rival,historicalMC01(s,'rival',{realm,vital:0,...(realm>=23?{adaptedRealm:'glassreach-realm'}:{})}));
 growEmbodiedHealth(before,s,'rival');
}
test('a late beast can penetrate Martial apex resistance without defeating a healthy apex practitioner in one impact',()=>{
 const s=grown(8),body=embodiedCapability(s,n);
 defender(s,n,24);
 assert.equal(embodiedCapability(s,'rival').force,65536);
 assert.equal(body.force,69632);
 assert.ok(intrinsicDurability(s,n).spiritual>0);
 assert.ok(intrinsicDurability(s,n).magical>intrinsicDurability(s,d).magical);
 assert.ok(!beastMethods(s,d).some(x=>x.key.includes('vault')));
 const m=beastMethods(s,n).find(x=>x.key.includes('vault'));
 const target=methodTarget(s,n,'rival',m);
 const plan=prepareCombat(s,{actorId:n,intent:'attempt',targetId:'trial'},target,m.ability.seconds,{});
 assert.equal(plan.reason,undefined);
 assert.equal(plan.physical.onSuccess.damage,m.ability.damage*body.force);
 const damage=applyIntrinsicDurability(s,'rival',{combatImpact:true},plan.physical,true).plan.onSuccess.damage;
 assert.ok(damage>0&&damage<s.actors.rival.living.health.maxHp);
 const middle=grown(6);
 assert.equal(intrinsicDurability(middle,n).spiritual,0);assert.ok(intrinsicDurability(middle,n).magical>0);
});
test('a Mythic beast can change channels against Martial Soul without overpowering the body by default',()=>{
 const s=grown(4);
 defender(s,n,20);
 const impact=key=>{
  const m=beastMethods(s,n).find(x=>x.key==='feral-art-'+key);
  const plan=prepareCombat(s,{actorId:n,intent:'attempt',targetId:'trial'},methodTarget(s,n,'rival',m),m.ability.seconds,{});
  assert.equal(plan.reason,undefined);
  return applyIntrinsicDurability(s,'rival',{combatImpact:true},plan.physical,true).plan.onSuccess.damage;
 };
 assert.equal(impact('retort-fins'),0);
 const pressure=impact('pressure-fins');
 assert.ok(pressure>0&&pressure<s.actors.rival.living.health.maxHp/10);
});
