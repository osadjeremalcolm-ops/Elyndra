import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectNpcCombatPreparation,resolveCurrent,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {combatAwareness,threatPriority,tacticalAdjustment} from './npc-combat.mjs';

function ask(s,id,targetId,intent='attempt'){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'contact-'+s.revision,actorId:id,targetId,intent};
}
function twoFoes(){
 const s=currentFixture('quarry');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Pike');s.actors.a.attribute=90;
 s.actors.c={...structuredClone(s.actors.a),controller:'other',living:ordinaryHuman('Reed')};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:12,living:ordinaryHuman('Lan'),
  agency:{combatTactics:true,personality:{ambition:96,diligence:82,caution:15,sociability:15,compassion:10},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 Object.assign(s.actors.b.living.health,{stamina:100,maxStamina:100});
 for(const [id,actorId,opponent,damage] of [['deep','a','b',36],['light','c','b',2]]){
  s.targets[id]={location:'yard',progress:0,context:{actorId,description:'The quarry crossing',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},
   combat:{kind:'strike',opponent,damageKind:'kinetic',damage}};
 }
 return s;
}
function clash(s,id){
 const actor=s.targets[id].context.actorId;
 const o=resolveCurrent(s,ask(s,actor,id),s.actors[actor].controller);
 assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,170));
 assert.ok(o.result.combat.hit);
 assert.equal(o.state.actors.b.agency.memory.at(-1).harmTaken,o.result.combat.damage);
 return o.state;
}
test('a light second hit cannot erase the first assailant’s observed danger, even when that rival is poor in reserves',()=>{
 const s=clash(clash(twoFoes(),'deep'),'light'),before=JSON.stringify(s),seen=combatAwareness(s,'b');
 assert.equal(seen.threats.size,2);
 assert.ok(threatPriority(s,'b',seen,'a')>threatPriority(s,'b',seen,'c'));
 const preview=inspectNpcCombatPreparation(s,'b','gm').tactics;
 assert.equal(preview.preferred.opponent,'a');assert.ok(preview.evidence.includes('wounded-by-this-opponent'));
 assert.equal(JSON.stringify(s),before);
 const other=structuredClone(s);other.actors.a.mana=0;other.actors.c.mana=1;
 assert.deepEqual(inspectNpcCombatPreparation(other,'b','gm').tactics,preview);
 const q=ask(s,'b','b','npc-turn'),r=resolveCurrent(s,q,'world');
 assert.equal(r.result.status,'committed');assert.equal(r.result.combat.opponent,'a');
 assert.deepEqual(resolveCurrent(r.state,q,'world').result,r.result);
 validate(r.state);
 const invalid=structuredClone(s);invalid.actors.b.agency.memory.at(-1).harmTaken=-1;
 assert.throws(()=>validate(invalid),/wound/);
 const later=structuredClone(s);later.time+=89;
 assert.equal(combatAwareness(later,'b').threats.size,1);
 assert.equal(threatPriority(later,'b',combatAwareness(later,'b'),'c'),0);
});
test('a successful contact ends the incentive to escalate an earlier blocked application',()=>{
 const s=clash(twoFoes(),'deep'),seen=combatAwareness(s,'b'),targetId='reply';
 const t=s.targets[targetId]={location:'yard',context:{actorId:'b'},arcaneUse:{spell:'ember'},
  combat:{kind:'strike',damageKind:'magical',opponent:'a',investment:2}};
 const goal={targetId,intent:'attempt',source:'combat'},plan={t,action:{seconds:3,cost:0},combat:{kind:'strike',offense:{system:'arcane'}}};
 const contact={opponent:'a',kind:'magical',method:'arcane:ember',investment:1};
 const hit={...contact,outcome:'combat-hit',strikeContact:{output:20,delivered:20}};
 const stopped={...contact,outcome:'combat-countered',strikeContact:{output:10,delivered:0}};
 const score=history=>tacticalAdjustment(s,'b',goal,plan,{...seen,history});
 assert.equal(score([hit,stopped]),score([hit]));
 assert.ok(score([stopped])>score([]));
});
