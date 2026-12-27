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
test('Instinct through Empyrean protect a willing travelling partner at their own expense',()=>{
 for(let band=0;band<=8;band++){
  const inputs={facts:{[fact]:{entityId:'person-'+dragon,kind:'fact',discovery:'narrative',text:'Veyrath crossed the old ford.'}},
   beastHistory:{[dragon]:{band,fact,...(band>=2?{branch:'pursuit'}:{})}}};
  const n=band?act(start,{intent:'gm-register',inputs},'gm').state:structuredClone(start);
  n.actors.a.location=n.actors[dragon].location;
  const {state:s,result:r}=invite(n,band?'invite-party':'bond-beast');
  assert.equal(r.social.party.kind,'accepted');
  protect(s,r.social.party.id,band);
 }
});
