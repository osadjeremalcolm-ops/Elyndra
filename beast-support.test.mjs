import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createStartingWorld} from './starting-world.mjs';
import {inspectNpcCombatPreparation,resolveCurrent,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {partyCanSupport} from './adventurer-contracts.mjs';
import {beastBand} from './beast-ranks.mjs';

const dragon='dragon-veyrath',fact='fact-crossed-old-ford',greet='greet-'+dragon;
function act(s,action,principal){
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'ford-'+s.revision,expectedRevision:s.revision,...action};
 const out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,250));
 assert.deepEqual(resolveCurrent(out.state,q,principal).result,out.result);
 return out;
}
function prepare(){
 const s=createStartingWorld({campaignId:'winter',region:'asteria',playerName:'Finch',progressionDifficulty:'high'});
 const ally=s.actors[dragon],location=ally.location;
 s.actors.a.career={'beast-training':{cp:10,skills:['handling'],qualifications:[],reputation:1}};
 ally.agency.relationships.a={trust:90,respect:60,affection:50,fear:0,resentment:0,loyalty:50,dependence:0,compatibility:50};
 const attacker={controller:'world',knowledge:[],living:ordinaryHuman('Raider'),location,mana:100,attribute:90,proficiency:5,
  agency:{personality:{ambition:40,diligence:70,caution:40,compassion:40,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 const shot=damage=>({location,progress:0,context:{actorId:'raider',description:'A bolt of winter light',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'a',damageKind:'magical',damage}});
 const inputs={actors:{raider:attacker},targets:{spark:shot(4),bolt:shot(80),avalanche:shot(8000000)}};
 return act(s,{intent:'gm-register',inputs},'gm').state;
}
const start=prepare();
const invite=(s,purpose)=>act(s,{actorId:'a',intent:'interact',targetId:greet,inputs:{purpose,utterance:'Will you travel with me?'}},'player');
const shot=(s,targetId)=>act(s,{actorId:'raider',targetId,intent:'attempt'},'gm');
function protect(s,agreement,band){
 assert.equal(beastBand(s,dragon),band);
 const p=partyCanSupport(s,agreement);
 assert.ok(p);assert.equal(!!p.beastBond,band===0);
 const hit=shot(s,'spark').state;
 const decision=inspectNpcCombatPreparation(hit,dragon,'gm').tactics?.preferred;
 assert.equal(decision?.mode,'cover',JSON.stringify(decision));
 assert.equal(decision.against,'magical');assert.equal(decision.ally,'a');
 const {state:guarded,result:r}=act(hit,{actorId:dragon,intent:'npc-turn',targetId:dragon},'world');
 assert.equal(r.combat.mode,'cover');assert.equal(r.elapsed,decision.seconds);
 const force=embodiedCapability(hit,dragon).force;
 assert.equal(r.staminaDelta,-Math.ceil(5*(force+9)/10));
 assert.equal(guarded.actors[dragon].living.health.stamina,hit.actors[dragon].living.health.stamina+r.staminaDelta);
 if(band===8){
  const {result:large}=shot(guarded,'avalanche');
  assert.ok(large.combat.hit);
  assert.equal(large.combat.coordination.coverCapacity,12*force);
  assert.equal(large.combat.coordination.absorbed,Math.min(12*force,2000000));
  const altered=structuredClone(guarded);
  const {receipt}=altered.actors[dragon].combatTeam;
  altered.history[receipt].result.combat.coverForce+=10;
  assert.throws(()=>validate(altered),/invalid combat cover expenditure/);
 }
 const {state:end,result:impact}=shot(guarded,'bolt');
 assert.equal(impact.combat.coordination.cover,dragon);
 assert.equal(impact.combat.coordination.absorbed,Math.min(12*force,20));
 assert.equal(end.actors[dragon].combatTeam,undefined);validate(end);
}
function travellingPair(band){
  const inputs={facts:{[fact]:{entityId:'person-'+dragon,kind:'fact',discovery:'narrative',text:'Veyrath crossed the old ford.'}},
   beastHistory:{[dragon]:{band,fact,...(band>=2?{branch:'pursuit'}:{})}}};
  const n=band?act(start,{intent:'gm-register',inputs},'gm').state:structuredClone(start);
  n.actors.a.location=n.actors[dragon].location;
  const {state:s,result:r}=invite(n,band?'invite-party':'bond-beast');
  assert.equal(r.social.party.kind,'accepted');
  return {s,agreement:r.social.party.id};
}
test('Instinct through Empyrean protect a willing travelling partner at their own expense',()=>{
 for(let band=0;band<=8;band++){
  const {s,agreement}=travellingPair(band);
  protect(s,agreement,band);
 }
});

for(let band=0;band<=8;band++)test('a stage '+(band+1)+' beast joins its companion’s counterattack with its own anatomy',()=>{
 let {s}=travellingPair(band);
 const location=s.actors.a.location;
 const actor=s.actors.a;actor.attribute=100;
 s.targets.returnShot={location,progress:0,context:{actorId:'a',description:'Throw a spark back.',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',opponent:'raider',damageKind:'magical',damage:3}};
 // The raider actually crossed the pass. The roost's warning binds
 // the dragon even with a companion under attack.
 s.actors.raider.location='asteria-capital';
 delete s.actors.raider.agency;s.actors.raider.controller='visitor';
 s=act(s,{actorId:'raider',intent:'move',targetId:'road-auroral-reach'},'visitor').state;
 s=act(s,{actorId:'raider',intent:'wait',targetId:'wait-300'},'visitor').state;
 const attacked=act(s,{actorId:'raider',targetId:'spark',intent:'attempt'},'visitor').state;
 const answer=act(attacked,{actorId:'a',intent:'attempt',targetId:'returnShot'},'player');
 assert.ok(answer.result.combat.damage>0);
 const after=answer.state;
 const plan=inspectNpcCombatPreparation(after,dragon,'gm').tactics;
 assert.equal(plan.preferred.following,after.revision);
 assert.ok(plan.evidence.includes('ally-broke-through'));
 assert.equal(plan.preferred.kind,'strike');
 const {state,result}=act(after,{actorId:dragon,intent:'npc-turn',targetId:dragon},'world');
 assert.deepEqual(result.npcAction.follow,{ally:'a',revision:after.revision});
 assert.equal(result.combat.opponent,'raider');
 assert.ok(result.staminaDelta<0||result.manaDelta<0);
 assert.equal(plan.preferred.seconds,result.elapsed);
 const t=state.targets[result.npcAction.targetId];
 assert.ok(!t.combat.fatal&&!t.combat.injury);
 assert.ok(t.combat.requires.length&&t.combat.requires.every(x=>state.actors[dragon].wildlife.anatomy.includes(x)));
 assert.equal(beastBand(state,dragon),band);
 assert.equal(state.actors.a.living.health.hp,after.actors.a.living.health.hp);
 validate(state);
});
