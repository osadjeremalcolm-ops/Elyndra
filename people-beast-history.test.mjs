import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,beastDevelopment,ancestralDevelopment} from './engine.mjs';
import {evolutionView,prepareEvolution} from './biological-evolution.mjs';
import {prepareCombat} from './combat.mjs';
import {embodiedCapability,intrinsicDurability} from './native-durability.mjs';

const dragon='dragon-veyrath',leviathan='leviathan-nhalor',keeper='treant-ithral';
const world=createStartingWorld({campaignId:'old-ranges',region:'dravaryn',playerName:'Visitor'});
const past={
 [dragon]:{band:3,branch:'pursuit',fact:'fact-old-flight'},
 [leviathan]:{band:4,branch:'shelter',form:'worldtide-leviathan',fact:'fact-old-tide'},
 [keeper]:{band:1,form:'heartwood-warden',fact:'fact-old-root'}
};
const stories={
 [dragon]:'Veyrath hunted above the ice and learnt to split a falling shelf with one controlled breath.',
 [leviathan]:'Nhalor mastered the deep pressure currents and held the reef through three wars with the trench hunters.',
 [keeper]:'Ithral mastered anchoring by listening to the movement of a flood beneath the grove.'
};
function req(s,action){
 return {requestId:'old-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,...action};
}
function application(s,records=past){
 const facts={};
 for(const [id,p] of Object.entries(records))facts[p.fact]={entityId:'person-'+id,kind:'fact',discovery:'narrative',text:stories[id]??'A local record.'};
 return req(s,{intent:'gm-register',inputs:{facts,beastHistory:records}});
}
function act(s,{actorId,intent,targetId},principal='gm'){
 const {result,state}=resolveCurrent(s,req(s,{actorId,intent,targetId}),principal);
 assert.equal(result.status,'committed',JSON.stringify(result).slice(0,180));
 return state;
}

test('prior forms and personal attainment use the living combat body and preserve private knowledge',()=>{
 const base=structuredClone(world);
 base.actors[leviathan].living.health.stamina-=11;
 const q=application(base),{state:s,result:r}=resolveCurrent(base,q,'gm');
 assert.equal(r.status,'committed',JSON.stringify(r).slice(0,180));
 assert.deepEqual(resolveCurrent(s,q,'gm').result,r);
 assert.equal(s.revision,base.revision+1);
 assert.equal(s.time,base.time);assert.equal(s.rng,base.rng);
 assert.deepEqual(s.actors.a,base.actors.a);
 assert.deepEqual(s.wildSpecies,base.wildSpecies);
 assert.deepEqual(s.creatureTerritories,base.creatureTerritories);
 assert.equal(s.beastCourts,undefined);
 assert.equal(s.actors[leviathan].mana,base.actors[leviathan].mana);
 const health=s.actors[leviathan].living.health;
 assert.ok(health.maxHp>1000000);assert.equal(health.maxHp,health.hp);
 assert.equal(health.maxStamina-health.stamina,11);
 assert.equal(embodiedCapability(s,leviathan).force,28672);
 assert.ok(intrinsicDurability(s,leviathan).kinetic>30000);
 assert.equal(beastDevelopment(s,leviathan).line.depth,2);
 assert.equal(beastDevelopment(s,dragon).stage,'Sovereign');
 assert.equal(beastDevelopment(s,'wildlife-dravaryn').stage,'Instinct');
 assert.equal(s.actors[leviathan].living.evidence,undefined);
 assert.equal(s.biologicalForms[leviathan].prior.form,'abyssal-leviathan');
 assert.equal(s.biologicalForms[leviathan].receipt,q.requestId);
 validate(JSON.parse(JSON.stringify(s)));
 for(const id of [dragon,leviathan]){
  const {ability}=evolutionView(s,id).beastPower;
  assert.ok(s.actors[id].knowledge.includes(past[id].fact));
  assert.equal(ability.damage,id===dragon?Math.floor(34*2784*1.2):96*28672);
  const arena=structuredClone(s);
  arena.actors.a.location=arena.actors[id].location;
  const targetId=id===dragon?arena.creatureTerritories[id].breath:
   Object.keys(arena.targets).find(k=>arena.targets[k].combat?.naturalForm===past[id].form);
  const t=arena.targets[targetId],action={actorId:id,intent:'attempt',targetId};
  assert.equal(prepareEvolution(arena,action,t),null);
  assert.equal(t.context.cost,ability.cost);
  const hit=prepareCombat(arena,action,t,t.context.seconds);
  assert.equal(hit.reason,undefined);
  assert.equal(hit.physical.onSuccess.damage,ability.damage);
 }
 for(const edit of [
  t=>t.beastAscents[dragon].band++,t=>delete t.biologicalForms[leviathan].prior,
  t=>delete t.biologicalForms[keeper],t=>delete t.history[q.requestId].result.world.beastHistory,
  t=>t.history[q.requestId].result.world.beastHistory[dragon].fact=past[keeper].fact]){
  const t=structuredClone(s);edit(t);assert.throws(()=>validate(t));
 }
});

test('biographical history is single-use, requires an individual fact and cannot override an active, immature or injured actor',()=>{
 function denied(s,q,who='gm'){
  const {result,state}=resolveCurrent(s,q,who);
  assert.equal(result.status,'rejected');assert.equal(state,s);
 }
 denied(world,application(world),'player');
 for(const update of [{band:9},{branch:'charge'},{form:'abyssal-leviathan'},{form:'ancient-grovekeeper'},{damage:2000}]){
  denied(world,application(world,{[leviathan]:{...past[leviathan],...update}}));
 }
 for(const id of ['wildlife-dravaryn','spirit-veilshade','valedorn-ruler']){
  denied(world,application(world,{[id]:{...past[dragon],...(id==='wildlife-dravaryn'?{form:'winterheart-wolf'}:{})}}));
 }
 const linked=application(world);
 linked.inputs.facts[past[dragon].fact].entityId='person-'+keeper;
 denied(world,linked);
 for(const edit of [s=>s.actors[dragon].living.health.hp--,s=>s.actors.a.location=s.actors[dragon].location]){
  const t=structuredClone(world);edit(t);denied(t,application(t));
 }
 const {state:n}=resolveCurrent(world,application(world),'gm');
 denied(n,application(n,{[dragon]:{...past[dragon],fact:'fact-new-flight'}}));
});

test('normal choices and trials continue from the recorded band without replaying its past',()=>{
 let s=resolveCurrent(world,application(world),'gm').state;
 const use=(id,kind)=>{s=act(s,beastDevelopment(s,id).options.find(x=>x.kind===kind));};
 const personify=ancestralDevelopment(s,dragon).options.find(x=>x.kind==='personify');
 s=act(s,personify);
 assert.equal(s.actors[dragon].living.race,'beastfolk');
 assert.equal(beastDevelopment(s,dragon).stage,'Sovereign');
 function turn(){
  const delay=s.actors[keeper].agency.routine.nextAt-s.time;
  if(delay>0)s=act(s,{actorId:'a',intent:'wait',targetId:'wait-'+delay},'player');
  s=act(s,{actorId:keeper,intent:'npc-turn',targetId:keeper},'world');
 }
 for(let i=0;i<12&&s.biologicalForms[keeper].form!=='ancient-grovekeeper';i++)turn();
 assert.equal(s.biologicalForms[keeper].prior.historical,true);
 assert.equal(s.biologicalForms[keeper].form,'ancient-grovekeeper');
 assert.equal(beastDevelopment(s,keeper).line.depth,2);
 for(let i=0;i<12&&beastDevelopment(s,keeper).band===1;i++){
  const b=beastDevelopment(s,keeper);
  use(keeper,b.options.some(o=>o.kind==='rise')?'rise':'prove');
 }
 assert.equal(beastDevelopment(s,keeper).stage,'Elder');
 validate(JSON.parse(JSON.stringify(s)));
});
