import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {beastBand} from './beast-ranks.mjs';
import {activeBeastManifestation,beastUtilityChoices} from './beast-utility.mjs';
import {beastMethods} from './beast-techniques.mjs';
import {combatAwareness} from './npc-combat.mjs';
import {wildlifeDefenceOpponents} from './wildlife-instincts.mjs';

const id='dragon-veyrath',fact='fact-pursuit';
const base=createStartingWorld({campaignId:'talons',region:'asteria',playerName:'Mika'});
const request=(s,fields)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'test-'+s.revision,expectedRevision:s.revision,...fields});
function encounter(band,magic=false){
 const inputs={facts:{[fact]:{entityId:'person-'+id,kind:'fact',discovery:'narrative',text:'Chased echoes through the snow.'}},
  beastHistory:{[id]:{band,...(band>=2?{branch:'pursuit'}:{}),fact}}};
 const r=band?resolveCurrent(base,request(base,{intent:'gm-register',inputs}),'gm'):{state:structuredClone(base)};
 if(band)assert.equal(r.result.status,'committed',r.result.detail);
 const s=r.state,a=s.actors[id];
 s.actors.a.location=a.location;
 s.actors.a.knowledge.push('fact-species-auroral-dragon');
 a.combatCoordinates={location:a.location,x:2,y:0};
 s.actors.a.combatCoordinates={location:a.location,x:0,y:0};
 if(magic){s.targets['auroral-strike-dragon'].combat.damageKind='magical';s.actors.a.proficiency=99;}
 const {state,result}=resolveCurrent(s,request(s,{actorId:'a',intent:'attempt',targetId:'auroral-strike-dragon'}),'player');
 assert.equal(result.status,'committed',result.detail);
 if(magic)assert.equal(result.combat.hit,true);
 return state;
}
const action=s=>request(s,{actorId:id,intent:'npc-turn',targetId:id});
function turn(s){
 const q=action(s),before=JSON.stringify(s),{state:t,result:r}=resolveCurrent(s,q,'world');
 assert.equal(r.status,'committed',r.detail??r.reason);
 assert.equal(JSON.stringify(s),before);
 assert.equal(t.actors[id].mana,s.actors[id].mana+r.manaDelta);
 assert.equal(t.time,s.time+r.elapsed);
 const again=resolveCurrent(t,q,'world');
 assert.deepEqual(again.result,r);assert.equal(again.state,t);
 validate(t);return {t,r};
}
test('Instinct through Empyrean choose actual paid replies to a witnessed assault, preserving the existing stage',()=>{
 for(let band=0;band<9;band++){
  const s=encounter(band),{t,r}=turn(s);
  assert.equal(beastBand(t,id),band);
  assert.equal(r.combat.kind,'strike');
  assert.equal(r.combat.opponent,'a');
  assert.ok(r.manaDelta<0||r.staminaDelta<0);
  const memory=t.actors[id].agency.memory.at(-1);
  assert.match(memory.outcome,/^combat-/);
  if(r.combat.impact?.output&&r.combat.hit)assert.equal(memory.strikeContact.output,r.combat.impact.output);
  if(band===0)assert.equal(r.naturalAttack.kind,'auroral-breath');
  if(r.evolvedAbility){
   const method=beastMethods(s,id).find(x=>x.key===r.evolvedAbility.form);
   assert.ok(method.minimum<=band);
   assert.equal(r.evolvedAbility.readyAt,t.time+method.ability.recovery);
  }
 }
});
test('Instinct through Empyrean distinguish a returning intruder from a fresh attack',()=>{
 const canManifest=s=>beastUtilityChoices(s,id,'combat').some(x=>x.name==='Furnace Heart');
 const step=(s,intent,targetId)=>{
  const q=request(s,{actorId:'a',intent,targetId}),{state,result}=resolveCurrent(s,q,'player');
  assert.equal(result.status,'committed',result.reason);
  assert.equal(state.time,s.time+result.elapsed);
  return state;
 };
 for(let band=0;band<9;band++){
  let s=encounter(band,true);
  // Site travel clears the visitor's coordinates. Use the unpositioned site for both.
  delete s.actors[id].combatCoordinates;delete s.actors.a.combatCoordinates;
  const home=s.actors[id].location,old=structuredClone(s.actors[id].agency.memory);
  if(band>=2)assert.ok(canManifest(s));
  s.targets.out={location:home,progress:0,travel:{to:'asteria-capital',cost:0,seconds:5,concealed:true}};
  s.targets.back={location:'asteria-capital',progress:0,travel:{to:home,cost:0,seconds:5}};
  assert.deepEqual(wildlifeDefenceOpponents(s,id),['a']);
  s=step(step(s,'move','out'),'move','back');
  assert.deepEqual(s.actors[id].agency.memory.slice(0,old.length),old);
  assert.deepEqual(wildlifeDefenceOpponents(s,id),[]);
  const returned=combatAwareness(s,id);
  assert.equal(returned.threats.size,0);
  assert.deepEqual(returned.trails,[]);
  assert.equal(canManifest(s),false);
  s=step(s,'attempt','auroral-strike-dragon');
  assert.equal(combatAwareness(s,id).incoming.get('a').length,1);
  if(band>=2)assert.ok(canManifest(s));
  assert.deepEqual(wildlifeDefenceOpponents(s,id),['a']);
  assert.equal(beastBand(s,id),band);
  validate(s);
 }
});
test('a defender weighs its last reserves, priced reach, injury and a route out of observed striking range',()=>{
 const instinct=encounter(0);instinct.actors[id].mana=12;
 assert.equal(turn(instinct).r.npcAction.targetId,'auroral-claws-player');
 const s=encounter(3),a=s.actors[id],h=a.living.health;
 const far=structuredClone(s);far.actors.a.combatCoordinates.x=49;
 assert.equal(turn(far).r.evolvedAbility.name,'Polar Curtain');
 h.injuries=[{id:'torn',site:'wing',description:'Split wings',blocks:['wings','breath-organ']}];
 const hurt=turn(s).r;
 assert.equal(hurt.evolvedAbility.name,'Sickle Moon');
 h.injuries=[];h.hp=Math.floor(h.maxHp*.27);
 const escape=turn(s);
 assert.equal(escape.r.evolvedAbility.name,'Banking Dive');
 assert.ok(escape.t.actors[id].combatCoordinates.x>a.combatCoordinates.x);
 delete a.combatCoordinates;delete s.actors.a.combatCoordinates;
 const care=turn(s);
 assert.equal(care.r.evolvedAbility.utility,'rest');
 assert.ok(care.r.health.hpDelta>0);
});
test('a manifestation needs a witnessed threat and a funded follow-up, paid separately after its recovery',()=>{
 const s=encounter(3,true);
 const low=structuredClone(s);low.actors[id].mana=12;
 assert.notEqual(turn(low).r.evolvedAbility?.utility,'manifest');
 const before=JSON.stringify(s);
 const choice=inspectNpcCombatPreparation(s,id,'gm').tactics.preferred;
 assert.equal(choice.method,'Furnace Heart');
 assert.ok(s.actors[id].agency.routine.nextAt>s.time);
 assert.throws(()=>inspectNpcCombatPreparation(s,id,'player'),/unauthorized/);
 assert.equal(JSON.stringify(s),before);
 const {t,r}=turn(s);
 assert.equal(r.evolvedAbility.name,'Furnace Heart');
 assert.equal(r.manaDelta,-12);
 assert.equal(t.actors[id].agency.routine.nextAt,r.evolvedAbility.readyAt);
 assert.equal(resolveCurrent(t,action(t),'world').result.reason,'routine-not-due');
 assert.ok(activeBeastManifestation(t,id));
 const wait=resolveCurrent(t,request(t,{actorId:'a',intent:'wait',targetId:'wait-'+(r.evolvedAbility.readyAt-t.time)}),'player');
 assert.equal(wait.result.status,'committed',wait.result.reason);
 const follow=turn(wait.state);
 assert.equal(follow.r.npcAction.targetId,'auroral-breath-player');
 assert.equal(follow.r.manaDelta,-12);
 assert.equal(follow.t.actors[id].agency.routine.nextAt,follow.t.time+t.actors[id].agency.routine.interval);
});
